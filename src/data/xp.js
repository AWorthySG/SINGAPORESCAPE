// The original curve follows OSRS through 99, then raises each level's cost
// at a steady rate. Revision 1 adds 15% to those per-level costs by level
// 60. Revision 2 raises combat thresholds only. XP awards use their own rules.
import { SKILLS, SKILL_BY_ID } from './skills.js';
import { RESOURCE_LEVEL_CAP } from './resourcelevels.js';

export const MAX_LEVEL = 9999;
export const COMBAT_MAX_LEVEL = 99999;
// The life skills (every skill outside the Combat group) go on to 30,000 (the
// owner's ask). MAX_LEVEL stays where their bonuses' slopes are measured from:
// each grows to its old top at 9999 as before, then on at the same pace.
export const LIFE_MAX_LEVEL = RESOURCE_LEVEL_CAP;
// The skills that go all the way to COMBAT_MAX_LEVEL (Strength mirrors Melee).
export const COMBAT_SKILLS = new Set(['attack', 'strength', 'ranged', 'magic']);
export const LIFE_SKILLS = new Set(SKILLS.filter((s) => s.group !== 'combat').map((s) => s.id));
/** The level cap for a skill. */
export const maxLevelFor = (id) => (COMBAT_SKILLS.has(id) ? COMBAT_MAX_LEVEL : LIFE_SKILLS.has(id) ? LIFE_MAX_LEVEL : MAX_LEVEL);
const RS_MAX = 99;
const CURVE_RAMP_FROM = 10;
const CURVE_RAMP_TO = 60;
const CURVE_INCREASE = .15;
export const SKILL_XP_REVISION = 2;
export const saveUsesLegacySkillXp = (save) => (save?.skillXpRevision ?? 0) < SKILL_XP_REVISION;

const LEGACY_XP_TABLE = (() => {
  const table = [0, 0]; // index by level; level 1 = 0 xp.
  let points = 0;
  for (let lvl = 1; lvl < RS_MAX; lvl++) {
    points += Math.floor(lvl + 300 * Math.pow(2, lvl / 7));
    table[lvl + 1] = Math.floor(points / 4);
  }
  const step = table[RS_MAX] - table[RS_MAX - 1];
  for (let lvl = RS_MAX + 1; lvl <= COMBAT_MAX_LEVEL; lvl++) {
    table[lvl] = table[lvl - 1] + Math.floor(step * (1 + (lvl - RS_MAX) / 150));
  }
  return table;
})();

export const XP_TABLE = (() => {
  const table = LEGACY_XP_TABLE.slice(0, CURVE_RAMP_FROM + 1);
  for (let level = CURVE_RAMP_FROM + 1; level <= COMBAT_MAX_LEVEL; level++) {
    const span = LEGACY_XP_TABLE[level] - LEGACY_XP_TABLE[level - 1];
    const ramp = Math.min(1, (level - CURVE_RAMP_FROM) / (CURVE_RAMP_TO - CURVE_RAMP_FROM));
    table[level] = table[level - 1] + Math.round(span * (1 + CURVE_INCREASE * ramp));
  }
  return table;
})();

// Raise the cost of the individual step, without multiplying all the
// accumulated XP at a milestone. A fixed ceiling keeps late costs linear.
const COMBAT_XP_TABLE = (() => {
  const table = [0, 0];
  for (let level = 2; level <= COMBAT_MAX_LEVEL; level++) {
    const mult = level <= 100 ? 1.25 + 0.25 * (level - 2) / 98
      : level < 500 ? 1.5 + 0.5 * (level - 100) / 400 : 2;
    table[level] = table[level - 1] + Math.round((XP_TABLE[level] - XP_TABLE[level - 1]) * mult);
  }
  return table;
})();

// The cap alone can't select a curve. Dance classes train Agility as their
// fighting skill while other classes use its normal life-skill progression.
function skillCurve(skills, id) {
  return SKILL_BY_ID[id]?.group === 'combat' || (id === 'agility' && skills?.agilityOnly?.())
    ? COMBAT_XP_TABLE : XP_TABLE;
}

export const MAX_XP = XP_TABLE[MAX_LEVEL];
/** The most xp a skill can hold (its cap's xp). */
export const maxXpFor = (id, skills) => skillCurve(skills, id)[maxLevelFor(id)];

/** Life-skill XP award multiplier. Its post-99 slope matches the underlying
 *  curve so equal activities stay at a similar pace above 99. */
export const pastCapXpMult = (level) => 1 + Math.max(0, level - RS_MAX) / 150;

/** How far `level` has come from `from` (where a life-skill bonus used to stop)
 *  to MAX_LEVEL: 0 at or below `from`, 1 at MAX_LEVEL, a straight line between.
 *  A bonus adds its further growth times this, so it keeps growing a little
 *  with every level to its old top at 9999 (the owner's ask) and nothing
 *  changes up to its old stopping level. Past 9999 the line carries on at the
 *  same slope to LIFE_MAX_LEVEL (over 1 there: about 3 for a bonus that started
 *  growing near 99), so a life skill's bonuses keep growing to 30,000. */
export const towardTop = (level, from) => Math.max(0, (Math.min(LIFE_MAX_LEVEL, level || 1) - from) / (MAX_LEVEL - from));

/** For a chance `p(level)` that reaches 100% before MAX_LEVEL (double logs at
 *  level 960, say): 0 until it is certain, then a straight line to 1 at
 *  MAX_LEVEL, and on at the same slope past it to LIFE_MAX_LEVEL (as
 *  towardTop). A certain chance can't grow, so it grows sideways into a chance
 *  of one more (skilling.js), which in turn stops once it is certain. This is
 *  towardTop from the level where p became certain, so it follows the player's
 *  tool, bait and Stewardship as p does. 0 for a chance that never reaches 100%. */
export const pastSure = (p, level) => {
  const span = p(MAX_LEVEL) - 1, over = p(Math.min(LIFE_MAX_LEVEL, level)) - 1;
  // A sum that is exactly 1 can come out a hair over it in floating point
  // (0.04 + 0.82 + 0.04 + 0.1 is 1.0000000000000002): that is only certain,
  // not past it, so it gives nothing (and rolls nothing). A real step past 1
  // at a whole level is at least 0.00008.
  return span > 0 && over > 1e-9 ? over / span : 0;
};

function levelInCurve(table, xp, cap) {
  let lo = 1, hi = cap;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (table[mid] <= xp) lo = mid; else hi = mid - 1;
  }
  return lo;
}

/** Level (1..cap) for a given total xp (binary search: skills ask this a lot). */
export const levelForXp = (xp, cap = MAX_LEVEL) => levelInCurve(XP_TABLE, xp, cap);
export const legacyLevelForXp = (xp, cap = MAX_LEVEL) => levelInCurve(LEGACY_XP_TABLE, xp, cap);

/** Total xp required to be exactly at the start of `level`. */
const levelIndex = (level) => Math.min(COMBAT_MAX_LEVEL, Math.max(1, level));
export const xpForLevel = (level) => XP_TABLE[levelIndex(level)];
export const legacyXpForLevel = (level) => LEGACY_XP_TABLE[levelIndex(level)];

function curveProgress(table, xp, cap) {
  const lvl = levelInCurve(table, xp, cap);
  if (lvl >= cap) return 1;
  return (xp - table[lvl]) / (table[lvl + 1] - table[lvl]);
}

/** Progress (0..1) of `xp` between its current level and the next. */
export const levelProgress = (xp, cap = MAX_LEVEL) => curveProgress(XP_TABLE, xp, cap);
export const legacyLevelProgress = (xp, cap = MAX_LEVEL) => curveProgress(LEGACY_XP_TABLE, xp, cap);

function curveXpToNext(table, xp, cap) {
  const lvl = levelInCurve(table, xp, cap);
  return lvl >= cap ? 0 : table[lvl + 1] - xp;
}

/** XP remaining to next level (0 if maxed). */
export const xpToNext = (xp, cap = MAX_LEVEL) => curveXpToNext(XP_TABLE, xp, cap);
export const legacyXpToNext = (xp, cap = MAX_LEVEL) => curveXpToNext(LEGACY_XP_TABLE, xp, cap);

/** In-game thresholds and progress. The neutral helpers above also read
 *  revision 1 data, so callers with a skill should use these instead. */
export const skillXpForLevel = (skills, id, level) => skillCurve(skills, id)[levelIndex(level)];
export const skillLevelForXp = (skills, id, xp) => levelInCurve(skillCurve(skills, id), xp, maxLevelFor(id));
export const skillProgress = (skills, id) => curveProgress(skillCurve(skills, id), skills?.xp?.[id] ?? 0, maxLevelFor(id));
export const skillXpToNext = (skills, id) => curveXpToNext(skillCurve(skills, id), skills?.xp?.[id] ?? 0, maxLevelFor(id));

function translateXp(xp, cap, from, to) {
  if (xp <= 0) return 0;
  const level = levelInCurve(from, xp, cap);
  if (level >= cap) return to[cap];
  const offset = xp - from[level], span = from[level + 1] - from[level];
  const next = to[level + 1], newSpan = next - to[level];
  const translated = to[level] + offset / span * newSpan;
  // A fractional amount just below a threshold can round up at high levels.
  return translated < next ? translated : next - next * Number.EPSILON;
}

/** Translate directly from the saved curve. Never round through a second
 * migration, and leave unchanged life-skill amounts exactly as saved. */
export function migrateSkillXp(skills, id, xp, revision) {
  if (revision >= SKILL_XP_REVISION) return xp;
  const from = revision === 1 ? XP_TABLE : LEGACY_XP_TABLE;
  const to = skillCurve(skills, id);
  return from === to ? xp : translateXp(xp, maxLevelFor(id), from, to);
}
export const migrateLegacySkillXp = (id, xp) => migrateSkillXp(null, id, xp, 0);
export const agilityAsCombatXp = xp => translateXp(xp, LIFE_MAX_LEVEL, XP_TABLE, COMBAT_XP_TABLE);
export const agilityAsLifeXp = xp => translateXp(xp, LIFE_MAX_LEVEL, COMBAT_XP_TABLE, XP_TABLE);
/** Express current XP on the original scale for the combined Dance rating. */
export const legacyEquivalentXp = (xp, id) => translateXp(xp, COMBAT_MAX_LEVEL, skillCurve(null, id), LEGACY_XP_TABLE);
