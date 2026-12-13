// Own the heap and scratch arrays for long searches on this thread. No game,
// DOM or player state is imported. The caller keeps its own live collision grid.
import { findPath, findTravelRoute } from '../src/engine/pathfinding.js';

let map;
function canBoardMrtAt(x, y) {
  // World.zoneAt resolves overlapping districts in their original order.
  for (const z of map.zones) {
    if (x >= z.x0 && x <= z.x1 && y >= z.y0 && y <= z.y1) return z.allowed;
  }
  return true;
}

function routes({ from, targets, stations, ferries, coins, fare, maxNodes, itinerary }) {
  const search = (goal, pay) => findTravelRoute(map, from, [goal], {
    stations: pay ? stations : [], ferries, canBoardMrtAt, details: true, maxNodes,
  });
  const price = route => route.legs.reduce((sum, leg) => sum + (leg.kind === 'mrt' ? fare : 0), 0);
  if (itinerary) {
    return targets.map(target => {
      if (target?.done || !from) return null;
      const trip = target && search(target, coins >= fare);
      if (!trip) { from = null; return null; }
      from = target;
      coins -= price(trip);
      return trip.legs;
    });
  }
  const fastest = targets[0] && search(targets[0], coins >= fare);
  if (!fastest) return [];
  const result = [fastest];
  if (price(fastest)) {
    const free = search(targets[0], false);
    if (free) result.push(free);
  }
  // References in the response are just indices, resolved against the live
  // stations and ferry landings when a player selects a fare.
  return result;
}

self.onmessage = ({ data }) => {
  const { id, grid, batch, from, opts } = data;
  if (grid) map = grid;
  const result = batch ? batch.map(goal => findPath(map, from, goal, opts)) : routes(data);
  self.postMessage({ id, result });
};
