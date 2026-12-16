// The island woods and gemstone seams settle last. Search on the finished
// map, including occupied doorsteps, paths through the woods and old save
// targets. A published island needs only the resulting tile numbers.
import { gatheringFits, gatheringSource, keepsLane, reachableFrom, spawnDanger } from '../data/gatheringLayout.js';
import { ISLAND_GATHERING } from '../data/islandGathering.js';
import { OBJECTS } from '../data/objects.js';
import { TERRAIN } from '../data/terrain.js';
import { districtSceneryTiles } from '../render/districtscenery.js';
import { placementStep, tileAt } from './bakedPlacements.js';
import { HOME_H, HOME_W } from './home.js';
import { surveyHunterGrounds } from './landResourceSites.js';
import { MAX_WILD_LEVEL, wildTreeDensity } from './wildtrees.js';

// A surveyed Singapore opening, then two anchors in the original layout.
// Fall back to the translated anchors if a later map changes the opening.
const SITES = {
  saga_tree:           ['Saga Hill Grove',        [337, 108], [52, 29],   [29, 18]],
  calcite_seam:        ['Calcite Bluffs',         [356, 131], [32, 64],   [75, 16]],
  trumpet_tree:        ['Trumpet Blossom Walk',   [539, 404], [212, 152], [172, 119]],
  malachite_seam:      ['Malachite Quarry',       [935, 264], [205, 32],  [176, 65]],
  tanjong_tree:        ['Tanjong Orchard',        [707, 134], [470, 118], [417, 143]],
  pyrite_seam:         ['Pyrite Ridge',           [707, 141], [142, 159], [98, 175]],
  sea_almond_tree:     ['Sea Almond Strand',      [938, 280], [284, 57],  [248, 78]],
  banded_agate_seam:   ['Banded Agate Banks',     [655, 142], [461, 59],  [487, 32]],
  flame_tree:          ['Flame Tree Gardens',     [644, 403], [359, 40],  [328, 68]],
  lapis_seam:          ['Lapis Lazuli Cut',       [646, 394], [251, 138], [278, 171]],
  pulai_tree:          ['Pulai Woods',            [639, 408], [367, 167], [329, 126]],
  amethyst_seam:       ['Amethyst Outcrop',       [633, 512], [84, 237],  [151, 232]],
  golden_penda_tree:   ['Golden Penda Grove',     [622, 152], [422, 62],  [505, 57]],
  citrine_seam:        ['Citrine Works',          [124, 388], [119, 333], [77, 302]],
  kempas_tree:         ['Kempas Canopy',          [462, 203], [491, 243], [447, 210]],
  tourmaline_seam:     ['Tourmaline Terrace',     [379, 346], [285, 330], [244, 341]],
  balau_tree:          ['Balau Forest',           [71, 167],  [97, 132],  [135, 137]],
  fire_opal_seam:      ['Fire Opal Hollow',       [793, 554], [279, 244], [236, 230]],
  merbau_tree:         ['Merbau Island Grove',    [61, 170],  [42, 235],  [110, 244]],
  labradorite_seam:    ['Labradorite Heights',    [116, 185], [458, 340], [499, 307]],
};

export const ISLAND_GATHERING_SITES = ISLAND_GATHERING.flatMap(({ tree, rock }) =>
  [tree, rock].map(objId => {
    const [name, singapore, ...anchors] = SITES[objId], kind = objId === tree ? 'grove' : 'quarry';
    return { id: objId + '_' + kind, name, objId, kind, singapore, anchors };
  }));

const MIN_NODES = 6, MAX_NODES = 9;
const WILD_TREE = { type: 'tree', level: MAX_WILD_LEVEL };
const SIDES = [[1, 0], [0, 1], [-1, 0], [0, -1]];
// If neither approach has a full clearing, try another fitting district.
// Work down through the combat bands so a new player stays in low country.
const RESERVES = [[411, 316], [503, 227], [374, 48], [505, 46], [510, 122], [416, 160], [279, 36]];
function* rings(radius) {
  for (let r = 0; r <= radius; r++) for (let y = -r; y <= r; y++) {
    for (let x = -r; x <= r; x += Math.abs(y) === r ? 1 : 2 * r) yield [x, y];
  }
}
const NEARBY = [...rings(6)];

function survey({ world, npcs, home }) {
  const { width: w, mapHeight: h, baseBlocked, terrain, npcSpawns } = world;
  const geographic = world.layout === 'singapore';
  const origins = [world.spawnPoint, world.respawnPoint, ...world.stations,
    ...world.ferryLinks.flatMap(({ from, to }) => [from, to])];
  const danger = spawnDanger(w, h, npcSpawns);
  const open = i => !baseBlocked[i];
  const safe = i => open(i) && !danger[i] && !world.zoneAt(i % w, Math.floor(i / w))?.wilderness;
  const step = world.cliffEdges && ((i, j) => world.stepOk(i % w, Math.floor(i / w), j % w, Math.floor(j / w)));
  const route = reachableFrom(w, h, origins, safe, step);
  // In the connected original world a few districts require a walk across
  // combat ground. Keep both working positions free of danger there too.
  const overland = !geographic && reachableFrom(w, h, [world.spawnPoint], open, step);

  const reserved = new Uint8Array(w * h);
  function reserve(x0, y0, x1 = x0, y1 = y0, pad = 1) {
    const left = Math.max(0, x0 - pad), right = Math.min(w, x1 + pad + 1);
    for (let y = Math.max(0, y0 - pad); y <= Math.min(h - 1, y1 + pad); y++) {
      reserved.fill(1, y * w + left, y * w + right);
    }
  }
  for (const p of origins) reserve(p.x, p.y, p.x, p.y, 4);
  for (const n of npcs) reserve(n.spawnX, n.spawnY);
  for (const p of npcSpawns) reserve(p.x, p.y);
  for (const p of districtSceneryTiles(world)) reserve(p.x, p.y);
  for (const [x0, y0, x1, y1] of world.towns) reserve(x0, y0, x1, y1);
  for (const a of world.heritageTowns || []) reserve(a.x0, a.y0, a.x1, a.y1);
  const worksites = [...world.groves, ...world.resourceZones];
  for (const a of worksites) reserve(a.x0, a.y0, a.x1, a.y1, 4);
  if (home?.origin) {
    const { x, y } = home.origin;
    reserve(x, y, x + HOME_W, y + HOME_H, 8);
  }
  for (const o of world.objects) {
    const [width, depth] = o.def.footprint || [1, 1];
    const room = !o.wild && (o.def.skill || gatheringSource(o.def)) ? 2 : 1;
    reserve(o.x, o.y - depth + 1, o.x + width - 1, o.y, room);
  }

  // A bare map must find the same openings as a wooded one. Avoid tiles
  // where the wild growth pass could plant a trunk or close a work lane.
  const clearing = (x, y) => {
    const i = world.idx(x, y);
    if (world.cliffEdges?.[i] || world.rampAt(x, y)) return false;
    if (!geographic || (terrain[i] !== TERRAIN.GRASS && terrain[i] !== TERRAIN.DARKGRASS)) return true;
    if (!gatheringFits(WILD_TREE, world.zoneAt(x, y)) || !wildTreeDensity(x, y)) return true;
    // The wild tree pass always leaves a strip beside roads and plazas.
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const t = terrain[world.idx(x + dx, y + dy)];
      if (t === TERRAIN.PATH || t === TERRAIN.WOOD || t === TERRAIN.STONE) return true;
    }
    return false;
  };
  function usable(x, y, reach, trap = false) {
    const i = world.idx(x, y);
    if (reserved[i] || danger[i] || !reach[i] || (overland && !overland[i]) || baseBlocked[i] || world.boardwalkAt(x, y)
      || world.gatheringNodeAtOrigin(x, y)) return false;
    if (terrain[i] !== TERRAIN.GRASS && terrain[i] !== TERRAIN.DARKGRASS && terrain[i] !== TERRAIN.SAND) return false;
    // A non-blocking trap needs only its own clearing and two open sides.
    // Trees and rocks must also leave a route around the occupied square.
    if (trap) {
      if (!clearing(x, y)) return false;
    } else {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!clearing(x + dx, y + dy)) return false;
      }
      if (!keepsLane(x, y, w, open) || !keepsLane(x, y, w, safe)) return false;
    }
    return SIDES.filter(([a, b]) => {
      const j = world.idx(x + a, y + b);
      return reach[j] && safe(j) && !world.objectAt(x + a, y + b) && world.stepOk(x, y, x + a, y + b)
        && (!trap || clearing(x + a, y + b));
    }).length >= 2;
  }

  function search(site, reach, anchor, radius = 42, component = 0) {
    const zone = world.zoneAt(anchor.x, anchor.y);
    if (!zone || !gatheringFits(OBJECTS[site.objId], zone)) return null;
    const seen = new Map();
    function fits(x, y) {
      if (x < 2 || y < 2 || x >= w - 2 || y >= h - 2 || world.zoneAt(x, y) !== zone) return false;
      const i = world.idx(x, y);
      if (!seen.has(i)) seen.set(i, (!component || reach[i] === component) && usable(x, y, reach));
      return seen.get(i);
    }
    for (const [dx, dy] of rings(radius)) {
      const cx = anchor.x + dx, cy = anchor.y + dy;
      if (!fits(cx, cy)) continue;
      const nodes = [];
      for (const [a, b] of NEARBY) {
        const x = cx + a, y = cy + b;
        if (!fits(x, y) || nodes.some(n => Math.abs(n.x - x) <= 1 && Math.abs(n.y - y) <= 1)) continue;
        nodes.push({ x, y });
        if (nodes.length === MAX_NODES) break;
      }
      if (nodes.length < MIN_NODES) continue;
      const xs = nodes.map(o => o.x), ys = nodes.map(o => o.y);
      const x0 = Math.min(...xs), y0 = Math.min(...ys), x1 = Math.max(...xs), y1 = Math.max(...ys);
      if (worksites.some(a => x0 <= a.x1 + 4 && x1 >= a.x0 - 4 && y0 <= a.y1 + 4 && y1 >= a.y0 - 4)) continue;
      if (world.objectsIn(x0, y0, x1, y1).some(o => !o.wild && ['rock', 'tree'].includes(o.def.type))) continue;
      worksites.push({ x0, y0, x1, y1 });
      reserve(x0, y0, x1, y1, 4);
      return nodes.map(({ x, y }) => world.idx(x, y));
    }
    return null;
  }
  // Give the first pair a protected walk from Kampong Glam before looking
  // farther afield. The new MRT neighbourhoods have no combat requirement.
  const spawn = world.spawnPoint, start = route[world.idx(spawn.x, spawn.y)];
  const distance = p => Math.abs(p.x - spawn.x) + Math.abs(p.y - spawn.y);
  const nearby = world.stations.filter(p => world.zoneAt(p.x, p.y)?.mrt).sort((a, b) => distance(a) - distance(b));
  const find = site => {
    if (geographic) {
      if (start && (site.objId === 'saga_tree' || site.objId === 'calcite_seam')) {
        for (const p of nearby.slice(0, 24)) {
          const nodes = search(site, route, p, 10, start);
          if (nodes) return nodes;
        }
      }
      const [x, y] = site.singapore, surveyed = search(site, route, { x, y }, 3);
      if (surveyed) return surveyed;
    }
    for (const reach of overland ? [route, overland] : [route]) {
      for (const [x, y] of site.anchors) {
        const nodes = search(site, reach, world.authoredTile({ x, y }));
        if (nodes) return nodes;
      }
    }
    for (const [x, y] of RESERVES) {
      const nodes = search(site, overland || route, world.authoredTile({ x, y }));
      if (nodes) return nodes;
    }
    return null;
  };
  return { find, route, overland, reserve, usable };
}

export function installIslandGathering(game) {
  const { world } = game, step = placementStep(world, 'islandGathering');
  const ground = !step.replaying && survey(game);
  for (const site of ISLAND_GATHERING_SITES) {
    const { id, objId, name, kind } = site;
    if (world.groves.some(g => g.id === id)) continue;
    const tiles = step.pick(() => ground.find(site));
    if (!tiles?.length) continue;
    const nodes = tiles.map(i => tileAt(world, i));
    const [{ x: cx, y: cy }] = nodes, region = world.zoneAt(cx, cy).name;
    for (const { x, y } of nodes) world.addObject(objId, x, y, { wasWalkable: true });
    const xs = nodes.map(o => o.x), ys = nodes.map(o => o.y);
    world.groves.push({ id, name, objId, kind, region, count: nodes.length, cx, cy,
      x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) });
  }
  // Reuse the survey but record the new grounds separately. An older
  // prepared island can replay its groves and survey just the missing sites.
  return placementStep(world, 'hunterGrounds').pick(() => surveyHunterGrounds(world, ground || survey(game), NEARBY)) || [];
}
