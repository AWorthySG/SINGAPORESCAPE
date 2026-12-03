import { NPCS } from '../data/npcs.js';

export const FAVOURITE_LIMIT = 8;
export const RECENT_LIMIT = 5;

export function destinationKey({ x, y, boss }) { return boss ? `boss:${boss}` : `${x},${y}`; }

export function readDestination(world, point) {
  if (!point || !Number.isInteger(point.x) || !Number.isInteger(point.y) || !world.inBounds(point.x, point.y)) return null;
  const label = (typeof point.label === 'string' && point.label.trim().slice(0, 80)) || 'Map pin';
  const result = { x: point.x, y: point.y, label };
  if (typeof point.boss === 'string' && Object.hasOwn(NPCS, point.boss) && NPCS[point.boss].boss) result.boss = point.boss;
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
