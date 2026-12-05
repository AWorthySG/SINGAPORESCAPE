// Where each fish is caught. Every fishing spot holds one species (objects.js),
// so the player picks a fish by where they go: anchovies and tilapia by
// MacRitchie, mangrove fish in the Sungei Buloh wetlands, reef fish round the
// Southern Islands, mantas off the Tuas wharves, and so on.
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

import { getObject } from './objects.js';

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
