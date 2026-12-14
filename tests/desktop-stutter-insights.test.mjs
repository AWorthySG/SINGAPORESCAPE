import test from 'node:test';
import assert from 'node:assert/strict';
import { PerformanceStats } from '../src/core/performanceStats.js';
import { HitchHistory } from '../src/core/hitches.js';

const game = { graphicsProfile: 'automatic', worldFrameTarget: 60 };

test('the dashboard distinguishes update, drawing and heap observations and ages out the summary', () => {
  const history = new HitchHistory();
  history.sample(game, 0, 80, 33, 7, false, 100);
  assert.deepEqual(history.pattern(101), { kind: 'simulation', count: 1, total: 1 });
  history.sample(game, 24, 72, 3, 25, true, 200);
  history.sample(game, 24, 90, 4, 32, true, 300);
  assert.deepEqual(history.pattern(301), { kind: 'drawing', count: 2, total: 3 });
  assert.equal(history.pattern(61000), null);
  history.note('High memory', 0, 61500);
  history.sample(game, 8, 100, 4, 2, false, 61600);
  assert.deepEqual(history.pattern(61601), { kind: 'memory', count: 1, total: 1 });
});

test('a save during a slow update is counted once, a previous save is not blamed', () => {
  const history = new HitchHistory();
  history.note('Save', 30, 160);
  history.sample(game, 2, 80, 34, 5, false, 170);
  assert.equal(history.samples[0].save, 30);
  assert.deepEqual(history.pattern(171), { kind: 'save', count: 1, total: 1 });
  history.sample(game, 2, 80, 2, 3, false, 250);
  assert.equal(history.samples[0].save, 0);
  assert.deepEqual(history.pattern(251), { kind: 'save', count: 1, total: 2 });
});

test('window return measurements keep only recent waits, separate from elapsed game time and frames', () => {
  const stats = new PerformanceStats();
  stats.returned({ waitMs: 5000 }, 0);
  for (let i = 1; i <= 8; i++) stats.returned({ awayMs: 30000, replayMs: 12000, waitMs: i * 25 }, i * 1000);
  const { resume, pattern } = stats.read(0, 8100);
  assert.equal(resume.source, 'local');
  assert.equal(resume.awayMs, 30000);
  assert.equal(resume.replayMs, 12000);
  assert.equal(resume.waitMs, 200);
  assert.equal(resume.waits.count, 8);
  assert.equal(resume.waits.peak, 200);
  assert.equal(stats.read(0, 69000).resume.recent, false);
  assert.equal(pattern, null);
  assert.equal(stats.hitches.count, 0);
  stats.returned({ source: 'server', waitMs: -8 }, 71000);
  assert.equal(stats.read(0, 71100).resume.source, 'server');
  assert.equal(stats.read(0, 71100).resume.waitMs, null);
});
