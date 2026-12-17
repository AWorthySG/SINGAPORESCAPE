// Live PvP balance lab: every Arena class against every other on the
// battleground, played out by the real live simulation (liveCombat.js) with
// two practice bots (livePractice.js) at the same difficulty. Nothing from
// the RPG world is loaded, so a seeded 5-minute 1v1 takes tens of ms.
//
//   node tools/balance/pvpLab.mjs                      # 56x56, both seat orders, 2 seeds, 2v2 sample (a few minutes)
//   node tools/balance/pvpLab.mjs --quick              # 1 seed, a quarter of the pairs, small 2v2 sample
//   node tools/balance/pvpLab.mjs --seeds 3 --teams 400 --json out.json
//   node tools/balance/pvpLab.mjs --classes rogue,sniper,knight --seeds 4
//
// Flags: --seeds N (seeds per ordered pair), --sample F (fraction of ordered
// pairs, picked by seed), --focus a,b (only those classes' duels against the
// field), --teams N (2v2 games), --difficulty easy|normal|hard,
// --jobs N (worker threads), --top N (lopsided matchups listed), --json [file],
// --power file.json (try a LIVE_POWER table without editing liveCombat.js),
// --tune N [--gain G] (N rounds of nudging each class's power toward a 50% win rate;
// prints the table to paste into LIVE_POWER, and writes it to --out file).
//
// Columns: win% counts a draw as half a win; KO% is the share of that class's
// games that ended by knockout (the rest ran out the clock); len is the average
// match length in seconds; 2v2% is the class's team win rate in the 2v2 sample.
// tests/arena-pvp-balance.test.mjs runs runMatch/summarise on a tiny sample.
import { LIVE_POWER, createLiveMatch, advanceLiveMatch } from '../../src/arena/liveCombat.js';
import { VALID_CLASSES } from '../../src/arena/rules.js';
import { createBotPad, practiceInput, seededRandom } from '../../src/arena/livePractice.js';

export const ARENA_CLASSES = [...VALID_CLASSES];
const T0 = 1800000000000;

/** One seeded bot-vs-bot match. Returns who won, why and when. */
export function runMatch(classes, { seed = 1, mode = '1v1', difficulty = 'hard', map = 'battleground', duration } = {}) {
  const s = createLiveMatch(classes, T0 + seed * 1000, { mode, map, ...(duration ? { duration } : {}) });
  const pads = classes.map((_, i) => createBotPad(i, (seed * 7919 + i * 104729) >>> 0));
  let now = s.now;
  while (s.winner === null) {
    now += 50;
    advanceLiveMatch(s, classes.map((_, i) => practiceInput(s, i, now, { difficulty, pad: pads[i] })), now);
  }
  const ringStart = s.rules.ring ? s.rules.ring.start : Infinity;
  return {
    classes, seed, mode, winner: s.winner, reason: s.reason, length: s.now - s.start,
    ring: s.reason === 'knockout' && s.now >= ringStart,
    hp: s.fighters.map(f => f.hp),
  };
}

/** Every ordered pair (a, b) and seed, optionally thinned to a fraction. */
export function duelJobs(classes = ARENA_CLASSES, { seeds = 2, sample = 1, seed = 1 } = {}) {
  const pick = seededRandom(seed * 977);
  const jobs = [];
  for (const a of classes) for (const b of classes) {
    for (let k = 0; k < seeds; k++) if (sample >= 1 || pick() < sample) jobs.push({ classes: [a, b], seed: seed + k });
  }
  return jobs;
}

/** Random 2v2 teams drawn from the classes (no class twice in a match). */
export function teamJobs(classes = ARENA_CLASSES, { games = 0, seed = 1 } = {}) {
  const pick = seededRandom(seed * 131 + 7);
  const jobs = [];
  for (let g = 0; g < games; g++) {
    const left = [...classes], four = [];
    for (let i = 0; i < 4; i++) four.push(left.splice(Math.floor(pick() * left.length), 1)[0]);
    jobs.push({ classes: four, seed: seed + g, mode: '2v2' });
  }
  return jobs;
}

const median = xs => {
  const s = [...xs].sort((a, b) => a - b), n = s.length;
  return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : 0;
};

/** Per-class and per-matchup figures from a list of runMatch results. */
export function summarise(results) {
  const duels = results.filter(r => r.mode === '1v1'), teams = results.filter(r => r.mode === '2v2');
  const per = new Map(), pairs = new Map();
  const row = cls => per.get(cls) || per.set(cls, { cls, games: 0, wins: 0, ko: 0, time: 0, length: 0, teamGames: 0, teamWins: 0 }).get(cls);
  for (const r of duels) {
    const [a, b] = r.classes;
    const score = r.winner === -1 ? 0.5 : r.winner === 0 ? 1 : 0;
    // Mirror matches tell us nothing about the class against the field.
    if (a !== b) {
      for (const [cls, won] of [[a, score], [b, 1 - score]]) {
        const p = row(cls);
        p.games++;
        p.wins += won;
        p.length += r.length;
        if (r.reason === 'knockout') p.ko++; else p.time++;
      }
      const [x, y] = a < b ? [a, b] : [b, a];
      const key = x + ' v ' + y;
      const m = pairs.get(key) || pairs.set(key, { a: x, b: y, games: 0, aWins: 0 }).get(key);
      m.games++;
      m.aWins += a === x ? score : 1 - score;
    }
  }
  for (const r of teams) {
    r.classes.forEach((cls, seat) => {
      const p = row(cls);
      p.teamGames++;
      p.teamWins += r.winner === -1 ? 0.5 : r.winner === seat % 2 ? 1 : 0;
    });
  }
  const classes = [...per.values()].map(p => ({
    cls: p.cls, games: p.games, win: p.games ? p.wins / p.games : null,
    ko: p.games ? p.ko / p.games : null, length: p.games ? p.length / p.games / 1000 : null,
    teamGames: p.teamGames, teamWin: p.teamGames ? p.teamWins / p.teamGames : null,
  })).sort((x, y) => (y.win ?? 0) - (x.win ?? 0));
  const matchups = [...pairs.values()].map(m => ({ ...m, rate: m.aWins / m.games }))
    .map(m => m.rate < 0.5 ? { a: m.b, b: m.a, games: m.games, rate: 1 - m.rate } : m)
    .sort((x, y) => y.rate - x.rate || y.games - x.games);
  const lengths = duels.map(r => r.length / 1000);
  const overall = {
    duels: duels.length, teams: teams.length,
    knockout: duels.length ? duels.filter(r => r.reason === 'knockout').length / duels.length : 0,
    ringKnockout: duels.length ? duels.filter(r => r.ring).length / duels.length : 0,
    draws: duels.length ? duels.filter(r => r.winner === -1).length / duels.length : 0,
    medianLength: median(lengths), meanLength: lengths.reduce((a, b) => a + b, 0) / (lengths.length || 1),
    teamKnockout: teams.length ? teams.filter(r => r.reason === 'knockout').length / teams.length : 0,
    teamMedianLength: median(teams.map(r => r.length / 1000)),
    seatOneWins: duels.length ? duels.filter(r => r.winner === 0).length / duels.length : 0,
    lopsided: matchups.filter(m => m.rate >= 0.9 && m.games >= 2).length,
    pairs: matchups.length,
  };
  return { overall, classes, matchups };
}

function report({ overall, classes, matchups }, { top = 15, difficulty, seeds }) {
  const pct = x => x === null || x === undefined ? '   -' : (100 * x).toFixed(0).padStart(3) + '%';
  console.log(`Live PvP balance lab: battleground, '${difficulty}' bots, ${seeds} seed(s) per ordered pair.`);
  console.log(`1v1: ${overall.duels} games, knockout ${pct(overall.knockout)} (in the ring phase ${pct(overall.ringKnockout)}),`
    + ` draws ${pct(overall.draws)}, median ${overall.medianLength.toFixed(0)} s, mean ${overall.meanLength.toFixed(0)} s,`
    + ` seat 1 wins ${pct(overall.seatOneWins)}.`);
  if (overall.teams) console.log(`2v2: ${overall.teams} games, knockout ${pct(overall.teamKnockout)}, median ${overall.teamMedianLength.toFixed(0)} s.`);
  console.log('');
  console.log('class'.padEnd(20) + ' games  win%   KO%   len  2v2%');
  for (const c of classes) {
    console.log(c.cls.padEnd(20) + String(c.games).padStart(6) + '  ' + pct(c.win) + '  ' + pct(c.ko)
      + (c.length === null ? '    -' : c.length.toFixed(0).padStart(5)) + '  ' + pct(c.teamWin));
  }
  const out = classes.filter(c => c.win < 0.4 || c.win > 0.6);
  console.log(`\nOutside 40-60%: ${out.length ? out.map(c => c.cls + ' ' + pct(c.win).trim()).join(', ') : 'none'}.`);
  console.log(`\nMost lopsided matchups (${overall.lopsided} of ${overall.pairs} pairs at 90% or more):`);
  for (const m of matchups.slice(0, top)) console.log('  ' + (m.a + ' beats ' + m.b).padEnd(44) + pct(m.rate) + '  of ' + m.games);
}

// Run a job list on worker threads, a chunk at a time, and gather results.
async function runParallel(jobs, workers, difficulty, power) {
  if (workers <= 1) {
    setPower(power);
    return jobs.map(j => runMatch(j.classes, { ...j, difficulty }));
  }
  const { Worker } = await import('node:worker_threads');
  const results = [];
  let next = 0;
  const chunk = 24;
  await Promise.all(Array.from({ length: workers }, () => new Promise((done, fail) => {
    const w = new Worker(new URL(import.meta.url), { workerData: { lab: true } });
    const feed = () => {
      if (next >= jobs.length) { w.terminate(); return done(); }
      const part = jobs.slice(next, next += chunk);
      w.postMessage({ jobs: part, difficulty, power });
    };
    w.on('message', batch => { results.push(...batch); process.stderr.write(`\r${results.length}/${jobs.length}`); feed(); });
    w.on('error', fail);
    feed();
  })));
  process.stderr.write('\n');
  return results;
}

// Replace the live power table (lab runs only; the game never calls this).
function setPower(power) {
  if (!power) return;
  for (const key of Object.keys(LIVE_POWER)) delete LIVE_POWER[key];
  Object.assign(LIVE_POWER, power);
}

const { isMainThread, parentPort, workerData } = await import('node:worker_threads');
if (!isMainThread && workerData?.lab) {
  parentPort.on('message', ({ jobs, difficulty, power }) => {
    setPower(power);
    parentPort.postMessage(jobs.map(j => runMatch(j.classes, { ...j, difficulty })));
  });
} else if (isMainThread && process.argv[1] && new URL(import.meta.url).pathname === (await import('node:path')).resolve(process.argv[1])) {
  const { availableParallelism } = await import('node:os');
  const { writeFileSync } = await import('node:fs');
  const args = {};
  const argv = process.argv.slice(2);
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith('--')) continue;
    const v = argv[i + 1];
    if (v === undefined || v.startsWith('--')) args[argv[i].slice(2)] = true; else { args[argv[i].slice(2)] = v; i++; }
  }
  const quick = !!args.quick;
  const classes = args.classes ? String(args.classes).split(',') : ARENA_CLASSES;
  for (const cls of classes) if (!VALID_CLASSES.has(cls)) throw new RangeError('Unknown Arena class ' + cls);
  const seeds = Number(args.seeds) || (quick ? 1 : 2);
  const sample = Number(args.sample) || (quick ? 0.25 : 1);
  const teams = args.teams !== undefined ? Number(args.teams) : quick ? 100 : 400;
  const seed = Number(args.seed) || 1;
  const difficulty = args.difficulty || 'hard';
  const jobs = Number(args.jobs) || Math.max(1, Math.min(8, availableParallelism() - 1));
  // --focus a,b: only the duels those classes play against the field.
  const focus = args.focus ? new Set(String(args.focus).split(',')) : null;
  const list = [...duelJobs(classes, { seeds, sample, seed }).filter(j => !focus || j.classes.some(c => focus.has(c))), ...(classes.length >= 4 ? teamJobs(classes, { games: teams, seed }) : [])];
  const { readFileSync } = await import('node:fs');
  let power = { ...LIVE_POWER, ...(args.power ? JSON.parse(readFileSync(args.power, 'utf8')) : {}) };
  const t = Date.now();
  // Tuning: nudge each class's power by its distance from 50%, a little
  // less each round so the table settles instead of see-sawing.
  for (let round = 1; round <= (Number(args.tune) || 0); round++) {
    const duels = await runParallel(duelJobs(classes, { seeds, sample, seed: seed + round * 100 }), jobs, difficulty, power);
    const { classes: rows, overall } = summarise(duels);
    const gain = (Number(args.gain) || 1.1) / Math.sqrt(round);
    for (const r of rows) {
      const p = (power[r.cls] ?? 1) * Math.max(0.85, Math.min(1.18, 1 + gain * (0.5 - r.win)));
      power[r.cls] = Math.round(Math.max(0.5, Math.min(2, p)) * 100) / 100;
    }
    const spread = rows.map(r => r.win);
    console.error(`round ${round}: win ${(100 * Math.min(...spread)).toFixed(0)}-${(100 * Math.max(...spread)).toFixed(0)}%,`
      + ` knockout ${(100 * overall.knockout).toFixed(0)}%, median ${overall.medianLength.toFixed(0)} s`);
    power = Object.fromEntries(Object.entries(power).filter(([, v]) => v !== 1).sort(([a], [b]) => a.localeCompare(b)));
    if (args.out) writeFileSync(args.out, JSON.stringify(power, null, 1));
  }
  if (args.tune) console.log('LIVE_POWER = ' + JSON.stringify(power) + '\n');
  const results = await runParallel(list, jobs, difficulty, power);
  const summary = summarise(results);
  report(summary, { top: Number(args.top) || 15, difficulty, seeds });
  console.log(`\n${list.length} matches in ${((Date.now() - t) / 1000).toFixed(1)} s on ${jobs} thread(s).`);
  if (args.json) {
    const text = JSON.stringify({ difficulty, seeds, sample, ...summary }, null, 1);
    if (args.json === true) console.log(text); else writeFileSync(args.json, text);
  }
}
