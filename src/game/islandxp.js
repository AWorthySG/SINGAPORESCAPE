// Island skills' pace and XP (Sailing, Photography, Textile Arts and Music).
//
// Pace: every repeatable island activity has a natural minimum length, worked
// out from what it asks of you: a sailing leg to read and steer, a note or beat
// of music, a textile step to choose, a photo stop to frame. Those activities
// are menus and taps rather than ticks of auto gather, so without a floor an
// hour's XP went with how fast you could tap (or a macro could). Now the XP of
// a finished activity is shared out by time: it pays in full when at least its
// minimum has passed on the game clock since your last paced island payout,
// and otherwise the share of it that has (islandPaceShare). Rushing never
// fails a performance or wastes its dyes, it just pays at the paced rate, which
// is the kindest of the choices: a quick player loses nothing they'd have
// earned by waiting, nobody is told to wait, and a phone's slow taps are never
// punished. The clock is shared by the four skills, so an hour of island play
// pays an hour of XP, never four at once. The minimums sit below a relaxed
// rhythm (music's is 0.8 of the beat, as the old guided mode's timing check
// was), so playing at an ordinary pace always pays in full.
//
// XP: as the making skills do (PRODUCTION_XP_MULT, skilling.js), each island
// skill pays a multiple of its activities' listed XP at your level, eased from
// one listed level to the next on a log scale and held past the last, so that
// its best repeatable activity at your level, played at its paced length, pays
// about what an hour of Mining, Woodcutting or Fishing does there (the in-play
// figure tools/balance/productionxp.mjs uses). Fitted with
// `node tools/balance/islandxp.mjs --fit`; tests/islandxp.test.mjs holds it.
import { TICK_MS } from '../config.js';

// Minimum lengths, in milliseconds of game time.
export const SAIL_LEG_MS = 2000;      // read a leg's water, then steer
export const TEXTILE_STEP_MS = 1500;  // a technique to choose, and laying the cloth out first
export const PHOTO_STOP_MS = 4000;    // open the viewfinder, frame and take the shot
export const MUSIC_PACE = 0.8;        // of a chart's beats (one note a beat) or a score's beats

/** The game clock pace is measured on: ticks and the time since the last one
 *  (Game.update). It runs while a panel is open and stops when the tab sleeps. */
export const islandClock = (game) => (game?.tickCount || 0) * TICK_MS + (game?.tickAcc || 0);

export const sailingPaceMs = (legs) => Math.max(1, legs) * SAIL_LEG_MS;
export const textilePaceMs = (steps) => (Math.max(1, steps) + 1) * TEXTILE_STEP_MS;
export const musicPaceMs = (beats, bpm) => MUSIC_PACE * Math.max(1, beats) * 60000 / bpm;

/** The share (0-1) of a paced activity's XP the time since the last paced
 *  island payout covers, and the clock reset for the next one. The first since
 *  the game started pays in full. */
export function islandPaceShare(game, paceMs) {
  if (!game || !(paceMs > 0)) return 1;
  const now = islandClock(game), last = game._islandPaceAt;
  game._islandPaceAt = now;
  if (!Number.isFinite(last) || now < last) return 1;
  return Math.max(0, Math.min(1, (now - last) / paceMs));
}

// [your level, multiple] pairs, eased between and held past the last.
export const ISLAND_XP_MULT = {
  sailing: [[1, 1]],
  photography: [[1, 1]],
  textile_arts: [[1, 1]],
  music: [[1, 1]],
};
/** The island multiple for `skill` at level `lvl` (1 for any other skill). */
export function islandXpMult(skill, lvl) {
  const t = ISLAND_XP_MULT[skill];
  if (!t) return 1;
  if (lvl <= t[0][0]) return t[0][1];
  for (let i = 1; i < t.length; i++) {
    const [l1, m1] = t[i];
    if (lvl > l1) continue;
    const [l0, m0] = t[i - 1];
    return m0 * (m1 / m0) ** (Math.log(lvl / l0) / Math.log(l1 / l0));
  }
  return t[t.length - 1][1];
}
