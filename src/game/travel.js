import { findTravelRoute } from '../engine/pathfinding.js';
import { requestTravel } from '../engine/navigation.js';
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

function stationLinks(game, fare, guard, canUseStation, stops = game.world.stations) {
  return fare && hasMrtFareAndClearance(game)
    ? stops.map(station => ({ station, arrival: game._nearestFree(station.x, station.y) }))
      .filter(({ station, arrival }) => arrival && (!guard || !deadlyAt(game, arrival.x, arrival.y))
        && (!canUseStation || canUseStation(arrival, station)))
    : [];
}

function ferryLinks(game, guard) {
  const ferries = [];
  for (const { from, to } of game.world.ferryLinks || []) for (const side of [from, to]) {
    const landing = game.world.objectAt(side.x, side.y);
    if (landing?.def.type === 'ferry' && landing.destination) {
      const arrival = game._nearestFree(landing.destination.x, landing.destination.y);
      if (guard && arrival && deadlyAt(game, arrival.x, arrival.y)) continue;
      ferries.push({ landing, arrival });
    }
  }
  return ferries;
}

const previews = new WeakMap();
const sameTile = (a, b) => a?.x === b?.x && a?.y === b?.y;

// Only the visible preview is retained. Never use yesterday's boarding
// clearance, tide, station, target or walls when the player confirms.
function current(game, stamp) {
  const world = game.world, cfg = game.pathCfg();
  return stamp.world === world && stamp.rev === world._objRev && stamp.tide === world.tidalRoute?.open &&
    stamp.zones === world.zones && stamp.zoneCount === world.zones.length &&
    stamp.walls === cfg.grid && stamp.edges === cfg.edges && sameTile(stamp.from, game.playerTile());
}

function usePreview(game, goal, stations, ferries) {
  const stamp = previews.get(game);
  if (!stamp) return null;
  previews.delete(game);
  if (!sameTile(goal, stamp.goal) || !current(game, stamp)) return null;
  const trip = stations.length ? stamp.trips[0] : stamp.trips.find(t => !travelFare(t.legs));
  if (!trip || (stations.length && stations.length !== stamp.stations.length) ||
      stations.some(({ station, arrival }, i) => station !== stamp.stations[i].station ||
        !sameTile(arrival, stamp.stations[i].arrival)) || ferries.length !== stamp.ferries.length ||
      ferries.some(({ landing, arrival }, i) => landing !== stamp.ferries[i].landing ||
        !sameTile(arrival, stamp.ferries[i].arrival))) return null;
  const st = trip.st && stations[trip.st.index]?.station;
  const ferry = trip.ferry && ferries[trip.ferry.index]?.landing;
  if ((trip.st && !st) || (trip.ferry && !ferry)) return null;
  return { ...trip, goal, st, ferry };
}

/** A missing worker or incompatible map delegates to the normal search.
 *  Send only the collision grid and small sets of coordinates and names. */
export function prepareTravelPreview(game, points, itinerary, ready) {
  if (typeof Worker === 'undefined' || !game.player.alive || game._autoTrip || !game.world.wallGrid?.()) return ready(null);
  const world = game.world, cfg = game.pathCfg(), from = game.playerTile();
  const stations = stationLinks(game, true, false), ferries = ferryLinks(game, false);
  const targets = points.map(p => itinerary && p.done ? { done: true } : game._nearestFree(p.x, p.y));
  const stamp = { world, from, stations, ferries, rev: world._objRev, tide: world.tidalRoute?.open,
    zones: world.zones, zoneCount: world.zones.length, walls: cfg.grid, edges: cfg.edges, goal: targets[0] };
  requestTravel(game, {
    from, targets, itinerary, fare: MRT_FARE, coins: game.inventory.count('coins'),
    maxNodes: itinerary ? Infinity : MAP_ROUTE_SEARCH_LIMIT,
    stations: stations.map(({ station, arrival }, index) => ({ station: { index, name: station.name }, arrival })),
    ferries: ferries.map(({ landing, arrival }, index) => ({
      landing: { index, x: landing.x, y: landing.y, destination: { name: landing.destination.name } }, arrival })),
  }, trips => {
    if (!trips || !game.player.alive || !current(game, stamp)) return ready(null);
    if (itinerary) return ready(trips);
    const options = trips.map(({ legs }) => ({ legs, fare: travelFare(legs) }));
    if (ready(options) !== false && trips.length) previews.set(game, { ...stamp, trips });
  });
}

/** Build the network from the current map. Transit uses its real arrival
 *  tiles, including the dry fallback if an entrance has become blocked. */
export function planTravel(game, goals, { range = 0, cfg = game.pathCfg(), from = game.playerTile(), fare = true,
  details = false, walkLimit = 0, preferFastTravel = false, maxNodes, confirming = false,
  canUseStation, stops, allowFerries = true } = {}) {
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
  const mrtStations = () => stationLinks(game, fare, guard, canUseStation, stops);
  // Explicit short-walk preferences still apply when there is no rail option.
  // With rail available, automated trips compare it against the whole walk.
  const fastStations = (game._autoTrip || preferFastTravel) && walkLimit > 0 ? mrtStations() : null;
  if (walkLimit > 0 && !fastStations?.length) {
    const nearby = goals.filter((o) => Math.max(Math.abs(o.x - from.x), Math.abs(o.y - from.y)) <= walkLimit + range);
    const walk = findTravelRoute(cfg, from, nearby, { range, details, maxNodes });
    if (walk && walk.path.length <= walkLimit) return walk;
  }
  const stations = fastStations ?? mrtStations();
  const ferries = allowFerries ? ferryLinks(game, guard) : [];
  if (confirming && details && maxNodes === MAP_ROUTE_SEARCH_LIMIT && !game._autoTrip && !range &&
      goals.length === 1 && cfg === game.pathCfg() && sameTile(from, game.playerTile())) {
    const preview = usePreview(game, goals[0], stations, ferries);
    if (preview) return preview;
  }
  const canBoardMrtAt = (x, y) => legalMrtDeparture(world, x, y);
  return findTravelRoute(cfg, from, goals, { range, stations, ferries, canBoardMrtAt, details, maxNodes, preferMrt: !!game._autoTrip || preferFastTravel });
}
