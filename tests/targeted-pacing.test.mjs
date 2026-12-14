import test from 'node:test';
import assert from 'node:assert/strict';
import { PerformanceStats } from '../src/core/performanceStats.js';
import { DesktopFrames } from '../src/render/desktopPerformance.js';

const automatic = { graphicsProfile: 'automatic', worldFrameTarget: 60 };

test('repeated HUD work is grouped between world draws and relief expires', () => {
  const stats = new PerformanceStats();
  const h = stats.hitches;
  h.sample(automatic, 2, 16, 1, 2, false, 100);
  for (const time of [150, 200, 250]) {
    stats.hud(6);
    stats.hud(7);
    h.sample(automatic, 2, 50, 14, 3, false, time);
    assert.equal(h.easing('hud', time), time === 250);
  }
  assert.equal(h.pattern(300).kind, 'hud');
  assert.equal(h.easing('detail', 300), false);
  assert.equal(h.easing('hud', 5300), false);
  stats.hud(40);
  h.sample(automatic, 2, 50, 2, 3, false, 5400);
  assert.equal(h.samples[0].hud, 0);
});

test('measured monster work slows prefetch without lowering the effect budget for crowd size alone', () => {
  const stats = new PerformanceStats();
  const h = stats.hitches;
  h.sample(automatic, 40, 16, 2, 2, true, 100);
  for (const time of [150, 200, 250]) {
    stats.monster(17);
    h.sample(automatic, 40, 50, 20, 3, true, time);
  }
  assert.equal(h.pattern(300).kind, 'monsters');
  assert.equal(h.easing('monsters', 300), true);
  assert.equal(h.easing('pack', 300), true);
  assert.equal(h.easing('detail', 300), false);
  assert.equal(h.easing('monsters', 6000), false);
});

test('missed refresh budgets trigger lighter drawing only for automatic graphics', () => {
  for (const graphicsProfile of ['balanced', 'automatic']) {
    const game = { graphicsProfile, worldFrameTarget: 120 };
    const h = new PerformanceStats().hitches;
    for (const t of [120, 136, 152]) h.sample(game, 0, 16, 1, 8, false, t);
    assert.equal(h.count, 0);
    assert.equal(h.easing('detail', 160), graphicsProfile === 'automatic');
  }
});

test('one loading spike stays on the chart and repeated spikes still train pacing', () => {
  const h = new PerformanceStats().hitches;
  const cadence = new DesktopFrames();
  h.note('Artwork', 700, 900);
  const hold = h.sample(automatic, 0, 100, 2, 4, false, 950);
  cadence.record(automatic, 950, 100, 6, hold);
  assert.equal(hold, true);
  assert.equal(cadence.size, 1);
  assert.equal(cadence.draws, 0);
  h.note('Artwork', 300, 1000);
  const repeated = h.sample(automatic, 0, 100, 2, 4, false, 1050);
  cadence.record(automatic, 1050, 100, 6, repeated);
  assert.equal(repeated, false);
  assert.equal(cadence.draws, 1);
  assert.equal(h.count, 2);
});
