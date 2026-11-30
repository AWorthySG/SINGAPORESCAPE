// Orchid Breeding XP and coins an hour against the gathering skills (orchids.js).
//
//   node tools/balance/orchidxp.mjs                 # levels 30, 99, 200, 500
//   node tools/balance/orchidxp.mjs --levels 50,300
//   node tools/balance/orchidxp.mjs --fit           # suggest ORCHID_XP_MULT
//
// An hour of Orchid Breeding is an hour at the Botanic orchid house (its eight
// pots) with auto gather on, carrying plenty of seedlings of the best orchid
// your level can pot: measured headlessly through the real house (a real Game,
// the orchids growing on their own clock, the player walking from pot to pot,
// potting, cutting and waiting while they grow) for RUN ticks, so the jobs'
// ticks, the walking and the waiting are all in. Timer skills are measured as
// an honest hour of play like this: what grows while you are away elsewhere
// comes on top, as it does for Farming. It is set against the gathering
// average (Mining, Woodcutting and Fishing at their best, as productionxp.mjs
// measures it), which the making skills are fitted to as well.
//
// Coins an hour are what the hour's sprays fetch sold at a shop (half their
// value), beside Thieving's best and the fish of an hour's fishing, cooked and
// sold (hawkerxp.mjs).
import { parseArgs, printTable } from './common.mjs';
import { playerAt, gatherHour, GATHER } from './productionxp.mjs';
import { thievingCoins, fishCoins } from './hawkerxp.mjs';
import { xpForLevel } from '../../src/data/xp.js';
import { ORCHIDS } from '../../src/data/orchids.js';
import { ORCHID_XP_MULT } from '../../src/game/orchids.js';

const args = parseArgs();
const levels = String(args.levels || '30,99,200,500').split(',').map(Number);
export const RUN = 3000;   // ticks measured (30 minutes of play)
export const FIT_LEVELS = [1, 10, 30, 45, 60, 99, 150, 200, 300, 500, 700];

/** The best orchid an Orchid Breeding level can pot. */
export const bestOrchid = (lvl) => ORCHIDS.filter((o) => o.level <= lvl).pop();

/** An hour at the Botanic orchid house at the player's level, measured: { xp, coins, cuts, orchid }.
 *  (Golden hours and rested XP left out, as the gathering hour leaves them out.) */
export function houseHour(g, ticks = RUN) {
  const h = g.orchids, o = bestOrchid(g.skills.level('orchids'));
  g.inventory.add(o.seedling, 100000);
  const first = h.pots.botanic[0];
  g.player.x = g.player.tx = first.x; g.player.y = g.player.ty = first.y + 1;
  g.npcs = [];
  if (!g.autoGather) g.toggleAutoGather(true);
  const timeMult = g.skills.timeMult;
  g.skills.timeMult = null;
  const base = g.skills.xp.orchids, s0 = g.inventory.count(o.spray), c0 = h.cut;
  let xp = 0;
  try {
    h.tend(first);
    for (let t = 0; t < ticks; t++) {
      g.update(600);
      // Hold the level (and so the multiple) where it is: an hour at these rates would level up part-way.
      xp += g.skills.xp.orchids - base; g.skills.xp.orchids = base;
    }
  } finally { g.skills.timeMult = timeMult; }
  const scale = 6000 / ticks;
  return { xp: xp * scale, coins: (g.inventory.count(o.spray) - s0) * o.value * 0.5 * scale, cuts: (h.cut - c0) * scale, orchid: o.id };
}

export function survey(lvls = levels, seed = 20261112) {
  const rows = [];
  for (const L of lvls) {
    const g = playerAt(L, seed);
    for (const s of ['orchids', 'thieving']) g.skills.xp[s] = xpForLevel(L);
    const { perItem, best } = gatherHour(g);
    const avg = GATHER.reduce((a, s) => a + (best[s]?.perHour || 0), 0) / GATHER.length;
    const hour = houseHour(g);
    rows.push({ level: L, orchid: hour.orchid, xp: hour.xp, avg, ratio: hour.xp / avg, cuts: hour.cuts, coins: hour.coins, thieving: thievingCoins(g), fish: fishCoins(perItem) });
  }
  return rows;
}

const sig2 = (x) => { const p = 10 ** (Math.floor(Math.log10(x)) - 1); return Math.round(x / p) * p; };
if (import.meta.url === `file://${process.argv[1]}`) {
  if (args.fit) {
    for (const r of ORCHID_XP_MULT) r[1] = 1;
    const rows = survey(args.levels ? levels : FIT_LEVELS);
    console.log(`export const ORCHID_XP_MULT = [${rows.map((r) => `[${r.level}, ${+sig2(1 / r.ratio).toPrecision(2)}]`).join(', ')}];`);
  } else {
    const k = (n) => (n >= 1e9 ? `${(n / 1e9).toFixed(2)}B` : n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}k` : n.toFixed(0));
    printTable(survey(), [
      { key: 'level', label: 'lvl', w: 4 },
      { key: 'orchid', label: 'orchid', w: 18, left: true },
      { key: 'xp', label: 'xp/hr', w: 8, fmt: k },
      { key: 'avg', label: 'gather', w: 8, fmt: k },
      { key: 'ratio', label: 'vs gather', w: 9, fmt: (v) => v.toFixed(2) },
      { key: 'cuts', label: 'cuts', w: 6, fmt: k },
      { key: 'coins', label: 'coins/hr', w: 9, fmt: k },
      { key: 'thieving', label: 'thieving', w: 9, fmt: k },
      { key: 'fish', label: 'fish sold', w: 9, fmt: k },
    ]);
  }
}
