import { findTravelRoute } from '../engine/pathfinding.js';
import { MRT_FARE } from '../data/transport.js';
import { deadlyAt, deadlyZone } from './autoflow.js';

export const MAP_ROUTE_SEARCH_LIMIT = 60000;
export const travelFare = (legs) => legs.filter(({ kind }) => kind === 'mrt').length * MRT_FARE;

export function hasMrtFareAndClearance(game) {
  return game.player.alive && game.inventory.count('coins') >= MRT_FARE
    && !(game.hasNpcAttacker?.() ?? game.npcs.some((n) => n.alive && n.target === game.player));
}

export function legalMrtDeparture(world, x, y) {
  const zone = world.zoneAt(x, y);
  return !zone?.wilderness && !zone?.instance;
}

/** Build the network from the current map. Transit uses its real arrival
 *  tiles, including the dry fallback if an entrance has become blocked. */
export function planTravel(game, goals, { range = 0, cfg = game.pathCfg(), from = game.playerTile(), fare = true,
  details = false, walkLimit = 0, preferFastTravel = !!game._autoTrip, maxNodes } = {}) {
  // Auto battle and auto quest's own trips never go to, or ride into, a region
  // far above you (autoflow.js deadlyZone); one you tap for yourself still can.
  const guard = game._autoTrip && (game.autoBattle || game.autoQuest);
  if (guard) {
    const { world } = game;
    const forbidden = new Map();
    const blockedZone = (x, y) => {
      const zone = world.zoneAt(x, y);
      if (!forbidden.has(zone)) forbidden.set(zone, deadlyZone(game, zone));
      return forbidden.get(zone);
    };
    goals = goals.filter((o) => !blockedZone(o.x, o.y));
    // Trips from safe ground must stay safe along the way. A player already
    // inside a dangerous region still needs to be able to walk out.
    if (!blockedZone(from.x, from.y)) {
      const walk = cfg;
      cfg = { ...walk, grid: null, isBlocked: (x, y) => walk.isBlocked(x, y) || blockedZone(x, y) };
    }
  }
  if (!goals.length) return null;
  const { world } = game;
  const arrivalAt = ({ x, y }) => game._nearestFree(x, y);
  const mrtStations = () => fare && hasMrtFareAndClearance(game)
    ? world.stations.map((station) => ({ station, arrival: arrivalAt(station) }))
      .filter(({ arrival }) => arrival && (!guard || !deadlyAt(game, arrival.x, arrival.y)))
    : [];
  // Explicit short-walk preferences still apply when there is no rail option.
  // With rail available, automated trips compare it against the whole walk.
  const fastStations = preferFastTravel && walkLimit > 0 ? mrtStations() : null;
  if (walkLimit > 0 && !fastStations?.length) {
    const nearby = goals.filter((o) => Math.max(Math.abs(o.x - from.x), Math.abs(o.y - from.y)) <= walkLimit + range);
    const walk = findTravelRoute(cfg, from, nearby, { range, details, maxNodes });
    if (walk && walk.path.length <= walkLimit) return walk;
  }
  const stations = fastStations ?? mrtStations();
  const ferries = [];
  for (const { from, to } of world.ferryLinks || []) for (const side of [from, to]) {
    const landing = world.objectAt(side.x, side.y);
    if (landing?.def.type === 'ferry' && landing.destination) {
      const arrival = arrivalAt(landing.destination);
      if (guard && arrival && deadlyAt(game, arrival.x, arrival.y)) continue;
      ferries.push({ landing, arrival });
    }
  }
  const canBoardMrtAt = (x, y) => legalMrtDeparture(world, x, y);
  return findTravelRoute(cfg, from, goals, { range, stations, ferries, canBoardMrtAt, details, maxNodes });
}
