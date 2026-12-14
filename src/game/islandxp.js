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
// skill pays a multiple of its activities' listed XP at your tier, eased from
// one listed tier to the next on a log scale and held past the last, so that
// its best repeatable activity at your level, played at its paced length, pays
// about what an hour of Mining, Woodcutting or Fishing does there (the in-play
// figure tools/balance/productionxp.mjs uses). Fitted with
// `node tools/balance/islandxp.mjs --fit`; tests/islandxp.test.mjs holds it.
import { islandSpecialtyRate, specialtyRate } from './lifespecialties.js';
import { TICK_MS } from '../config.js';
import { resourceXpMult } from './skillset.js';
import { PATTERNS } from '../data/islandlife.js';
import { resourceTier } from '../data/resourcelevels.js';
import { SAILING_PRACTICE } from '../data/sailing.js';
import { MUSIC_PRACTICE_KEYS, musicChartByKey, musicChartNotes } from '../data/islandmusic.js';
import { PIANO_SCORES } from '../data/piano.js';
import { TEXTILE_PROJECTS } from '../data/textiles.js';
import { PHOTO_WALKS } from '../data/photowalks.js';
import { unlockFx } from './skillunlocks.js';

// Minimum lengths, in milliseconds of game time.
export const SAIL_LEG_MS = 2000;      // read a leg's water, then steer
export const TEXTILE_STEP_MS = 1500;  // a technique to choose, and laying the cloth out first
export const PHOTO_STOP_MS = 4000;    // open the viewfinder, frame and take the shot
export const MUSIC_PACE = 0.8;        // of a chart's beats (one note a beat) or a score's beats

/** The game clock pace is measured on: ticks and the time since the last one
 *  (Game.update). It runs while a panel is open and stops when the tab sleeps. */
export const islandClock = (game) => (game?.tickCount || 0) * TICK_MS + (game?.tickAcc || 0);

export const sailingPaceMs = (legs) => Math.max(1, legs) * SAIL_LEG_MS;
export const textilePaceMs = (steps, game) => (Math.max(1, steps) + 1) * TEXTILE_STEP_MS / specialtyRate(game, 'print-textile');
export const musicPaceMs = (beats, bpm) => MUSIC_PACE * Math.max(1, beats) * 60000 / bpm;
/** A piano score's length in beats (a minim is two). */
export const scoreBeats = (score) => score.notes.reduce((a, n) => a + (n.beats || 1), 0);

// Both the walk preview and the actual shot use the light on the island clock.
export function photoDusk(game) {
  const phase = game?.dayPhase?.();
  return phase >= 17 / 24 && phase < 20 / 24;
}
export function photoStopQuality(game, stop, framed) {
  return (framed ? (stop.dusk ? .7 : 1) : 0) + (stop.dusk && photoDusk(game) ? .3 : 0);
}

// A switch for the test suite: tests that finish several activities in the
// same instant turn pacing off (tests/seed.mjs); tests/islandxp.test.mjs turns it on.
export const ISLAND_PACE = { on: true };

/** The share (0-1) of a paced activity's XP the time since the last paced
 *  island payout covers, and the clock reset for the next one. The first since
 *  the game started pays in full. */
export function islandPaceShare(game, paceMs) {
  if (!game || !(paceMs > 0) || !ISLAND_PACE.on) return 1;
  const now = islandClock(game), last = game._islandPaceAt;
  game._islandPaceAt = now;
  if (!Number.isFinite(last) || now < last) return 1;
  return Math.max(0, Math.min(1, (now - last) / paceMs));
}

// [activity tier, multiple] pairs. Using tiers keeps each multiplier with
// the activities it was fitted to when unlock levels move. Past tier 99
// the new routes, walks, hangings and sets pay more each (as the newest rocks
// and trees do), so the multiple holds at about 50-60 there.
export const ISLAND_XP_MULT = {
  sailing: [[1, 180], [10, 57], [30, 100], [60, 140], [99, 50], [150, 46], [200, 49], [300, 50], [500, 50]],
  photography: [[1, 58], [10, 85], [30, 110], [60, 130], [99, 58], [150, 56], [200, 60], [300, 61], [500, 61]],
  textile_arts: [[1, 120], [10, 51], [30, 37], [60, 81], [99, 47], [150, 40], [200, 46], [300, 48], [500, 47]],
  music: [[1, 110], [10, 74], [30, 57], [60, 70], [99, 59], [150, 49], [200, 59], [300, 59], [500, 60]],
};
/** The island multiple for `skill` at level `lvl` (1 for any other skill). */
export function islandXpMult(skill, lvl) {
  const t = ISLAND_XP_MULT[skill];
  if (!t) return 1;
  const tier = resourceTier(lvl);
  if (tier <= t[0][0]) return t[0][1];
  for (let i = 1; i < t.length; i++) {
    const [l1, m1] = t[i];
    if (tier > l1) continue;
    const [l0, m0] = t[i - 1];
    return m0 * (m1 / m0) ** (Math.log(tier / l0) / Math.log(l1 / l0));
  }
  return t[t.length - 1][1];
}

// The tune charts and sets that can be practised again (an encore is once a day).
const CHARTS = MUSIC_PRACTICE_KEYS.map(musicChartByKey).filter((c) => c.arrangement !== 'encore');
const chartPaceMs = (chart) => musicPaceMs(musicChartNotes(chart).length, chart.bpm);
/** A piano score pays, for its length, what the best tune or set your Music
 *  level allows does for its own (scores used to pay about a third as much a
 *  beat), so any score you like is as good a practice as the stage. */
export function pianoScoreXp(game, score) {
  const lvl = game?.skills?.level?.('music') || 1;
  let rate = 0;
  for (const c of CHARTS) if (c.level <= lvl) rate = Math.max(rate, c.xp / chartPaceMs(c));
  return rate * musicPaceMs(scoreBeats(score), score.bpm);
}

/** XP one run listed at `xp` really pays you now: the island multiple, the
 *  activity unlocks and the life-skill rates (Skills.xpAtLevel), golden hours
 *  and first clears aside. */
export function islandRunXp(game, skill, xp) {
  const lvl = game?.skills?.level?.(skill) || 1;
  const fx = 1 + (unlockFx(game, skill).activityXp || 0);
  const each = xp * islandXpMult(skill, lvl) * fx * islandSpecialtyRate(game, skill);
  return game?.skills?.xpAtLevel ? game.skills.xpAtLevel(skill, each, 'resource') : each * resourceXpMult(skill);
}

/** Each repeatable manual activity played well at its paced length (a clean
 *  passage, framed shots, guided music). Keep the hourly rate for ranking
 *  and balance comparisons. The guide uses the unrounded minute rate.
 *  Requirements other than level (a charted route, a learned tune) aside. */
export function islandMethods(game, skill) {
  const out = [];
  const add = (id, name, level, base, paceMs, bonus = 1) => {
    const xp = islandRunXp(game, skill, base * bonus);
    out.push({ id, name, level, xp, perMinute: xp * 60000 / paceMs, perHour: xp * 3600000 / paceMs, paceMs });
  };
  if (skill === 'sailing') for (const e of SAILING_PRACTICE) add(e.id, e.name, e.level, e.xp, sailingPaceMs(e.legs.length), 1.25);
  if (skill === 'music') {
    for (const c of CHARTS) add(c.key, c.name, c.level, c.xp, chartPaceMs(c));
    for (const s of PIANO_SCORES) add('piano:' + s.id, s.name, s.level, pianoScoreXp(game, s), musicPaceMs(scoreBeats(s), s.bpm));
  }
  if (skill === 'textile_arts') {
    for (const p of PATTERNS) add('print:' + p.id, p.name + ' scarf', p.level, p.xp, textilePaceMs(1, game));
    for (const p of TEXTILE_PROJECTS) if (!p.free) add('project:' + p.id, p.name, p.level, p.xp, textilePaceMs(p.steps.length, game));
  }
  if (skill === 'photography') for (const w of PHOTO_WALKS) {
    const quality = w.stops.reduce((sum, stop) => sum + photoStopQuality(game, stop, true), 0) / w.stops.length;
    add(w.id, w.name, w.level, w.xp, w.stops.length * PHOTO_STOP_MS, 1 + 0.25 * quality);
  }
  return out;
}

// tickIslandAuto pays the base reward on the first tick after the minimum
// time has elapsed. Practice drills have no passage or framing bonus.
export function islandDrillPerMinute(game, skill) {
  const action = game.player?.action;
  if (!game.autoGather || action?.type !== 'islandpractice' || action.skill !== skill) return null;
  const plan = action.plan;
  if (!(plan?.paceMs > 0)) return null;
  const base = skill === 'music' ? pianoScoreXp(game, plan.activity) : plan.baseXp;
  return islandRunXp(game, skill, base) * 60000 / (Math.ceil(plan.paceMs / TICK_MS) * TICK_MS);
}

/** Both the guide and For you rank the whole XP/min shown to the player.
 *  Equal-paced arrangements can differ by a fraction of an XP in floating
 *  point. In a tie, prefer the higher unlock, then the catalogue order. */
export function rankedIslandMethods(game, skill) {
  const lvl = game?.skills?.level?.(skill) || 1;
  return islandMethods(game, skill).filter((m) => m.level <= lvl)
    .sort((a, b) => Math.round(b.perMinute) - Math.round(a.perMinute) || b.level - a.level);
}

export function bestIslandMethod(game, skill) {
  return rankedIslandMethods(game, skill)[0] ?? null;
}
