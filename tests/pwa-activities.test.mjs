import test from 'node:test';
import assert from 'node:assert/strict';
import { HitchHistory } from '../src/core/hitches.js';
import { activityLayout, hudPreferences } from '../src/ui/hudEditor.js';
import { readTraining } from '../src/game/training.js';

test('sustained crowd stalls ease nonessential rendering temporarily', () => {
  const history = new HitchHistory();
  const game = { graphicsProfile: 'automatic', worldFrameTarget: 60 };
  const frame = t => history.sample(game, 40, 80, 2, 21, true, t);
  frame(1000);
  assert.equal(history.easing('detail', 1001), false);
  frame(1100);
  frame(1200);
  assert.equal(history.easing('detail', 1201), true);
  assert.equal(history.easing('detail', 8000), false);
  for (let i = 0; i < 20; i++) frame(9000 + i * 80);
  assert.equal(history.samples.length, 12);
});

test('boss controls take precedence over gathering and separate orientation choices survive', () => {
  assert.equal(activityLayout('gather', true, true, false, 30000), 'boss');
  const prefs = hudPreferences({ portrait: { selected: 'life' }, landscape: { selected: 'boss' } });
  assert.equal(prefs.portrait.selected, 'life');
  assert.equal(prefs.landscape.selected, 'boss');
});

test('plans cannot overspend or automatically resume from an ordinary save', () => {
  const raw = { active: true, steps: [{ kind: 'town', qty: 1, done: 0 }], index: 0,
    rigs: [], bankEvery: 0, sinceBank: 0, budget: 100, spent: 80 };
  assert.equal(readTraining(raw).active, false);
  assert.equal(readTraining(raw, true).active, true);
  assert.equal(readTraining({ ...raw, spent: 101 }, true), undefined);
});
