import test from 'node:test';
import assert from 'node:assert/strict';
import { PhonePacing, coastGather, phoneBakeBudget, worldRate } from '../src/render/phonePerformance.js';

function phone(extra = {}) {
  return {
    deviceProfile: { detected: 'phone', active: 'phone' }, graphicsProfile: 'automatic',
    autoRenderStep: 1, player: { alive: true }, ...extra,
  };
}

test('Automatic keeps an evenly spaced intermediate cadence on fast phones under load', () => {
  const game = phone();
  for (const [panel, want] of [[0, 60], [60, 60], [90, 45], [100, 50], [120, 40], [144, 48], [165, 55], [180, 45], [240, 48]]) {
    const rate = worldRate(game, false, 60, 0, false, panel);
    assert.equal(rate, want);
    if (panel) assert.ok(Number.isInteger(panel / rate));
  }
  game.autoRenderStep = 2;
  assert.equal(worldRate(game, false, 60, 0, false, 120), 40);
  game.autoRenderStep = 3;
  assert.equal(worldRate(game, false, 60, 0, false, 120), 30);
  game.autoRenderStep = 0;
  assert.equal(worldRate(game, false, 60, 0, false, 120), 60);
});

test('an explicit visual preference, photo or covered view takes priority', () => {
  const rate = (extra, covered = false) => worldRate(phone(extra), covered, 120, 0, false, 120);
  assert.equal(rate({ batteryFrameRate: true }), 30);
  assert.equal(rate({ highRefresh: true }), 120);
  assert.equal(rate({ maxSmoothness: true }), 60);
  assert.equal(rate({ graphicsProfile: 'high' }), 60);
  assert.equal(rate({ photoMode: true }), 0);
  assert.equal(rate({}, true), 15);
  assert.equal(worldRate(phone({ graphicsProfile: 'balanced' }), false, 60, 0, false, 90), 45);
});

test('only safe unattended gathering can skip work until its next scheduled picture', () => {
  const pacing = new PhonePacing();
  const g = phone({ autoGather: true, _autoLife: 'mine' });
  g.player.action = { type: 'mine' };
  assert.equal(worldRate(g, false, 60, 16000, true, 90), 15);
  assert.equal(pacing.due(1000, 15), true);
  assert.ok(pacing.waiting(1033));
  assert.ok(coastGather(g, 16000, 33));
  assert.equal(pacing.waiting(1067), false);
  assert.equal(coastGather(g, 16000, 80), false);
  assert.equal(coastGather(g, 0, 16), false);
  for (const change of [{ moveInput: { x: 1 } }, { hazards: [{}] }, { waves: { active: true } },
    { autoGather: false }, { ui: { modal: {} } }, { maxSmoothness: true }]) {
    assert.equal(coastGather({ ...g, ...change }, 16000, 16), false);
  }
  g.player.isMoving = true;
  assert.equal(coastGather(g, 16000, 16), false);
  assert.equal(worldRate(g, false, 60, 16000, true, 90), 45);
});

test('optional phone bakes leave time for controls, boss warnings and expensive simulation ticks', () => {
  const g = phone();
  const ordinary = phoneBakeBudget(g, 16, 1);
  g.player.stick = { x: 1, y: 0 };
  assert.ok(phoneBakeBudget(g, 16, 1) < ordinary);
  g.player.stick = null;
  g.hazards = [{}];
  assert.ok(phoneBakeBudget(g, 16, 1) < ordinary);
  assert.ok(phoneBakeBudget(g, 8, 1) < phoneBakeBudget(g, 16, 1));
  assert.equal(phoneBakeBudget(g, 16, 8), .5);
});
