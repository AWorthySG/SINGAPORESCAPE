// The Monster Codex: everything the game knows about each monster and boss,
// gathered in one place for the codex window (src/ui/codexui.js). Kept free of
// the DOM so the tests can check it headlessly.
//
// A creature is "discovered" once you've defeated one (game.kills, which the
// save already keeps). Field notes are available before discovery, while
// detailed combat stats and ordinary loot still wait for the first kill.
import { ALL_MONSTER_IDS, ALL_BOSS_IDS, getNpc, rankOf, rankLootRolls } from '../data/npcs.js';
import { gearRetention, minimumDropLevel } from '../data/dropEquipment.js';
import { MONSTER_DESCRIPTIONS } from '../data/monsterDescriptions.js';
import { OVERSEAS_CREATURES } from '../data/overseasCreatures.js';
import { BOSS_DESCRIPTIONS } from '../data/bossDescriptions.js';
import { getItem } from '../data/items.js';
import { RACES, raceOf, weaponsFor, weaponTypeName } from '../data/races.js';
import { armourTierOf, ARMOUR_TIERS, bossTypeOf } from './combat.js';
import { ELEMENTS, elementMatchup, ELEMENT_MATCHUP, spellsFor } from '../data/magic.js';
import { encounterClassEquipment, encounterSignatureDrops } from '../data/fieldEncounters.js';
import { CHAMPION_GEAR_DROP_CHANCE, championGearFor } from '../data/championGear.js';
import { CLASS_EQUIPMENT_DROP_CHANCE, classEquipmentFromChampion } from '../data/classEquipment.js';
import { CLASS_BY_ID } from '../data/classes.js';
import { BOSS_LOOT_ROLLS, CHAMPION_LOOT_KILLS, combatDropChance, combatDropQuantity,
  DROP_QUALITY_TIERS, lootTier, rewardLevel } from '../data/combatDrops.js';
import { HIGH_TIERS } from '../data/aworthyEquipment.js';
import { bossToolChances } from './bosstools.js';
import { classUsesGuns, roundsForArrow } from './rounds.js';
import { CHAMPION_HP_MULT, naturalSpawn, normalMonsterDef } from './npc.js';
import { regionalMonster } from './regionalLevels.js';
import { NORMAL_GEAR_SKIP, QUALITY, QUALITY_ORDER } from './loot.js';
import { chebyshev } from '../core/utils.js';
import { BOSS_MECHANICS, MECH_KINDS, mechanicHowTo } from '../data/bossMechanics.js';

/** Every attackable monster and boss, bosses first, each once. */
export const CODEX_IDS = [...new Set([...ALL_BOSS_IDS, ...ALL_MONSTER_IDS])].filter((id) => getNpc(id).attackable);
const CODEX_SET = new Set(CODEX_IDS);

// Plain-English names for the ground attacks a boss marks in red (the patterns
// listed at the top of bossAbilities.js).
export const HAZARD_TEXT = {
  blast: { name: 'Blast', desc: 'a 3x3 patch under your feet' },
  nova: { name: 'Nova', desc: 'a 5x5 burst all round the boss' },
  line: { name: 'Line', desc: 'a lane from the boss straight through you' },
  cross: { name: 'Cross', desc: 'a plus shape centred on you' },
  ring: { name: 'Ring', desc: 'a ring round the boss (safe right beside it)' },
  meteors: { name: 'Meteors', desc: 'scattered 3x3 impacts' },
  rain: { name: 'Rain', desc: 'many single tiles at once' },
  chase: { name: 'Chase', desc: 'three blasts that follow you' },
  twin: { name: 'Twin', desc: 'two strikes, either side of you' },
  quake: { name: 'Quake', desc: 'a slow 7x7 quake round the boss' },
};

export const TYPE_FILTERS = [
  { id: 'all', name: 'All types' },
  { id: 'normal', name: 'Normal' },
  { id: 'boss', name: 'Boss' },
  { id: 'champion', name: 'Champion-capable' },
];
export const SORTS = [
  { id: 'level', name: 'Level' },
  { id: 'name', name: 'Name' },
  { id: 'kills', name: 'Kills' },
];

export const killsOf = (game, id) => game?.kills?.[id] || 0;
export const isDiscovered = (game, id) => killsOf(game, id) > 0;

const eligibleDrop = (def, id) => minimumDropLevel(id, def.boss) <= rewardLevel(def);

/** A normal monster of level 3 or more can turn up as a champion (npc.js
 *  maybeChampion); bosses never do. */
export const championCapable = (def) => !!def.attackable && !def.boss && rewardLevel(def) >= 3;

// Named quest foes and guardians borrow the species id but aren't permanent
// populations. Never send Go to one or count its tile as a new habitat.
const permanentSpawn = n => !n.temporary && !n.wave && !n.rqFoe && !n.loreGuard && !n.ally && !n.worldBoss;

/** The world spawns to hunt for champion gear, whether champion this time or on a later respawn. */
export const championSpawn = (npc) => permanentSpawn(npc) && naturalSpawn(npc) && championCapable(npc.def || getNpc(npc.npcId));

export const CHAMPION_STYLE_NAME = { melee: 'Melee or Dance', ranged: 'Ranged', magic: 'Magic' };

/** One roll per world champion. Each row is conditional on that fighting style. */
export function championGearDrops(def) {
  if (!championCapable(def)) return [];
  return championGearFor(rewardLevel(def)).filter(id => eligibleDrop(def, id)).map((id) => ({
    id, min: 1, max: 1, chance: CHAMPION_GEAR_DROP_CHANCE, style: getItem(id).championGear.style,
  }));
}

export function classEquipmentDrops(bossId, classId) {
  const def = getNpc(bossId);
  if (!def.boss) return [];
  return encounterClassEquipment(bossId, def.fieldParent, classId).filter(gear => eligibleDrop(def, gear.id))
    .map((gear) => ({ id: gear.id, classId: gear.classId, min: 1, max: 1, chance: CLASS_EQUIPMENT_DROP_CHANCE }));
}

export function championClassEquipmentDrops(def, classId) {
  if (!championCapable(def)) return [];
  return classEquipmentFromChampion(rewardLevel(def), classId).filter(gear => eligibleDrop(def, gear.id))
    .map((gear) => ({ id: gear.id, classId: gear.classId, min: 1, max: 1, chance: CHAMPION_GEAR_DROP_CHANCE, champion: true }));
}

/** Independent rolls, separate from the boss's ten weighted picks. */
export function bossBonusDrops(id, def = getNpc(id)) {
  if (!def.boss) return [];
  const signatures = encounterSignatureDrops(id, def.fieldParent)
    .map(drop => ({ ...drop, min: 1, max: 1, signature: true }));
  return signatures.concat(bossToolChances(def)).filter(drop => eligibleDrop(def, drop.id));
}

/** Which regions each creature lives in, read from where the world actually
 *  placed them (the open-world regions borrow creatures from all over, so a
 *  def's own `zone` alone would miss most of them). Worked out once per game:
 *  the world's spawns never move. Summons, Endless Gate waves and other temporary spawns are left out. */
export function codexHabitats(game) {
  if (game?._codexHabitat) return game._codexHabitat;
  const hab = new Map();
  for (const n of game?.npcs || []) {
    if (!permanentSpawn(n) || !CODEX_SET.has(n.npcId)) continue;
    const z = game.world?.zoneAt?.(n.spawnX ?? n.x, n.spawnY ?? n.y)?.name;
    if (!z) continue;
    if (!hab.has(n.npcId)) hab.set(n.npcId, new Set());
    hab.get(n.npcId).add(z);
  }
  const out = new Map();
  for (const id of CODEX_IDS) {
    const zs = hab.get(id);
    // Default to the easiest home. Each species still has just one kill count.
    out.set(id, zs?.size ? [...zs].sort((a, b) => regionalMonster(game, id, a).level
      - regionalMonster(game, id, b).level || a.localeCompare(b)) : [getNpc(id).zone].filter(Boolean));
  }
  if (game) game._codexHabitat = out;
  return out;
}

/** Regions that hold at least one creature, in the world's own order. */
export function codexRegions(game) {
  const hab = codexHabitats(game);
  const used = new Set();
  for (const zs of hab.values()) for (const z of zs) used.add(z);
  const order = (game?.world?.zones || []).map((z) => z.name).filter((n) => used.has(n));
  for (const n of [...used].sort()) if (!order.includes(n)) order.push(n);
  return order;
}

/** Discovered / total, overall and for each region. */
export function codexProgress(game) {
  const hab = codexHabitats(game);
  const counts = new Map(codexRegions(game).map(name => [name, { name, total: 0, seen: 0 }]));
  let seen = 0;
  for (const [id, homes] of hab) {
    const known = isDiscovered(game, id);
    if (known) seen++;
    for (const name of homes) {
      const count = counts.get(name);
      count.total++;
      if (known) count.seen++;
    }
  }
  return { seen, total: CODEX_IDS.length, regions: [...counts.values()] };
}

// Overseas maps can share a species between town and outpost but have a
// different set of levels each. Look up only the live map when a player
// inspects a portrait, leaving the Singapore discovery totals untouched.
function overseasHomes(game, id) {
  const homes = new Map();
  if (game?.world?.country === OVERSEAS_CREATURES[id].country) {
    for (const n of game.npcs || []) {
      if (n.npcId !== id || !permanentSpawn(n)) continue;
      const zone = game.world.zoneAt?.(n.spawnX ?? n.x, n.spawnY ?? n.y)?.name;
      if (zone && !homes.has(zone)) homes.set(zone, n._homeProfile || getNpc(id));
    }
  }
  if (!homes.size) homes.set(getNpc(id).zone, getNpc(id));
  return homes;
}

/** The first matching home drives the row, the entry, its loot and its Go.
 *  A level filter can pick a stronger population even with All regions on. */
export function codexRegion(game, id, f = {}) {
  if (OVERSEAS_CREATURES[id]) {
    const zones = overseasHomes(game, id);
    if (zones.has(f.region)) return f.region;
    const spot = nearestSpawn(game, id);
    return (spot && game.world?.zoneAt?.(spot.x, spot.y)?.name) || zones.keys().next().value;
  }
  const homes = codexHabitats(game).get(id) || [];
  if (f.region && f.region !== 'all') return homes.includes(f.region) ? f.region : null;
  const lo = Math.max(f.type === 'champion' ? 3 : 0, Number.isFinite(f.minLevel) ? f.minLevel : 0);
  return lo ? homes.find(z => regionalMonster(game, id, z).level >= lo) : homes[0];
}

/** The ids the list shows for the given search, filters and sort. */
let byName;
const byLevel = new WeakMap();
export function codexList(game, f = {}) {
  const hab = codexHabitats(game);
  const term = (f.search || '').trim().toLowerCase();
  const lo = Number.isFinite(f.minLevel) ? f.minLevel : 0;
  const hi = Number.isFinite(f.maxLevel) ? f.maxLevel : Infinity;
  // The usual level order is stable for this map. Only a filter that changes
  // the selected habitat needs to sort the matching levels again.
  byName ||= CODEX_IDS.slice().sort((a, b) => getNpc(a).name.localeCompare(getNpc(b).name));
  const local = (f.region && f.region !== 'all') || lo > 0 || f.type === 'champion';
  if (!local && f.sort !== 'name' && !byLevel.has(hab)) {
    byLevel.set(hab, byName.slice().sort((a, b) => regionalMonster(game, a).level - regionalMonster(game, b).level));
  }
  const ordered = local || f.sort === 'name' ? byName : byLevel.get(hab);
  const levels = local && f.sort !== 'name' ? new Map() : null;
  const ids = ordered.filter((id) => {
    const seen = isDiscovered(game, id);
    if (f.disc === 'seen' && !seen) return false;
    if (f.disc === 'unseen' && seen) return false;
    const region = local && codexRegion(game, id, f);
    if (local && !region) return false;
    const d = regionalMonster(game, id, region || undefined);
    // An undiscovered creature's name is still searchable: the list shows it
    // as "???" but players often know what they are looking for.
    if (term && !d.name.toLowerCase().includes(term)) return false;
    if (d.level < lo || d.level > hi) return false;
    if (f.race && f.race !== 'all' && raceOf(d, id) !== f.race) return false;
    if (f.type === 'boss' && !d.boss) return false;
    if (f.type === 'normal' && d.boss) return false;
    if (f.type === 'champion' && !championCapable(d)) return false;
    levels?.set(id, d.level);
    return true;
  });
  if (levels) ids.sort((a, b) => levels.get(a) - levels.get(b));
  if (f.sort === 'kills') ids.sort((a, b) => killsOf(game, b) - killsOf(game, a));
  return ids;
}

/** Chance of a table drop before gear conversion and player bonuses.
 * With a class, show the same ammo family as the actual drop.
 * Bosses retry empty rows five times. Skipped ordinary gear gets six
 * attempts at a non-gear result, never another piece of gear. */
export function dropChances(def, classId = null) {
  const table = def.dropTable || [];
  const boss = !!def.boss;
  const gunTier = classId && classUsesGuns(classId) ? lootTier(rewardLevel(def), boss) : 0;
  const eligible = id => eligibleDrop(def, id);
  const total = table.reduce((s, e) => s + (e.weight || 0), 0) || 1;
  let empty = 0, gear = 0, skipped = 0;
  for (const e of table) {
    const share = (e.weight || 0) / total;
    if (e.nothing) empty += share;
    else if (getItem(e.id).equip) {
      gear += share;
      if (!getItem(e.id).equip.style) skipped += share * NORMAL_GEAR_SKIP;
    }
  }
  const repeat = boss ? empty : gear;
  let attempts = 1;
  for (let n = 0; n < 5; n++) attempts = 1 + repeat * attempts;
  const merged = new Map();
  for (const e of table) {
    if (e.nothing || !(e.weight > 0) || !eligible(e.id)) continue;
    const eq = getItem(e.id).equip;
    let p = combatDropChance((e.weight || 0) / total, e.id) * gearRetention(e.id, boss);
    if (boss) p *= attempts;
    else if (!eq) p *= 1 + skipped * attempts;
    else if (!eq.style) p *= 1 - NORMAL_GEAR_SKIP;
    const id = (gunTier && roundsForArrow(e.id, gunTier, classId)) || e.id;
    const m = merged.get(id) || { id, p: 0, min: e.min || 1, max: e.max || 1 };
    m.p += p; m.min = Math.min(m.min, e.min || 1); m.max = Math.max(m.max, e.max || 1);
    merged.set(id, m);
  }
  const rolls = boss ? BOSS_LOOT_ROLLS : rankLootRolls(def);
  const range = ({ id, min = 1, max = min }) => {
    const stackable = getItem(id).stackable;
    return { min: combatDropQuantity(def, id, min, stackable), max: combatDropQuantity(def, id, max, stackable) };
  };
  const out = [...merged.values()].map((m) => {
    const p = Math.min(1, m.p);
    const chance = rolls === 1 || p === 1 ? p :
      Math.min(1 - Number.EPSILON, 1 - (1 - p) ** Math.floor(rolls) * (1 - (rolls % 1) * p));
    return { ...m, ...range(m), chance };
  });
  // These are granted after the stack multipliers in Game.rollDrops.
  if (boss) for (const { id, chance } of def.trophyDrops || []) if (eligible(id)) out.push({ id, chance, min: 1, max: 1 });
  if (boss) for (const { id, qty } of def.victoryDrops || []) if (eligible(id)) out.push({ id, chance: 1, min: qty, max: qty, always: true });
  for (const a of def.alwaysDrop || []) if (eligible(a.id)) out.push({ id: a.id, chance: 1, ...range(a), always: true });
  return out.sort((a, b) => b.chance - a.chance || getItem(a.id).name.localeCompare(getItem(b.id).name));
}

/** "Always", "1 in 12" or "35%": short and easy to compare. */
export function chanceText(c) {
  if (!(c > 0)) return '0%';
  if (c >= 1) return 'Always';
  if (c >= 0.2) return dropPercent(c);
  return `1 in ${Math.round(1 / c).toLocaleString('en-GB')}`;
}

/** Rounding cannot turn a possible miss into a guaranteed reward. */
export function dropPercent(chance) {
  if (chance > 0 && chance < 0.0001) return 'Under 0.01%';
  if (chance < 1 && chance > 0.9999) return '>99.99%';
  return `${Math.round(chance * 10000) / 100}%`;
}

/** What a creature drops: its loot table, your class's gear, champion gear
 *  and a boss's signature weapons. */
function creatureLoot(game, id, d) {
  const tier = lootTier(rewardLevel(d), d.boss);
  const loot = {
    gearLimit: Math.min(tier, HIGH_TIERS.at(-1).level),
    qualityLimit: QUALITY[QUALITY_ORDER.findLast(key => DROP_QUALITY_TIERS[key] <= tier)]?.label,
    drops: dropChances(d, game?.jobClass),
    rolls: d.boss ? BOSS_LOOT_ROLLS : rankLootRolls(d),
    championRolls: championCapable(d) ? CHAMPION_LOOT_KILLS : 0,
    classDrops: game?.jobClass ? (d.boss ? classEquipmentDrops(id, game.jobClass) : championClassEquipmentDrops(d, game.jobClass)) : [],
    championDrops: championGearDrops(d),
  };
  if (d.boss) {
    const extra = bossBonusDrops(id, d);
    loot.toolDrops = extra.filter(drop => drop.bossTool);
    const [first, ...more] = extra.filter(drop => drop.signature).map(({ id: item, classId, chance }) => ({
      item, classId, chance, className: CLASS_BY_ID[classId].name,
    }));
    if (first) loot.signature = first;
    if (more.length) loot.ascended = more;
  }
  return loot;
}

const RANK_NOTES = {
  young: 'This youngster still hangs back while the adults go ahead.',
  wild: 'This wild one knows every shortcut through its territory.',
  feral: 'Even its own kind give this feral one a wide berth.',
  elder: 'The younger ones watch this elder for the first sign of danger.',
  dire: 'A dire specimen leaves such deep marks that trackers often overestimate its size.',
  ancient: 'The oldest maps of the island already mark this one’s territory.',
  mythic: 'Stories of this one travelled between the islands on the first fishing boats.',
  primordial: 'Its likeness appears on stones older than the Rift itself.',
  eternal: 'Every generation of travellers describes the same creature, unchanged.',
  celestial: 'Its shadow points towards the peaks even at noon.',
  divine: 'On a clear night the stars above the peaks trace its outline.',
};

function creatureDescription(d, id) {
  const source = d.fieldParent || id;
  const base = d.fieldParent ? getNpc(source) : d;
  // The existing bestiary, starter bosses and wildlife keep their authored
  // story in Examine. The header already shows the current scaled level.
  const story = (base.boss ? BOSS_DESCRIPTIONS[source] : MONSTER_DESCRIPTIONS[source] || MONSTER_DESCRIPTIONS[base.family])
    || base.examine.replace(/\s*\(level [\d,]+\)\.?$/i, '');
  return [story, RANK_NOTES[rankOf(base)], d.fieldLore].filter(Boolean).join(' ');
}

/** Everything the entry page shows about one creature. Matchups, stats and
 *  the boss's signature move are only filled in once it is discovered; so are
 *  an ordinary creature's drops, but a boss shows its drops from the start. */
export function codexEntry(game, id, region) {
  const profiles = OVERSEAS_CREATURES[id] && overseasHomes(game, id);
  const zones = profiles ? [...profiles.keys()] : codexHabitats(game).get(id) || [];
  if (!zones.includes(region)) region = profiles ? codexRegion(game, id) : zones[0];
  const d = profiles?.get(region) || regionalMonster(game, id, region);
  const kills = killsOf(game, id), seen = kills > 0;
  const rid = raceOf(d, id), race = RACES[rid];
  const tier = armourTierOf(d);
  const scale = d.hpScale || 1;
  const e = {
    id, name: d.name, level: d.level, boss: !!d.boss, fieldParent: d.fieldParent, kills, discovered: seen,
    description: creatureDescription(d, id),
    zones, region,
    race: { id: rid, name: race.name, icon: race.icon, desc: race.desc },
    championCapable: championCapable(d),
  };
  if (profiles) e.homeLevels = new Map([...profiles].map(([zone, def]) => [zone, def.level]));
  if (d.groundMove) e.groundMove = d.groundMove;
  // A boss's armour type, like its mechanic, is shown from the start: it says who should take it on.
  const bt = bossTypeOf(d);
  if (bt) e.armourType = { id: d.armourType, name: bt.name, icon: bt.icon, hint: bt.hint };
  // A boss's mechanic is shown even before the first kill: it's how you learn to win that fight.
  const mech = BOSS_MECHANICS[id];
  if (mech) {
    e.mechanic = { name: mech.name, type: mech.type, kind: MECH_KINDS[mech.type].name, icon: MECH_KINDS[mech.type].icon, how: mechanicHowTo(mech) };
  }
  // The owner's ask: a boss shows what it drops before the first kill, since
  // that is the reason to go and fight it. Other creatures keep theirs for a kill.
  if (d.boss || seen) Object.assign(e, creatureLoot(game, id, d));
  if (!seen) return e;
  const overworld = normalMonsterDef(d, true);
  Object.assign(e, {
    examine: d.examine || '',
    strongWeapons: weaponsFor(rid).strong.map(weaponTypeName),
    // Spell elements that bite into its race (x1.5) and that it resists (x0.7): the ones your class casts.
    elements: ['strong', 'weak'].map((m) => ({ m, mult: ELEMENT_MATCHUP[m],
      list: spellsFor(game?.jobClass).map((s) => s.element).filter((el) => elementMatchup(el, rid) === m).map((el) => `${ELEMENTS[el].icon} ${ELEMENTS[el].name}`) })),
    armour: { tier, pct: Math.round(ARMOUR_TIERS[tier] * 100) + (d.boss ? 10 : 0) },
    // The same numbers the game puts on screen: life is already divided by
    // the creature's number scale (hpScaleFor in npcs.js), and so is every
    // hit you land on it; its own attack, Defence and hits on you are not.
    life: overworld.maxHp, championLife: championCapable(d) ? Math.round(d.maxHp * CHAMPION_HP_MULT) : 0,
    numberScale: scale > 1 ? Math.round(scale * 10) / 10 : 1,
    attack: d.attack, defence: d.defence, maxHit: overworld.maxHit,
    aggressive: !!d.aggressive,
  });
  if (d.ability) {
    e.ability = { name: d.ability.name, desc: d.ability.desc,
      hazards: (d.ability.hazards || []).map((h) => ({ id: h, ...(HAZARD_TEXT[h] || { name: h, desc: '' }) })) };
  }
  return e;
}

/** The nearest place this creature lives (its nearest world spawn), for the
 *  codex's Go and Show on map buttons; null if it has none. */
export function nearestSpawn(game, id, { region = null, championOnly = false } = {}) {
  const p = game?.player;
  if (!p) return null;
  let best = null, bd = Infinity;
  for (const n of game.npcs || []) {
    if (n.npcId !== id || !permanentSpawn(n)) continue;
    if (championOnly && !championSpawn(n)) continue;
    const x = n.spawnX ?? n.x, y = n.spawnY ?? n.y;
    if (region && game.world?.zoneAt?.(x, y)?.name !== region) continue;
    const dd = chebyshev(p.x, p.y, x, y);
    if (dd < bd) { bd = dd; best = { x, y, dist: dd }; }
  }
  return best;
}

/** How many codex creatures you've discovered (for the codex achievements). */
export function discoveredCount(game) {
  let n = 0;
  for (const id in game?.kills || {}) if (CODEX_SET.has(id) && game.kills[id] > 0) n++;
  return n;
}
