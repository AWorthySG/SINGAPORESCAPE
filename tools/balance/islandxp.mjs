// Island skills' XP an hour against the gathering skills: Sailing, Photography,
// Textile Arts and Music beside Mining, Woodcutting and Fishing at their best.
//
//   node tools/balance/islandxp.mjs                  # levels 30, 99, 200, 500
//   node tools/balance/islandxp.mjs --levels 10,150 --all
//   node tools/balance/islandxp.mjs --before         # without the island multiple
//   node tools/balance/islandxp.mjs --fit            # suggest ISLAND_XP_MULT (islandxp.js)
//
// "An hour" of an island skill is its best repeatable activity at your level
// done back to back at its paced length (src/game/islandxp.js): each sailing
// leg, textile step and photo stop at its minimum, and music on the beat (the
// beat bonus on a chart's length comes to the same hour as guided play at its
// 0.8 floor). Each run goes through the real game functions (a real Game, the
// player at the landing, stage, workshop or stop, the clock moved on by the
// paced length first), played well: a clean passage, every note on the beat,
// every shot framed (at noon, so a dusk subject scores 0.7). First clears,
// golden hours and rested XP are left out, as the gathering hour leaves them
// out. Daily claims (freight, commissions, orders, encores) are once a day and
// count for little, so they're left out too. Walking between photo stops is
// left out: "Go" fast-travels, so a stop's minimum covers it.
//
// The gathering side is productionxp.mjs's (the skill guide's XP an hour with
// the in-play extras), the figure the making skills and Hawkering are fitted to.
import { parseArgs, printTable } from './common.mjs';
import { playerAt, gatherHour, GATHER } from './productionxp.mjs';
import { xpForLevel } from '../../src/data/xp.js';
import { TICK_MS } from '../../src/config.js';
import { LANDINGS, LOOMS, PATTERNS, STAGES, TUNES, VOYAGES } from '../../src/data/islandlife.js';
import { SAILING_PRACTICE } from '../../src/data/sailing.js';
import { MUSIC_PRACTICE_KEYS, musicChartByKey, musicChartNotes, musicBeatMs } from '../../src/data/islandmusic.js';
import { PIANO_SCORES } from '../../src/data/piano.js';
import { TEXTILE_PROJECTS, TEXTILE_SWATCHES } from '../../src/data/textiles.js';
import { PHOTO_WALKS } from '../../src/data/photowalks.js';
import * as IL from '../../src/game/islandlife.js';
import * as PW from '../../src/game/photowalk.js';
import { ISLAND_XP_MULT, PHOTO_STOP_MS, musicPaceMs, sailingPaceMs, scoreBeats, textilePaceMs } from '../../src/game/islandxp.js';

export const ISLAND = ['sailing', 'photography', 'textile_arts', 'music'];

/** Move the game clock on by `ms` (the pace clock reads ticks: islandClock). */
export const wait = (g, ms) => { g.tickCount += Math.ceil(ms / TICK_MS); };

/** Stand on the free tile nearest a site. */
export function place(g, site) {
  const t = IL.islandSiteTile(g.world, site);
  const f = g._nearestFree?.(t.x, t.y) || t;
  g.player.x = g.player.tx = f.x; g.player.y = g.player.ty = f.y;
  g.player.stopNow?.(); g.player.clearAction?.();
}

/** XP of `skill` that `fn` pays, taken back after so the level stays put. */
function gain(g, skill, fn) {
  const x0 = g.skills.xp[skill], timeMult = g.skills.timeMult;
  g.skills.timeMult = null;   // golden hours and rested XP aside
  try { fn(); } finally { g.skills.timeMult = timeMult; }
  const d = g.skills.xp[skill] - x0;
  g.skills.xp[skill] = x0;
  return d;
}

/** A player at `lvl` in the island skills (and the life skills productionxp.mjs sets), with every route charted and tune learned. */
export function islandPlayerAt(lvl, seed) {
  const g = playerAt(lvl, seed);
  for (const s of ISLAND) g.skills.xp[s] = xpForLevel(lvl);
  const book = IL.islandBook(g);
  book.voyages = VOYAGES.map((v) => v.id);
  book.tunes = TUNES.map((t) => t.id);
  book.performed = TUNES.map((t) => t.id);
  g.todayKey = () => '2026-11-30';
  g.playMs = 0.5 * 10 * 60 * 1000;   // noon (a day is ten minutes)
  return g;
}

// Each measure returns [{ how, level, xp (one run), ms (its paced length) }] for the activities your level allows.
function sailing(g, L) {
  const rows = [];
  for (const e of SAILING_PRACTICE) {
    if (e.level > L) continue;
    IL.islandBook(g).practice.sailing = [e.id];   // the first clear is taken
    place(g, LANDINGS[e.from]);
    const ms = sailingPaceMs(e.legs.length);
    const xp = gain(g, 'sailing', () => {
      const p = IL.beginSailingPassage(g, e.id, { practice: true });
      if (!p) throw new Error('no passage ' + e.id);
      wait(g, ms);
      let r;
      while (!p.finished) r = IL.navigateSailingPassage(g, p, p.legs[p.values.length].safe);
      if (r.outcome !== 'trained') throw new Error(r.outcome);
    });
    rows.push({ how: e.name, level: e.level, xp, ms });
  }
  return rows;
}

function music(g, L) {
  const rows = [], book = IL.islandBook(g);
  for (const key of MUSIC_PRACTICE_KEYS) {
    const chart = musicChartByKey(key);
    if (chart.level > L || chart.arrangement === 'encore') continue;
    const stage = STAGES.filter((s) => s.level <= L && (!chart.stage || chart.stage === s.id) && (!chart.tune?.stage || chart.tune.stage === s.id)).at(-1);
    if (!stage) continue;
    place(g, stage);
    book.practice.music = [key];
    const notes = musicChartNotes(chart), beat = musicBeatMs(chart), ms = notes.length * beat;
    let res;
    const xp = gain(g, 'music', () => { wait(g, ms); res = IL.performIslandMusic(g, key, notes, { mode: 'beat', timings: notes.map((_, i) => (i + 1) * beat) }); });
    if (res) rows.push({ how: chart.name, level: chart.level, xp, ms });
  }
  place(g, STAGES[0]);
  for (const s of PIANO_SCORES) {
    if (s.level > L) continue;
    book.practice.music = ['piano:' + s.id];
    const ms = musicPaceMs(scoreBeats(s), s.bpm);
    let res;
    const xp = gain(g, 'music', () => { wait(g, ms); res = IL.finishPianoLesson(g, s.id, s.notes.map((n) => n.midi)); });
    if (res) rows.push({ how: 'Piano: ' + s.name, level: s.level, xp, ms });
  }
  return rows;
}

function textiles(g, L) {
  const rows = [], book = IL.islandBook(g);
  place(g, LOOMS.filter((site) => site.level <= L).at(-1));
  const stock = (dyes) => { for (const [d, n] of dyes) g.inventory.add(d, n); g.inventory.add('coins', 1000); };
  for (const p of PATTERNS) {
    if (p.level > L) continue;
    stock([[p.dye, 10]]);
    const ms = textilePaceMs(1);
    const xp = gain(g, 'textile_arts', () => { wait(g, ms); if (!IL.makeIslandPattern(g, p.id, { technique: TEXTILE_SWATCHES[p.id].method })) throw new Error('pattern ' + p.id); });
    rows.push({ how: p.name + ' scarf', level: p.level, xp, ms, recipe: { id: 'print:' + p.id, dyes: [[p.dye, 1]] } });
  }
  for (const p of TEXTILE_PROJECTS) {
    if (p.level > L || p.free) continue;
    stock(p.dyes);
    book.practice.textile_arts = ['project:' + p.id];
    const ms = textilePaceMs(p.steps.length);
    const xp = gain(g, 'textile_arts', () => { wait(g, ms); if (!IL.finishTextileProject(g, p.id, p.steps.map((s) => s.method))) throw new Error('project ' + p.id); });
    rows.push({ how: p.name, level: p.level, xp, ms, recipe: { id: 'project:' + p.id, dyes: p.dyes } });
  }
  return rows;
}

function photography(g, L) {
  const rows = [];
  for (const walk of PHOTO_WALKS) {
    if (walk.level > L) continue;
    IL.islandBook(g).practice.photography = [walk.id];
    PW.cancelPhotoWalk(g);
    const ms = walk.stops.length * PHOTO_STOP_MS;
    if (!PW.startPhotoWalk(g, walk.id)) throw new Error('walk ' + walk.id);
    let xp = 0;
    // Each stop pays: taken back stop by stop, so the walk can't level up part-way.
    for (const stop of walk.stops) {
      place(g, stop);
      xp += gain(g, 'photography', () => { wait(g, PHOTO_STOP_MS); if (!PW.recordPhotoStop(g, { framed: true })) throw new Error('stop ' + stop.name); });
    }
    rows.push({ how: walk.name, level: walk.level, xp, ms });
  }
  return rows;
}

const MEASURE = { sailing, music, textile_arts: textiles, photography };
/** Every repeatable activity of `skill` the player's level allows, with its XP an hour. */
export function islandRuns(g, skill) {
  const L = g.skills.level(skill);
  return MEASURE[skill](g, L).map((r) => ({ ...r, perHour: r.xp * 3600000 / r.ms }));
}
/** The best of them (most XP an hour). */
export const islandHour = (g, skill) => islandRuns(g, skill).reduce((b, r) => (!b || r.perHour > b.perHour ? r : b), null);

/** The table: the gathering average at each level, and each island skill's best hour against it. */
export function survey(lvls, { seed = 20261112, all = false } = {}) {
  const rows = [];
  for (const L of lvls) {
    const g = islandPlayerAt(L, seed);
    const { best } = gatherHour(g);
    const avg = GATHER.reduce((a, s) => a + (best[s]?.perHour || 0), 0) / GATHER.length;
    for (const skill of ISLAND) {
      const runs = islandRuns(g, skill);
      const top = runs.reduce((b, r) => (!b || r.perHour > b.perHour ? r : b), null);
      rows.push({ level: L, skill, perHour: top.perHour, ratio: top.perHour / avg, how: top.how });
      if (all) for (const r of runs) if (r !== top) rows.push({ level: L, skill: '', perHour: r.perHour, ratio: r.perHour / avg, how: '  ' + r.how });
    }
    rows.push({ level: L, skill: 'gathering avg', perHour: avg, ratio: 1, how: GATHER.join(', ') });
  }
  return rows;
}

export const FIT_LEVELS = [1, 10, 30, 60, 99, 150, 200, 300, 500];
const sig2 = (x) => { const p = 10 ** (Math.floor(Math.log10(x)) - 1); return Math.round(x / p) * p; };

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = parseArgs();
  const before = args.before || args.fit;
  if (before) for (const k of Object.keys(ISLAND_XP_MULT)) ISLAND_XP_MULT[k] = [[1, 1]];
  const lvls = args.levels ? String(args.levels).split(',').map(Number) : args.fit ? FIT_LEVELS : [30, 99, 200, 500];
  const rows = survey(lvls, { seed: Number(args.seed) || 20261112, all: !!args.all });
  if (args.fit) {
    console.log('export const ISLAND_XP_MULT = {');
    for (const skill of ISLAND) console.log(`  ${skill}: [${rows.filter((r) => r.skill === skill).map((r) => `[${r.level}, ${+sig2(1 / r.ratio).toPrecision(2)}]`).join(', ')}],`);
    console.log('};');
  } else {
    console.log(`ISLAND_XP_MULT ${before ? '(off: as before)' : JSON.stringify(ISLAND_XP_MULT)}`);
    const k = (n) => (n >= 1e9 ? `${(n / 1e9).toFixed(2)}B` : n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}k` : n.toFixed(0));
    printTable(rows, [
      { key: 'level', label: 'lvl', w: 4 },
      { key: 'skill', label: 'skill', w: 14, left: true },
      { key: 'perHour', label: 'xp/hr', w: 8, fmt: k },
      { key: 'ratio', label: 'vs avg', w: 7, fmt: (v) => v.toFixed(3) },
      { key: 'how', label: 'best activity', w: 40, left: true },
    ]);
  }
}
