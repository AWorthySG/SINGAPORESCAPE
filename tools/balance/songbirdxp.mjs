// Songbird Keeping XP an hour against the gathering skills (songbirds.js).
//
//   node tools/balance/songbirdxp.mjs                 # levels 30, 99, 200, 500
//   node tools/balance/songbirdxp.mjs --levels 50,300
//   node tools/balance/songbirdxp.mjs --fit           # suggest SONGBIRD_XP_MULT
//
// An hour of Songbird Keeping is an hour at the bird corner with auto train on
// (it starts the next session as one ends and answers two pauses of three),
// keeping the best bird your level allows and plenty of its food: measured
// headlessly through the real corner (a real Game, a cage hook, the sessions
// and their food) for RUN ticks. Sunday contests come on top, as golden hours
// do. It is set against the gathering average (Mining, Woodcutting and Fishing
// at their best, as productionxp.mjs measures it), which the making skills are
// fitted to as well.
import { parseArgs, printTable } from './common.mjs';
import { playerAt, gatherHour, GATHER } from './productionxp.mjs';
import { xpForLevel } from '../../src/data/xp.js';
import { SONGBIRDS } from '../../src/data/songbirds.js';
import { SONGBIRD_XP_MULT } from '../../src/game/songbirds.js';

const args = parseArgs();
const levels = String(args.levels || '30,99,200,500').split(',').map(Number);
export const RUN = 3000;   // ticks measured (30 minutes of play)
export const FIT_LEVELS = [1, 10, 30, 45, 60, 99, 150, 200, 300, 500];

/** The best bird a Songbird Keeping level can keep. */
export const bestBird = (lvl) => SONGBIRDS.filter((b) => b.level <= lvl).pop();

/** An hour at the bird corner at the player's level, measured: { xp, sessions, bird }. */
export function cornerHour(g, ticks = RUN) {
  const B = g.songbirds, k = bestBird(g.skills.level('songbirds'));
  g.inventory.add('coins', k.price);
  B.birds = [];
  B.buy(k.id);
  g.inventory.add(k.feed, 100000);
  const hook = B.hooks[0];
  g.player.x = g.player.tx = hook.x; g.player.y = g.player.ty = hook.y + 1;
  g.npcs = [];
  if (!g.autoGather) g.toggleAutoGather(true);
  const timeMult = g.skills.timeMult;
  g.skills.timeMult = null;
  const base = g.skills.xp.songbirds, s0 = B.sessions;
  let xp = 0;
  try {
    B.train(hook);
    for (let t = 0; t < ticks; t++) {
      g.update(600);
      xp += g.skills.xp.songbirds - base; g.skills.xp.songbirds = base;   // the level (and so the multiple) held
    }
  } finally { g.skills.timeMult = timeMult; }
  const scale = 6000 / ticks;
  return { xp: xp * scale, sessions: (B.sessions - s0) * scale, bird: k.id };
}

export function survey(lvls = levels, seed = 20261112) {
  const rows = [];
  for (const L of lvls) {
    const g = playerAt(L, seed);
    g.skills.xp.songbirds = xpForLevel(L);
    const { best } = gatherHour(g);
    const avg = GATHER.reduce((a, s) => a + (best[s]?.perHour || 0), 0) / GATHER.length;
    const hour = cornerHour(g);
    rows.push({ level: L, bird: hour.bird, xp: hour.xp, avg, ratio: hour.xp / avg, sessions: hour.sessions });
  }
  return rows;
}

const sig2 = (x) => { const p = 10 ** (Math.floor(Math.log10(x)) - 1); return Math.round(x / p) * p; };
if (import.meta.url === `file://${process.argv[1]}`) {
  if (args.fit) {
    for (const r of SONGBIRD_XP_MULT) r[1] = 1;
    const rows = survey(args.levels ? levels : FIT_LEVELS);
    console.log(`export const SONGBIRD_XP_MULT = [${rows.map((r) => `[${r.level}, ${+sig2(1 / r.ratio).toPrecision(2)}]`).join(', ')}];`);
  } else {
    const k = (n) => (n >= 1e9 ? `${(n / 1e9).toFixed(2)}B` : n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}k` : n.toFixed(0));
    printTable(survey(), [
      { key: 'level', label: 'lvl', w: 4 },
      { key: 'bird', label: 'bird', w: 20, left: true },
      { key: 'xp', label: 'xp/hr', w: 8, fmt: k },
      { key: 'avg', label: 'gather', w: 8, fmt: k },
      { key: 'ratio', label: 'vs gather', w: 9, fmt: (v) => v.toFixed(2) },
      { key: 'sessions', label: 'sessions', w: 8, fmt: k },
    ]);
  }
}
