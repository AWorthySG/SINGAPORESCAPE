import { gatheringFits, keepsLane, spawnReach } from '../data/gatheringLayout.js';
import { OBJECTS } from '../data/objects.js';
import { resourceTier } from '../data/resourcelevels.js';
import { TERRAIN } from '../data/world.js';
import { placementStep, tileAt } from './bakedPlacements.js';
import { nearWater } from './habitats.js';

const SITES = [
  { id: 'macritchie_ochre_banks', name: 'MacRitchie Ochre Banks', objId: 'ochre_clay_bank', region: 'MacRitchie Reservoir',
    legacy: [[37, 73], [35, 71], [39, 73], [39, 75], [41, 75], [40, 77]],
    singapore: [[485, 278], [483, 276], [487, 278], [487, 280], [489, 280], [488, 282]] },
  { id: 'changi_moonstone_veins', name: 'Changi Moonstone Veins', objId: 'moonstone_vein', region: 'Changi Coast',
    legacy: [[259, 26], [257, 24], [259, 24], [261, 24], [257, 26], [261, 26]],
    singapore: [[931, 280], [929, 278], [931, 278], [933, 278], [929, 280], [933, 280], [929, 282], [931, 282], [933, 282]] },
  { id: 'empyrean_high_lodes', name: 'Empyrean High Lodes', objId: 'empyrean_lode', region: 'The Celestial Peaks',
    legacy: [[476, 342], [476, 340], [478, 340], [478, 342], [476, 344], [478, 344], [473, 345]],
    singapore: [[104, 188], [102, 186], [104, 186], [106, 186], [106, 188], [102, 190], [104, 190], [106, 190], [101, 188]] },
  { id: 'buloh_jelutong_stand', name: 'Buloh Jelutong Stand', objId: 'jelutong_tree', region: 'Sungei Buloh Wetlands',
    legacy: [[56, 152], [54, 150], [56, 150], [54, 152], [54, 154], [56, 154]],
    singapore: [[270, 62], [268, 60], [270, 60], [272, 60], [268, 62], [272, 62], [268, 64], [270, 64], [272, 64]] },
  { id: 'kranji_keruing_woods', name: 'Kranji Keruing Woods', objId: 'keruing_tree', region: 'Kranji Farmlands',
    legacy: [[480, 169], [480, 167], [482, 167], [478, 169], [482, 169], [478, 171], [480, 171], [482, 171]],
    singapore: [[340, 69], [338, 67], [340, 67], [342, 67], [338, 69], [342, 69], [340, 71], [342, 71]] },
  { id: 'rift_empyrean_figs', name: 'Rift Empyrean Fig Grove', objId: 'empyrean_fig', region: 'The Shadow Rift',
    legacy: [[256, 211], [254, 209], [256, 209], [258, 209], [254, 211], [258, 211], [254, 213], [256, 213], [258, 213]],
    singapore: [[811, 545], [809, 543], [811, 543], [813, 543], [809, 545], [808, 548], [811, 548], [813, 548]] },
];
const SIDES = [[1, 0], [0, 1], [-1, 0], [0, -1]];

// Additional traps on surveyed approaches. Each layout keeps its original
// traps and uses the banks and footpaths on its own terrain.
export const HUNTER_SITES = [
  { objId: 'crocodile_trap', region: 'Sungei Buloh Wetlands',
    legacy: [[40, 139], [21, 115], [45, 115]], singapore: [[237, 66], [259, 71]] },
  { objId: 'crocodile_trap', region: 'Punggol Waterway', singapore: [[654, 148], [676, 147]] },
  { objId: 'crocodile_trap', region: 'Mandai Rainforest', singapore: [[416, 186]] },
  { objId: 'python_trap', region: 'Sungei Buloh Wetlands', legacy: [[51, 142]], singapore: [[242, 76]] },
  { objId: 'python_trap', region: 'Punggol Waterway', singapore: [[648, 154]] },
  { objId: 'hornbill_nest', region: 'Mandai Rainforest', singapore: [[414, 189]] },
  { objId: 'qilin_trail', region: 'The Celestial Peaks', legacy: [[476, 336]], singapore: [[55, 201]] },
];

// Surveyed beside established routes. Add these after the old sites, wild
// growth and residents so existing tiles and save coordinates are kept.
export function placeSupplementalLandSites(world, npcs) {
  const { width, terrain } = world, at = (x, y) => world.idx(x, y);
  // A prepared island already knows which surveyed tiles are usable
  // (bakedPlacements.js), so what the survey reads is made only when it runs.
  const step = placementStep(world, 'supplementalLandSites');
  let reserved, danger, residents;
  const prepare = () => {
    reserved = new Set();
    for (const o of world.objects) {
      for (const origin of [o.miningOrigin, o.gatheringOrigin]) {
        if (origin) reserved.add(at(origin.x, origin.y));
      }
      if (o.wild && o.wasWalkable) {
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) reserved.add(at(o.x + dx, o.y + dy));
      }
    }
    const threat = world.npcSpawns.map(s => ({ x: s.x, y: s.y, reach: spawnReach(s) })).filter(s => s.reach);
    danger = (x, y) => threat.some(s => Math.max(Math.abs(x - s.x), Math.abs(y - s.y)) <= s.reach);
    residents = new Set(npcs.map(n => at(n.spawnX, n.spawnY)));
  };
  if (!step.replaying) prepare();
  const layout = world.layout === 'singapore' ? 'singapore' : 'legacy';
  const survey = (site) => {
    const { objId, region } = site;
    const nodes = site[layout].filter(([x, y]) => {
      const i = at(x, y), ground = terrain[i];
      return ground !== TERRAIN.WATER && ground !== TERRAIN.PATH && ground !== TERRAIN.WOOD
        && world.zoneAt(x, y)?.name === region && !world.isBlocked(x, y) && !world.objectAt(x, y)
        && !reserved.has(i) && !residents.has(i) && !danger(x, y);
    });
    const workTiles = new Set(nodes.map(([x, y]) => at(x, y)));
    const open = i => !world.baseBlocked[i] && !workTiles.has(i);
    return nodes.filter(([x, y]) => keepsLane(x, y, width, open) && SIDES.filter(([dx, dy]) => {
      const sx = x + dx, sy = y + dy;
      return open(at(sx, sy)) && world.stepOk(x, y, sx, sy) && !danger(sx, sy);
    }).length >= 2);
  };

  for (const site of SITES) {
    const { id, name, objId, region } = site;
    if (world.groves.some(g => g.id === id)) continue;
    const quarry = OBJECTS[objId].type === 'rock';
    const accessible = step.pick(() => survey(site)) || [];
    if (!accessible.length) continue;

    for (const [x, y] of accessible) world.addObject(objId, x, y, { wasWalkable: true });
    const xs = accessible.map(([x]) => x), ys = accessible.map(([, y]) => y);
    const x0 = Math.min(...xs), y0 = Math.min(...ys), x1 = Math.max(...xs), y1 = Math.max(...ys);
    world.groves.push({ id, name, objId, kind: quarry ? 'quarry' : 'grove', region,
      cx: Math.round((x0 + x1) / 2), cy: Math.round((y0 + y1) / 2), x0, y0, x1, y1, count: accessible.length });
  }
}

/** Append non-blocking Hunter nodes after existing sites and spawns settle. */
export function placeSupplementalHunterSites(world, npcs) {
  const residents = new Set(npcs.map(n => world.idx(n.spawnX, n.spawnY)));
  const threats = world.npcSpawns.map(s => ({ x: s.x, y: s.y, reach: spawnReach(s) })).filter(s => s.reach);
  const open = (x, y) => world.inBounds(x, y) && !world.isBlocked(x, y) && !world.objectAt(x, y)
    && !residents.has(world.idx(x, y)) && !threats.some(s => Math.max(Math.abs(s.x - x), Math.abs(s.y - y)) <= s.reach);

  for (const site of HUNTER_SITES) for (const [x, y] of site[world.layout] || []) {
    const ground = world.terrainAt(x, y);
    if (ground === TERRAIN.WATER || ground === TERRAIN.PATH || ground === TERRAIN.WOOD || !open(x, y)
      || world.zoneAt(x, y)?.name !== site.region || world.gatheringNodeAtOrigin(x, y)) continue;
    const approaches = SIDES.filter(([dx, dy]) => open(x + dx, y + dy) && world.stepOk(x + dx, y + dy, x, y));
    if (approaches.length >= 2) world.addObject(site.objId, x, y);
  }
}

// The same districts are present in both layouts. Try each species' home
// first, with alternate habitats for a crowded bank or a narrow clearing.
const GROUNDS = [
  { objId: 'tailorbird_thicket', regions: ['Bukit Timah', 'MacRitchie Reservoir', 'Jurong Forest'] },
  { objId: 'dragonfly_pool', regions: ['MacRitchie Reservoir', 'Punggol Waterway', 'Sungei Buloh Wetlands'], shore: true },
  { objId: 'flying_fox_roost', regions: ['Jurong Forest', 'Bukit Timah', 'Kranji Farmlands'] },
  { objId: 'kingfisher_bank', regions: ['Changi Coast', 'Punggol Waterway', 'Marina Bay'], shore: true },
  { objId: 'otter_holt', regions: ['Punggol Waterway', 'Marina Bay', 'MacRitchie Reservoir'], shore: true },
  { objId: 'fiddler_crab_flat', regions: ['Sungei Buloh Wetlands', 'Changi Coast', 'Sentosa Beach'], shore: true },
  { objId: 'weaver_colony', regions: ['Kranji Farmlands', 'Sungei Buloh Wetlands', 'Punggol Waterway'] },
  { objId: 'porcupine_den', regions: ['Mandai Rainforest', 'Bukit Timah', 'Pulau Ubin'] },
  { objId: 'owl_hollow', regions: ['Coney Island', 'Mandai Rainforest', 'Jurong Forest'] },
  { objId: 'orchid_mantis_patch', regions: ['Gardens by the Bay', 'Kranji Farmlands', 'Coney Island'] },
  { objId: 'cloud_leopard_ledge', regions: ['The Celestial Peaks', 'Mandai Rainforest', 'The Shadow Rift'] },
  { objId: 'moon_hare_glade', regions: ['The Shadow Rift', 'The Celestial Peaks', 'Temasek Ruins'] },
];
const GROUP_SIZE = 5;

// The island survey has already reserved existing sites, towns, entrances,
// spawns and saved work tiles. Keep each group on one connected bank.
export function surveyHunterGrounds(world, { route, overland, usable, reserve }, nearby) {
  const groups = [];
  const zones = new Map(world.zones.filter(z => !z.mrt).map(z => [z.name, z]));
  const traps = world.objects.filter(o => o.def.type === 'hunt');
  const installed = new Set(traps.map(o => o.objId));
  const lateTraps = traps.filter(o => resourceTier(o.def.level) >= 100);
  const reachMaps = overland ? [route, overland] : [route];
  const pool = (zone, reach, shore, tier) => {
    const candidates = [];
    for (let y = Math.max(2, zone.y0); y <= Math.min(zone.y1, world.mapHeight - 3); y++) {
      for (let x = Math.max(2, zone.x0); x <= Math.min(zone.x1, world.width - 3); x++) {
        if (world.zoneAt(x, y) !== zone || !usable(x, y, reach, true)) continue;
        if (tier > 25 && Math.abs(x - world.spawnPoint.x) + Math.abs(y - world.spawnPoint.y) < 30) continue;
        // Keep earlier catches out of established endgame Auto Gather loops.
        if (tier < 100 && lateTraps.some(p => Math.max(Math.abs(x - p.x), Math.abs(y - p.y)) <= 30)) continue;
        const tile = world.idx(x, y);
        const rank = shore ? (nearWater(world, x, y, 2) ? 0 : nearWater(world, x, y, 5) ? 1 : 2)
          : world.terrain[tile] === TERRAIN.DARKGRASS ? 0 : 1;
        candidates.push({ x, y, tile, rank });
      }
    }
    return candidates.sort((a, b) => a.rank - b.rank);
  };
  const apart = (p, q) => Math.max(Math.abs(p.x - q.x), Math.abs(p.y - q.y));
  const find = ({ objId, regions, shore }) => {
    const fallback = shore ? ['Sungei Buloh Wetlands', 'Marina Bay', 'Changi Coast', 'Sentosa Beach']
      : ['Mandai Rainforest', 'Kranji Farmlands', 'Jurong Forest', 'Bukit Timah'];
    const def = OBJECTS[objId];
    const alternatives = [];
    for (const region of new Set([...regions, ...fallback])) {
      const zone = zones.get(region);
      if (!zone || !gatheringFits(def, zone)) continue;
      for (const reach of reachMaps) {
        const candidates = pool(zone, reach, shore, resourceTier(def.level));
        // If a changed map has no full clearing, keep the safe positions
        // on separate banks instead of dropping the species altogether.
        for (const p of candidates) {
          if (alternatives.length === GROUP_SIZE) break;
          if (alternatives.every(q => apart(p, q) >= 2)) alternatives.push(p);
        }
        if (candidates.length < GROUP_SIZE) continue;
        const byTile = new Map(candidates.map(p => [p.tile, p]));
        for (const centre of candidates) {
          const group = [centre];
          // Visit just this clearing, working out from its best habitat.
          for (const [dx, dy] of nearby) {
            const p = byTile.get(world.idx(centre.x + dx, centre.y + dy));
            if (!p || reach[p.tile] !== reach[centre.tile] || group.some(q => apart(p, q) < 2)) continue;
            group.push(p);
            if (group.length === GROUP_SIZE) return group;
          }
        }
      }
    }
    return alternatives;
  };
  for (const site of GROUNDS) {
    if (installed.has(site.objId)) continue;
    const group = find(site);
    for (const { x, y } of group) reserve(x, y, x, y, 4);
    groups.push([site.objId, group.map(p => p.tile)]);
  }
  return groups;
}

export function placeHunterGrounds(world, grounds) {
  for (const [objId, tiles] of grounds) for (const tile of tiles) {
    const { x, y } = tileAt(world, tile);
    if (!world.objectAt(x, y) && !world.isBlocked(x, y) && !world.gatheringNodeAtOrigin(x, y)) {
      world.addObject(objId, x, y);
    }
  }
}
