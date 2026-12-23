import { NEIGHBOURHOOD_PROFESSIONS } from './neighbourhoodProfessions.js';
// Each boss has a primary signature weapon made for one job class.
// A fixed seeded deal keeps those weapons stable. Additional weapons give
// classes more places to find a signature as they progress.
//
// Keep the boss and class registries out of this module. items.js builds the weapons from it
// (calling signatureWeapons() before ITEMS is frozen), and npcs.js and
// classes.js both import items.js, so reading the boss list or the classes
// from those files here would make an import cycle. Instead the bosses and
// classes it needs are listed below, and tests/integration.test.mjs checks
// both lists against npcs.js and classes.js so they can't drift apart.

import { combatDropChance } from './combatDrops.js';
import { PROFESSIONS } from './professions.js';
import { WILDLIFE_BOSSES } from './wildlife.js';
import { MONSOON_BOSSES } from './monsoonHunts.js';
import { PARADE_BOSSES } from './paradeHunts.js';
import { SUMMIT_BOSSES } from './summitHunts.js';
import { bandOf, signatureDistribution, TARGET_SOURCES } from './signatureDistribution.js';

/** Chance of a signature weapon per boss loot roll. */
export const SIGNATURE_DROP_CHANCE = combatDropChance(0.2);

// The job classes: id, name and main weapon type (as in CLASSES in classes.js;
// the ones added after the deal are in LATE_CLASSES below).
export const SIG_CLASSES = [
  ['rogue', 'Rogue', 'dagger'], ['swordsman', 'Swordsman', 'sword'], ['corsair', 'Corsair', 'scimitar'], ['paladin', 'Paladin', 'mace'],
  ['knight', 'Knight', 'longsword'], ['berserker', 'Berserker', 'battleaxe'], ['juggernaut', 'Juggernaut', 'warhammer'],
  ['gladiator', 'Gladiator', '2h_sword'], ['lancer', 'Lancer', 'spear'], ['brawler', 'Brawler', 'claws'], ['samurai', 'Samurai', 'katana'],
  ['halberdier', 'Halberdier', 'halberd'], ['monk', 'Monk', 'knuckles'], ['merchant', 'Merchant', 'cane'], ['archer', 'Archer', 'shortbow'], ['ranger', 'Ranger', 'longbow'],
  ['pistoler', 'Pistoler', 'pistol'], ['sniper', 'Sniper', 'rifle'], ['ninja', 'Ninja', 'shuriken'], ['wizard', 'Wizard', 'staff'],
  ['sorcerer', 'Sorcerer', 'wand'], ['priest', 'Priest', 'orb'], ['zealot', 'Zealot', 'censer'], ['dancer', 'Dancer', 'whip'],
  ...PROFESSIONS.map(({ id, name, weapon }) => [id, name, weapon]),
];

// Every boss: id, its loot-tier level (`tierLevel` in npcs.js), a short name for
// the weapon and its full name. Listed strongest first, the order the classes
// are dealt in, so every dealt class gets one from the 21 strongest bosses (57 bosses
// over 21 classes leaves six classes with two, and they miss out at the weak end).
// This deal is frozen. Add later bosses to the explicit assignments below.
const DEALT_BOSSES = [
  ['jade_dragon', 450, 'Jade Dragon', 'The Jade Emperor\'s Dragon'], ['celestial_garuda', 420, 'Celestial Garuda', 'The Celestial Garuda'],
  ['spirit_of_badang', 380, 'Badang', 'Spirit of Badang'], ['singa_of_temasek', 350, 'Singa', 'Singa of Temasek'],
  ['eternal_wyrm', 320, 'Eternal Wyrm', 'The Eternal Wyrm'], ['jenglot_sovereign', 300, 'Jenglot', 'Jenglot Sovereign'],
  ['drowned_admiral', 295, 'Drowned Admiral', 'The Drowned Admiral'], ['tuas_crane_colossus', 270, 'Crane Colossus', 'Tuas Crane Colossus'],
  ['rift_tyrant', 260, 'Rift Tyrant', 'Rift Tyrant'], ['bunian_queen', 235, 'Bunian Queen', 'Bunian Queen'],
  ['harimau_jadian', 210, 'Harimau', 'Harimau Jadian'], ['abyssal_oarfish', 205, 'Oarfish', 'The Abyssal Oarfish'],
  ['kusu_tortoise', 195, 'Kusu Tortoise', 'Great Kusu Tortoise'], ['orang_minyak', 158, 'Orang Minyak', 'Orang Minyak'],
  ['coney_behemoth', 155, 'Coney Behemoth', 'Coney Island Behemoth'], ['shadow_panther', 150, 'Shadow Panther', 'The Shadow Panther'],
  ['dragon_kiln_wyrm', 150, 'Kiln Wyrm', 'Dragon Kiln Wyrm'], ['sentosa_megalodon', 145, 'Megalodon', 'Sentosa Megalodon'],
  ['supertree_guardian', 140, 'Supertree', 'Supertree Guardian'], ['rune_golem', 140, 'Rune Golem', 'Rune Golem'],
  ['langsuir_matriarch', 140, 'Langsuir', 'Langsuir Matriarch'], ['bukit_brown_revenant', 138, 'Revenant', 'Bukit Brown Revenant'],
  ['the_garuda', 135, 'Garuda', 'The Garuda'], ['pulau_hantu_djinn', 132, 'Djinn', 'Pulau Hantu Djinn'],
  ['demon_lord', 130, 'Demon Lord', 'Demon Lord of Pulau'], ['changi_phantom', 128, 'Phantom', 'Changi Phantom'],
  ['coral_leviathan', 125, 'Leviathan', 'Coral Leviathan'], ['wilderness_warlord', 120, 'Warlord', 'Wilderness Warlord'],
  ['shadow_sovereign', 120, 'Shadow Sovereign', 'The Shadow Sovereign'], ['sentosa_kraken', 110, 'Kraken', 'Sentosa Kraken'],
  ['punggol_lantern_spirit', 110, 'Lantern Spirit', 'Punggol Lantern Spirit'], ['tualang_treant', 105, 'Treant', 'Tualang Treant'],
  ['molten_golem', 105, 'Molten Golem', 'Molten Golem'], ['timah_drake', 100, 'Timah Drake', 'Bukit Timah Drake'],
  ['mangrove_hydra', 95, 'Hydra', 'Mangrove Hydra'], ['bone_colossus', 95, 'Bone Colossus', 'Bone Colossus'],
  ['night_safari_tiger', 92, 'Night Tiger', 'Night Safari Tiger'], ['merlion', 90, 'Merlion', 'The Merlion'],
  ['hungry_ghost_king', 88, 'Ghost King', 'Hungry Ghost King'], ['ancient_tembusu', 88, 'Tembusu', 'Ancient Tembusu'],
  ['bandit_kingpin', 85, 'Kingpin', 'Bandit Kingpin'], ['spider_queen', 80, 'Spider Queen', 'Jungle Spider Queen'],
  ['kranji_buffalo_king', 80, 'Buffalo King', 'Kranji Buffalo King'], ['reservoir_serpent', 75, 'Reservoir Serpent', 'Reservoir Serpent'],
  ['kelong_king_crab', 75, 'Kelong King', 'Kelong King Crab'], ['lion_of_light', 72, 'Lion of Light', 'Lion of Light'],
  ['hantu_tinggi', 72, 'Hantu Tinggi', 'Hantu Tinggi'], ['chilli_crab', 70, 'Chilli Crab', 'Chilli Crab Colossus'],
  ['bedok_bandit_lord', 70, 'Bandit Lord', 'Bedok Bandit Lord'], ['sand_scorpion_king', 65, 'Scorpion King', 'Sand Scorpion King'],
  ['durian_behemoth', 60, 'Durian Behemoth', 'Durian Behemoth'], ['buaya_putih', 60, 'Buaya Putih', 'Buaya Putih, the White Crocodile'],
  ['boar_king', 60, 'Boar King', 'The Boar King'], ['nian_beast', 55, 'Nian', 'Nian, the New Year Beast'],
  ['ubin_stone_frog', 45, 'Stone Frog', 'The Stone Frog of Ubin'], ['macaque_alpha', 45, 'Macaque Alpha', 'Macaque Alpha'],
  ['goblin_warchief', 35, 'Goblin Warchief', 'Goblin Warchief'],
  // The bestiary expansion (bestiary.js), strongest first. Their order is chosen so the six
  // that join the 21 strongest are dealt the six classes of the bosses they push out.
  ['fenghuang', 440, 'Fenghuang', 'Fenghuang, the Vermilion Phoenix'], ['jade_moon_hare', 400, 'Jade Hare', 'The Jade Hare of the Moon'],
  ['todak_king', 330, 'Todak King', 'The Todak King'], ['void_eel_leviathan', 245, 'Void Eel', 'The Void Eel Leviathan'],
  ['typhoon_mother', 240, 'Typhoon Mother', 'The Typhoon Mother'], ['great_argus_monarch', 190, 'Argus Monarch', 'The Great Argus Monarch'],
  ['duyung_queen', 150, 'Duyung Queen', 'The Duyung Queen'], ['krait_matriarch', 130, 'Krait Matriarch', 'The Banded Krait Matriarch'],
  ['jembalang_lord', 125, 'Jembalang Lord', 'Jembalang Lord'], ['atlas_moth_empress', 100, 'Moth Empress', 'The Atlas Moth Empress'],
  ['toyol_kingpin', 95, 'Toyol Kingpin', 'The Toyol Kingpin'], ['arowana_emperor', 90, 'Arowana Emperor', 'The Arowana Emperor'],
  ['slag_titan', 68, 'Slag Titan', 'The Slag Titan'], ['sea_eagle_sovereign', 66, 'Sea Eagle', 'The Sea Eagle Sovereign'],
  ['kranji_bullfrog_emperor', 62, 'Bullfrog Emperor', 'The Bullfrog Emperor of Kranji'], ['strangler_fig_mother', 58, 'Fig Mother', 'The Strangler Fig Mother'],
  ['bakau_mud_lobster', 52, 'Mud Lobster', 'Bakau Mud Lobster'], ['kopitiam_roach_queen', 48, 'Roach Queen', 'The Kopitiam Roach Queen'],
  ['ubin_quarry_python', 40, 'Quarry Python', 'The Quarry Python of Ubin'], ['toman_tyrant', 40, 'Toman', 'Toman, the Snakehead Tyrant'],
];

// Later bosses have an explicit assignment so they cannot change the old deal
// or which bosses drop the original Ascended weapons.
const STARTER_SIGNATURES = [
  ['jago_rooster_king', 10, 'Rooster King', 'Jago, the Rooster King', 'tailor'],
  ['datin_berang', 18, 'Datin Berang', 'Datin Berang, the Otter Matriarch', 'fisher'],
  ['sergeant_ketam', 22, 'Sergeant Ketam', 'Sergeant Ketam, the Mud Crab Marshal', 'civil_servant'],
  ['kenyalang_ubin', 25, 'Kenyalang', 'Kenyalang, the Hornbill of Ubin', 'delivery_rider'],
  ['biawak_besar', 28, 'Biawak Besar', 'Biawak Besar, the Wetland Monitor', 'tuition_teacher'],
  ['gagak_hawker_boss', 30, 'Ah Gagak', 'Ah Gagak, the Hawker Crow Boss', 'hawker'],
];
const WILDLIFE_SIGNATURES = {
  bellroot_warden: ['Bellroot', 'dancer'],
  porcelain_tide_queen: ['Porcelain Queen', 'corsair'],
  monsoon_weaver: ['Monsoon Weaver', 'sorcerer'],
  breakwater_terrapin: ['Breakwater', 'knight'],
  needlewing_matriarch: ['Needlewing', 'ranger'],
  canopy_lantern: ['Canopy Lantern', 'zealot'],
  eclipse_archivist: ['Eclipse Archivist', 'wizard'],
  sultan_of_figs: ['Fig Sultan', 'ninja'],
  monsoon_kite: ['Monsoon Kite', 'ranger'],
  jasper_dharma: ['Jasper Dharma', 'paladin'],
  moonvine_empress: ['Moonvine Empress', 'priest'],
};
const AUTHORED_SIGNATURES = [...STARTER_SIGNATURES, ...WILDLIFE_BOSSES.map(({ id, name, level }) => {
  const [short, classId] = WILDLIFE_SIGNATURES[id];
  return [id, level, short, name, classId];
})];
export const SIG_BOSSES = [...DEALT_BOSSES, ...AUTHORED_SIGNATURES.map(([id, level, short, name]) => [id, level, short, name])];

/** The signature weapon's item id for a boss. */
export const sigIdFor = (bossId) => `sig_${bossId}`;

// A small seeded random (mulberry32) and string hash (FNV-1a), so the deal
// and each weapon's extras come out the same in every version of the game.
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}

// Shuffle the classes once, then deal them round-robin down the boss list:
// every class gets two or three bosses, spread from the strongest downwards.
// The deal is frozen: players own these weapons, so no boss's first weapon may
// ever move to another class or weapon type. Classes added after it (LATE_CLASSES)
// stay out of the shuffle, which leaves the first 21 in their order and every
// boss with its class; they get extra drops of their own instead (LATE_SIGS).
const SIG_SEED = 20261114;
export const LATE_CLASSES = ['monk', 'priest', 'zealot', ...PROFESSIONS.map(({ id }) => id)];
const DEAL_ORDER = (() => {
  const order = SIG_CLASSES.map((c) => c[0]).filter((id) => !LATE_CLASSES.includes(id)), rand = seeded(SIG_SEED);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  return order;
})();
/** bossId -> the class its signature weapon is made for. */
export const SIGNATURE_CLASS = Object.fromEntries([
  ...DEALT_BOSSES.map(([id], i) => [id, DEAL_ORDER[i % DEAL_ORDER.length]]),
  ...AUTHORED_SIGNATURES.map(([id, , , , classId]) => [id, classId]),
]);

// Ascended signature weapons (the owner's ask: every class has a signature weapon
// stronger than its eternal one). A signature weapon is built on the best plain
// weapon its boss's level allows, so only bosses of ASCENDED_LEVEL (the eternal
// tier) and up make one that beats eternal, and those serve only some classes.
// Each other class gets one more weapon, built on the eternal tier, dropped by one
// of those bosses besides its own (dealt from the strongest down). The bosses'
// first weapons stay exactly as they were.
export const ASCENDED_LEVEL = 300;
const TOP_BOSSES = DEALT_BOSSES.filter((b) => b[1] >= ASCENDED_LEVEL).sort((a, b) => b[1] - a[1]);
/** [{ boss, classId, id }]: the ascended weapons, in deal order. */
export const ASCENDED = (() => {
  const served = new Set(TOP_BOSSES.map(([id]) => SIGNATURE_CLASS[id]));
  const need = DEAL_ORDER.filter((c) => !served.has(c));
  return need.map((classId, i) => { const boss = TOP_BOSSES[i % TOP_BOSSES.length][0]; return { boss, classId, id: `sig_${boss}_${classId}` }; });
})();
// The late classes' signature weapons: hand-picked, each an extra
// drop rolled on its own like an ascended one. One comes from a boss of the
// eternal tier (so it is ascended, stronger than eternal) and the rest from earlier
// bosses. Append only: never move or remove one (players own them).
// [{ boss, classId, id }], like ASCENDED.
export const LATE_SIGS = [
  ['monk', 'spirit_of_badang'], ['monk', 'harimau_jadian'], ['monk', 'macaque_alpha'],   // 380 the strongman, 210 the were-tiger, 45 the monkey style
  ['priest', 'jade_moon_hare'], ['priest', 'punggol_lantern_spirit'], ['priest', 'lion_of_light'],   // 400 the moon's light, 110 the lanterns, 72
  ['zealot', 'eternal_wyrm'], ['zealot', 'dragon_kiln_wyrm'], ['zealot', 'nian_beast'],   // 320 and 150 the fire-breathers, 55 the beast driven off with fire
  // Three more a class, filling the gaps between those levels (the owner's ask: more
  // for the late classes). None is from a boss of the eternal tier, so none is ascended,
  // and each comes from a boss that carried no extra drop before.
  ['monk', 'tuas_crane_colossus'], ['monk', 'shadow_panther'], ['monk', 'timah_drake'],   // 270 crane, 150 leopard, 100 dragon: the animal styles
  ['priest', 'drowned_admiral'], ['priest', 'kusu_tortoise'], ['priest', 'buaya_putih'],   // 295 the drowned laid to rest, 195 the tortoise that saved the sailors, 60 the sacred white crocodile
  ['zealot', 'rift_tyrant'], ['zealot', 'hungry_ghost_king'], ['zealot', 'molten_golem'],   // 260 the demon of the Rift, 88 the ghosts fed with burnt offerings, 105 molten fire
  ['hawker', 'eternal_wyrm'], ['hawker', 'rift_tyrant'], ['hawker', 'dragon_kiln_wyrm'], ['hawker', 'molten_golem'], ['hawker', 'chilli_crab'],
  ['fisher', 'todak_king'], ['fisher', 'void_eel_leviathan'], ['fisher', 'abyssal_oarfish'], ['fisher', 'coral_leviathan'], ['fisher', 'kelong_king_crab'],
  ['tailor', 'jenglot_sovereign'], ['tailor', 'bunian_queen'], ['tailor', 'langsuir_matriarch'], ['tailor', 'atlas_moth_empress'], ['tailor', 'spider_queen'],
  ['delivery_rider', 'singa_of_temasek'], ['delivery_rider', 'typhoon_mother'], ['delivery_rider', 'coney_behemoth'], ['delivery_rider', 'night_safari_tiger'], ['delivery_rider', 'bedok_bandit_lord'],
  ['tuition_teacher', 'jade_moon_hare'], ['tuition_teacher', 'drowned_admiral'], ['tuition_teacher', 'great_argus_monarch'], ['tuition_teacher', 'supertree_guardian'], ['tuition_teacher', 'ancient_tembusu'],
  ['civil_servant', 'spirit_of_badang'], ['civil_servant', 'tuas_crane_colossus'], ['civil_servant', 'kusu_tortoise'], ['civil_servant', 'rune_golem'], ['civil_servant', 'bandit_kingpin'],
  ['policeman', 'singa_of_temasek'], ['policeman', 'typhoon_mother'], ['policeman', 'rune_golem'], ['policeman', 'bandit_kingpin'], ['policeman', 'ubin_stone_frog'],
  ['ns_regular', 'jade_moon_hare'], ['ns_regular', 'drowned_admiral'], ['ns_regular', 'void_eel_leviathan'], ['ns_regular', 'the_garuda'], ['ns_regular', 'night_safari_tiger'],
  ['unemployed', 'eternal_wyrm'], ['unemployed', 'bunian_queen'], ['unemployed', 'dragon_kiln_wyrm'], ['unemployed', 'ancient_tembusu'], ['unemployed', 'durian_behemoth'],
  ['firefighter', 'todak_king'], ['firefighter', 'void_eel_leviathan'], ['firefighter', 'sentosa_megalodon'], ['firefighter', 'mangrove_hydra'], ['firefighter', 'boar_king'],
  ['staff_nurse', 'jade_moon_hare'], ['staff_nurse', 'drowned_admiral'], ['staff_nurse', 'harimau_jadian'], ['staff_nurse', 'punggol_lantern_spirit'], ['staff_nurse', 'buaya_putih'],
  ['estate_technician', 'spirit_of_badang'], ['estate_technician', 'tuas_crane_colossus'], ['estate_technician', 'kusu_tortoise'], ['estate_technician', 'rune_golem'], ['estate_technician', 'bone_colossus'],
  ['bus_captain', 'singa_of_temasek'], ['bus_captain', 'typhoon_mother'], ['bus_captain', 'kusu_tortoise'], ['bus_captain', 'wilderness_warlord'], ['bus_captain', 'bedok_bandit_lord'],
  ['barber', 'jenglot_sovereign'], ['barber', 'harimau_jadian'], ['barber', 'langsuir_matriarch'], ['barber', 'bone_colossus'], ['barber', 'macaque_alpha'],
  ['florist', 'jade_moon_hare'], ['florist', 'drowned_admiral'], ['florist', 'bunian_queen'], ['florist', 'supertree_guardian'], ['florist', 'ancient_tembusu'],
  ['wildlife_rescuer', 'todak_king'], ['wildlife_rescuer', 'void_eel_leviathan'], ['wildlife_rescuer', 'great_argus_monarch'], ['wildlife_rescuer', 'night_safari_tiger'], ['wildlife_rescuer', 'sea_eagle_sovereign'],
  // Starter bosses for the professions whose first signature was deeper in the progression.
  ['ns_regular', 'sergeant_ketam'], ['firefighter', 'datin_berang'], ['estate_technician', 'gagak_hawker_boss'],
  ['florist', 'jago_rooster_king'], ['wildlife_rescuer', 'kenyalang_ubin'],
  // The Social Influencer and the Financial Advisor: an eternal-tier boss each
  // (ascended), a starter boss each, and the rest in between.
  ['social_influencer', 'rift_tyrant'], ['social_influencer', 'great_argus_monarch'], ['social_influencer', 'eternal_wyrm'],
  ['social_influencer', 'sentosa_kraken'], ['social_influencer', 'abyssal_oarfish'], ['social_influencer', 'datin_berang'],
  ['financial_advisor', 'toyol_kingpin'], ['financial_advisor', 'arowana_emperor'], ['financial_advisor', 'singa_of_temasek'],
  ['financial_advisor', 'monsoon_weaver'], ['financial_advisor', 'duyung_queen'], ['financial_advisor', 'biawak_besar'],
  // The Property Agent and the Middle Manager, the same way: Badang and the
  // Todak King (eternal tier) give the ascended ones.
  ['property_agent', 'spirit_of_badang'], ['property_agent', 'tuas_crane_colossus'], ['property_agent', 'kusu_tortoise'],
  ['property_agent', 'supertree_guardian'], ['property_agent', 'sentosa_kraken'], ['property_agent', 'gagak_hawker_boss'],
  ['middle_manager', 'todak_king'], ['middle_manager', 'drowned_admiral'], ['middle_manager', 'typhoon_mother'],
  ['middle_manager', 'bunian_queen'], ['middle_manager', 'demon_lord'], ['middle_manager', 'sergeant_ketam'],
  // The Startup Founder and the Personal Trainer: the same shape (the Trainer's
  // ascended one from Badang, the strongman of legend).
  ['startup_founder', 'jenglot_sovereign'], ['startup_founder', 'monsoon_weaver'], ['startup_founder', 'harimau_jadian'],
  ['startup_founder', 'jembalang_lord'], ['startup_founder', 'sand_scorpion_king'], ['startup_founder', 'gagak_hawker_boss'],
  ['personal_trainer', 'spirit_of_badang'], ['personal_trainer', 'tuas_crane_colossus'], ['personal_trainer', 'abyssal_oarfish'],
  ['personal_trainer', 'krait_matriarch'], ['personal_trainer', 'kranji_buffalo_king'], ['personal_trainer', 'kenyalang_ubin'],
  ...NEIGHBOURHOOD_PROFESSIONS.flatMap(({ id, bosses }) => bosses.slice(0, -1).map((boss) => [id, boss])),
  ['grab_driver', 'jade_dragon'], ['grab_driver', 'rift_tyrant'], ['grab_driver', 'shadow_panther'],
  ['grab_driver', 'changi_phantom'], ['grab_driver', 'merlion'], ['grab_driver', 'sand_scorpion_king'],
].map(([classId, boss]) => ({ boss, classId, id: `sig_${boss}_${classId}` }));
// One additional signature weapon per class, from a boss in the early or
// middle tiers. Keep these assignments stable because players can own them.
export const EXPANDED_SIGS = [
  ['rogue', 'spider_queen'], ['swordsman', 'kranji_buffalo_king'], ['corsair', 'bakau_mud_lobster'],
  ['paladin', 'lion_of_light'], ['knight', 'bedok_bandit_lord'], ['berserker', 'hantu_tinggi'],
  ['juggernaut', 'strangler_fig_mother'], ['gladiator', 'kranji_bullfrog_emperor'], ['lancer', 'nian_beast'],
  ['brawler', 'kelong_king_crab'], ['samurai', 'bone_colossus'], ['halberdier', 'slag_titan'],
  ['monk', 'reservoir_serpent'], ['merchant', 'kopitiam_roach_queen'], ['archer', 'ubin_stone_frog'],
  ['ranger', 'boar_king'], ['pistoler', 'ubin_quarry_python'], ['sniper', 'toman_tyrant'],
  ['ninja', 'buaya_putih'], ['wizard', 'sea_eagle_sovereign'], ['sorcerer', 'macaque_alpha'],
  ['priest', 'merlion'], ['zealot', 'chilli_crab'], ['dancer', 'tualang_treant'],
  ['hawker', 'kopitiam_roach_queen'], ['fisher', 'toman_tyrant'], ['tailor', 'strangler_fig_mother'],
  ['delivery_rider', 'ubin_quarry_python'], ['tuition_teacher', 'durian_behemoth'], ['civil_servant', 'slag_titan'],
  ['policeman', 'sergeant_ketam'], ['ns_regular', 'ubin_quarry_python'], ['unemployed', 'jago_rooster_king'],
  ['firefighter', 'toman_tyrant'], ['staff_nurse', 'biawak_besar'], ['estate_technician', 'slag_titan'],
  ['bus_captain', 'sergeant_ketam'], ['barber', 'jago_rooster_king'], ['florist', 'strangler_fig_mother'], ['wildlife_rescuer', 'macaque_alpha'],
  ['social_influencer', 'kranji_bullfrog_emperor'], ['financial_advisor', 'bakau_mud_lobster'],
  ['property_agent', 'slag_titan'], ['middle_manager', 'hantu_tinggi'],
  ['startup_founder', 'bellroot_warden'], ['personal_trainer', 'kopitiam_roach_queen'],
  ...NEIGHBOURHOOD_PROFESSIONS.map(({ id, bosses }) => [id, bosses.at(-1)]),
  ['grab_driver', 'datin_berang'],
].map(([classId, boss]) => ({ boss, classId, id: `sig_${boss}_${classId}` }));

const EXTRA_SIGS = [...ASCENDED, ...LATE_SIGS, ...EXPANDED_SIGS];

/** The permanent item origins used for weapon names, art and combat effects. */
export function authoredSigDropsFor(bossId) {
  if (!Object.hasOwn(SIGNATURE_CLASS, bossId)) return [];
  return [{ id: sigIdFor(bossId), classId: SIGNATURE_CLASS[bossId] },
    ...EXTRA_SIGS.filter((a) => a.boss === bossId).map(({ id, classId }) => ({ id, classId }))];
}

// Keep the existing sources stable. New hunts can share designs from nearby
// tiers without borrowing a slot from another boss or moving a saved weapon.
const newHunts = new Set(WILDLIFE_BOSSES.filter(b => b.expansion).map(b => b.id));
for (const b of [...MONSOON_BOSSES, ...PARADE_BOSSES, ...SUMMIT_BOSSES]) newHunts.add(b.id);
const originalBosses = SIG_BOSSES.filter(([id]) => !newHunts.has(id));
const planned = signatureDistribution(originalBosses, SIG_CLASSES, authoredSigDropsFor);
for (const id of newHunts) planned.set(id, authoredSigDropsFor(id));
let DROP_SOURCES = planned;

// Once the final encounter levels are known, publish one set of sources
// for kills, trophy exchange, collections and both directions of the Codex.
export function fitSignatureDrops(ids, definitions, minimumDropLevel) {
  const bosses = [...ids].filter(id => !newHunts.has(id)).sort((a, b) => definitions[a].level - definitions[b].level);
  const band = boss => bandOf(definitions[boss].tierLevel);
  const fits = (boss, entry) => minimumDropLevel(entry.id, true) <= definitions[boss].level;
  const all = new Map(), counts = new Map(), byClass = new Map(), routes = new Map();
  function add(boss, entry) {
    routes.get(boss).push(entry);
    counts.set(entry.id, (counts.get(entry.id) || 0) + 1);
    byClass.set(entry.classId, (byClass.get(entry.classId) || 0) + 1);
  }
  function accepts(boss, entry) {
    return fits(boss, entry) && !routes.get(boss).some(s => s.classId === entry.classId);
  }
  for (const boss of bosses) {
    routes.set(boss, []);
    for (const entry of planned.get(boss) || []) {
      all.set(entry.id, entry);
      if (accepts(boss, entry)) add(boss, entry);
    }
  }
  // Move only the designs that lost every source. Fill the nearest open
  // slots first so a single early boss doesn't roll all displaced weapons.
  for (const entry of all.values()) {
    if (counts.has(entry.id)) continue;
    const choices = bosses.filter(boss => accepts(boss, entry));
    const boss = choices.find(id => routes.get(id).length < 5)
      || choices.find(id => routes.get(id).length < 6) || choices[0];
    if (boss) add(boss, entry);
  }
  // Rescue a missing secondary source even if the design itself still
  // exists elsewhere. The first eligible site is closest to the unlock.
  for (const [classId, count] of byClass) {
    if (count >= TARGET_SOURCES) continue;
    const options = [...all.values()].filter(entry => entry.classId === classId)
      .sort((a, b) => minimumDropLevel(b.id, true) - minimumDropLevel(a.id, true));
    for (const boss of bosses) {
      if (routes.get(boss).length >= 6) continue;
      const entry = options.find(entry => accepts(boss, entry));
      if (entry) add(boss, entry);
      if (byClass.get(classId) >= TARGET_SOURCES) break;
    }
  }
  // Six starters share just ten safe designs. Spread their minimum four
  // offers evenly. Protect each primary, every unique and every tier.
  for (const boss of bosses) {
    if (routes.get(boss).length >= 4) continue;
    const options = [...all.values()].filter(entry => fits(boss, entry))
      .sort((a, b) => byClass.get(a.classId) - byClass.get(b.classId)
        || counts.get(a.id) - counts.get(b.id));
    for (const entry of options) {
      if (accepts(boss, entry)) add(boss, entry);
      if (routes.get(boss).length >= 4) break;
    }
  }
  // Retire redundant secondary locations when a starter now shares that
  // class. A sole source for a saved design can never be removed.
  for (const boss of bosses) {
    const list = routes.get(boss);
    for (let i = list.length - 1; i >= 0 && list.length > 4; i--) {
      const { id, classId } = list[i];
      if (byClass.get(classId) <= TARGET_SOURCES || counts.get(id) <= 1 || id === sigIdFor(boss)) continue;
      if (!bosses.some(b => b !== boss && band(b) === band(boss) && routes.get(b).some(s => s.classId === classId))) continue;
      list.splice(i, 1);
      counts.set(id, counts.get(id) - 1);
      byClass.set(classId, byClass.get(classId) - 1);
    }
  }
  for (const boss of ids) {
    if (!newHunts.has(boss)) continue;
    const level = definitions[boss].tierLevel;
    const limit = band(boss) === 3 ? 5 : 4;
    const drops = planned.get(boss).filter(entry => fits(boss, entry));
    routes.set(boss, drops);
    const peers = originalBosses.filter(([, tier]) => bandOf(tier) === band(boss))
      .sort((a, b) => Math.abs(level - a[1]) - Math.abs(level - b[1]));
    // Rotate through eligible signature designs without displacing
    // their existing sources or giving all 30 hunts the same loadout.
    if (definitions[boss].summit && peers.length) {
      const first = SUMMIT_BOSSES.findIndex(entry => entry.id === boss) * 3 % peers.length;
      peers.push(...peers.splice(0, first));
    }
    for (const [id] of peers) {
      const entry = { id: sigIdFor(id), classId: SIGNATURE_CLASS[id] };
      if (accepts(boss, entry)) drops.push(entry);
      if (drops.length >= limit) break;
    }
  }
  DROP_SOURCES = routes;
}

/** Live loot routes in primary-first order. An existing weapon can have multiple sources. */
export function sigDropsFor(bossId) {
  return DROP_SOURCES.get(bossId)?.map(({ id, classId }) => ({ id, classId })) || [];
}

// A noun for each weapon type: "Nian's Fang", "Kelong King's Longbow".
const NOUNS = {
  dagger: ['Fang', 'Sting'], sword: ['Edge', 'Blade'], scimitar: ['Crescent', 'Cutlass'], mace: ['Crusher', 'Sceptre'],
  longsword: ['Longblade', 'Oathblade'], battleaxe: ['Cleaver', 'Reaver'], warhammer: ['Hammer', 'Maul'], '2h_sword': ['Greatsword', 'Greatblade'],
  spear: ['Lance', 'Pike'], claws: ['Claws', 'Talons'], katana: ['Katana', 'Moonblade'], halberd: ['Halberd', 'Glaive'],
  cane: ['Cane', 'Gilded Cane'], shortbow: ['Shortbow', 'Stingbow'], longbow: ['Longbow', 'Warbow'], pistol: ['Pistol', 'Flintlock'],
  rifle: ['Longgun', 'Rifle'], shuriken: ['Stars', 'Shuriken'], staff: ['Staff', 'Stave'], wand: ['Wand', 'Rod'], whip: ['Lash', 'Whip'],
  knuckles: ['Knuckles', 'Fists'], orb: ['Orb', 'Sunstone'], censer: ['Censer', 'Ember Chain'],
  wok: ['Wok', 'Stall Wok'], casting_rod: ['Combat Reel', 'Combat Rod'], thread_spool: ['Spool', 'Seam Thread'],
  delivery_bag: ['Satchel', 'Delivery Bag'], workbook: ['Workbook', 'Lesson Book'], clipboard: ['Briefcase', 'Dispatch Briefcase'],
  patrol_baton: ['Patrol Baton', 'Watch Baton'], service_carbine: ['Service Carbine', 'Field Carbine'],
  folding_umbrella: ['Folding Umbrella', 'Rain Guard Umbrella'],
  rescue_hose: ['Rescue Hose', 'Response Hose'], first_aid_kit: ['First-aid Kit', 'Rescue Kit'],
  service_spanner: ['Service Spanner', 'Maintenance Spanner'],
  steering_wheel: ['Steering Wheel', 'Driver’s Wheel'], barber_shears: ['Barber Shears', 'Finishing Shears'],
  phv_key: ['Car Key Fob', 'Ignition Key'],
  flower_basket: ['Flower Basket', 'Bouquet Basket'], rescue_net: ['Rescue Net', 'Field Net'],
  selfie_stick: ['Gold-plated Selfie Stick', 'Ring-lit Selfie Stick'], calculator: ['Premium Calculator', 'Executive Calculator'],
  open_house_sign: ['Open House Sign', 'Showflat Signboard'], laser_pointer: ['Laser Pointer', 'Presentation Pointer'],
  laptop: ['Unicorn Laptop', 'Stealth Laptop'], kettlebell: ['Kettlebell', 'Competition Kettlebell'],
  ...Object.fromEntries(NEIGHBOURHOOD_PROFESSIONS.map(({ weapon, aworthy }) => [weapon, [aworthy]])),
};
// A shared design keeps the same stats wherever it drops. Early signatures
// stay useful for the next few boss hunts without advancing the loot tier.
export const SIGNATURE_MULT = 1.3;
const EARLY_SIGNATURES = [
  { through: 40, multiplier: 1.50, bossDmg: 5 },
  { through: 80, multiplier: 1.40, bossDmg: 3 },
];
// The top signature weapons (from a boss of ASCENDED_LEVEL or more: the eternal
// tier) are the best weapons a class can hold, so they must beat any eternal
// weapon, however lucky its drop. A Mythic copy multiplies its stats by 1.6, and
// signature weapons roll quality and take mastery, refine and enchant lines like
// any other gear, so x1.3 lost to a Mythic eternal weapon. x1.6 x 1.1 (x1.76)
// keeps a plain top signature weapon about a tenth ahead of a Mythic eternal one
// at the same mastery, refine and lines, and three quarters ahead at equal quality.
// MYTHIC_MULT is 1 + QUALITY.mythic.gain (loot.js imports items.js, so this file
// can't import it; tests/ascended.test.mjs keeps the two in step).
export const MYTHIC_MULT = 1.6;
export const TOP_SIGNATURE_MULT = Math.round(MYTHIC_MULT * 1.1 * 100) / 100;
/** Is a signature weapon from this boss one of the top ones (TOP_SIGNATURE_MULT)? */
export const isTopSigBoss = (bossId) => (SIG_BOSSES.find((b) => b[0] === bossId)?.[1] || 0) >= ASCENDED_LEVEL;
const SCALED = ['attack', 'strength', 'ranged', 'magic', 'magicStr', 'dance'];
// Two offensive extras per weapon, picked from the boss's id. Values start at
// about the boss uniques' (tiger_kris and friends) and grow to double for the
// strongest bosses.
const EXTRA_BASE = { crit: 3, critDmg: 10, pierce: 4, lifesteal: 2, haste: 2, bossDmg: 6, atkPct: 6, magPct: 6 };
const LVL_LO = 35, LVL_HI = 450;

/**
 * Build every boss's signature weapon from the plain weapon of its class's type
 * at the boss's tier. `RAW` is items.js's table (not yet classified or frozen),
 * `classify(id, equip)` its weapon-type classifier, `skip` ids that can't be a base
 * (the boss uniques). Returns the new items, their weapon types (for UNIQUE_TYPE)
 * and their extra offensive lines (for OFFENCE_EXTRA).
 */
export function signatureWeapons(RAW, classify, skip = new Set()) {
  const items = {}, types = {}, extras = {};
  const req = (eq) => Math.max(1, ...Object.values(eq.req || {}));
  const power = (b) => SCALED.reduce((s, k) => s + (b[k] || 0), 0);
  const byType = {};
  for (const [id, it] of Object.entries(RAW)) {
    const eq = it.equip;
    if (!eq || eq.slot !== 'weapon' || it.tool || skip.has(id)) continue;
    const t = classify(id, eq);
    if (t) (byType[t] = byType[t] || []).push(id);
  }
  const jobs = [...SIG_BOSSES.map(([bossId, level, short, full]) => [bossId, level, short, full, SIGNATURE_CLASS[bossId], sigIdFor(bossId)]),
    ...EXTRA_SIGS.map(({ boss, classId, id }) => { const [, level, short, full] = SIG_BOSSES.find((b) => b[0] === boss); return [boss, level, short, full, classId, id]; })];
  for (const [bossId, level, short, full, sigClass, id] of jobs) {
    const cls = SIG_CLASSES.find((c) => c[0] === sigClass);
    const [classId, className, type] = cls;
    // The best plain weapon of the type the boss's tier allows (the lowest if none does).
    const list = (byType[type] || []).slice().sort((a, b) => req(RAW[b].equip) - req(RAW[a].equip) || power(RAW[b].equip.bonuses || {}) - power(RAW[a].equip.bonuses || {}));
    const baseId = list.find((x) => req(RAW[x].equip) <= level) || list[list.length - 1];
    if (!baseId) throw new Error(`no ${type} weapon to base ${bossId}'s signature weapon on`);
    const base = RAW[baseId], h = hash(id === sigIdFor(bossId) ? bossId : id);   // a boss's first weapon keeps its old hash
    const bonuses = { ...(base.equip.bonuses || {}) };
    // Some named designs unlock before their metal. Use the higher of
    // the two tiers, just as the encounter's drop gate does.
    const metal = RAW[baseId.split('_', 1)[0] + '_sword'];
    const tier = Math.max(req(base.equip), metal?.equip ? req(metal.equip) : 1);
    const top = isTopSigBoss(bossId);
    const early = !top && EARLY_SIGNATURES.find(band => tier <= band.through);
    const mult = top ? TOP_SIGNATURE_MULT : early?.multiplier ?? SIGNATURE_MULT;
    for (const k of SCALED) if (bonuses[k]) bonuses[k] = Math.round(bonuses[k] * mult);
    const ascended = id !== sigIdFor(bossId) && level >= ASCENDED_LEVEL;   // an extra one from a boss of the eternal tier
    const nouns = NOUNS[type];
    const wielder = /^The /.test(className) ? className : `${/^(?:[AEIOU]|HDB\b)/.test(className) ? 'an' : 'a'} ${className}`;
    const boss = full.replace(/^The /, 'the ');
    items[id] = { ...base, name: `${short}'s ${ascended ? 'Ascended ' : ''}${nouns[h % nouns.length]}`, value: Math.round((base.value || 100) * 3),
      examine: `${ascended ? 'An ascended' : 'A'} signature weapon inspired by ${boss}. Only ${wielder} can wield it.`
        + (early ? ` Includes +${early.bossDmg}% damage against bosses and champions.` : ''),
      signature: { boss: bossId, classId, base: baseId, hue: h % 360, ...(ascended ? { ascended: true } : {}) },   // hue: its icon's tint
      equip: { ...base.equip, req: { ...(base.equip.req || {}) }, bonuses } };
    types[id] = type;
    // Two different extras, picked by the hash; magic weapons take Magic bonus %, the rest Physical damage bonus %.
    const pool = ['crit', 'critDmg', 'pierce', 'lifesteal', 'haste', 'bossDmg', base.equip.combatType === 'magic' ? 'magPct' : 'atkPct'];
    const a = h % pool.length, b = (a + 1 + ((h >>> 8) % (pool.length - 1))) % pool.length;
    const f = 1 + Math.min(1, Math.max(0, (level - LVL_LO) / (LVL_HI - LVL_LO)));
    extras[id] = { [pool[a]]: Math.round(EXTRA_BASE[pool[a]] * f), [pool[b]]: Math.round(EXTRA_BASE[pool[b]] * f) };
    if (early) extras[id].bossDmg = (extras[id].bossDmg || 0) + early.bossDmg;
  }
  return { items, types, extras };
}
