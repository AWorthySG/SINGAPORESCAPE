import { BOSS_REWARDS } from './bossRewards.js';
import { balanceBossEquipment } from './bossEquipment.js';
import { equipmentTable, gearAtLevel, minimumDropLevel, supplyAtLevel, withWorkshopDrops } from './dropEquipment.js';
import { combatDropChance, lootTier } from './combatDrops.js';
import { AWORTHY_CREST, AWORTHY_CREST_REWARDS, HIGH_TIERS } from './aworthyEquipment.js';
import { MONSTER_SEED_CROPS } from './trades.js';
import { resourceLevel, resourceTier } from './resourcelevels.js';
import { accessoriesFor, ITEMS, PRAYER_GEAR } from './items.js';
import { BOSS_ABILITIES } from './bossAbilities.js';
import { BOSS_MECHANICS } from './bossMechanics.js';
import { PROFESSIONS } from './professions.js';
import { boneForTier, bossBoneQty } from './bones.js';
import { REGION_GIVER_DEFS } from './regionQuests.js';
import { TOWN_RESIDENTS } from './townResidents.js';
import { OVERSEAS_RESIDENTS } from './overseasResidents.js';
import { BESTIARY_SPECIES, BESTIARY_BOSSES, BESTIARY_FORMS } from './bestiary.js';
import { bossTypeFor } from './bossTypes.js';
import { WILDLIFE, WILDLIFE_BOSSES } from './wildlife.js';
import { MONSOON_BOSSES, MONSOON_MONSTERS } from './monsoonHunts.js';
import { FIRST_SUMMIT_CEILING, SUMMIT_BOSSES, SUMMIT_MONSTERS } from './summitHunts.js';
import { SUMMIT_REWARDS, OUTPOST_REWARDS } from './summitGear.js';
import { OVERSEAS_CREATURES } from './overseasCreatures.js';
import { MONSOON_MOVES } from './monsoonCombat.js';
import { PARADE_MONSTERS, PARADE_BOSSES } from './paradeHunts.js';
import { PARADE_BY_NPC, PARADE_OUTFITS } from './parade.js';
import { paradeMove } from './paradeCombat.js';
import { MONSOON_COLLECTIONS } from './monsoonTrades.js';
import { fieldMonster, fieldBoss, fitBossRewards, encounterClassEquipment, encounterSignatureDrops } from './fieldEncounters.js';
// NPC registry. Monsters are generated from archetype "bases" × rank tiers into a
import { AOrAn } from '../core/utils.js';
// 169-strong bestiary (scaled stats + level-tiered drops), plus 15 hand-authored
// bosses and the townsfolk. Sprites are drawn from def.sprite + def.color.

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

// Toughness: how much longer monsters and bosses take to bring down than the
// base formulas, through extra health and a sturdier defence (fewer of your
// hits land). Champions, ranks and special spawns all scale from these.
export const MONSTER_TOUGHNESS = { hp: 22.4, defence: 1.25 };  // the shared base for regular monsters and champions
export const BOSS_TOUGHNESS = { hp: 5940, defence: 1.2 };      // 10% more life than the previous boss curve
// The first town monsters (level 5 and under: chickens, rats, goblins) stay
// quick to beat so new players can find their feet; toughness then ramps in to
// its full amount by level 15.
const toughAt = (level, full) => 1 + (full - 1) * Math.min(1, Math.max(0, (level - 5) / 10));

function statsFor(level) {
  return {
    maxHp: Math.max(3, Math.round((level * 1.7 + 2) * toughAt(level, MONSTER_TOUGHNESS.hp))),
    attack: Math.max(1, Math.round(level * 0.85)),
    strength: Math.max(1, Math.round(level * 0.85)),
    defence: Math.max(1, Math.round(level * 0.6 * toughAt(level, MONSTER_TOUGHNESS.defence))), // still lowish, so hits land fairly reliably
    maxHit: Math.max(1, Math.ceil(level / 11)),
    attackSpeed: level > 60 ? 5 : 4,
  };
}

// Supply tiers for ore and ammunition keep their original area progression.
const METAL_TIERS = [[10, 'bronze'], [22, 'iron'], [40, 'steel'], [58, 'mithril'], [75, 'adamant'], [95, 'rune'], [125, 'dragon'],
  [150, 'obsidian'], [185, 'orichalcum'], [225, 'jade'], [270, 'starmetal'], [310, 'celestial'], [Infinity, 'eternal']];
const PROFESSION_GEAR = [...PROFESSIONS.map(({ weapon }) => weapon), 'tackle_box'];
// The profession weapons (and the tackle box) share one fixed slice of a
// monster's table: what the first sixteen professions and the tackle box had
// (1.5 each). A new profession splits that slice rather than adding more gear
// to every monster's loot, which tipped dismantling past its share of refine
// scrolls (tests/salvage.test.mjs).
const PROFESSION_GEAR_WEIGHT = 1.5 * 17;
function metalFor(level) { return METAL_TIERS.find(([max]) => level < max)[1]; }
// Arrows of a metal tier (the endgame metals share the nearest arrow).
const ARROW_FOR = { obsidian: 'dragon_arrow', orichalcum: 'dragon_arrow', dragon: 'dragon_arrow', jade: 'jade_arrow', starmetal: 'starmetal_arrow', celestial: 'starmetal_arrow', eternal: 'eternal_arrow' };

// The best seed a monster of this level might carry.
function seedFor(level) {
  let best = MONSTER_SEED_CROPS[0];
  for (const c of MONSTER_SEED_CROPS) if (resourceTier(c[2]) <= level * 0.9) best = c;
  return `${best[0]}_seed`;
}

// Lost rigs and pockets of bait follow the same species through its ranks.
// One ordinary loot row per family keeps the Codex and field encounters in sync.
const TACKLE_DROPS = {
  swamp_slime: { id: 'soft_grub_lure', weight: 4 },
  smooth_otter: { id: 'diving_minnow_lure', weight: 4 },
  toman_snakehead: { id: 'surface_popper_lure', weight: 4 },
  kelong_crab: { id: 'metal_micro_jig', weight: 4 },
  reef_shark: { id: 'sinking_stickbait', weight: 4 },
  cursed_pirate: { id: 'egi_jig', weight: 4 },
  hantu_laut: { id: 'egi_jig', weight: 4 },
  kingfisher: { id: 'feather_lure', min: 4, max: 8, weight: 12 },
  fiddler_crab: { id: 'fishing_bait', min: 5, max: 10, weight: 12 },
  mud_crab: { id: 'fishing_bait', min: 5, max: 10, weight: 12 },
  mangrove_fiddler_shrimp: { id: 'prawn_bait', min: 3, max: 6, weight: 12 },
  bronze_pistol_shrimp: { id: 'prawn_bait', min: 3, max: 6, weight: 12 },
  longfin_reef_squid: { id: 'squid_bait', min: 3, max: 6, weight: 12 },
  saltglass_tern: { id: 'tamban_bait', min: 3, max: 6, weight: 12 },
  white_bellied_sea_eagle: { id: 'tamban_bait', min: 3, max: 6, weight: 12 },
};

export const COIN_DROP_MULT = 3;
function dropsFor(level, family) {
  const tier = metalFor(level);
  const ore = { bronze: 'copper_ore', iron: 'iron_ore', steel: 'coal', mithril: 'mithril_ore', adamant: 'adamantite_ore' }[tier] || 'runite_ore';
  const empty = { nothing: true, weight: Math.max(6, Math.round(30 - level / 3)) };
  const t = [
    empty,
    // Coin piles are three times what they were (COIN_DROP_MULT).
    { id: 'coins', min: Math.max(2, Math.round(level * 0.7)) * COIN_DROP_MULT, max: Math.max(8, level * 9) * COIN_DROP_MULT, weight: 48 },
    { id: ore, min: 1, max: 3, weight: 12 },
    // Arrows of the area's tier, so archers can keep hunting: about one kill in
    // nine, in bundles of 20-60 (they were one kill in 33, 8-25 at a time).
    { id: ARROW_FOR[tier] || `${tier}_arrow`, min: 20, max: 60, weight: 40 },
  ];
  // Farming: seeds that suit the area.
  t.push({ id: seedFor(level), min: 1, max: 3, weight: 4 }, { id: seedFor(level / 2), min: 1, max: 4, weight: 4 });
  t.push(...runesFor(level));
  // Reassign only empty rolls, retaining the odds of all other rewards.
  const tackle = TACKLE_DROPS[family];
  if (tackle) {
    const weight = Math.min(tackle.weight, empty.weight - 1);
    empty.weight -= weight;
    t.push({ ...tackle, weight });
  }
  return t;
}

// The first piece of each ladder selects the kind of gear. equipmentTable
// resolves its actual design against the creature's final combat level.
const HIDE = ['coif', 'leather_chaps', 'hide_vest', 'dragonhide_vambraces'];
const ROBES = ['wizard_hat', 'wizard_robe_top', 'wizard_robe_bottom'];
const DANCE = ['silk_headdress', 'silk_dancer_top', 'silk_dancer_skirt', 'silk_slippers', 'silk_bangles', 'silk_sash'];
const outfit = (ids, weight) => ids.map((id) => ({ id, weight }));
const MAIN_WEAPONS = ['scimitar', 'sword', 'mace', 'longsword', 'dagger', 'spear', 'claws', 'katana'];
// Give the remaining workshop weapon types and the non-plate gloves and boots
// direct monster sources, without increasing the total weight of those slots.
const LATE_WEAPONS = [...MAIN_WEAPONS, 'warhammer', 'knuckles', 'monk_gloves', 'cane', 'pistol', 'rifle', 'shuriken', 'censer'];
const LATE_LIMBS = ['boots', 'gauntlets', 'scout_boots', 'scout_gloves', 'hide_boots', 'mage_boots', 'mage_gloves'];
function monsterTable({ level: encounterLevel, tierLevel, dropTable }) {
  const level = lootTier(encounterLevel);
  const t = [...dropTable, { id: 'shortbow', weight: 22 }, ...outfit(HIDE, 3),
    { id: 'staff', weight: 14 }, ...outfit(ROBES, 3),
    { id: 'longbow', weight: 5 }, { id: 'apprentice_wand', weight: 4 }, { id: 'novice_tome', weight: 2 },
    { id: 'leather_whip', weight: 10 }, ...outfit(DANCE, 2)];
  const acc = accessoriesFor(level);
  for (const id of acc) t.push({ id, weight: 12 / acc.length });
  const prayer = PRAYER_GEAR.filter(([, , , lvl]) => lvl <= level && lvl >= level - 40);
  for (const [id] of prayer) t.push({ id, weight: 1.5 / prayer.length });
  const tier = gearAtLevel('bronze_sword', level).split('_')[0];
  const late = level >= HIGH_TIERS[0].level;
  const weapons = late ? LATE_WEAPONS : MAIN_WEAPONS;
  // Keep the same total weight (44) so supplies and other drops retain
  // their odds. Redistribute the retired weapon rolls among class weapons.
  for (const w of weapons) t.push({ id: `${tier}_${w}`, weight: 39.5 / weapons.length });
  for (const w of ['orb', 'fan', 'quiver']) t.push({ id: `${tier}_${w}`, weight: 1.5 });
  for (const w of PROFESSION_GEAR) t.push({ id: `${tier}_${w}`, weight: PROFESSION_GEAR_WEIGHT / PROFESSION_GEAR.length });
  t.push({ id: `${tier}_dagger`, weight: 6 });       // daggers come in pairs for dual wielding: extra weight
  for (const a of ['med_helm', 'chainbody', 'platelegs', 'plateskirt', 'kiteshield', 'buckler']) t.push({ id: `${tier}_${a}`, weight: 3 });
  const limbs = late ? LATE_LIMBS : ['boots', 'gauntlets'];
  for (const a of limbs) t.push({ id: `${tier}_${a}`, weight: 6 / limbs.length });
  if (level >= 30) t.push({ id: `${tier}_full_helm`, weight: 3 }, { id: `${tier}_platebody`, weight: 2 }, { id: `${tier}_battleaxe`, weight: 3 });
  // Scout leather for the agile melee classes (Rogue, Corsair, Brawler, Samurai).
  for (const a of ['scout_hood', 'scout_jerkin', 'scout_breeches']) t.push({ id: `${tier}_${a}`, weight: 3 });
  if (level >= 50) t.push({ id: `${tier}_2h_sword`, weight: 2 }, { id: `${tier}_halberd`, weight: 2 });
  // Keep the extra scimitar weight within the eligible tier.
  t.push({ id: 'iron_scimitar', weight: tierLevel >= 75 ? 1 : 2 });
  return withWorkshopDrops(equipmentTable(t, level), level);
}
export const RUNE_DROP_MULT = 3;
function runesFor(level) {
  const q = (base) => ({ min: Math.round(base * (1 + level / 30)), max: Math.round(base * 3 * (1 + level / 30)) });
  const out = [{ id: 'mind_rune', ...q(8), weight: 4 }, { id: ['air_rune', 'water_rune', 'earth_rune', 'fire_rune'][level % 4], ...q(10), weight: 6 }];
  if (level >= 15) out.push({ id: 'chaos_rune', ...q(4), weight: 4 }, { id: 'nature_rune', ...q(2), weight: 3 });
  if (level >= 35) out.push({ id: 'death_rune', ...q(3), weight: 3 });
  if (level >= 55) out.push({ id: 'blood_rune', ...q(2), weight: 3 });
  // Runes drop three times as often as they used to, so a caster's kills keep
  // their rune pouch topped up (like arrows do for archers).
  for (const r of out) r.weight *= RUNE_DROP_MULT;
  return out;
}

// Keep authored additions apart from the common supply rolls, so a pack
// in another district can draw the same specialties at its local tier.
const suppliesLength = new Map(), specialties = new Map();
function makeMob(id, name, sprite, color, level, zone, aggro, family) {
  const dropTable = dropsFor(level, family);
  suppliesLength.set(id, dropTable.length);
  return { name, level, attackable: true, sprite, color, zone, family, ...statsFor(level),
    aggressive: aggro, aggroRange: aggro ? 4 : 0, respawn: Math.min(18, Math.max(10, Math.round(10 + level / 40))), wander: 4,   // 6-11s, so high-level areas refill as fast as low ones
    examine: `${AOrAn(name.toLowerCase())} (level ${level}).`,
    alwaysDrop: [{ id: boneForTier(level) }], dropTable };   // better bones from stronger bands (see bones.js)
}

// Archetype bases (Singapore-flavoured). [name, sprite, color, baseLevel, zone, aggressive]
const BASES = [
  ['Chicken', 'fowl', '#f3f0e6', 1, 'Bukit Timah', false],
  ['Rat', 'rodent', '#8f8f93', 3, 'Bukit Timah', false],
  ['Goblin', 'greenman', '#4f9a3f', 5, 'Bukit Timah', true],
  ['Macaque', 'primate', '#7a5a3a', 8, 'MacRitchie Reservoir', true],
  ['Monitor lizard', 'reptile', '#6b8a42', 14, 'MacRitchie Reservoir', true],
  ['Wild boar', 'beast', '#7a5a3a', 18, 'Bukit Timah', true],
  ['King cobra', 'serpent', '#3c8a3f', 16, 'Bukit Timah', true],
  ['Giant crab', 'crab', '#d8566f', 22, 'Sentosa Beach', false],
  ['Mud crab', 'crab', '#7a6a4a', 12, 'Sentosa Beach', false],
  ['Sand scorpion', 'scorpion', '#caa05a', 20, 'Sentosa Beach', true],
  ['Jungle spider', 'spider', '#5a4a6a', 24, 'Bukit Timah', true],
  ['Swamp slime', 'slime', '#5fa05a', 10, 'MacRitchie Reservoir', false],
  ['Mosquito', 'insect', '#6a7a4a', 6, 'MacRitchie Reservoir', true],
  ['Fruit bat', 'bat', '#5a4a3a', 9, 'Bukit Timah', true],
  ['Pangolin', 'beast', '#8a7a4a', 15, 'Bukit Timah', false],
  ['Sea snake', 'serpent', '#3a7a8a', 26, 'Sentosa Beach', true],
  ['Reef shark', 'seacreature', '#7fb6dd', 34, 'Sentosa Beach', true],
  ['Bandit', 'humanoid', '#7a5a3a', 28, 'The Wilderness', true],
  ['Outlaw', 'humanoid', '#3a3a44', 30, 'The Wilderness', true],
  ['Wraith', 'ghost', '#9fb0d8', 40, 'The Wilderness', true],
  ['Skeleton', 'undead', '#e8e2d0', 36, 'The Wilderness', true],
  ['Stone golem', 'golem', '#9a948a', 45, 'The Wilderness', true],
  ['Imp', 'demon', '#c0432a', 12, 'The Wilderness', true],
  ['Forest drake', 'drake', '#3f8a5a', 50, 'Bukit Timah', true],
  ['Will-o-wisp', 'wisp', '#9ad0ff', 7, 'MacRitchie Reservoir', true],
  ['Carnivorous plant', 'plant', '#3c8a3f', 22, 'Bukit Timah', true],
  ['Komodo dragon', 'reptile', '#8a7a4a', 38, 'Sentosa Beach', true],
  ['Tarantula', 'spider', '#6a4a3a', 30, 'Bukit Timah', true],
  ['Stray dog', 'hound', '#8a6a4a', 7, 'Bukit Timah', true],
  ['Civet', 'beast', '#6a5a3a', 11, 'Bukit Timah', false],
  ['Hornbill', 'fowl', '#2a2a2a', 13, 'Bukit Timah', true],
  ['Box jellyfish', 'jellyfish', '#c8a0e0', 17, 'Sentosa Beach', true],
  ['Praying mantis', 'mantis', '#6aa03a', 19, 'Bukit Timah', true],
  ['Sea turtle', 'turtle', '#3a7a5a', 16, 'Sentosa Beach', false],
  ['Vampire bat', 'bat', '#5a2a3a', 21, 'Bukit Timah', true],
  ['Wild dog', 'hound', '#7a5a3a', 25, 'MacRitchie Reservoir', true],
  ['Smooth otter', 'beast', '#6a5038', 10, 'MacRitchie Reservoir', false],
  ['Pink dolphin', 'seacreature', '#e6a6c0', 29, 'Sentosa Beach', false],
  ['Kingfisher', 'fowl', '#1f8aa0', 9, 'MacRitchie Reservoir', true],
  ['Flying fox', 'bat', '#3a2620', 23, 'Bukit Timah', true],
  ['Reticulated python', 'serpent', '#6a5a3a', 42, 'MacRitchie Reservoir', true],
  ['Saltwater crocodile', 'reptile', '#46583a', 48, 'MacRitchie Reservoir', true],
  ['Pontianak', 'ghost', '#d8c0c8', 38, 'The Wilderness', true],
  ['Toyol', 'greenman', '#8a9a5a', 14, 'The Wilderness', true],
  ['Horseshoe crab', 'crab', '#6a5a4a', 18, 'Sentosa Beach', false],
  ['Sambar deer', 'beast', '#8a6a4a', 20, 'MacRitchie Reservoir', false],
  ['Jungle wraith', 'ghost', '#9fb0d8', 64, 'Pulau Hantu', true],
  ['Hantu raya', 'ghost', '#b8a0c0', 66, 'Pulau Hantu', true],
  ['Pocong', 'undead', '#e8e2d0', 70, 'Pulau Hantu', true],
  ['Cursed pirate', 'undead', '#7a6a4a', 72, 'Pulau Hantu', true],
  ['Penanggal', 'ghost', '#c06a7a', 78, 'Pulau Hantu', true],
];

const RANKS = [
  { p: '', m: 1, agg: false },
  { p: 'Young', m: 0.55, agg: false },
  { p: 'Wild', m: 1.35, agg: true },
  { p: 'Feral', m: 1.8, agg: true },
  { p: 'Elder', m: 2.3, agg: true },
  { p: 'Dire', m: 3.0, agg: true },
  { p: 'Ancient', m: 3.8, agg: true },
];

const TARGET_MONSTERS = 300;
const MONSTER_IDS = [];
const _mobs = {};
{
  const seen = new Set();
  let count = 0;
  outer:
  for (const rank of RANKS) {
    for (const b of BASES) {
      if (count >= TARGET_MONSTERS) break outer;
      const [bn, sprite, color, blvl, bzone, baggro] = b;
      const name = (rank.p ? rank.p + ' ' : '') + bn;
      let id = slug(name);
      while (seen.has(id)) id += '_x';
      seen.add(id);
      const level = Math.max(1, Math.min(124, Math.round(blvl * rank.m)));
      // High-level generic mobs drift into the Wilderness, but island-native
      // families always stay on their island.
      const zone = bzone === 'Pulau Hantu' ? 'Pulau Hantu' : (level >= 45 ? 'The Wilderness' : bzone);
      // A mix of temperaments: Young and plain-rank monsters keep to themselves;
      // from Wild up, only naturally aggressive species attack on sight.
      _mobs[id] = makeMob(id, name, sprite, color, level, zone, baggro && rank.agg, slug(bn));
      count++;
    }
  }
}
// Endgame monsters: Mythic, Primordial and Eternal forms of the fiercest
// species (levels ~165-320) for the Southern Islands and the Shadow Rift.
const ENDGAME_RANKS = [
  { p: 'Mythic', lo: 165, hi: 215, zone: 'Southern Islands', scale: 1.15 },
  { p: 'Primordial', lo: 215, hi: 265, zone: 'The Shadow Rift', scale: 1.25 },
  { p: 'Eternal', lo: 265, hi: 320, zone: 'The Shadow Rift', scale: 1.35 },
];
const ENDGAME_BASES = ['Imp', 'Sea snake', 'Box jellyfish', 'Jungle spider', 'Wild boar', 'Tarantula', 'Reef shark', 'Wraith', 'Komodo dragon',
  'Stone golem', 'Reticulated python', 'Saltwater crocodile', 'Forest drake', 'Hantu raya', 'Cursed pirate', 'Penanggal'];
for (const rank of ENDGAME_RANKS) {
  ENDGAME_BASES.forEach((bn, i) => {
    const b = BASES.find((x) => x[0] === bn);
    if (!b) return;
    const [, sprite, color] = b;
    const level = Math.round(rank.lo + (rank.hi - rank.lo) * i / (ENDGAME_BASES.length - 1));
    const id = slug(`${rank.p} ${bn}`);
    _mobs[id] = { ...makeMob(id, `${rank.p} ${bn}`, sprite, color, level, rank.zone, true, slug(bn)), scale: rank.scale };
  });
}
// The far regions (east and south of the open world): their own species, each in
// three forms spread across its region's level band.
const FAR_BASES = [
  // [name, sprite, color, zone, aggressive]
  ['Water monitor', 'reptile', '#5a6a3a', 'Punggol Waterway', true],
  ['Grey heron', 'fowl', '#b8c0c8', 'Punggol Waterway', false],
  ['Mudskipper', 'seacreature', '#7a8a5a', 'Punggol Waterway', false],
  ['River otter', 'beast', '#6a5038', 'Punggol Waterway', true],
  ['Water buffalo', 'beast', '#4a4a4a', 'Kranji Farmlands', false],
  ['House crow', 'fowl', '#2a2a30', 'Kranji Farmlands', true],
  ['Field rat', 'rodent', '#8a7050', 'Kranji Farmlands', true],
  ['Scarecrow', 'humanoid', '#caa05a', 'Kranji Farmlands', true],
  ['Banded leaf monkey', 'primate', '#3a3a3a', 'Mandai Rainforest', true],
  ['Sun bear', 'beast', '#2a2420', 'Mandai Rainforest', true],
  ['Clouded leopard', 'beast', '#a08a5a', 'Mandai Rainforest', true],
  ['Bunian', 'ghost', '#a8e0c0', 'Mandai Rainforest', true],
  ['Dock rat', 'rodent', '#6a6a70', 'Tuas Docklands', true],
  ['Rust golem', 'golem', '#a0582a', 'Tuas Docklands', true],
  ['Smuggler', 'humanoid', '#3a4a5a', 'Tuas Docklands', true],
  ['Drowned sailor', 'undead', '#7aa0a0', 'Tuas Docklands', true],
  ['Temasek guardian', 'golem', '#caa86a', 'Temasek Ruins', true],
  ['Ancient naga', 'serpent', '#2f8a6a', 'Temasek Ruins', true],
  ['Ruin wraith', 'ghost', '#c8b8a0', 'Temasek Ruins', true],
  ['Bronze warrior', 'undead', '#c07b3a', 'Temasek Ruins', true],
  ['Storm drake', 'drake', '#5a7ac0', 'The Celestial Peaks', true],
  ['Celestial qilin', 'beast', '#e8d080', 'The Celestial Peaks', true],
  ['Jinn', 'demon', '#4a3a8a', 'The Celestial Peaks', true],
  ['Garuda fledgling', 'fowl', '#e0b040', 'The Celestial Peaks', true],
];
// Level bands of the far regions (kept in step with world.js).
export const FAR_BANDS = {
  'Punggol Waterway': [40, 110], 'Kranji Farmlands': [15, 80], 'Mandai Rainforest': [150, 240],
  'Tuas Docklands': [220, 300], 'Temasek Ruins': [290, 380], 'The Celestial Peaks': [360, 450],
};
const FAR_FORMS = [{ p: '', at: 0.1, scale: 1 }, { p: 'Elder', at: 0.5, scale: 1.1 }, { p: 'Ancient', at: 0.9, scale: 1.2 }];
FAR_BASES.forEach(([bn, sprite, color, zone, aggro], i) => {
  const [lo, hi] = FAR_BANDS[zone];
  for (const f of FAR_FORMS) {
    const name = (f.p ? f.p + ' ' : '') + bn;
    // Stagger the species a little so each band is evenly covered.
    const level = Math.round(lo + (hi - lo) * Math.min(1, f.at + (i % 4) * 0.03));
    const id = slug(name);
    _mobs[id] = { ...makeMob(id, name, sprite, color, level, zone, aggro || !!f.p, slug(bn)), scale: f.scale };
  }
});
// Celestial and Divine forms of the fiercest species, for the two highest regions.
const HIGH_RANKS = [{ p: 'Celestial', lo: 320, hi: 380, zone: 'Temasek Ruins', scale: 1.4 }, { p: 'Divine', lo: 380, hi: 450, zone: 'The Celestial Peaks', scale: 1.45 }];
for (const rank of HIGH_RANKS) {
  ENDGAME_BASES.forEach((bn, i) => {
    const b = BASES.find((x) => x[0] === bn);
    const level = Math.round(rank.lo + (rank.hi - rank.lo) * i / (ENDGAME_BASES.length - 1));
    const id = slug(`${rank.p} ${bn}`);
    _mobs[id] = { ...makeMob(id, `${rank.p} ${bn}`, b[1], b[2], level, rank.zone, true, slug(bn)), scale: rank.scale };
  });
}
for (const id of Object.keys(_mobs)) MONSTER_IDS.push(id);
// Every rank's name prefix, weakest first: Young to Divine. Each has a small
// badge (assets/icons/rank-<rank>.webp, render/rankart.js), since every rank of
// a species wears the same painting.
export const MONSTER_RANKS = [...RANKS, ...ENDGAME_RANKS, ...HIGH_RANKS].map((r) => r.p).filter(Boolean);
/** A monster's rank as its badge's key ('young' ... 'divine'), or '' for a
 *  plain species, a boss or an authored form. Read from the name prefix against
 *  the family, so a species whose own name starts with a rank word ("Wild
 *  boar", "Ancient naga") isn't mistaken for a ranked form. */
export function rankOf(def) {
  if (!def?.name || !def.family || def.boss) return '';
  const word = def.name.split(' ')[0];
  return MONSTER_RANKS.includes(word) && slug(def.name.slice(word.length + 1)) === def.family ? word.toLowerCase() : '';
}

// Monsters with a rank in their name (every form above the plain species, from
// Wild up to Divine) are worth more loot: their drop table, rare-table chances
// and upgrade stones roll this many times (a half is a 50% chance of one more).
// Young monsters, the weaker form, stay at one roll like the plain species.
export const RANK_LOOT_ROLLS = { Wild: 1.5, Feral: 2, Elder: 2.5, Dire: 3, Ancient: 3.5, Mythic: 4, Primordial: 4.5, Eternal: 5, Celestial: 5.5, Divine: 6 };
/** A normal monster's rank word ('Elder', 'Dire'...), or '' for the plain
 *  species. Read against its family, so a species whose own name starts with a
 *  rank word ("Wild boar") isn't mistaken for a ranked form. */
export function monsterRank(def) {
  if (def?.fieldParent && !def.boss) def = getNpc(def.fieldParent);
  if (typeof def?.lootRank === 'string') return def.lootRank;
  if (!def?.family || !def.name || slug(def.name) === def.family) return '';
  return def.name.split(' ')[0];
}
/** Average loot rolls for a monster's rank (1 for none). */
export function rankLootRolls(def) {
  return RANK_LOOT_ROLLS[monsterRank(def)] || 1;
}
/** The whole number of rolls for one kill: the fraction is a chance of one more. */
export function rollRankLoot(def, rand = Math.random) {
  const r = rankLootRolls(def);
  return Math.floor(r) + (rand() < r % 1 ? 1 : 0);
}

// ---- More monsters (Nov 2026) ----
// Folklore and wildlife for the open-world regions, each in three forms. They
// are kept out of MONSTER_IDS (world.js places them on a stream of their own at
// the end), so adding them moves nothing that was already in the world.
// [name, sprite, color, zone, aggressive, [levels of the three forms]]
const EXTRA_BASES = [
  ['Malayan tapir', 'beast', '#3a3a3a', 'Pulau Ubin', false, [12, 25, 40]],
  ['Wild hornet', 'insect', '#e0b030', 'Pulau Ubin', true, [8, 18, 30]],
  ['Kelong crab', 'crab', '#c0603a', 'Changi Coast', false, [20, 40, 60]],
  ['Dugong', 'seacreature', '#9aa8b0', 'Changi Coast', false, [15, 30, 50]],
  ['Merlion whelp', 'seacreature', '#e0e8f0', 'Marina Bay', true, [20, 38, 55]],
  ['Weaver ant', 'insect', '#c06a2a', 'Sungei Buloh Wetlands', true, [12, 30, 55]],
  ['Tiger cub', 'beast', '#e8a23a', 'Jurong Forest', true, [25, 45, 70]],
  ['Orchid mantis', 'mantis', '#f0b0d0', 'Gardens by the Bay', true, [65, 90, 115]],
  ['Langsuir', 'ghost', '#e0c8d8', 'Tekong Badlands', true, [80, 115, 150]],
  ['Black panther', 'beast', '#1f1f24', 'Coney Island', true, [95, 120, 145]],
  ['Oarfish', 'seacreature', '#c8d8e8', 'Southern Islands', true, [130, 170, 210]],
  ['Jenglot', 'undead', '#6a3a2a', 'The Shadow Rift', true, [210, 255, 300]],
];
const EXTRA_FORMS = [{ p: '', scale: 1 }, { p: 'Elder', scale: 1.1 }, { p: 'Ancient', scale: 1.2 }];
const EXTRA_MONSTER_IDS = [];
for (const [bn, sprite, color, zone, aggro, levels] of EXTRA_BASES) {
  EXTRA_FORMS.forEach((f, i) => {
    const name = (f.p ? f.p + ' ' : '') + bn;
    const id = slug(name);
    _mobs[id] = { ...makeMob(id, name, sprite, color, levels[i], zone, aggro || !!f.p, slug(bn)), scale: f.scale };
    EXTRA_MONSTER_IDS.push(id);
  });
}

// ---- More monsters, second batch (Nov 2026) ----
// Fills the open-world regions that had only one or two native species, and the body
// types only one species used (slime, wisp, plant, jellyfish, turtle). Kept on a list of
// their own so world.js can place them last without moving anything. Bones come from
// makeMob (better bones in stronger bands); each family may add one themed drop.
// [name, sprite, color, zone, aggressive, [levels of the three forms], extra drop or null]
const MORE_BASES = [
  ['Kancil', 'beast', '#b08050', 'Pulau Ubin', false, [6, 16, 32], { id: 'raw_venison', weight: 14 }],
  ['Kunang-kunang', 'wisp', '#d8f070', 'Pulau Ubin', true, [10, 24, 42], null],
  ['Shore pit viper', 'serpent', '#5a9a4a', 'Sungei Buloh Wetlands', true, [15, 32, 52], null],
  ['Mangrove terrapin', 'turtle', '#6a7a4a', 'Sungei Buloh Wetlands', false, [12, 28, 48], { id: 'coins', min: 2, max: 6, weight: 10 }],
  ['Lumpur slime', 'slime', '#6a5a3a', 'Sungei Buloh Wetlands', false, [10, 26, 45], { id: 'clay', min: 1, max: 4, weight: 12 }],
  ['Colugo', 'bat', '#8a7a6a', 'Jurong Forest', false, [22, 40, 62], null],
  ['Forest scorpion', 'scorpion', '#2a2a3a', 'Jurong Forest', true, [28, 48, 72], null],
  ['Estuarine stingray', 'seacreature', '#7a6a5a', 'Changi Coast', true, [18, 38, 62], { id: 'raw_stingray', weight: 14 }],
  ['Moon jellyfish', 'jellyfish', '#c8d8f0', 'Marina Bay', true, [16, 34, 55], null],
  ['Javan myna', 'fowl', '#3a3a40', 'Marina Bay', true, [15, 30, 50], { id: 'feather', min: 3, max: 10, weight: 12 }],
  ['Pitcher plant', 'plant', '#a04a5a', 'Gardens by the Bay', true, [62, 88, 116], null],
  ['Slow loris', 'primate', '#c09a6a', 'Gardens by the Bay', true, [64, 90, 118], null],
  ['Polong', 'greenman', '#7a5a8a', 'Tekong Badlands', true, [72, 105, 140], null],
  ['Mambang kuning', 'demon', '#e8c040', 'Coney Island', true, [92, 118, 146], { id: 'chaos_rune', min: 20, max: 60, weight: 8 }],
  ['Coconut crab', 'crab', '#5a3a6a', 'Southern Islands', false, [125, 165, 205], { id: 'raw_lobster', min: 1, max: 3, weight: 10 }],
  ['Rift wyvern', 'drake', '#5a2a7a', 'The Shadow Rift', true, [205, 255, 305], null],
];
const MORE_MONSTER_IDS = [];
for (const [bn, sprite, color, zone, aggro, levels, extra] of MORE_BASES) {
  EXTRA_FORMS.forEach((f, i) => {
    const name = (f.p ? f.p + ' ' : '') + bn;
    const id = slug(name);
    if (_mobs[id]) throw new Error(`monster id clash: ${id}`);
    const m = makeMob(id, name, sprite, color, levels[i], zone, aggro || !!f.p, slug(bn));
    _mobs[id] = { ...m, scale: f.scale, dropTable: extra ? [...m.dropTable, extra] : m.dropTable };
    MORE_MONSTER_IDS.push(id);
  });
}

// ---------------- Bosses (15) ----------------
// Bosses come back in a little over half the time they used to (about 20-33s,
// down from 40-60s) at the owner's request, so camping one pays more often.
export const BOSS_RESPAWN_MULT = 0.55;
function makeBoss(id, name, sprite, color, level, zone, scale, drops, supplyLevel = level) {
  return { name, level, attackable: true, boss: true, sprite, color, scale, zone,
    maxHp: Math.round((level * 4.5 + 30) * BOSS_TOUGHNESS.hp),
    attack: Math.round(level * 1.05), strength: Math.round(level * 1.05), defence: Math.round(level * 0.95 * BOSS_TOUGHNESS.defence),
    maxHit: Math.ceil(level / 7) + 3, attackSpeed: 5,
    // Bosses never ambush — you have to walk up and start the fight yourself.
    // Once engaged they still fight back and chase normally.
    aggressive: false, aggroRange: 0, respawn: Math.round(Math.min(100, 60 + level / 8) * BOSS_RESPAWN_MULT), wander: 3,   // about 20-33s
    examine: `${name} — a fearsome boss (level ${level}).`,
    alwaysDrop: [{ id: 'titan_bones', ...bossBoneQty(supplyLevel) }, { id: 'coins', min: supplyLevel * 8, max: supplyLevel * 32 }],
    dropTable: drops };
}

const BOSS_DEFS = {
  boar_king: makeBoss('boar_king', 'The Boar King', 'beast', '#6b4a2a', 60, 'Bukit Timah', 1.9,
    [{ id: 'boar_tusk', weight: 22 }, { id: 'adamant_scimitar', weight: 30 }, { id: 'rune_full_helm', weight: 14 }, { id: 'rune_bar', min: 1, max: 3, weight: 26 }, { id: 'rune_scimitar', weight: 8 }]),
  goblin_warchief: makeBoss('goblin_warchief', 'Goblin Warchief', 'greenman', '#3f7a2f', 35, 'Bukit Timah', 1.7,
    [{ id: 'steel_scimitar', weight: 24 }, { id: 'mithril_ore', min: 1, max: 2, weight: 16 }, { id: 'adamant_scimitar', weight: 8 }, { id: 'amulet_of_power', weight: 4 }]),
  macaque_alpha: makeBoss('macaque_alpha', 'Macaque Alpha', 'primate', '#6a4a2a', 45, 'MacRitchie Reservoir', 1.7,
    [{ id: 'mithril_scimitar', weight: 20 }, { id: 'mithril_platebody', weight: 12 }, { id: 'adamantite_ore', weight: 14 }, { id: 'amulet_of_power', weight: 4 }]),
  reservoir_serpent: makeBoss('reservoir_serpent', 'Reservoir Serpent', 'serpent', '#2f7a8a', 75, 'MacRitchie Reservoir', 2.0,
    [{ id: 'rune_bar', min: 1, max: 2, weight: 22 }, { id: 'adamant_scimitar', weight: 22 }, { id: 'runite_ore', weight: 18 }, { id: 'merlion_amulet', weight: 6 }]),
  chilli_crab: makeBoss('chilli_crab', 'Chilli Crab Colossus', 'crab', '#d83b2e', 70, 'Sentosa Beach', 2.0,
    [{ id: 'rune_kiteshield', weight: 18 }, { id: 'adamant_scimitar', weight: 24 }, { id: 'runite_ore', weight: 20 }, { id: 'rune_platebody', weight: 6 }]),
  spider_queen: makeBoss('spider_queen', 'Jungle Spider Queen', 'spider', '#5a3a6a', 80, 'Bukit Timah', 2.0,
    [{ id: 'rune_full_helm', weight: 20 }, { id: 'mithril_platebody', weight: 18 }, { id: 'runite_ore', weight: 20 }, { id: 'rune_scimitar', weight: 6 }]),
  ancient_tembusu: makeBoss('ancient_tembusu', 'Ancient Tembusu', 'plant', '#3c8a3f', 88, 'Bukit Timah', 2.1,
    [{ id: 'rune_full_helm', weight: 18 }, { id: 'mithril_platebody', weight: 16 }, { id: 'runite_ore', weight: 20 }, { id: 'maple_logs', min: 5, max: 15, weight: 20 }, { id: 'rune_scimitar', weight: 8 }]),
  merlion: makeBoss('merlion', 'The Merlion', 'seacreature', '#cfe4ee', 90, 'Sentosa Beach', 2.1,
    [{ id: 'merlion_amulet', weight: 22 }, { id: 'rune_platebody', weight: 20 }, { id: 'runite_ore', min: 1, max: 3, weight: 30 }, { id: 'merlion_blade', weight: 7 }, { id: 'rune_kiteshield', weight: 14 }]),
  timah_drake: makeBoss('timah_drake', 'Bukit Timah Drake', 'drake', '#3f8a5a', 100, 'Bukit Timah', 2.1,
    [{ id: 'rune_platebody', weight: 18 }, { id: 'rune_scimitar', weight: 16 }, { id: 'runite_ore', min: 2, max: 4, weight: 26 }, { id: 'merlion_blade', weight: 5 }]),
  bandit_kingpin: makeBoss('bandit_kingpin', 'Bandit Kingpin', 'humanoid', '#6a4a2a', 85, 'The Wilderness', 2.0,
    [{ id: 'warlord_cape', weight: 14 }, { id: 'rune_scimitar', weight: 20 }, { id: 'runite_ore', weight: 20 }, { id: 'rune_full_helm', weight: 12 }]),
  bone_colossus: makeBoss('bone_colossus', 'Bone Colossus', 'undead', '#e8e2d0', 95, 'The Wilderness', 2.2,
    [{ id: 'rune_platebody', weight: 18 }, { id: 'rune_kiteshield', weight: 16 }, { id: 'runite_ore', min: 2, max: 4, weight: 26 }, { id: 'merlion_amulet', weight: 8 }]),
  molten_golem: makeBoss('molten_golem', 'Molten Golem', 'golem', '#b3552a', 105, 'The Wilderness', 2.2,
    [{ id: 'rune_scimitar', weight: 18 }, { id: 'rune_platebody', weight: 16 }, { id: 'runite_ore', min: 2, max: 5, weight: 28 }, { id: 'amulet_of_power', weight: 10 }]),
  sentosa_kraken: makeBoss('sentosa_kraken', 'Sentosa Kraken', 'seacreature', '#3a6a8a', 110, 'Sentosa Beach', 2.3,
    [{ id: 'merlion_blade', weight: 8 }, { id: 'rune_platebody', weight: 18 }, { id: 'runite_ore', min: 2, max: 5, weight: 28 }, { id: 'warlord_cape', weight: 8 }]),
  demon_lord: makeBoss('demon_lord', 'Demon Lord of Pulau', 'demon', '#a02a2a', 130, 'The Wilderness', 2.3,
    [{ id: 'merlion_blade', weight: 8 }, { id: 'warlord_cape', weight: 16 }, { id: 'rune_platebody', weight: 18 }, { id: 'runite_ore', min: 2, max: 6, weight: 30 }]),
  wilderness_warlord: makeBoss('wilderness_warlord', 'Wilderness Warlord', 'humanoid', '#3a3340', 120, 'The Wilderness', 2.2,
    [{ id: 'warlord_cape', weight: 22 }, { id: 'rune_scimitar', weight: 22 }, { id: 'rune_platebody', weight: 16 }, { id: 'runite_ore', min: 2, max: 5, weight: 26 }, { id: 'merlion_blade', weight: 6 }]),
  sand_scorpion_king: makeBoss('sand_scorpion_king', 'Sand Scorpion King', 'scorpion', '#caa05a', 65, 'Sentosa Beach', 1.9,
    [{ id: 'rune_kiteshield', weight: 16 }, { id: 'adamant_scimitar', weight: 24 }, { id: 'runite_ore', weight: 20 }, { id: 'ring_of_might', weight: 10 }]),
  durian_behemoth: makeBoss('durian_behemoth', 'Durian Behemoth', 'plant', '#caa83a', 60, 'Sentosa Beach', 1.9,
    [{ id: 'rune_full_helm', weight: 16 }, { id: 'adamant_scimitar', weight: 22 }, { id: 'runite_ore', weight: 20 }, { id: 'ring_of_kampong', weight: 12 }]),
  bedok_bandit_lord: makeBoss('bedok_bandit_lord', 'Bedok Bandit Lord', 'humanoid', '#5a4a2a', 70, 'The Wilderness', 2.0,
    [{ id: 'warlord_cape', weight: 14 }, { id: 'rune_scimitar', weight: 20 }, { id: 'runite_ore', weight: 20 }, { id: 'amulet_of_glory', weight: 8 }]),
  hungry_ghost_king: makeBoss('hungry_ghost_king', 'Hungry Ghost King', 'ghost', '#9fb0d8', 88, 'The Wilderness', 2.1,
    [{ id: 'amulet_of_glory', weight: 16 }, { id: 'rune_full_helm', weight: 18 }, { id: 'runite_ore', weight: 22 }, { id: 'garuda_wings', weight: 6 }]),
  night_safari_tiger: makeBoss('night_safari_tiger', 'Night Safari Tiger', 'beast', '#e8a23a', 92, 'Bukit Timah', 2.1,
    [{ id: 'tiger_fang', weight: 10 }, { id: 'rune_scimitar', weight: 18 }, { id: 'runite_ore', min: 2, max: 4, weight: 26 }, { id: 'amulet_of_glory', weight: 10 }]),
  mangrove_hydra: makeBoss('mangrove_hydra', 'Mangrove Hydra', 'serpent', '#3a7a8a', 95, 'MacRitchie Reservoir', 2.2,
    [{ id: 'hydra_leather', weight: 16 }, { id: 'rune_scimitar', weight: 16 }, { id: 'runite_ore', min: 1, max: 3, weight: 28 }, { id: 'leviathan_trident', weight: 4 }]),
  tualang_treant: makeBoss('tualang_treant', 'Tualang Treant', 'plant', '#5a7a3a', 105, 'Bukit Timah', 2.2,
    [{ id: 'treant_shield', weight: 16 }, { id: 'rune_platebody', weight: 16 }, { id: 'maple_logs', min: 10, max: 25, weight: 20 }, { id: 'runite_ore', min: 2, max: 4, weight: 24 }, { id: 'garuda_wings', weight: 5 }]),
  coral_leviathan: makeBoss('coral_leviathan', 'Coral Leviathan', 'seacreature', '#2f7a9a', 125, 'Sentosa Beach', 2.4,
    [{ id: 'leviathan_trident', weight: 8 }, { id: 'rune_platebody', weight: 18 }, { id: 'runite_ore', min: 2, max: 6, weight: 30 }, { id: 'merlion_blade', weight: 6 }]),
  the_garuda: makeBoss('the_garuda', 'The Garuda', 'drake', '#caa15a', 135, 'Bukit Timah', 2.4,
    [{ id: 'garuda_wings', weight: 12 }, { id: 'rune_platebody', weight: 18 }, { id: 'runite_ore', min: 2, max: 6, weight: 28 }, { id: 'merlion_blade', weight: 6 }]),
  rune_golem: makeBoss('rune_golem', 'Rune Golem', 'golem', '#46b3c4', 140, 'The Wilderness', 2.4,
    [{ id: 'rune_platebody', weight: 20 }, { id: 'rune_scimitar', weight: 18 }, { id: 'runite_ore', min: 3, max: 7, weight: 30 }, { id: 'leviathan_trident', weight: 5 }]),
  sentosa_megalodon: makeBoss('sentosa_megalodon', 'Sentosa Megalodon', 'seacreature', '#5a7a8a', 145, 'Sentosa Beach', 2.5,
    [{ id: 'megalodon_jaw', weight: 9 }, { id: 'dragon_platebody', weight: 14 }, { id: 'runite_ore', min: 3, max: 7, weight: 28 }, { id: 'dragon_scimitar', weight: 10 }]),
  changi_phantom: makeBoss('changi_phantom', 'Changi Phantom', 'ghost', '#aeb8d8', 128, 'The Wilderness', 2.3,
    [{ id: 'phantom_robe', weight: 12 }, { id: 'death_rune', min: 10, max: 30, weight: 24 }, { id: 'dragon_med_helm', weight: 12 }, { id: 'mystic_top', weight: 10 }]),
  pulau_hantu_djinn: makeBoss('pulau_hantu_djinn', 'Pulau Hantu Djinn', 'demon', '#7a3a8a', 132, 'The Wilderness', 2.3,
    [{ id: 'djinn_lamp', weight: 10 }, { id: 'dragon_dagger', weight: 14 }, { id: 'chaos_rune', min: 15, max: 40, weight: 24 }, { id: 'dragon_battleaxe', weight: 9 }]),
  bukit_brown_revenant: makeBoss('bukit_brown_revenant', 'Bukit Brown Revenant', 'undead', '#cdbfae', 138, 'The Wilderness', 2.4,
    [{ id: 'revenant_cape', weight: 11 }, { id: 'dragon_platelegs', weight: 14 }, { id: 'runite_ore', min: 3, max: 8, weight: 28 }, { id: 'dragon_longsword', weight: 9 }]),
  dragon_kiln_wyrm: makeBoss('dragon_kiln_wyrm', 'Dragon Kiln Wyrm', 'drake', '#c0392b', 150, 'The Wilderness', 2.5,
    [{ id: 'dragon_2h_sword', weight: 8 }, { id: 'dragon_platebody', weight: 14 }, { id: 'dragon_kiteshield', weight: 12 }, { id: 'dragon_scimitar', weight: 12 }, { id: 'megalodon_jaw', weight: 4 }]),
  orang_minyak: makeBoss('orang_minyak', 'Orang Minyak', 'humanoid', '#1f1f1f', 158, 'Pulau Hantu', 2.6,
    [{ id: 'cursed_cutlass', weight: 9 }, { id: 'dragon_2h_sword', weight: 12 }, { id: 'dragon_platebody', weight: 14 }, { id: 'occult_necklace', weight: 10 }, { id: 'runite_ore', min: 3, max: 8, weight: 28 }]),
  // Alignment-arc bosses, placed by hand (fixed): a radiant guardian of the light
  // by the Golden-domed Hall, and a dark sovereign deep in the Wilderness.
  lion_of_light: { ...makeBoss('lion_of_light', 'Lion of Light', 'beast', '#ffe08a', 72, 'Kampong Glam', 2.1,
    [{ id: 'seraph_blade', weight: 8 }, { id: 'blessed_halo', weight: 6 }, { id: 'rune_platebody', weight: 18 }, { id: 'runite_ore', min: 2, max: 5, weight: 26 }, { id: 'amulet_of_glory', weight: 12 }]), fixed: true },
  shadow_sovereign: { ...makeBoss('shadow_sovereign', 'The Shadow Sovereign', 'demon', '#3a2a52', 120, 'The Wilderness', 2.4,
    [{ id: 'void_blade', weight: 8 }, { id: 'shadow_cloak', weight: 6 }, { id: 'dragon_platebody', weight: 16 }, { id: 'runite_ore', min: 3, max: 7, weight: 26 }, { id: 'occult_necklace', weight: 12 }]), fixed: true },
};
// ---- Open-world and endgame bosses ----
const tierGear = (_areaLevel, w) => [
  { id: 'bronze_platebody', weight: 17 * w }, { id: 'bronze_full_helm', weight: 14 * w }, { id: 'bronze_platelegs', weight: 12 * w },
  { id: 'bronze_2h_sword', weight: 10 * w }, { id: 'bronze_katana', weight: 10 * w }, { id: 'bronze_halberd', weight: 8 * w },
  { id: 'bronze_scimitar', weight: 5 * w },
  { id: 'runite_ore', min: 3, max: 10, weight: 12 }, { id: 'diamond', min: 1, max: 3, weight: 8 },
];
Object.assign(BOSS_DEFS, {
  supertree_guardian: makeBoss('supertree_guardian', 'Supertree Guardian', 'plant', '#2f9a6a', 140, 'Gardens by the Bay', 2.3, tierGear(140, 1)),
  coney_behemoth: makeBoss('coney_behemoth', 'Coney Island Behemoth', 'beast', '#8a5a3a', 155, 'Coney Island', 2.3, tierGear(155, 1)),
  kusu_tortoise: makeBoss('kusu_tortoise', 'Great Kusu Tortoise', 'turtle', '#3a8a6a', 195, 'Southern Islands', 2.5, tierGear(195, 1)),
  rift_tyrant: makeBoss('rift_tyrant', 'Rift Tyrant', 'demon', '#5a1a6a', 260, 'The Shadow Rift', 2.6, tierGear(260, 1)),
  eternal_wyrm: makeBoss('eternal_wyrm', 'The Eternal Wyrm', 'drake', '#f5b82e', 320, 'The Shadow Rift', 2.8,
    [...tierGear(320, 1), { id: 'eternal_bow', weight: 4 }, { id: 'eternal_staff', weight: 4 }, { id: 'eternal_whip', weight: 4 }, { id: 'eternal_2h_sword', weight: 4 }]),
  // The far regions
  kranji_buffalo_king: makeBoss('kranji_buffalo_king', 'Kranji Buffalo King', 'beast', '#3a3a3a', 80, 'Kranji Farmlands', 2.2, tierGear(80, 1)),
  punggol_lantern_spirit: makeBoss('punggol_lantern_spirit', 'Punggol Lantern Spirit', 'ghost', '#ffc870', 110, 'Punggol Waterway', 2.2, tierGear(110, 1)),
  harimau_jadian: makeBoss('harimau_jadian', 'Harimau Jadian', 'beast', '#d08a3a', 210, 'Mandai Rainforest', 2.5, tierGear(210, 1)),
  bunian_queen: makeBoss('bunian_queen', 'Bunian Queen', 'ghost', '#8ae0b0', 235, 'Mandai Rainforest', 2.5, tierGear(235, 1)),
  tuas_crane_colossus: makeBoss('tuas_crane_colossus', 'Tuas Crane Colossus', 'golem', '#e0a030', 270, 'Tuas Docklands', 2.7, tierGear(270, 1)),
  drowned_admiral: makeBoss('drowned_admiral', 'The Drowned Admiral', 'undead', '#5a8a9a', 295, 'Tuas Docklands', 2.6, tierGear(295, 1)),
  singa_of_temasek: makeBoss('singa_of_temasek', 'Singa of Temasek', 'beast', '#f0c040', 350, 'Temasek Ruins', 2.8, tierGear(350, 1.2)),
  spirit_of_badang: makeBoss('spirit_of_badang', 'Spirit of Badang', 'humanoid', '#8a6a4a', 380, 'Temasek Ruins', 2.8, tierGear(380, 1.2)),
  celestial_garuda: makeBoss('celestial_garuda', 'The Celestial Garuda', 'drake', '#ffd860', 420, 'The Celestial Peaks', 2.9,
    [...tierGear(420, 1.3), { id: 'eternal_bow', weight: 6 }, { id: 'eternal_whip', weight: 6 }]),
  jade_dragon: makeBoss('jade_dragon', 'The Jade Emperor\'s Dragon', 'drake', '#2f9a6a', 450, 'The Celestial Peaks', 3.0,
    [...tierGear(450, 1.5), { id: 'eternal_bow', weight: 6 }, { id: 'eternal_staff', weight: 6 }, { id: 'eternal_whip', weight: 6 }, { id: 'eternal_2h_sword', weight: 6 }]),
});
const BOSS_IDS = Object.keys(BOSS_DEFS);

// ---- More bosses (Nov 2026) ----
// Kept out of BOSS_IDS for the same reason as the extra monsters: world.js
// places them last, on their own stream.
const EXTRA_BOSS_DEFS = {
  nian_beast: makeBoss('nian_beast', 'Nian, the New Year Beast', 'beast', '#c0302a', 55, 'Marina Bay', 2.1, tierGear(55, 1)),
  kelong_king_crab: makeBoss('kelong_king_crab', 'Kelong King Crab', 'crab', '#c0603a', 75, 'Changi Coast', 2.2, tierGear(75, 1)),
  langsuir_matriarch: makeBoss('langsuir_matriarch', 'Langsuir Matriarch', 'ghost', '#e0c8d8', 140, 'Tekong Badlands', 2.3, tierGear(140, 1)),
  shadow_panther: makeBoss('shadow_panther', 'The Shadow Panther', 'beast', '#1f1f24', 150, 'Coney Island', 2.3, tierGear(150, 1)),
  abyssal_oarfish: makeBoss('abyssal_oarfish', 'The Abyssal Oarfish', 'seacreature', '#c8d8e8', 205, 'Southern Islands', 2.6, tierGear(205, 1)),
  jenglot_sovereign: makeBoss('jenglot_sovereign', 'Jenglot Sovereign', 'undead', '#6a3a2a', 300, 'The Shadow Rift', 2.7, tierGear(300, 1.1)),
};
const EXTRA_BOSS_IDS = Object.keys(EXTRA_BOSS_DEFS);
Object.assign(BOSS_DEFS, EXTRA_BOSS_DEFS);

// ---- More bosses, second batch (Nov 2026): one each for the three regions that only
// had a visiting boss. Kept apart like the extra monsters above.
const MORE_BOSS_DEFS = {
  ubin_stone_frog: makeBoss('ubin_stone_frog', 'The Stone Frog of Ubin', 'golem', '#8a8a7a', 45, 'Pulau Ubin', 2.0,
    [...tierGear(45, 1), { id: 'sandstone', min: 5, max: 15, weight: 16 }, { id: 'pilgrim_cape', weight: 6 }]),
  buaya_putih: makeBoss('buaya_putih', 'Buaya Putih, the White Crocodile', 'reptile', '#e8e4d8', 60, 'Sungei Buloh Wetlands', 2.2,
    [...tierGear(60, 1), { id: 'croc_hide', weight: 14 }, { id: 'temple_pendant', weight: 6 }]),
  hantu_tinggi: makeBoss('hantu_tinggi', 'Hantu Tinggi', 'ghost', '#5a5a6a', 72, 'Jurong Forest', 2.6,
    [...tierGear(72, 1), { id: 'death_rune', min: 20, max: 60, weight: 12 }, { id: 'ring_of_serenity', weight: 5 }]),
};
const MORE_BOSS_IDS = Object.keys(MORE_BOSS_DEFS);
Object.assign(BOSS_DEFS, MORE_BOSS_DEFS);

// ---- The bestiary expansion (Nov 2026): 67 species in three forms and 20 bosses ----
// The data lives in bestiary.js; built here like the batches above and kept on
// lists of their own, so world.js places them last and nothing already placed moves.
// The Codex description is the species' lore (the level is added for the stretch below).
const BESTIARY_MONSTER_IDS = [];
for (const b of BESTIARY_SPECIES) {
  BESTIARY_FORMS.forEach((f, i) => {
    const name = (f.p ? f.p + ' ' : '') + b.name;
    const id = slug(name);
    if (_mobs[id]) throw new Error(`monster id clash: ${id}`);
    const m = makeMob(id, name, b.sprite, b.color, b.levels[i], b.zone, b.aggro || !!f.p, slug(b.name));
    _mobs[id] = { ...m, scale: f.scale, examine: `${b.lore} (level ${b.levels[i]})`, dropTable: b.drop ? [...m.dropTable, b.drop] : m.dropTable };
    BESTIARY_MONSTER_IDS.push(id);
  });
}
const BESTIARY_BOSS_IDS = [];
for (const b of BESTIARY_BOSSES) {
  if (BOSS_DEFS[b.id] || _mobs[b.id]) throw new Error(`boss id clash: ${b.id}`);
  BOSS_DEFS[b.id] = { ...makeBoss(b.id, b.name, b.sprite, b.color, b.level, b.zone, b.scale, [...tierGear(b.level, 1), ...b.drops]),
    examine: `${b.lore} (level ${b.level})` };
  BESTIARY_BOSS_IDS.push(b.id);
}

// ---- Starter bosses (Dec 2026) ----
// The lowest boss was level 81, so a new player had no boss to fairly fight.
// These six are bosses like the rest (a signature move, a mechanic, a lair, a
// Codex page) at levels 10 to 59, round Kampong Glam and in the gentle regions.
// Each is a big crowned champion of a painted species: it wears that species'
// art and rig (`family`) until its own painting arrives (art brief BS-01).
// `level` is the old-ladder level (stretched below like every monster's), `lair`
// the tile world.js settles it nearest to, and `starter` keeps it off the boss
// ladder (so no other boss's level moves). It has a signature weapon made
// from gear of its own tier (bossWeapons.js).
const STARTER_BOSSES = [
  { id: 'jago_rooster_king', name: 'Jago, the Rooster King', family: 'red_junglefowl', sprite: 'fowl', color: '#c0402a', level: 10,
    zone: 'Bukit Timah', lair: [87, 37], scale: 1.7,
    drops: [{ id: 'feather', min: 20, max: 60, weight: 16 }, { id: 'egg', min: 2, max: 6, weight: 12 }, { id: 'raw_chicken', min: 2, max: 5, weight: 10 }, { id: 'amulet_of_strength', weight: 4 }],
    lore: 'The loudest junglefowl on the island, who crows the kampong awake an hour too early. His comb is a crown and he knows it.' },
  { id: 'datin_berang', name: 'Datin Berang, the Otter Matriarch', family: 'smooth_otter', sprite: 'beast', color: '#6a5038', level: 18,
    zone: 'MacRitchie Reservoir', lair: [23, 77], scale: 1.8,
    drops: [{ id: 'raw_tilapia', min: 2, max: 5, weight: 16 }, { id: 'raw_trout', min: 2, max: 5, weight: 12 }, { id: 'amulet_of_strength', weight: 5 }],
    lore: 'Head of the reservoir\'s otter family, and of every picnic along its banks. Her pups do the begging; she does the fighting.' },
  { id: 'sergeant_ketam', name: 'Sergeant Ketam, the Mud Crab Marshal', family: 'mud_crab', sprite: 'crab', color: '#7a6a4a', level: 22,
    zone: 'Sentosa Beach', lair: [70, 88], scale: 1.8,
    drops: [{ id: 'raw_lobster', min: 1, max: 3, weight: 14 }, { id: 'raw_mackerel', min: 2, max: 5, weight: 12 }, { id: 'ring_of_kampong', weight: 5 }],
    lore: 'A mud crab the size of a deck chair who drills the beach\'s crabs at low tide. Two pinches mean "attention", three mean "dismissed".' },
  { id: 'kenyalang_ubin', name: 'Kenyalang, the Hornbill of Ubin', family: 'hornbill', sprite: 'fowl', color: '#2a2a2a', level: 25,
    zone: 'Pulau Ubin', lair: [168, 38], scale: 1.9,
    drops: [{ id: 'feather', min: 40, max: 120, weight: 16 }, { id: 'ring_of_kampong', weight: 5 }, { id: 'amulet_of_power', weight: 4 }],
    lore: 'The great pied hornbill who keeps the old kampong trees of Pulau Ubin. You hear her casque drumming long before you see her.' },
  { id: 'biawak_besar', name: 'Biawak Besar, the Wetland Monitor', family: 'water_monitor', sprite: 'reptile', color: '#5a6a3a', level: 28,
    zone: 'Sungei Buloh Wetlands', lair: [18, 147], scale: 2.0,
    drops: [{ id: 'raw_eel', min: 2, max: 4, weight: 14 }, { id: 'raw_climbing_perch', min: 2, max: 4, weight: 12 }, { id: 'amulet_of_power', weight: 6 }],
    lore: 'An old water monitor as long as a sampan, who suns himself on the boardwalk and will not be moved. The mudskippers call him uncle.' },
  { id: 'gagak_hawker_boss', name: 'Ah Gagak, the Hawker Crow Boss', family: 'house_crow', sprite: 'fowl', color: '#2a2a30', level: 30,
    zone: 'Marina Bay', lair: [174, 172], scale: 1.9,
    drops: [{ id: 'chicken_rice', min: 2, max: 4, weight: 14 }, { id: 'nasi_lemak', min: 2, max: 4, weight: 12 }, { id: 'kaya_toast', min: 2, max: 4, weight: 10 }, { id: 'amulet_of_power', weight: 6 }],
    lore: 'Boss of the bay\'s crows, who runs a tidy racket in unattended plates of chicken rice. Leave your tray at the table and he will tax it.' },
];
const STARTER_BOSS_DEFS = {};
for (const b of STARTER_BOSSES) {
  // Gear of its tier, without the rich ores and gems the strong bosses' tables share.
  const gear = tierGear(b.level, 1).filter((e) => e.id !== 'runite_ore' && e.id !== 'diamond');
  STARTER_BOSS_DEFS[b.id] = { ...makeBoss(b.id, b.name, b.sprite, b.color, b.level, b.zone, b.scale, [...gear, ...b.drops]),
    family: b.family, lair: b.lair, starter: true, examine: `${b.lore} (level ${b.level})` };
}
const STARTER_BOSS_IDS = Object.keys(STARTER_BOSS_DEFS);
for (const id of STARTER_BOSS_IDS) if (BOSS_DEFS[id] || _mobs[id]) throw new Error(`boss id clash: ${id}`);
Object.assign(BOSS_DEFS, STARTER_BOSS_DEFS);

export const WILDLIFE_MONSTER_IDS = [];
for (const w of WILDLIFE) {
  for (const [id, name, level] of w.forms) {
    const mob = makeMob(id, name, w.sprite, w.color, level, w.zone, false, w.family);
    mob.noDice = true;   // adding authored spawns leaves existing boot-time rolls in place
    mob.lootRank = id === w.family ? '' : 'Feral';   // authored names need no rank prefix
    // A variant (the Dusktail Civet) wears its own painting and parts (SPECIES_ART,
    // creatureRigs.js) under its own id; `family` still groups its bestiary and loot.
    if (id !== w.family) mob.artFamily = id;
    mob.groundMove = w.move;
    mob.scale = id === w.family ? 0.95 : 1.19;
    mob.examine = `${w.lore} (level ${level})`;
    mob.dropTable.push({ id: w.drop, min: 1, max: 4, weight: 16 });
    if (w.material) mob.alwaysDrop.push({ id: w.material });
    if (w.gear) mob.dropTable.push({ id: w.gear, weight: id === w.family ? 2 : 4 });
    _mobs[id] = mob;
    WILDLIFE_MONSTER_IDS.push(id);
  }
}
export const WILDLIFE_BOSS_IDS = WILDLIFE_BOSSES.map((b) => b.id);
for (const b of WILDLIFE_BOSSES) {
  const boss = makeBoss(b.id, b.name, b.sprite, b.color, b.level, b.zone, b.scale, [...tierGear(b.level, 1), ...b.drops]);
  boss.noDice = true;
  boss.maxHp = Math.round(boss.maxHp * b.lifeShare);
  boss.examine = `${b.lore} (level ${b.level})`;
  BOSS_DEFS[b.id] = boss;
}
for (const b of MONSOON_BOSSES) {
  const boss = makeBoss(b.id, b.name, b.sprite, b.color, b.level, b.zone, 2.05 + b.level / 900, tierGear(b.level, 1));
  boss.noDice = true;
  boss.habitat = b.habitat;
  boss.monsoon = true;
  boss.examine = `${b.lore} (level ${b.level})`;
  // A single crafting relic per victory, outside siege and stack multipliers.
  boss.victoryDrops = [{ id: `relic_${b.id}`, qty: 1 }];
  BOSS_DEFS[b.id] = boss;
}
for (const b of PARADE_BOSSES) {
  const boss = makeBoss(b.id, b.name, b.sprite, b.color, b.level, b.zone, 2.1, tierGear(b.level, 1));
  boss.noDice = true;
  boss.habitat = b.habitat;
  boss.parade = true;
  // Keep the Mayor on the starter curve without moving the rest of the ladder.
  if (b.id === 'parade_marzipan') boss.starter = true;
  boss.examine = `${b.lore} (level ${b.level})`;
  boss.victoryDrops = [{ id: PARADE_BY_NPC.get(b.id).light, qty: 1 }];
  boss.trophyDrops = PARADE_OUTFITS[b.id].map(id => ({ id, chance: combatDropChance(.05) }));
  BOSS_DEFS[b.id] = boss;
}
// Summit levels are already combat levels. Make the health and accuracy
// from that level, but use the ordinary late-game supply scale for bones,
// seeds and coins. At 80,000 a raw level-sized stack would dwarf every
// existing source before the normal siege multiplier was even applied.
export const SUMMIT_BOSS_IDS = SUMMIT_BOSSES.map(b => b.id);
const BASE_BOSS_TOP = 9999;
export const BOSS_TOP_LEVEL = SUMMIT_BOSSES.at(-1).level;
// Give the later HP phases room to play out. Keep this independent of siege,
// which also determines the coin, material and separate boss XP rewards.
function summitLifeScale(level) {
  const first = SUMMIT_BOSSES[0].level;
  if (level <= FIRST_SUMMIT_CEILING) return 2 + 2 * (level - first) / (FIRST_SUMMIT_CEILING - first);
  return 4 + 2 * (level - FIRST_SUMMIT_CEILING) / 40000;
}
for (const [i, b] of SUMMIT_BOSSES.entries()) {
  const body = BOSS_DEFS[b.bodyPlan];
  const progress = (b.level - BASE_BOSS_TOP) / (FIRST_SUMMIT_CEILING - BASE_BOSS_TOP);
  const tier = 460 + i * 10;
  const boss = makeBoss(b.id, b.name, body.sprite, b.color, tier, b.zone,
    Math.min(2.95, (body.scale || 2.2) + .22), tierGear(tier, 1));
  // Defence and Hitpoints still end at 9,999. Above the original summit,
  // put more of the challenge in phase changes than in basic hit size.
  Object.assign(boss, {
    summit: true, summitLife: summitLifeScale(b.level), noDice: true, wander: 0, habitat: b.habitat,
    tierLevel: tier, level: b.level, ladderLevel: b.level,
    maxHp: Math.round((4.5 * b.level + 30) * BOSS_TOUGHNESS.hp * (1.12 + .27 * progress)),
    attack: Math.round(b.level * 1.05), strength: Math.round(b.level * 1.05),
    defence: Math.round(b.level * .95 * BOSS_TOUGHNESS.defence),
    maxHit: Math.round(1500 + 1300 * Math.min(1, progress) + 620 * Math.max(0, progress - 1)),
    examine: b.lore + ' (level ' + b.level + ')',
    trophyDrops: SUMMIT_REWARDS[b.id],
    victoryDrops: [
      { id: HIGH_TIERS[i % HIGH_TIERS.length].material, qty: 1 + Math.floor(i / 10) },
      { id: AWORTHY_CREST, qty: 1 + Math.floor(i / 6) },
    ],
  });
  BOSS_DEFS[b.id] = boss;
}
const ALL_BOSS_IDS = [...BOSS_IDS, ...EXTRA_BOSS_IDS, ...MORE_BOSS_IDS, ...BESTIARY_BOSS_IDS, ...STARTER_BOSS_IDS, ...WILDLIFE_BOSS_IDS, ...MONSOON_BOSSES.map(b => b.id), ...PARADE_BOSSES.map(b => b.id), ...SUMMIT_BOSS_IDS];

// Give every boss a special mechanic (cycled) + a special-attack cadence.
const MECHANICS = ['slam', 'heal', 'summon', 'enrage', 'frenzy'];
ALL_BOSS_IDS.forEach((id, i) => {
  BOSS_DEFS[id].mechanic = MECHANICS[i % MECHANICS.length];
  const boss = BOSS_DEFS[id];
  boss.specialEvery = !boss.summit ? 9 : boss.level >= 50000 ? 7 : 8;
  // Each boss's own signature move and ground-attack patterns (see bossAbilities.js).
  if (BOSS_ABILITIES[id]) BOSS_DEFS[id].ability = BOSS_ABILITIES[id];
});

// Shared rare drop table — a small chance on any kill, larger for bosses.
export const RARE_DROP_TABLE = [
  { id: 'coins', min: 500, max: 5000, weight: 40 },
  { id: 'sapphire', weight: 24 },
  { id: 'emerald', weight: 18 },
  { id: 'ruby', weight: 10 },
  { id: 'diamond', weight: 5 },
  { id: 'runite_ore', min: 1, max: 3, weight: 14 },
  { id: 'amulet_of_glory', weight: 6 },
  { id: 'rune_scimitar', weight: 5 },
  { id: 'rune_platebody', weight: 3 },
  { id: 'merlion_blade', weight: 1 },
  { id: 'nature_rune', min: 5, max: 25, weight: 8 },
  { id: 'chaos_staff', weight: 2 },
  { id: 'death_staff', weight: 1 },
  { id: 'blood_staff', weight: 1 },
];

// ---------------- Townsfolk ----------------
const TOWNSFOLK = {
  guide: { name: 'Kampong Guide', level: 0, attackable: false, role: 'dialogue', wander: 0, examine: 'He looks like he knows his way around.', dialogue: 'guide' },
  shopkeeper: { name: 'Shopkeeper', level: 0, attackable: false, role: 'shop', wander: 0, examine: 'He owns the general store.', shop: 'general' },
  banker: { name: 'Banker', level: 0, attackable: false, role: 'bank', wander: 0, examine: 'He can look after my valuables.' },
  hawker: { name: 'Hawker Auntie', level: 0, attackable: false, role: 'shop', wander: 0, examine: 'She sells delicious local food.', shop: 'hawker' },
  mage: { name: 'Mystic Merchant', level: 0, attackable: false, role: 'shop', wander: 0, examine: 'She trades in staves and runes.', shop: 'magic' },
  fletcher: { name: 'Fletcher', level: 0, attackable: false, role: 'shop', wander: 0, examine: 'He sells bows, arrows and ranged armour.', shop: 'archery' },
  slayer_master: { name: 'Slayer Master Rajan', level: 0, attackable: false, role: 'dialogue', wander: 0, examine: 'He assigns Slayer tasks to the worthy.', dialogue: 'slayer' },
  skills_tutor: { name: 'Cikgu Surya', level: 0, attackable: false, role: 'dialogue', wander: 0, examine: 'A patient teacher of the island\'s trades.', dialogue: 'tutor' },
  light_priestess: { name: 'Sister Mei', level: 0, attackable: false, role: 'dialogue', wander: 0, examine: 'A serene priestess who offers the path of redemption.', dialogue: 'priestess' },
  shadow_broker: { name: 'The Tempter', level: 0, attackable: false, role: 'dialogue', wander: 0, examine: 'A hooded figure who whispers of corruption.', dialogue: 'tempter' },
  farmer: { name: 'Farmer Lim', level: 0, attackable: false, role: 'shop', wander: 0, examine: 'He sells seeds, vials, knives, snares, and hive frames and smokers for beekeepers.', shop: 'farming' },
  villager: { name: 'Villager', level: 0, attackable: false, role: 'dialogue', wander: 5, examine: 'A local resident.', dialogue: 'villager' },
  // Daily culling contracts and the token shop (src/game/culling.js, src/ui/cullingui.js).
  // Archaeology's museum (src/game/archaeology.js, src/ui/museumui.js): give her restored artefacts, set by set.
  museum_curator: { name: 'Curator Siti', level: 0, attackable: false, role: 'dialogue', wander: 0, noDice: true, examine: 'She runs the little heritage museum, and loves an old find.', dialogue: 'museum' },
  pest_officer: { name: 'Pest Control Officer Aziz', level: 0, attackable: false, role: 'dialogue', wander: 0, examine: 'He keeps the island\'s pests in check, and pays well for help.', dialogue: 'pest' },
  // Endgame Thieving marks (Thieving 100 and 130): clicking one picks its pocket
  // (role 'mark'). `thieving` is the level, the fixed XP a pick and the loot,
  // one weighted roll a pick (Game.pickpocket). Both improve the XP rate
  // over the best Thieving target at the previous tier.
  marina_high_roller: { name: 'High roller', level: 0, attackable: false, role: 'mark', wander: 3, examine: `Fresh from the casino, pockets jingling. (Thieving ${resourceLevel(100)})`,
    thieving: { level: resourceLevel(100), xp: 235, loot: [{ id: 'coins', min: 150, max: 400, weight: 75 }, { id: 'casino_chip', min: 1, max: 3, weight: 25 }] } },
  jade_merchant: { name: 'Jade merchant', level: 0, attackable: false, role: 'mark', wander: 3, examine: `A dealer in Temasek jade, purse heavy at his belt. (Thieving ${resourceLevel(130)})`,
    thieving: { level: resourceLevel(130), xp: 300, loot: [{ id: 'coins', min: 250, max: 600, weight: 96 }, { id: 'raw_jade', weight: 4 }] } },
  // The Merchant's hired mercenaries (spawned on contract, never placed in the world).
  mercenary_sellsword: { name: 'Sellsword', level: 0, attackable: false, wander: 0, examine: 'A blade for hire.' },
  mercenary_bruiser: { name: 'Bruiser', level: 0, attackable: false, wander: 0, examine: 'All muscle, paid by the hour.' },
  mercenary_spear_guard: { name: 'Spear guard', level: 0, attackable: false, wander: 0, examine: 'Keeps trouble a spear\u2019s length away.' },
  mercenary_duellist: { name: 'Duellist', level: 0, attackable: false, wander: 0, examine: 'Quick, sharp and expensive.' },
  aworthling: { name: 'A-Worthling', level: 0, attackable: false, wander: 0, scale: 0.8, examine: 'A pint-sized copy of the Merchant.' },
  // An Arena duel's ghost (src/game/arena.js): each duel fills in its owner's
  // name, life and damage and makes it attackable. Not attackable here, so it
  // stays out of the Codex.
  arena_rival: { name: 'Arena ghost', level: 1, attackable: false, wander: 0, noDice: true, maxHp: 10, attack: 1, strength: 1, defence: 1, maxHit: 1, attackSpeed: 4, examine: 'The ghost of another adventurer, raised for a duel.' },
  transit_hawker: { name: 'Uncle Ravi', level: 0, attackable: false, role: 'shop', wander: 0, noDice: true, examine: 'Ravi is pulling another cup of tea at his Rain or Shine Stall.', shop: 'transit_hawker',
    chatter: ['Teh tarik, still hot!', 'Prata for the road?'] },
  transit_caretaker: { name: 'Mei Lin', level: 0, attackable: false, role: 'dialogue', wander: 0, noDice: true, examine: 'The caretaker keeps the path clear and an eye on the creatures in the reeds.', dialogue: 'transit_caretaker' },
};

// The town places these handpicked encounters by the verge.
const TRANSIT_MONSTERS = [
  ['transit_puddle_wisp', 'Puddle Wisp', 'wisp', '#94d7df', 8, 'puddle_wisp',
    'A cool blue glimmer that skims puddles in the shade.', { id: 'vial', min: 1, max: 2, weight: 12 }],
  ['transit_lantern_moth', 'Lantern Moth', 'insect', '#d9a857', 12, 'lantern_moth',
    'An amber-winged moth drawn to the glow of the streetlamps.', { id: 'pandan_leaves', min: 1, max: 3, weight: 12 }],
  ['transit_verge_boar', 'Verge Boar', 'beast', '#81624c', 20, 'verge_boar',
    'A mud-spattered boar rooting under the rain trees.', { id: 'raw_boar_meat', weight: 18 }],
];

export const NPCS = {};
for (const id of [...MONSTER_IDS, ...EXTRA_MONSTER_IDS, ...MORE_MONSTER_IDS, ...BESTIARY_MONSTER_IDS, ...WILDLIFE_MONSTER_IDS]) NPCS[id] = _mobs[id];
for (const m of MONSOON_MONSTERS) {
  const mob = makeMob(m.id, m.name, m.sprite, m.color, m.level, m.zone, false, m.id);
  mob.noDice = true;
  mob.habitat = m.habitat;
  mob.monsoon = true;
  mob.lootRank = '';
  mob.groundMove = MONSOON_MOVES[m.shape];
  mob.examine = `${m.lore} (level ${m.level})`;
  NPCS[m.id] = mob;
}
for (const m of PARADE_MONSTERS) {
  const mob = makeMob(m.id, m.name, m.sprite, m.color, m.level, m.zone, false, m.id);
  mob.noDice = true;
  mob.habitat = m.habitat;
  mob.parade = true;
  mob.lootRank = '';
  mob.groundMove = paradeMove(m.id);
  mob.alwaysDrop.push({ id: PARADE_BY_NPC.get(m.id).light });
  mob.examine = `${m.lore} (level ${m.level})`;
  NPCS[m.id] = mob;
}
// A high combat level should not produce similarly huge piles of supplies.
// Build the ordinary drop table at workshop tiers before applying exact
// combat stats. The shared health and damage scaling below still runs once.
for (const [i, m] of SUMMIT_MONSTERS.entries()) {
  const tier = 455 + i * 15;
  const mob = makeMob(m.id, m.name, m.sprite, m.color, tier, m.zone, false, m.id);
  const progress = (m.level - 4950) / (99999 - 4950);
  const power = { single: .90, blast: 1.05, tracking: .98, nova: 1.12 }[m.groundMove.pattern];
  Object.assign(mob, statsFor(m.level), {
    tierLevel: tier, level: m.level, noDice: true, lootRank: '', summitGround: m.ground,
    habitat: m.habitat, artFamily: m.art, fieldTint: m.tint, groundMove: m.groundMove,
    maxHit: Math.round((460 + 950 * Math.sqrt(progress)) * power),
    attackSpeed: m.groundMove.pattern === 'single' ? 4 : m.groundMove.pattern === 'nova' ? 6 : 5,
    respawn: 12, wander: 1, examine: `${m.lore} (level ${m.level})`,
  });
  mob.dropTable.push({ id: HIGH_TIERS[Math.floor(i / 3) % HIGH_TIERS.length].material, weight: 9 });
  NPCS[m.id] = mob;
}
for (const [id, name, sprite, color, level, family, examine, drop] of TRANSIT_MONSTERS) {
  const def = makeMob(id, name, sprite, color, level, 'Transit Road, Nee Soon Camp', false, family);
  def.wander = 2;
  def.noDice = true;
  def.examine = `${examine} (level ${level})`;
  def.dropTable.push(drop);
  NPCS[id] = def;
}
for (const id of ALL_BOSS_IDS) {
  const b = BOSS_DEFS[id];
  if (BOSS_REWARDS[id]) b.trophyDrops = BOSS_REWARDS[id];
  const crests = AWORTHY_CREST_REWARDS[id];
  if (crests) (b.victoryDrops ||= []).push({ id: AWORTHY_CREST, qty: crests });
}
// A fixed reward alongside any crests, outside the boss's weighted hoard.
for (const { boss, material } of HIGH_TIERS) {
  (BOSS_DEFS[boss].victoryDrops ||= []).push({ id: material, qty: 1 });
}
for (const id of ALL_BOSS_IDS) NPCS[id] = BOSS_DEFS[id];
Object.assign(NPCS, TOWNSFOLK, OVERSEAS_RESIDENTS);
Object.assign(NPCS, REGION_GIVER_DEFS);   // the region quest givers (regionQuests.js)
for (const [id, r] of Object.entries(TOWN_RESIDENTS)) {
  NPCS[id] = { name: r.name, level: 0, attackable: false, role: 'dialogue', noDice: true, examine: r.examine,
    dialogue: r.contact ? 'region' : id, localDialogue: r.contact ? id : undefined, townRoutine: r.routine, townRemark: r.remark, roomy: r.roomy };
}

// Stretched levels: the old ladder (1 to ~450) packed neighbouring areas only a
// few levels apart. Above level 15 a monster's level now climbs much faster,
// 15 + (L - 15)^1.4 (e.g. 30 -> 59, 100 -> 518, 200 -> 1509, 450 -> ~4950), and
// its fighting stats grow with it. Keep the original tierLevel for habitats,
// supplies and other non-equipment rewards.
export const STRETCH_FROM = 15;
export const stretchLevel = (l) => (l <= STRETCH_FROM ? l : Math.round(STRETCH_FROM + Math.pow(l - STRETCH_FROM, 1.4)));
for (const d of Object.values(NPCS)) {
  if (!d.attackable || !d.level || d.tierLevel) continue;
  const old = d.level, lvl = stretchLevel(old);
  d.tierLevel = old;
  if (lvl === old) continue;
  const r = lvl / old;
  d.level = lvl;
  for (const k of ['maxHp', 'attack', 'strength', 'defence', 'maxHit']) if (typeof d[k] === 'number') d[k] = Math.max(1, Math.round(d[k] * r));
  if (typeof d.examine === 'string') d.examine = d.examine.replace(`(level ${old})`, `(level ${lvl})`);
}

// Fit only the original ladder to 9,999. Appending Summit bosses must
// leave old lairs, their recommended levels and loot thresholds intact.
{
  // The starter bosses keep their own levels: counting them in would move every other boss.
  for (const d of Object.values(NPCS)) if (d.starter && !d.ladderLevel) d.ladderLevel = d.level;
  const bosses = Object.values(NPCS).filter((d) => d.boss && d.attackable && d.level && !d.ladderLevel);
  const lo = Math.min(...bosses.map((d) => d.level)), hi = Math.max(...bosses.map((d) => d.level));
  for (const d of bosses) {
    const old = d.level;
    const k = hi > lo ? 1 + (BASE_BOSS_TOP / hi - 1) * (old - lo) / (hi - lo) : 1;
    const lvl = Math.min(BASE_BOSS_TOP, Math.round(old * k));
    d.ladderLevel = lvl;
    if (lvl === old) continue;
    const r = lvl / old;
    d.level = lvl;
    for (const s of ['maxHp', 'attack', 'strength', 'defence', 'maxHit']) if (typeof d[s] === 'number') d[s] = Math.max(1, Math.round(d[s] * r));
    if (typeof d.examine === 'string') d.examine = d.examine.replace(`(level ${old})`, `(level ${lvl})`);
  }
}

// Register after fitting the Singapore ladder. The other maps have their own
// spawn lists, so these never enter Singapore's field rolls, lairs or Slayer
// jobs. The common equipment, siege, hit and HP rules below apply once.
const overseasBossIds = [];
for (const [id, m] of Object.entries(OVERSEAS_CREATURES)) {
  const { name, sprite, color, level, zone } = m;
  const outpost = level > BASE_BOSS_TOP;
  const tier = outpost ? 460 + Math.floor((level - 10000) / 2500) * 10 : level;
  const def = m.boss
    ? makeBoss(id, name, sprite, color, level, zone, level < 60 ? 1.75 : outpost ? 2.5 : 2.1, tierGear(tier, 1), tier)
    : makeMob(id, name, sprite, color, level, zone, false, id);
  NPCS[id] = Object.assign(def, {
    country: m.country, family: id, tierLevel: tier, examine: m.lore + ' (level ' + level + ')',
  });
  if (!m.boss) continue;
  overseasBossIds.push(id);
  def.armourType = bossTypeFor(def, id);
  def.wander = 0;
  def.starter = level < 60;
  def.specialEvery = outpost ? 7 : 9;
  def.ability = BOSS_ABILITIES[id] = m.ability;
  BOSS_MECHANICS[id] = { type: ['nova', 'ring', 'rain', 'quake'].includes(m.ability.hazards[0]) ? 'circle' : 'cast', name: m.ability.name };
  const prize = supplyAtLevel(m.prize, lootTier(level, true));
  def.victoryDrops = [{ id: prize, qty: 1 + Math.floor(tier / 250) }];
  if (outpost) {
    // Keep the highlands on the same life curve and player damage cap as
    // the late Singapore bosses. Each outpost awards its own trophy.
    const progress = (level - BASE_BOSS_TOP) / (FIRST_SUMMIT_CEILING - BASE_BOSS_TOP);
    def.maxHp = Math.round(def.maxHp * (1.12 + .27 * progress));
    def.summitLife = summitLifeScale(level);
    def.maxHit = Math.round(1500 + 1300 * Math.min(1, progress) + 620 * Math.max(0, progress - 1));
    def.victoryDrops.push({ id: AWORTHY_CREST, qty: 1 + Math.floor((tier - 460) / 60) });
    def.trophyDrops = OUTPOST_REWARDS[id];
  }
}

// Build equipment only after stretching monster levels and fitting the boss
// ladder. Supplies can be reduced to fit. Field encounters inherit
// the finished tables, including the correct fieldwork counterparts.
// Loot and source guides span all countries. Keep Singapore's spawn list local.
export const SIGNATURE_BOSS_IDS = [...ALL_BOSS_IDS, ...overseasBossIds];
fitBossRewards(SIGNATURE_BOSS_IDS, NPCS, minimumDropLevel);
// Use the same level cap as the equipment roll. Early encounters below the
// first harvest tier keep their ordinary supplies.
for (const [id, count] of suppliesLength) {
  const extra = NPCS[id]?.dropTable.slice(count);
  if (extra?.length) specialties.set(id, extra);
}
suppliesLength.clear();
function addHarvest(mob) {
  const limit = lootTier(mob.level);
  const harvest = MONSOON_COLLECTIONS.findLast(c => c.tier <= limit);
  if (harvest) mob.dropTable.push({ id: harvest[mob.groundMove.material], weight: 12, min: 1, max: 2 });
}
for (const d of Object.values(NPCS)) {
  if (!d.attackable || d.boss) continue;
  if (d.monsoon) addHarvest(d);
  d.dropTable = monsterTable(d);
}
for (const [index, id] of SIGNATURE_BOSS_IDS.entries()) {
  const b = NPCS[id];
  if (b.trophyDrops) b.trophyDrops = b.trophyDrops.filter(drop => minimumDropLevel(drop.id, true) <= b.level);
  if (b.victoryDrops) b.victoryDrops = b.victoryDrops.filter(drop => minimumDropLevel(drop.id, true) <= b.level);
  const lvl = b.tierLevel, level = lootTier(b.level, true);
  const metal = gearAtLevel('bronze_sword', level).split('_')[0];
  const arrow = lvl < 50 ? 'mithril_arrow' : lvl < 90 ? 'adamant_arrow' : 'rune_arrow';
  const specialCount = (b.trophyDrops?.length || 0) + encounterClassEquipment(id).length + encounterSignatureDrops(id).length;
  const shared = [
    { id: 'shortbow', weight: 28 },
    { id: arrow, min: 60, max: 200, weight: 8 },
    ...outfit(HIDE, 3),
    { id: 'bronze_dagger', weight: 12 },
    { id: 'leather_whip', weight: 19 }, ...outfit(DANCE, 2),
    { id: 'longbow', weight: 8 }, { id: 'apprentice_wand', weight: 6 }, { id: 'novice_tome', weight: 4 },
    { id: 'staff', weight: 10 }, ...outfit(ROBES, 3),
    { id: lvl < 60 ? 'death_rune' : 'blood_rune', min: 40, max: 150, weight: 8 },
    { id: 'chaos_rune', min: 60, max: 200, weight: 6 },
    { id: 'nature_rune', min: 20, max: 80, weight: 5 },
    ...PROFESSION_GEAR.map((w) => ({ id: `${metal}_${w}`, weight: 2, collection: false })),
    { id: seedFor(lvl), min: 2, max: 5, weight: 8 },
  ];
  const table = balanceBossEquipment(equipmentTable(b.dropTable, level), equipmentTable(shared, level), metal, index, specialCount);
  b.dropTable = withWorkshopDrops(table, level);
}

// The reworked skills (free basics, a free class defence on C, Second Wind
// on a cooldown instead of adrenaline) let players last about 40% longer
// against a boss, so every boss hits BOSS_DAMAGE_MULT times harder to keep
// boss fights as tense as they were. Signature moves follow (they're worked
// out from the boss's max hit) but still never take more than 40% of your life.
export const BOSS_DAMAGE_MULT = 1.8;   // was 1.3: the owner wanted bosses to hit harder still
for (const d of Object.values(NPCS)) {
  if (!d.boss || !d.attackable || !d.maxHit || d.bossDamageScaled) continue;
  d.bossDamageScaled = true;
  d.maxHit = Math.max(1, Math.round(d.maxHit * BOSS_DAMAGE_MULT));
}

// Player damage now always lands and grows in a straight line with level, while
// gear keeps adding power, so a level-matched fighter killed high-level monsters
// in ~8 hits against ~30-40 low down. Monster HP above level 40 is scaled up to
// keep kills around 30 hits all the way: x1 at level 40 rising to x4 by level 350
// (bosses have their own authored fight-length tuning below).
export const HP_SCALE_FROM = 40, HP_SCALE_TO = 350, HP_SCALE_MAX = 4;
// The workshop tiers (#1062: Sunstone gear at level 500 up to Aurora at 900)
// kept adding power long past Eternal gear's level 300, and life didn't follow:
// a level 1,000 fighter in Aurora gear dealt 1.9-4.3 times the damage of one in
// Eternal gear (by class), killed monsters of its level in a sixth to a half of
// the time a level 100 one took (tests/late-damage.test.mjs), and beat
// level-matched bosses in 8-15 seconds instead of minutes (elements-sieges).
// Life rises again with those tiers, eased (log-log) from x1 at level
// WORKSHOP_LIFE_FROM to its full share at WORKSHOP_LIFE_TO, and stays there past
// the last tier. Bosses take a bigger share: a typical build's refining and
// enchant lines grow with the item's level, and real boss fights sped up 5-9
// times against the 2-4 times on a dummy.
export const WORKSHOP_LIFE_FROM = 400, WORKSHOP_LIFE_TO = 1000, WORKSHOP_LIFE = 4.4, WORKSHOP_BOSS_LIFE = 9;
export const workshopLife = (lvl, max = WORKSHOP_LIFE) =>
  Math.pow(max, Math.min(1, Math.max(0, Math.log((lvl || 1) / WORKSHOP_LIFE_FROM) / Math.log(WORKSHOP_LIFE_TO / WORKSHOP_LIFE_FROM))));
export const monsterHpScale = (lvl) => 1 + (HP_SCALE_MAX - 1) * Math.min(1, Math.max(0, (lvl - HP_SCALE_FROM) / (HP_SCALE_TO - HP_SCALE_FROM)));
for (const d of Object.values(NPCS)) {
  if (!d.attackable || !d.maxHp || d.boss || d.hpScaled) continue;
  d.hpScaled = true;
  d.maxHp = Math.round(d.maxHp * monsterHpScale(d.level) * workshopLife(d.level));
}

// Boss fights last about 3-4 minutes solo, at every level. A boss's life is its
// base life above times bossSiegeScale (stored as `siege`), set from real fights
// measured headlessly (tools/balance/bossfight.mjs: auto battle against the
// level-matched boss, mechanics and signature moves live, food in the bag) with
// a typical build for each level. #467 had set it from damage into a dummy, which
// leaves out the boss's armour, its mechanics, dodging and healers: real fights
// ran 6-18 minutes below level 200 and 4-9 above (owner: "way too long"). It is
// eased between the anchor levels below (log-log): under 1 for the early bosses,
// whose base life was already too much, a siege of x8-10 from level 360, then
// rising gently with the gear and perks that keep growing out there.
// Rewards follow the effort: the kill XP is worth its whole life already, and the
// boss XP bonus, coin and rune hoard and upgrade materials grow (or shrink) by
// the same factor (see Game.rollDrops and killNpc), so they come as fast per
// minute; one-off drops (gear, the signature weapon) stay per kill.
export const BOSS_SIEGE = [[81, 0.25], [107, 0.42], [140, 1.2], [190, 1.4], [250, 2.2], [360, 9], [1200, 9.8], [4000, 12.8], [10000, 18]];
export function bossSiegeScale(level) {
  const l = level || 1, pts = BOSS_SIEGE;
  if (l <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [l0, s0] = pts[i - 1], [l1, s1] = pts[i];
    if (l <= l1 || i === pts.length - 1) return s0 * Math.pow(s1 / s0, Math.log(l / l0) / Math.log(l1 / l0));
  }
  return pts[pts.length - 1][1];
}
// The starter bosses' base life is made for the big bosses: with only the siege
// their fights ran 5-12 minutes against the early builds. Their life is cut to
// this share as well (eased in a straight line between the anchor levels) for
// fights of about one to two and a half minutes, measured like the rest
// (tests/starterbosses.test.mjs). Their siege itself stays, so a first boss pays
// like the other early bosses, and auto battle gives it as long to fall.
export const STARTER_LIFE = [[10, 0.13], [30, 0.17], [59, 0.5]];
export function starterLifeShare(level) {
  const pts = STARTER_LIFE, l = Math.max(pts[0][0], Math.min(pts[pts.length - 1][0], level || 1));
  for (let i = 1; i < pts.length; i++) {
    const [l0, s0] = pts[i - 1], [l1, s1] = pts[i];
    if (l <= l1) return s0 + (s1 - s0) * (l - l0) / (l1 - l0);
  }
  return pts[pts.length - 1][1];
}
for (const d of Object.values(NPCS)) {
  if (!d.boss || !d.attackable || !d.maxHp || d.siege) continue;
  d.siege = bossSiegeScale(d.level);
  d.maxHp = Math.round(d.maxHp * d.siege * (d.starter ? starterLifeShare(d.level) : 1) * workshopLife(d.level, WORKSHOP_BOSS_LIFE));
}

// Smaller numbers: above level 100 a monster's life is divided by its level /
// 100 (`hpScale`: x10 smaller at level 1,000, x100 at 10,000), and every hit the
// player lands on it is divided by the same amount (see the player*VsNpc helpers
// in combat.js). Fights take exactly as many hits as before; the numbers on the
// screen just stay in the hundreds and thousands instead of the millions.
export const NUMBER_SCALE_FROM = 100;
export const hpScaleFor = (level) => Math.max(1, (level || 1) / NUMBER_SCALE_FROM);
// Apply once to the final species health, including the first town and
// fixed encounters. Field forms, champions, rematches and Gate waves inherit
// that change. Keep the damage divisor, hit strength and reward rolls separate.
// Champions inherit the species multiplier. Gate bosses inherit the wave
// monster's life, so both paths need the same increase.
export const ENCOUNTER_HP_MULT = 1.20;
export const ENCOUNTER_LIFE = 1.5 * ENCOUNTER_HP_MULT;
export const BOSS_LIFE = 1.35 * ENCOUNTER_HP_MULT;
for (const d of Object.values(NPCS)) {
  if (!d.attackable || !d.maxHp || d.hpScale) continue;
  d.hpScale = hpScaleFor(d.level);
  const life = Math.max(1, Math.round(d.maxHp / d.hpScale));
  d.maxHp = Math.ceil(life * (d.boss ? BOSS_LIFE : ENCOUNTER_LIFE));
  if (d.summitLife) d.maxHp = Math.round(d.maxHp * d.summitLife);
}

// Everything the bestiary lists, including local encounters outside the procedural pools.
const ALL_MONSTER_IDS = [...MONSTER_IDS, ...EXTRA_MONSTER_IDS, ...MORE_MONSTER_IDS, ...BESTIARY_MONSTER_IDS, ...TRANSIT_MONSTERS.map(([id]) => id), ...WILDLIFE_MONSTER_IDS];
// Each boss's armour type (bossTypes.js), carried into its scaled copies.
for (const id of ALL_BOSS_IDS) NPCS[id].armourType = bossTypeFor(NPCS[id], id);
export const FIELD_MONSTER_IDS = ALL_MONSTER_IDS.map((id, i) => fieldMonster(NPCS[id], id, i)).map((def) => {
  if (NPCS[def.id]) throw new Error(`Encounter ID already exists: ${def.id}`);
  NPCS[def.id] = def;
  return def.id;
});
// Keep retired lair definitions for saved trophies, pets, and their artwork.
export const FIELD_BOSS_IDS = ALL_BOSS_IDS.filter(id => !NPCS[id].monsoon && !NPCS[id].parade && !NPCS[id].summit).map((id, i) => fieldBoss(NPCS[id], id, i, ITEMS)).map((def) => {
  NPCS[def.id] = def;
  BOSS_ABILITIES[def.id] = def.ability;
  BOSS_MECHANICS[def.id] = def.fieldMechanic;
  return def.id;
});
// Each of the regional additions has a single painting and home.
ALL_MONSTER_IDS.push(...FIELD_MONSTER_IDS, ...MONSOON_MONSTERS.map(m => m.id), ...PARADE_MONSTERS.map(m => m.id),
  ...SUMMIT_MONSTERS.map(m => m.id));
export { MONSTER_IDS, BOSS_IDS, EXTRA_MONSTER_IDS, EXTRA_BOSS_IDS, ALL_MONSTER_IDS, ALL_BOSS_IDS, MORE_MONSTER_IDS, MORE_BOSS_IDS };
export { BESTIARY_MONSTER_IDS, BESTIARY_BOSS_IDS, STARTER_BOSS_IDS };

// The same scaling as a native monster of this level. Rebuild from the
// underlying tier: multiplying an adult's finished stats by a ratio would
// give starter creatures adult toughness and apply HP compression twice.
const fieldIndex = new Map(FIELD_MONSTER_IDS.map((id, i) => [id, i]));
const localTables = new Map();
export function monsterAtLevel(id, level, zone) {
  const base = getNpc(id);
  if (base.boss || !base.attackable) return base;
  if (base.level === level && base.zone === zone) return base;
  const parent = base.fieldParent || id, d = getNpc(parent);
  const tier = level <= STRETCH_FROM ? level : Math.round(STRETCH_FROM + (level - STRETCH_FROM) ** (1 / 1.4));
  const stats = statsFor(tier);
  for (const k of ['maxHp', 'attack', 'strength', 'defence', 'maxHit']) {
    stats[k] = Math.max(1, Math.round(stats[k] * level / tier));
  }
  const hpScale = hpScaleFor(level);
  stats.maxHp = Math.ceil(Math.round(Math.round(stats.maxHp * monsterHpScale(level) * workshopLife(level)) / hpScale) * ENCOUNTER_LIFE);
  const def = { ...d, ...stats, hpScale, level, tierLevel: tier, zone,
    respawn: Math.min(18, Math.round(10 + tier / 40)),
    examine: d.examine.replace(/\(level \d+\)/, '(level ' + level + ')'),
    alwaysDrop: [{ id: boneForTier(tier) }, ...d.alwaysDrop.slice(1)] };
  // Many local species share a table. Only distinct family drops need
  // separate copies of the full equipment ladder.
  const key = level + ':' + (specialties.has(parent) || d.monsoon ? parent : TACKLE_DROPS[d.family] ? d.family : '');
  if (!localTables.has(key)) {
    def.dropTable = dropsFor(tier, d.family);
    if (specialties.has(parent)) def.dropTable.push(...specialties.get(parent));
    if (d.monsoon) addHarvest(def);
    localTables.set(key, monsterTable(def));
  }
  def.dropTable = localTables.get(key);
  return base.fieldParent ? fieldMonster(def, parent, fieldIndex.get(id)) : def;
}

export function getNpc(id) {
  const npc = NPCS[id];
  if (!npc) throw new Error(`Unknown npc id: ${id}`);
  return npc;
}
