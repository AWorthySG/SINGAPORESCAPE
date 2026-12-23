// The four newer life skills: Farming, Herblore, Fletching and Hunter.
//
//   Farming    plant seeds in a farm patch; after a while, harvest the crop.
//   Herblore   brew farmed herbs into potions at an apothecary table.
//   Fletching  carve logs into arrows, bows, staves and wands at a fletching bench.
//   Hunter     work traps and trails out in the wild for feathers, meat and hides.

import { PROFESSION_FLETCH } from './professions.js';
import { PORT_RESOURCES, portNode } from './portResources.js';
import { EMPYREAN_LEVEL, TOOL_TIERS, TOOL_LOGS, TOOL_BAR_XP, toolId } from './tooltiers.js';
import { BEE_POTIONS } from './beekeeping.js';
import { COMMUNITY_GARDENS, TRADE_CROPS } from './islandTrades.js';
import { alignResourceXp, resourceGrowth, resourceTier, spaceResources, spaceWorkshop } from './resourcelevels.js';

// Crops: [id, name, Farming level, grow ticks (600ms each), plant xp, harvest xp per crop
//         (both before FARM_XP_MULT and CROP_XP_TUNE below),
//         [min, max] yield, heal if edible, value, colour, tasting note?]. The seed is `${id}_seed`.
// Named durians are nursery stock. Keep ordinary seed drops on the original
// crop ladder so a new variety cannot crowd out a monster's former seed.
export const DURIAN_CULTIVARS = [
  ['d13_durian', 'D13 durian', 85, 283, 93, 74, [3, 5], 24, 150, '#e79548',
    'Soft orange flesh with a mild, sweet finish.'],
  ['d24_durian', 'D24 Sultan durian', 90, 294, 111, 86, [2, 5], 27, 180, '#eac672',
    'Pale yellow flesh with a buttery texture and a bittersweet bite.'],
  ['red_prawn_durian', 'Red Prawn durian', 125, 341, 186, 149, [2, 5], 34, 640, '#ef8653',
    'D175, also called Ang Heh. Its sweet, rosy flesh curves like a prawn.'],
  ['golden_phoenix_durian', 'Golden Phoenix durian', 136, 369, 281, 225, [3, 5], 38, 970, '#eee4ad',
    'Also called Jin Feng. A small fruit with pale flesh and a sharp, bitter finish.'],
  ['mao_shan_wang_durian', 'Mao Shan Wang (D197) durian', 144, 386, 333, 266, [3, 5], 40, 1150, '#efbe24',
    'Also called Musang King. Its husk has a star at the base and its golden flesh tastes bittersweet.'],
  ['black_thorn_durian', 'Black Thorn durian', 152, 408, 391, 313, [3, 5], 43, 1240, '#d87939',
    'D200, also called Orh Chee. Look for the dark tip at the base and the deep orange flesh.'],
];

// chilli, pandan_leaves and lemongrass are the existing cooking herbs.
export const MONSTER_SEED_CROPS = spaceResources([
  ['chilli', 'Chilli', 1, 50, 8, 6, [3, 6], 0, 8, '#e04a2a'],
  ['kangkong', 'Kangkong', 5, 60, 10, 8, [3, 6], 4, 10, '#4aa04a'],
  ['pandan_leaves', 'Pandan leaves', 8, 70, 12, 9, [3, 6], 0, 7, '#3aa060'],
  ['lemongrass', 'Lemongrass', 12, 80, 14, 11, [3, 6], 0, 9, '#a8c860'],
  TRADE_CROPS[0],
  ['sweet_potato', 'Sweet potato', 18, 100, 18, 14, [3, 6], 7, 16, '#c06a8a'],
  ['sireh_leaf', 'Sireh leaf', 22, 110, 22, 17, [2, 5], 0, 24, '#3a8a3a'],
  ['red_rice', 'Red rice', 26, 120, 24, 18, [3, 5], 0, 30, '#b75c43'],
  ['tongkat_ali', 'Tongkat ali', 30, 130, 28, 22, [2, 5], 0, 36, '#a86a3a'],
  ['misai_kucing', 'Misai kucing', 38, 150, 35, 28, [2, 5], 0, 50, '#b8a0e0'],
  TRADE_CROPS[1],
  ['hempedu_bumi', 'Hempedu bumi', 46, 170, 44, 34, [2, 5], 0, 64, '#5a9a4a'],
  ['butterfly_pea', 'Butterfly pea', 54, 190, 52, 40, [2, 5], 0, 80, '#3a5ad8'],
  ['rambutan', 'Rambutan', 60, 210, 60, 46, [3, 7], 14, 70, '#e0402a'],
  ['finger_lime', 'Finger lime', 68, 230, 69, 53, [3, 5], 15, 114, '#bb9d43'],
  ['ginseng', 'Ginseng', 70, 240, 72, 56, [2, 4], 0, 130, '#e0c080'],
  ['mangosteen', 'Mangosteen', 80, 270, 85, 66, [3, 6], 20, 120, '#7a2a5a'],
  ['durian', 'Durian', 95, 320, 105, 82, [2, 4], 30, 220, '#b8a83a'],
  // Endgame crops in level order. seedFor in npcs.js takes the last crop
  // at or under a monster's tier.
  ['torch_ginger', 'Torch ginger', 100, 300, 130, 104, [3, 6], 0, 600, '#e8405a'],
  ['lingzhi', 'Lingzhi', 120, 380, 140, 110, [2, 4], 0, 420, '#a0402a'],
  ['black_nutmeg', 'Black nutmeg', 130, 360, 245, 196, [3, 5], 0, 900, '#4a3a3a'],
  ['snow_lotus', 'Snow lotus', 160, 450, 200, 160, [1, 3], 0, 900, '#f0f0ff'],
  ['golden_durian', 'Golden durian', 160, 420, 454, 363, [2, 5], 45, 1300, '#f0c030'],
  ['starbloom', 'Starbloom', 200, 480, 855, 684, [2, 4], 0, 1900, '#7a8af0'],
  ['peach_of_immortality', 'Peach of immortality', 220, 540, 300, 240, [1, 3], 60, 2400, '#f8a0a0'],
  ['moon_orchid', 'Moon orchid', 250, 540, 1462, 1170, [2, 4], 0, 2800, '#d8d0f8'],
  ['sunfruit', 'Sunfruit', 275, 570, 1630, 1304, [2, 4], 72, 3300, '#f4b25a'],
  ['eternal_lotus', 'Eternal lotus', 300, 600, 3230, 2584, [1, 3], 0, 4000, '#f5c84a'],
  ['dawn_lily', 'Dawn lily', EMPYREAN_LEVEL, 680, 5380, 4304, [1, 3], 0, 6200, '#ffcda8'],
], 2);
export const CROPS = MONSTER_SEED_CROPS.concat(spaceResources(DURIAN_CULTIVARS, 2)).sort((a, b) => a[2] - b[2]);
// Farming parity (Nov 2026): a farm worked by auto gather earned about a
// hundredth of what Mining, Woodcutting or Fishing did an hour, so every crop
// pays FARM_XP_MULT times its listed planting and harvest XP (as GATHER_XP_MULT
// does for their nodes, objects.js), and CROP_XP_TUNE fits each crop under level
// 100 to its level: the early crops paid far more, for their level, than the
// later ones. Measured, not guessed: each crop at its own level on the biggest
// farm a player works, the twelve Kranji patches and the kampong home's six
// beside them (home.js; auto gather tends all eighteen), against the best rock,
// tree and fishing spot there, with the extras off. A farm is mostly waiting
// for crops to grow, so its XP an hour goes with its patches: the twelve alone
// earn about two thirds of it. Farming has fewer extras in play than the others
// (no streaks, lucky finds or level haul), so with the extras off each crop pays
// about 1.2-1.35x their average (each still out-earning the crop before it, and
// torch ginger keeping its 35% step; the endgame crops 1.15-1.4x, keeping
// theirs, tests/hunt-farm-herb.test.mjs). Golden hours, the unlocks and record
// harvests (jackpot.js) bring that to about what the others earn in play: 1.0-1.1x
// their average at levels 30, 99, 200 and 500 before the level alignment below.
export const FARM_XP_MULT = 49;
export const CROP_XP_TUNE = {
  chilli: 0.22, kangkong: 0.23, pandan_leaves: 0.26, lemongrass: 0.3, lemon_balm: 0.39, sweet_potato: 0.39, sireh_leaf: 0.49, red_rice: 0.54,
  tongkat_ali: 0.56, misai_kucing: 0.64, hempedu_bumi: 1.06, butterfly_pea: 1.11, rambutan: 0.9, finger_lime: 1.04, ginseng: 1.28,
  mangosteen: 0.96, durian: 1.3,
};
for (const c of CROPS) {
  const m = FARM_XP_MULT * (CROP_XP_TUNE[c[0]] || 1);
  c[4] = Math.round(c[4] * m); c[5] = Math.round(c[5] * m);
}
// Planting pays once per seed. Each crop harvested and each pick in a
// shared bed train Community Gardening on the same harvest progression.
alignResourceXp(CROPS, 4, 2);
const harvests = CROPS.map((c) => ({ level: c[2], xp: c[5] }));
alignResourceXp([...harvests, ...COMMUNITY_GARDENS]);
harvests.forEach(({ xp }, i) => { CROPS[i][5] = xp; });
export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c[0], c]));
export const CROP_BY_SEED = Object.fromEntries(CROPS.map((c) => [`${c[0]}_seed`, c]));
// New crops remember their actual, perk-adjusted growing time. Old saved
// crops only know the time left, so keep their original nominal scale.
export function farmProgress(patch) {
  if (!patch.crop) return 0;
  const total = patch.growTotal || CROP_BY_ID[patch.crop]?.[3];
  return total ? Math.max(0, Math.min(1, 1 - (patch.growLeft || 0) / total)) : 1;
}
export const cropFor = (id) => {
  const c = CROP_BY_ID[id];
  return c && { id: c[0], name: c[1], level: c[2], grow: c[3], plantXp: c[4], harvestXp: c[5], yield: c[6], heal: c[7], value: c[8], color: c[9], seed: `${c[0]}_seed` };
};
// Green fingers reaches 50% after 50 crop tiers. The remaining levels
// increase the chance further until an extra crop is guaranteed.
export const GREEN_FINGERS_CAP = 0.5, GREEN_FINGERS_TOP = 0.75;
export function greenFingersChance(lvl, cropLevel) {
  const { progress, beyond } = resourceGrowth(lvl, cropLevel, 50);
  return Math.min(1, GREEN_FINGERS_CAP * progress + (GREEN_FINGERS_TOP - GREEN_FINGERS_CAP) * beyond);
}

// Potion effects stack with combat perks (see Game.perkMods): acc / dmg / crit add to
// hits, reduce cuts damage taken, heal restores a share of max life at once.
// `group` is the slot a potion fills (a new one of the same group replaces the old);
// `style` limits it to one fighting style.
const MIN = 60000;
export const POTIONS = {
  foragers_tonic: { name: "Forager's tonic", level: 32, xp: 78, inputs: [['lemon_balm', 1], ['wild_mint', 2], ['vial', 1]],
    group: 'forager', fx: { forageYield: .15 }, ms: 10 * MIN, color: '#ac96cd',
    desc: '+15% chance of an extra main pick when foraging, for 10 minutes.' },
  attack_potion: { name: 'Attack potion', level: 1, xp: 25, inputs: [['chilli', 1], ['vial', 1]], group: 'attack', fx: { crit: 0.04 }, ms: 5 * MIN, color: '#d8402a' },
  strength_potion: { name: 'Strength potion', level: 10, xp: 40, inputs: [['lemongrass', 1], ['vial', 1]], group: 'strength', fx: { dmg: 0.08 }, ms: 5 * MIN, color: '#3aa04a' },
  defence_potion: { name: 'Defence potion', level: 20, xp: 55, inputs: [['sireh_leaf', 1], ['vial', 1]], group: 'defence', fx: { reduce: 0.06 }, ms: 5 * MIN, color: '#3a7ad8' },
  ranging_potion: { name: 'Ranging potion', level: 30, xp: 70, inputs: [['tongkat_ali', 1], ['vial', 1]], group: 'ranging', style: 'ranged', fx: { crit: 0.03, dmg: 0.07 }, ms: 5 * MIN, color: '#5ac0a0' },
  magic_potion: { name: 'Magic potion', level: 38, xp: 85, inputs: [['misai_kucing', 1], ['vial', 1]], group: 'magic', style: 'magic', fx: { crit: 0.03, dmg: 0.07 }, ms: 5 * MIN, color: '#6a5ae0' },
  healing_potion: { name: 'Healing potion', level: 45, xp: 100, inputs: [['hempedu_bumi', 1], ['vial', 1]], fx: { heal: 0.35 }, color: '#e87aa0' },
  super_attack: { name: 'Super attack', level: 60, xp: 140, inputs: [['attack_potion', 1], ['butterfly_pea', 1]], group: 'attack', fx: { crit: 0.08 }, ms: 6 * MIN, color: '#a01a1a' },
  super_strength: { name: 'Super strength', level: 66, xp: 155, inputs: [['strength_potion', 1], ['butterfly_pea', 1]], group: 'strength', fx: { dmg: 0.16 }, ms: 6 * MIN, color: '#1a7a2a' },
  super_defence: { name: 'Super defence', level: 72, xp: 170, inputs: [['defence_potion', 1], ['butterfly_pea', 1]], group: 'defence', fx: { reduce: 0.12 }, ms: 6 * MIN, color: '#1a4aa0' },
  super_ranging: { name: 'Super ranging', level: 78, xp: 185, inputs: [['ranging_potion', 1], ['butterfly_pea', 1]], group: 'ranging', style: 'ranged', fx: { crit: 0.06, dmg: 0.14 }, ms: 6 * MIN, color: '#2a9a7a' },
  super_magic: { name: 'Super magic', level: 84, xp: 200, inputs: [['magic_potion', 1], ['butterfly_pea', 1]], group: 'magic', style: 'magic', fx: { crit: 0.06, dmg: 0.14 }, ms: 6 * MIN, color: '#4a2ac0' },
  super_healing: { name: 'Super healing', level: 90, xp: 220, inputs: [['healing_potion', 1], ['ginseng', 1]], fx: { heal: 0.6 }, color: '#d84a80' },
  // Skill chains: brews for gathering, not fighting. Their fx keys (fishYield,
  // huntYield, mineYield) add to that skill's double-yield chance
  // (skillunlocks.js); the combat code ignores them. `artFrom` borrows a sticker.
  anglers_brew: { name: "Angler's brew", level: 25, xp: 60, inputs: [['kangkong', 1], ['fishing_bait', 5], ['vial', 1]], group: 'angler', fx: { fishYield: 0.15 }, ms: 10 * MIN, color: '#4ab0e0',
    desc: '+15% chance of a double catch when fishing, for 10 minutes.', artFrom: ['defence_potion', 'hue-rotate(-20deg) brightness(1.15)'] },
  trackers_brew: { name: "Tracker's brew", level: 50, xp: 110, inputs: [['sireh_leaf', 1], ['squirrel_pelt', 1], ['vial', 1]], group: 'tracker', fx: { huntYield: 0.15 }, ms: 10 * MIN, color: '#b08050',
    desc: '+15% chance of a second Hunter catch, for 10 minutes.', artFrom: ['strength_potion', 'sepia(0.7) saturate(1.2)'] },
  prospectors_brew: { name: "Prospector's brew", level: 75, xp: 170, inputs: [['ginseng', 1], ['granite', 1], ['vial', 1]], group: 'prospector', fx: { mineYield: 0.15 }, ms: 10 * MIN, color: '#c0a060',
    desc: '+15% chance of double ore when mining, for 10 minutes.', artFrom: ['attack_potion', 'sepia(0.8) saturate(1.4) hue-rotate(10deg)'] },
  mandai_prospectors_infusion: { name: 'Mandai prospector’s infusion', level: 122, xp: 390,
    inputs: [['glade_ginger', 2], ['polished_mandai_garnet', 1], ['vial', 1]], group: 'prospector', fx: { mineYield: 0.22 }, ms: 10 * MIN, color: '#b67560',
    desc: '+22% chance of double ore when mining for 10 minutes. Shares a slot with Prospector’s brew.', artFrom: ['defence_potion', 'hue-rotate(145deg) saturate(.82)'] },
  civet_trail_tonic: { name: 'Civet trail tonic', level: 80, xp: 205, inputs: [['finger_lime', 1], ['civet_fur', 1], ['torch_lily_petal', 1], ['vial', 1]],
    group: 'tracker', fx: { huntYield: 0.22 }, ms: 10 * MIN, color: '#a58141',
    desc: '+22% chance of a second Hunter catch, for 10 minutes.', artFrom: ['strength_potion', 'sepia(.65) hue-rotate(17deg) saturate(1.3)'] },
  elixir_of_temasek: { name: 'Elixir of Temasek', level: 110, xp: 420,
    inputs: [['super_attack', 1], ['super_strength', 1], ['super_defence', 1], ['lingzhi', 1], ['hornbill_casque', 1]],
    group: 'elixir', fx: { crit: 0.08, dmg: 0.2, reduce: 0.14 }, ms: 10 * MIN, color: '#f0c040' },
  immortal_elixir: { name: 'Immortal elixir', level: 180, xp: 950,
    inputs: [['elixir_of_temasek', 1], ['snow_lotus', 1], ['peach_of_immortality', 1], ['qilin_mane', 1]],
    group: 'elixir', fx: { dmg: 0.3, reduce: 0.2, crit: 0.12, heal: 0.5 }, ms: 10 * MIN, color: '#fff0a0' },
  // ---- Endgame brews: an endgame crop, a Hunter catch and
  // an ash from the endgame logs. Each has a group of its own, so it stacks
  // with the older potions (as the elixirs do). New effect keys, all read by
  // the combat code through perkMods: haste (attack speed, a fraction), boss
  // (damage to bosses and champions), lifesteal (share of damage dealt
  // healed) and maxhp (max life). Each brew pays about 35% more XP than the
  // best brew before it (one brew a tick, so that is XP an hour too). ----
  super_might_potion: { name: 'Super might potion', level: 100, xp: 300, inputs: [['torch_ginger', 1], ['pangolin_scales', 1], ['fine_ash', 1]],
    group: 'might', fx: { dmg: 0.15 }, ms: 6 * MIN, color: '#e8405a' },
  super_haste_potion: { name: 'Super haste potion', level: 130, xp: 570, inputs: [['black_nutmeg', 1], ['colugo_fur', 1], ['fine_ash', 1]],
    group: 'haste', fx: { haste: 0.15 }, ms: 6 * MIN, color: '#5ad0e0' },
  tigers_focus: { name: "Tiger's focus", level: 160, xp: 770, inputs: [['golden_durian', 1], ['tiger_whisker', 1], ['ember_ash', 1]],
    group: 'focus', fx: { crit: 0.10 }, ms: 6 * MIN, color: '#f08a2a' },
  garuda_draught: { name: 'Garuda draught', level: 200, xp: 1290, inputs: [['starbloom', 1], ['garuda_plume', 1], ['star_ash', 1]],
    group: 'garuda', fx: { boss: 0.25 }, ms: 8 * MIN, color: '#7a8af0' },
  naga_elixir: { name: 'Naga elixir', level: 250, xp: 1745, inputs: [['moon_orchid', 1], ['naga_scale', 1], ['ghost_ash', 1]],
    group: 'naga', fx: { lifesteal: 0.05, maxhp: 0.2 }, ms: 8 * MIN, color: '#3ab08a' },
  sunbird_draught: { name: 'Sunbird draught', level: 275, xp: 1750, inputs: [['sunfruit', 1], ['sunbird_feather', 1], ['cloud_ginger_root', 1]],
    group: 'garuda', fx: { boss: 0.25, heal: 0.25 }, ms: 8 * MIN, color: '#f5a258',
    desc: 'Restores 25% of life immediately and adds 25% boss and champion damage for 8 minutes. Shares a slot with Garuda draught.',
    artFrom: ['garuda_draught', 'hue-rotate(162deg) saturate(1.22)'] },
  // Everything the five above give, in one, and while it runs it saves you
  // once from death (Game.playerDeath: back on your feet at `revive` of your
  // life, and the elixir is used up). It stands in for the five (`covers`):
  // drinking one of them as well adds nothing.
  phoenix_elixir: { name: 'Phoenix elixir', level: 300, xp: 2360, inputs: [['eternal_lotus', 1], ['phoenix_ember', 1], ['eternal_ash', 1]],
    group: 'phoenix', covers: ['might', 'haste', 'focus', 'garuda', 'naga'], revive: 0.5,
    fx: { dmg: 0.15, haste: 0.15, crit: 0.10, boss: 0.25, lifesteal: 0.05, maxhp: 0.2 }, ms: 10 * MIN, color: '#ff7a2a' },
  empyrean_elixir: { name: 'Empyrean elixir', level: EMPYREAN_LEVEL, xp: 3260,
    inputs: [['dawn_lily', 1], ['simurgh_pinions', 1], ['empyrean_ash', 1]],
    group: 'phoenix', covers: ['might', 'haste', 'focus', 'garuda', 'naga'], revive: 0.65,
    fx: { dmg: 0.19, haste: 0.18, crit: 0.12, boss: 0.30, lifesteal: 0.065, maxhp: 0.25 }, ms: 10 * MIN, color: '#ffc9ad',
    desc: 'Boosts offence and life for 10 minutes and revives you once at 65% life. Replaces Phoenix elixir.',
    artFrom: ['phoenix_elixir', 'hue-rotate(-49deg) saturate(.85) brightness(1.15)'] },
};
// Beekeeping's salve and tonic, from the hive's propolis and royal jelly (beekeeping.js).
Object.assign(POTIONS, BEE_POTIONS);
// The raincap trail trains Herblore at its first unlock.
export const RAINCAP = { level: 1, xp: 18 };
alignResourceXp([RAINCAP, ...spaceResources(Object.values(POTIONS))]);
export const POTION_IDS = Object.keys(POTIONS);

// Fletching recipes, worked at a fletching bench. `qty` items come out per make.
export const FLETCH = [
  ...PROFESSION_FLETCH,
  { result: 'arrow_shaft', qty: 15, inputs: [['logs', 1]], level: 1, xp: 5, tool: 'knife' },
  { result: 'apprentice_wand', qty: 1, inputs: [['logs', 1]], level: 3, xp: 8, tool: 'knife' },
  { result: 'shortbow', qty: 1, inputs: [['logs', 2]], level: 5, xp: 10, tool: 'knife' },
  { result: 'staff', qty: 1, inputs: [['logs', 2]], level: 8, xp: 14, tool: 'knife' },
  { result: 'longbow', qty: 1, inputs: [['logs', 3]], level: 10, xp: 20, tool: 'knife' },
  { result: 'bronze_arrow', qty: 15, inputs: [['arrow_shaft', 15], ['feather', 15], ['bronze_bar', 1]], level: 1, xp: 20 },
  { result: 'arrow_shaft', qty: 24, inputs: [['gelam_logs', 1]], level: 12, xp: 16, tool: 'knife' },
  { result: 'arrow_shaft', qty: 30, inputs: [['oak_logs', 1]], level: 15, xp: 19, tool: 'knife' },
  { result: 'iron_arrow', qty: 15, inputs: [['arrow_shaft', 15], ['feather', 15], ['iron_bar', 1]], level: 15, xp: 38 },
  { result: 'oak_wand', qty: 1, inputs: [['oak_logs', 1]], level: 18, xp: 25, tool: 'knife' },
  { result: 'oak_shortbow', qty: 1, inputs: [['oak_logs', 2]], level: 20, xp: 33, tool: 'knife' },
  { result: 'oak_longbow', qty: 1, inputs: [['oak_logs', 3]], level: 25, xp: 50, tool: 'knife' },
  { result: 'arrow_shaft', qty: 34, inputs: [['jelutong_logs', 1]], level: 28, xp: 34, tool: 'knife' },
  { result: 'teak_wand', qty: 1, inputs: [['teak_logs', 1]], level: 28, xp: 45, tool: 'knife' },
  { result: 'steel_arrow', qty: 15, inputs: [['arrow_shaft', 15], ['feather', 15], ['steel_bar', 1]], level: 30, xp: 75 },
  { result: 'willow_shortbow', qty: 1, inputs: [['willow_logs', 2]], level: 35, xp: 66, tool: 'knife' },
  { result: 'maple_wand', qty: 1, inputs: [['maple_logs', 1]], level: 38, xp: 70, tool: 'knife' },
  { result: 'willow_longbow', qty: 1, inputs: [['willow_logs', 3]], level: 40, xp: 83, tool: 'knife' },
  { result: 'mithril_arrow', qty: 15, inputs: [['arrow_shaft', 15], ['feather', 15], ['mithril_bar', 1]], level: 45, xp: 113 },
  { result: 'maple_shortbow', qty: 1, inputs: [['maple_logs', 2]], level: 50, xp: 100, tool: 'knife' },
  { result: 'maple_longbow', qty: 1, inputs: [['maple_logs', 3]], level: 55, xp: 116, tool: 'knife' },
  { result: 'arrow_shaft', qty: 40, inputs: [['sea_apple_logs', 1]], level: 55, xp: 93, tool: 'knife' },
  { result: 'adamant_arrow', qty: 15, inputs: [['arrow_shaft', 15], ['feather', 15], ['adamant_bar', 1]], level: 60, xp: 150 },
  { result: 'yew_shortbow', qty: 1, inputs: [['yew_logs', 2]], level: 65, xp: 135, tool: 'knife' },
  { result: 'yew_longbow', qty: 1, inputs: [['yew_logs', 3]], level: 70, xp: 175, tool: 'knife' },
  { result: 'rune_arrow', qty: 15, inputs: [['arrow_shaft', 15], ['feather', 15], ['rune_bar', 1]], level: 75, xp: 188 },
  { result: 'magic_shortbow', qty: 1, inputs: [['magic_logs', 2]], level: 80, xp: 166, tool: 'knife' },
  { result: 'arrow_shaft', qty: 44, inputs: [['keruing_logs', 1]], level: 82, xp: 155, tool: 'knife' },
  { result: 'magic_longbow', qty: 1, inputs: [['magic_logs', 3]], level: 85, xp: 250, tool: 'knife' },
  { result: 'arrow_shaft', qty: 80, inputs: [['empyrean_logs', 1]], level: EMPYREAN_LEVEL, xp: 836, tool: 'knife' },
  { result: 'empyrean_arrow', qty: 20, inputs: [['arrow_shaft', 20], ['feather', 20], ['empyrean_bar', 1]], level: EMPYREAN_LEVEL + 4, xp: 1950 },
  // Skill chain: decoys that help Hunter (unlocks.js GATHER_CONSUMABLES).
  { result: 'bamboo_decoy', qty: 5, inputs: [['bamboo', 1], ['feather', 5]], level: 25, xp: 35, tool: 'knife' },
];

// Turn common local woods into useful ammunition supplies at any bench.
for (const [wood, level, qty, xp] of [
  ['bamboo', 8, 20, 11], ['simpoh_logs', 10, 24, 14], ['angsana_logs', 22, 32, 25],
  ['willow_logs', 30, 36, 37], ['teak_logs', 35, 38, 47], ['mangrove_logs', 40, 40, 57],
  ['maple_logs', 45, 42, 70], ['mahogany_logs', 50, 45, 82], ['yew_logs', 60, 50, 105],
  ['tembusu_logs', 68, 56, 123], ['nyatoh_logs', 70, 58, 132], ['magic_logs', 75, 60, 148],
]) {
  FLETCH.push({ result: 'arrow_shaft', qty, inputs: [[wood, 1]], level, xp, tool: 'knife' });
}
FLETCH.push(
  { result: 'arrow_shaft', qty: 44, inputs: [['rhu_logs', 1]], level: 46, xp: 73, tool: 'knife' },
  { result: 'rhu_shortbow', qty: 1, inputs: [['rhu_logs', 2], ['saltgrass_fibre', 2]], level: 50, xp: 124, tool: 'knife' },
  { result: 'rhu_surf_rod', qty: 1, inputs: [['rhu_logs', 3], ['pistol_shrimp_shell', 2], ['weathered_net_cord', 2]], level: 54, xp: 164, tool: 'knife' },
  { result: 'arrow_shaft', qty: 67, inputs: [['damar_logs', 1]], level: 118, xp: 175, tool: 'knife' },
  { result: 'damar_resin_wand', qty: 1, inputs: [['damar_logs', 2], ['damar_resin', 2], ['changi_ink_paper', 1], ['flying_frog_membrane', 2]], level: 128, xp: 485, tool: 'knife' },
  { result: 'feather_lure', qty: 10, inputs: [['barbed_hooks', 10], ['feather', 10]], level: 25, xp: 40, tool: 'knife' },
  { result: 'bamboo_decoy', qty: 10, inputs: [['nyatoh_logs', 1], ['feather', 10]], level: 70, xp: 156, tool: 'knife' },
);

// ---- Endgame fletching (tiers 100-300): bows, staves, wands and rifles ----
// Rifles also take the tier's bar (smithing.js), as do arrows.
// Levels are the tier's level plus small per-piece offsets, as above. `xp` is
// the tier's best make (a longbow or rifle), each tier about 35% more than the
// last, starting from the magic longbow's 250: one make is a tick whatever
// it is, so that is also ~35% more XP an hour. Other pieces earn a share of it.
// Fletched gear is always plain: quality is only rolled for monster drops.
// Signature and boss weapons stay drop-only.
const _FLETCH_TIERS = [
  { k: 'obsidian', log: 'seraya_logs', base: 100, xp: 340, shafts: 45 },
  { k: 'orichalcum', log: 'meranti_logs', base: 130, xp: 460, shafts: 50 },
  { k: 'jade', log: 'chengal_logs', base: 160, xp: 625, shafts: 55, arrow: true },
  { k: 'starmetal', log: 'starwood_logs', base: 200, xp: 845, shafts: 60, arrow: true },
  { k: 'celestial', log: 'moonwood_logs', base: 250, xp: 1145, shafts: 65 },
  { k: 'eternal', log: 'eternal_heartwood', base: 300, xp: 1550, shafts: 70, arrow: true },
];
// [piece, logs, bars, level offset, share of the tier's xp]
const _FLETCH_PIECES = [['wand', 1, 0, 0, 0.4], ['staff', 2, 0, 3, 0.65], ['bow', 2, 0, 5, 0.65],
  ['longbow', 3, 0, 10, 1], ['rifle', 2, 2, 12, 1]];
const _NO_SUCH = new Set(['obsidian_bow', 'orichalcum_bow', 'orichalcum_staff']);   // never made at these tiers
for (const T of _FLETCH_TIERS) {
  // A batch consumes one log, like a wand. Seraya bridges the gap
  // between keruing (155) and damar (175) before meranti (184).
  const shaftXp = T.log === 'seraya_logs' ? 165 : Math.round(T.xp * 0.4);
  FLETCH.push({ result: 'arrow_shaft', qty: T.shafts, inputs: [[T.log, 1]], level: T.base, xp: shaftXp, tool: 'knife' });
  for (const [p, logs, bars, off, share] of _FLETCH_PIECES) {
    const result = `${T.k}_${p}`;
    if (_NO_SUCH.has(result)) continue;
    const inputs = [[T.log, logs]];
    if (bars) inputs.push([`${T.k}_bar`, bars]);
    FLETCH.push({ result, qty: 1, inputs, level: T.base + off, xp: Math.round(T.xp * share), tool: 'knife' });
  }
  // Fifteen arrows from shafts, feathers and one bar, like the older arrows.
  if (T.arrow) FLETCH.push({ result: `${T.k}_arrow`, qty: 15, inputs: [['arrow_shaft', 15], ['feather', 15], [`${T.k}_bar`, 1]], level: T.base + 4, xp: Math.round(T.xp * 0.75) });
}

// Tiered fishing rods, fishing nets and hunting snares (tooltiers.js):
// the tier's logs and a bar for the fittings, at the bar's level plus a
// little. `upgrade` keeps them out of "Fletch all" (autoprocess.js).
TOOL_TIERS.forEach((T, i) => {
  if (!i) return;   // the tier-1 tools are bought
  const tier = resourceTier(T.level);   // apply the offsets in the same units as the rest of the table
  FLETCH.push({ result: toolId('rod', i), qty: 1, inputs: [[TOOL_LOGS[i], 2], [`${T.metal}_bar`, 1]], level: tier + 2, xp: Math.round(TOOL_BAR_XP[i] * 1.5), tool: 'knife', upgrade: true });
  FLETCH.push({ result: toolId('snare', i), qty: 1, inputs: [[TOOL_LOGS[i], 1], [`${T.metal}_bar`, 1]], level: tier + 4, xp: Math.round(TOOL_BAR_XP[i]), tool: 'knife', upgrade: true });
  FLETCH.push({ result: toolId('net', i), qty: 1, inputs: [[TOOL_LOGS[i], 1], [`${T.metal}_bar`, 1]], level: tier + 2, xp: Math.round(TOOL_BAR_XP[i] * 1.5), tool: 'knife', upgrade: true });
});
alignResourceXp(spaceResources(FLETCH));   // shared profession rows retain the level assigned by professions.js

// Hunter grounds: work a trap until it springs. `gives` are rolled on each catch
// (`chance` defaults to 1). They reset after `respawn` ticks once they run dry.
export const HUNT = {
  bird_snare: { name: 'Bird snare', level: 1, xp: 30, lowChance: 0.45, highChance: 0.95, depleteChance: 0.15, respawn: 8,
    gives: [{ id: 'feather', min: 3, max: 8 }, { id: 'raw_chicken', chance: 0.4 }], color: '#caa15a', examine: 'A snare set among the bushes for junglefowl.' },
  squirrel_trap: { name: 'Squirrel trap', level: 12, xp: 50, lowChance: 0.35, highChance: 0.9, depleteChance: 0.15, respawn: 10,
    gives: [{ id: 'squirrel_pelt' }], color: '#a8743a', examine: 'A box trap baited for plantain squirrels.' },
  quail_covey: { name: 'Quail covey', level: 18, xp: 66, lowChance: 0.32, highChance: 0.88, depleteChance: 0.15, respawn: 11,
    gives: [{ id: 'raw_quail' }, { id: 'feather', min: 2, max: 5 }], color: '#a4895c',
    examine: 'Quail have left little tunnels through the grasses.' },
  lizard_snare: { name: 'Lizard snare', level: 25, xp: 80, lowChance: 0.3, highChance: 0.85, depleteChance: 0.15, respawn: 12,
    gives: [{ id: 'lizard_skin' }], color: '#7a9a4a', examine: 'A noose snare by a sunny rock where lizards bask.' },
  mousedeer_trail: { name: 'Mousedeer trail', level: 40, xp: 120, lowChance: 0.25, highChance: 0.8, depleteChance: 0.15, respawn: 14,
    gives: [{ id: 'raw_venison' }, { id: 'feather', min: 1, max: 4, chance: 0.3 }], color: '#b08050', examine: 'Tiny hoofprints: a kancil passes this way.' },
  boar_pit: { name: 'Boar pit', level: 55, xp: 170, lowChance: 0.22, highChance: 0.75, depleteChance: 0.15, respawn: 16,
    gives: [{ id: 'raw_boar_meat' }, { id: 'boar_tusk', chance: 0.15 }], color: '#7a5a3a', examine: 'A covered pit on a wild boar run.' },
  python_trap: { name: 'Python trap', level: 70, xp: 230, lowChance: 0.18, highChance: 0.7, depleteChance: 0.15, respawn: 18,
    gives: [{ id: 'python_skin' }], color: '#8a7a4a', examine: 'A sturdy cage by the riverbank.' },
  civet_trail: { name: 'Civet trail', level: 80, xp: 278, lowChance: 0.16, highChance: 0.68, depleteChance: 0.14, respawn: 18,
    gives: [{ id: 'civet_fur' }], color: '#8a8d71',
    examine: 'Small prints circle the fruit trees. Civets leave tufts of fur on the low branches.' },
  // Crocodile, hornbill and qilin spring more often and reset faster than the
  // traps below them, so each tier out-earns the last an hour (the qilin trail
  // used to earn less than a crocodile trap).
  crocodile_trap: { name: 'Crocodile trap', level: 90, xp: 320, lowChance: 0.15, highChance: 0.65, depleteChance: 0.12, respawn: 18,
    gives: [{ id: 'croc_hide' }], color: '#4a6a3a', examine: 'A heavy log trap at the water\'s edge. Careful.' },
  hornbill_nest: { name: 'Hornbill nest', level: 120, xp: 500, lowChance: 0.12, highChance: 0.6, depleteChance: 0.12, respawn: 20,
    gives: [{ id: 'hornbill_casque' }, { id: 'feather', min: 10, max: 20 }], color: '#e0b040', examine: 'High in a tualang tree: a hornbill nest.' },
  qilin_trail: { name: 'Qilin trail', level: 200, xp: 900, lowChance: 0.08, highChance: 0.5, depleteChance: 0.15, respawn: 22,
    gives: [{ id: 'qilin_mane' }], color: '#f0d070', examine: 'Golden hoofprints that glow faintly on the stone.' },
  // ---- Endgame Hunter (100-300) ----
  // Each catch goes into that tier's Herblore brew (POTIONS). They lie in
  // grounds of five (world.js) that run dry quicker and take longer to reset
  // than the traps above, so a round of the five has some waiting in it. The
  // xp was set by timing auto gather at each ground: each tier earns about
  // 35% more an hour than the best before it, at the same level (the qilin
  // trail among them; tests/hunt-farm-herb.test.mjs). Each has its own
  // picture (assets/world/obj-<id>.webp).
  // The tiger trail is the Night Safari's: +25% XP at night (`night`), never a lock.
  pangolin_burrow: { name: 'Pangolin burrow', level: 100, xp: 520, lowChance: 0.2, highChance: 0.6, depleteChance: 0.35, respawn: 45,
    gives: [{ id: 'pangolin_scales' }], color: '#a8743a',
    examine: 'A burrow dug under a fig tree. Something scaly snuffles inside.' },
  colugo_trap: { name: 'Colugo trap', level: 130, xp: 720, lowChance: 0.2, highChance: 0.6, depleteChance: 0.35, respawn: 45,
    gives: [{ id: 'colugo_fur' }], color: '#8a8a7a',
    examine: 'A padded box trap on a tree trunk, where colugos glide in to land.' },
  tiger_trail: { name: 'Tiger trail', level: 160, xp: 960, night: true, lowChance: 0.2, highChance: 0.6, depleteChance: 0.35, respawn: 45,
    gives: [{ id: 'tiger_whisker' }], color: '#f08a2a',
    examine: 'Huge pawprints on the Night Safari track. Best followed after dark.' },
  garuda_nest: { name: 'Garuda nest', level: 200, xp: 1340, lowChance: 0.2, highChance: 0.6, depleteChance: 0.35, respawn: 45,
    gives: [{ id: 'garuda_plume' }], color: '#7a8af0',
    examine: 'A great nest on a crag, lined with feathers that shimmer like the sky.' },
  naga_track: { name: 'Naga track', level: 250, xp: 1830, lowChance: 0.2, highChance: 0.6, depleteChance: 0.35, respawn: 45,
    gives: [{ id: 'naga_scale' }], color: '#3ab08a',
    examine: 'A wide, winding track in the sand, leading down to the haunted shore.' },
  sunbird_nest: { name: 'Sunbird nest', level: 275, xp: 2090, lowChance: 0.2, highChance: 0.6, depleteChance: 0.35, respawn: 45,
    gives: [{ id: 'sunbird_feather' }], color: '#f6a24a',
    examine: 'A pendulous nest that glows at daybreak. A few bright feathers have fallen from it.' },
  phoenix_roost: { name: 'Phoenix roost', level: 300, xp: 2450, lowChance: 0.2, highChance: 0.6, depleteChance: 0.35, respawn: 45,
    gives: [{ id: 'phoenix_ember' }], color: '#ff7a2a',
    examine: 'A scorched ring of stones where a phoenix comes to rest. Still warm.' },
  simurgh_perch: { name: 'Simurgh perch', level: EMPYREAN_LEVEL, xp: 3450, lowChance: 0.2, highChance: 0.6, depleteChance: 0.35, respawn: 45,
    gives: [{ id: 'simurgh_pinions' }], color: '#ffd0ab',
    examine: 'Iridescent flight feathers catch the light where the simurgh rests above the clouds.' },
  // Tracking grounds use the normal Hunter cycle. Collect shed material
  // and signs of wildlife without disturbing the animals or their young.
  tailorbird_thicket: { name: 'Tailorbird thicket', tracking: true, level: 6, xp: 39, lowChance: 0.40, highChance: 0.92, depleteChance: 0.15, respawn: 9,
    gives: [{ id: 'tailorbird_down' }, { id: 'feather', chance: 0.25, min: 1, max: 3 }], color: '#a7bc58',
    examine: 'A pair of broad leaves stitched together with silk. Loose down drifts onto the path below.' },
  dragonfly_pool: { name: 'Dragonfly pool', tracking: true, level: 22, xp: 74, lowChance: 0.31, highChance: 0.86, depleteChance: 0.15, respawn: 12,
    gives: [{ id: 'dragonfly_wing' }], color: '#46ced0',
    examine: 'Blue dragonflies skim the lily pads. The water gathers papery wings against the reeds.' },
  flying_fox_roost: { name: 'Flying fox roost', tracking: true, level: 33, xp: 98, night: true, lowChance: 0.28, highChance: 0.82, depleteChance: 0.15, respawn: 13,
    gives: [{ id: 'flying_fox_tuft' }], color: '#bf7653',
    examine: 'When the flying foxes leave to feed at dusk, look for chestnut tufts on the fig bark.' },
  kingfisher_bank: { name: 'Kingfisher bank', tracking: true, level: 47, xp: 142, lowChance: 0.24, highChance: 0.78, depleteChance: 0.15, respawn: 15,
    gives: [{ id: 'kingfisher_plume' }, { id: 'feather', chance: 0.35, min: 2, max: 5 }], color: '#289ece',
    examine: 'A collared kingfisher dives from the same branch each morning. Blue plumes dot the sand beneath it.' },
  otter_holt: { name: 'Otter holt', tracking: true, level: 62, xp: 196, lowChance: 0.20, highChance: 0.72, depleteChance: 0.15, respawn: 17,
    gives: [{ id: 'otter_whisker' }], color: '#b38568',
    examine: 'Paw prints lead away from the burrow to a sunny rock where smooth-coated otters groom.' },
  fiddler_crab_flat: { name: 'Fiddler crab flat', tracking: true, level: 75, xp: 253, lowChance: 0.17, highChance: 0.69, depleteChance: 0.14, respawn: 18,
    gives: [{ id: 'fiddler_claw' }, { id: 'seashell', chance: 0.18 }], color: '#ff9252',
    examine: 'Orange claws wave over the mudflat. The tide leaves hollow casts of old shells along the roots.' },
  weaver_colony: { name: 'Baya weaver colony', tracking: true, level: 110, xp: 575, lowChance: 0.20, highChance: 0.60, depleteChance: 0.35, respawn: 45,
    gives: [{ id: 'weaver_fibre' }, { id: 'feather', chance: 0.40, min: 4, max: 8 }], color: '#e8b535',
    examine: 'Woven nests hang like little flasks. Baya weavers drop spare grass strips as they braid the entrances.' },
  porcupine_den: { name: 'Porcupine den', tracking: true, level: 145, xp: 820, night: true, lowChance: 0.20, highChance: 0.60, depleteChance: 0.35, respawn: 45,
    gives: [{ id: 'porcupine_quill' }], color: '#b8a997',
    examine: 'Paired tracks and gnawed fruit lead to a hollow log. Striped quills lie among the leaves.' },
  owl_hollow: { name: 'Owl hollow', tracking: true, level: 180, xp: 1140, night: true, lowChance: 0.20, highChance: 0.60, depleteChance: 0.35, respawn: 45,
    gives: [{ id: 'owl_plume' }, { id: 'feather', chance: 0.28, min: 6, max: 10 }], color: '#b9a2d5',
    examine: 'A soft hoot carries from the hollow. A few barred feathers cling to the moss below.' },
  orchid_mantis_patch: { name: 'Orchid mantis patch', tracking: true, level: 225, xp: 1570, lowChance: 0.20, highChance: 0.60, depleteChance: 0.35, respawn: 45,
    gives: [{ id: 'mantis_moult' }], color: '#f196ba',
    examine: 'One pink petal turns to look at you. An empty mantis skin hangs from the flower spike.' },
  cloud_leopard_ledge: { name: 'Clouded leopard ledge', tracking: true, level: 350, xp: 2930, night: true, lowChance: 0.20, highChance: 0.60, depleteChance: 0.35, respawn: 45,
    gives: [{ id: 'cloud_leopard_fur' }], color: '#c49356',
    examine: 'Broad paw prints mark a misty ridge. A clouded leopard has brushed past the thorny vines.' },
  moon_hare_glade: { name: 'Moon hare glade', tracking: true, level: 550, xp: 4420, night: true, lowChance: 0.20, highChance: 0.60, depleteChance: 0.35, respawn: 45,
    gives: [{ id: 'moon_hare_fluff' }], color: '#c1ccff',
    examine: 'Silver prints skip across the grass. Tiny clouds of moon hare fluff catch in the clover.' },
};
for (const resource of PORT_RESOURCES) {
  if (resource.node.type === 'hunt') HUNT[resource.id] = portNode(resource);
}
spaceResources(Object.values(HUNT));

// Authored sites for the new grounds, in the original world coordinates.
export const HUNTER_SITES = [
  { objId: 'quail_covey', sites: [[43, 78], [41, 81], [41, 53], [257, 30], [260, 30]] },
  { objId: 'civet_trail', sites: [[445, 74], [439, 58], [436, 59], [444, 213], [445, 217]] },
  { objId: 'sunbird_nest', sites: [[260, 294], [264, 294], [266, 303], [260, 298], [264, 298]] },
  { objId: 'simurgh_perch', sites: [[441, 342], [441, 346], [440, 320], [440, 324], [437, 333]] },
];

// Hunter goods worked at a crafting table.
export const HIDE_CRAFT = spaceWorkshop([
  { result: 'leather_body', inputs: [{ id: 'squirrel_pelt', qty: 3 }], level: 10, xp: 40 },
  { result: 'coif', inputs: [{ id: 'lizard_skin', qty: 2 }], level: 20, xp: 60 },
  { result: 'leather_chaps', inputs: [{ id: 'lizard_skin', qty: 3 }], level: 22, xp: 75 },
  { result: 'studded_body', inputs: [{ id: 'python_skin', qty: 4 }], level: 38, xp: 140 },
  { result: 'dragonhide_vambraces', inputs: [{ id: 'croc_hide', qty: 2 }], level: 60, xp: 190 },
  { result: 'dragonhide_coif', inputs: [{ id: 'croc_hide', qty: 3 }], level: 62, xp: 230 },
  { result: 'dragonhide_chaps', inputs: [{ id: 'croc_hide', qty: 4 }], level: 65, xp: 280 },
  { result: 'dragonhide_body', inputs: [{ id: 'croc_hide', qty: 5 }], level: 70, xp: 350 },
  // Choose these alternatives by hand so Craft all leaves tracking finds
  // available for donations and mastery. Use the existing workshop tiers.
  { result: 'feather_lure', qty: 10, inputs: [{ id: 'barbed_hooks', qty: 10 }, { id: 'tailorbird_down', qty: 3 }], level: 25, xp: 40, upgrade: true },
  { result: 'diving_minnow_lure', inputs: [{ id: 'barbed_hooks', qty: 2 }, { id: 'oak_logs', qty: 1 }, { id: 'dragonfly_wing', qty: 2 }], level: 10, xp: 22, tool: 'knife', upgrade: true },
  { result: 'woollen_blanket', inputs: [{ id: 'wool', qty: 2 }, { id: 'flying_fox_tuft', qty: 2 }], level: 40, xp: 120, upgrade: true },
  { result: 'surface_popper_lure', inputs: [{ id: 'barbed_hooks', qty: 2 }, { id: 'mangrove_logs', qty: 1 }, { id: 'kingfisher_plume', qty: 1 }], level: 15, xp: 30, tool: 'knife', upgrade: true },
  { result: 'sinking_stickbait', inputs: [{ id: 'barbed_hooks', qty: 2 }, { id: 'mahogany_logs', qty: 1 }, { id: 'otter_whisker', qty: 2 }], level: 50, xp: 130, tool: 'knife', upgrade: true },
  { result: 'egi_jig', inputs: [{ id: 'barbed_hooks', qty: 2 }, { id: 'teak_logs', qty: 1 }, { id: 'fiddler_claw', qty: 1 }, { id: 'feather', qty: 2 }], level: 30, xp: 75, tool: 'knife', upgrade: true },
  { result: 'bamboo_decoy', qty: 80, inputs: [{ id: 'nyatoh_logs', qty: 4 }, { id: 'weaver_fibre', qty: 1 }], level: 70, xp: 156, tool: 'knife', upgrade: true },
  { result: 'refine_scroll', qty: 4, inputs: [{ id: 'ruby', qty: 1 }, { id: 'adamant_bar', qty: 1 }, { id: 'porcupine_quill', qty: 1 }], level: 70, xp: 200, tool: 'chisel', upgrade: true },
  { result: 'refine_scroll', qty: 7, inputs: [{ id: 'diamond', qty: 1 }, { id: 'rune_bar', qty: 1 }, { id: 'owl_plume', qty: 1 }], level: 90, xp: 340, tool: 'chisel', upgrade: true },
  { result: 'upgrade_ward', qty: 3, inputs: [{ id: 'mantis_moult', qty: 1 }, { id: 'diamond', qty: 1 }, { id: 'rune_bar', qty: 2 }], level: 120, xp: 900, tool: 'chisel', upgrade: true },
  { result: 'upgrade_ward', qty: 5, inputs: [{ id: 'cloud_leopard_fur', qty: 1 }, { id: 'diamond', qty: 1 }, { id: 'orichalcum_bar', qty: 2 }], level: 160, xp: 985, tool: 'chisel', upgrade: true },
  { result: 'upgrade_ward', qty: 8, inputs: [{ id: 'moon_hare_fluff', qty: 1 }, { id: 'diamond', qty: 1 }, { id: 'eternal_bar', qty: 2 }], level: 300, xp: 2425, tool: 'chisel', upgrade: true },
]);
