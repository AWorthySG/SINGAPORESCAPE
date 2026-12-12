import { TERRAIN } from './world.js';

// A short west-to-east spur from the west bank of the pond near Buloh MRT.
// The deck is level with the approach. Its footprint stays water for fishing
// and shoreline rendering, with a walkable surface for the player.
export function bulohBoardwalk(world) {
  if (world.layout !== 'singapore') return null;
  const approach = { x: 236, y: 68 };
  const entry = { x: 237, y: 68 };
  const lookout = { x: 242, y: 67 };
  const tiles = [entry, ...Array.from({ length: 5 }, (_, i) => ({ x: entry.x + 1 + i, y: entry.y })),
    { x: lookout.x - 1, y: lookout.y }, lookout];
  if (world.isBlocked(approach.x, approach.y) || tiles.some(({ x, y }) =>
    !world.inBounds(x, y) || world.terrainAt(x, y) !== TERRAIN.WATER || world.objectAt(x, y))) return null;
  const cells = new Set(tiles.map(({ x, y }) => world.idx(x, y)));
  if (world.npcSpawns.some(({ x, y }) => cells.has(world.idx(x, y)))) return null;
  return { approach, entry, lookout, tiles, cells,
    x0: entry.x, y0: lookout.y, x1: lookout.x, y1: entry.y };
}
