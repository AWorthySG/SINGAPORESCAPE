// Wau Kite-making's flying XP an hour against the gathering skills (wau.js).
// (Making kites is a making skill like Fletching: productionxp.mjs measures it
// and fits its multiple, PRODUCTION_XP_MULT.wau.)
//
//   node tools/balance/wauxp.mjs                 # levels 30, 99, 200, 500
//   node tools/balance/wauxp.mjs --levels 50,300
//   node tools/balance/wauxp.mjs --fit           # suggest WAU_FLY_MULT
//
// An hour of flying is an hour at the best kite field your level allows, with
// auto fly on (it launches again as a kite lands and catches two gusts of
// three), carrying plenty of the best kite your level can make: measured
// headlessly through the real field (a real Game, the weather and its wind
// slot by slot from the start of play, storms grounding the kites) for RUN
// ticks, so the flights' ticks and the waits for wind are all in. It is set
// against the gathering average (Mining, Woodcutting and Fishing at their best,
// as productionxp.mjs measures it), which the making skills are fitted to too.
import { parseArgs, printTable } from './common.mjs';
import { playerAt, gatherHour, GATHER } from './productionxp.mjs';
import { xpForLevel } from '../../src/data/xp.js';
import { WAU_KITES, WAU_FIELDS, KITE_FLIGHTS } from '../../src/data/wau.js';
import { WAU_FLY_MULT } from '../../src/game/wau.js';

const args = parseArgs();
const levels = String(args.levels || '30,99,200,500').split(',').map(Number);
export const RUN = 3000;   // ticks measured (30 minutes of play)
export const FIT_LEVELS = [1, 10, 30, 45, 60, 99, 150, 200, 300, 500];

/** The best kite a level can make, and the best field it can fly at (the windiest it may use). */
export const bestKite = (lvl) => WAU_KITES.filter((k) => k.level <= lvl).pop();
export const bestField = (lvl) => WAU_FIELDS.filter((f) => f.level <= lvl).pop();

/** An hour of auto fly at the player's level, measured: { xp, flights, kites, kite, field }. */
export function flyHour(g, ticks = RUN) {
  const lvl = g.skills.level('wau'), k = bestKite(lvl), f = bestField(lvl);
  const sock = g.wau.fields.find((o) => o.field === f.id);
  g.inventory.add(k.id, 100000);
  g.player.x = g.player.tx = sock.x; g.player.y = g.player.ty = sock.y + 1;
  g.npcs = [];
  if (!g.autoGather) g.toggleAutoGather(true);
  const timeMult = g.skills.timeMult;
  g.skills.timeMult = null;
  g.playMs = 0;
  const base = g.skills.xp.wau, f0 = g.wau.flights;
  let xp = 0;
  try {
    g.wau.fly(sock);
    for (let t = 0; t < ticks; t++) {
      g.update(600);
      xp += g.skills.xp.wau - base; g.skills.xp.wau = base;   // the level (and so the multiple) held
    }
  } finally { g.skills.timeMult = timeMult; }
  const scale = 6000 / ticks, flights = (g.wau.flights - f0) * scale;
  return { xp: xp * scale, flights, kites: flights / KITE_FLIGHTS, kite: k.id, field: f.id };
}

export function survey(lvls = levels, seed = 20261112) {
  const rows = [];
  for (const L of lvls) {
    const g = playerAt(L, seed);
    g.skills.xp.wau = xpForLevel(L);
    const { best } = gatherHour(g);
    const avg = GATHER.reduce((a, s) => a + (best[s]?.perHour || 0), 0) / GATHER.length;
    const hour = flyHour(g);
    rows.push({ level: L, kite: hour.kite, field: hour.field, xp: hour.xp, avg, ratio: hour.xp / avg, flights: hour.flights, kites: hour.kites });
  }
  return rows;
}

const sig2 = (x) => { const p = 10 ** (Math.floor(Math.log10(x)) - 1); return Math.round(x / p) * p; };
if (import.meta.url === `file://${process.argv[1]}`) {
  if (args.fit) {
    for (const r of WAU_FLY_MULT) r[1] = 1;
    const rows = survey(args.levels ? levels : FIT_LEVELS);
    console.log(`export const WAU_FLY_MULT = [${rows.map((r) => `[${r.level}, ${+sig2(1 / r.ratio).toPrecision(2)}]`).join(', ')}];`);
  } else {
    const k = (n) => (n >= 1e9 ? `${(n / 1e9).toFixed(2)}B` : n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}k` : n.toFixed(0));
    printTable(survey(), [
      { key: 'level', label: 'lvl', w: 4 },
      { key: 'kite', label: 'kite', w: 14, left: true },
      { key: 'field', label: 'field', w: 8, left: true },
      { key: 'xp', label: 'xp/hr', w: 8, fmt: k },
      { key: 'avg', label: 'gather', w: 8, fmt: k },
      { key: 'ratio', label: 'vs gather', w: 9, fmt: (v) => v.toFixed(2) },
      { key: 'flights', label: 'flights', w: 8, fmt: k },
      { key: 'kites', label: 'kites', w: 6, fmt: k },
    ]);
  }
}
