// A street tree is a real Woodcutting object. Survey the same positions that
// are painted on the map, once, after all buildings and worksites are fixed.
import { gatheringFits } from '../data/gatheringLayout.js';
import { getObject } from '../data/objects.js';
import { RAIL_GARDENS, RAIL_PALMS } from '../data/streetGardens.js';
import { TERRAIN } from '../data/terrain.js';
import { districtGardens } from '../render/districtscenery.js';
import { DISTRICT_VIEWS } from '../render/neighbourhoods.js';
import { ENTRANCES } from '../render/rail/entrances.js';
import { parkLane } from '../render/rail/streetscape.js';
import { HOME_H, HOME_W } from './home.js';
import { wildTreeKind } from './wildtrees.js';

const PALM_SHORES = new Set(['Sentosa Beach', 'Pulau Ubin', 'Changi Coast', 'Pulau Hantu']);
const PLANTING = new Set(['trees', 'palms', 'garden']);
const SOIL = new Set([TERRAIN.GRASS, TERRAIN.DARKGRASS, TERRAIN.SAND]);
// Look behind the kerb first. Ties are resolved in a fixed order on both
// prepared and newly generated islands, independent of the gameplay RNG.
const NEARBY = [];
for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) {
  NEARBY.push([x, y]);
}
NEARBY.sort(([x,y], [u,v]) => x*x + y*y - u*u - v*v);

function reserves(game, view) {
  const { world, npcs, home } = game;
  const w = world.width, h = world.mapHeight;
  const taken = new Uint8Array(w * h);
  function rect(left, top, right, bottom) {
    const x0 = Math.max(0, left), x1 = Math.min(w, right + 1);
    for (let y = Math.max(top, 0); y < h && y <= bottom; y++) taken.fill(1, y*w + x0, y*w + x1);
  }
  function keep({ x, y }, r = 1) {
    rect(x-r, y-r, x+r, y+r);
  }
  for (const o of world.objects) {
    if (!o.def.footprint && o.objId !== 'shrine' && o.def.type !== 'foodcounter') {
      keep(o);
      continue;
    }
    const [width, depth] = o.def.footprint || [1,1];
    // Include approaches around the entire footprint, even at nonblocking
    // counters, and leave space above the tallest objects.
    const top = o.objId === 'shrine' ? 5 : o.def.type === 'foodcounter' ? 2 : depth;
    rect(o.x-1, o.y-top, o.x+width, o.y+1);
  }
  for (const p of world.npcSpawns) keep(p);
  for (const n of npcs) {
    keep(n);
    keep({ x: n.spawnX, y: n.spawnY });
  }
  for (const station of world.stations) keep(station, 2);
  for (const { from, to } of world.ferryLinks) { keep(from, 3); keep(to, 3); }
  for (const spawn of [world.spawnPoint, world.respawnPoint]) if (spawn) keep(spawn, 3);
  if (home?.origin) {
    const { x, y } = home.origin;
    rect(x-2, y-2, x+HOME_W+2, y+HOME_H+2);
  }
  for (const a of [...world.groves, ...world.resourceZones]) rect(a.x0-1, a.y0-1, a.x1+1, a.y1+1);
  for (const p of view.scenery) keep(p);
  for (const { after } of view.errands) keep(after);
  for (const { x, y, span, above, design } of [...view.places, ...view.regional]) {
    // The upper part of a cycle-path picture is the planting strip.
    const lane = design === parkLane;
    rect(x-span, y-(lane ? 1 : above-1), x+span, y+1);
  }
  for (const { x, y, width } of view.floors) rect(x, y, x+width-1, y);
  for (const { tiles, plaza } of view.courts) {
    for (const index of tiles.keys()) taken[index] = 1;
    if (plaza) for (const { tx, ty } of plaza.tiles) taken[world.idx(tx, ty)] = 1;
  }
  return { taken, keep };
}

export function installStreetTrees(game, canChop) {
  const { world, npcs } = game;
  const view = districtGardens(world, npcs);
  const { taken, keep } = reserves(game, view);
  const start = world.spawnPoint;
  // A nonblocking definition for each street species keeps the square open
  // throughout chopping, depletion and regrowth. Never change a wild grove.
  const species = new Map();
  function plant(site, dx, dy, palm = false) {
    const district = world.zoneAt(site.x, site.y);
    for (const [i, j] of NEARBY) {
      const x = site.x + dx + i, y = site.y + dy + j;
      if (!world.inBounds(x, y) || y >= world.mapHeight) continue;
      if (site.design === parkLane && y >= site.y) continue;
      const k = world.idx(x,y);
      if (taken[k] || world.baseBlocked[k] || !SOIL.has(world.terrain[k]) ||
          world.zoneAt(x,y) !== district || world.cliffEdges?.[k] || world.rampAt(x,y) ||
          world.boardwalkAt(x,y) || world.gatheringNodeAtOrigin(x,y) || !canChop(x,y)) continue;
      const starter = Math.abs(x-start.x) + Math.abs(y-start.y) < 45;
      const roll = ((x * 13 + y * 29) % 100) / 100;
      const kind = palm || starter ? 'tree' :
        district?.name === 'Tekong Badlands' ? 'mangrove' : wildTreeKind(district, roll);
      if (!kind || !gatheringFits(getObject(kind), district)) continue;
      const id = palm ? (x%2 ? 'palm' : 'leaning_palm') : kind;
      if (!species.has(id)) {
        const def = { ...getObject(kind), blocking: false };
        if (palm) {
          const { name, examine } = getObject(id);
          Object.assign(def, { name, label: name, examine, emoji: '🌴' });
        }
        species.set(id, def);
      }
      const extra = { def: species.get(id), wild: true, wasWalkable: true, streetTree: true };
      if (palm) extra.art = 'obj-' + id;
      const tree = world.addObject(kind, x, y, extra);
      // addObject sets collision from the canonical tree definition. Restore
      // the previously open tile to match this instance's walkable verge.
      world.baseBlocked[k] = 0;
      keep(tree);
      return;
    }
  }
  for (const p of view.places) {
    if (p.design !== parkLane) continue;
    plant(p, -2, -2);
    plant(p, 0, -3);
    plant(p, 2, -2);
  }
  for (const st of world.stations) {
    const entry = ENTRANCES[st.id];
    if (!entry || !(PLANTING.has(entry[4]) || PLANTING.has(entry[5]))) continue;
    const palm = entry[4] === 'palms' || entry[5] === 'palms';
    plant(st, -3, -2, palm);
    plant(st, 3, -2, palm);
  }
  for (const p of view.places) {
    if (!RAIL_GARDENS.has(p.stationId) && p.design !== DISTRICT_VIEWS[p.district]) continue;
    const palm = PALM_SHORES.has(p.district);
    plant(p, -p.span-1, -1, palm || RAIL_PALMS.has(p.stationId));
    plant(p, p.span+1, -2, palm);
  }
}
