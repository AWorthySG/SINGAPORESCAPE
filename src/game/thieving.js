// Thieving's two multiples: the XP a theft pays and the coins it brings.
//
// XP. Thieving fell far behind the other life skills: the gathering skills'
// whole trees, seams and schools (jackpot.js) carry them to hundreds of times
// what a pocket or a stall paid, so an hour of Thieving at its best was 2-5% of
// an hour of Mining, Woodcutting or Fishing ("thievery levels up way too
// slowly"). Like the island skills (islandxp.js ISLAND_XP_MULT), every theft's
// listed XP is multiplied by THIEVING_XP_MULT at your level, fitted so the best
// source at your level, worked as a player leaves it on auto (failures, stuns
// and the try after a stun, a wandering mark, the player's own HP), pays about
// the gathering average an hour (tools/balance/thieving.mjs --fit measures it
// through the real game; tests/thieving-parity.test.mjs holds it there). It is
// tick-paced like everything else: a pocket once a tick at most, a stall once
// it restocks, so tapping faster earns nothing more.
//
// Coins. Thieving is the island's coin skill ("Light fingers"): besides what
// its loot table holds, every theft turns up coins in proportion to the XP it
// pays, THIEF_COINS_PER_XP coins for each point of XP (before golden hours and
// rested XP), so the source that trains Thieving best also pays best. The table
// is fitted so an hour of Thieving at its best brings in more coins than the
// best of every other way of earning them, an hour's gathering sold at the
// shop included (tools/balance/coins.mjs --fit). Coins buy nothing that is XP
// (economy.js), so this is a reason to train Thieving beyond its XP, not a
// second road to levels.
//
// Kept out of game.js: Game.pickpocket and Game.stealFromStall pay a theft
// with payTheft, and the skill guide's XP an hour (xprate.js) reads the tables.

import { resourceTier } from '../data/resourcelevels.js';
import { LIFE_TRAINING_MULT } from '../config.js';

// [resource tier, multiple] pairs, eased between on a log scale (as islandXpMult).
export const THIEVING_XP_MULT = [[1, 22.5], [10, 28.6], [20, 31.8], [30, 20.8], [45, 35.7], [60, 34.8], [80, 36], [99, 34], [130, 51.3], [150, 51.6], [200, 52.4], [250, 50.9], [300, 53.3], [500, 53.5]];
export const THIEF_COINS_PER_XP = [[1, 0.0444], [10, 0.0296], [30, 0.0166], [60, 0.0167], [99, 0.0733], [200, 0.0386], [500, 0.0188]];

/** A table's multiple at `lvl`: flat below its first level and past its last,
 *  log-eased in between. */
export function easeTable(t, lvl) {
  if (!(lvl > t[0][0])) return t[0][1];
  for (let i = 1; i < t.length; i++) {
    const [l1, m1] = t[i];
    if (lvl > l1) continue;
    const [l0, m0] = t[i - 1], f = Math.log(lvl / l0) / Math.log(l1 / l0);
    return m0 > 0 && m1 > 0 ? m0 * (m1 / m0) ** f : m0 + (m1 - m0) * f;
  }
  return t[t.length - 1][1];
}

/** How many times its listed XP a theft pays at Thieving `lvl`. */
export const thievingXpMult = (lvl) => easeTable(THIEVING_XP_MULT, resourceTier(lvl));
/** Keep the same purse per theft when the life training XP rate rises. */
export const thiefCoinsPerXp = (lvl) => easeTable(THIEF_COINS_PER_XP, resourceTier(lvl)) / LIFE_TRAINING_MULT;

/** Pay a theft: its listed XP times Thieving's multiple, and Light fingers'
 *  coins for it. Returns the coins (0 when the table gives none). */
export function payTheft(game, listedXp, lvl = game.skills.level('thieving'), xpRate = 1) {
  const xp = listedXp * thievingXpMult(lvl);
  const coins = Math.round(game.skills.xpAtLevel('thieving', xp) * thiefCoinsPerXp(lvl));
  game.skills.addXp('thieving', xp * xpRate);
  if (coins > 0) game.inventory.add('coins', coins);
  return coins;
}
