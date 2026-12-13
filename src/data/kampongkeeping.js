// Kampong Keeping: look after farm animals, the kampong way. A check-in
// skill, like Farming and Beekeeping: the animals live on their own clock, and
// you come back to them.
//
//   Feeding     give an animal's pen a scoop of kampong feed (two ticks), or a
//               treat from the farm it loves (a Farming crop: one more of what
//               it gives, that time). Then it settles in, eats and grows content.
//   Collecting  after the pen's `cycle` ticks it has something for you: gather
//               the eggs, milk the goat, brush out the wool (three ticks). Then
//               feed it again.
//   Farms       one in each of twelve regions, in tiers 1 to 300, each
//               six pens of one kind of animal: hens, ducks, goats, koi, sheep,
//               cows, water buffalo, peafowl, angora rabbits, argus pheasants,
//               phoenix chicks and qilin calves.
//   Home pens   built in the kampong home's yard with Construction (home.js).
//               Choose which animal lives in each (any your level allows).
//
// Cosy by design: the animals are friends, never harmed. Nobody is eaten,
// slaughtered or sold for meat; koi go to a happy new pond. The rules live in
// src/game/kampongkeeping.js; objects.js, items.js and the recipe tables read
// what's here.

import { alignResourceXp, resourceGrowth, resourceLevel } from './resourcelevels.js';

export const FEED = 'kampong_feed';
export const PENS_PER_FARM = 6;
export const FEED_TICKS = 2;      // a scoop in the trough
export const COLLECT_TICKS = 3;   // gathering eggs, milking, brushing wool
export const HOME_PEN = 'home_pen';

// ---------------- Farms and their animals ----------------
// [id, farm name, animal (plural), level, npc whose painted art it wears (or
//  null: drawn), produce id, produce name, value, colour, a second gift and its
//  chance (or null), the treat it loves (a Farming crop), MRT station, [dx, dy]
//  from it (or { spot: [x, y], tight }, a spot of its own on the authored map,
//  as Beekeeping's kampong apiary: the hen run stands in the south court of
//  Kampong Glam), cycle ticks, feed xp, collect xp each, region, examine]
// XP is fitted, as Beekeeping's: each farm's six pens, tended by auto gather at
// the farm's own level with the extras off (and plain feed, no treats), pay
// about 1.2 times what the best rock and tree there do an hour, as Farming's
// crops are held a little above them: a pen has no streaks, lucky finds or
// level haul (its bumper day is its one burst). The qilin meadow is held a
// little lower, so that level 500 on it still pays about what level 500 on
// the eternal lode does. Checked at levels 30, 99, 200 and 500
// (tests/kampongkeeping.test.mjs).
const TABLE = [
  ['hens', 'Kampong hen run', 'Kampong hens', 1, 'chicken', 'egg', 'Egg', 4, '#f3e6c8', ['feather', 0.5], 'kangkong', 'kampong_glam', { spot: [56, 59], tight: true }, 90, 526, 395,
    'Kampong Glam', 'A shady run of kampong hens, scratching about and clucking to each other.'],
  ['ducks', 'Duck pond', 'Kampong ducks', 15, null, 'duck_egg', 'Duck egg', 10, '#c8dce8', ['feather', 0.4], 'kangkong', 'sungei_buloh', [-8, 6], 100, 1200, 899,
    'Sungei Buloh Wetlands', 'A muddy pond where a family of ducks paddles and quacks all day.'],
  ['goats', 'Goat shed', 'Dairy goats', 30, 'dairy_goat', 'goat_milk', 'Goat milk', 20, '#f0ead8', null, 'sweet_potato', 'jurong', [8, -6], 110, 1917, 1437,
    'Jurong Forest', 'A wooden shed of friendly dairy goats, always nibbling something.'],
  ['koi', 'Koi pond', 'Koi', 45, 'cloud_koi', 'koi', 'Koi', 60, '#f08a4a', null, 'bread', 'chinatown', { spot: [73, 61], tight: true }, 120, 5493, 3967,
    'Chinatown', 'A stone koi pond under a willow. The koi come up to say hello.'],
  ['sheep', 'Sheep fold', 'Sheep', 60, null, 'wool', 'Wool', 50, '#f4f0e8', null, 'sweet_potato', 'pulau_ubin', [-8, -6], 130, 6353, 4644,
    'Pulau Ubin', 'A grassy fold of woolly sheep, a long way from anywhere cold.'],
  ['cows', 'Dairy barn', 'Dairy cows', 75, 'coney_island_cow', 'fresh_milk', 'Fresh milk', 65, '#e8e0d0', null, 'rambutan', 'coney', [8, -6], 140, 7791, 5729,
    'Coney Island', 'A breezy barn by the beach, where the island\'s gentle cows are milked.'],
  ['buffalo', 'Buffalo wallow', 'Water buffalo', 100, 'water_buffalo', 'buffalo_milk', 'Buffalo milk', 95, '#5a5a5a', null, 'mangosteen', 'kranji', [8, -8], 160, 13159, 9727,
    'Kranji Farmlands', 'A muddy wallow where the water buffalo keep cool. Their milk is rich and creamy.'],
  ['peafowl', 'Peafowl garden', 'Peafowl', 130, 'sentosa_peafowl', 'peacock_feather', 'Peacock feather', 130, '#2a7ab0', null, 'butterfly_pea', 'sentosa', [8, -6], 180, 23310, 17095,
    'Sentosa Beach', 'A walled garden where peafowl strut and fan their tails for visitors.'],
  ['rabbits', 'Rabbit warren', 'Angora rabbits', 160, 'jade_hare', 'angora_wool', 'Angora wool', 175, '#e8f4ec', null, 'ginseng', 'mandai', [-8, -6], 200, 35986, 26297,
    'Mandai Rainforest', 'Hutches of fluffy angora rabbits, brushed every day till they shine.'],
  ['argus', 'Pheasant aviary', 'Argus pheasants', 200, 'great_argus', 'argus_plume', 'Argus plume', 240, '#a07a4a', null, 'golden_durian', 'gardens', [-8, -8], 220, 55312, 40931,
    'Gardens by the Bay', 'A tall aviary where great argus pheasants dance their slow dance.'],
  ['phoenix', 'Phoenix roost', 'Phoenix chicks', 250, 'phoenix_chick', 'phoenix_down', 'Phoenix down', 330, '#f06a2a', null, 'starbloom', 'rift_outpost', [-8, 8], 240, 95669, 71004,
    'The Shadow Rift', 'A warm stone roost of phoenix chicks. They shed soft, glowing down.'],
  ['qilin', 'Qilin meadow', 'Qilin calves', 300, 'celestial_qilin', 'cloud_fleece', 'Cloud fleece', 450, '#e8d080', null, 'peach_of_immortality', 'celestial_peaks', [8, 8], 260, 120100, 90070,
    'The Celestial Peaks', 'A high meadow where young qilin graze among the clouds. Their fleece is light as mist.'],
];

export const FARMS = TABLE.map(([id, name, animal, level, npc, produce, produceName, value, color, extra, treat, station, offset, cycle, feedXp, collectXp, region, examine]) => ({
  id, name, animal, level: resourceLevel(level), npc, produce, produceName, value, color, extra: extra ? { id: extra[0], chance: extra[1] } : null, treat, station, offset, cycle,
  feedXp, collectXp, region, examine, pen: `pen_${id}` }));
alignResourceXp(FARMS, 'feedXp');
alignResourceXp(FARMS, 'collectXp');
export const FARM_BY_ID = Object.fromEntries(FARMS.map((f) => [f.id, f]));

// ---------------- What a collection gives ----------------
// PRODUCE_YIELD and a chance at one more. Reach EXTRA_CAP over the next
// 25 tiers, then keep growing toward the life skill cap. A treat adds one.
export const PRODUCE_YIELD = [2, 4];
export const EXTRA_CAP = 0.25, EXTRA_TOP = 0.5;
export function produceExtraChance(lvl, farmLevel) {
  const { progress, beyond } = resourceGrowth(lvl, farmLevel, 25);
  return Math.min(1, EXTRA_CAP * progress + (EXTRA_TOP - EXTRA_CAP) * beyond);
}
export const TREAT_BONUS = 1;

// ---------------- Items ----------------
/** Every Kampong Keeping item, for items.js (eggs and feathers are the old items). */
export function keepItems() {
  const out = {};
  const pretty = { duck_egg: 'A big pale duck egg, fresh from the pond.', goat_milk: 'A jug of creamy goat milk.', koi: 'A healthy young koi, ready for a happy new pond. Collectors pay well.',
    wool: 'A soft bundle of sheep\'s wool. Crafting spins it into warm things.', fresh_milk: 'A jug of fresh cow\'s milk.', buffalo_milk: 'Rich, creamy buffalo milk, good for dadih.',
    peacock_feather: 'A shimmering peacock feather with its eye.', angora_wool: 'Cloud-soft angora wool, brushed from a happy rabbit.',
    argus_plume: 'A long plume patterned with golden eyes, shed by a great argus.', phoenix_down: 'Soft glowing down from a phoenix chick. Warm to the touch.',
    cloud_fleece: 'Fleece from a qilin calf, light as mist.' };
  for (const f of FARMS) {
    if (f.produce === 'egg') continue;
    out[f.produce] = { name: f.produceName, icon: '🥚', value: f.value, stackable: true, tags: ['animal'],
      examine: `${pretty[f.produce] || f.produceName} (Kampong Keeping ${f.level})` };
  }
  out[FEED] = { name: 'Kampong feed', icon: '🌾', value: 2, stackable: true,
    examine: 'A scoop of grain and greens for farm animals. Feed one to an animal\'s pen and it will have something for you later.' };
  // Made from them by other skills (recipes below).
  out.half_boiled_eggs = { name: 'Half-boiled eggs', icon: '🥚', value: 14, heal: 6, examine: 'Two soft-boiled eggs with a dash of soya sauce and pepper. The kopitiam breakfast.' };
  out.salted_egg_chicken = { name: 'Salted egg chicken', icon: '🍗', value: 60, heal: 18, examine: 'Crispy chicken in a golden salted duck egg sauce. Shiok!' };
  out.goat_milk_pudding = { name: 'Goat milk pudding', icon: '🍮', value: 70, heal: 16, examine: 'A wobbly goat milk pudding with gula melaka.' };
  out.milk_tea = { name: 'Kampong milk tea', icon: '🧋', value: 90, heal: 20, examine: 'Strong tea pulled with fresh cow\'s milk.' };
  out.buffalo_curd = { name: 'Buffalo milk curd', icon: '🍮', value: 200, heal: 30, examine: 'Dadih: a soft buffalo milk curd with palm sugar syrup.' };
  out.woollen_blanket = { name: 'Woollen blanket', icon: '🧶', value: 180, stackable: true, examine: 'A warm, knitted kampong blanket. Too warm for Singapore, but very cosy.' };
  out.angora_shawl = { name: 'Angora shawl', icon: '🧣', value: 600, stackable: true, examine: 'A cloud-soft angora shawl, lovely for air-conditioned rooms.' };
  out.cloud_quilt = { name: 'Cloud fleece quilt', icon: '🛏️', value: 1500, stackable: true, examine: 'A quilt of qilin fleece, light as a cloud and warm as the sun.' };
  return out;
}

// ---------------- What other skills make from the animals ----------------
// Cooking (cooking.js DISHES).
export const KEEP_DISHES = [
  { result: 'half_boiled_eggs', inputs: [{ id: 'egg', qty: 2 }], level: 3, xp: 30 },
  { result: 'salted_egg_chicken', inputs: [{ id: 'duck_egg', qty: 1 }, { id: 'cooked_chicken', qty: 1 }], level: 24, xp: 110 },
  { result: 'goat_milk_pudding', inputs: [{ id: 'bowl', qty: 1 }, { id: 'goat_milk', qty: 1 }, { id: 'egg', qty: 1 }], level: 35, xp: 150 },
  { result: 'milk_tea', inputs: [{ id: 'jug', qty: 1 }, { id: 'fresh_milk', qty: 1 }, { id: 'tea_leaves', qty: 1 }], level: 50, xp: 190 },
  { result: 'buffalo_curd', inputs: [{ id: 'bowl', qty: 1 }, { id: 'buffalo_milk', qty: 2 }], level: 90, xp: 250 },
];
// Crafting (crafting.js CRAFT): wool spun and knitted.
export const KEEP_CRAFT = [
  { result: 'woollen_blanket', inputs: [{ id: 'wool', qty: 3 }], level: 40, xp: 120 },
  { result: 'angora_shawl', inputs: [{ id: 'angora_wool', qty: 3 }], level: 120, xp: 380 },
  { result: 'cloud_quilt', inputs: [{ id: 'cloud_fleece', qty: 3 }], level: 220, xp: 900 },
];
