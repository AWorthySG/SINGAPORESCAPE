import { BRANCHES } from '../data/neighbourhoods.js';
import { TERRAIN as T } from '../data/world.js';

// Fit branches after the last moves of the workshops and work sites. The
// counter is an interaction point only, so it never changes a saved route.
export function installFoodCounters(world, npcs) {
  const occupied = new Set();
  const reserve = ({ x, y }) => occupied.add(world.idx(x, y));
  for (const n of npcs) reserve({ x: n.spawnX ?? n.x, y: n.spawnY ?? n.y });
  for (const place of [...world.stations, world.spawnPoint, world.respawnPoint]) {
    if (!place) continue;
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) reserve({ x: place.x + i, y: place.y + j });
  }
  const counters = [];
  const clear = (x, y) => !world.isBlocked(x, y) && !world.objectAt(x, y)
    && !occupied.has(world.idx(x, y)) && !world.boardwalkAt?.(x, y);
  for (const [district, chain, ax, ay] of BRANCHES) {
    const anchor = world.authoredTile({ x: ax, y: ay });
    let best, score = Infinity;
    for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) {
      const x = anchor.x + dx, y = anchor.y + dy;
      if (!clear(x, y) || !clear(x, y + 1) || world.zoneAt(x, y)?.name !== district) continue;
      const t = world.terrainAt(x, y);
      if (t === T.PATH || t === T.WATER || t === T.WOOD) continue;
      if (counters.some((shop) => Math.abs(shop.x - x) < 5 && Math.abs(shop.y - y) < 4)) continue;
      // Prefer paved sites with room for the whole facade. A compact
      // frontage can fit a busier street without covering a neighbour.
      let gap = 0;
      for (let j = -2; j <= 0; j++) for (let i = -1; i <= 1; i++) {
        if (!clear(x + i, y + j) || world.terrainAt(x + i, y + j) === T.PATH) gap += j === -2 ? 1 : 5;
      }
      if (gap >= 5) continue;
      const cost = Math.abs(dx) + Math.abs(dy) + gap * 2 + (t === T.STONE || t === T.SAND ? 0 : 3);
      if (cost < score) { score = cost; best = { x, y, compact: gap > 0 }; }
    }
    if (best) counters.push(world.addObject(`counter_${chain}`, best.x, best.y, { compact: best.compact, wasWalkable: true }));
  }
  return counters;
}
