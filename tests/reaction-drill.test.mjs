import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PARRY_MS, PERFECT_MS } from '../src/game/battleTiming.js';
import { drillPlan, drillRound } from '../src/game/reactionDrill.js';

const lead = 1800, impact = lead + PERFECT_MS;
const round = (kind, cls = 'samurai') => drillRound({ kind, lead }, cls, 'melee');

test('both sets teach each reaction twice', () => {
  const guided = drillPlan(false), mixed = drillPlan(true, () => .25);
  const kinds = plan => plan.map(r => r.kind).sort();
  assert.deepEqual(kinds(guided), ['dodge', 'dodge', 'guard', 'guard', 'interrupt', 'interrupt']);
  assert.deepEqual(kinds(mixed), kinds(guided));
  assert.notDeepEqual(mixed, guided);
});

test('the counter needs a second press after impact and keeps the class multiplier', () => {
  const impact = lead + PARRY_MS;
  for (const [cls, damage] of [['samurai', 170], ['pistoler', 160]]) {
    const play = round('guard', cls);
    assert.equal(play(lead - 1).phase, 'wait');
    assert.equal(play(lead).phase, 'guard');
    assert.equal(play(lead + 120, 'react').phase, 'committed');
    assert.equal(play(impact - 1, 'react').phase, 'committed');
    assert.equal(play(impact).phase, 'counter');
    const hit = play(impact + 2099, 'react');
    assert.equal(hit.damage, damage);
    assert.equal(hit.ms, 120);
    assert.equal(play(impact + 2299), hit);
  }
  const expired = round('guard');
  expired(lead + 10, 'react');
  assert.equal(expired(impact + 2100, 'react').reason, 'missedCounter');
});

test('cast timing uses the input time regardless of rendering delays', () => {
  assert.equal(round('interrupt')(lead - 1, 'react').reason, 'early');
  assert.equal(round('interrupt')(lead, 'react').reason, 'broken');
  assert.equal(round('interrupt')(impact - 1, 'react').success, true);
  assert.equal(round('interrupt')(impact, 'react').reason, 'late');
  assert.equal(round('interrupt')(lead, 'step').reason, 'wrong');
});

test('a step has to travel far enough to leave the marker before the blow', () => {
  const early = round('dodge'), late = round('dodge');
  early(lead + 170, 'step');
  assert.equal(early(impact).reason, 'clear');
  late(impact - 90, 'step');
  assert.equal(late(impact + 500).reason, 'inDanger');
  assert.equal(round('dodge')(lead, 'react').reason, 'wrong');
});
