// Keep the original species ids during procedural placement. The terrain,
// encounter and safety passes use those ids and their original levels to
// choose sites. assignFishingWaters replaces them with local water bodies
// after the last of those passes, including relocated and supplemental spots.
//
// world.js lays the spots out as it always has (five old mixed kinds: net, rod,
// coastal rod, cage and harpoon), then calls assignFishSpots() once everything
// else is placed. That only renames spots, region by region, to the species in
// FISH_SPOT_PLAN: nothing moves and no dice are rolled, so every tile, random
// stream and later placement (landmarks, groves) stays exactly where it was.
// Each region's spots are lined up along the region's long side and cut into
// runs, one run per species, so a species keeps to one stretch of shore.
// (Most endgame spots have their own fisheries in world.js and
// the town pond south of Kampong Glam keeps its anchovy shoal and trout pool.)

import { getObject, legacyWaterId } from './objects.js';
import { DIVE_SPOTS } from './diving.js';
import { placementStep } from '../game/bakedPlacements.js';

// The old mixed spots, which world.js places and this file shares out.
export const MIXED_FISH_SPOTS = ['fishing_spot', 'rod_spot', 'sea_rod_spot', 'fishing_cage', 'harpoon_spot'];

// Region (or regions taken together) -> the spot kinds its spots become, in
// equal shares. Low fish sit near Kampong Glam; the deep-sea fish further out.
export const FISH_SPOT_PLAN = [
  { regions: ['MacRitchie Reservoir', 'Bukit Timah'], spots: ['fishing_spot', 'tilapia_spot', 'perch_spot'] },
  { regions: ['Sentosa Beach'], spots: ['sardine_spot', 'sea_rod_spot', 'harpoon_spot'] },
  { regions: ['Pulau Ubin'], spots: ['rod_spot'] },
  { regions: ['Kranji Farmlands'], spots: ['keli_spot', 'pike_spot'] },
  { regions: ['Sungei Buloh Wetlands'], spots: ['goby_spot', 'milkfish_spot', 'barramundi_spot', 'mangrove_jack_spot'] },
  { regions: ['Marina Bay'], spots: ['salmon_spot', 'queenfish_spot'] },
  { regions: ['Changi Coast'], spots: ['mackerel_spot', 'red_drum_spot', 'fishing_cage', 'golden_snapper_spot', 'threadfin_spot', 'pomfret_spot'] },
  { regions: ['Punggol Waterway'], spots: ['peacock_bass_spot', 'belida_spot', 'eel_spot', 'temensis_spot'] },
  { regions: ['The Wilderness', 'Pulau Hantu'], spots: ['tenggiri_spot', 'swordfish_spot', 'grouper_spot'] },
  { regions: ['Gardens by the Bay'], spots: ['snakehead_spot'] },
  { regions: ['Southern Islands'], spots: ['longfin_spot', 'coral_trout_spot', 'cobia_spot', 'shark_spot'] },
  { regions: ['Coney Island'], spots: ['stingray_spot', 'giant_trevally_spot'] },
  { regions: ['Tuas Docklands'], spots: ['diamond_trevally_spot', 'hybrid_grouper_spot', 'manta_spot'] },
  { regions: ['Mandai Rainforest'], spots: ['arapaima_spot'] },
  { regions: ['The Celestial Peaks'], spots: ['asian_arowana_spot'] },
];

// Additional fisheries occupy unused shallows in each map. Adding them after
// the original species are assigned keeps every existing fishing spot in place.
const SHORE_FISHERIES = [
  { id: 'gourami_spot', region: 'MacRitchie Reservoir',
    legacy: [[35, 48], [34, 50], [34, 52], [34, 54], [34, 56]],
    singapore: [[481, 252], [482, 261], [482, 265], [481, 268], [481, 270]] },
  { id: 'striped_mullet_spot', region: 'Sungei Buloh Wetlands',
    legacy: [[43, 124], [45, 127], [46, 130], [47, 132], [35, 136], [37, 137]],
    singapore: [[257, 64], [243, 65], [246, 67], [236, 69], [238, 71], [243, 72]] },
  { id: 'rabbitfish_spot', region: 'Southern Islands',
    legacy: [[120, 241], [118, 242], [119, 244], [117, 245], [118, 246]],
    singapore: [[571, 564], [572, 565], [573, 566], [576, 566], [578, 566]] },
];

// These banks are picked on the finished maps, away from existing water nodes.
// Install them after other placement to preserve seeded encounters and scenery.
const SUPPLEMENTAL_WATER_SITES = [
  { id: 'glass_perchlet_spot', region: 'Sungei Buloh Wetlands',
    legacy: [[34, 174], [36, 174], [38, 174], [40, 174], [42, 176], [30, 181]],
    singapore: [[242, 103], [244, 103], [246, 103], [248, 103], [250, 105], [251, 107]] },
  { id: 'flower_crab_spot', region: 'Marina Bay',
    legacy: [[182, 196], [184, 196], [186, 196], [188, 196], [190, 196], [192, 197]],
    singapore: [[539, 451], [541, 451], [543, 451], [545, 451], [547, 451], [549, 452]] },
  { id: 'empyrean_voidfin_spot', region: 'The Shadow Rift',
    legacy: [[309, 207], [311, 207], [313, 207], [315, 207], [317, 208], [319, 208]],
    singapore: [[834, 532], [836, 532], [838, 532], [840, 532], [842, 533], [844, 533]] },
  { id: 'sea_lettuce_bed', region: 'Sungei Buloh Wetlands',
    legacy: [[55, 143], [57, 146], [58, 150], [60, 150], [59, 152]],
    singapore: [[227, 71], [224, 72], [224, 74], [220, 77], [222, 77]] },
  { id: 'empyrean_reef', region: 'The Celestial Peaks',
    legacy: [[457, 369], [459, 369], [461, 369], [463, 369], [465, 369]],
    singapore: [[83, 218], [85, 219], [87, 219], [90, 219], [92, 219]] },
];

export function placeSupplementalWaterSites(world, water) {
  const banks = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const blocked = new Set();
  const reserve = (x, y) => {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) blocked.add(world.idx(x + dx, y + dy));
  };
  for (const o of world.objects) if (o.def.skill) reserve(o.x, o.y);
  for (const site of SUPPLEMENTAL_WATER_SITES) {
    for (const [x, y] of site[world.layout]) {
      if (world.terrainAt(x, y) !== water || !world.isBlocked(x, y) || world.objectAt(x, y)
        || world.zoneAt(x, y)?.name !== site.region) continue;
      if (blocked.has(world.idx(x, y))) continue;
      if (!banks.some(([dx, dy]) => {
        const nx = x + dx, ny = y + dy;
        return world.terrainAt(nx, ny) !== water && !world.isBlocked(nx, ny) && !world.objectAt(nx, ny);
      })) continue;
      world.addObject(site.id, x, y);
      reserve(x, y);
    }
  }
}

export function placeNewFishingSites({ layout, width, height, terrain, zones, objects, npcSpawns }, water) {
  const occupied = new Set(npcSpawns.map(({ x, y }) => y * width + x)), blocked = new Set();
  for (const { objId, x, y } of objects) {
    const def = getObject(objId), [wide, deep] = def.footprint || [1, 1];
    for (let dy = 0; dy < deep; dy++) for (let dx = 0; dx < wide; dx++) {
      const i = (y - dy) * width + x + dx;
      occupied.add(i);
      if (def.blocking || def.footprint) blocked.add(i);
    }
  }
  const regionAt = (x, y) => zones.find((z) => x >= z.x0 && x <= z.x1 && y >= z.y0 && y <= z.y1)?.name;
  for (const site of SHORE_FISHERIES) {
    for (const [x, y] of layout === 'singapore' ? site.singapore : site.legacy) {
      const i = y * width + x;
      if (x < 1 || x >= width - 1 || y < 1 || y >= height - 1 || terrain[i] !== water
        || occupied.has(i) || regionAt(x, y) !== site.region) continue;
      if (![i - 1, i + 1, i - width, i + width].some((n) => terrain[n] !== water && !blocked.has(n))) continue;
      objects.push({ objId: site.id, x, y });
      occupied.add(i);
    }
  }
}

/**
 * Rename the old mixed fishing spots in `objects` ({ objId, x, y }) to the
 * one-species spots FISH_SPOT_PLAN gives their region. `zones` is world.js's
 * region list (first match wins, as World.zoneAt).
 */
export function assignFishSpots({ objects, zones }) {
  const mixed = new Set(MIXED_FISH_SPOTS);
  const zoneAt = (x, y) => zones.find((z) => x >= z.x0 && x <= z.x1 && y >= z.y0 && y <= z.y1)?.name;
  for (const plan of FISH_SPOT_PLAN) {
    const mine = objects.filter((o) => mixed.has(o.objId) && plan.regions.includes(zoneAt(o.x, o.y)));
    if (!mine.length) continue;
    // Line them up along the longer side of the stretch they cover.
    const xs = mine.map((o) => o.x), ys = mine.map((o) => o.y);
    const wide = Math.max(...xs) - Math.min(...xs) >= Math.max(...ys) - Math.min(...ys);
    mine.sort((a, b) => (wide ? a.x - b.x || a.y - b.y : a.y - b.y || a.x - b.x));
    // Equal runs, the first kinds taking one more while any are left over.
    const k = plan.spots.length, each = Math.floor(mine.length / k), extra = mine.length % k;
    let i = 0;
    plan.spots.forEach((objId, n) => {
      for (let c = 0; c < each + (n < extra ? 1 : 0); c++) mine[i++].objId = objId;
    });
  }
}

// Coordinates below refer to the authored map, before its districts are
// rearranged into Singapore. One district can have several unrelated banks.
// The town's pond also lies just outside the original Kampong Glam zone.
const DISTRICT_WATER = {
  'MacRitchie Reservoir': 'macritchie_reservoir',
  'Bukit Timah': 'macritchie_reservoir',
  'Sentosa Beach': 'sentosa_coast',
  'Sungei Buloh Wetlands': 'sungei_buloh',
  'Changi Coast': 'changi_coast',
  'Pulau Hantu': 'hantu_lagoon',
  'Wraith Run, Pulau Hantu': 'hantu_lagoon',
  'Southern Islands': 'southern_islands',
  'Tuas Docklands': 'tuas_harbour',
  'The Shadow Rift': 'shadow_pools',
  'The Celestial Peaks': 'celestial_tarns',
};

export function fishingWaterAt(world, x, y) {
  const p = world.legacyTile({ x, y });
  const inside = (left, top, right, bottom) => p.x >= left && p.x <= right && p.y >= top && p.y <= bottom;
  const zone = world.zoneAt(x, y)?.name;
  if ((!zone || zone === 'Kampong Glam') && inside(62, 69, 67, 72)) return 'kampong_pond';
  switch (zone) {
    case 'Pulau Ubin': return inside(170, 65, 186, 79) ? 'ubin_quarry' : 'ubin_coast';
    case 'Marina Bay': return inside(177, 167, 211, 189) ? 'marina_reservoir' : 'marina_coast';
    case 'Coney Island': return inside(336, 153, 352, 167) ? 'coney_pond' : 'coney_coast';
    // Only inland water counts as lake or reservoir. Generation can also
    // put an old spot on the open sea along the outer edges of these parcels.
    case 'Gardens by the Bay':
      return inside(315, 27, 341, 45) || inside(357, 64, 379, 80) ? 'gardens_lakes' : null;
    case 'Punggol Waterway':
      return inside(484, 14, 516, 32) || inside(403, 54, 533, 89) ? 'punggol_waterway' : null;
    case 'Kranji Farmlands': return inside(404, 90, 522, 179) ? 'kranji_reservoir' : null;
    case 'Mandai Rainforest': return inside(417, 180, 520, 270) ? 'mandai_streams' : null;
    default: return DISTRICT_WATER[zone] || null;
  }
}

// Bank anchors for waters which the historic layout can miss altogether.
// The final number is the search radius. Never turn land into water or
// evict a tree, reef or a saved destination to make a new fishing spot.
const BANKS = {
  kampong_pond: [62, 70, 5],
  macritchie_reservoir: [35, 54, 20],
  ubin_quarry: [178, 72, 8],
  ubin_coast: [204, 84, 10],
  marina_reservoir: [194, 178, 16],
  marina_coast: [187, 196, 16],
  coney_pond: [344, 160, 8],
  coney_coast: [394, 145, 28],
  gardens_lakes: [328, 36, 16],
  kranji_reservoir: [510, 105, 16],
  punggol_waterway: [472, 66, 26],
  mandai_streams: [440, 220, 26],
  sungei_buloh: [34, 140, 21],
  sentosa_coast: [58, 98, 20],
  changi_coast: [286, 63, 35],
  hantu_lagoon: [135, 40, 20],
  southern_islands: [96, 240, 25],
  tuas_harbour: [74, 330, 26],
  shadow_pools: [330, 230, 20],
  celestial_tarns: [410, 300, 17],
};
const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
function findBank(world, id, water, { reach, safeReach, danger }, reefRegion = null) {
  const [ax, ay, radius] = BANKS[id];
  const centre = world.authoredTile({ x: ax, y: ay });
  // Reefs arrive after the old fisheries and all land sites. Look along
  // their entire coast, keeping the original bank search for fishing.
  const bounds = reefRegion && world.zones.find(z => z.name === reefRegion);
  const { x0, y0, x1, y1 } = bounds || { x0: centre.x - radius, y0: centre.y - radius,
    x1: centre.x + radius, y1: centre.y + radius };
  let best = null, bestScore = Infinity;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (!world.inBounds(x, y) || world.terrainAt(x, y) !== water || !world.isBlocked(x, y)
      || world.objectAt(x, y) || world.gatheringNodeAtOrigin(x, y) || fishingWaterAt(world, x, y) !== id) continue;
    const land = SIDES.map(([a, b]) => [x + a, y + b])
      .filter(([u, v]) => !world.isBlocked(u, v) && world.terrainAt(u, v) !== water && reach[world.idx(u, v)]);
    if (!land.length) continue;
    const safe = !danger[world.idx(x, y)] && land.some(([u, v]) => safeReach[world.idx(u, v)]);
    const crowded = world.objectsIn(x - 2, y - 2, x + 2, y + 2).some((o) =>
      o.def.skill && (o.def.type !== 'fishing' || Math.max(Math.abs(o.x - x), Math.abs(o.y - y)) < 2));
    const score = Math.abs(x - centre.x) + Math.abs(y - centre.y) + (crowded ? 90 : 0) + (safe ? 0 : reefRegion ? 1000 : 200)
      + (world.zoneAt(x, y)?.wilderness ? 500 : 0);
    if (score < bestScore) { best = { x, y }; bestScore = score; }
  }
  return best;
}

/** Give both layouts the same fisheries. Keep the original instance so
 *  gathering origins still point to it when nearby duplicates are merged. */
export function assignFishingWaters(world, water, approaches) {
  // A prepared island already knows where each missing bank goes (bakedPlacements.js).
  const step = placementStep(world, 'fishingWaters');
  const byWater = new Map(), displaced = [];
  for (const spot of world.objects) {
    if (spot.def.type !== 'fishing' || spot.worldEvent) continue;
    const id = fishingWaterAt(world, spot.x, spot.y);
    if (!id || world.terrainAt(spot.x, spot.y) !== water) {
      displaced.push(spot);
      continue;
    }
    spot.objId = id;
    spot.def = getObject(id);
    byWater.set(id, spot);
  }
  for (const id of Object.keys(BANKS)) {
    if (byWater.has(id)) continue;
    const bank = step.pick(() => findBank(world, id, water, approaches));
    if (bank) byWater.set(id, world.addObject(id, bank.x, bank.y));
  }
  // A few historic placements can land in open sea outside any named
  // district. Retire these rather than show a freshwater icon offshore.
  // mergeGatheringNodes carries both the current and any former work tiles.
  const redirects = new Map();
  for (const spot of displaced) {
    const replacement = byWater.get(legacyWaterId(spot.objId)) || byWater.get('sentosa_coast');
    if (replacement) redirects.set(spot, replacement);
  }
  world.mergeGatheringNodes(redirects);
}

// One permanent dive marker per coastal reef, like the compacted legacy
// reefs. Reserve only unused water, leaving old work targets in place.
export function installAdditionalDiveSites(world, water, approaches) {
  const step = placementStep(world, 'coastalReefs');
  for (const site of DIVE_SPOTS) {
    if (!site.bank) continue;
    const bank = step.pick(() => findBank(world, site.bank, water, approaches, site.region));
    if (bank) world.addObject(site.id, bank.x, bank.y);
  }
}
