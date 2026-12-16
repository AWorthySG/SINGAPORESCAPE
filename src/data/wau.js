// Wau Kite-making: make Malay wau kites at a kite-maker's bench (a frame of
// split logs, its paper skin and a tail of feathers, like the wau makers of the
// east coast), then fly them at the island's windy fields, where the wind and
// your hand on the string carry them up.
//
//   Making   (a making skill) at a kite-maker's bench, with a knife: each kite
//            from logs (Woodcutting) and feathers (Hunter, or the farm shop),
//            the later ones with a little metal (Smithing) for the bridle. Made
//            at a station like Fletching (instant, the whole batch: its XP is
//            set by the materials an hour of gathering brings, as every making
//            skill's is, PRODUCTION_XP_MULT.wau in skilling.js).
//   Flying   at a kite field: a flight takes FLIGHT_TICKS, however you tap.
//            Three gusts come during it; tug the string in a gust's window and
//            it carries the kite higher (a flight pays more for each gust
//            caught). Auto fly (the auto gather switch) catches two of the
//            three, so a careful hand earns a little more, never a lot. Each
//            flight wears the kite: KITE_FLIGHTS flights and it's spent.
//   Wind     every field has its breeze, and the weather adds to it slot by
//            slot (a calm slot, a windy one); a storm grounds every kite. A
//            heavier kite needs more wind (`wind`): the endgame kites only
//            fly on the windiest fields.
//   Festival every seventh day of the island's calendar is kite festival day:
//            every flight wins prize money too.
//   At home  hang your best kite on a pole beside your kampong home.
//
// The rules live in src/game/wau.js; items.js, objects.js and the recipe
// lists read the tables here.

import { alignResourceXp, resourceLevel, spaceResources } from './resourcelevels.js';

export const WAU_TOOL = 'knife';

// ---------------- The kites ----------------
// [id, name, level, inputs [[id, n]], xp (a make, before the making multiple),
//  flyXp (a flight, before the flying multiple), wind (the least wind it flies
//  in), value, colours [body, wings, trim], examine, optional flying perk]
const KITES = [
  ['wau_kucing', 'Wau kucing', 1, [['logs', 2], ['feather', 4]], 20, 12, 0.2, 40, ['#f2c46a', '#e8763a', '#f8f0d8'], 'A little cat kite, the first wau every child makes.'],
  ['wau_jala_budi', 'Wau jala budi', 10, [['gelam_logs', 2], ['feather', 5]], 30, 17, 0.25, 70, ['#8ac0e8', '#3a7ac0', '#f8f0d8'], 'Its wings are latticed like a fishing net, wide and generous.'],
  ['wau_daun', 'Wau daun', 20, [['oak_logs', 2], ['feather', 6]], 42, 23, 0.3, 110, ['#9ad07a', '#4a9a3a', '#f8f0d8'], 'A leaf-shaped kite that rustles as it climbs.'],
  ['wau_dragonfly', 'Wau dragonfly', 24, [['simpoh_logs', 1], ['feather', 6], ['drift_bamboo', 2], ['dragonfly_wing', 2]],
    51, 26, 0.3, 142, ['#16a39c', '#a9eadd', '#f5ac38'], 'Four veined wings shimmer above a golden tail. The bamboo spars bend to hold the wind.',
    { extraGustTicks: 1, text: 'Each gust gives you 50% longer to tug.' }],
  ['wau_puyuh', 'Wau puyuh', 30, [['willow_logs', 2], ['feather', 7]], 60, 31, 0.3, 170, ['#d8b07a', '#8a5a2a', '#f8f0d8'], 'A plump quail kite that bobs on the breeze.'],
  ['wau_merak', 'Wau merak', 45, [['maple_logs', 2], ['feather', 8]], 86, 42, 0.4, 260, ['#4ab0a0', '#2a6ab0', '#f0c84a'], 'A peacock kite with a tail of painted eyes.'],
  ['wau_kingfisher', 'Wau kingfisher', 50, [['teak_logs', 2], ['feather', 8], ['rattan_splint', 1], ['kingfisher_plume', 1]],
    100, 48, 0.42, 310, ['#0978a4', '#f58932', '#e9f8ee'], 'Blue wings sweep back from a pointed beak. The orange breast flashes as the kite dives.',
    { perfectXp: 0.12, text: 'Catch all three gusts for +12% flight XP.' }],
  ['wau_bulan', 'Wau bulan', 60, [['yew_logs', 2], ['feather', 9]], 125, 58, 0.45, 420, ['#e85a5a', '#f0c84a', '#2a4a8a'], 'The moon kite: a crescent tail, wide wings and a hummer that sings in the wind.'],
  ['wau_otter', 'Wau otter', 65, [['mangrove_logs', 2], ['feather', 9], ['sailcloth_offcut', 1], ['otter_whisker', 1]],
    142, 64, 0.45, 530, ['#a65b36', '#305d87', '#ffdea1'], 'A whiskered otter curls its tail round a shell. Blue ripples run across the sailcloth.',
    { field: 'barrage', fieldXp: 0.08, text: 'Fly over Marina Bay for +8% flight XP.' }],
  ['wau_helang', 'Wau helang', 75, [['magic_logs', 2], ['feather', 10]], 170, 76, 0.45, 700, ['#a87a4a', '#5a3a2a', '#f8f0d8'], 'An eagle kite that holds the high wind without a tremble.'],
  ['wau_bayan', 'Wau bayan', 100, [['seraya_logs', 2], ['feather', 12], ['rune_bar', 1]], 240, 100, 0.5, 1600, ['#5ac05a', '#e85a3a', '#f0c84a'], 'A parrot kite in bright green and red.'],
  ['wau_kenyalang', 'Wau kenyalang', 130, [['meranti_logs', 2], ['feather', 14], ['obsidian_bar', 1]], 320, 130, 0.55, 2600, ['#2a2a3a', '#f0c84a', '#e85a3a'], 'A hornbill kite with a great golden casque.'],
  ['wau_layang', 'Wau layang', 160, [['chengal_logs', 2], ['feather', 16], ['orichalcum_bar', 1]], 420, 168, 0.6, 3800, ['#3a5ad0', '#f8f0d8', '#e85a7a'], 'A swallow kite, quick and darting.'],
  ['wau_bintang', 'Wau bintang', 200, [['starwood_logs', 2], ['feather', 18], ['jade_bar', 1]], 560, 220, 0.6, 5400, ['#2a3a7a', '#f8e87a', '#f8f0d8'], 'A star kite that glints high above the field.'],
  ['wau_purnama', 'Wau purnama', 250, [['moonwood_logs', 2], ['feather', 20], ['starmetal_bar', 1]], 740, 290, 0.65, 7600, ['#d8d8f8', '#8a8ad8', '#f0c84a'], 'The full-moon kite, pale silver and round.'],
  ['wau_moon_hare', 'Wau moon hare', 275, [['moonwood_logs', 2], ['feather', 21], ['starmetal_bar', 1], ['silk_offcut', 2]],
    846, 330, 0.68, 8750, ['#5a3989', '#d3b8eb', '#ffdf83'], 'An ivory hare leaps over a golden crescent. Tiny stars are stitched into the violet silk.',
    { prize: 0.25, text: 'Earn 25% more coins on kite festival day.' }],
  ['wau_pelangi', 'Wau pelangi', 300, [['eternal_heartwood', 2], ['feather', 22], ['celestial_bar', 1]], 960, 370, 0.7, 10400, ['#e85a5a', '#5ab0e8', '#f0c84a'], 'A rainbow kite in every colour of the wau makers\' paints.'],
  ['wau_angkasa', 'Wau angkasa', 450, [['eternal_heartwood', 4], ['feather', 30], ['eternal_bar', 1]], 1500, 560, 0.75, 18000, ['#1a2a5a', '#7ad0f8', '#f8e87a'], 'The sky kite: so light and so strong it seems to fly by itself.'],
];

export const WAU_KITES = KITES.map(([id, name, level, inputs, xp, flyXp, wind, value, colours, examine, perk]) => ({
  id, name, level: resourceLevel(level), inputs, xp, flyXp, wind, value, colours, examine, perk }));
alignResourceXp(WAU_KITES);
export const KITE_BY_ID = Object.fromEntries(WAU_KITES.map((k) => [k.id, k]));
/** The kite recipes, in the trades.js shape: { result, qty, inputs: [[id, n]], level, xp, tool }. */
export const WAU_RECIPES = WAU_KITES.map((k) => ({ result: k.id, qty: 1, inputs: k.inputs, level: k.level, xp: k.xp, tool: WAU_TOOL }));

// ---------------- Flying ----------------
// A flight: FLIGHT_TICKS ticks (0.6s each) from launch to landing. The gusts
// come at GUST_AT ticks into it; a gust can be caught (a tug on the string)
// from its tick until GUST_WINDOW ticks after. A flight pays its kite's flyXp
// times the flying multiple, times FLY_BASE plus FLY_GUST for each gust caught.
// Auto fly catches AUTO_GUSTS of them.
export const FLIGHT_TICKS = 16;
export const GUST_AT = [4, 8, 12];
export const GUST_WINDOW = 2;
export const gustTicks = kite => GUST_WINDOW + (KITE_BY_ID[kite]?.perk?.extraGustTicks || 0);
export const FLY_BASE = 0.6, FLY_GUST = 0.4 / 3;
export const AUTO_GUSTS = 2;
export const KITE_FLIGHTS = 10;   // flights a kite lasts
export const FESTIVAL_PRIZE = 0.2;   // on festival day, each flight wins this share of the kite's value
export const FESTIVAL_EVERY = 7;     // every seventh day of the island's calendar

// A kite always flies at the windiest field its level allows you (its `wind`
// is no more than that field's breeze), storms aside; at a calmer field only
// when the weather adds enough.
// The kite fields, placed at run time (a windsock on a free patch of open
// ground near each anchor, and at the first and the third a kite-maker's bench
// beside it). `breeze` is the field's own wind; the weather adds 0 to
// WEATHER_WIND to it slot by slot (a storm grounds every kite).
export const WEATHER_WIND = 0.3;
export const WAU_FIELDS = spaceResources([
  { id: 'barrage', name: 'Marina Bay kite field', level: 1, breeze: 0.3, anchor: { x: 186, y: 158 }, bench: true },
  { id: 'changi', name: 'Changi kite field', level: 40, breeze: 0.45, anchor: { x: 262, y: 60 } },
  { id: 'punggol', name: 'Punggol kite field', level: 90, breeze: 0.6, anchor: { x: 446, y: 56 }, bench: true },
  { id: 'peaks', name: 'Celestial Peaks kite field', level: 240, breeze: 0.75, anchor: { x: 470, y: 330 } },
]);
export const FIELD_BY_ID = Object.fromEntries(WAU_FIELDS.map((f) => [f.id, f]));

/** The kites' items (vector stickers of their own: icons.js draws each kite in its colours). */
export function wauItems() {
  const out = {};
  for (const k of WAU_KITES) {
    out[k.id] = { name: k.name, icon: '🪁', value: k.value, stackable: true, kite: k.id,
      examine: `${k.examine}${k.perk ? ' ' + k.perk.text : ''} Fly it at a kite field from Wau Kite-making level ${k.level}. It lasts ${KITE_FLIGHTS} flights.` };
  }
  return out;
}
