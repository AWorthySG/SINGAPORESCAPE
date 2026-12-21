import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EXPEDITIONS, EXPEDITION_TIERS } from '../src/data/expeditions.js';
import { expeditionReward, expeditionQuality } from '../src/data/expeditionRewards.js';
import {
  advanceExpedition, answerLock, dangerAt, enterChamber, entryIssue, expeditionAction,
  payExpedition, readExpeditions,
} from '../src/game/expeditions.js';

const game = () => ({
  jobClass: 'knight', player: { alive: true }, world: { zoneAt: () => null }, _inCombat: () => false,
  bag: [], inventory: {}, msg() {},
});
const puzzle = (place, tier = 0) => ({
  place, tier, rules: EXPEDITION_TIERS[tier], choices: [1, 2, 0], cls: 'knight', stage: 'puzzle',
  elapsed: 0, guards: 0, dodges: 0, wounds: 0, hp: 100,
  stats: { hp: 100, hit: 10, speed: 600, mode: 'melee' },
});

test('a character keeps only consecutive, completed difficulties at known sites', () => {
  const g = game(), place = EXPEDITIONS[0];
  assert.ok(entryIssue(g, place, 1));
  const row = { best: 5600, wins: 3, clean: true };
  g.expeditions = readExpeditions({ [place.id]: [row, { wins: 0 }, row], invalid: [row] });
  assert.deepEqual(g.expeditions, { [place.id]: [row] });
  assert.equal(entryIssue(g, place, 1), '');
  assert.ok(entryIssue(g, place, 2));
  g.pvpScene = {};
  assert.ok(entryIssue(g, place, 0));
});

test('each boss can be cleared without damage by responding to warnings', () => {
  for (const place of EXPEDITIONS) {
    const g = game();
    g.inventory.add = (...args) => g.bag.push(args);
    for (const tier of EXPEDITION_TIERS.keys()) {
      const run = puzzle(place, tier);
      answerLock(run, 0);
      for (const stage of ['fork', 'won']) {
        enterChamber(run, stage === 'won');
        assert.equal(run.charge, 3);
        for (let i = 0; i < 1000 && run.stage === 'fight'; i++) {
          const safe = [0, 1, 2].find(lane => !dangerAt(run, lane));
          if (dangerAt(run, run.lane)) expeditionAction(run, safe ?? 'guard');
          expeditionAction(run, run.charge === 3 ? 'burst' : 'strike');
          advanceExpedition(run, 100);
        }
        assert.equal(run.stage, stage, place.id);
        assert.equal(run.hp, 100);
      }
      const prize = payExpedition(g, run);
      assert.equal(prize.coins, Math.round(run.rules.coins * 1.5));
      assert.deepEqual(g.bag.at(-1), [expeditionReward(place.id), 1, expeditionQuality(tier)]);
      assert.equal(payExpedition(g, run), null, 'a finished run cannot pay twice');
      const repeat = payExpedition(g, { ...run, paid: false, elapsed: run.elapsed + 200 });
      assert.equal(repeat.item, null, 'repeat clears earn coins only');
      assert.equal(repeat.best, run.elapsed);
    }
  }
});

test('the lock bonus is optional, inaction loses, and a failed expedition pays nothing', () => {
  const run = puzzle(EXPEDITIONS[0]);
  answerLock(run, 2);
  enterChamber(run);
  assert.equal(run.charge, 0);
  for (let i = 0; i < 1000 && run.stage === 'fight'; i++) advanceExpedition(run, 100);
  assert.equal(run.stage, 'lost');
  assert.equal(payExpedition(game(), run), null);
  assert.equal(run.hp, 0);
});
