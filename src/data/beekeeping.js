// Beekeeping: keep kampong bee hives at apiaries round the island and at your
// kampong home, and gather what the bees make. A check-in skill, like Farming:
// the bees do the work on their own clock, and you come back to them.
//
//   Stocking    put a hive frame in an empty hive (two ticks). The colony
//               starts to fill it: after the apiary's `fill` ticks it is full.
//   Harvesting  calm the bees with a bee smoker and lift the frame out (three
//               ticks): the hive's honey, beeswax, and now and then propolis
//               or royal jelly. Then stock it again.
//   Apiaries    one in each of twelve regions, a level apart (1 to 300), each
//               six hives and its own honey from the flowers around it.
//   Home hives  built at the kampong home with Construction (the Garden's
//               apiary, home.js). Their bees forage the farm patches nearby:
//               grow a honey's flower there (a Farming crop) and they make
//               that honey, the best one your level allows; with none in
//               flower they make wildflower honey.
//   Pollination a crop harvested near a working hive (one stocked and
//               filling) is likelier to give an extra crop (Farming).
//
// Bees here are cosy kampong bees: the smoker only calms them, nobody is
// stung, and no colony is ever harmed. The rules live in src/game/beekeeping.js;
// objects.js, items.js and the recipe tables (cooking, herblore, crafting,
// construction) read what's here.

import { towardTop } from './xp.js';

export const SMOKER = 'smoker';   // the bee smoker's tool tag
export const FRAME = 'hive_frame';
export const HIVES_PER_APIARY = 6;
export const STOCK_TICKS = 2;     // putting a frame in
export const HARVEST_TICKS = 3;   // calming the bees and lifting the frame out
// A home hive's bees forage farm patches this close (Chebyshev tiles), and a
// working hive pollinates crops harvested this close to it.
export const FORAGE_RANGE = 8;
export const POLLEN_RANGE = 8;

// ---------------- Apiaries and their honey ----------------
// [id, name, level, honey id, honey name, honey value, colour, the flower a
//  home hive needs nearby for it (a Farming crop) or null for a wild honey,
//  MRT station it stands by, [dx, dy] from it (or { spot: [x, y], tight }, a
//  spot of its own on the authored map; `tight`: no free ring round it needed),
//  fill ticks, stock xp, harvest xp a honey,
//  region, examine]. The kampong apiary stands just past the Kampong Glam
//  allotment, out of the busy plaza, beside the patches its bees pollinate.
// XP is as listed (Skills.addXp adds the life-skill rates). Fitted, not
// guessed: each apiary's six hives, tended by auto gather at the apiary's own
// level with the extras off, pay about 1.2 times what the best rock and tree
// there do an hour, as Farming's crops are held a little above them: a hive has
// no streaks, lucky finds or level haul (its honey flow is its one burst, as a
// record harvest is a farm's). The palace apiary is held a little lower, so
// that level 500 on it still pays about what level 500 on the eternal lode
// does. Checked at levels 30, 99, 200 and 500 (tests/beekeeping.test.mjs).
const TABLE = [
  ['kampong', 'Kampong apiary', 1, 'wildflower_honey', 'Wildflower honey', 8, '#f0c050', null, 'kampong_glam', { spot: [44, 68], tight: true }, 80, 465, 349,
    'Kampong Glam', 'Log hives under the frangipani, where the kampong bees have always been kept.'],
  ['buloh', 'Mangrove apiary', 15, 'mangrove_honey', 'Mangrove honey', 14, '#c89a3a', null, 'sungei_buloh', [8, -6], 90, 1089, 816,
    'Sungei Buloh Wetlands', 'Hives on stilts at the edge of the mangroves. The bees love the mangrove blossom.'],
  ['macritchie', 'Forest edge apiary', 30, 'misai_kucing_honey', "Cat's whiskers honey", 22, '#e0d0f0', 'misai_kucing', 'macritchie', [-8, 6], 100, 1709, 1281,
    'MacRitchie Reservoir', "Box hives by the reservoir path, among the cat's whiskers flowers."],
  ['ubin', 'Ubin apiary', 45, 'coconut_blossom_honey', 'Coconut blossom honey', 34, '#e8b060', null, 'pulau_ubin', [8, 6], 110, 4958, 3580,
    'Pulau Ubin', 'Hives in the shade of the coconut palms behind an old kampong house.'],
  ['changi', 'Seaside apiary', 60, 'butterfly_pea_honey', 'Butterfly pea honey', 48, '#5a7ad8', 'butterfly_pea', 'changi', [-8, 6], 120, 5839, 4268,
    'Changi Coast', 'Hives on the sea wall, wrapped in butterfly pea vines.'],
  ['gardens', 'Garden apiary', 75, 'orchid_honey', 'Orchid honey', 66, '#e890c0', null, 'gardens', [8, 6], 130, 7089, 5213,
    'Gardens by the Bay', 'Painted hives in the orchid beds. The gardeners say the bees do half their work.'],
  ['kranji', 'Durian orchard apiary', 100, 'durian_blossom_honey', 'Durian blossom honey', 95, '#c8b840', 'durian', 'kranji', [-6, -8], 150, 12207, 9023,
    'Kranji Farmlands', 'Hives between the durian trees. The honey is strong, and so is the smell.'],
  ['mandai', 'Tualang apiary', 130, 'tualang_honey', 'Tualang honey', 130, '#a8602a', null, 'mandai', [8, 6], 170, 21425, 15712,
    'Mandai Rainforest', 'Hives at the foot of a towering tualang tree, where wild bees have nested for a hundred years.'],
  ['southern', 'Island apiary', 160, 'torch_ginger_honey', 'Torch ginger honey', 175, '#e8405a', 'torch_ginger', 'southern_islands', [8, 6], 190, 32804, 23972,
    'Southern Islands', 'Hives in a sheltered cove, beside a bank of torch ginger in bloom.'],
  ['celestial', 'Cloud apiary', 200, 'starbloom_honey', 'Starbloom honey', 240, '#7a8af0', 'starbloom', 'celestial_peaks', [-8, -6], 210, 48819, 36126,
    'The Celestial Peaks', 'Hives high in the peaks, above the clouds. The honey glitters a little.'],
  ['rift', 'Rift apiary', 250, 'moon_orchid_honey', 'Moon orchid honey', 330, '#d8d0f8', 'moon_orchid', 'rift_outpost', [8, -6], 230, 87130, 64667,
    'The Shadow Rift', 'Hives among the moon orchids that grow in the Rift\'s soft violet light.'],
  ['temasek', 'Palace apiary', 300, 'eternal_lotus_honey', 'Eternal lotus honey', 450, '#f5c84a', 'eternal_lotus', 'temasek', [-8, 6], 250, 120100, 90070,
    'Temasek Ruins', 'Golden hives in the old palace garden, by the lotus pond.'],
];
export const APIARIES = TABLE.map(([id, name, level, honey, honeyName, value, color, flower, station, offset, fill, stockXp, harvestXp, region, examine]) => ({
  id, name, level, honey, honeyName, value, color, flower, station, offset, fill, region, examine,
  stockXp, harvestXp, hive: `hive_${id}` }));
export const APIARY_BY_ID = Object.fromEntries(APIARIES.map((a) => [a.id, a]));
export const APIARY_BY_HONEY = Object.fromEntries(APIARIES.map((a) => [a.honey, a]));
export const HOME_HIVE = 'home_hive';

// ---------------- What a harvest gives ----------------
// Honey: HONEY_YIELD, and one more as your level passes the apiary's (as
// Farming's green fingers): +1% a level, to HONEY_EXTRA_CAP at the apiary's
// level + 25, then on in a straight line to HONEY_EXTRA_TOP at 9999. Smaller
// than green fingers: a hive's jar is most of its XP, and level 500 on the
// palace apiary (300) still pays about what Mining and Woodcutting do.
export const HONEY_YIELD = [2, 4];
export const HONEY_EXTRA_CAP = 0.25, HONEY_EXTRA_TOP = 0.5;
export const honeyExtraChance = (lvl, apiaryLevel) => Math.min(1, Math.min(HONEY_EXTRA_CAP, Math.max(0, lvl - apiaryLevel) / 100)
  + (HONEY_EXTRA_TOP - HONEY_EXTRA_CAP) * towardTop(lvl, apiaryLevel + 25));
// Beeswax every harvest (one, sometimes two), propolis and royal jelly now and then.
export const WAX_EXTRA = 0.4;
export const PROPOLIS_CHANCE = 0.12;
export const JELLY_CHANCE = 0.06;

// Pollination (Farming): a crop harvested within POLLEN_RANGE of a working
// hive has this chance of one more crop. 10% for a new beekeeper, 35% at
// Beekeeping 99, then slowly on to 50% at 9999. Bounded: never a second crop.
export const pollinationChance = (lvl) => Math.min(0.35, 0.1 + 0.25 * Math.max(0, (lvl || 1) - 1) / 98) + 0.15 * towardTop(lvl, 99);

// ---------------- Items ----------------
/** Every Beekeeping item, for items.js: the honeys, the hive's other gifts,
 *  the frame and the smoker, and what other skills make from them. Each has
 *  a drawn sticker (assets/icons/item-<id>.webp, icons.js) until its painted
 *  one arrives. */
export function beeItems() {
  const out = {};
  for (const a of APIARIES) {
    out[a.honey] = { name: a.honeyName, icon: '🍯', value: a.value, stackable: true, tags: ['honey'],
      examine: `${a.examine.split('.')[0]}: a jar of ${a.honeyName.toLowerCase()}. ${a.flower ? `Home hives make it when ${cropName(a.flower)} grows nearby. ` : ''}(Beekeeping ${a.level})` };
  }
  out.beeswax = { name: 'Beeswax', icon: '🕯️', value: 6, stackable: true,
    examine: 'A golden block of beeswax from the hive frames. Crafting makes candles of it.' };
  out.propolis = { name: 'Propolis', icon: '🟤', value: 40, stackable: true, tags: ['herb'],
    examine: 'Bee glue: the sticky resin bees seal their hive with. Herbalists swear by it.' };
  out.royal_jelly = { name: 'Royal jelly', icon: '🥛', value: 90, stackable: true, tags: ['herb'],
    examine: 'A creamy dab of royal jelly, the queen\'s own food. Rare and precious.' };
  out[FRAME] = { name: 'Hive frame', icon: '🖼️', value: 3, stackable: true,
    examine: 'A wooden frame for a hive. Put one in an empty hive and the bees fill it with honey.' };
  out.bee_smoker = { name: 'Bee smoker', icon: '💨', value: 15, tool: SMOKER,
    examine: 'A little tin smoker. A puff calms the bees so you can lift a full frame out. Harvesting needs one.' };
  // Made from them by other skills (recipes below).
  out.beeswax_candle = { name: 'Beeswax candle', icon: '🕯️', value: 18, stackable: true,
    examine: 'A hand-rolled beeswax candle that smells faintly of honey. A cosy light for any kampong house.' };
  out.honey_kaya_toast = { name: 'Honey kaya toast', icon: '🍞', value: 20, heal: 8,
    examine: 'Kaya toast with a drizzle of wildflower honey. Shiok!' };
  out.honey_ginger_tea = { name: 'Honey ginger tea', icon: '🍵', value: 30, heal: 12,
    examine: 'Hot galangal tea sweetened with mangrove honey. Good for the throat, says Grandma.' };
  out.honey_glazed_chicken = { name: 'Honey-glazed chicken', icon: '🍗', value: 70, heal: 20,
    examine: 'Roast chicken glazed with coconut blossom honey until it shines.' };
  out.tualang_honey_cake = { name: 'Tualang honey cake', icon: '🍰', value: 260, heal: 40,
    examine: 'A dense, dark honey cake made with forest tualang honey. One slice is a meal.' };
  return out;
}
const CROP_NAMES = { misai_kucing: "cat's whiskers", butterfly_pea: 'butterfly pea', durian: 'durian', torch_ginger: 'torch ginger',
  starbloom: 'starbloom', moon_orchid: 'moon orchid', eternal_lotus: 'eternal lotus' };
const cropName = (id) => CROP_NAMES[id] || id.replace(/_/g, ' ');

// ---------------- What other skills make from the hive ----------------
// Cooking (cooking.js DISHES): honey dishes, prepared at a fire or range.
export const BEE_DISHES = [
  { result: 'honey_kaya_toast', inputs: [{ id: 'bread', qty: 1 }, { id: 'egg', qty: 1 }, { id: 'wildflower_honey', qty: 1 }], level: 5, xp: 40 },
  { result: 'honey_ginger_tea', inputs: [{ id: 'jug', qty: 1 }, { id: 'galangal', qty: 1 }, { id: 'mangrove_honey', qty: 1 }], level: 20, xp: 95 },
  { result: 'honey_glazed_chicken', inputs: [{ id: 'cooked_chicken', qty: 1 }, { id: 'coconut_blossom_honey', qty: 1 }], level: 45, xp: 190 },
  { result: 'tualang_honey_cake', inputs: [{ id: 'flour', qty: 2 }, { id: 'egg', qty: 2 }, { id: 'tualang_honey', qty: 1 }], level: 110, xp: 420 },
];
// Crafting (crafting.js CRAFT): candles from the wax.
export const BEE_CRAFT = [
  { result: 'beeswax_candle', inputs: [{ id: 'beeswax', qty: 2 }], level: 10, xp: 22 },
];
// Construction (construction.js CONSTRUCT): hive frames at a workbench, four from a plank and a little wax.
export const BEE_BUILD = [
  { result: FRAME, qty: 4, inputs: [['plank', 1], ['beeswax', 1]], level: 5, xp: 6, at: ['build'], tool: 'hammer' },
];
// Herblore (trades.js POTIONS): a salve and a tonic from the hive's rarer gifts.
const MIN = 60000;
export const BEE_POTIONS = {
  propolis_salve: { name: 'Propolis salve', level: 35, xp: 90, inputs: [['propolis', 1], ['wildflower_honey', 1], ['vial', 1]], fx: { heal: 0.4 }, color: '#a8702a' },
  royal_jelly_tonic: { name: 'Royal jelly tonic', level: 70, xp: 180, inputs: [['royal_jelly', 1], ['ginseng', 1], ['vial', 1]], group: 'jelly',
    fx: { dmg: 0.06, reduce: 0.06 }, ms: 8 * MIN, color: '#f0e0a0', desc: '+6% damage and 6% less damage taken, for 8 minutes.' },
};
