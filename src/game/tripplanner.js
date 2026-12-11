import { MRT_FARE } from '../data/transport.js';
import { MAP_ROUTE_SEARCH_LIMIT, planTravel, travelFare } from './travel.js';

export const TRIP_LIMIT = 8;

export function readTrip(world, value) {
  if (!Array.isArray(value)) return [];
  const stops = [];
  for (const stop of value.slice(0, TRIP_LIMIT)) {
    const { x, y, label, done } = stop || {};
    if (!Number.isInteger(x) || !Number.isInteger(y) || !world.inBounds(x, y) || stops.some((s) => s.x === x && s.y === y)) continue;
    stops.push({ x, y, label: (typeof label === 'string' && label.trim().slice(0, 100)) || 'Map pin', done: done === true });
  }
  return stops;
}

export function changeTrip(game, stops) {
  game.tripStops = readTrip(game.world, stops);
  game.tripTarget = null;
  game.saveSoon = true;
  game.bus.emit('trip');
}

export function addTripStop(game, point) {
  const stops = game.tripStops || [];
  if (stops.length >= TRIP_LIMIT || stops.some((s) => s.x === point.x && s.y === point.y)) return false;
  changeTrip(game, [...stops, { ...point, done: false }]);
  return game.tripStops.length > stops.length;
}

export function previewTrip(game) {
  let from = game.playerTile(), coins = game.inventory.count('coins');
  return (game.tripStops || []).map((stop) => {
    if (stop.done || !from) return null;
    const target = game._nearestFree(stop.x, stop.y);
    const trip = target && planTravel(game, [target], { from, fare: coins >= MRT_FARE, details: true });
    if (!trip) { from = null; return null; }
    from = target;
    coins -= travelFare(trip.legs);
    return trip.legs;
  });
}

/** Use the same itinerary as the trip planner, with a bounded map search. */
export function previewMapTravel(game, point) {
  if (!point || !game.player.alive) return [];
  const target = game._nearestFree(point.x, point.y);
  if (!target) return [];
  const search = { details: true, maxNodes: MAP_ROUTE_SEARCH_LIMIT };
  const trip = planTravel(game, [target], search);
  if (!trip) return [];
  const fare = travelFare(trip.legs);
  const options = [{ legs: trip.legs, fare }];
  if (fare) {
    const free = planTravel(game, [target], { ...search, fare: false });
    if (free) options.push({ legs: free.legs, fare: 0 });
  }
  return options;
}

export function goTripStop(game, index) {
  const stop = game.tripStops?.[index];
  if (!stop || stop.done || !game.player.alive) return false;
  const to = game._nearestFree(stop.x, stop.y);
  if (!to || !game.travelToTile(stop)) return false;
  game.tripTarget = { index, ...to };
  updateTripArrival(game);
  return true;
}

export function updateTripArrival(game) {
  const target = game.tripTarget;
  if (!target || !game.player.alive || game.player.isMoving) return;
  const at = game.playerTile();
  if (at.x !== target.x || at.y !== target.y) return;
  const stop = game.tripStops?.[target.index];
  game.tripTarget = null;
  if (!stop || stop.done) return;
  stop.done = true;
  game.msg(`Arrived at ${stop.label}.`, 'system');
  game.saveSoon = true;
  game.bus.emit('trip');
}
