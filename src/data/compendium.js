// The Compendium: a player's encyclopedia of how the game works, shown as a
// section of the Codex window (src/ui/compendiumui.js draws it). Chapters hold
// short articles; each article has a title, a one-line summary and a body.
//
// A body is a list of blocks:
//   'text'                       a paragraph; **bold**, and [[article-id]] or
//                                [[article-id|words]] for a link to another article
//   { list: [...] }              a list of marked-up strings or { text, icon } items
//   { heading: 'text' }          a subsection heading
//   { keys: [[key, what], ...] } a table of keys and what they do
//   { table: { head, rows } }    a table (plain cells)
//   { tip: 'text' }              a note in a box
//   () => block                  worked out when the article is drawn
// `see` names related articles (tap to jump); inline links are added to it.
//
// Every number either comes straight from the game's own tables (the *Rows
// functions below build the tables from them, so they keep in step when
// something is retuned) or matches a constant in the module named beside it.
// Kept free of the DOM so the tests can check it headlessly.
import { trainingBand } from './trainingBands.js';
import { CHRISTMAS_COLLECTIONS, CHRISTMAS_TITLE } from './christmas.js';
import { PARADE_LIGHTS, PARADE_PAGE, PARADE_ROUTE, PARADE_TITLE } from './parade.js';
import { LANTERN_COLLECTIONS } from './lanternMarket.js';
import { fieldGearId } from './fieldMaterials.js';
import { CRAFT } from './crafting.js';
import { MONSOON_BOSSES } from './monsoonHunts.js';
import { MONSOON_COLLECTIONS, MONSOON_PATCHES } from './monsoonTrades.js';
import { CLASS_TECHNIQUE_SHORTCUT, KEYBOARD_GROUPS } from './keyboard.js';
import { TACKLE, FISH_CAST_TICKS } from './fishingWaters.js';
import { ATTRS, ATTR_NAMES, attrForMode } from '../game/attributes.js';
import { CLASSES, CLASS_BY_ID, classWeaponNames, WEAPON_TYPE_NAMES, ARMOUR_FAMILY, ARMOUR_FAMILIES, CLEAVE_SHARE, classGatheringRate, classProductionXpRate } from './classes.js';
import { DEBUFFS } from '../game/debuffs.js';
import { ITEMS, getItem, TWO_HANDED_TYPES, QUIVER_BOW_TYPES, FREE_HAND_TYPES } from './items.js';
import { WORKSHOP_DROP_SHARE, GEAR_RETENTION, gearRetention, minimumDropLevel } from './dropEquipment.js';
import { AWORTHY_CRAFT_LEVEL, AWORTHY_WEAR_LEVEL, HIGH_TIERS } from './aworthyEquipment.js';
import { ALL_MONSTER_IDS, ALL_BOSS_IDS, getNpc, MONSTER_RANKS, monsterRank, RANK_LOOT_ROLLS, RARE_DROP_TABLE, stretchLevel } from './npcs.js';
import { RACES, WEAPON_VS_RACE, RACE_BONUS } from './races.js';
import { ELEMENTS, SPELLS, ELEMENT_MATCHUP } from './magic.js';
import { PRAYERS, BLESSING_SLOT_LADDER, FAITH_BASE, FAITH_GAIN, burstPower, STACK_SHARE, STACK_CAP } from './prayers.js';
import { SKILLS, SKILL_BY_ID } from './skills.js';
import { RECLAIM_SITES } from './freeganism.js';
import { LANDINGS, SAILING_FINDS } from './islandlife.js';
import { CARE_ACTIONS, CARE_MATCH_BONUS, FAMILY_CHAPTERS, PARENTING_MILESTONES } from './parenting.js';
import { SKILL_HOURS, GOLDEN_HOUR_XP } from './skillhours.js';
import { SKILL_UNLOCKS, UNLOCK_LEVELS, UNLOCK_TOP_MULT, GATHER_CONSUMABLES } from './unlocks.js';
import { MAX_LEVEL, LIFE_MAX_LEVEL, towardTop } from './xp.js';
import { resourceLevel, workshopLevel } from './resourcelevels.js';
import { STATIONS, MRT_FARE } from './transport.js';
import { CLUE_TIERS } from './clues.js';
import { QUESTS } from './quests.js';
import { REGION_LINES } from './regionQuests.js';
import { SLAYER_REWARDS, SLAYER_DMG, SLAYER_LOOT, SLAYER_HELM_DMG, SLAYER_FULL_LEVEL } from './slayer.js';
import { EVENT_KINDS, EVENT_GAP, WEEKLY_TASKS } from './worldevents.js';
import { BOSS_MECHANICS, MECH_KINDS } from './bossMechanics.js';
import { BOSS_TYPES } from './bossTypes.js';
import { SIGNATURE_DROP_CHANCE } from './bossWeapons.js';
import { CLASS_EQUIPMENT_DROP_CHANCE } from './classEquipment.js';
import { CHAMPION_GEAR_DROP_CHANCE } from './championGear.js';
import { CHAMPION_ACCESSORY_DROP_CHANCE, CHAMPION_WARD_CHANCE, DROP_QUALITY_TIERS, combatDropChance, lootUnlock } from './combatDrops.js';
import { ALTAR_XP_MULT } from './bones.js';
import { ADREN_PER_HIT, ADREN_PER_HURT, THRESHOLD_COST, ULTIMATE_COST, LIFE_COST_FLOOR, AWORTHY_RESOLVE, CLASS_TECHNIQUE_LEVEL } from './abilities.js';
import { MASTERY_RANKS, MAX_ENCHANTS, ENCHANT_LABELS, enchantCost, BATTLE_CAP_RANK, KILL_XP, KILL_MULT } from '../game/mastery.js';
import { QUALITY, QUALITY_ORDER, QUALITY_RULES, RARITY, NORMAL_GEAR_SKIP } from '../game/loot.js';
import { MAX_REFINE, refineGain } from '../game/refine.js';
import { FEED_CAP_RANK } from '../game/materials.js';
import { QUALITY_MULT, SACRIFICE_XP, WARD_CHANCE } from '../game/salvage.js';
import { SHRINE_TRACKS, shrineCost } from '../game/shrine.js';
import { GOODS_RATE } from '../game/offerings.js';
import {
  FOCUS_MAX_MS, unattendedMs, TIRED_MULT, RESTED_MULT, RESTED_RATE, RESTED_CAP_MS,
  GRAVE_TICKS, GRAVE_COIN_SHARE, GRAVE_STACKS, GRAVE_FEE_SHARE, GRAVE_FEE_MIN,
} from '../game/playbalance.js';
import { GATE_MODS, GATE_XP, CREST_LEVEL, BOSS_EVERY, MILESTONE_EVERY, SECOND_CHAMPION_FROM, THIRD_CHAMPION_FROM } from '../game/waves.js';
import { HOME_PRICE, HOME_UPGRADES } from '../game/home.js';
import { STALL_RENT, VIP_LEVEL, ORDER_BY_ID } from './hawkering.js';
import { LANDMARKS, BACK_LANE_LEVEL, COLLECTOR_LEVEL, SILVER_STEP, SILVER_MAX, MARKET_OFF_STEP, MARKET_OFF_MAX } from './economy.js';
import { GLYPH_KINDS, GLYPH_TIERS, POWER_CAP, SECOND_SOCKET_LEVEL } from './enchanting.js';
import { EMPYREAN_LEVEL } from './tooltiers.js';
import { APIARIES } from './beekeeping.js';
import { FARMS } from './kampongkeeping.js';
import { GADGET_KINDS, GRADES } from './tinkering.js';
import { CHI, MONK_DODGE } from '../game/monk.js';
import { PRIEST } from '../game/priest.js';
import { ZEALOT, HOLY_FIRE } from '../game/zealot.js';
import { BOSS_PET_RATE, BOSS_PET_FLOOR, SKILL_PET_RATE } from '../game/pets.js';
import { MASTERY_TIERS, CONTRACT_COUNT } from '../game/culling.js';
import { CHAMPION_CHANCE } from '../game/npc.js';
import { ARMOUR, WEAPON, SOURCE, PIERCE, BLOW_REDUCTION, COUNTER_BOOST, OPEN_BOOST,
  FOLLOW_MS, FOLLOW_BOOST, PART_COSTS, breakPair } from '../game/bossPartRules.js';
import {
  CRIT_MULT, MEGA_CRIT_MULT, MEGA_CRIT_CHANCE, AVG_CRIT_MULT, critChanceFactor, critMultiplier, expectedCritMultiplier,
  WEAKNESS_BONUS, ARMOUR_TIERS, ARMOUR_CAP, OFFHAND_SHARE,
} from '../game/combat.js';
import {
  CIRCLE_TICKS, ADDS_TICKS, HEAL_EVERY,
  HEAL_FRAC, HEAL_CAP, CAST_TICKS, CAST_HIT, MECH_FIRST_TICKS, MECH_EVERY_TICKS,
} from '../game/bossmech.js';
import { TICK_MS, AUTOSAVE_TICKS, DAY_CYCLE_MS, RESPAWN_TICKS } from '../config.js';
import { BESTIARY_SPECIES, BESTIARY_BOSSES, BESTIARY_FORMS } from './bestiary.js';
import { STORY_NAME, CHAPTERS as STORY_CHAPTERS, RAID_TICKS, RANSACK_TICKS, RAIDERS } from './story.js';
import { LORE, LORE_SETS, LORE_DROP_PER_MIL, LORE_DROP_PER_MIL_BIG, GUARDIAN_ITEM, STORY_SET_REWARD } from './lore.js';
import { CONSEQUENCES } from './consequences.js';
import { MORAL_EVENTS, BLESS_MS, BLESS_XP } from './moralEvents.js';
import { ALIGN_TIERS } from './alignment.js';
import { REP_RANKS, REP_GAIN, REP_FLOOR, REP_CAP } from '../game/reputation.js';
import { FRESH_MS, REMARK_EVERY, REMARK_RANGE } from '../game/memory.js';
import { HOLD_TICKS } from '../game/npclife.js';
import {
  STREAK_STEP, STREAK_TIERS, STREAK_XP_STEP, STREAK_GAP_TICKS, LUCKY_RATE, LUCKY_STREAK_BONUS,
  CONTRACT_COUNT as GATHER_CONTRACTS, CONTRACT_STREAK_STEP, CONTRACT_SKILLS,
} from '../game/gathering.js';
import { CAST_TICKS as TP_CAST_TICKS, TOWN_COOLDOWN_TICKS, COMBAT_LOCK_TICKS, TOWN_KEY, GRAVE_KEY } from '../game/teleports.js';
import { REWARD_COINS_EACH, REWARD_COINS_MIN, REWARD_COINS_MAX, REWARD_LAMPS } from '../game/discovery.js';

// ---------------- Little helpers for the numbers ----------------
import { AOrAn } from '../core/utils.js';
import { SMITH, ROUNDS_PER_BAR } from './smithing.js';
import { SHOPS } from './shops.js';
import { HYBRIDS, ORCHIDS, CROSS_SEEDLINGS, KEIKI_CHANCE } from './orchids.js';
import { WAU_KITES, KITE_FLIGHTS, FESTIVAL_EVERY } from './wau.js';
import { SONGBIRDS, cagesAt } from './songbirds.js';
import { ROUND_SPEND, SPECIAL_CHANCE, INCENDIARY_SHARE, SHOCK_SHARE, FROST_SLOW_TICKS } from '../game/rounds.js';
// One number formatter for them all: toLocaleString makes a new one at every
// call, and the tables below format a few thousand numbers as the game loads.
const EN_GB = new Intl.NumberFormat('en-GB');
const pct = (x, dp = 0) => `${EN_GB.format(Math.round(x * 100 * 10 ** dp) / 10 ** dp)}%`;
const num = (n) => EN_GB.format(Number(n));
const secs = (ticks) => {
  const s = ticks * TICK_MS / 1000;
  return s >= 60 && s % 60 === 0 ? `${s / 60} minute${s === 60 ? '' : 's'}` : `about ${Math.round(s * 10) / 10} seconds`;
};
const mins = (ms) => {
  const m = ms / 60000;
  return m >= 60 ? `${Math.round(m / 6) / 10} hours` : `${Math.round(m)} minutes`;
};
const sec = (ticks) => secs(ticks).replace(/^about /, '');   // "every 1.8 seconds", not "every about 1.8 seconds"
const oneIn = (p) => (p <= 0 ? '-' : p >= 0.1 ? pct(p) : `1 in ${num(Math.round(1 / p))}`);
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const weaponName = (t) => cap(WEAPON_TYPE_NAMES[t] || t);
const itemName = (id) => (ITEMS[id] ? getItem(id).name : id);
const DEBUFF_GROUPS = [
  ['damage', 'Damage over time and bursts'],
  ['control', 'Movement and attacks'],
  ['vulnerability', 'Damage taken and armour'],
];

// ---------------- Tables worked out from the game's data ----------------

/** The job classes, grouped by their primary damage attribute. */
export function classRows() {
  const STYLE = { melee: 'Melee', ranged: 'Ranged', magic: 'Magic', dance: 'Dance' };
  return ATTRS.flatMap((attr) => CLASSES.filter((c) => attrForMode(c.style) === attr).map((c) => [
    c.name, ATTR_NAMES[attr], STYLE[c.style], cap(classWeaponNames(c.id)),
    ARMOUR_FAMILIES[ARMOUR_FAMILY[c.id]]?.name || '-',
  ]));
}

/** Gear tiers and their wear levels, read from each tier's platebody. */
export function gearTierRows() {
  return Object.entries(ITEMS)
    .filter(([id, it]) => /^[a-z]+_platebody$/.test(id) && it.equip?.family === 'plate')
    .map(([, it]) => ({
      name: it.aworthy ? 'A-Worthy' : HIGH_TIERS.find((tier) => tier.key === it.highTier)?.name || it.name.replace(/ platebody$/, ''),
      lvl: Math.max(1, ...Object.values(it.equip.req || {})),
    }))
    .sort((a, b) => a.lvl - b.lvl)
    .map((t) => [t.name, num(t.lvl)]);
}

/** Mastery ranks: name, XP, the share of base stats it adds (world-boss ranks marked). */
export function masteryRankRows() {
  return MASTERY_RANKS.map((r) => [r.worldBoss ? `${r.name} (world bosses)` : r.name, num(r.xp), r.gain ? `+${pct(r.gain)}` : '-']);
}

/** The chance a gear drop reaches each quality, from QUALITY_RULES' ladder. */
export function qualityChance(source, key) {
  const r = QUALITY_RULES[source];
  const reach = (L) => (L <= 0 ? 1 : L <= r.from ? r.start : r.start * r.step ** (Math.min(15, L) - r.from));
  const i = QUALITY_ORDER.indexOf(key);
  const next = QUALITY_ORDER[i + 1];
  return reach(QUALITY[key].step) - (next ? reach(QUALITY[next].step) : 0);
}

/** Quality tiers: name, stat bonus, and its chance on a gear drop from each source. */
export function qualityRows() {
  return QUALITY_ORDER.map((k) => [QUALITY[k].label, `+${pct(QUALITY[k].gain)}`,
    oneIn(qualityChance('normal', k)), oneIn(qualityChance('champion', k)), oneIn(qualityChance('boss', k))]);
}

/** Drop rarity colours. */
export function rarityRows() {
  const WHAT = {
    common: 'Everyday drops; anything that is always dropped',
    rare: 'Gear, or worth 1,000 coins or more',
    epic: 'Worth 5,000 coins or more, gear from a boss, the rare drop table and clue scrolls',
    legendary: 'Worth 20,000 coins or more, and the best of the rare drop table',
  };
  return Object.entries(RARITY).map(([k, r]) => [r.label, WHAT[k] || '']);
}

/** Group field forms with their parent rank and leave plain species such
 *  as Wild boar out of the Wild rank, just as the loot roll does. */
export function monsterRankRows(game) {
  const groups = new Map(MONSTER_RANKS.map(rank => [rank, { kinds: new Map(), levels: [] }]));
  const populations = game?.regionalMonsters?.values() || [ALL_MONSTER_IDS.map(id => [id, getNpc(id)])];
  for (const kinds of populations) for (const [id, d] of kinds) {
    const group = d.attackable && groups.get(monsterRank(d));
    if (!group) continue;
    group.kinds.set(id, d);
    group.levels.push(d.level);
  }
  return MONSTER_RANKS.map(rank => {
    const { kinds, levels: lv } = groups.get(rank);
    if (!kinds.size) return null;
    const monsters = [...kinds.values()];
    const agg = monsters.filter(d => d.aggressive).length;
    const rolls = RANK_LOOT_ROLLS[rank] || 1;
    return [rank, num(monsters.length), `${num(Math.min(...lv))}–${num(Math.max(...lv))}`,
      agg === monsters.length ? 'All' : agg ? 'Some' : 'None',
      Number.isInteger(rolls) ? num(rolls) : `${Math.floor(rolls)}–${Math.ceil(rolls)}`];
  }).filter(Boolean);
}

/** Regions by the levels of the monsters that live there (lowest first). */
export function regionRows(game) {
  const regions = new Map();
  function include(name, count) {
    const band = trainingBand({ name });
    if (!band) return;
    const row = regions.get(name) || { ...band, n: 0, bosses: 0 };
    row.n += count;
    regions.set(name, row);
  }
  if (game?.regionalMonsters) {
    for (const [name, kinds] of game.regionalMonsters) include(name, kinds.size);
  } else {
    // Global search also works before the island is ready.
    for (const id of ALL_MONSTER_IDS) {
      const d = getNpc(id);
      if (d.attackable) include(d.zone, 1);
    }
  }
  for (const id of ALL_BOSS_IDS) {
    const row = regions.get(getNpc(id).zone);
    if (row) row.bosses++;
  }
  return [...regions].sort((a, b) => a[1].lo - b[1].lo || a[1].hi - b[1].hi)
    .map(([name, e]) => [name, e.lo === e.hi ? num(e.lo) : `${num(e.lo)}–${num(e.hi)}`, num(e.n), num(e.bosses)]);
}

/** MRT stations. */
export function mrtRows(game) {
  const stops = game?.world?.stations || STATIONS;
  return stops.map(s => s.codes ? [s.name, s.codes.join(' · '), s.preview ? 'Preview' : 'MRT'] : [s.name, '', 'Local link']);
}

/** Blessings: name, Prayer level, what it does, slots it takes. */
export function prayerRows() {
  return PRAYERS.map((p) => {
    const fx = [];
    if (p.str) fx.push(`+${pct(p.str)} melee damage`);
    if (p.def) fx.push(`+${pct(p.def)} Defence`);
    if (p.ranged) fx.push(`+${pct(p.ranged)} Ranged`);
    if (p.magic) fx.push(`+${pct(p.magic)} Magic`);
    if (p.crit) fx.push(`+${pct(p.crit)} crit chance`);
    if (p.protect) fx.push(`stops ${pct(p.protect)} of damage taken`);
    return [p.name, num(p.level), fx.join(', '), num(p.slots || 1)];
  });
}

/** Spells: element, Magic level, what its element does, and the races it bites into and is resisted by.
 *  The Priest's and the Zealot's own elements say whose they are. */
export function spellRows() {
  const races = (ids) => ids.map((r) => RACES[r]?.name || r).join(', ') || '-';
  return SPELLS.map((s) => [`${ELEMENTS[s.element].icon} ${s.name}${s.cls ? ` (${CLASS_BY_ID[s.cls].name} only)` : ''}`, num(s.level), ELEMENTS[s.element].effect,
    races(ELEMENTS[s.element].strong), races(ELEMENTS[s.element].weak)]);
}

/** Races and the weapon types strong against each. */
export function raceRows() {
  return Object.entries(RACES).map(([rid, r]) => [`${r.icon} ${r.name}`,
    Object.entries(WEAPON_VS_RACE).filter(([, m]) => m.strong.includes(rid)).map(([w]) => weaponName(w)).join(', ')]);
}

/** Monster armour by kind. */
export function armourRows() {
  const WHO = { none: 'Slimes, wisps, jellyfish', light: 'Birds, bats, insects, rodents, plants, monkeys, hounds, ghosts', medium: 'Beasts, people, spiders, snakes, undead, demons', heavy: 'Reptiles, scorpions, drakes', armoured: 'Golems, crabs, turtles' };
  return Object.entries(ARMOUR_TIERS).map(([k, v]) => [cap(k), pct(v), WHO[k] || '']);
}

/** Boss armour types: type, what it does, how to beat it, how many bosses wear it. */
export function bossTypeRows() {
  const WHAT = {
    plated: `${pct(BOSS_TYPES.plated.armour)} more armour (up to ${pct(BOSS_TYPES.plated.cap)}). Blunt weapons such as maces and warhammers hit ×${BOSS_TYPES.plated.blunt}.`,
    warded: `${pct(-BOSS_TYPES.warded.armour)} less armour; spells do ×${BOSS_TYPES.warded.magic}`,
    evasive: `${pct(-BOSS_TYPES.evasive.armour)} less armour; it slips your blows, so quick attacks do ${pct(BOSS_TYPES.evasive.graze[0] * (1 - BOSS_TYPES.evasive.grazeDmg))} less and slow swings up to ${pct(BOSS_TYPES.evasive.graze[1] * (1 - BOSS_TYPES.evasive.grazeDmg))} less (every blow still lands)`,
    thick: `Quick blows do ×${BOSS_TYPES.thick.glance[0]}, slow heavy ones ×${BOSS_TYPES.thick.glance[1]}; armour breaks count ×${BOSS_TYPES.thick.breaks}`,
  };
  const n = {};
  for (const id of ALL_BOSS_IDS) n[getNpc(id).armourType] = (n[getNpc(id).armourType] || 0) + 1;
  return Object.entries(BOSS_TYPES).map(([k, t]) => [`${t.icon} ${t.name}`, WHAT[k], t.hint.replace(/^[^:]+: (.)/, (_, c) => c.toUpperCase()), num(n[k] || 0)]);
}

/** Boss mechanics: kind, what to do, how many bosses use it. */
export function mechanicRows() {
  const HOW = {
    circle: 'Step into the green circle before the blast',
    adds: 'Kill the little healers first',
    cast: 'Use any skill or special attack to interrupt the cast bar',
  };
  const n = {};
  for (const id of ALL_BOSS_IDS) {
    const type = BOSS_MECHANICS[id]?.type;
    if (type) n[type] = (n[type] || 0) + 1;
  }
  return Object.entries(MECH_KINDS).map(([k, m]) => [`${m.icon} ${m.name}`, HOW[k] || '', num(n[k] || 0)]);
}

/** Golden hours: skill, time of day, game hours. */
export function goldenHourRows() {
  const hh = (h) => `${String(h % 24).padStart(2, '0')}:00`;
  return Object.entries(SKILL_HOURS).map(([s, h]) => [SKILL_BY_ID[s]?.name || s, h.when, `${hh(h.from)}–${hh(h.to)}`]);
}

/** A life skill's unlock ladder. */
export function unlockRows(skill) {
  return (SKILL_UNLOCKS[skill] || []).map((u) => [num(u.level), u.name, u.desc]);
}

/** A-Worthy Monument blessings. */
export function shrineRows() {
  return Object.values(SHRINE_TRACKS).map((t) => [t.name, t.label]);
}

/** Endless Gate modifiers. */
export function gateModRows() {
  return Object.values(GATE_MODS).map((m) => [m.name, m.risk, m.reward]);
}

/** Home upgrades: line and each tier's name. */
export function homeRows() {
  return Object.values(HOME_UPGRADES).map((u) => [u.name, u.tiers.map((t) => t.name).join(' → ')]);
}

/** Codex mastery tiers. */
export function codexMasteryRows() {
  return MASTERY_TIERS.map((t) => [t.name, num(t.kills), `+${pct(t.dmg)}`, `+${pct(t.loot)}`, t.race ? `+${pct(t.race)}` : '-']);
}

/** World events. */
export function eventRows() {
  return Object.values(EVENT_KINDS).map((e) => [`${e.icon} ${e.name}`, `${Math.round(e.secs / 60)} min`]);
}

/** Story quests (not the region lines). */
export function storyQuestRows() {
  const region = new Set(REGION_LINES.map((l) => l.id));
  return QUESTS.filter((q) => !region.has(q.id)).map((q) => [q.name, num(q.qp || 0)]);
}

/** Region quest lines, in the order they open. */
export function regionQuestRows() {
  return REGION_LINES.map((l) => [l.region, l.name, num(l.level)]);
}

/** Clue scroll tiers, by the level of the monster that drops them. */
export function clueRows() {
  const from = { easy: 1, medium: stretchLevel(20), hard: stretchLevel(45) };
  return Object.entries(CLUE_TIERS).map(([k, t]) => [cap(k), `${num(from[k])}+`, num(t.steps), num(t.rolls)]);
}

/** The bosses that use one kind of mechanic, by name. */
export const mechanicBosses = (kind) => ALL_BOSS_IDS.filter((id) => BOSS_MECHANICS[id]?.type === kind).map((id) => getNpc(id).name).sort();

/** The new species and bosses of the bestiary expansion, by region. */
export function bestiaryRows() {
  const by = new Map();
  for (const s of BESTIARY_SPECIES) { const e = by.get(s.zone) || { n: 0, b: 0 }; e.n++; by.set(s.zone, e); }
  for (const b of BESTIARY_BOSSES) { const e = by.get(b.zone) || { n: 0, b: 0 }; e.b++; by.set(b.zone, e); }
  return [...by].map(([z, e]) => [z, num(e.n), num(e.b)]);
}

/** The main story's chapters: number, title, regions, the title it gives. */
export function storyChapterRows() {
  return STORY_CHAPTERS.map((c, i) => [num(i + 1), c.title, c.regions.join(', '), c.reward.title]);
}

/** Region reputation ranks. */
export function repRankRows() {
  return REP_RANKS.map((r) => [r.name, Number.isFinite(r.min) ? num(r.min) : 'below 0', r.discount > 0 ? `${pct(r.discount)} off` : r.discount < 0 ? `${pct(-r.discount)} more` : '-', r.title ? `${r.title} …` : '-']);
}

/** What raises (and lowers) region reputation. */
export function repGainRows() {
  const NAME = { kill: 'A monster killed there', slayerKill: 'A Slayer task kill there', champion: 'A champion', boss: 'A boss', regionQuest: 'Its region quest line', quest: 'A story quest there',
    worldEvent: 'A world event there', bounty: 'A daily bounty there', goodChoice: 'A good choice there', evilChoice: 'An evil choice there' };
  return Object.entries(REP_GAIN).map(([k, v]) => [NAME[k] || k, `${v > 0 ? '+' : ''}${num(v)}`]);
}

/** Alignment titles by karma. */
export function alignmentRows() {
  return ALIGN_TIERS.map((t) => [t.title, t.min != null ? `${num(t.min)} or more` : `${num(t.max)} or less`]);
}

const STAT_ROWS = () => SKILLS.filter((s) => !s.hidden).map((s) => [`${s.icon} ${s.name}`, s.desc]);

// ---------------- The chapters ----------------
// `icon` is an emoji shown beside the chapter's name.
export const CHAPTERS = [
  {
    id: 'start', title: 'Getting started', icon: '🌱',
    articles: [
      {
        id: 'welcome', title: 'Welcome to the island',
        summary: 'What A-Worthy Adventure is and how to begin.',
        body: [
          'You arrive in **Kampong Glam**, the starting town, on a cosy, storybook Singapore. Fight monsters, train life skills, finish quests and collect better gear, at your own pace.',
          'First you pick a **job class** (see [[classes]]). It decides your weapon and your armour, and it is permanent, so read the cards and try the Preview first.',
          { list: [
            'Talk to the **Kampong Guide** and **Cikgu Surya** in town for the first quests and the life skills (see [[story-quests]]).',
            'Fight the small creatures around town to level up; the Monster Codex tells you what lives where (see [[monster-ranks]]).',
            'Turn on [[auto-battle]] when you would rather watch, and keep an eye on [[focus-rested]].',
          ] },
          'The game saves itself every few seconds (see [[saving]]).',
        ],
        see: ['controls-keyboard', 'controls-phone', 'panels'],
      },
      {
        id: 'controls-keyboard', title: 'Keyboard and mouse',
        summary: 'Moving, fighting and the hotkeys on a computer.',
        body: [
          'Click the ground to walk there, or steer with **W A S D** or the **arrow keys**. Click a monster to attack it, and a tree, rock, person or shop to use it. Right-click for every option, and right-click a monster to look it up in the Monster Codex.',
          { keys: KEYBOARD_GROUPS.slice(0, -1).flatMap(([, rows]) => rows.map(([label, ...keys]) => [keys.join(' / '), label])) },
          { tip: 'In a shop or at the A-Worthy Monument, point at an item and press **1**, **5**, **X** (ten) or **A** (all) to buy, sell or offer that many at once.' },
        ],
        see: ['controls-phone', 'auto-battle'],
      },
      {
        id: 'controls-phone', title: 'Playing on a phone',
        summary: 'The joystick, the big buttons and the sheets.',
        body: [
          'Drag on the left of the screen to steer with the joystick. Tap a monster, tree or person to select it, then press Attack or Interact. Use the map to set a walking destination.',
          { list: [
            '**Attack** (the crossed swords) starts a fight. Hold it to chase. Drag towards an enemy in range to highlight it, then release to lock on. Pull farther to pick one behind it. Slide back to cancel.',
            'In **Combat settings**, choose how PvE and PvP pick a new target. Choose the nearest enemy, the one with the fewest hit points or the one with the lowest percentage of life left. A manual lock takes priority.',
            '**Next target** (the circling arrow) switches to the next closest enemy.',
            '**Interact** acts on the nearest thing and shows what it will do ("Chop", "Talk").',
            '**Auto** folds the three auto switches (battle, gather, quest) into one button.',
            'Tap an offensive skill to aim at your target. Hold to preview its reach and drag to aim your [[abilities]] manually. The orb is your special attack.',
            'Press and hold an item, monster or button for its card of details.',
          ] },
          'The side panel and big windows open as sheets: drag the handle down, or tap it, to close one.',
        ],
        see: ['controls-keyboard', 'panels'],
      },
      {
        id: 'panels', title: 'The side panel',
        summary: 'Bag, Skills, Combat, Journal and Settings.',
        body: [
          'The side panel has five tabs (keys 1 to 5). Three of them hold more than one view, switched by the row of sub-tabs at the top:',
          { list: [
            '**Bag**: your pack, and **Gear** (what you wear, Equip best and Gear Mastery).',
            '**Skills**: every skill and its level; tap one for its guide.',
            '**Combat**: your weapon and spells, **Prayer**, and **Stats** (every bonus added up).',
            '**Journal**: **Quests** (bounties, events and the quest list) and **Awards** (achievements, the Monster Codex, the Collection log).',
            '**Settings**: saving, your account, sound, graphics and this Compendium.',
          ] },
        ],
        see: ['story-quests', 'collection-log', 'saving'],
      },
      {
        id: 'levels-xp', title: 'Levels and XP',
        summary: 'How skills level up, and what boosts your XP.',
        body: [
          'Life skills follow the old-school XP curve through level 10. Each step after that gradually costs more, reaching 15% above that curve at level 60 and beyond.',
          'Each **combat skill** level takes extra XP compared with the life skill curve. The increase starts at **25%** for level 2, rises steadily to **50%** for level 100 and reaches **100%** for level 500 and beyond. This includes Prayer, Slayer and Agility for classes that fight with Dance. XP rewards stay the same.',
          'Fighting trains your fighting skill (Melee, Ranged, Magic, or Agility for the Dancer) plus Defence and Hitpoints. A quarter of combat XP comes as you deal damage and the rest when a monster dies.',
          'Your **fight level** is the higher of your combat level and the skill your weapon trains. Monsters, bounties, events and auto battle all measure you by it.',
          'Combat XP is boosted by:',
          { list: [
            '**Night hunt**: x1.5 after dark.',
            '**Wilderness**: x1.5 at Wilderness level 1, up to x6 at level 10.',
            '**Kill streak**: +10% for each kill within about 30 seconds of the last, up to +50%.',
            '**Rested XP**: x1.5 while it lasts (see [[focus-rested]]).',
          ] },
          `Life skills earn more during their [[golden-hours]] (x${GOLDEN_HOUR_XP}).`,
        ],
        see: ['skills-overview'],
      },
    ],
  },
  {
    id: 'classes-ch', title: 'Classes and weapons', icon: '⚔️',
    articles: [
      {
        id: 'classes', title: 'The job classes',
        summary: `${CLASSES.length} classes, each with its own weapons and life skill bonuses.`,
        body: [
          `There are **${CLASSES.length} job classes** grouped by their primary damage attribute. Strength powers melee, Intelligence powers magic, and Dexterity powers ranged and Dance attacks. The Dancer also scales with Agility.`,
          'Each weapon type belongs to one class. Dancers can switch between whips and war fans. [[the-monk|Monks]] can pair knuckles with monk gloves. Your class also determines which armour family and [[weapon-grips|off-hand gear]] you can equip.',
          { heading: 'Life skill bonuses' },
          'Your class determines these bonuses. They stay the same when you spend or reset stat points.',
          () => ({ list: [
            `**Strength classes** (Melee) get **+${pct(classGatheringRate('rogue', 'mining') - 1)} speed** in Mining and Woodcutting. They earn **+${pct(classProductionXpRate('rogue', 'smithing') - 1)} XP** in Smithing and Construction.`,
            `**Dexterity classes** (Ranged and Dance) get **+${pct(classGatheringRate('archer', 'fishing') - 1)} speed** in Fishing, Foraging and Hunter. They earn **+${pct(classProductionXpRate('archer', 'fletching') - 1)} XP** in Fletching and Crafting.`,
            `**Ranger** and **Wildlife Rescuer** reach **+${pct(classGatheringRate('ranger', 'hunter') - 1)} Hunter speed** in total, including the Dexterity bonus.`,
            `**Fisher** gets the same Fishing bonus as other Dexterity classes and dives **${pct(classGatheringRate('fisher', 'diving') - 1)} faster**. **Firefighter** dives **${pct(classGatheringRate('firefighter', 'diving') - 1)} faster**.`,
          ] }),
          { heading: 'Class equipment' },
          () => ({ table: { head: ['Class', 'Primary attribute', 'Style', 'Weapons', 'Armour'], rows: classRows() } }),
          'Weapon and armour drops mostly turn into your own class\'s kind, so loot stays useful (see [[drops]]).',
        ],
        see: ['weapon-grips', 'armour-families', 'merchant-dancer', 'the-monk', 'priest-zealot'],
      },
      {
        id: 'weapon-grips', title: 'Two hands, two weapons and quivers',
        summary: 'Two-handed and free-hand grips, dual wielding, tomes, quivers and tackle boxes.',
        body: [
          () => `**Two-handed** weapons fill both hands, so no shield, buckler or tome goes with them: ${[...TWO_HANDED_TYPES].map((t) => WEAPON_TYPE_NAMES[t]).join(', ')}. To make up for it each has a **two-handed grip**: the Defence and life of a same-tier kiteshield, plus (for most) the extras of a buckler or quiver.`,
          () => `**Free-hand** classes keep their other hand free, so they hold no shield, buckler, quiver or tome: ${CLASSES.filter((c) => FREE_HAND_TYPES.has(c.weapon)).map((c) => c.name).join(', ')}. Their own weapon has a **free-hand grip** instead: a same-tier kiteshield's Defence and life plus a buckler's (or quiver's) extras.`,
          () => `**Quivers** can sit in the off-hand while wielding ${[...QUIVER_BOW_TYPES].map((t) => WEAPON_TYPE_NAMES[t]).join(', ')}. The Fletcher sells them.`,
          '**Magic classes** can only equip a **tome** in their off-hand. Mystic Supplies sells the Novice tome.',
          '**Fishers** can pair a **tackle box** with a combat rod. Smith most tackle boxes at an anvil. Make the **Dragon tackle box** and **A-Worthy Kelong tackle box** at a crafting table.',
          '**Fishing rods** are gathering tools used at fishing spots. **Combat rods** go in the Fisher’s weapon slot.',
          `For **dual wielding**, equip a matching pair of daggers, scimitars, pistols or shurikens for your class. Monks can pair knuckles in the main hand with monk gloves in the off-hand. The off-hand strike uses that weapon’s own stats and deals ${pct(OFFHAND_SHARE)} of its usual damage. Ninjas and Monks cannot carry shields.`,
          'Knights can carry a shield alongside their one-handed longsword.',
          '**Reach**: most melee weapons strike from 2 tiles, longswords, halberds and two-handed swords from 3, spears from 4. Every melee weapon **cleaves** a share of each hit into foes next to the target, from a quarter for the quick blades to most of it for two-handed swords.',
        ],
        see: ['classes', 'equip-best', 'gun-rounds'],
      },
      {
        id: 'gun-rounds', title: 'Gun rounds',
        summary: 'Which rounds fit your class, where to find them and how automatic reloading works.',
        body: [
          'Pistolers use **pistol rounds** for both hands. Snipers and NS Regulars use **rifle rounds**. These occupy separate stacks in your bag, even when they share a metal or effect.',
          'Tap a matching stack in your bag to load your **ammo slot**. When it runs out, the strongest matching stack in your bag loads automatically. If you have none left, you keep fighting with **plain shot** and lose the bonus shot power until you reload.',
          () => `On average, a Pistoler spends one round every ${Math.round(1 / ROUND_SPEND.pistol)} shots, a Sniper every ${Math.round(1 / ROUND_SPEND.rifle)} and an NS Regular every ${Math.round(1 / ROUND_SPEND.service_carbine)}.`,
          () => `Choose pistol or rifle rounds when you buy or smith a stack. Both recipes give **${ROUNDS_PER_BAR} rounds per bar** and share the levels and shot power below.`,
          () => ({ table: { head: ['Metal', 'Shot power', 'Smithing', 'Shops'], rows: SMITH.filter(r => ITEMS[r.result]?.roundKind === 'rifle').sort((a, b) => ITEMS[a.result].roundStr - ITEMS[b.result].roundStr).map(r => {
            const shops = Object.values(SHOPS).filter(sh => sh.stock.some(s => s.id === r.result));
            return [getItem(r.bar).name.replace(/ bar$/i, ''), `+${ITEMS[r.result].roundStr}`, `level ${num(r.level)}`, shops.map(sh => sh.name).join(', ') || '—'];
          }) } }),
          () => ({ table: { head: ['Special rounds (rune strength)', `Effect, on ${pct(SPECIAL_CHANCE)} of the hits that land`], rows: [
            ['Incendiary rounds', `bursts into flame for ${pct(INCENDIARY_SHARE)} more damage`],
            ['Frost rounds', `chills the foe, slowing its moves and attacks for ${Math.round(FROST_SLOW_TICKS * 0.6)}s`],
            ['Shock rounds', `arcs into a foe nearby for ${pct(SHOCK_SHARE)} of the hit`],
          ] } }),
          'The Archery Emporium stocks both versions of each special round. Medium clue caskets can also award them. Pistolers receive pistol rounds from caskets, and other classes receive rifle rounds.',
          'When a monster drops arrows for a Pistoler, Sniper or NS Regular, the loot changes to rounds for that class. Dragon arrows become obsidian rounds once the enemy reaches that tier. Lower-level enemies give the strongest eligible substitute.',
        ],
        see: ['weapon-grips', 'classes', 'arrows'],
      },
      {
        id: 'arrows', title: 'Arrows',
        summary: 'What each arrow adds to a bow\'s damage, how fast they are used up and how many come back.',
        body: [
          'Shortbows and longbows fire the **arrows** loaded in your **ammo slot** on the Equipment tab. Guns use the same slot for [[gun-rounds|rounds]]. Shurikens and canes need no ammo. Tap arrows in your pack to load them. When the slot runs dry, the best arrows in your pack load by themselves, and **Equip best** loads better ones. New Archers and Rangers start with bronze arrows loaded.',
          'Every arrow gives the bow the same base, and the arrow then multiplies your **Ranged damage**, so better arrows make every shot hit harder.',
          () => ({ table: { head: ['Arrow', 'Ranged damage'], rows: Object.values(ITEMS).filter((it) => typeof it.arrowDmg === 'number').sort((a, b) => a.arrowDmg - b.arrowDmg)
            .map((it) => [it.name, `+${pct(it.arrowDmg)}`]) } }),
          'Every shot uses up an arrow (a shortbow\'s spread of three costs one). Each arrow is counted on the monster it was shot at, and when that monster dies **half of them** are picked back up and fly back with its loot, into your ammo slot if it holds the same arrows. Arrows shot at a monster that gets away are lost.',
          'Fletch arrows at a fletching bench, or buy bronze to rune arrows at the Archery Emporium (bronze to steel at the General Store too).',
        ],
        see: ['weapon-grips', 'gun-rounds', 'classes'],
      },
      {
        id: 'armour-families', title: 'Armour families',
        summary: 'Plate, scout leather, hide, robes and dancewear.',
        body: [
          'Each class wears one armour family: helm, body, legs, gloves and boots. Each family carries its own extra stat:',
          () => ({ table: { head: ['Family', 'What it does'], rows: Object.values(ARMOUR_FAMILIES).map((f) => [f.name, f.desc]) } }),
        ],
        see: ['gear-tiers', 'classes'],
      },
      {
        id: 'merchant-dancer', title: 'The Merchant and the Dancer',
        summary: 'Two classes that play differently from the rest.',
        body: [
          'The **Merchant** throws money with a cane: every attack and skill costs coins, but its coin throws and allies hit about twice as hard as other classes (a little more as Ranged rises). It hires mercenaries (H) and calls up A-Worthling mirror images.',
          'The **Dancer** lashes with whips from 3 tiles away, builds **Rhythm** as its lashes land, and dodges blows. Its whip ricochets into nearby monsters, one more bounce at full Rhythm. The Dancer trains Agility in combat and adds Dexterity to its damage.',
        ],
        see: ['classes', 'abilities'],
      },
      {
        id: 'the-monk', title: 'The Monk',
        summary: 'Bare knuckles and palms: a punch and a palm strike every swing, and Chi.',
        body: [
          `The **Monk** fights with his fists: **monk knuckles** in the main hand punch, quick and keen to crit, and **monk gloves** in the off-hand follow every punch with a heavier palm strike (at ${pct(OFFHAND_SHARE)} of the gloves' hit). Either can go in either hand, but knuckles first and gloves second hit hardest. Monks hold no shield.`,
          `Every blow that lands builds **Chi** (one every ${CHI.everyMs / 1000}s, up to ${CHI.max}): each Chi adds ${pct(CHI.per)} damage. At ${CHI.max} it overflows, healing ${pct(CHI.heal)} of your life, and drops back to ${CHI.keep}. Stop fighting for ${(CHI.fadeTicks * 0.6).toFixed(0)} seconds and it fades. Inner Focus and Hundred Fists make it overflow at once.`,
          `Monks are **light on their feet**: ${pct(MONK_DODGE)} of blows miss them altogether (half as many heavy, telegraphed ones).`,
        ],
        see: ['classes', 'weapon-grips', 'abilities'],
      },
      {
        id: 'priest-zealot', title: 'The Priest and the Zealot',
        summary: 'Two casters of holy light and fire: spells that heal, and fires paid for in life.',
        body: [
          `The **Priest** casts through **orbs**. Each direct spell heals you for ${pct(PRIEST.heal)} of the hit. You deal ${pct(PRIEST.smite)} extra damage to undead foes, spirits and demons. Holy Light and Judgement restore life, while Sanctuary shields you. Uplift boosts your [[prayers|blessings]] by 50% for 9 seconds and instantly fills a quarter of your Faith bar.`,
          `The **Zealot** swings a **censer** on a chain. Each spell applies **holy fire** for ${HOLY_FIRE.secs} seconds. Later hits trigger ${pct(HOLY_FIRE.share)} of the original damage per stack, ignoring armour and earning Magic XP. You can stack up to ${HOLY_FIRE.stacks} fires.`,
          `**Fervour** raises censer damage as you lose life. At half life it gives +${pct(ZEALOT.fervour / 2)} damage, rising towards +${pct(ZEALOT.fervour)} as your life falls. Burning Oath and Pillar of Flame cost a share of your current life. Both become unavailable at ${pct(LIFE_COST_FLOOR)} life or less.`,
          'Both classes wear robes and can equip a **tome** in the off-hand.',
        ],
        see: ['classes', 'abilities', 'prayers'],
      },
    ],
  },
  {
    id: 'combat-ch', title: 'Combat', icon: '🛡️',
    articles: [
      {
        id: 'combat-basics', title: 'How a fight works',
        summary: 'Hits always land; damage is what changes.',
        body: [
          'Your hits always land. The **attack interval** includes your swing, shot or spell and the time it takes to recover. A shorter interval means more attacks per second. Gear shows each weapon’s base time. Open **Combat stats** for your current interval with bonuses and the spell you can cast.',
          'Damage grows with your fighting skill, your gear and every bonus on top. Open **Combat stats** for your totals, then choose **How stats are calculated** to see how your levels, equipment and bonuses contribute.',
          'Open **Class passives** to browse the standing bonuses, combat mechanics and unlock levels for any class. **Active skills** shows abilities you trigger during a fight.',
          'Only aggressive monsters attack you on sight, and only one wandering monster at a time attacks you unprovoked. A monster you attack always fights back.',
          'Eat food to heal (F eats the first food in your bag); better food heals more. Your life also creeps back on its own.',
        ],
        see: ['weakness', 'crits', 'monster-armour', 'abilities', 'combat-debuffs'],
      },
      {
        id: 'combat-debuffs', title: 'Combat Debuffs',
        summary: 'What each combat debuff does, how to apply it, and which effects stack.',
        body: [
          'Debuff badges by the combat portraits show which effects are active. A number on a badge counts its active stacks.',
          ...DEBUFF_GROUPS.flatMap(([group, heading]) => [
            { heading },
            () => ({ list: DEBUFFS.filter((effect) => effect.group === group).map(({ icon, name, desc }) => ({ icon, text: `**${name}**. ${desc}` })) }),
          ]),
        ],
        see: ['weakness', 'abilities', 'monster-armour', 'enchanting', 'boss-mechanics'],
      },
      {
        id: 'weakness', title: 'Weaknesses, races and elements',
        summary: `Hit a monster's weakness for +${pct(WEAKNESS_BONUS.dmg - 1)}; the right weapon for its race adds +${pct(RACE_BONUS.dmg - 1)}.`,
        body: [
          `Every monster is **weak to one combat style**: melee, ranged or magic. Hitting it with that style does **+${pct(WEAKNESS_BONUS.dmg - 1)} damage** and gets past half its armour; the number carries a small "weak!" tag. Broadly: beasts and people are weak to melee, flying, small and quick things to ranged, and armoured, undead and magical things to magic.`,
          `Every monster also belongs to a **race**. Each weapon type is strong against a couple of races for **+${pct(RACE_BONUS.dmg - 1)} damage**. Matchups only ever help: no weapon is worse against anything.`,
          () => ({ table: { head: ['Race', 'Strong weapons'], rows: raceRows() } }),
          `**Spells** are judged by their element, not by the staff. An element hits the races it is strong against for **x${ELEMENT_MATCHUP.strong}** damage (gold numbers) and is **resisted** by others, doing only **x${ELEMENT_MATCHUP.weak}** (grey numbers), so pick the element for the foe: Auto element in the spell list does it for you.`,
          'Each element also has its own effect, shown on the foe while it lasts: **burning** foes glow orange (🔥 under their life bar), **chilled** ones turn icy blue (❄) and hit softer, and **cracked** armour shows a brown wash (🪨 and the number of cracks).',
          () => ({ table: { head: ['Spell', 'Magic', 'Effect', 'Strong against', 'Resisted by'], rows: spellRows() } }),
          'Every spell also blasts the area round its target for the same damage. Earth\'s cracks count for every hit you land on that foe, whatever you hit it with.',
          'The **Priest** and the **Zealot** have elements of their own and cast only those: the Priest the Light path (Radiance, Grace, Judgement, Sanctuary: dazzling, warding, judging the hurt and healing), the Zealot the Flame path (Holy Fire, Wrath, Ash, Blood: brands that burst, stored wrath, cinders and life paid for much harder hits; the Zealot\'s Blood is its own, not the Wizard\'s). The Wizard and the Sorcerer cast the seven above.',
        ],
        see: ['monster-armour', 'codex-mastery', 'combat-debuffs'],
      },
      {
        id: 'monster-armour', title: 'Monster armour and armour pierce',
        summary: 'A share of each hit a monster shrugs off.',
        body: [
          `Monsters wear armour that stops a share of every hit, by the kind of creature. Bosses and champions add ${pct(0.1)} each (and a little more or less by how far above or below you they are), up to ${pct(ARMOUR_CAP)} in all. Hitting a weakness gets past half of it.`,
          () => ({ table: { head: ['Armour', 'Stops', 'Who wears it'], rows: armourRows() } }),
          '**Armour pierce** on your gear cancels armour first; whatever pierce is left over adds damage instead. Plate, scout leather, hide, robes and dancewear all carry it, more on higher-level pieces, and it counts for spells too.',
          'Every **boss** also wears one of four **armour types**, shown in the Codex, on its battle bar and in its hover details, so each class has bosses it is good against and bosses it finds hard:',
          () => ({ table: { head: ['Type', 'What it does', 'How to beat it', 'Bosses'], rows: bossTypeRows() } }),
        ],
        see: ['weakness', 'combat-basics'],
      },
      {
        id: 'crits', title: 'Critical hits',
        summary: 'Every hit crits at 100% chance. Above 100%, crit chance multiplies crit damage.',
        body: [
          `Your fighting level gives about 15% crit chance at level 99. Gear, perks and buffs add to it. Normal crits start at **×${CRIT_MULT}** damage. **${pct(MEGA_CRIT_CHANCE)}** of crits are **mega crits** starting at **×${MEGA_CRIT_MULT}**.`,
          'At **100% crit chance**, every hit crits. Above 100%, each hand multiplies both kinds of crit by its full crit chance. Apply crit damage bonuses from gear, enchantments and blessings first.',
          `With **150% crit chance**, multiply by **${critChanceFactor(1.5)}**. Without other damage bonuses, normal crits deal **×${critMultiplier(CRIT_MULT, 1.5)}** damage and mega crits deal **×${critMultiplier(MEGA_CRIT_MULT, 1.5)}**. The mega crit rate stays at ${pct(MEGA_CRIT_CHANCE)}.`,
        ],
        see: ['enchanting', 'offering-shrine', 'prayers'],
      },
      {
        id: 'damage-stats', title: 'Physical damage vs crit damage vs pierce',
        summary: '1% of one damage stat is not 1% of another: what each point is really worth.',
        body: [
          '**Physical damage bonus %** (melee and ranged) and **Magic bonus %** (spells) make every hit that much bigger: +1% is +1% damage, a little less once you already have a lot.',
          () => `**Crit damage %** only counts on critical hits. Including mega crits, a crit averages ×${AVG_CRIT_MULT} before bonuses. Each point of crit damage adds 0.01 to that multiplier before crit chance above 100% scales it. The table shows the gain in average damage with only the listed crit chance.`,
          () => ({ table: { head: ['Crit chance', '+1% Physical damage', '+1% Crit damage'], rows: [0.1, 0.2, 0.4, 0.7, 1, 1.5].map((c) => {
            const gain = expectedCritMultiplier(c, 1) / expectedCritMultiplier(c) - 1;
            return [pct(c), '+1%', `+${(100 * gain).toFixed(2)}%`];
          }) } }),
          '**Crit chance %** increases how often you crit up to 100%. Above that, it multiplies the full damage of each crit on that hand. At 150%, even the bonus from your gear scales by 1.5.',
          '**Armour pierce %** cancels a monster\'s armour first, and only what is left over adds damage. Until your pierce matches the armour, each point gives back more than 1% damage (it takes back a share of the hit the armour stopped); past that, each extra point adds a little less than 1%.',
          '**Attack speed %** shortens both your attack and its recovery. When recovery reaches its minimum of 0.12 seconds, extra speed still shortens the attack and adds damage to each hit.',
          { tip: 'Open **What 1% of each stat is worth** just below Combat overview in **Combat stats** to compare the bonuses for your build. Gear tooltips show what each item adds (≈ +X% dmg).' },
        ],
        see: ['crits', 'monster-armour', 'enchanting'],
      },
      {
        id: 'abilities', title: 'Skills and special attacks',
        summary: 'Combat skill shortcuts, class techniques and weapon special attacks.',
        body: [
          'Check each skill’s cost and cooldown in **Combat**. Some skills use SP, coins or life. Different buffs can run together.',
          { list: [
            '**Z** uses your first active skill. It has a 4-second cooldown. Rangers boost their shots with Focused Draw. Your regular attacks keep their own timing.',
            '**X** activates a buff or spends your class resource on a powerful hit. For Bus Captains, Grab PHV Drivers and Delivery Riders, this is your strongest attack.',
            '**C**: your class\'s own basic skill.',
            `**${CLASS_TECHNIQUE_SHORTCUT}**: your extra class technique, available alongside **C** from combat level ${CLASS_TECHNIQUE_LEVEL} for most classes. The Samurai starts with Scabbard Check.`,
            '**V** restores 30% of your maximum life. Each class also gets its own short bonus.',
            '**B** activates your ultimate from combat level 45 for your biggest burst of damage. Count every hit in a flurry. All active ultimates are instant, including magic ultimates. Rangers empower their shots with Deadeye. Bus Captains, Grab PHV Drivers and Delivery Riders have a permanent vehicle passive from level 1.',
          ] },
          'The skills on the bar swap with your weapon. You can queue a skill during a basic attack. It waits for the swing to finish. Each skill keeps its own cooldown.',
          'Tap **Special** or press **Q** to use your weapon Special immediately. Without a foe in range it stays armed until you engage one. Choose between equipped Specials in the **Combat** panel. Special energy refills by 1% a tick.',
          { tip: 'Any skill or special attack interrupts a boss\'s cast (see [[boss-mechanics]]).' },
        ],
        see: ['prayers', 'auto-battle'],
      },
      {
        id: 'prayers', title: 'Blessings and the Faith Burst',
        summary: 'Equip Blessings in the Combat tab: always on, no drain. Full Faith fires a Burst (L).',
        body: [
          `**Blessings** are Prayer's loadout. Equip them in the **Prayer** view of the Combat tab: an equipped blessing is always on and never drains. You have ${BLESSING_SLOT_LADDER.map((r) => `**${r.slots}** slot${r.slots > 1 ? 's' : ''} at Prayer ${r.level}`).join(', ')}. With a free slot you can equip two or more of the same kind (attack, strength, defence, ranged, magic) and they **stack**: the strongest counts in full and each other one at ${pct(STACK_SHARE)}, up to +${pct(STACK_CAP)} for a kind. With the slots full, a new blessing swaps out the weakest of its kind. Spirit of the Worthy takes two slots. Tap a slot to take its blessing off.`,
          `**Faith** fills as you fight: ${pct(FAITH_GAIN.hit)} of the bar for each hit you land, ${pct(FAITH_GAIN.hurt)} for each hit you take and ${pct(FAITH_GAIN.kill)} for a kill, so about 45 seconds of fighting fills it. Burying bones and kneeling at an A-Worthy Monument fill it too, and prayer accessories make it fill faster (+30 Faith bonus doubles it). The bar holds ${FAITH_BASE} + your Prayer level.`,
          `With a full bar, press **L** (or tap the Faith orb, or **Burst** in the panel) for a **Faith Burst**: heal ${pct(burstPower(1).heal)} of your life (more with Prayer level, up to ${pct(burstPower(300).heal)}), a ward that stops every blow for 3 seconds, and +${pct(burstPower(1).zeal)} damage (up to +${pct(burstPower(300).zeal)}) for 8 seconds. Auto battle fires it when you drop below 40% life or fight a boss or champion.`,
          `Train Prayer by burying bones, or offer them at an A-Worthy Monument for **x${ALTAR_XP_MULT} XP**.`,
          () => ({ table: { head: ['Blessing', 'Level', 'Effect', 'Slots'], rows: prayerRows() } }),
        ],
        see: ['abilities', 'skills-overview'],
      },
    ],
  },
  {
    id: 'monsters-ch', title: 'Monsters and bosses', icon: '🐉',
    articles: [
      {
        id: 'monster-ranks', title: 'Monster ranks',
        summary: 'From Young to Divine, where to find higher ranks and how many loot rolls they get.',
        body: [
          'Most species come in several **ranks**. Young and unranked monsters roll for loot once. From Wild onwards, higher ranks get more rolls. A range means an equal chance of either number of rolls. Champions have their own [[champions|reward rules]].',
          'Look for **Mythic** monsters in the Southern Islands, **Primordial** and **Eternal** monsters in the Shadow Rift, **Celestial** monsters in Temasek Ruins and **Divine** monsters in the Celestial Peaks.',
          game => ({ table: { head: ['Rank', 'Monsters', 'Levels', 'Attack on sight', 'Loot rolls'], rows: monsterRankRows(game) } }),
          'Open the Monster Codex (Journal → Awards) for habitats. You can see boss drops before your first fight. Defeat an ordinary monster once to reveal its drops.',
        ],
        see: ['champions', 'regions', 'codex-mastery'],
      },
      {
        id: 'champions', title: 'Champions',
        summary: 'A gold-ringed mini-boss with much more life and better loot.',
        body: [
          `Ordinary monsters from level 3 can turn up as **champions** in the open world (${pct(CHAMPION_CHANCE)} of spawns). They're bigger and ringed in gold, with much more life, harder hits and more armour. Ghostly monsters turn champion three times as often after dark.`,
          `A champion gets many more loot rolls than an ordinary monster, plus champion bones, a ${pct(CHAMPION_ACCESSORY_DROP_CHANCE, 1)} chance to roll an accessory for your style before its rarity applies, a ${pct(CHAMPION_WARD_CHANCE)} chance of an upgrade ward and always a couple of upgrade stones. Its gear drops climb the quality ladder far more often (see [[quality]]).`,
          `Each world champion you defeat also has a **${pct(CHAMPION_GEAR_DROP_CHANCE, 1)}** chance to drop one piece of **champion gear**. The monster's tier decides the slot, and your current combat style decides the item. Melee and Dance share a reward. The Monster Codex lists each creature's champion gear.`,
          `From monster level **${num(lootUnlock(60))}**, a world champion makes a separate **${pct(CHAMPION_GEAR_DROP_CHANCE, 1)}** roll for your class equipment. From level **${num(lootUnlock(165))}**, that roll gives the Gilded version instead. You can receive both champion gear and class equipment in one fight.`,
          `A champion kill is worth ${KILL_MULT.champion}x an ordinary kill's [[mastery|gear mastery]] XP to every piece you wear.`,
        ],
        see: ['drops', 'auto-battle'],
      },
      {
        id: 'bosses', title: 'Bosses',
        summary: 'Huge fights with a signature move, ground attacks and a mechanic.',
        body: [
          `There are **${ALL_BOSS_IDS.length} bosses** across the island. Watch for signature moves, red ground markers and special [[boss-mechanics|mechanics]]. The Monster Codex previews a boss’s opening mechanic.`,
          { list: [
            'Open **Boss Finder → Summit hunts** for 42 bosses from level 10,000 to 120,000. Choose **Phase guide** to plan a fight or **Go** to reach its lair.',
            'Summit ranks 1–30 have three phases. Ranks 31–42 have four. Marks on the health bar show when attacks change. Healing never rolls a phase back and broken parts stay broken.',
            'For regular training, open a combat skill and look under **Summit packs**. The eight hunting grounds run from the level 5,600 Kilnback Beetle to the level 99,999 Zenith Firebird.',
            'Interrupt a cast with a skill, take out the linked healers or stay in each green refuge. Success exposes the boss for extra damage. Keep an attack ready for that opening.',
            'Regular bosses start at their listed difficulty. After beating a repeatable boss, choose **Scaled rematch** in Boss Finder for a tougher next fight. The challenge is set when you choose it, and you can cancel before engaging.',
            'At twice the listed boss level or higher, a scaled rematch at its permanent lair earns **three clears** towards your chosen trophy in the Collection log. You still get one kill and one set of drops.',
            'A boss rolls its drop table ten times and the rare drop table five times. It also rolls for an accessory and up to three pieces suited to your class. The boss’s original level limits the gear tier and [[quality]] even in a scaled rematch.',
            'Bosses in the open world can also drop a gathering tool. The boss must reach the tool’s life skill level. It rolls for the highest eligible metal, starting at iron and skipping tools that can only be crafted.',
            'Open **Boss Finder → Drops my signature weapon** to see 15 Singapore bosses, one Malaysian boss and one Indonesian boss for your class. Sort by **Level** to plan your next hunt. Several bosses can drop the same weapon.',
            `A boss rolls **${pct(SIGNATURE_DROP_CHANCE)}** separately for each named weapon. Any class can receive it. Use **Drops my class gear** to find the base and Gilded pieces. Each rank has two bosses with a **${pct(CLASS_EQUIPMENT_DROP_CHANCE, 1)}** chance to award your class’s piece on a regular clear.`,
            'A signature’s name tells you which boss inspired it. Look up the weapon in the Item Encyclopedia to see which bosses actually drop it.',
            'Through gear tier 40, signature weapons have **50% higher core combat stats** than their basic design and an extra **5% damage against bosses and champions**. At tiers 41–80 the bonuses are **40%** and **3%**. Core stats round to whole numbers before grip bonuses and upgrades.',
            'Signatures starting at tier 80 or below can grow to **Aurora (900)**. Open **Gear → Improve** while wearing one or choose **Upgrade signature** in your bag. Reach each step in both Combat and the listed skill, then spend one tier material and one Trophy Exchange credit from a boss that drops the design.',
            'Each upgrade succeeds and improves all copies on your character, including fitted versions. Your passive, Special, quality, mastery, refinement and enchantments stay intact. You can earn credits by trading spare trophies or clearing a qualifying lair 15 times.',
            'Every signature weapon grants its own passive and an offensive Special for its class. Open **Weapon abilities** on the boss’s Codex drop card to see the effects and energy cost.',
            'With **Auto Battle** on, your hero uses equipped weapon Specials on attacks when enough Special energy is available.',
            'It also leaves upgrade stones and upgrade wards, more the longer its fight: a handful of stones and a ward from the first bosses, hundreds of stones and many wards from the late ones.',
            `A boss kill is worth ${KILL_MULT.worldBoss}x an ordinary kill's [[mastery|gear mastery]] XP to every piece you wear (${KILL_MULT.boss}x for an Endless Gate boss).`,
          ] },
          'If a boss beats you, auto battle leaves it alone until you are 10 fight levels stronger.',
        ],
        see: ['boss-parts', 'boss-mechanics', 'world-bosses', 'pets'],
      },
      {
        id: 'boss-parts', title: 'Breaking boss parts',
        summary: 'Choose a target, time a hit and combine two breaks.',
        body: [
          'Tap one of the three buttons under a world boss’s life bar. Mint marks your aim. Tap again to stop, or switch parts and keep your progress. The arrow beside the break count opens tactics, exact progress and material rewards.',
          'Only bosses have targetable parts. You can break **two** per fight. Each bar measures direct hits against a share of the boss’s maximum life. Damage to healed life, splash and damage over time give no progress. Each broken part awards one material when you win.',
          { list: [
            `**Armour** (${pct(PART_COSTS[ARMOUR])}) gives +${PIERCE}% armour pierce. Strike after a swing, a stagger or a successful ground dodge.`,
            `**Weapon** (${pct(PART_COSTS[WEAPON])}) reduces incoming blows by ${BLOW_REDUCTION}%. Break it while the foe winds up to stop that swing.`,
            `**Special source** (${pct(PART_COSTS[SOURCE])}) can interrupt a cast in progress. Otherwise it blocks one signature attack, or the next blow if the boss has no special. Keep dodging red ground attacks and dealing with healers.`,
          ] },
          `Gold marks an opening for **${OPEN_BOOST}× break progress**. Parry and arm a counter with the reaction button for **${COUNTER_BOOST}×** on the counter hit. These multipliers fill the part bar. The ordinary counter damage bonus still applies.`,
          `After the first break, choose a second target for **${FOLLOW_BOOST}×** progress for ${FOLLOW_MS / 1000}s. Only the strongest multiplier applies. You can still earn a pair bonus after the timer ends. Both orders work.`,
          () => ({ table: { head: ['Parts', 'Combination', 'Effect'], rows: [
            ['Armour + weapon', ARMOUR, WEAPON], ['Armour + source', ARMOUR, SOURCE], ['Weapon + source', WEAPON, SOURCE],
          ].map(([label, first, second]) => {
            const pair = breakPair(first, second);
            return [label, pair.name, pair.effect];
          }) } }),
          { tip: 'Against the Boar King, break the tusks first to soften its blows. Pair them with the hide for more pierce or the snout for stronger protection. Preview combinations in the Monster Codex.' },
        ],
        see: ['bosses', 'boss-mechanics', 'monster-armour'],
      },
      {
        id: 'boss-mechanics', title: 'Boss mechanics',
        summary: 'Safe circles, healers and casts to interrupt.',
        body: [
          `About ${secs(MECH_FIRST_TICKS)} into a fight, and then every ${secs(MECH_EVERY_TICKS)} or so, a boss uses its mechanic:`,
          () => ({ table: { head: ['Mechanic', 'What to do', 'Bosses'], rows: mechanicRows() } }),
          { list: [
            `**Safe circle**: red covers the ground round you; step into the small green circle within ${secs(CIRCLE_TICKS)}.`,
            `**Healing adds**: each mends ${pct(HEAL_FRAC, 1)} of the boss's life every ${secs(HEAL_EVERY)}, up to ${pct(HEAL_CAP)} in all, and fades after ${secs(ADDS_TICKS)}. Select or attack a healer to see its portrait below the boss.`,
            `**Interruptible cast**: a ${secs(CAST_TICKS)} cast bar. Any skill or special attack stops it; if it lands it takes ${pct(CAST_HIT)} of your life (never all of it).`,
          ] },
          'No mechanic stuns you or throws you about, and no boss shields itself: every blow you land counts in full. Auto battle turns on healers, interrupts casts and (if you leave it on) dodges the red markers for you.',
        ],
        see: ['bosses', 'abilities', 'auto-battle'],
      },
      {
        id: 'world-bosses', title: 'World bosses',
        summary: 'A roaming boss that rises nearby and hunts you down.',
        body: [
          'Once you have finished two quests and reached fight level 40, a **World Boss** may rise near you every 2 minutes if one is not already roaming. It hunts you from far off.',
          'The game picks a boss close to your fight level. It fights at its usual level, with the same combat stats and loot rolls as its regular counterpart.',
          'It leaves after 5 minutes if you do not fight it. Retreat into a town and it loses your trail.',
        ],
        see: ['bosses', 'world-events'],
      },
      {
        id: 'codex-mastery', title: 'The Monster Codex and codex mastery',
        summary: 'Every species, and a little more damage the more of one you defeat.',
        body: [
          'The **Monster Codex** lists every monster and boss. Boss drops are visible from the start. Your first victory reveals the creature’s stats and matchups, plus its drops if it is an ordinary monster. Tap the battle portrait or right-click a monster to open its entry.',
          'Defeating enough of one species earns **codex mastery** over it:',
          () => ({ table: { head: ['Tier', 'Kills', 'Damage', 'Loot', 'Whole race'], rows: codexMasteryRows() } }),
          'Gold mastery also earns a title to wear above your name.',
        ],
        see: ['monster-ranks', 'pest-control'],
      },
      {
        id: 'bestiary-expansion', title: 'New creatures of the island',
        summary: `${BESTIARY_SPECIES.length} newer species in ${BESTIARY_FORMS.length} forms each, and ${BESTIARY_BOSSES.length} more bosses.`,
        body: [
          `The island's wild side keeps growing: **${BESTIARY_SPECIES.length} newer species**, each in ${BESTIARY_FORMS.length} forms (${BESTIARY_FORMS.map((f) => f.p || 'plain').join(', ')}), and **${BESTIARY_BOSSES.length} newer bosses**, spread over every region and level band. Many are real Singapore wildlife (plantain squirrels, junglefowl, toman snakeheads, fiddler crabs); others come from old kampong stories.`,
          () => ({ table: { head: ['Region', 'New species', 'New bosses'], rows: bestiaryRows() } }),
          'Each new species has a themed extra drop on top of its level\'s usual loot, and its own Slayer task name. Each new boss has a signature move and a [[boss-mechanics|mechanic]]. Its Codex entry lists its current rewards.',
          { tip: 'Look them up in the Monster Codex: an undiscovered one shows as a silhouette with its level and where it lives, so you can go hunting.' },
        ],
        see: ['monster-ranks', 'codex-mastery', 'discoveries'],
      },
      {
        id: 'mech-circle', title: 'Mechanic: safe circles',
        summary: 'Red everywhere: stand in the green circle.',
        body: [
          `A boss with a **safe circle** paints the ground round you red, all but one small green circle. You have ${secs(CIRCLE_TICKS)} to step into it before the blast lands.`,
          'Auto battle\'s dodge setting (if you leave it on) moves you off red ground for you, into the circle too.',
          () => `Bosses with a safe circle: ${mechanicBosses('circle').join(', ')}.`,
        ],
        see: ['boss-mechanics', 'auto-battle'],
      },
      {
        id: 'mech-adds', title: 'Mechanic: healing adds',
        summary: 'Little helpers that mend the boss: kill them first.',
        body: [
          `A boss with **healing adds** calls a few small helpers. Each mends ${pct(HEAL_FRAC, 1)} of the boss's life every ${sec(HEAL_EVERY)}, up to ${pct(HEAL_CAP)} in all, and fades after ${sec(ADDS_TICKS)} if you leave it.`,
          'They have little life: switch to them, then go back to the boss. Auto battle turns on them by itself.',
          () => `Bosses with healing adds: ${mechanicBosses('adds').join(', ')}.`,
        ],
        see: ['boss-mechanics', 'auto-battle'],
      },
      {
        id: 'mech-cast', title: 'Mechanic: interruptible casts',
        summary: 'A long cast bar: break it with a skill or special attack.',
        body: [
          `A boss with an **interruptible cast** starts a cast bar that fills in ${sec(CAST_TICKS)}. Any skill or special attack stops it. If it lands it takes ${pct(CAST_HIT)} of your life (never all of it).`,
          'Keep a skill ready for the cast: auto battle uses one on it while you leave its skills on.',
          () => `Bosses with an interruptible cast: ${mechanicBosses('cast').join(', ')}.`,
        ],
        see: ['boss-mechanics', 'abilities'],
      },
    ],
  },
  {
    id: 'loot-ch', title: 'Loot', icon: '💎',
    articles: [
      {
        id: 'drops', title: 'Drops and rarity',
        summary: 'What monsters drop, and what the coloured beams mean.',
        body: [
          'Each monster has its own drop table. Loose loot goes into your bag automatically, even if you move away. Rarer drops mark the spot with a beam of light before they fly into your bag.',
          'For combat gear, bronze and iron start at level 1 and steel at 5. Above tier 5, monsters and champions need four times the gear tier. Bosses need three times the tier. The strongest requirement, material and accessory power set the minimum. Class swaps, named rewards and bonus rolls respect the same limits.',
          'A level 133 monster can drop Adamant gear. A level 133 boss can reach Rune. Jade longbows first become eligible at monster level 520 or boss level 390. Returning to an early boss at a higher player level keeps its original loot limits.',
          'The same limits apply to tiered ammunition, ore, bars, runes and gems. A regular supply roll can give a lower grade of the same supply. An ineligible rare roll gives no item.',
          `Ordinary monsters reroll ${pct(NORMAL_GEAR_SKIP)} of weapon and armour picks for supplies. Accessories skip that step. Then the table below gives the share of selected pieces that pass the gear rarity roll. These percentages apply per pick, not per kill.`,
          () => ({ table: { head: ['Gear tier', 'Monster', 'Boss'], rows: [...GEAR_RETENTION].reverse().map(([from, rate]) =>
            [num(from) + '+', pct(rate, 1), pct(Math.min(1, rate * 2), 1)]) } }),
          `Rare workshop versions take **${pct(WORKSHOP_DROP_SHARE)}** of eligible gear weight before the rarity roll. Only the strongest unlocked workshop tier appears. A-Worthy gear still requires crest crafting.`,
          () => ({ table: { head: ['Gear', 'Monster level', 'Boss level'], rows: [
            ['Mithril', 20], ['Adamant', 30], ['Rune', 40], ['Dragon', 60], ['Obsidian', 80],
            ['Orichalcum', 100], ['Jade', 130], ['Starmetal', 170], ['Celestial', 220], ['Eternal', 300],
            ...HIGH_TIERS.map((t) => [t.name, t.level]),
          ].map(([name, tier]) => [name, num(lootUnlock(tier)) + '+', num(lootUnlock(tier, true)) + '+']) } }),
          () => ({ table: { head: ['Rarity', 'What it is'], rows: rarityRows() } }),
          'The [[monster-ranks|monster ranks table]] shows how many times each rank rolls for loot. Extra rolls give you more chances at the same gear tier and [[quality]] limit. Weapons and armour often convert to a piece your class can use.',
          'Upgrade stones drop from anything, more from stronger monsters; refine scrolls turn up now and then too.',
        ],
        see: ['rare-table', 'quality', 'champions'],
      },
      {
        id: 'rare-table', title: 'The rare drop table',
        summary: 'A small extra chance on any kill.',
        body: [
          'Any kill can roll the **rare drop table**. Champions get one chance for each kill they are worth, and bosses roll five times. If the monster is below an item’s minimum level, that roll gives no item.',
          () => {
            const total = RARE_DROP_TABLE.reduce((sum, entry) => sum + entry.weight, 0);
            const odds = (entry, boss) => {
              const level = minimumDropLevel(entry.id, boss);
              const chance = combatDropChance(entry.weight / total, entry.id) * gearRetention(entry.id, boss);
              return `${level > 1 ? 'Lv ' + num(level) + '+ · ' : ''}${pct(chance, 2)}`;
            };
            const rows = RARE_DROP_TABLE.map((entry) => [`${entry.min ? `${num(entry.min)}–${num(entry.max)} ` : ''}${itemName(entry.id)}`,
              odds(entry, false), odds(entry, true)]);
            return { table: { head: ['Item', 'Monster roll', 'Boss roll'], rows } };
          },
        ],
        see: ['drops'],
      },
      {
        id: 'clues', title: 'Clue scrolls',
        summary: 'Riddles that lead to a reward casket.',
        body: [
          'Monsters rarely drop a **clue scroll** (about 1 kill in 160 for the weakest, up to 1 in 20 for high levels and bosses), and only while you are not already carrying one. Read it for a riddle pointing to a landmark, go there and dig. Each step gives the next riddle; the last opens a reward casket.',
          () => ({ table: { head: ['Tier', 'Dropped from level', 'Steps', 'Casket rolls'], rows: clueRows() } }),
        ],
        see: ['collection-log'],
      },
      {
        id: 'collection-log', title: 'The Collection log',
        summary: 'Tick off every unique drop; full pages earn titles.',
        body: [
          'The **Collection log** (Journal → Awards) has a page for every source of loot: each boss, champions, Slayer, each clue tier, the Endless Gate and the life skills\' rare finds. An item is ticked off when it drops (with a count), and finishing a page earns a title to wear.',
        ],
        see: ['pets', 'clues'],
      },
      {
        id: 'pets', title: 'Pets',
        summary: 'Very rare companions from bosses and life skills.',
        body: [
          `Every boss and every life skill has a **pet**. A boss kill rolls 1 in ${num(BOSS_PET_RATE)} at first, getting better by one for each kill of that boss down to 1 in ${num(BOSS_PET_FLOOR)}. Each life-skill action rolls 1 in ${num(SKILL_PET_RATE)}.`,
          'A new pet follows you straight away. Choose or dismiss your follower from the Pets section of the Collection log; pets take no bag space.',
        ],
        see: ['collection-log', 'bosses'],
      },
      {
        id: 'coin-purse', title: 'Coins and the Coin purse',
        summary: 'What coins are for: the Pasar malam, restoring the kampong, the fortune teller, and Thieving, the coin skill.',
        body: [
          'Open the **Coin purse** from the quick bar or search, the For you list or the Thieving skill guide. Coins are paid from your pack first, then your bank.',
          { list: [
            `**The Pasar malam**: a night market whose goods change every day, each with a limit a day: upgrade stones, refine scrolls, clue scrolls and the best food. From Thieving ${BACK_LANE_LEVEL} its **back lane** sells upgrade wards and hard clue scrolls, and from Thieving ${COLLECTOR_LEVEL} a **collector's piece**, a rare drop you would otherwise wait a long time for.`,
            `**Restore the kampong**: ${LANDMARKS.length} old landmarks, from ${num(LANDMARKS[0].cost)} coins to ${num(LANDMARKS[LANDMARKS.length - 1].cost)}. Give as much as you like at a time; each one restored earns a title (wear it from the purse) and a lasting perk: better prices at every shop, or more at the market.`,
            '**The fortune teller**: in any Enchant window, reroll the three lines on offer for coins instead of a ward. Each reroll of the same piece costs half as much again that day.',
            '**The tinker** (the purse\'s Services tab): mends a worn Tinkering gadget to as good as new for coins, if you have no repair kit to hand.',
            `**Thieving** is the coin skill. **Light fingers**: every theft turns up coins in proportion to the XP it pays, so the best Thieving brings in more coins an hour than any other skill. **Silver tongue**: shops pay you a point more for what you sell every ${SILVER_STEP} Thieving levels (up to ${SILVER_MAX}%). **Back-lane contacts**: the market's prices come down a point every ${MARKET_OFF_STEP} levels (up to ${MARKET_OFF_MAX}%) and more of its goods are on show.`,
          ] },
          'Nothing in the purse is XP, and a shop never pays more for a thing than it asks for it.',
        ],
        see: ['upgrade-materials', 'clues', 'enchanting'],
      },
    ],
  },
  {
    id: 'gear-ch', title: 'Gear', icon: '🗡️',
    articles: [
      {
        id: 'gear-tiers', title: 'Gear tiers',
        summary: 'Equipment levels from Bronze through A-Worthy.',
        body: [
          'Each metal tier requires a minimum skill level. Train Defence for plate armour and the matching fighting skill for weapons.',
          () => ({ table: { head: ['Tier', 'Skill level'], rows: gearTierRows() } }),
          () => {
            const eq = ITEMS.eternal_platebody.equip;
            return `**Eternal combat gear**, including fitted pieces, requires both **overall Combat ${num(eq.combatLevel)}** and **level ${num(eq.req.defence)} in every skill listed** on the item.`;
          },
          'Bows, staves and wands follow the same ladder in wood, and bosses add their own unique pieces. The **Gear Guide** ranks every piece in a slot, best first; a green ▲ badge in your bag marks gear **Equip best** would wear in place of yours, and a red ▼ gear it would leave in the bag.',
          'Each class has a piece of equipment at fighting skill 60 and a Gilded version at 165. Find both under **Class equipment** at a crafting table, or defeat bosses and champions in the appropriate tier for a chance at your class’s piece. Look up the item in the Item Encyclopedia to see its current sources.',
          `Workshop sets range from **${HIGH_TIERS[0].name}** at Crafting ${num(workshopLevel(HIGH_TIERS[0].level))} to **${HIGH_TIERS.at(-1).name}** at Crafting ${num(workshopLevel(HIGH_TIERS.at(-1).level))}. Open a tier at a crafting table to see its material and the gear your class can use. Turn off **Ready only** to browse locked recipes. You can make the materials from Empyrean resources or earn them from bosses. See [[empyrean-life-skills]] for the recipes and bosses.`,
          'Wear the head, body and leg pieces from the same workshop set to earn its stat bonus. Fieldwork fittings count towards the set.',
          'Open **Gear → Fieldwork** to rework worn gear or an item in your bag. Choose two identical field finds. Each find adds its own pair of bonuses to the fitting. Search by stat or material, then compare the gains and losses before confirming.',
          'Choose **Offence** for estimated attack damage or **Defence** to survive more incoming attacks. The suggestions compare the selected piece with its current fitting. Tap a suggestion to preview it. Only confirming spends your finds.',
          'Short of a recommended find? Tap it to see the source, map and requirements. **Auto Gather** stops when the pair is in your bag. Use **Return to Fieldwork** to review the fitting. These trips end when you leave the game.',
          'You keep the item’s quality. Each fitting has separate refinement and enchantments. Replacing a fitting removes the previous bonuses. You can restore the original for free, but spent finds are gone.',
          `**A-Worthy equipment** has its own section at the crafting table. Defeat the Eternal Wyrm, Singa of Temasek or the Jade Emperor’s Dragon for crests. Bring the crests and the listed materials at **Crafting ${num(workshopLevel(AWORTHY_CRAFT_LEVEL))}**. Wearing the gear requires level **${num(AWORTHY_WEAR_LEVEL)}** in the relevant skill.`,
          `Wear the matching head, body and leg pieces of an A-Worthy set to unlock **${AWORTHY_RESOLVE.name}** on the action bar (${AWORTHY_RESOLVE.key} by default). ${AWORTHY_RESOLVE.desc} All five sets share a 60-second cooldown.`,
        ],
        see: ['equip-best', 'quality', 'mastery'],
      },
      {
        id: 'mastery', title: 'Gear mastery',
        summary: `Using your gear makes it stronger: ${MASTERY_RANKS[0].name} to ${MASTERY_RANKS[MASTERY_RANKS.length - 1].name}.`,
        body: [
          'Mastery belongs to a **gear type**, not one item: every sword shares Sword mastery, every plate body Plate body mastery. So moving up a tier keeps everything you have earned.',
          `Every kill gives each type you wear mastery XP: ${KILL_XP} for a level 1 monster and 10 more for every 100 levels (20 at level 100, 40 at level 300), so stronger monsters count for more; ${KILL_MULT.champion}x that for a champion, ${KILL_MULT.boss}x for an Endless Gate boss and ${KILL_MULT.worldBoss}x for a world boss. Each rank adds a share of the item\'s base stats:`,
          () => ({ table: { head: ['Rank', 'XP', 'Stat bonus'], rows: masteryRankRows() } }),
          `You can also feed life-skill materials or [[salvage|sacrifice spare gear]] to a type; those stop at ${MASTERY_RANKS[FEED_CAP_RANK].name}, so the ranks above come from fighting.`,
          `The last two ranks are unlocked by defeating world bosses: past ${MASTERY_RANKS[BATTLE_CAP_RANK].name}, only XP from bosses fought in the open world counts. Ordinary kills, Endless Gate bosses, materials and sacrifices add nothing more.`,
        ],
        see: ['quality', 'enchanting', 'carry-over'],
      },
      {
        id: 'quality', title: 'Quality',
        summary: 'Fine to Mythic: one copy\'s stats, multiplied.',
        body: [
          'Dropped and player-made gear can come with a **quality**, from Fine through Mythic. Quality belongs to the individual copy and multiplies its stats, including mastery bonuses. Crafting, Smithing and Fletching roll each finished piece separately. Crafting and Smithing improve those odds as your skill rises above the recipe’s level.',
          'For gear with a Crafting or Smithing recipe, choose **Improve quality** from the item’s pack menu to spend materials on a guaranteed next tier.',
          () => ({ table: { head: ['Quality', 'Stats', 'Monster', 'Champion', 'Boss'], rows: qualityRows() } }),
          'The chances above apply per piece when every quality is available. If a roll exceeds the encounter’s limit, it gives the highest unlocked quality instead. Crafting and workshop improvements use their own rules.',
          () => ({ table: { head: ['Quality', 'Monster or champion', 'Boss'], rows: QUALITY_ORDER.map(key => [
            QUALITY[key].label, 'Lv ' + num(lootUnlock(DROP_QUALITY_TIERS[key])), 'Lv ' + num(lootUnlock(DROP_QUALITY_TIERS[key], true)),
          ]) } }),
        ],
        see: ['mastery', 'champions', 'salvage'],
      },
      {
        id: 'enchanting', title: 'Enchanting',
        summary: `Up to ${MAX_ENCHANTS} bonus lines on an item, paid in upgrade stones.`,
        body: [
          `Enchanting adds up to **${MAX_ENCHANTS} bonus lines** to an item (every copy of that item shares them). Each attempt offers three random lines and you keep the one you pick. It costs upgrade stones (${[0, 1, 2].map((n) => enchantCost('bronze_sword', n).stones).join(', ')} for the first, second and third line) and coins (half the item's value plus 200).`,
          () => `Lines can be: ${Object.values(ENCHANT_LABELS).join(', ')} (physical damage for weapons and armour that hit, magic for casters). Lines grow with the item's level.`,
          'An **upgrade ward** lets you reroll the three offers. On a full item, a new line replaces one you choose.',
        ],
        see: ['auto-upgrades', 'refining', 'upgrade-materials', 'carry-over', 'glyphs'],
      },
      {
        id: 'glyphs', title: 'Glyphs (the Enchanting skill)',
        summary: 'Glyphs bound onto gear: burns, chills, sparks, poison, echoes, lifesteal, crits, pierce, speed, wards, thorns, ripostes, quakes, mending and Faith.',
        body: [
          'The **Enchanting** life skill makes runes, glyphs and charms at an enchanting table in Kampong Glam or Kranji. Mine rune essence at deposits across the island, including the outcrop by MacRitchie Reservoir. Glyphs past tier I take a crystal from Mining. Tier VII uses Empyrean ore, nacre and dawn-silk paper.',
          () => ({ list: Object.entries(GLYPH_KINDS).map(([k, K]) => `**${K.name}** (${K.side === 'offence' ? 'weapons, rings, amulets, gloves' : 'armour, shields, boots, capes'}): ${K.what}`) }),
          `**Bind** a glyph onto a piece at the table. Every copy of the item shares it, and an eligible [[carry-over|gear upgrade]] can carry it over. Every piece has one socket, and a weapon a second from Enchanting ${num(SECOND_SOCKET_LEVEL)}. ${Object.keys(GLYPH_KINDS).length} kinds and ${GLYPH_TIERS.length} tiers, from Enchanting ${num(GLYPH_TIERS[0].level)} to ${num(GLYPH_TIERS.at(-1).level)}. A kind's power stops at ${POWER_CAP}, so a mix pays best. The kinds that go off by chance (Ember, Frost, Storm, Venom and Echo on a blow, Riposte and Quake on a blow taken) share a limit on each side, so a full set of them still can't go off every time.`,
          '**Arcane shards** drop from every boss, from champions now and then, and rarely from strong monsters. They empower a bound glyph (+1 to +3, 12% more each), lift it out whole, or transmute it into another kind on the same side. Shattering a glyph is free; it is lost.',
          '**Charms** give a glyph\'s power for ten minutes, one at a time. Empyrean charms take prism glass from Archaeology and simurgh pinions from Hunter.',
        ],
        see: ['enchanting', 'refining', 'carry-over', 'empyrean-life-skills'],
      },
      {
        id: 'tinkering', title: 'Tinkering and gadgets',
        summary: 'Cogs from bars, parts from spare gear, gadgets that help the life skills.',
        body: [
          'The **Tinkering** life skill is worked at a tinker\'s bench (Kampong Glam and Kranji, by the lumber yards). Hammer Smithing\'s bars into **cogs**, four to a bar, and **take spare gear apart** for scrap, fine and boss parts: another road for gear you won\'t wear, beside sacrifice and dismantle.',
          () => ({ list: Object.values(GADGET_KINDS).map((K) => `**${K.name[0].toUpperCase() + K.name.slice(1)}**: ${K.what}.`) }),
          `**Gadgets** come in ${GRADES.length} grades (Tinkering ${GRADES.map((g) => num(g.level)).join(', ')}). Carry one to boost its skill. Only the best gadget for each skill counts. Each grade lasts ${GRADES.map((g) => num(g.uses)).join(', ')} uses respectively. A worn gadget takes a **repair kit** from your pack. Island gadgets for daily orders never wear out. For help in a fight, try Enchanting.`,
        ],
        see: ['salvage'],
      },
      {
        id: 'refining', title: 'Refining',
        summary: `★1 to ★${MAX_REFINE}: more stats, more risk.`,
        body: [
          `Refining raises an item from ★1 to **★${MAX_REFINE}**. Each level adds a share of its base stats: 6% a level to ★9, 10% to ★12 and 15% to ★15 (${pct(refineGain(MAX_REFINE))} at ★${MAX_REFINE}). Every attempt costs refine scrolls, and the higher you go the riskier it gets:`,
          { list: [
            '**From ★6** an attempt can fail (the scrolls are used up).',
            '**From ★10** it can also drop a level.',
            '**From ★13** it can break the item and reset the refine.',
          ] },
          'An **upgrade ward** in your pack takes the blow of a drop or a break instead (it is used up, and the attempt counts as a plain failure).',
        ],
        see: ['auto-upgrades', 'enchanting', 'upgrade-materials', 'carry-over'],
      },
      {
        id: 'auto-upgrades', title: 'Automatic gear upgrades',
        summary: 'Use the supplies in your pack to refine or enchant worn gear over time.',
        body: [
          'Open **Gear → Improve** to turn on **Auto refine** or **Auto enchant** and see their status. They run while you play and wait during manual upgrade choices.',
          'Auto refine spends refine scrolls on worn gear up to **★15**. From ★10, it requires an **upgrade ward** in your pack for each attempt. The ward is spent only if it prevents a downgrade or break.',
          'Auto enchant spends upgrade stones and coins to fill empty lines. It picks the best of the offered enchantments for your combat style and keeps all existing lines.',
        ],
        see: ['refining', 'enchanting', 'upgrade-materials'],
      },
      {
        id: 'upgrade-materials', title: 'Upgrade stones, wards and scrolls',
        summary: 'Where they come from and what they do.',
        body: [
          { list: [
            '**Upgrade stones** pay for enchanting. They drop from anything (most from bosses and champions), from dismantled gear and the Endless Gate, and Smithing can forge them.',
            '**Upgrade wards** reroll enchant offers and protect a refine. Bosses always leave some, champions sometimes; Crafting makes them too.',
            '**Refine scrolls** pay for refining. Rare from monsters, likelier from champions, a few from every boss; Smithing hammers them from adamant.',
          ] },
        ],
        see: ['enchanting', 'refining', 'salvage', 'endless-gate'],
      },
      {
        id: 'carry-over', title: 'Carrying upgrades over',
        summary: 'Better gear takes your refine and enchantments with it.',
        body: [
          'When you put a better piece into a slot, it can take over the old piece\'s refinement, enchantments and bound glyphs.',
          { list: [
            `**Refine** levels swap when the old piece has more stars. The full level carries over, up to ★${MAX_REFINE}.`,
            '**Enchantments** fill open slots on the new piece and replace weaker lines. Each line can only move to a piece that can roll it.',
            '**Glyphs** keep their tier and empowerment. The strongest compatible glyphs fill the new piece\'s unlocked sockets. Any that are displaced go back to the old piece, and a weapon still worn in the other hand keeps its glyphs.',
            '**Mastery** never needs moving: it belongs to the gear type.',
          ] },
          'A weapon keeps its style (a staff never takes a sword\'s upgrades). Nothing is ever copied, only moved, so swapping back and forth can\'t make more of anything.',
        ],
        see: ['mastery', 'equip-best'],
      },
      {
        id: 'equip-best', title: 'Equip best',
        summary: 'Choose a purpose and equip your strongest gear for it.',
        body: [
          `**Equip best in slot** (Bag → Worn gear) compares the gear you wear and carry as if each piece were refined to **★${MAX_REFINE}** with the best enchantments it can roll for your combat style.`,
          { list: [
            '**General** balances damage against regular monsters and elite enemies.',
            '**Packs** favours damage across groups of nearby monsters.',
            '**Bosses & Champions** favours damage against a single elite enemy.',
          ] },
          'Choose a purpose and press **Equip best** to switch gear. It compares the weapons your class can wield and weighs both hands together.',
          'Swapping uses your actual upgrades and the usual [[carry-over|carry-over rules]]: each piece you take off hands its ★, enchantments and glyphs to the piece that takes its place.',
          'The Equip best key, the quick bar and What next plan for **General**.',
        ],
        see: ['gear-tiers', 'weapon-grips'],
      },
      {
        id: 'salvage', title: 'Sacrifice and dismantle',
        summary: 'Turn spare gear into mastery or upgrade materials.',
        body: [
          'Spare gear (any class\'s, any slot) can be used up two ways, from the Gear Mastery window or the item\'s menu:',
          // Worked out when shown: salvage.js can load first and reach this file
          // through game.js (gearscore.js imports it) before its numbers are set.
          () => ({ list: [
            `**Sacrifice** it to the mastery of its own gear type for ${SACRIFICE_XP}x its worth in mastery XP, more for a refined piece and as your mastery climbs (up to ${MASTERY_RANKS[FEED_CAP_RANK].name}).`,
            `**Dismantle** it into upgrade stones and sometimes a refine scroll. A Legendary piece has a ${pct(WARD_CHANCE.legendary)} chance of a ward, a Mythic one ${pct(WARD_CHANCE.mythic)}, and a boss unique ${pct(WARD_CHANCE.unique)} or more.`,
          ] }),
          () => `A piece's worth grows with its level, how high it ranks in its slot, and its quality: ${QUALITY_ORDER.map((k) => `${QUALITY[k].label} x${QUALITY_MULT[k]}`).join(', ')}. Boss uniques and signature weapons are worth far more.`,
          'You are warned before using up something you might want, like your best copy or a high quality.',
        ],
        see: ['mastery', 'offering-shrine', 'upgrade-materials'],
      },
      {
        id: 'offering-shrine', title: 'The A-Worthy Monument',
        summary: 'Pray, offer bones for Prayer XP or give items for permanent blessings.',
        body: [
          `Use any **A-Worthy Monument** to restore health and Faith. Under **Prayer & bones**, offer bones for **${ALTAR_XP_MULT}×** the Prayer XP from burying them.`,
          () => `Choose **Offer items** to earn shrine points from life-skill materials (a tenth of their value), spare gear and other goods (their value ÷ ${GOODS_RATE}). Bones given here earn points instead of Prayer XP. Spend points under **Blessings** to improve these permanent combat bonuses.`,
          () => ({ table: { head: ['Blessing', 'Each rank'], rows: shrineRows() } }),
          `Ranks have no cap; each costs more than the last (rank 1: ${num(shrineCost(1))} points, rank 10: ${num(shrineCost(10))}, rank 25: ${num(shrineCost(25))}).`,
        ],
        see: ['salvage', 'skills-overview'],
      },
    ],
  },
  {
    id: 'skills-ch', title: 'Skills', icon: '⛏️',
    articles: [
      {
        id: 'skills-overview', title: 'All the skills',
        summary: 'Combat, gathering, making and the rest.',
        body: [
          () => ({ table: { head: ['Skill', 'What it does'], rows: STAT_ROWS() } }),
          'Tap a skill in the Skills tab for its guide: where to train, what you can make, and a **Go** button to walk to the nearest spot.',
        ],
        see: ['classes', 'golden-hours', 'skill-unlocks', 'skill-chains'],
      },
      {
        id: 'golden-hours', title: 'Golden hours',
        summary: `Each life skill earns x${GOLDEN_HOUR_XP} XP at its own time of day.`,
        body: [
          `A game day lasts ${mins(DAY_CYCLE_MS)}. Each life skill has a **golden hour**, a twelve-hour window on the in-game clock (about five real minutes, half the day) when its XP is worth **x${GOLDEN_HOUR_XP}**:`,
          () => ({ table: { head: ['Skill', 'When', 'Game time'], rows: goldenHourRows() } }),
        ],
        see: ['skills-overview', 'levels-xp'],
      },
      {
        id: 'skill-unlocks', title: 'Skill unlocks',
        summary: `New resources and recipes unlock all the way to life skill level ${num(LIFE_MAX_LEVEL)}.`,
        body: [
          `Open a **Skill Guide** to see the levels for resources, tools and recipes. For example, you can mine iron at **Mining ${num(resourceLevel(15))}** and coal at **Mining ${num(resourceLevel(30))}**. Smelt them together at **Smithing ${num(workshopLevel(30))}** to make steel.`,
          `Life skills also give bonuses at milestones such as **${UNLOCK_LEVELS.join(', ')}**. Each skill's article lists its own unlocks, including double yields, quicker actions or a teleport to a training spot. Skill teleports share a 5-minute cooldown.`,
          `Past the last rung every bonus they give keeps growing, a little with every level, to **x${UNLOCK_TOP_MULT}** by level ${num(MAX_LEVEL)} and on at that pace to **x${(1 + (UNLOCK_TOP_MULT - 1) * towardTop(LIFE_MAX_LEVEL, UNLOCK_LEVELS[UNLOCK_LEVELS.length - 1])).toFixed(2)}** at ${num(LIFE_MAX_LEVEL)} (teleports and recipes stay as they are). The ladders show each rung before that growth; a skill's guide shows how much more they give you now.`,
          'Separately, every 20 levels of a fighting skill or Agility unlocks a passive perk, and every level of a life skill adds a little to its life skill perk: both help in a fight.',
        ],
        see: ['skills-overview', 'skill-chains'],
      },
      {
        id: 'skill-chains', title: 'Skill chains',
        summary: 'Life skills that feed one another.',
        body: [
          'The life skills lean on each other: logs feed Firemaking, Fletching and Construction (as planks), ore becomes bars for Smithing (and nails for Construction), raw fish and meat go to Cooking, crops to Herblore.',
          () => `Some makes boost another skill. ${Object.entries(GATHER_CONSUMABLES).map(([s, c]) => `${AOrAn(itemName(c.id).toLowerCase())} in your pack adds ${pct(c.double)} double ${SKILL_BY_ID[s].name} yield`).join('; ')}. Herblore brews can raise Fishing, Hunter and Mining yields, and boss-fight meals cook from Hunter meat, farmed herbs and fish.`,
        ],
        see: ['skills-overview', 'auto-gather', 'coast-and-canopy', 'empyrean-life-skills'],
      },
      {
        id: 'coast-and-canopy', title: 'Coast and Canopy',
        summary: 'Local hunts, working shores and workshop recipes in Ubin, Changi and Mandai.',
        body: [
          `**Pulau Ubin.** Chop rhu at Woodcutting ${num(resourceLevel(46))}, fish for crescent grunter at Fishing ${num(resourceLevel(51))}, and dig at the netmakers’ yard from Archaeology ${num(resourceLevel(52))}. The yard’s cord and shells from pistol shrimp go into the Rhu surf rod. Restore three netmakers’ relics for Curator Siti’s museum collection.`,
          '**Changi Coast.** Mine brine clay, forage sea purslane and fish for longfin squid. At the local wheel, turn the clay into salt-glaze jars for cooking and tea. At the paper press, combine saltgrass fibre with ink from reef squid. You can cook Changi purslane squid for a brief reduction in damage taken.',
          '**Mandai Rainforest.** Gather Damar logs, glade ginger and resin, and mine garnets. Polish garnets at a crafting table to use them in rings and a mining infusion. Bring Changi ink paper and meet the local flying frogs to make a Damar resin wand.',
          'Open the relevant Skill Guide and use **Go** to reach a source. The Monster Codex lists the wildlife and its drops, and the Slayer Master assigns all three families.',
        ],
        see: ['skill-chains', 'skills-overview', 'empyrean-life-skills'],
      },
      {
        id: 'empyrean-life-skills', title: 'Empyrean life skills',
        summary: `Smelt Empyrean bars at Smithing ${num(workshopLevel(EMPYREAN_LEVEL))} and mine the ore at Mining ${num(resourceLevel(EMPYREAN_LEVEL))}.`,
        body: [
          `At **level ${num(resourceLevel(EMPYREAN_LEVEL))}** in the relevant skill, you can work Empyrean deposits, trees, fishing spots, reefs and dig sites. Forage for dawnfern, grow dawn lilies or hunt for simurgh pinions. Open a Skill Guide and use **Go** on a source to find a route.`,
          `At **Smithing ${num(workshopLevel(EMPYREAN_LEVEL))}**, smelt one Empyrean ore with one granite to make a bar for gathering tools. Cook voidfin into fillets or brew Empyrean elixir from dawn lilies, simurgh pinions and Empyrean ash.`,
          'Mine ore, dive for nacre and turn dawn silk into paper to make tier VII glyphs. Prism glass and simurgh pinions go into Empyrean charms.',
          { heading: 'Equipment materials' },
          'Bring a **chisel** and the ingredients below to a crafting table, or defeat the listed boss for the same material. Open the matching tier at the table to see how many you need for each piece of gear.',
          () => ({ table: { head: ['Material (Crafting level)', 'Ingredients', 'Boss'], rows: HIGH_TIERS.map(({ level, material, inputs, boss }) => [
            `${itemName(material)} (${num(workshopLevel(level))})`, inputs.map(([id, qty]) => `${qty} × ${itemName(id)}`).join(', '), getNpc(boss).name,
          ]) } }),
        ],
        see: ['skill-chains', 'glyphs', 'gear-tiers'],
      },
      ...SKILLS.filter((s) => SKILL_UNLOCKS[s.id]).map((s) => ({
        id: `skill-${s.id}`, title: s.name,
        summary: s.desc,
        body: [
          s.desc,
          ...(s.id === 'fishing' ? [
            'Bring a **fishing rod** and keep your selected bait or lure in your **bag**. From level 1, try the starter soft plastic grub for tilapia and gourami at Kampong Glam pond or anchovies and sardines at Sentosa.',
            'Open **Fishing → Fish catalogue** to browse all species, including ones you have yet to unlock. Select **Highest XP** to compare catches. Tap a fish for its waters and tackle, then **Preview** for the odds at your level.',
            'Two fish in the same pond can earn different XP. At the same Fishing level, scarcer species pay more. A species keeps its base reward across waters. **Waters & Auto** shows the average for each spot with your current tackle.',
            `A cast starts at ${sec(FISH_CAST_TICKS)}. Your rod, class and tackle change that time. Open **Bait & lures** to see how the water, weather, time of day and coastal tide affect each choice. Select a target fish to compare the tackle in your bag.`,
            'Try a **surface popper** at dawn or dusk, a **diving minnow** in rain, or **marine worms** on the flats at low tide. After dark, try **Egi** at high tide for bigfin reef squid.',
            'A dark swirl marks a passing school. Use matching tackle there to halve your cast time and hook only that species. When the school leaves, your usual speed and catch mix return.',
            'Every fish in a double or triple catch earns XP. Rarer, higher-level fish give more. Moonfish, lantern koi and abyssal stargazers earn extra XP at night.',
            'Buy tackle at the **General Store** or **Siloso Surf Shack**, craft it or collect it from monsters. Tap **Find item** in the tackle picker for shops, recipes and drops. You can preview the odds before you buy.',
            'Freshwater takes artificial lures. In brackish and salt water you can also try marine worms, prawns, squid strips or tamban. A landed cast uses one piece of bait or wears your lure, even on release.',
            'Watch **Durability** in **Bait & lures**. A torn tail, chipped lip or bent hook slows your next casts. A sharp bite or heavy pull can break a lure. You keep the catch and automatically fit a matching spare from your bag. You can also replace a worn lure early.',
            'Every combination needs at least two unlocked species, with one exception. **Egi** only catches bigfin reef squid, and only that jig can catch them. Try Sentosa, Pulau Hantu or the Southern Islands. For longfin squid at Changi, try a metal micro jig instead.',
            () => ({ table: { head: ['Bag item', 'Per cast', 'Possible catches'], rows: Object.values(TACKLE).map(t => [
              itemName(t.itemId), t.consumable ? 'Uses 1' : 'Takes wear',
              Object.keys(t.weights).map(id => itemName(id).replace(/^Raw /, '')).sort().join(', '),
            ]) } }),
            'Auto Gather uses your selected tackle and skips incompatible waters. If supplies run out, restock or select another item in your bag.',
          ] : []),
          ...(s.id === 'parenting' ? [
            'Open **Skills → Parenting** to care for your baby A-Worthling anywhere. The baby follows you alongside your pet. Switch off **Show baby on map** to hide your little one while keeping the same care routine.',
            `Choose any activity to earn XP. The highlighted activity matches the baby’s request, awards **${Math.round(CARE_MATCH_BONUS * 100)}% extra XP** and moves on to the next request. There is no deadline. No items are used.`,
            () => ({ table: { head: ['Activity', 'What to do'], rows: CARE_ACTIONS.map((a) => [a.name, a.detail]) } }),
            'Turn on **Auto-care** to follow the routine while you explore, gather or fight. Turn it off to choose activities yourself. The **Care journal** counts each activity, and the **Milestones** list records the moments you share.',
            'Each milestone raises the base XP of all five activities. The care buttons show the XP at your level before temporary boosts.',
            { heading: 'Family decisions' },
            'From **level 40**, you can make ten decisions in order. Each offers three plans. Confirming one spends coins from your bag and closes the other two choices permanently. Auto-care never chooses or pays.',
            'While a decision is waiting, free care earns **25% of normal Parenting XP**. Choosing restores full XP. Do the activity in the plan two to six times, yourself or with Auto-care. It counts even when Baby requests something else.',
            'Completing a plan adds a memory and **+1% XP** to the chosen group. Focus on Combat, Gathering or Production, or spread the ten bonuses across them. Five Gathering memories, for example, give +5% Gathering XP. You can finish plans even at the Parenting level cap.',
            () => ({ table: { head: ['Level', 'Decision', 'Coins'], rows: FAMILY_CHAPTERS.map(c => [num(c.level), c.title, num(c.options[0].cost) + '–' + num(c.options.at(-1).cost)]) } }),
            () => ({ table: { head: ['Level', 'Milestone', 'Memory'], rows: PARENTING_MILESTONES.map((m) => [num(m.level), m.name, m.detail]) } }),
          ] : []),
          ...(s.id === 'sailing' ? [
            'Start at **Changi landing** and chart the crossing to Pulau Ubin. Choose **Set sail** or **Carry freight** to bring back one supply per crossing in either direction. Direct passage and Auto practice give no supplies.',
            () => ({ table: { head: ['Level', 'Crossing', 'Supply'], rows: SAILING_FINDS.map(({ id, level, voyages }) => {
              const { from, to } = voyages[0];
              return [num(level), `${LANDINGS[from].name} ↔ ${LANDINGS[to].name}`, itemName(id)];
            }) } }),
          ] : []),
          ...(s.id === 'diving' ? [
            'Dive for **sea grapes** at Sentosa Beach and **kombu** off Pulau Ubin for the hawker stall. Bring **abalone shells** from Changi Coast and **sea sapphires** from the Southern Islands to the pottery wheel.',
          ] : []),
          ...(s.id === 'archaeology' ? [
            'Look for the **Old porcelain wharf** at Marina Bay and the **Old dragon kiln** in Tuas Docklands. Each has three relics to restore for the museum. Save two matching shards for each restoration before using the extras at the pottery wheel.',
          ] : []),
          ...(['pottery', 'tea_blending'].includes(s.id) ? [
            'Fire a vessel at a **pottery wheel**, then bring it to a **tea counter** with the other ingredients. Start with a lotus petal cup and a pomelo from a surplus fruit crate.',
            { list: [
              '**Honey pomelo tea** uses a lotus petal cup. Press paper reed into the clay for its petals.',
              '**Pandan barley tea** uses a straw-glazed bowl. Collect rice straw and glaze ash from a potter’s reuse bench.',
              '**Straits chai** uses an abalone gaiwan. Pair an abalone shell with an indigo shard from the old wharf.',
              '**Sapphire oolong** uses a sapphire teapot. Combine sea sapphire with a sherd from the old dragon kiln.',
            ] },
          ] : []),
          ...(s.id === 'freeganism' ? [
            'Bring supplies from the **noodle pantry** to the hawker stall for prawn bee hoon. The **weaver’s sharing shelf** supplies rattan for the kingfisher kite and silk for the moon hare kite.',
            'Start at a **Surplus snack tray** in Kampong Glam. Choose **Reclaim** to collect both items in a row below. The pair earns XP once per search. You need no tools. Food comes from sharing trays where neighbours and stalls set it aside.',
            'Ask before taking anything. Collect food directly from donors and volunteers. They check freshness, storage, seals and dates. **Never take food from bins.**',
            'A search can yield **one extra offer**, even when you clear a whole lot. Look for oddly shaped capsicums and short corn at the fruit crate, shirts at the void deck and tested appliances at the repair corner. The catalogue shows the odds at each site.',
            'Open **Neighbourhood requests** in Freeganism to give one of each requested item from your bag. Volunteers deliver the pair and you earn reputation in their region. You can help again whenever you have another pair.',
            'Look for second-hand furniture at void decks. Save wooden stools for **Rattan chairs** or a **Sleeping mat** at home. Use recovered cogs in Tinkering and planks and nails in Construction. Check Tuas and Semakau for high-level materials.',
            () => ({ table: { head: ['Level', 'Search site', 'Guaranteed pair'], rows: RECLAIM_SITES.map((r) => [num(r.level), r.name, `${itemName(r.gives)} + ${itemName(r.fibre)}`]) } }),
            'Use the **Freeganism** map filter or search for the item you want. Tick several sources in the skill guide and start **Auto Gather** to move between them as they restock.',
          ] : []),
          SKILL_HOURS[s.id] ? `Golden hour: **${SKILL_HOURS[s.id].when}** (${SKILL_HOURS[s.id].why}).` : null,
          { tip: 'Open the skill\'s guide from the Skills tab for every spot, recipe and requirement.' },
          () => ({ table: { head: ['Level', 'Unlock', 'Effect'], rows: unlockRows(s.id) } }),
        ].filter(Boolean),
        see: ['skill-unlocks', 'golden-hours', ...(['farming', 'kopi_brewing', 'kueh_making'].includes(s.id) ? ['kopitiam'] : []),
          ...(s.id === 'freeganism' ? ['auto-gather', 'home', 'skill-tinkering', 'skill-construction'] : [])],
      })),
      {
        id: 'gathering-streaks', title: 'Gathering streaks',
        summary: `Gather on and on for up to +${pct(STREAK_TIERS * STREAK_XP_STEP)} XP.`,
        body: [
          `Every successful gather in the same skill adds to a **streak**. Each ${STREAK_STEP} in a row adds +${pct(STREAK_XP_STEP)} XP in that skill, up to ${STREAK_TIERS} steps (+${pct(STREAK_TIERS * STREAK_XP_STEP)}), and makes [[lucky-finds]] a little likelier.`,
          `Change skill, or go ${secs(STREAK_GAP_TICKS)} without a catch, and the streak starts again: long enough to walk to the next tree, not long enough for a trip to the bank.`,
        ],
        see: ['lucky-finds', 'resource-zones', 'auto-gather'],
      },
      {
        id: 'lucky-finds', title: 'Lucky finds',
        summary: `About 1 gather in ${num(LUCKY_RATE)} turns up a little cache.`,
        body: [
          `Any Woodcutting, Mining, Fishing, Hunter, Diving or Archaeology gather has a 1 in ${num(LUCKY_RATE)} chance of a **lucky find**, ${pct(LUCKY_STREAK_BONUS)} likelier for each step of your [[gathering-streaks|streak]].`,
          { list: [
            'Coins (more at higher-level nodes).',
            "The skill's own rare find: a bird's nest from trees, a gem from rocks, a pearl from fishing, a bundle of feathers from Hunter, a seed pearl or two from Diving, a handful of old coins from Archaeology.",
            'A burst of XP, about five gathers\' worth.',
          ] },
          'A sparkle and a banner tell you when one turns up.',
        ],
        see: ['gathering-streaks', 'collection-log'],
      },
      {
        id: 'skilling-contracts', title: 'Daily skilling contracts',
        summary: `${GATHER_CONTRACTS} gathering jobs a day from Cikgu Surya.`,
        body: [
          () => `Cikgu Surya in Kampong Glam hands out **${GATHER_CONTRACTS} skilling contracts** a day, each in a different skill from ${CONTRACT_SKILLS.map((s) => SKILL_BY_ID[s]?.name || s).join(', ')}: "gather 25 to 50 times at one kind of node", picked from the best nodes you can use.`,
          `Each pays coins and XP the moment it is done. Clear all ${GATHER_CONTRACTS} on back-to-back days to build a streak worth +${pct(CONTRACT_STREAK_STEP)} pay a day, up to +100%.`,
        ],
        see: ['bounties', 'resource-zones'],
      },
      {
        id: 'resource-zones', title: 'Resource zones',
        summary: 'Named places packed with one skill\'s nodes.',
        body: [
          'A few places are packed with one life skill\'s nodes, laid out in a tidy grid with a signpost in the middle: somewhere worth settling in to train. Walking in tells you what it holds and the levels it wants, and the world map labels each one.',
          { list: [
            '**Ubin Granite Quarry** (Mining) and **Tekong Deep Mine** (Mining).',
            '**Jurong Timberland** (Woodcutting) and **Coney Old-Growth Woods** (Woodcutting).',
            '**Changi Fishing Pier** (Fishing).',
            '**Buloh Hunting Grounds** (Hunter).',
          ] },
          'A working ground is **calm**: the monsters camped beside it do not attack on sight (you can still fight them). Each one you walk into counts as a [[discoveries|discovery]].',
        ],
        see: ['gathering-streaks', 'skilling-contracts', 'auto-gather'],
      },
      {
        id: 'do-all', title: 'Do all at a station',
        summary: 'Smelt, cook, fletch or brew everything you can in one go.',
        body: [
          '**Do all** at a crafting station works through every recipe you can make there, best first, one after another, until nothing is left you can make: smelt all your ore, cook all your fish, fletch all your logs, brew all your herbs, smith all your bars, craft all your gems and clay.',
        ],
        see: ['skill-chains', 'auto-gather'],
      },
    ],
  },
  {
    id: 'auto-ch', title: 'Auto play', icon: '🤖',
    articles: [
      {
        id: 'auto-battle', title: 'Auto battle',
        summary: 'Press T and your hero hunts, eats and uses skills alone.',
        body: [
          'With **Auto Battle** on (T, or the Battle switch), your hero picks monsters, fights, eats when hurt, uses skills and braces against heavy blows. Moving manually turns it off. Use T or the Battle switch to start it again. The ⚙ button beside the switches opens Auto Battle settings.',
          { list: [
            '**Eat food**: never, or below 25%, 40% or 60% life.',
            '**What to fight**: anything, or one kind of monster near you. Anything attacking you is always fought.',
            '**Bosses** lets you skip bosses or take on ones you can beat. Champions count as monsters of their species.',
            '**Targets** offers *Bosses first*, *Bosses only*, *Monsters first* and *Nearest*. Bosses only searches the map. Monsters first keeps nearby bosses as a fallback. Nearest compares walking distances. You still defend yourself.',
            '**Boss attacks**: auto dodge steps out of red markers for you (each dodge trains Agility), or leave dodging to you.',
            '**Skills**: use every skill when it is ready and put each buff back up as it runs out, or leave the skills to you.',
          ] },
          'Auto battle uses equipped weapon Specials as their energy bar allows. Two weapons with Specials take turns spending that energy. Auto battle also uses up [[focus-rested|Focus]].',
        ],
        see: ['auto-gather', 'auto-quest', 'focus-rested'],
      },
      {
        id: 'auto-gather', title: 'Auto gather',
        summary: 'Start and stop automatic life skills, choose resources and see what each job uses.',
        body: [
          'Open **Life skills → Auto** to choose a skill. The cards show supplies and requirements. Tap a running skill to **Stop Auto**. You can also start or stop from the skill’s guide.',
          '**Make all** can use materials for several recipes at the same station. **Firemaking** lets you choose how many logs to burn. **Auto-sell** sells eligible dishes from both your bag and bank.',
          'Sailing, Photography, Textile Arts and Music repeat free practice for XP. Play the activities yourself for orders, discoveries and daily rewards. **Auto-care** can run alongside another skill.',
          'Tick the types you want in a skill guide, then press **Start Auto Gather**. The **Life skills** shortcut uses the same picks. With no picks for that skill, both start at the best safe source you can use. Community Gardening’s shortcut tends your own plots first.',
          'Auto Gather skips spots that are depleted, unsafe or missing a required tool. It moves on when a resource runs out. At endless spots such as fishing pools, it switches after ten ticks of successful gathering if another pick is ready.',
          'Press **Y** to switch Auto Gather on or off. It follows your current resource or resumes your last kind if it’s nearby. Gathering a checked type uses your picks for that skill. Choose an unchecked type to focus on that one without losing your saved picks.',
          'Each skill remembers its **Gather range**. The default is **20 tiles** from where you start. Choose **10 tiles** for a smaller patch or **30 tiles** for a larger one. Changing the range during a round centres it on your current tile.',
          `Auto Gather takes the **MRT** when it saves walking and you can pay **${MRT_FARE} coins** per ride. It keeps the station and the whole walk inside your range. If no safe pick is ready, it waits for respawns. Choose **Anywhere** for longer trips and ferry crossings.`,
        ],
        see: ['auto-battle', 'skill-chains'],
      },
      {
        id: 'auto-quest', title: 'Auto quest',
        summary: 'Plan a quest order or let Auto quest choose your next step.',
        body: [
          'Open **Journal → Quests** to see the target and next step. Tap **Auto quest** or press **U** to switch it on or off. It can start quests, collect supplies, use Auto Battle for fights and hand in rewards.',
          'Tap **+ Queue** on each quest, then use **↑** and **↓** in **Quest queue** to set the order. **×** removes one entry. **Clear** removes the list. Your order is saved with your character. Auto quest stops after the last entry.',
          '**Go** and **Set main** move a quest to the front. Your main quest also sets the **Next quest** shortcut. Pinning other objectives only changes what appears on the HUD.',
          'With no selection, Auto quest favours ready hand-ins, then work in progress. It prefers nearby steps and your current chapter. If it cannot reach a suggested task, it tries another.',
          'If your chosen quest is blocked, check the requirement in the Journal. Meet it before resuming, or choose another quest. Moral choices are always yours.',
          'For **Class jobs**, take a job yourself and tap **+ Queue** or **Go**. You choose when to take another job.',
          'Ask the Slayer Master to run **Slayer** tasks automatically. To switch back, use **Go** on a quest. Steering pauses automatic play and dying turns it off.',
        ],
        see: ['story-quests', 'slayer', 'auto-battle'],
      },
      {
        id: 'focus-rested', title: 'Focus and rested XP',
        summary: 'How automatic play and time away affect your XP.',
        body: [
          `**Auto Battle and Auto Gather** spend Focus. With gradual recovery, a full bar lasts about ${mins(unattendedMs(FOCUS_MAX_MS))} of unattended online play. Click, steer or use action keys to refill it faster. Focus also recovers while you are away.`,
          `At **zero Focus**, automatic play continues at ${pct(TIRED_MULT)} XP and enemies drop fewer common items. Rare drops stay the same. Switch off automatic play to train at full XP immediately.`,
          `Time away builds **rested XP** at ${pct(RESTED_RATE)} of the time away, up to ${mins(RESTED_CAP_MS)}. Each XP gain earns **${RESTED_MULT}× XP** while rested. Only ticks that earn XP use up rested time.`,
          'Open **Skills** to see how the bonuses multiply for each life skill. A perfect Active quiz doubles XP. During Golden Hours that gives 3× XP, or 4.5× while rested.',
        ],
        see: ['auto-battle', 'levels-xp'],
      },
    ],
  },
  {
    id: 'quests-ch', title: 'Quests and goals', icon: '📜',
    articles: [
      {
        id: 'story-quests', title: 'Story quests',
        summary: 'The main quests and the quest points they give.',
        body: [
          'Quests are in the Journal tab. Tap one (or its **Go**) to travel to wherever it needs you next. Quest points mark your progress.',
          () => ({ table: { head: ['Quest', 'Quest points'], rows: storyQuestRows() } }),
        ],
        see: ['region-quests', 'auto-quest'],
      },
      {
        id: 'region-quests', title: 'Region quests',
        summary: 'A short quest line in every region, each with its own giver.',
        body: [
          'Every region has a short quest line with its own quest giver, running outwards from Kampong Glam by the fight level it asks for. Finishing one unlocks something: a teleport to the giver, a ferry, a shop, gathering spots or a permanent bonus.',
          () => ({ table: { head: ['Region', 'Quest', 'From fight level'], rows: regionQuestRows() } }),
        ],
        see: ['story-quests', 'regions'],
      },
      {
        id: 'bounties', title: 'Daily bounties and weekly challenges',
        summary: 'Three kill targets a day, and three tasks a week.',
        body: [
          '**Daily bounties**: three kill targets a day near your fight level, paid in coins. Finish all three for a bonus; on back-to-back days you build a **streak** worth +10% pay a day (up to +100%).',
          () => `**Weekly challenges**: each week features one region with three tasks: ${WEEKLY_TASKS.map((t) => t.text('the region').replace(/^./, (c) => c.toLowerCase())).join('; ')}. All three open a reward crate (a casket, coins, upgrade stones and a refine scroll).`,
        ],
        see: ['world-events', 'pest-control'],
      },
      {
        id: 'world-events', title: 'World events',
        summary: 'Something happening somewhere on the island.',
        body: [
          `Every ${Math.round(EVENT_GAP[0] * TICK_MS / 60000)} to ${Math.round(EVENT_GAP[1] * TICK_MS / 60000)} minutes of play a **world event** starts in a region. It is marked on the minimap and in the Journal with a **Go** button, and pays by your share of it.`,
          () => ({ table: { head: ['Event', 'Lasts'], rows: eventRows() } }),
          'Meteor and ancient tree events pay double XP and bonus resources. A rare fish shoal halves catch time and limits catches to the shoal’s species. You still earn the event completion reward.',
        ],
        see: ['bounties', 'world-bosses'],
      },
      {
        id: 'slayer', title: 'Slayer',
        summary: 'Tasks from Slayer Master Rajan; hit task monsters harder.',
        body: [
          'Slayer Master Rajan gives you a task: defeat a number of one family of monster (any rank counts). Higher Slayer levels unlock tougher families.',
          `On task you hit harder (+${SLAYER_DMG[0]}% at level 1, rising to +${SLAYER_DMG[1]}% at level ${SLAYER_FULL_LEVEL}) and get a chance of a second helping of loot (+${SLAYER_LOOT[0]}% to +${SLAYER_LOOT[1]}%). The Slayer helmet adds +${SLAYER_HELM_DMG}% on top.`,
          'Each finished task pays 10 Slayer points, 25 every fifth task and 50 every tenth. Points buy:',
          () => ({ table: { head: ['Reward', 'Points'], rows: SLAYER_REWARDS.map((r) => [`${r.qty > 1 ? `${num(r.qty)} ` : ''}${itemName(r.id)}`, num(r.cost)]) } }),
        ],
        see: ['auto-quest', 'pest-control'],
      },
      {
        id: 'pest-control', title: 'Pest Control',
        summary: 'Daily culling contracts from Officer Aziz.',
        body: [
          `Pest Control Officer Aziz in Kampong Glam hands out ${CONTRACT_COUNT} **culling contracts** a day ("Cull 25 rats in Bukit Timah"), paid in Pest Control tokens and coins. Tokens buy food, Hunter bait, a mosquito-net cape, gathering lamps and Codex quills.`,
          'Clearing harmless creatures by hand or with Auto Battle gives **10 base Hunter XP per creature level** (minimum 50) and counts towards [[codex-mastery]]. Your mosquito-net cape and active Stewardship perks apply.',
          '**Stewardship** ranks improve gathering yield, food healing and Hunter XP while you are Neutral. Earn points by planting seeds, stocking hives, using **Catch and release** in the Fishing guide, or doing conservation errands for residents.',
        ],
        see: ['codex-mastery', 'bounties'],
      },
    ],
  },
  {
    id: 'story-ch', title: 'The story and the island\'s people', icon: '📕',
    articles: [
      {
        id: 'main-story', title: `The main story: ${STORY_NAME}`,
        summary: `${STORY_CHAPTERS.length} chapters, from Kampong Glam to the edge of the Rift.`,
        body: [
          `Something is tearing the Shadow Rift open. **${STORY_NAME}** ties the region quest lines and a few story quests into one journey across the island, in ${STORY_CHAPTERS.length} chapters played in order. A chapter is done when all its quests are, however you finished them, so one can open already complete.`,
          'Opening a chapter plays its **scene** (the speaker comes to you, or a messenger runs up with a letter when they are far away); finishing one pays coins, an item, a title and a badge, and gives the chapter\'s lore page. Replay any scene from the Story page of the Journal.',
          () => ({ table: { head: ['Chapter', 'Title', 'Where', 'Title earned'], rows: storyChapterRows() } }),
          { tip: 'Scenes never interrupt auto battle or auto quest (their lines go to the chat instead), and never start mid-fight.' },
        ],
        see: ['story-events', 'lore-pages', 'region-quests'],
      },
      {
        id: 'story-events', title: 'Story events: raids, ransacks and messengers',
        summary: 'Small happenings in the world as the quest lines move on.',
        body: [
          'As a region\'s quest line moves on, little story events happen near its quest giver:',
          { list: [
            `**Ransack**: when a line begins, the giver\'s stall has been turned over. Tidy it up (it packs itself away after ${mins(RANSACK_TICKS * TICK_MS)}).`,
            `**Raid**: when a line reaches its named foe, ${RAIDERS} of the foe\'s gang raid the giver\'s patch for up to ${mins(RAID_TICKS * TICK_MS)}. Drive them off.`,
            '**Messenger**: when a chapter opens far from its speaker, a runner brings you the letter.',
          ] },
          'One runs at a time, and everything an event puts in the world is taken away again when it ends, when you fall, or when you reload.',
        ],
        see: ['main-story', 'region-quests'],
      },
      {
        id: 'lore-pages', title: 'Lore pages',
        summary: `${LORE.length} pages of the island\'s story to collect.`,
        body: [
          `There are **${LORE.length} lore pages** in ${LORE_SETS.length} sets: two for each region, and one for each chapter of the main story.`,
          { list: [
            `A region\'s **drop page**: any kill in that region may turn it up (about 1 in ${num(Math.round(1000 / LORE_DROP_PER_MIL))}, or 1 in ${num(Math.round(1000 / LORE_DROP_PER_MIL_BIG))} from a boss or champion).`,
            "A region's **hidden page**: a glinting note somewhere near its quest giver. Read it to take the page.",
            'A **chapter page**: each finished chapter of the main story gives its own.',
          ] },
          () => `Finishing a region's two pages wakes its **lore guardian**, a champion waiting by the hidden spot: beat it for coins and ${GUARDIAN_ITEM[1]} ${itemName(GUARDIAN_ITEM[0]).toLowerCase()}. Every chapter page together pays ${num(STORY_SET_REWARD.coins)} coins and the title "${STORY_SET_REWARD.title}".`,
          'Each page you hold counts as a [[discoveries|discovery]].',
        ],
        see: ['main-story', 'discoveries'],
      },
      {
        id: 'reputation', title: 'Region reputation',
        summary: 'From Stranger to Legend in every region.',
        body: [
          `Every region keeps a meter of how well its people know you, from Stranger up to Legend (at most ${num(REP_CAP)} points). Evil choices made there can sink it as far as ${num(REP_FLOOR)}: Distrusted.`,
          () => ({ table: { head: ['Rank', 'Points', 'Shop prices there', 'Title to wear'], rows: repRankRows() } }),
          'What moves it:',
          () => ({ table: { head: ['Deed', 'Points'], rows: repGainRows() } }),
          'Known: the quest givers greet you as a regular. Friend: they share the local news, and shops there give you a discount. Hero and Legend: a title. The Regions page of the Journal shows every meter. An older save starts with credit for what it had already done there.',
        ],
        see: ['choices', 'npc-memory', 'region-quests'],
      },
      {
        id: 'choices', title: 'Choices and their consequences',
        summary: `${MORAL_EVENTS.length} moral choices, and how the world remembers them.`,
        body: [
          `Here and there someone needs you: a crying child with a purse, a hawker who gave too much change, a beaten bandit. There are **${MORAL_EVENTS.length}** of these moments across the island, and each has a **good** and an **evil** answer.`,
          `A good answer gives karma towards good, often a little XP, and the **Blessed** buff: +${pct(BLESS_XP - 1)} combat XP for ${mins(BLESS_MS)} (a different thing from the [[prayers|Blessings]] you equip with Prayer). An evil answer pays coins and karma towards evil.`,
          () => `Your choices, and the region quest lines you finish, leave **${CONSEQUENCES.length} lasting changes** in the world: new residents who set up a stall, ones who pack up and leave, shop prices that go up or down, and regions whose light turns a touch warmer or gloomier. The Regions journal lists the ones you have caused.`,
          'Your karma sets your **alignment**:',
          () => ({ table: { head: ['Title', 'Karma (good minus evil)'], rows: alignmentRows() } }),
          'A Paragon glows gold; a Villain trails dark smoke, townsfolk are afraid of them, and the town guards may challenge them.',
        ],
        see: ['reputation', 'npc-memory'],
      },
      {
        id: 'npc-memory', title: 'NPCs who remember you',
        summary: 'Townsfolk talk about your latest big deeds.',
        body: [
          `People remember your latest big deeds: a boss or champion beaten, a quest finished, a world event won. For ${mins(FRESH_MS)} of play after each one, townsfolk mention it.`,
          { list: [
            `Now and then (at most every ${sec(REMARK_EVERY)} or so) someone within ${REMARK_RANGE} tiles passes a remark.`,
            'Talk to someone and they greet you personally; quest givers in a region where you are Known or better have more to say.',
            'A boss taunts you as the fight starts, and some remember you by name.',
          ] },
        ],
        see: ['reputation', 'npc-routines'],
      },
      {
        id: 'npc-routines', title: 'Townsfolk and their day',
        summary: 'Stall keepers go home at night; neighbours stop for a chat.',
        body: [
          'Townsfolk and the region quest givers keep simple daily routines on the in-game clock: a stall keeper minds the stall by day and walks home at night, others run errands between two or three spots, and villagers potter about and stop for a chat with a neighbour.',
          `Click someone and they stop and turn to you, waiting ${secs(HOLD_TICKS)} for you to arrive, so a routine never gets in the way of a shop, a bank or a quest.`,
        ],
        see: ['npc-memory', 'golden-hours'],
      },
    ],
  },
  {
    id: 'places-ch', title: 'Places', icon: '🗺️',
    articles: [
      {
        id: 'regions', title: 'Regions',
        summary: 'Where monsters of each level live.',
        body: [
          'Press **M** and choose **Find training** to preview a place to fight at your level. Regular monsters follow the local range. The same species can be stronger elsewhere. Bosses have separate levels.',
          game => ({ table: { head: ['Region', 'Monster levels', 'Kinds', 'Bosses'], rows: regionRows(game) } }),
          'The **Wilderness** pays more combat XP the deeper you go (see [[levels-xp]]).',
        ],
        see: ['mrt', 'region-quests', 'monsoon-trails'],
      },
      {
        id: 'monsoon-trails', title: 'Monsoon Trails',
        summary: 'Find the two gathering sites and the boss behind each collection.',
        body: [
          'Search **Resources** for an ingredient to see where to pick it. Each wild patch gives a flavouring for tea and a fibre for paper and pottery. Gardens and neighbourhood pantries supply fillings for kueh and spices for kopi.',
          'Start with **Lalang straw** from a **Spearmint verge**. At Papermaking 53, press two straws and a paper reed into three sheets of Lalang fleck paper. At Crafting 84, use a chisel to make **Jetty Chime gauntlets** with two sheets, three more straws and an iron bar.',
          'Two pieces in each collection can be made before the fight. Each victory over the listed boss gives one relic for the other designs. Fishers can also make a matching tackle box wherever a collection includes a quiver.',
          'The first column gives the gathering skill level. Check **Boss Finder** for the fight and the Crafting guide for the workshop requirements.',
          () => ({ table: { head: ['Gather', 'Wild patch', 'Garden or pantry', 'Boss', 'Relic'], rows: MONSOON_BOSSES.map(({ id, name }, i) =>
            [num(MONSOON_COLLECTIONS[i].level), MONSOON_PATCHES[i * 2].name, MONSOON_PATCHES[i * 2 + 1].name, name, getItem('relic_' + id).name]) } }),
        ],
        see: ['lantern-market', 'regions', 'bosses', 'encyclopedia'],
      },
      {
        id: 'lantern-market', title: 'Lantern Market',
        summary: 'Browse 24 collections and turn a single harvest into tea, kueh, paper crafts, pottery and gear.',
        body: [
          'Find **Cape gooseberry** in Resources. At Foraging 53, gather five berries and their husks. At Papermaking 53, press two husks with one paper reed to make three pleated paper lanterns.',
          'At Crafting 60, bring two lanterns, the three remaining husks, an iron bar and a chisel to the crafting table. Open **Lantern Market** and make a **Red Lantern mantle**. Every class can wear it at Combat 15 and Defence 15. The table shows only gear your class can use.',
          'For jewellery, fire your fibre into clay at the pottery wheel. Use the chisel at the crafting table to cut a setting from one piece. Take a spare to the tea counter and use a paper craft to wrap kueh at the steamer.',
          { tip: 'Open a collection and tap an illustration for the item guide. The last three pieces show the fieldwork versions. In Gear → Fieldwork, choose a piece and compare the bonuses from different pairs of matching finds.' },
          ...LANTERN_COLLECTIONS.map(({ level, patch, pick, fibre, paper, pottery, tea, kueh, gear }, i) => () => ({
            collection: { title: patch.name, open: !i, preview: gear[0], gather: num(level),
              craft: num(CRAFT.find(r => r.result === gear[0]).level) },
            list: [pick, fibre, paper, pottery, tea, kueh, ...gear, ...gear.map(fieldGearId)]
              .map(id => ({ id, text: getItem(id).name })),
          })),
        ],
        see: ['christmas-on-orchard', 'monsoon-trails', 'gear-tiers', 'encyclopedia'],
      },
      {
        id: 'christmas-on-orchard', title: 'Christmas on Orchard',
        summary: 'Unwrap Santa’s welcome gift and collect 24 tree ornaments under the Orchard Road lights.',
        body: [
          'Choose a numbered present to see its collection. Tap a picture for the recipe and ingredient locations. The first Santa sack comes with a **Santa hat** for every class.',
          'To make an **Antler Parcel** at level 1, press a paper reed with sugarcane at the paper press. Fire two clay and one sugarcane at the pottery wheel. Take one Reindeer origami, one Reindeer gravy boat and one more sugarcane to **Christmas on Orchard · Presents** at the crafting table.',
          'Tap a present in your backpack to unwrap it. Each holds a drink, a treat and three ornaments. At the crafting table, use a chisel to set one ornament into each matching piece. The table shows designs for your class. Rework them with two matching field finds in your backpack.',
          { tip: `You can open the presents in any order all year. Used ornaments stay in your Collection log. Collect all 24 to earn the **${CHRISTMAS_TITLE}** title.` },
          ...CHRISTMAS_COLLECTIONS.map(({ gift, ornament, paper, ceramic, drink, treat, gear }, i) => () => ({
            collection: { title: getItem(gift).name, open: !i, preview: gift, gift,
              wrap: num(CRAFT.find(r => r.result === gift).level), craft: num(CRAFT.find(r => r.result === gear[0]).level) },
            list: [gift, ornament, paper, ceramic, drink, treat, ...gear, ...gear.map(fieldGearId)]
              .map(id => ({ id, text: getItem(id).name })),
          })),
        ],
        see: [PARADE_PAGE, 'collection-log', 'lantern-market', 'gear-tiers'],
      },
      {
        id: PARADE_PAGE, title: 'Orchard Night Parade',
        summary: 'Find 24 festive creatures and four bosses. Each carries a Christmas light for your tree.',
        body: [
          'Start with the **Gingercrumb Mouse** in Kampong Glam. Choose a creature below and press **Go** in its Monster Codex entry. Each first light goes on the tree automatically.',
          'Trade three matching lights for a present, or one boss light for two presents. Tap the stack in your backpack or select its bulb above. Your tree stays lit after a trade. Unwrap the presents to fill your [[christmas-on-orchard]] calendar.',
          { tip: `Collect all 28 lights to earn **${PARADE_TITLE}**. Each boss also has two rare pieces of Christmas gear and a chance to join you as a miniature pet. The parade stays open all year.` },
          ...[false, true].flatMap(boss => [
            { heading: boss ? 'Parade bosses' : 'Festive creatures' },
            { parade: true, list: PARADE_ROUTE.filter(h => h.boss === boss).map(h => ({
              hunt: h, text: [h.name, h.zone, getItem(h.light).name, PARADE_LIGHTS[h.light].parade.rewards].join(' · '),
            })) },
          ]),
        ],
        see: ['christmas-on-orchard', 'collection-log', 'bosses'],
      },
      {
        id: 'mrt', title: 'The MRT',
        summary: `Fast travel between stations for ${MRT_FARE} coins.`,
        body: [
          `Open **World Map → MRT** or tap a station entrance. Look up a name or code such as **Mayflower** or **TE6**. Each ride costs ${MRT_FARE} coins. You can visit every station from the start.`,
          'Visit **Mayflower**, **Ang Mo Kio**, **Yio Chu Kang** and **Bright Hill** to earn the **Around Ang Mo Kio** achievement. A walk into a station neighbourhood counts too. Use **Unvisited** to plan your next stop.',
          'Choose a line on the **Singapore atlas** to see the route. Dashed codes mark future services you can already explore in game. Interchanges count once towards the MRT discovery reward. Local links still serve the original adventure districts.',
          `**Auto Quest**, **Auto Battle** and **Auto Gather** take the MRT when it saves walking and you have the ${MRT_FARE}-coin fare in your bag. An equally quick walk saves the fare. You cannot board while under attack, in the Wilderness or inside an instance. Auto Gather respects your chosen range.`,
          game => ({ table: { head: ['Destination', 'Codes', 'Service'], rows: mrtRows(game) } }),
        ],
        see: ['regions', 'home'],
      },
      {
        id: 'home', title: 'Your kampong home',
        summary: `A plot in Kranji Farmlands for ${num(HOME_PRICE)} coins.`,
        body: [
          `Buy a home plot just east of Kranji Village for **${num(HOME_PRICE)} coins**. It has a storage chest (separate from the bank), a cooking range, a fire that never goes out, farm patches, a trophy wall, and a teleport home with a cooldown.`,
          'Then build it up with **Construction**, room by room, in the home window\'s **Build** tab: each build needs a Construction level and a hammer, costs planks, nails, bricks or furniture (from your pack, then the bank) and some coins, pays Construction XP and gives the room a perk. Rooms: a parlour (Focus refills fast while you\'re home, and a bank chest), a kitchen (a better range), a workshop (a workbench, an anvil, a crafting table and a fletching bench of your own), an altar (offer bones at home), a bedroom (Rested XP builds faster while you\'re away), a portal room (teleports to the MRT of any region you\'ve visited), a garden (more patches, and an apiary for Beekeeping), a trophy hall (a little extra damage to bosses) and a kampong yard (animal pens for Kampong Keeping). Upgrades bought before Construction are all kept.',
          () => ({ table: { head: ['Upgrade', 'Tiers'], rows: homeRows() } }),
        ],
        see: ['mrt', 'skill-unlocks'],
      },
      {
        id: 'kampong-keeping', title: 'Kampong Keeping',
        summary: 'Look after farm animals: feed them, then collect eggs, milk, wool and more.',
        body: [
          `There are **${FARMS.length} farms** round the island, from the kampong hens in Kampong Glam (level 1) to the qilin calves high in the Celestial Peaks (level ${num(FARMS.at(-1).level)}). Each farm has six pens of one kind of animal. Fill a pen's trough with **kampong feed** from Farmer Lim. Once the animals have eaten, **collect** eggs, milk, wool, koi for a happy new pond, feathers and more.`,
          { list: [
            'Feed them a **treat** they love from your farm instead (each animal has its own crop, from kangkong to the peach of immortality) for one more of what they give.',
            'Build **animal pens** in your home\'s yard (Construction) for up to six of your own, and choose which animals live in each.',
            'About one collection in 20 is a **bumper day**: the animals give many times over.',
            'Eggs and milk go into dishes (half-boiled eggs to buffalo milk curd), wool into knits, and the hens\' and ducks\' feathers into arrows. Koi go to collectors for a good price.',
            'Auto gather tends a whole farm for you, pen after pen. The animals are friends: nobody is ever harmed.',
          ] },
        ],
        see: ['home', 'skill-unlocks'],
      },
      {
        id: 'kopitiam', title: 'From shared gardens to the kopitiam',
        summary: 'Start Community Gardening, Kopi Brewing and Kueh Making in Kampong Glam.',
        body: [
          'Growing crops from seed and picking from shared beds both earn **Community Gardening** XP. South of the plaza, buy chilli seeds from **Farmer Lim**, plant them in a **farm patch** and return when the chillies ripen.',
          'While you wait, open **Community Gardening** in Life skills and choose a **shared bed** west of the plaza. You need no tools or seeds. Each harvest gives you both crops and one XP award. After eight harvests the bed grows back.',
          { list: [
            `Harvest the **coffee and cane garden** twice. Take the cherries to the **kopi counter** for two cups of **Kopi O kosong**, black coffee without sugar. At Kopi Brewing ${num(resourceLevel(8))}, sweeten it with the cane for **Kopi O**. At level ${num(resourceLevel(15))}, add condensed milk from the Hawker Auntie for **Kopi**.`,
            'Harvest the **coconut and rice garden** twice. The **kueh steamer** turns the coconut and glutinous rice into **pulut kelapa**. Later, look for a sugar palm and pandan garden to make **ondeh ondeh** and **kueh salat**.',
            'Eat or drink to recover health, or bring the classics to your **Marina Bay hawker stall**. Check its Menu for the Hawkering level each order needs.',
          ] },
          'For **Tea Blending**, use the separate tea counter east of the shrine. The Endless Gate is farther northeast.',
        ],
        see: ['hawker-stall', 'skill-farming', 'skill-kopi_brewing', 'skill-kueh_making'],
      },
      {
        id: 'hawker-stall', title: 'Your hawker stall',
        summary: `Hawkering: rent a stall at Marina Bay for ${num(STALL_RENT)} coins and serve the queue.`,
        body: [
          `Rent your own stall at the **Marina Bay hawker centre** for **${num(STALL_RENT)} coins** and open up: townsfolk queue at your counters, each wanting a dish you have (from your pack, or your bank: a runner fetches it). Serve them before their **patience** runs out for a hawker's fair price (about what a shop would pay), a **tip** and **Hawkering** XP.`,
          { list: [
            'Serve quickly and keep a **streak** going without anyone walking off: the tips grow, and so does the stall\'s **reputation** (and its prices).',
            '**Auto-serve** (the auto gather switch) keeps serving from what you carry, best dish first.',
            `Levels bring more counters and faster service, **VIP regulars** with special orders and big tips (level ${num(VIP_LEVEL)}), and **signature dishes** cooked at the stall's wok.`,
            'Try **prawn bee hoon** with ingredients from a noodle pantry or **sea grape kerabu** with sea grapes and surplus pomelo. Bring home Straits spice for **spice biryani** and sea salt flakes for **kombu fish soup** by piloting a crossing.',
            `At Hawkering 50 you can teleport to Marina Bay. Customers start ordering grilled dorado at level ${num(ORDER_BY_ID.grilled_dorado.level)}.`,
          ] },
        ],
        see: ['skill-unlocks', 'home'],
      },
      {
        id: 'orchid-house', title: 'The orchid houses',
        summary: `Orchid Breeding: grow ${ORCHIDS.length - HYBRIDS.length} kinds of orchid and breed ${HYBRIDS.length} hybrids for the Orchid Registry.`,
        body: [
          'Start at the **Botanic orchid house**, west of Bukit Timah MRT: eight pots on two benches. Buy a **seedling** from Farmer Lim, tap an empty pot to pot it, and it grows on its own clock. When it **blooms**, tap it to cut its **sprays** for **Orchid Breeding** XP (each job takes a few seconds, however fast you tap).',
          { list: [
            `A cut now and then leaves a **keiki**, a baby plant, to pot again (${Math.round(KEIKI_CHANCE * 100)}% of the time, more with the skill's unlocks).`,
            `When two kinds that make a **hybrid** bloom in the same house, **cross** them from the house's board: the seed pod gives ${CROSS_SEEDLINGS} hybrid seedlings. A hybrid's first cut **registers** it in the Orchid Registry (a Collection log page, with the title "Orchidist"), with coins and XP; the board's **nursery** sells its seedlings from then on.`,
            'Build a **shade-house** beside your kampong home with Construction (planks, nails and a hammer): two to eight pots of your own, and a mister that makes them grow faster.',
            'Sprays sell, dye a **Textile Arts** scarf (the dancing lady), and a house in bloom is a **Photography** assignment. **Auto gather** cuts and repots for you, pot after pot.',
          ] },
        ],
        see: ['skill-unlocks', 'home', 'collection-log'],
      },
      {
        id: 'beekeeping', title: 'Beekeeping',
        summary: 'Keep bees at the island\'s apiaries and at home: frames in, honey out.',
        body: [
          `There are **${APIARIES.length} apiaries** round the island, from the kampong hives outside Kampong Glam (level 1) to the palace garden in the Temasek Ruins (level ${num(APIARIES.at(-1).level)}). Each has six hives and a honey of its own. Put a **hive frame** in an empty hive and leave the bees to fill it. Calm them with a **bee smoker** and lift the frame out for honey and beeswax, and now and then propolis or royal jelly. Farmer Lim sells frames and smokers. You can also make frames at a workbench from a plank and beeswax.`,
          { list: [
            'Build an **apiary** in your home\'s garden (Construction) for up to six hives of your own. Their bees forage the farm patches nearby: grow a honey\'s flower there (cat\'s whiskers, butterfly pea, durian and on up) and they make that honey.',
            '**Pollination**: a crop harvested near a working hive is likelier to give one more, more so as your Beekeeping rises.',
            'About one harvest in 20 is a **honey flow**: the frame gives its honey many times over.',
            'Honey goes into dishes (honey kaya toast and on up), beeswax into candles and frames, propolis and royal jelly into a salve and a tonic.',
            'Auto gather tends a whole apiary for you, hive after hive. The bees are calm, kampong bees: nobody is stung and no colony is harmed.',
          ] },
        ],
        see: ['home', 'skill-unlocks'],
      },
      {
        id: 'wau-kites', title: 'Wau kites',
        summary: `Wau Kite-making: make ${WAU_KITES.length} kinds of Malay kite and fly them at the windy kite fields.`,
        body: [
          () => ({ table: { head: ['Level', 'Kite', 'Flight bonus'], rows: WAU_KITES.filter(k => k.perk).map(k => [num(k.level), k.name, k.perk.text]) } }),
          'Make **wau kites** at a **kite-maker\'s bench** (beside the Marina Bay and Punggol kite fields) from **logs** and **feathers**, with a knife; the endgame kites take a bar too, for the bridle. Then fly them: tap a kite field\'s **windsock** and your kite goes up for a few seconds, however fast you tap.',
          { list: [
            'Three **gusts** come during a flight: **tug** the string in a gust\'s window (the big button) and it carries the kite higher, for more XP. **Auto fly** (the auto gather switch) launches again as a kite lands and catches two gusts of three.',
            'Each field has its own **breeze**, and the weather adds to it; a heavier kite needs more **wind**, so the later kites fly only at the windier fields. A **storm** grounds every kite.',
            `A kite lasts **${KITE_FLIGHTS} flights**. Every ${FESTIVAL_EVERY}th day of the island's calendar is **kite festival** day: every flight wins prize money too.`,
            'Hang your best kite on a **pole beside your kampong home**.',
          ] },
        ],
        see: ['skill-unlocks', 'home'],
      },
      {
        id: 'bird-corner', title: 'The bird corner',
        summary: `Songbird Keeping: keep and train ${SONGBIRDS.length} kinds of songbird, and sing them in the Sunday contest.`,
        body: [
          `At the **bird corner** in Kampong Glam, the keeper sells **hand-reared fledglings** (no bird here is ever caught). You start with ${cagesAt(1)} cage and unlock more as you train, up to ${cagesAt(LIFE_MAX_LEVEL)}.`,
          { list: [
            'Hang a bird on a **cage hook** to **train** it. Each session takes a few seconds, however fast you tap. Grow its favourite food with [[skill-farming|Community Gardening]] and bring a handful for each session.',
            'Three times a session it **pauses** for you: **whistle back** in the pause (the big button) and it learns more song, for more XP. **Auto train** (the auto gather switch) answers two of three.',
            'Every **Sunday** of the island\'s calendar is the **singing contest**: enter each bird once for **prize money**, a **ribbon** and XP. Its song, its kind and a little luck decide the place.',
            'A bird with its **full song** teaches you the **Merbok\'s Call** for the **Music** stages, and calls the wild birds close when you **hunt**: more second catches at traps.',
          ] },
        ],
        see: ['skill-unlocks'],
      },
      {
        id: 'endless-gate', title: 'The Endless Gate',
        summary: 'Defend the A-Worthy Monument against ever-stronger waves.',
        body: [
          'Enter the **Endless Gate** in Kampong Glam and defend the **A-Worthy Monument**. Monsters march in from the edge of the arena. Move into a lane and attack them on the way in, or fight beside the Monument when enemies reach it.',
          'If the Monument falls or you choose to leave, you return to the entrance with everything you earned. If you fall while the Monument still stands, you rise beside it and can keep defending.',
          { list: [
            `Gate monsters have more life and hit harder and more often. You earn **${GATE_XP}× combat XP** before modifiers.`,
            `Champion waves have one champion, two from wave ${SECOND_CHAMPION_FROM}, and three from wave ${THIRD_CHAMPION_FROM}. Every ${BOSS_EVERY}th wave brings a boss with a chest and one cache prize. Every ${MILESTONE_EVERY}th wave has a tougher boss, a larger chest and two cache prizes.`,
            'A Summit escort can mark the ground for an attack. Dodge the marked area while keeping the other guards away from the Monument.',
            `Clear waves for coins, enhancement stones, refine scrolls and wards. Boss waves at level **${CREST_LEVEL.toLocaleString('en-GB')} or higher** also pay one A-Worthy crest, or two on milestones. Swift foes doubles guaranteed rewards, including crests. Elite adds one cache prize each wave.`,
          ] },
          'Before a run you can pick **modifiers**. They stack, each making the run harder and paying for it:',
          () => ({ table: { head: ['Modifier', 'Harder', 'Reward'], rows: gateModRows() } }),
        ],
        see: ['upgrade-materials', 'death'],
      },
      {
        id: 'teleports', title: 'Town and Grave teleports',
        summary: `Home to Kampong Glam (${TOWN_KEY}) or back to your gravestone (${GRAVE_KEY}).`,
        body: [
          'Two teleports are yours from the start, on the **Town** and **Grave** buttons:',
          { keys: [[TOWN_KEY, 'Town: back to Kampong Glam'], [GRAVE_KEY, 'Grave: to your gravestone after a fall']] },
          { list: [
            `Each is a short cast: stand still for ${secs(TP_CAST_TICKS)} while the sparkles gather. Walking off, taking a hit or falling breaks it.`,
            `Neither starts mid-fight (a monster after you, or a hit in the last ${sec(COMBAT_LOCK_TICKS)}): they are a way home, not an escape button.`,
            `The Town teleport then recharges for ${mins(TOWN_COOLDOWN_TICKS * TICK_MS)}. The Grave teleport has no recharge of its own, and lands you beside the stone, which hands your things straight back.`,
          ] },
        ],
        see: ['death', 'mrt'],
      },
    ],
  },
  {
    id: 'safety-ch', title: 'Death and saving', icon: '💾',
    articles: [
      {
        id: 'death', title: 'Dying and your gravestone',
        summary: 'You keep your gear; part of your pack waits at a gravestone.',
        body: [
          `If you fall you wake in Kampong Glam a moment later (${secs(RESPAWN_TICKS)}) with full life. **Worn gear is always safe.** A **gravestone** marks where you fell, holding ${pct(GRAVE_COIN_SHARE)} of the coins in your pack and its ${GRAVE_STACKS} most valuable stacks (never tools or clue scrolls).`,
          { list: [
            `Walk back within ${mins(GRAVE_TICKS * TICK_MS)} of play to take it all back.`,
            `Or pay ${pct(GRAVE_FEE_SHARE)} of what it holds (at least ${GRAVE_FEE_MIN} coins) from the Grave button to have it brought to you.`,
            'Dying again first moves the old stone\'s goods to the new one: nothing is lost.',
            'Only a stone left until it crumbles is lost.',
          ] },
          'Dying switches auto battle and auto quest off and calls off a world event. Falling in the Endless Gate just ends the run: nothing is lost there.',
        ],
        see: ['saving', 'endless-gate'],
      },
      {
        id: 'saving', title: 'Saving, accounts and moving devices',
        summary: 'Saved on this device; an account keeps a copy in the cloud.',
        body: [
          `The game saves to this browser on its own every ${secs(AUTOSAVE_TICKS)} or so, and straight after important moments. **Settings → Save game now** saves at once.`,
          '**Export save** gives you a code to keep somewhere safe; **Import save** on another device or browser brings your character over.',
          'With an **account** (Settings) a copy is kept in the cloud as well, uploaded at most once a minute while you play. On another device, log in and your character comes with you. If both copies have moved on since they last matched, you choose which to keep.',
          { tip: 'Clearing your browser\'s site data wipes the save on this device. Export a code, or use an account, to be safe.' },
        ],
        see: ['death'],
      },
    ],
  },
  {
    id: 'codex-ch', title: 'The Codex and your discoveries', icon: '🔎',
    articles: [
      {
        id: 'encyclopedia', title: 'Using the Codex',
        summary: 'Monsters, items, places, this guide, and what suits you now.',
        body: [
          'The Codex window has sections, switched at its top:',
          { list: [
            '**Monsters**: every monster and boss (see [[codex-mastery]]).',
            '**Items**: every item in the game. Its page says what it is, who drops it and how often, which nodes give it and in which regions, what makes it and what it makes, where it is sold and what it is worth, with a **Go** button to the nearest place to get one.',
            '**Places**: every region, with its level band, monsters and bosses, resource zones, quest givers, shops, MRT stops, your reputation there, a small map, a "Did you know?" about the real place, and Go.',
            '**Compendium**: this guide.',
            '**For you**: where to train each life skill at your level (with estimated XP per minute), monsters your weapon is strong against, and gear you could wear and get now that beats what you have on.',
            '**Search**: one box over monsters, items, places and this guide, your recent pages, and your [[discoveries]].',
          ] },
          'Names of monsters, items, skills and regions in the chat, in quest text and on Codex pages are **links**: tap one to open its page. An item in your bag or bank has an **Info** option too.',
        ],
        see: ['discoveries', 'codex-mastery'],
      },
      {
        id: 'discoveries', title: 'Discoveries and their rewards',
        summary: 'Fill in the silhouettes; finish a category for a reward.',
        body: [
          'Codex entries start as silhouettes and fill in as you find them:',
          { list: [
            'A creature or boss: once you defeat one.',
            'An item: once one has been in your pack or bank.',
            'A region: once you visit it. A resource zone: once you walk in.',
            'A lore page: once you pick it up.',
          ] },
          `The Search section shows how far along each category is. Finish one and claim its reward there: ${num(REWARD_COINS_EACH)} coins for each entry in it (at least ${num(REWARD_COINS_MIN)}, at most ${num(REWARD_COINS_MAX)}) and ${REWARD_LAMPS} forager's lamps, each worth a burst of XP in a gathering skill.`,
          'Items are split into shelves (ores, bars, gems, logs, food, gear and so on), each its own category, so every one has a goal in reach.',
        ],
        see: ['encyclopedia', 'collection-log', 'lore-pages'],
      },
    ],
  },
];

// ---------------- Lookups and search ----------------
/** Every article, each with its chapter: [{ ...article, chapter }]. */
export const ARTICLES = CHAPTERS.flatMap((ch) => ch.articles.map((a) => ({ ...a, chapter: ch.id })));
export const ARTICLE_BY_ID = Object.fromEntries(ARTICLES.map((a) => [a.id, a]));
export const CHAPTER_BY_ID = Object.fromEntries(CHAPTERS.map((c) => [c.id, c]));

const LINK_RE = /\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g;

/** An article's body with every worked-out block resolved. */
export function articleBlocks(a, game) {
  return (a?.body || []).map((b) => (typeof b === 'function' ? b(game) : b)).filter((b) => b != null);
}

/** The article ids a piece of marked-up text links to. */
export function linksIn(text) {
  return [...String(text).matchAll(LINK_RE)].map((m) => m[1]);
}

/** A block's marked-up strings (paragraph, list items, tip, key descriptions). */
function blockStrings(b) {
  if (typeof b === 'string') return [b];
  if (b.heading) return [b.heading];
  if (b.collection) return [b.collection.title, ...b.list.map(item => item.text)];
  if (b.list) return b.list.map((item) => typeof item === 'string' ? item : item.text);
  if (b.tip) return [b.tip];
  if (b.keys) return b.keys.flat();
  if (b.table) return [...(b.table.head || []), ...b.table.rows.flat()].map(String);
  return [];
}

/** Every article an article points to: its inline links first, then `see`. */
export function relatedOf(a) {
  const ids = articleBlocks(a).flatMap(blockStrings).flatMap(linksIn);
  return [...new Set([...ids, ...(a?.see || [])])].filter((id) => id !== a.id);
}

/** Marked-up text as plain words ("[[mrt|the MRT]]" -> "the MRT", no **). */
export function plainText(text) {
  return String(text).replace(LINK_RE, (_, id, label) => label || ARTICLE_BY_ID[id]?.title || id).replace(/\*\*|\*/g, '');
}

// The searchable text of each article, worked out once (the data never changes in play).
let _index = null;
function searchIndex() {
  if (!_index) {
    _index = ARTICLES.map((a) => ({
      a,
      title: a.title.toLowerCase(),
      raw: [a.summary, ...articleBlocks(a).flatMap(blockStrings)].map(plainText).join(' '),
    }));
    for (const e of _index) e.text = e.raw.toLowerCase();
  }
  return _index;
}

/** Articles matching a search: every word must appear in the title, summary or
 *  body. Title matches come first. Returns [{ article, inTitle, snippet }]. */
export function searchArticles(query) {
  const words = String(query || '').toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const out = [];
  for (const e of searchIndex()) {
    const all = `${e.title} ${e.text}`;
    if (!words.every((w) => all.includes(w))) continue;
    const inTitle = words.every((w) => e.title.includes(w));
    // A few words either side of the first body match, for the result's second line.
    let snippet = '';
    const at = e.text.indexOf(words[0]);
    if (at >= 0) {
      const from = Math.max(0, at - 40), to = Math.min(e.text.length, at + words[0].length + 60);
      snippet = (from ? '…' : '') + e.raw.slice(from, to).trim() + (to < e.text.length ? '…' : '');
    }
    out.push({ article: e.a, inTitle, snippet });
  }
  return out.sort((x, y) => Number(y.inTitle) - Number(x.inTitle));
}
