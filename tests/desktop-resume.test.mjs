import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DesktopFrames } from '../src/render/desktopPerformance.js';
import { PhonePacing } from '../src/render/phonePerformance.js';

function computer(power = 'adaptive', rate = '60') {
  return {
    desktopDisplay: { power, rate }, graphicsProfile: 'automatic', heatLevel: 0,
    autoRenderStep: 3, autoResolution: .8, player: { isMoving: true }, clock: 0,
  };
}

// 50 frames of 36 ms cover one complete 1.8 s window. This is steady
// delivery at a 30 FPS cap, but strained for a 60 FPS target.
function windowOfPlay(pacing, game, cost = 12) {
  game.worldFrameTarget = game.autoRenderStep === 3 ? 30 : 60;
  for (let i = 0; i < 50; i++) pacing.sample(game, game.clock += 36, cost, 36);
}

test('a rested laptop or desktop starts at the active frame target and retains lighter detail', () => {
  for (const g of [computer(), computer('quality', 'auto')]) {
    const pacing = new PhonePacing();
    const display = new DesktopFrames();
    assert.equal(display.rate(g, false, 0, true), 30);
    pacing.resume(g, 5000);
    assert.equal(display.rate(g, false, 0, true), 60);
    assert.equal(g.autoRenderStep, 2);
    assert.equal(g.autoResolution, .8);
    // A trial that misses frames gets a long guard even across another switch.
    windowOfPlay(pacing, g, 19);
    assert.equal(g.autoRenderStep, 3);
    pacing.resume(g, 6000);
    for (let i = 0; i < 5; i++) windowOfPlay(pacing, g);
    assert.equal(g.autoRenderStep, 3);
    pacing.resume(g, 60000);
    assert.equal(g.autoRenderStep, 2);
  }
});

test('brief switches, warm devices and sustained pressure require fresh delivery evidence', () => {
  for (const [away, heat, windows] of [[500, 0, 5], [2500, 0, 2], [5000, 2, 2], [5000, 3, 7], [30000, 3, 2]]) {
    const pacing = new PhonePacing(), g = computer();
    g.heatLevel = heat;
    pacing.resume(g, away);
    for (let i = 0; i < windows; i++) {
      assert.equal(g.autoRenderStep, 3);
      windowOfPlay(pacing, g);
    }
    assert.equal(g.autoRenderStep, 2);
    assert.equal(g.autoResolution, .8);
  }
  const pacing = new PhonePacing(), g = computer();
  pacing.resume(g, 3000);
  for (let i = 0; i < 8; i++) windowOfPlay(pacing, g, 22);
  assert.equal(g.autoRenderStep, 3);
});

test('resume clears stale frame timing without overriding a manual limit or changing phones', () => {
  for (const g of [computer('adaptive', '30'), computer('saver'), { ...computer(), batteryFrameRate: true },
    { ...computer(), graphicsProfile: 'low' }, { ...computer(), desktopDisplay: null }]) {
    const pacing = new PhonePacing();
    pacing.due(10000, 30);
    pacing.sample(g, 10000, 5, 34);
    pacing.resume(g, 60000);
    assert.equal(g.autoRenderStep, 3);
    assert.equal(pacing.frames, 0);
    assert.equal(pacing.due(10001, 30), true);
  }
});

test('visible unattended gathering stays at 30 FPS unless power saving was requested', () => {
  const display = new DesktopFrames(), g = computer();
  g.autoRenderStep = 0;
  g.autoGather = true;
  g.player = { action: { type: 'mine' } };
  const rate = () => display.rate(g, false, 60000, true);
  assert.equal(rate(), 30);
  assert.equal(g.desktopEco, true);
  assert.equal(display.rate(g, false, 0, true), 60);
  assert.equal(display.rate(g, false, 60000, false), 60);
  g.desktopDisplay.power = 'saver';
  assert.equal(rate(), 15);
  g.maxSmoothness = true;
  assert.equal(rate(), 30);
  g.desktopDisplay.power = 'adaptive';
  assert.equal(rate(), 60);
  g.maxSmoothness = false;
  g.desktopDisplay.power = 'quality';
  assert.equal(rate(), 60);
  g.desktopDisplay.rate = '30';
  assert.equal(rate(), 30);
  assert.equal(g.passiveGather, false);
});
