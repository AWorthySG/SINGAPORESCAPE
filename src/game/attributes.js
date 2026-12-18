// Attributes: Strength, Intelligence and Dexterity. You earn stat points as
// your best fighting skill (Melee, Ranged, Magic or Agility) grows, and spend them freely; a reset refunds them all for
// coins. Each point adds damage for its style and secondary bonuses:
//   Strength      melee damage, and max life
//   Intelligence  spell damage, spell crit chance and skill Haste
//   Dexterity     ranged and whip damage, and attack speed (any style)
// Points arrive at a steady pace (about 25 by fighting level 100, 55 by 1,000)
// and stop at MAX_STAT_POINTS at level 10,000, so late-game damage stays
// bounded. After level 1,000 a point comes every 200 levels, so there are no
// long droughts. The schedule never gives fewer points than the old square-root
// one did at any level, so points that older saves already spent stay earned.

import { HASTE_PER_INT } from './skillTiming.js';

export const ATTRS = ['str', 'int', 'dex'];
export const ATTR_NAMES = { str: 'Strength', int: 'Intelligence', dex: 'Dexterity' };
export const MAX_STAT_POINTS = 100;
export const DMG_PER_POINT = 0.006;        // +0.6% damage for its style
export const LIFE_PER_STR = 0.006;         // +0.6% max life
export const CRIT_PER_INT = 0.0012;        // +0.12% spell crit chance
export const SPEED_PER_DEX = 0.3;          // +0.3% attack speed
export const RESET_COST_PER_POINT = 500;   // coins per point refunded

/** Stat points earned at a fighting level, in three stretches:
 *   up to 100       2.5 x the square root of the level (25 at level 100)
 *   100 to 1,000    rising evenly in square-root terms from 25 to 55
 *   1,000 onwards   one more point every 200 levels, 100 at level 10,000 */
export function statPointsAt(level) {
  const L = Math.max(0, Math.floor(level || 0));
  if (L >= 1000) return Math.min(MAX_STAT_POINTS, 55 + Math.floor((L - 1000) / 200));
  if (L >= 100) return Math.floor(25 + 30 * (Math.sqrt(L) - 10) / (Math.sqrt(1000) - 10) + 1e-9);
  return Math.floor(2.5 * Math.sqrt(L) + 1e-9);
}

/** The next fighting level that brings a stat point, or null once they stop. */
export function nextStatPointLevel(level) {
  const L = Math.max(0, Math.floor(level || 0)), now = statPointsAt(L);
  if (now >= MAX_STAT_POINTS) return null;
  let next = L + 1;
  while (statPointsAt(next) <= now) next++;   // at most 200 steps
  return next;
}

/** The attribute that powers a combat style's damage. */
export const attrForMode = (mode) => (mode === 'magic' ? 'int' : mode === 'ranged' || mode === 'dance' ? 'dex' : 'str');

/** What a spread of points does, for the stats panel. */
export function attrSummary(a) {
  return {
    str: `+${(a.str * DMG_PER_POINT * 100).toFixed(1)}% melee damage, +${(a.str * LIFE_PER_STR * 100).toFixed(1)}% max life`,
    int: `+${(a.int * DMG_PER_POINT * 100).toFixed(1)}% spell damage, +${(a.int * CRIT_PER_INT * 100).toFixed(1)}% spell crit, +${(a.int * HASTE_PER_INT).toFixed(1)}% skill Haste`,
    dex: `+${(a.dex * DMG_PER_POINT * 100).toFixed(1)}% ranged & whip damage, +${(a.dex * SPEED_PER_DEX).toFixed(1)}% attack speed`,
  };
}

// Holding a + button keeps adding points: the first repeat waits a moment (so a
// plain tap adds exactly one), then each gap shrinks until it settles at about
// twenty a second, so spending a hundred points takes seconds, not a hundred taps.
export const REPEAT_FIRST_MS = 350;
export const REPEAT_MIN_MS = 50;
/** Milliseconds to wait before repeat number `n` (0 = the first) of a held button. */
export const holdRepeatDelay = (n) => Math.max(REPEAT_MIN_MS, Math.round(REPEAT_FIRST_MS * 0.7 ** Math.max(0, n)));
