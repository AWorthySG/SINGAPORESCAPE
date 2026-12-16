// These groves are added after both layouts have finished placing resources,
// ferry links and encounters. Their surveyed sites leave the seeded map alone.
import { keepsLane, spawnReach } from './gatheringLayout.js';
import { getObject } from './objects.js';
import { TERRAIN } from './world.js';

const GROVES = [
  // On the Singapore map Temasek Ruins ends at x 482, beside Kampong Glam.
  // Twelve tiles east of that edge, no Temasek monster's reach (8) plus the
  // grove's ring (3) can touch this grove, wherever its seeded spawns land.
  { id: 'kampong_gelam_grove', name: 'Kampong Gelam Grove', objId: 'gelam_tree',
    legacy: [72, 40], singapore: [494, 339] },
  { id: 'buloh_sea_apple_grove', name: 'Buloh Sea Apple Grove', objId: 'sea_apple_tree',
    legacy: [46, 142], singapore: [254, 71] },
];
const SIDES = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const OFFSETS = [-2, 0, 2];   // a walkway between each row and column
const RING = 3;               // includes the open ring around the trees

export function placeNewGroves(data) {
  const { width, height, terrain, objects, npcSpawns, zones, groves } = data;
  const idx = (x, y) => y * width + x;
  const reserved = new Set(), blocked = new Set();
  for (const o of objects) {
    const def = getObject(o.objId), [w, h] = def.footprint || [1, 1];
    for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) {
      const at = idx(o.x + dx, o.y - dy);
      reserved.add(at);
      if (def.blocking || def.footprint) blocked.add(at);
    }
    for (const origin of [o.miningOrigin, o.gatheringOrigin]) if (origin) reserved.add(idx(origin.x, origin.y));
  }
  for (const { from, to } of data.ferryLinks || []) {
    reserved.add(idx(from.x, from.y));
    reserved.add(idx(to.x, to.y));
  }
  for (const p of [data.spawnPoint, data.respawnPoint]) reserved.add(idx(p.x, p.y));
  const threats = [];
  for (const npc of npcSpawns) {
    reserved.add(idx(npc.x, npc.y));
    const reach = spawnReach(npc);
    if (reach) threats.push({ x: npc.x, y: npc.y, reach });
  }

  const layout = data.layout === 'singapore' ? 'singapore' : 'legacy';
  for (const plan of GROVES) {
    const { id, name, objId } = plan, [cx, cy] = plan[layout];
    const x0 = cx - 2, y0 = cy - 2, x1 = cx + 2, y1 = cy + 2;
    if (cx < RING || cy < RING || cx + RING >= width || cy + RING >= height || groves.some(g => g.id === id)) continue;
    const region = zones.find(z => cx >= z.x0 && cx <= z.x1 && cy >= z.y0 && cy <= z.y1)?.name;
    const gap = (x, y) => Math.max(Math.abs(x - cx), Math.abs(y - cy));
    if (!region || threats.some(n => gap(n.x, n.y) <= n.reach + RING)) continue;

    const trees = OFFSETS.flatMap(dy => OFFSETS.map(dx => ({
      objId, x: cx + dx, y: cy + dy, wasWalkable: true,
    })));
    if (trees.some(({ x, y }) => {
      const at = idx(x, y), ground = terrain[at];
      return reserved.has(at) || (ground !== TERRAIN.GRASS && ground !== TERRAIN.DARKGRASS);
    })) continue;
    const treeTiles = new Set(trees.map(o => idx(o.x, o.y)));
    const open = at => terrain[at] !== TERRAIN.WATER && !blocked.has(at) && !treeTiles.has(at);
    // Every former exit around each new trunk stays connected, and each has
    // a dry tile beside it to work from.
    if (trees.some(({ x, y }) => !keepsLane(x, y, width, open)
      || !SIDES.some(([dx, dy]) => open(idx(x + dx, y + dy))))) continue;

    for (const at of treeTiles) { reserved.add(at); blocked.add(at); }
    objects.push(...trees);
    groves.push({ id, name, objId, kind: 'grove', region, cx, cy, x0, y0, x1, y1, count: trees.length });
  }
}
