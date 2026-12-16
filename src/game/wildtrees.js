// The original Singapore planting pass keeps its seeded order so old island
// recordings and freshly surveyed maps agree. It promotes a first set of
// woodland markers and grows new trees in open ground. Once all other sites
// are in place, restoreWoodland resolves the remaining markers and palms in
// both layouts without moving any object or opening or closing a path.
//
// New clumps of wild trees grow on grass and forest floor. Each kind suits
// its region's level band. Each keeps a tile clear all round so the woods
// stay walkable and never block a door, stall, station or ferry.
//
// These trees are marked `wild`. Unlike the surveyed worksites (gatheringLayout.js)
// they may stand where monsters roam, as trees do in any wood: auto gather and
// the "Best" picks only go to a node clear of danger (whatnext.js
// safeToGather), so they pass these by while the monsters are a threat.
//
// It is all seeded (WILD_SEED and fixed noise), so the map is the same on
// every load, and no save refers to these trees: a player saved where one now
// stands is stood beside it on load (`wasWalkable`, save.js).
import { getObject, OBJECTS } from '../data/objects.js';
import { TOWN_DISTRICTS } from '../data/townDistricts.js';
import { HUNTER_SITES } from './landResourceSites.js';
import { TOWN_RESIDENTS } from '../data/townResidents.js';
import { gatheringFits, keepsLane, reachableFrom } from '../data/gatheringLayout.js';
import { TERRAIN, mulberry32, fbm } from '../data/world.js';
import { HOME_W, HOME_H } from './home.js';
import { TRAINING_SITE_IDS } from './trainingSites.js';
import { placementStep } from './bakedPlacements.js';

export const WILD_SEED = 20261201;
// The later gathering survey can recognise a natural clearing even on a
// map built without wild trees. Keep the seeded rolls here in their order.
export const wildTreeDensity = (x, y) => Math.max(0, (fbm(x / 11, y / 11, 91) - 0.42) / 0.3);

// Seeded planting by the region's level band. No new growth in Temasek or
// the Peaks. The final pass only works with trees already on the map.
const BANDS = [
  { below: 40, kinds: [['tree', 6], ['oak', 3], ['gelam_tree', 1]] },
  { below: 60, kinds: [['angsana', 5], ['teak', 4], ['mahogany', 1]] },
  { below: 150, kinds: [['rain_tree', 4], ['mahogany', 4], ['yew_tree', 2]] },
  // Only some of the old woodland in these regions becomes magic trees.
  { below: 290, kinds: [['magic_tree', 1]], share: 0.35 },
];
export const MAX_WILD_LEVEL = 99;   // endgame trees (100+) only grow in their groves
const START_PLAIN = 45;      // tiles (x plus y) from the spawn where only plain trees are planted
// Regions you start in or pass through first: their open ground keeps to the plainest trees.
const STARTER = new Set(['Bukit Timah', 'MacRitchie Reservoir', 'Sentosa Beach']);
// Keep seeded clumps outside towns.
const TOWN_ZONES = new Set(['Kampong Glam', 'Chinatown', 'Transit Road, Nee Soon Camp']);

/** The wild kind for a tile in `zone`, from a roll `r` in 0..1; null where none grows. */
export function wildTreeKind(zone, r) {
  if (zone?.wilderness || zone?.instance) return null;
  const band = BANDS.find((b) => (zone?.lo || 0) < b.below);
  if (!band) return null;
  const kinds = STARTER.has(zone?.name) ? [['tree', 1]] : band.kinds;
  const total = kinds.reduce((s, [, n]) => s + n, 0);
  let left = r * total;
  for (const [id, n] of kinds) { left -= n; if (left < 0) return id; }
  return kinds.at(-1)[0];
}

/** Turn the reachable woodland into real trees and plant the wild ones.
 *  Returns { converted, planted }. */
export function growWildTrees(game) {
  const world = game.world, w = world.width, h = world.mapHeight || world.height;
  // A prepared island already knows which woodland turns and where each wild
  // tree stands (bakedPlacements.js): [object, kind] and [tile, kind].
  const step = placementStep(world, 'wildTrees');
  if (step.replaying) {
    const { converted = [], planted = [] } = step.pick() || {};
    for (const [k, kind] of converted) becomeTree(world.objects[k], kind);
    for (const [i, kind] of planted) world.addObject(kind, i % w, Math.floor(i / w), { wild: true, wasWalkable: true });
    return { converted: converted.length, planted: planted.length };
  }
  const T = TERRAIN, idx = (x, y) => y * w + x, N = w * h;
  const rect = (grid, x0, y0, x1, y1) => {
    for (let y = Math.max(0, y0); y <= Math.min(h - 1, y1); y++) grid.fill(1, y * w + Math.max(0, x0), y * w + Math.min(w, x1 + 1));
  };
  const blocked = (i) => world.baseBlocked[i];

  // Ground kept clear: round everything placed, every person, the stations,
  // ferries and spawn, the home plot, the groves and the towns.
  const crowd = new Uint8Array(N);
  for (const o of world.objects) {
    const [fw, fd] = o.def.footprint || [1, 1];
    // Workshops, stalls, signs and set pieces get room to be walked up to; a
    // gathering node or a plant needs only its neighbours left open. (A
    // training site's nodes keep two tiles clear of other skills' nodes.)
    const r = ['tree', 'rock', 'fishing', 'scenery'].includes(o.def.type) && !o.def.footprint && !TRAINING_SITE_IDS.has(o.objId) ? 1 : 2;
    rect(crowd, o.x - r, o.y - fd + 1 - r, o.x + fw - 1 + r, o.y + r);
    for (const p of [o.gatheringOrigin, o.miningOrigin]) if (p) rect(crowd, p.x - 1, p.y - 1, p.x + 1, p.y + 1);
  }
  // Townsfolk keep their strolling space and bosses keep their clearing.
  for (const n of game.npcs) {
    const r = n.def?.boss ? 4 : n.def?.attackable ? 1 : 2 + (n.wander || 0), x = n.spawnX ?? n.x, y = n.spawnY ?? n.y;
    rect(crowd, x - r, y - r, x + r, y + r);
  }
  const origins = [world.spawnPoint, ...world.stations, ...world.ferryLinks.flatMap(({ from, to }) => [from, to])].filter(Boolean);
  for (const p of [...origins, world.respawnPoint].filter(Boolean)) rect(crowd, p.x - 4, p.y - 4, p.x + 4, p.y + 4);
  // These surveyed traps and both approaches must stay clear after the
  // shoreline creatures have moved. The traps themselves go in after growth.
  for (const site of HUNTER_SITES) {
    for (const [x, y] of site[world.layout] || []) rect(crowd, x - 1, y - 1, x + 1, y + 1);
  }
  const home = game.home?.origin;   // the house, its pens, hives and kite pole go up here later
  if (home) rect(crowd, home.x - 8, home.y - 8, home.x + HOME_W + 8, home.y + HOME_H + 8);
  for (const a of [...world.groves, ...world.resourceZones]) rect(crowd, a.x0 - 2, a.y0 - 2, a.x1 + 2, a.y1 + 2);
  for (const [x0, y0, x1, y1] of world.towns) rect(crowd, Math.min(x0, x1) - 3, Math.min(y0, y1) - 3, Math.max(x0, x1) + 3, Math.max(y0, y1) + 3);
  // District scenery and residents are installed after the natural trees.
  // Reserve their finished streets and posts before filling the open ground.
  for (const { square, lanes, annex } of Object.values(TOWN_DISTRICTS)) {
    const areas = [square, ...lanes];
    if (annex) areas.push(annex.ground);
    const a = world.authoredTile({ x: Math.min(...areas.map(([x]) => x)), y: Math.min(...areas.map(([, y]) => y)) });
    const b = world.authoredTile({ x: Math.max(...areas.map(([, , x]) => x)), y: Math.max(...areas.map(([, , , y]) => y)) });
    rect(crowd, a.x - 3, a.y - 3, b.x + 3, b.y + 3);
  }
  for (const { at: [sx, sy], routine } of Object.values(TOWN_RESIDENTS)) {
    const { x, y } = world.authoredTile({ x: sx, y: sy });
    const r = routine === 'villager' ? 5 : 2;
    rect(crowd, x - r, y - r, x + r, y + r);
  }

  // Dry ground you can walk to from a station, a ferry or the spawn (not the Wilderness).
  const land = new Uint8Array(N), queue = new Int32Array(N);
  let head = 0, tail = 0;
  const visit = (x, y) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const i = idx(x, y), z = world.zoneAt(x, y);
    if (land[i] || blocked(i) || z?.wilderness || z?.instance) return;
    land[i] = 1; queue[tail++] = i;
  };
  for (const p of origins) visit(p.x, p.y);
  while (head < tail) {
    const i = queue[head++], x = i % w, y = (i - x) / w;
    visit(x + 1, y); visit(x - 1, y); visit(x, y + 1); visit(x, y - 1);
  }
  const approach = (x, y) => land[idx(x + 1, y)] || land[idx(x - 1, y)] || land[idx(x, y + 1)] || land[idx(x, y - 1)];
  const spawn = world.spawnPoint;
  const fits = (id, zone, x, y) => {
    const def = getObject(id);
    if (def?.type !== 'tree' || def.level > MAX_WILD_LEVEL || !gatheringFits(def, zone)) return false;
    return !(def.level > 25 && Math.abs(x - spawn.x) + Math.abs(y - spawn.y) < 30);   // (as gatheringLayout.js)
  };
  const inArea = (o, a) => o.x >= a.x0 - 1 && o.x <= a.x1 + 1 && o.y >= a.y0 - 1 && o.y <= a.y1 + 1;
  const worksite = (o) => world.groves.some((a) => inArea(o, a)) || world.resourceZones.some((a) => inArea(o, a));

  // 1. Woodland trees you can walk up to become real trees.
  const rng = mulberry32(WILD_SEED);
  const converted = [];
  for (const [k, o] of world.objects.entries()) {
    if (o.objId !== 'forest_tree' || o.y >= h || !approach(o.x, o.y) || worksite(o)) continue;
    const zone = world.zoneAt(o.x, o.y), was = o.art?.startsWith('tree-') ? o.art.slice(5) : null;
    const share = BANDS.find((b) => (zone?.lo || 0) < b.below)?.share ?? 1;
    if (!(was && fits(was, zone, o.x, o.y)) && rng() >= share) continue;
    const kind = was && fits(was, zone, o.x, o.y) ? was : wildTreeKind(zone, rng());
    if (!kind || !fits(kind, zone, o.x, o.y)) continue;
    becomeTree(o, kind);
    converted.push([k, kind]);
  }

  // 2. Wild trees in natural clumps on open grass and forest floor.
  // Ground within reach of a monster that would set on you: a tree must not
  // close the safe ways between them, which the worksites' approaches use.
  const danger = new Uint8Array(N);
  for (const n of game.npcs) {
    if (!n.attackable || !n.def?.aggressive) continue;
    const r = (n.wander || 0) + Math.max(n.def.aggroRange || 4, n.def.boss ? 8 : 0) + 1;
    rect(danger, n.spawnX - r, n.spawnY - r, n.spawnX + r, n.spawnY + r);
  }
  const walk = (i) => !blocked(i);
  const safeWalk = (i) => !blocked(i) && !danger[i];
  // The hills' stairs and cliffs (relief.js) were laid out around the ground
  // as it was before these trees: a tree by a cliff or stair could close the
  // only way up a terrace, which the flat lane check above can't see. So a
  // tree stands only where the ground two tiles round it is all one level.
  const offTheSlopes = (x, y) => {
    if (!world.relief) return true;
    const L = world.heightAt(x, y);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (world.heightAt(x + dx, y + dy) !== L || world.rampAt(x + dx, y + dy)) return false;
    }
    return true;
  };
  const planted = [];
  for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) {
    const i = idx(x, y), t = world.terrain[i];
    if ((t !== T.GRASS && t !== T.DARKGRASS) || blocked(i) || crowd[i] || !land[i]) continue;
    // Thick where the clump noise is high, thicker on the dark forest floor.
    const density = wildTreeDensity(x, y);
    if (rng() >= (t === T.DARKGRASS ? 0.16 : 0.07) * density) continue;
    const zone = world.zoneAt(x, y);
    if (TOWN_ZONES.has(zone?.name)) continue;
    // A tile clear all round of every road, plaza and blocking thing.
    let open = true;
    for (let dy = -1; dy <= 1 && open; dy++) for (let dx = -1; dx <= 1; dx++) {
      const j = idx(x + dx, y + dy), u = world.terrain[j];
      if ((dx || dy) && (blocked(j) || u === T.PATH || u === T.WOOD || u === T.STONE)) { open = false; break; }
    }
    if (!open || !keepsLane(x, y, w, walk) || (!danger[i] && !keepsLane(x, y, w, safeWalk))) continue;
    // A new player's first walk out of town passes plain trees only.
    const kind = Math.abs(x - spawn.x) + Math.abs(y - spawn.y) < START_PLAIN ? 'tree' : wildTreeKind(zone, rng());
    // (Checked after the rolls, so the trees elsewhere on the map stay put.)
    if (!kind || !fits(kind, zone, x, y) || !offTheSlopes(x, y)) continue;
    world.addObject(kind, x, y, { wild: true, wasWalkable: true });
    land[i] = 0;
    planted.push([i, kind]);
  }
  step.pick(() => ({ converted, planted }));
  return { converted: converted.length, planted: planted.length };
}

// Old woodland you can walk up to, made a real tree of `kind`.
function becomeTree(o, kind) {
  o.objId = kind; o.def = getObject(kind); o.wild = true;
  delete o.art;
}

// All three source markers already block one square. Keep each instance,
// including its timer registration and tile lookup, and change only its role.
const PALMS = new Set(['palm', 'leaning_palm']);
const SIDES = [[1, 0], [0, 1], [-1, 0], [0, -1]];

// The street planting pass preserves walkability, so it and the woodland
// conversion can share one final survey of the approaches to every tree.
export function woodlandAccess(world) {
  const { width: w, mapHeight: h, baseBlocked } = world;
  const starts = [world.spawnPoint, world.respawnPoint, ...world.stations,
    ...world.ferryLinks.flatMap(({ from, to }) => [from, to])].filter(Boolean);
  const step = world.cliffEdges && ((i, j) => world.stepOk(i % w, Math.floor(i / w), j % w, Math.floor(j / w)));
  const land = reachableFrom(w, h, starts, i => !baseBlocked[i], step);
  return (x, y) => SIDES.some(([dx, dy]) => {
    const a = x + dx, b = y + dy;
    return a >= 0 && a < w && b >= 0 && b < h && land[b * w + a] && (!step || world.stepOk(a, b, x, y));
  });
}

export function restoreWoodland(world, canChop = woodlandAccess(world)) {
  const thicket = { ...getObject('bush'), blocking: true };
  for (const o of world.objects) {
    const source = o.objId;
    const palm = PALMS.has(source);
    const marker = o.def.type === 'scenery' && (palm || source === 'forest_tree' || o.art?.startsWith('tree-'));
    // Check earlier wild growth too, now that the last buildings and sites
    // are in. Authored gathering nodes and quest objects stay as placed.
    if (!marker && !(o.wild && o.def.type === 'tree')) continue;
    if (world.objectAt(o.x, o.y) !== o || !canChop(o.x, o.y)) {
      // A solid thicket in the interior of a wood keeps the same collision
      // boundaries without showing an unreachable axe target.
      o.objId = 'bush';
      o.def = thicket;
      delete o.art;
      delete o.wild;
      continue;
    }
    if (!marker) continue;
    o.woodland = source;
    if (palm) {
      // Retain the beach artwork and the palm's name. These yield ordinary
      // logs and use the standard level-one tree's stump and regrowth.
      const { name, examine } = o.def;
      becomeTree(o, 'tree');
      o.def = { ...o.def, name, label: name, emoji: '🌴', examine };
      o.art = `obj-${source}`;
    } else {
      // Match the original species where possible. Do not duplicate the
      // rare trees moved into surveyed groves or put them by the start.
      const kind = o.art?.startsWith('tree-') && o.art.slice(5);
      const def = OBJECTS[kind];
      const nearStart = Math.abs(o.x - world.spawnPoint.x) + Math.abs(o.y - world.spawnPoint.y) < 30;
      becomeTree(o, def?.type === 'tree' && def.level <= (nearStart ? 25 : MAX_WILD_LEVEL) ? kind : 'tree');
    }
  }
  world._objRev = (world._objRev || 0) + 1;
}
