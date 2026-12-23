import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EXPEDITIONS, EXPEDITION_TIERS } from '../src/data/expeditions.js';
import { TOWN_RAIDS } from '../src/data/townRaids.js';
import malaysia from '../src/data/travelMalaysia.js';
import indonesia from '../src/data/travelIndonesia.js';
import { expeditionQuality, expeditionReward } from '../src/data/expeditionRewards.js';
import {
  advanceExpedition, capturedDistrict, dangerAt, enterChamber, entryIssue, expeditionAction,
  payExpedition, readExpeditions,
} from '../src/game/expeditions.js';

test('each separate travel chart reaches every town in that country exactly once', () => {
  for (const [country, chart] of Object.entries({ Malaysia: malaysia, Indonesia: indonesia })) {
    const ids = chart.points.map(p => p[2]).filter(Boolean);
    assert.deepEqual(ids.sort(), TOWN_RAIDS.filter(p => p.country === country).map(p => p.id).sort());
    for (const [x, y] of chart.points) assert.ok(x >= 0 && x <= 1000 && y >= 0 && y <= 680);
  }
});

function traveller(place = TOWN_RAIDS[0]) {
  const bag = [];
  return {
    jobClass: 'knight', player: { alive: true, x: 9, y: 9 }, world: { country: place.country, towns: [{ id: place.id, x: 9, y: 9 }], zoneAt: () => null }, _inCombat: () => false,
    bag, inventory: { add: (...args) => bag.push(args) }, msg() {},
  };
}

function chamber(place = TOWN_RAIDS[0], tier = 0, stage = 'fork') {
  const run = {
    place, tier, rules: EXPEDITION_TIERS[tier], cls: 'knight', stage, solved: false, paid: false,
    hp: 110, stats: { hp: 110, hit: 10, speed: 600, mode: 'melee' },
    wounds: 0, elapsed: 0, guards: 0, dodges: 0,
  };
  enterChamber(run);
  return run;
}

test('the saved book keeps raids and Singapore dungeons separate and gates each difficulty', () => {
  const g = traveller(), place = TOWN_RAIDS[0];
  const clear = { wins: 2, best: 33000, clean: true };
  assert.equal(TOWN_RAIDS.length, 6);
  assert.equal(new Set([...TOWN_RAIDS, ...EXPEDITIONS].map(p => p.id)).size, TOWN_RAIDS.length + EXPEDITIONS.length);
  g.expeditions = readExpeditions({
    [place.id]: [{ ...clear, captured: 7 }, null, clear], [EXPEDITIONS[0].id]: [clear], nowhere: [clear],
  });
  assert.deepEqual(g.expeditions, { [place.id]: [clear], [EXPEDITIONS[0].id]: [clear] });
  assert.equal(entryIssue(g, place, 1), '');
  assert.ok(entryIssue(g, TOWN_RAIDS[1], 1));
  assert.ok(entryIssue(g, place, 2));
  assert.ok(entryIssue(g, { ...place }, 0));
});

test('a boss holds at one HP until a hit lands from all three districts', () => {
  const g = traveller(), run = chamber();
  run.foeHp = 5;
  expeditionAction(run, 'burst'); // no charge
  assert.equal(run.captured, 0);
  expeditionAction(run, 'strike');
  assert.equal(run.captured, 2);
  assert.equal(run.foeHp, 1);
  assert.equal(run.stage, 'fight');
  assert.ok(run.notice.includes(run.place.districts[0]));
  expeditionAction(run, 0);
  expeditionAction(run, 'strike'); // still recovering
  assert.equal(run.captured, 2);
  run.elapsed += run.stats.speed;
  run.charge = 3;
  expeditionAction(run, 'burst');
  assert.equal(run.captured, 3);
  assert.equal(run.foeHp, 1);
  assert.equal(payExpedition(g, run), null);
  assert.equal(payExpedition(g, { ...run, stage: 'won', foeHp: 0 }), null);
  assert.deepEqual(g.bag, []);

  // A guard only claims the district when it actually counters a blow.
  expeditionAction(run, 2);
  run.danger = 7;
  run.next = run.elapsed + 100;
  expeditionAction(run, 'guard');
  assert.equal(capturedDistrict(run, 2), false);
  advanceExpedition(run, 100);
  assert.equal(run.captured, 7);
  assert.equal(run.stage, 'won');
  assert.equal(run.hp, run.stats.hp);
  assert.equal(payExpedition(g, { ...run, hp: 0 }), null);
  assert.equal(payExpedition(g, { ...run, final: false }), null);
  assert.ok(payExpedition(g, run));
  assert.equal(payExpedition(g, run), null);
});

test('an ordinary guard, a sentry fight and an island boss never capture districts', () => {
  const shield = chamber();
  shield.stats.mode = 'ranged';
  shield.danger = 7;
  shield.next = 100;
  expeditionAction(shield, 'guard');
  advanceExpedition(shield, 100);
  assert.equal(shield.captured, 0);
  for (const run of [chamber(TOWN_RAIDS[0], 0, 'unsealed'), chamber(EXPEDITIONS[0])]) {
    run.foeHp = 1;
    expeditionAction(run, 'strike');
    assert.equal(run.captured, 0);
    assert.equal(run.stage, run.final ? 'won' : 'fork');
  }
});

test('all six towns can be taken cleanly on every tier and each awards its own gear once per tier', () => {
  const rewards = new Set();
  for (const place of TOWN_RAIDS) {
    const g = traveller(place);
    assert.equal(new Set(place.districts).size, 3);
    assert.ok(place.districts.every(name => name.length > 0 && name.length < 11));
    for (const tier of EXPEDITION_TIERS.keys()) {
      assert.equal(entryIssue(g, place, tier), '');
      const run = chamber(place, tier, 'unsealed');
      for (const stage of ['fork', 'won']) {
        if (stage === 'won') enterChamber(run, tier % 2 === 1);
        for (let i = 0; i < 1000 && run.stage === 'fight'; i++) {
          const safe = [0, 1, 2].filter(lane => !dangerAt(run, lane));
          const unclaimed = safe.find(lane => !capturedDistrict(run, lane));
          expeditionAction(run, unclaimed ?? safe[0] ?? 'guard');
          expeditionAction(run, run.charge === 3 ? 'burst' : 'strike');
          advanceExpedition(run, 100);
        }
        assert.equal(run.stage, stage, place.id);
        assert.equal(run.captured, run.final ? 7 : 0);
        assert.equal(run.wounds, 0);
      }
      const prize = payExpedition(g, run);
      assert.equal(prize.coins, Math.round(run.rules.coins * (run.risk ? 1.5 : 1)));
      assert.equal(prize.item, expeditionReward(place.id));
      assert.deepEqual(g.bag.at(-1), [prize.item, 1, expeditionQuality(tier)]);
      rewards.add(prize.item);
      assert.equal(payExpedition(g, { ...run, paid: false }).item, null);
    }
  }
  assert.equal(rewards.size, TOWN_RAIDS.length);
});
