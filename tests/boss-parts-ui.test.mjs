import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { partCue } from '../src/ui/bossParts.js';

function fight() {
  const parts = ['Hide', 'Tusks', 'Snout'].map(name => ({ name, broken: false, effect: name + ' weakened' }));
  const plan = { count: 0, limit: 2, parts, active: null };
  const outlook = { parts: parts.map(() => ({ boost: 1, seconds: null })), followSeconds: 0 };
  return { plan, outlook };
}

test('the strongest opening leads the cue, with selected aim winning ties', () => {
  const { plan, outlook } = fight();
  plan.active = 2;
  outlook.parts[0] = { boost: 2, reason: 'Recovering', seconds: 1.16 };
  assert.deepEqual(partCue(plan, outlook), { label: 'Hide', hint: 'Recovering', bonus: '2×', time: '1.2s' });
  assert.equal(plan.active, 2);
  outlook.parts[2] = { boost: 2, reason: 'Casting', seconds: 0.01 };
  assert.deepEqual(partCue(plan, outlook), { label: 'Snout', hint: 'Casting', bonus: '2×', time: '0.1s' });
});

test('a follow-up or counter works on any unbroken part and never auto-selects one', () => {
  const { plan, outlook } = fight();
  plan.parts[0].broken = true;
  plan.count = 1;
  outlook.followSeconds = 4.8;
  for (const part of outlook.parts.slice(1)) Object.assign(part, { boost: 1.5, reason: 'Follow-up', seconds: 4.8 });
  assert.deepEqual(partCue(plan, outlook), { label: 'Pick a part', hint: 'Follow-up', bonus: '1.5×', time: '4.8s' });
  for (const part of outlook.parts.slice(1)) Object.assign(part, { boost: 3, reason: 'Counter ready', seconds: 2.49 });
  assert.deepEqual(partCue(plan, outlook), { label: 'Pick a part', hint: 'Counter ready', bonus: '3×', time: '2.5s' });
  assert.equal(plan.active, null);
  plan.active = 1;
  assert.equal(partCue(plan, outlook).label, 'Tusks');
});

test('finished breaks show the earned pair or the spent champion block', () => {
  const { plan, outlook } = fight();
  plan.parts[2].broken = true;
  plan.count = plan.limit = 1;
  plan.spent = true;
  assert.deepEqual(partCue(plan, outlook), { label: 'Snout broken', hint: 'Attack blocked' });
  plan.count = plan.limit = 2;
  plan.parts[0].broken = true;
  outlook.combo = 'Breach';
  outlook.comboEffect = '+12% direct damage';
  assert.deepEqual(partCue(plan, outlook), { label: 'Breach', hint: '+12% direct damage' });
});
