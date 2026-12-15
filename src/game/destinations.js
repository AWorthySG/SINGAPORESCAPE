import { ALL_BOSS_IDS } from '../data/npcs.js';

export const FAVOURITE_LIMIT = 8;
export const RECENT_LIMIT = 5;
export const LANDMARK_LIMIT = 32;
export const LANDMARK_NAME_LIMIT = 36;
const LIVE_BOSS_DESTINATIONS = new Set(ALL_BOSS_IDS);

export function destinationKey({ x, y, boss }) { return boss ? `boss:${boss}` : `${x},${y}`; }

// A neighbourhood can sit within a wider combat or reputation region.
// Use its name on the map without changing what zoneAt returns for the tile.
export function heritageTownAt(world, point) {
  const towns = world?.heritageTowns;
  if (!towns || !point) return;
  for (const t of towns) {
    if (point.x >= t.x0 && point.x <= t.x1 && point.y >= t.y0 && point.y <= t.y1) return t;
  }
}

export function readDestination(world, point) {
  if (!point || !Number.isInteger(point.x) || !Number.isInteger(point.y) || !world?.inBounds(point.x, point.y)) return null;
  const label = (typeof point.label === 'string' && point.label.trim().slice(0, 80)) || 'Map pin';
  const result = { x: point.x, y: point.y, label };
  if (LIVE_BOSS_DESTINATIONS.has(point.boss)) result.boss = point.boss;
  return result;
}

function readList(world, entries, limit) {
  const points = new Map();
  for (const entry of Array.isArray(entries) ? entries.slice(0, limit) : []) {
    const point = readDestination(world, entry);
    if (point && !points.has(destinationKey(point))) points.set(destinationKey(point), point);
  }
  return [...points.values()];
}

export function readDestinations(world, saved) {
  return {
    favourites: readList(world, saved?.favourites, FAVOURITE_LIMIT),
    recents: readList(world, saved?.recents, RECENT_LIMIT),
  };
}

// Personal landmarks always refer to a tile, even if a roaming boss or a
// temporary event was standing there. Keep them separate from favourites.
function landmarkTile(world, { x, y } = {}) {
  return Number.isInteger(x) && Number.isInteger(y) && world.inBounds(x, y)
    && y < (world.mapHeight ?? world.height) && !world.zoneAt(x, y)?.instance;
}

function landmarkName(value) {
  return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ').slice(0, LANDMARK_NAME_LIMIT) : '';
}

export function readLandmarks(world, entries) {
  const points = new Map();
  for (const entry of Array.isArray(entries) ? entries.slice(0, LANDMARK_LIMIT) : []) {
    const label = landmarkName(entry?.label);
    if (!label || !landmarkTile(world, entry)) continue;
    const { x, y } = entry;
    points.set(`${x},${y}`, { x, y, label });
  }
  return [...points.values()];
}

// Capture the tile underfoot when Mark is pressed. A walk can continue
// while the player types, so neither the route target nor the cursor will do.
export function currentLandmark(game) {
  const { player, world } = game;
  if (!player.alive || game.waves?.active || !landmarkTile(world, player)) return null;
  const { x, y } = player;
  const previous = game.personalLandmarks?.find((p) => p.x === x && p.y === y);
  return { x, y, label: previous?.label || heritageTownAt(world, player)?.name || world.zoneAt(x, y)?.name || 'Map pin' };
}

export function saveLandmark(game, point) {
  const [pin] = readLandmarks(game.world, [point]);
  if (!pin) return null;
  const saved = game.personalLandmarks ??= [];
  const i = saved.findIndex((p) => p.x === pin.x && p.y === pin.y);
  if (i < 0 && saved.length >= LANDMARK_LIMIT) return null;
  if (i < 0) saved.push(pin);
  else saved[i] = pin;
  game.saveSoon = true;
  return pin;
}

export function removeLandmark(game, { x, y }) {
  const saved = game.personalLandmarks;
  const i = saved?.findIndex((p) => p.x === x && p.y === y) ?? -1;
  if (i < 0) return false;
  saved.splice(i, 1);
  game.saveSoon = true;
  return true;
}

export function setFavourite(game, entry) {
  const point = readDestination(game.world, entry);
  if (!point) return false;
  const saved = game.destinations ??= readDestinations(game.world);
  const index = saved.favourites.findIndex((other) => destinationKey(other) === destinationKey(point));
  if (index >= 0) saved.favourites.splice(index, 1);
  else if (saved.favourites.length < FAVOURITE_LIMIT) saved.favourites.push(point);
  else return false;
  game.saveSoon = true;
  return true;
}

export function rememberDestination(game, entry) {
  const point = readDestination(game.world, entry);
  if (!point) return;
  const saved = game.destinations ??= readDestinations(game.world);
  saved.recents = [point, ...saved.recents.filter((other) => destinationKey(other) !== destinationKey(point))].slice(0, RECENT_LIMIT);
  game.saveSoon = true;
}

/** Describe the leg the live planner is actually following. A direct MRT
 *  hop happens before the walk starts, so only pending transfers appear. */
export function routeLeg(trip, world) {
  if (trip.boarding) {
    const access = world.zoneAt(trip.boarding.x, trip.boarding.y)?.name;
    return `${access ? `Walk to ${access}` : 'Walk to MRT access'} → MRT to ${trip.st.name}`;
  }
  if (trip.ferry) {
    const { x, y, destination } = trip.ferry;
    const link = world.ferryLinks?.flatMap(({ from, to }) => [from, to]).find((pier) => pier.x === x && pier.y === y);
    const cross = `Ferry to ${destination.name}`;
    return trip.path.length ? `Walk to ${link?.name || 'the landing'} → ${cross}` : cross;
  }
  return 'Walking';
}
