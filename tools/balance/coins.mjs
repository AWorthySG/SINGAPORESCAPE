// Where coins come from, an hour, at a few levels: Thieving against every other
// way of earning them, and what the coin sinks cost beside that (economy.js).
//
//   node tools/balance/coins.mjs                  # levels 30, 99, 200, 500
//   node tools/balance/coins.mjs --levels 60,300
//   node tools/balance/coins.mjs --fit            # suggest THIEF_COINS_PER_XP (thieving.js)
//
// Columns (coins an hour; items are counted at what a shop pays for them,
// SELL_SHARE of their value, the general store's rate):
//   thieving  - Thieving's best coins an hour, worked as a player leaves it on
//               auto (thieving.mjs workSource): coins plus loot sold
//   training  - the same for the source that trains Thieving best (its XP)
//   gather    - the best haul of an hour's Mining, Woodcutting, Fishing or
//               Hunter, all sold (productionxp.mjs gatherHour, the skill guide's
//               own figures)
//   hawker    - an hour at your own hawker stall (hawkerxp.mjs stallHour)
//   combat    - an hour of auto battle against monsters of your level, kitted
//               out (classlab.mjs), every drop sold, coin piles included
//   lead      - thieving over the best of the others
import { parseArgs, printTable } from './common.mjs';
import { playerAt, gatherHour } from './productionxp.mjs';
import { stallHour } from './hawkerxp.mjs';
import { bestThieving } from './thieving.mjs';
import { setupClass, pickTargets, killDps } from './classlab.mjs';
import { xpForLevel } from '../../src/data/xp.js';
import { ITEMS } from '../../src/data/items.js';
import { NPC } from '../../src/game/npc.js';

const args = parseArgs();
export const COIN_LEVELS = [30, 99, 200, 500];
const levels = args.levels ? String(args.levels).split(',').map(Number) : COIN_LEVELS;
export const SELL_SHARE = 0.4;
const worth = (id, n) => (id === 'coins' ? n : (ITEMS[id]?.value || 0) * SELL_SHARE * n);

/** Thieving at `lvl`: its best coins an hour (loot sold) and the source that
 *  trains it best, with that source's XP an hour: { coins, id, xpBest, xpId }. */
export function thievingCoins(lvl, opts = {}) {
  const { best, all } = bestThieving(lvl, { ...opts, sold: SELL_SHARE });
  const top = all.reduce((b, r) => (r.sold > b.sold ? r : b), all[0]);
  return { coins: top.sold, id: top.id, xpBest: best.xp, xpId: best.id, xpCoins: best.sold };
}

/** The best single haul of an hour's gathering, sold: { coins, id }. */
export function gatherCoins(lvl, seed) {
  const g = playerAt(lvl, seed);
  const { perItem } = gatherHour(g);
  let best = { coins: 0, id: null };
  for (const [id, n] of perItem) if (worth(id, n) > best.coins) best = { coins: worth(id, n), id };
  return best;
}

/** An hour at your hawker stall: coins taken. */
export function hawkerCoins(lvl, seed) {
  const g = playerAt(lvl, seed);
  g.skills.xp.hawkering = xpForLevel(lvl);
  return stallHour(g, 1500).coins;
}

/** An hour of auto battle at fighting level `lvl`: kills a minute (classlab's
 *  kill speed against a level-matched monster) times a kill's loot sold, the
 *  loot sampled from the real drop roll. */
export function combatCoins(lvl, { cls = 'swordsman', samples = 300, seed = 20261112 } = {}) {
  const id = pickTargets(lvl)[0];
  const { killsPerMin } = killDps(cls, lvl, id, 400, { seed });
  const g = setupClass(cls, lvl, seed);
  let total = 0;
  g.collection.onDrops = (npc, loot) => { for (const [lid, q] of loot) total += worth(lid, q); };
  const npc = new NPC(id, g.player.x + 1, g.player.y, 0, { aggressive: false });
  for (let i = 0; i < samples; i++) { g.rollDrops(npc); g.groundItems = []; }
  return killsPerMin * 60 * total / samples;
}

export function survey(lvls = levels, seed = 20261112) {
  return lvls.map((L) => {
    const th = thievingCoins(L, { seed }), ga = gatherCoins(L, seed);
    const hawker = hawkerCoins(L, seed), combat = combatCoins(L, { seed });
    const others = Math.max(ga.coins, hawker, combat);
    return { level: L, thieving: th.coins, thiefSrc: th.id, xpCoins: th.xpCoins, xpBest: th.xpBest, xpId: th.xpId, gather: ga.coins, gatherSrc: ga.id, hawker, combat, lead: th.coins / others, xpLead: th.xpCoins / others, others };
  });
}

const k = (n) => (n >= 1e9 ? `${(n / 1e9).toFixed(2)}B` : n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}k` : n.toFixed(0));
if (import.meta.url === `file://${process.argv[1]}` && args.fit) {
  // The source that trains Thieving best pays LEAD times the best other way of
  // earning coins, at each of the table's levels (the levels between ease on a
  // log scale): its Light fingers coins are its XP an hour times the table.
  const { THIEF_COINS_PER_XP } = await import('../../src/game/thieving.js');
  const LEAD = Number(args.lead) || 1.35;
  const rows = survey(args.levels ? levels : THIEF_COINS_PER_XP.map(([L]) => L));
  for (const r of rows) console.error(`level ${r.level}: ${r.xpId} ${(r.xpLead).toFixed(2)}x before`);
  console.log(`export const THIEF_COINS_PER_XP = [${rows.map((r) => `[${r.level}, ${+(LEAD * r.others / r.xpBest).toPrecision(3)}]`).join(', ')}];`);
} else if (import.meta.url === `file://${process.argv[1]}`) {
  printTable(survey(), [
    { key: 'level', label: 'lvl', w: 4 },
    { key: 'thieving', label: 'thieving', w: 9, fmt: k }, { key: 'thiefSrc', label: '(source)', w: 18, left: true },
    { key: 'xpCoins', label: 'training', w: 9, fmt: k }, { key: 'xpId', label: '(best xp)', w: 18, left: true },
    { key: 'gather', label: 'gather', w: 9, fmt: k }, { key: 'gatherSrc', label: '(haul)', w: 18, left: true },
    { key: 'hawker', label: 'hawker', w: 8, fmt: k }, { key: 'combat', label: 'combat', w: 8, fmt: k },
    { key: 'lead', label: 'lead', w: 5, fmt: (v) => v.toFixed(2) },
  ]);
}
