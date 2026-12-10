// Thieving at XP parity with the other life skills, and the island's coin skill
// (src/game/thieving.js). Measured the way a player trains it: the source left
// on auto as a player leaves it, failures, stuns and the try after a stun, a
// wandering mark and the player's own HP all in (tools/balance/thieving.mjs),
// against the gathering average the island and making parity tests use. Its
// coins an hour, loot sold, lead every other way of earning them
// (tools/balance/coins.mjs), and the coin sinks (src/data/economy.js) are
// priced against that hour.
import { seedRandom, SEED } from './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { UNLOCKS } from '../src/data/unlocks.js';
import { GATHER_FUN } from '../src/game/gathering.js';
import { FISH_SCHOOL } from '../src/game/fishschool.js';
import { NODE_JACKPOT } from '../src/game/jackpot.js';
import { LEVEL_HAUL } from '../src/game/levelhaul.js';
import { THIEVING_XP_MULT, THIEF_COINS_PER_XP, thievingXpMult, thiefCoinsPerXp, easeTable } from '../src/game/thieving.js';
import { LANDMARKS, COLLECTOR_PIECES, MARKET_GOODS } from '../src/data/economy.js';
import { bestThieving, gatherAverage } from '../tools/balance/thieving.mjs';
import { gatherCoins, hawkerCoins, SELL_SHARE } from '../tools/balance/coins.mjs';

import { BALANCE } from './balance-gate.mjs';
const inPlay = () => { UNLOCKS.on = GATHER_FUN.on = FISH_SCHOOL.on = NODE_JACKPOT.on = LEVEL_HAUL.on = true; };   // (seed.mjs puts them back)
const TICKS = 1500;
const hours = new Map();   // level -> Thieving's best source an hour, measured once for the tests below
function thievingHour(L) {
  if (!hours.has(L)) { seedRandom(SEED); hours.set(L, bestThieving(L, { ticks: TICKS, seed: SEED, top: 3, sold: SELL_SHARE }).best); }
  return hours.get(L);
}

test('Thieving\'s best source pays about the gathering average an hour, at levels 1, 10, 30, 60, 99, 200 and 500', BALANCE, () => {
  inPlay();
  for (const L of [1, 10, 30, 60, 99, 200, 500]) {
    const best = thievingHour(L), avg = gatherAverage(L, SEED);
    const x = best.xp / avg;
    assert.ok(x > 0.85 && x < 1.15, `level ${L}: ${best.id} pays ${x.toFixed(3)}x the gathering average`);
    assert.equal(best.deaths, 0, `level ${L}: nobody is caught to death at ${best.id}`);
  }
});

test('Thieving\'s coins an hour lead every other way of earning them, at levels 30, 99, 200 and 500', BALANCE, () => {
  inPlay();
  for (const L of [30, 99, 200, 500]) {
    const th = thievingHour(L);
    const gather = gatherCoins(L, SEED).coins, hawker = hawkerCoins(L, SEED);
    const others = Math.max(gather, hawker);
    assert.ok(th.sold > others * 1.15, `level ${L}: Thieving (${th.id}) ${Math.round(th.sold)} coins an hour vs ${Math.round(others)} (gathering sold ${Math.round(gather)}, hawker ${Math.round(hawker)})`);
    // ...and not by a mile: a stack of coins stays a goal for the sinks.
    assert.ok(th.sold < others * 2.5, `level ${L}: Thieving ${Math.round(th.sold)} is not out of sight of ${Math.round(others)}`);
  }
});

test('the coin sinks stay out of instant reach at every stage, and the last landmark is a long goal', () => {
  inPlay();
  const h = Object.fromEntries([30, 99, 200, 500].map((L) => [L, thievingHour(L).sold]));
  for (const [L, perHour] of Object.entries(h)) {
    // Something to save for: a landmark worth an hour or more of the best coins there are, but not a lifetime.
    assert.ok(LANDMARKS.some((l) => l.cost >= perHour && l.cost <= perHour * 25), `level ${L}: a landmark between 1 and 25 hours of ${Math.round(perHour)} coins an hour`);
  }
  assert.ok(LANDMARKS.at(-1).cost >= h[500] * 100, 'the last landmark is 100 hours or more at level 500');
  for (let i = 1; i < LANDMARKS.length; i++) assert.ok(LANDMARKS[i].cost >= LANDMARKS[i - 1].cost * 3, `${LANDMARKS[i].id} is a step up`);
  const pieces = COLLECTOR_PIECES.map((p) => p.price);
  assert.ok(Math.min(...pieces) >= h[99], 'the cheapest collector\'s piece is an hour\'s coins or more at 99');
  assert.ok(Math.max(...pieces) >= h[500] * 2, 'the dearest is hours of coins at 500');
  // The day's goods are bounded: the upgrade materials a few a day, nothing a fight would miss.
  const ward = MARKET_GOODS.find((g) => g.id === 'upgrade_ward'), scroll = MARKET_GOODS.find((g) => g.id === 'refine_scroll');
  assert.ok(ward.qty <= 2 && ward.lane && scroll.qty <= 6, 'wards and refine scrolls only a few a day');
});

test('Thieving\'s tables are exact at their levels, eased between, and held past the last', () => {
  for (const t of [THIEVING_XP_MULT, THIEF_COINS_PER_XP]) {
    for (const [L, m] of t) assert.ok(Math.abs(easeTable(t, L) - m) < 1e-9 * m + 1e-12, `${L}`);
    for (let i = 1; i < t.length; i++) {
      const [l0, m0] = t[i - 1], [l1, m1] = t[i], mid = easeTable(t, Math.round((l0 + l1) / 2));
      assert.ok(mid >= Math.min(m0, m1) - 1e-9 && mid <= Math.max(m0, m1) + 1e-9, `between ${l0} and ${l1}`);
    }
    assert.equal(easeTable(t, 30000), t.at(-1)[1]);
  }
  assert.ok(thievingXpMult(1) > 1 && thiefCoinsPerXp(99) > 0);
});
