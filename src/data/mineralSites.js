import { getObject } from './objects.js';
import { keepsLane } from './gatheringLayout.js';
import { TERRAIN } from './world.js';
import { geographicTile } from './worldlayout.js';

const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const SITES = [
  ['laterite_rock', [[66, 18], [68, 19], [71, 19], [69, 22], [73, 22], [71, 23]]],  // Bukit Timah mine hill
  ['quartz_rock', [[213, 59], [216, 60], [214, 62], [217, 64], [215, 66], [219, 67]]],  // Ubin Granite Quarry
];

// Add the new seams on open tiles in the existing mines, after their placement
// and safety passes. These authored coordinates survive both layouts and keep
// the original mines, encounters and save aliases where players expect them.
export function placeNewMinerals(data) {
  const { width, objects, terrain, npcSpawns, resourceZones } = data;
  const tile = (x, y) => y * width + x;
  const occupied = new Set(), blocked = new Set();
  for (const o of objects) {
    const d = getObject(o.objId), [wide, deep] = d.footprint || [1, 1];
    for (let dy = 0; dy < deep; dy++) for (let dx = 0; dx < wide; dx++) {
      const at = tile(o.x + dx, o.y - dy);
      occupied.add(at);
      if (d.blocking || d.footprint) blocked.add(at);
    }
    for (const origin of [o.miningOrigin, o.gatheringOrigin]) {
      if (origin) occupied.add(tile(origin.x, origin.y));
    }
  }
  for (const { x, y } of npcSpawns) occupied.add(tile(x, y));
  for (const { from, to } of data.ferryLinks || []) {
    occupied.add(tile(from.x, from.y));
    occupied.add(tile(to.x, to.y));
  }
  const quarry = resourceZones.find((o) => o.id === 'ubin_quarry');
  const walkable = (at) => terrain[at] !== TERRAIN.WATER && !blocked.has(at);
  for (const [objId, points] of SITES) for (const [ax, ay] of points) {
    const { x, y } = data.layout === 'singapore' ? geographicTile(ax, ay) : { x: ax, y: ay };
    const at = tile(x, y), ground = terrain[at];
    if (occupied.has(at) || ground === TERRAIN.WATER || ground === TERRAIN.PATH || ground === TERRAIN.WOOD) continue;
    if (SIDES.filter(([dx, dy]) => walkable(tile(x + dx, y + dy))).length < 2 || !keepsLane(x, y, width, walkable)) continue;
    occupied.add(at);
    blocked.add(at);
    objects.push({ objId, x, y, wasWalkable: true });
    if (quarry && x >= quarry.x0 && x <= quarry.x1 && y >= quarry.y0 && y <= quarry.y1) quarry.count++;
  }
}
