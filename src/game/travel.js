import { findTravelRoute } from '../engine/pathfinding.js';
import { MRT_FARE } from '../data/transport.js';
import { deadlyZone } from './autoflow.js';

export function hasMrtFareAndClearance(game) {
  return game.player.alive && game.inventory.count('coins') >= MRT_FARE
    && !game.npcs.some((n) => n.alive && n.target === game.player);
}

export function legalMrtDeparture(world, x, y) {
  const zone = world.zoneAt(x, y);
  return !zone?.wilderness && !zone?.instance;
}

/** Build the network from the current map. Transit uses its real arrival
 *  tiles, including the dry fallback if an entrance has become blocked. */
export function planTravel(game, goals, { range = 0, cfg = game.pathCfg(), from = game.playerTile(), fare = true, details = false, walkLimit = 0 } = {}) {
  // Auto battle and auto quest's own trips never go to, or ride into, a region
  // far above you (autoflow.js deadlyZone); one you tap for yourself still can.
  const guard = game._autoTrip && (game.autoBattle || game.autoQuest);
  const { world } = game;
  const unsafeZones = guard ? new Set(world.zones.filter((zone) => deadlyZone(game, zone))) : null;
  const unsafe = (x, y) => unsafeZones?.has(world.zoneAt(x, y));
  if (unsafeZones?.size) {
    goals = goals.filter(({ x, y }) => !unsafe(x, y));
    // A safe destination can still have a shortcut through a dangerous zone.
    // Keep those tiles out of the automatic walk, including approaches to gates.
    const { isBlocked } = cfg;
    cfg = { ...cfg, grid: null, isBlocked: (x, y) => isBlocked(x, y) || unsafe(x, y) };
  }
  if (!goals.length) return null;
  if (walkLimit > 0) {
    const nearby = goals.filter((o) => Math.max(Math.abs(o.x - from.x), Math.abs(o.y - from.y)) <= walkLimit + range);
    const walk = findTravelRoute(cfg, from, nearby, { range, details });
    if (walk && walk.path.length <= walkLimit) return walk;
  }
  const arrivalAt = ({ x, y }) => game._nearestFree(x, y);
  const stations = fare && hasMrtFareAndClearance(game)
    ? world.stations.map((station) => ({ station, arrival: arrivalAt(station) })).filter(({ arrival }) => !arrival || !unsafe(arrival.x, arrival.y))
    : [];
  const ferries = [];
  for (const { from, to } of world.ferryLinks || []) for (const side of [from, to]) {
    const landing = world.objectAt(side.x, side.y);
    if (landing?.def.type === 'ferry' && landing.destination) {
      const arrival = arrivalAt(landing.destination);
      if (arrival && unsafe(arrival.x, arrival.y)) continue;
      ferries.push({ landing, arrival });
    }
  }
  const canBoardMrtAt = (x, y) => legalMrtDeparture(world, x, y);
  return findTravelRoute(cfg, from, goals, { range, stations, ferries, canBoardMrtAt, details });
}
