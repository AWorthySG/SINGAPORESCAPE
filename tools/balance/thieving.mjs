// Thieving measured the way a player trains it, against the gathering average.
//
//   node tools/balance/thieving.mjs                     # levels 1, 10, 30, 60, 99, 200, 500
//   node tools/balance/thieving.mjs --levels 50,300 --ticks 3000
//   node tools/balance/thieving.mjs --fit               # suggest THIEVING_XP_MULT (thieving.js)
//
// Each source (a pocket, a stall, a mark, a chest) is worked headlessly through
// the real game for `--ticks` ticks, as a player leaves it: standing beside it,
// auto gather on, one tap to start, then hands off. Failures, stuns, the try
// after a stun, a wandering mark walking off and the player's own HP (a stall
// that catches you hurts) are all in; the bag never fills (it always has room).
// The level is held where it is. XP and coins an hour are the best source's;
// the gathering average is the same figure the island and making parity tests
// use (Mining, Woodcutting and Fishing at their best, productionxp.mjs).
import { freshGame, parseArgs, printTable } from './common.mjs';
import { xpForLevel } from '../../src/data/xp.js';
import { OBJECTS } from '../../src/data/objects.js';
import { NPCS } from '../../src/data/npcs.js';
import { ITEMS } from '../../src/data/items.js';
import { chebyshev } from '../../src/core/utils.js';
import { playerAt, gatherHour, GATHER } from './productionxp.mjs';

const args = parseArgs();
export const LEVELS = [1, 10, 30, 60, 99, 200, 500];
const levels = args.levels ? String(args.levels).split(',').map(Number) : LEVELS;
const TICKS = Number(args.ticks) || 2000;

const ADJ = [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
function standBy(g, t) {
  for (const [dx, dy] of ADJ) {
    const x = t.x + dx, y = t.y + dy;
    if (!g.world.isBlocked(x, y) && !g.world.objectAt(x, y)) { g.player.x = g.player.tx = x; g.player.y = g.player.ty = y; return true; }
  }
  return false;
}

/** Every Thieving source open at `lvl`: { id, kind: 'pocket' | 'stall', level }. */
export function thievingSources(lvl) {
  const out = [{ id: 'villager', kind: 'pocket', level: 1 }, { id: 'shopkeeper', kind: 'pocket', level: 1 }];
  for (const [id, d] of Object.entries(NPCS)) if (d.thieving && d.thieving.level <= lvl) out.push({ id, kind: 'pocket', level: d.thieving.level });
  for (const [id, d] of Object.entries(OBJECTS)) if (d.type === 'stall' && d.skill === 'thieving' && (d.level || 1) <= lvl) out.push({ id, kind: 'stall', level: d.level || 1 });
  return out;
}

/** One source worked for `ticks` ticks at Thieving `lvl`, as a player leaves it:
 *  { xp, coins, value (coins plus loot at its value), sold (loot as a shop buys it), deaths } an hour. */
export function workSource(src, lvl, { ticks = TICKS, seed = 20261112, classId = 'rogue', sold } = {}) {
  const g = freshGame(classId, seed);
  g.skills.timeMult = null;   // golden hours and rested XP left out, as the gathering hour leaves them out
  g.skills.xp.thieving = xpForLevel(lvl);
  const xp0 = g.skills.xp.thieving;
  let target;
  if (src.kind === 'pocket') {
    target = g.npcs.filter((n) => n.npcId === src.id).sort((a, b) => chebyshev(a.x, a.y, g.player.x, g.player.y) - chebyshev(b.x, b.y, g.player.x, g.player.y))[0];
    if (!target) return null;
    g.npcs = g.npcs.filter((n) => n === target || !n.def.attackable);   // no fights to interrupt it
  } else {
    target = g.world.objects.find((o) => o.objId === src.id);
    if (!target) return null;
    g.npcs = g.npcs.filter((n) => !n.def.attackable);
  }
  if (!standBy(g, target)) return null;
  g.toggleAutoGather(true);
  const start = () => (src.kind === 'pocket' ? g.startPickpocket(target) : g.defaultObjectAction(target));
  start();
  let gained = 0, deaths = 0;
  const died = g.playerDeath.bind(g);
  g.playerDeath = () => { deaths++; return died(); };
  // Loot at its value (`value`) and as a shop buys it (`sold`: coins plus loot at `sold` of its value).
  const loot = () => g.inventory.slots.reduce((t, s) => t + (s && s.id !== 'coins' ? (ITEMS[s.id]?.value || 0) * s.qty : 0), 0);
  const coins = () => g.inventory.count('coins') + g.bank.count('coins');
  const l0 = loot(), c0 = coins();
  for (let t = 0; t < ticks; t++) {
    g.update(600);
    gained += g.skills.xp.thieving - xp0; g.skills.xp.thieving = xp0;   // hold the level
  }
  const k = 6000 / ticks;
  const c = coins() - c0, l = loot() - l0;
  return { xp: gained * k, coins: c * k, value: (c + l) * k, sold: (c + l * (sold ?? 0.4)) * k, deaths };
}

/** The best source at a level (by XP an hour), with the coins it brings.
 *  `opts.top`: work only the that many highest-level sources (the best is
 *  always among the newest few; the tests save time with it). */
export function bestThieving(lvl, opts = {}) {
  let best = null;
  const all = [];
  let list = thievingSources(lvl);
  if (opts.top) list = list.sort((a, b) => b.level - a.level).slice(0, opts.top);
  for (const s of list) {
    const r = workSource(s, lvl, opts);
    if (!r) continue;
    all.push({ ...s, ...r });
    if (!best || r.xp > best.xp) best = { ...s, ...r };
  }
  return { best, all, coinsBest: all.reduce((m, r) => Math.max(m, r.coins), 0) };
}

/** The gathering average an hour at `lvl` (as the parity tests take it). */
export function gatherAverage(lvl, seed = 20261112) {
  const g = playerAt(lvl, seed);
  const { best } = gatherHour(g);
  return GATHER.reduce((a, s) => a + (best[s]?.perHour || 0), 0) / GATHER.length;
}

if (import.meta.url === `file://${process.argv[1]}` && args.fit) {
  // One pass is enough: the multiple is the same for every source at a level,
  // so it never changes which source is best there.
  const { THIEVING_XP_MULT, thievingXpMult } = await import('../../src/game/thieving.js');
  const out = [];
  for (const L of args.levels ? levels : THIEVING_XP_MULT.map(([l]) => l)) {
    const { best } = bestThieving(L), avg = gatherAverage(L);
    out.push(`[${L}, ${+(thievingXpMult(L) * avg / best.xp).toPrecision(3)}]`);
    console.error(`level ${L}: ${best.id} ${(best.xp / avg).toFixed(3)}x`);
  }
  console.log(`export const THIEVING_XP_MULT = [${out.join(', ')}];`);
} else if (import.meta.url === `file://${process.argv[1]}`) {
  const k = (n) => (n >= 1e9 ? `${(n / 1e9).toFixed(2)}B` : n >= 1e6 ? `${(n / 1e6).toFixed(2)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}k` : n.toFixed(0));
  const rows = [];
  for (const L of levels) {
    const { best, all, coinsBest } = bestThieving(L);
    const avg = gatherAverage(L);
    rows.push({ level: L, src: best.id, xp: best.xp, avg, ratio: best.xp / avg, coins: best.coins, coinsBest, deaths: best.deaths });
    if (args.all) for (const r of all) console.log(`  ${L} ${r.id.padEnd(20)} xp ${k(r.xp)} coins ${k(r.coins)} deaths ${r.deaths}`);
  }
  printTable(rows, [
    { key: 'level', label: 'lvl', w: 4 }, { key: 'src', label: 'best source', w: 20, left: true },
    { key: 'xp', label: 'xp/hr', w: 9, fmt: k }, { key: 'avg', label: 'gather avg', w: 10, fmt: k },
    { key: 'ratio', label: 'ratio', w: 6, fmt: (v) => v.toFixed(3) }, { key: 'coins', label: 'its coins', w: 9, fmt: k },
    { key: 'coinsBest', label: 'best coins', w: 10, fmt: k }, { key: 'deaths', label: 'deaths', w: 6 },
  ]);
}
