import { COMBAT_BEAT_MS } from '../config.js';
import { ITEMS, getItem } from '../data/items.js';
import { classSpell, ELEMENTS } from '../data/magic.js';
import { DEFAULT_WEAPON_SPEED, EQUIP_SLOTS, MELEE_SPEED_MULT, OFFENCE_KEYS, QUICK_TYPES, canDualPair } from './equipment.js';
import { pacedAttackBeats } from './attackPace.js';
import { gearScore } from './gearscore.js';

// Gear guide: one comparable "rating" per piece of equipment, plus helpers to
// compare a piece against what's worn and to rank everything in a slot.

export const STAT_LABELS = {
  attack: 'Attack', strength: 'Melee power', defence: 'Defence', ranged: 'Ranged',
  magic: 'Magic', magicStr: 'Magic dmg', dance: 'Dance', crit: 'Crit chance', hp: 'Bonus HP',
  pierce: 'Armour pierce', critDmg: 'Crit damage', haste: 'Attack speed', lifesteal: 'Lifesteal', bossDmg: 'Boss damage',
  mobDmg: 'Monster damage', atkPct: 'Physical damage bonus', magPct: 'Magic bonus', prayer: 'Faith',
  aoe: 'Area damage', extra: 'Extra strike chance',
};
const STAT_KEYS = Object.keys(STAT_LABELS);

// Gear stores percentage points. A roll of 20 already means 20%.
// Keep the unit on the value, including in before/after columns and chat.
export function gearStatUnit(key) {
  if (key === 'speed') return 's';
  return key === 'crit' || key === 'aoe' || key === 'extra' || OFFENCE_KEYS.includes(key) ? '%' : '';
}
const gearNumber = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 1 });
export function gearStatValue(key, value, signed = false) {
  const amount = key === 'speed' ? Math.abs(value) : gearNumber.format(Math.abs(value));
  const sign = value < 0 ? '−' : signed && value > 0 ? '+' : '';
  return sign + amount + gearStatUnit(key);
}
export const gearBonusText = (key, value) => gearStatValue(key, value, true) + ' ' + STAT_LABELS[key];

export const STAT_HELP = [
  ['Attack', 'melee attack: a quarter of it adds to Melee power'],
  ['Melee power', 'how hard your melee hits are (the old Strength bonus)'],
  ['Ranged / Magic', 'damage with ranged weapons or spells'],
  ['Dance', 'damage with whips, war fans and delivery bags'],
  ['Defence', 'how often enemies miss you'],
  ['Speed', 'base time between attacks in seconds — lower is faster'],
  ['Armour pierce', 'cancels monster armour point for point. Excess pierce adds damage.'],
  ['Crit damage', 'makes critical hits (x2, or x4 on a mega crit) bigger still (scout leather)'],
  ['Attack speed', 'increases your attack rate. At high speeds, more of the bonus goes into each hit.'],
  ['Physical damage bonus', 'more damage from melee and ranged hits (bows, pistols, shurikens, swords, hide)'],
  ['Magic bonus', 'more damage from spells (staves, wands, robes)'],
  ['Lifesteal', 'heals you by a share of the damage you deal (dancewear)'],
  ['Boss damage', 'extra damage against bosses and champions'],
  ['Monster damage', 'extra damage against regular monsters'],
  ['Faith', 'your Faith bar fills faster as you fight: +30 doubles it (prayer accessories)'],
];

/** Weapon style: 'melee' | 'ranged' | 'magic' | 'dance'. */
export function weaponStyle(id) { return getItem(id).equip?.combatType || 'melee'; }

/** Combat beats between swings (matches Equipment.weaponSpeed()). */
export function swingBeats(id) {
  const eq = getItem(id).equip;
  const melee = (eq?.combatType || 'melee') === 'melee' ? 0.5 : 1;   // melee swings twice as fast
  if (QUICK_TYPES.has(eq?.weaponType)) return 0.7 * melee;   // quick weapons
  if (eq?.weaponType === 'pistol') return 0.25;
  if (eq?.weaponType === 'shuriken' || eq?.weaponType === 'shortbow') return 0.5;
  return Math.max(1, (eq?.bonuses?.speed || 5) - 3) * melee;
}

/** Base interval for the Codex and gear comparisons. Class previews include
 * their starting spell. Actual attacks also account for haste and buffs. */
export function baseAttackSeconds(id, classId = null) {
  let raw = id ? swingBeats(id) : Math.max(1, DEFAULT_WEAPON_SPEED - 3) * MELEE_SPEED_MULT;
  if (id && weaponStyle(id) === 'magic') {
    const spell = classId && classSpell(classId);
    raw *= .5 * (ELEMENTS[spell?.element]?.castSpeed || 1);
  }
  return pacedAttackBeats(raw) * COMBAT_BEAT_MS / 1000;
}

/** How good a piece is for YOU right now: its stats with its mastery and enchantments,
 *  counting only the attack stats your fighting style uses (a melee amulet is
 *  worth nothing to an archer but its Defence). Weapons count damage per beat. */
export function effectiveRating(id, equipment, mode = 'melee', q = null) {
  const { offence, support } = effectiveParts(id, equipment, mode, 'main', q);
  return offence + support;
}

/** The two halves of effectiveRating: what a piece adds to your damage (for
 *  your style: its attack stat, crit, pierce, speed, lifesteal and damage
 *  bonuses; weapons per swing beat) and what it adds to staying alive
 *  (Defence, bonus HP). Equip best ranks by offence first (see offenceFirstScore). */
// (`copy`: which record's upgrades to count, 'off' for a twin pair's off-hand
// copy; see Equipment.copyIn. `q`: the copy's quality, null for plain. `beats`:
// the swing time to count a weapon at, when not its own: an off-hand weapon
// strikes on the main hand's beat.)
export function effectiveParts(id, equipment, mode = 'melee', copy = 'main', q = null, beats = null) {
  const eq = getItem(id).equip;
  if (!eq) return { offence: 0, support: 0 };
  const b = equipment.itemBonuses ? equipment.itemBonuses(id, copy, q) : (eq.bonuses || {});
  const offence = mode === 'ranged' ? (b.ranged || 0) : mode === 'magic' ? (b.magic || 0) + (b.magicStr || 0) * 8
    : mode === 'dance' ? (b.dance || 0) * 2 : (b.attack || 0) + (b.strength || 0);
  const styleOk = !eq.style || eq.style === (mode === 'dance' ? 'melee' : mode);
  const extras = styleOk ? (b.crit || 0) * 2 + (b.pierce || 0) * 2 + (b.critDmg || 0) * 0.5 + (b.haste || 0) * 3 + (b.lifesteal || 0) * 3 + (b.bossDmg || 0) + (b.mobDmg || 0) + (b.atkPct || 0) * 2 + (b.magPct || 0) * 2 : 0;
  const support = (b.defence || 0) + (b.hp || 0);
  if (eq.slot === 'weapon') return { offence: Math.round((offence * 2) / (beats || swingBeats(id))) + extras, support };
  return { offence: offence + extras, support };
}

/** Equip best's score: offence decides, and Defence and HP only break a tie,
 *  so a piece that hits harder always wins over a sturdier one. */
export function offenceFirstScore(id, equipment, mode = 'melee', copy = 'main', q = null, beats = null) {
  const { offence, support } = effectiveParts(id, equipment, mode, copy, q, beats);
  return offence * 1e6 + support;
}

/** A single "how good is this" number. Weapons count damage per swing beat, so
 *  a fast sword can outrank a slow axe with bigger numbers. */
export function gearRating(id, b = getItem(id).equip?.bonuses || {}) {
  const eq = getItem(id).equip;
  if (!eq) return 0;
  const offence = (b.attack || 0) + (b.strength || 0) + (b.ranged || 0) + (b.magic || 0) + (b.magicStr || 0) * 8 + (b.dance || 0) * 2;
  const support = (b.defence || 0) + (b.crit || 0) * 2 + (b.hp || 0)
    + (b.pierce || 0) * 2 + (b.critDmg || 0) * 0.5 + (b.haste || 0) * 3 + (b.lifesteal || 0) * 3
    + (b.bossDmg || 0) + (b.mobDmg || 0) + (b.atkPct || 0) * 2 + (b.magPct || 0) * 2;
  if (eq.slot === 'weapon') return Math.round((offence * 2) / swingBeats(id)) + support;
  return offence + support;
}

/** Rating including the item's mastery, the copy's quality and its enchant
 *  lines, so a fine copy can beat a better base item. */
function masteredRating(id, equipment, copy = 'main', q = null) {
  return gearRating(id, equipment.itemBonuses ? equipment.itemBonuses(id, copy, q) : undefined);
}

/** Combat is the overall level on the character panel, never an XP skill
 *  or the highest individual skill used for encounter scaling. */
export function gearLevelRequirements(eq) {
  const requirements = Object.entries(eq?.req || {});
  if (eq?.combatLevel) requirements.unshift(['combat', eq.combatLevel]);
  return requirements;
}

export function gearSkillLevel(skills, skill) {
  return skill === 'combat' ? (skills.combatLevel?.() ?? 0) : skills.level(skill);
}

export function gearRequirementText(eq) {
  return gearLevelRequirements(eq).map(([skill, level]) =>
    `${skill === 'attack' ? 'Melee' : skill[0].toUpperCase() + skill.slice(1)} ${level}`).join(', ');
}

/** Can the player wear it yet? Lists any levels still missing. */
export function meetsReq(id, skills) {
  const missing = [];
  for (const [skill, lvl] of gearLevelRequirements(getItem(id).equip)) {
    if (gearSkillLevel(skills, skill) < lvl) missing.push({ skill, lvl });
  }
  return { ok: missing.length === 0, missing };
}

/** The stat changes from the worn piece's bonuses (`theirs`, worn id `worn`)
 *  to a new piece's (`mine`, id `id`): [{ key, label, delta }], each rounded
 *  to one decimal and only the ones that change. Refine and quality shares
 *  leave float dust behind, which the chat and tooltips showed as
 *  "−2.4000000000000004 Attack speed %". Weapons add their swing time. */
export function statDeltas(mine, theirs, id, worn) {
  const deltas = [];
  for (const k of STAT_KEYS) {
    const d = Math.round(((mine?.[k] || 0) - (theirs?.[k] || 0)) * 10) / 10;
    if (d) deltas.push({ key: k, label: STAT_LABELS[k], delta: d });
  }
  if (getItem(id).equip?.slot === 'weapon') {
    const d = Number((baseAttackSeconds(id) - baseAttackSeconds(worn)).toFixed(3));
    if (d) deltas.push({ key: 'speed', label: 'Speed', delta: d, lowerIsBetter: true });
  }
  return deltas;
}

/** Compare a piece (a copy of quality `q`, null for plain) against whatever
 *  is worn in its slot (or in `slot`: a dual wielder's off-hand weapon is
 *  weighed against the off-hand, 'shield'). The worn piece counts its own quality.
 *  verdict: 'empty' (slot is bare) | 'style' (a weapon of another style) |
 *           'upgrade' | 'downgrade' | 'same' | 'worn' (it IS the worn piece). */
// `mode` (your fighting style, Game.combatMode): when given, the verdict follows
// Equip best's rule (offenceFirstScore: only your style's attack stats count,
// and damage decides before Defence and HP). Different weapon types are marked
// `otherType` for automated selection. With a game behind the equipment,
// both pieces are tried on and their damage decides (gearscore.js). Use a
// clean loadout from baseGearGame for comparisons shown to the player.
export function compareGear(id, equipment, slot = null, q = null, mode = null) {
  const eq = getItem(id).equip;
  if (!eq) return null;
  const worn = equipment.get(slot || eq.slot);
  const wornQ = equipment.qualityIn?.(slot || eq.slot) || null;
  if (worn === id && wornQ === (q || null)) return { worn, verdict: 'worn', deltas: [], ratingDelta: 0 };
  // Each side as it is (or would be) worn: a twin pair's off-hand copy has its own upgrades.
  const myCopy = equipment.copyFor?.(id, slot || eq.slot) || 'main', theirCopy = equipment.copyIn?.(slot || eq.slot) || 'main';
  const mine = equipment.itemBonuses ? equipment.itemBonuses(id, myCopy, q) : (eq.bonuses || {});
  const theirs = worn ? (equipment.itemBonuses ? equipment.itemBonuses(worn, theirCopy, wornQ) : getItem(worn).equip?.bonuses || {}) : {};
  // A dual wielder's off-hand weapon strikes on the main hand's beat (as Equip best
  // weighs it), so its own swing speed is neither weighed nor shown.
  const main = slot === 'shield' && eq.slot === 'weapon' ? equipment.get('weapon') : null;
  const beats = main && canDualPair(id, main, equipment.game?.jobClass) ? swingBeats(main) : null;
  let deltas = statDeltas(mine, theirs, id, worn);
  if (beats) deltas = deltas.filter((d) => d.key !== 'speed');
  if (!worn) return { worn, verdict: 'empty', deltas, ratingDelta: gearRating(id) };
  if (eq.slot === 'weapon' && weaponStyle(id) !== weaponStyle(worn)) {
    return { worn, verdict: 'style', deltas, ratingDelta: gearRating(id) - gearRating(worn) };
  }
  const ratingDelta = masteredRating(id, equipment, myCopy, q) - masteredRating(worn, equipment, theirCopy, wornQ);
  if (mode) {
    const wt = getItem(worn).equip?.weaponType;
    const otherType = eq.slot === 'weapon' && !!wt && eq.weaponType !== wt && !beats;
    const s = slot || eq.slot, game = equipment.game;
    const d = game ? gearScore(game, s, id, q) - gearScore(game, s, worn, wornQ)
      : offenceFirstScore(id, equipment, mode, myCopy, q, beats) - offenceFirstScore(worn, equipment, mode, theirCopy, wornQ, beats);
    return { worn, verdict: d > 0 ? 'upgrade' : d < 0 ? 'downgrade' : 'same', deltas, ratingDelta, otherType };
  }
  return { worn, verdict: ratingDelta > 0 ? 'upgrade' : ratingDelta < 0 ? 'downgrade' : 'same', deltas, ratingDelta };
}

/** An upgrade within the current fighting style and weapon type. */
export const isUpgrade = (cmp) => !!cmp && (cmp.verdict === 'empty' || (cmp.verdict === 'upgrade' && !cmp.otherType));

let _bySlot = null;
/** Every equippable item, grouped by slot and sorted best first. */
export function gearBySlot() {
  if (_bySlot) return _bySlot;
  _bySlot = {};
  for (const s of EQUIP_SLOTS) _bySlot[s] = [];
  for (const [id, it] of Object.entries(ITEMS)) {
    if (it.equip && _bySlot[it.equip.slot]) _bySlot[it.equip.slot].push(id);
  }
  for (const s of EQUIP_SLOTS) {
    _bySlot[s].sort((a, b) => gearRating(b) - gearRating(a) || getItem(a).name.localeCompare(getItem(b).name));
  }
  return _bySlot;
}

/** Rank within its slot (weapons: within their style): { rank: 1 = best, of: how many }. */
export function tierOf(id) {
  const item = getItem(id), slot = item.equip?.slot;
  let list = gearBySlot()[slot] || [];
  if (slot === 'weapon') list = list.filter((w) => weaponStyle(w) === weaponStyle(id));
  // Only the template appears in the catalogue, once for all its materials.
  return { rank: list.indexOf(item.fieldTemplate || id) + 1, of: list.length };
}

/** "+12 Defence, −2 Attack" style summary. */
export function deltaText(deltas) {
  return deltas.map(d => gearStatValue(d.key, d.delta, true) + ' ' + d.label).join(', ');
}
