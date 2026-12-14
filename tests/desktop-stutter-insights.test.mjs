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

test('minute comparisons use active draws and the original stutter classifications', () => {
  const stats = new PerformanceStats();
  for (let i = 0; i < 3000; i++) stats.frame(1, 4, 20, 60);
  stats.returned({ waitMs: 240, awayMs: 900000 }, 960000);
  stats.returnDraw(960010, 900000, 2);
  stats.returnDraw(960050, 40, 2);
  stats.gathering(66, 5);
  stats.frame(1, 4, 0);
  stats.frame(1, 4, 1500);
  for (let i = 0; i < 2396; i++) stats.frame(3, 6, 25, 60);
  stats.hitches.sample(game, 5, 100, 3, 6, true, 1024000);
  stats.frame(3, 6, 100, 60);
  const { trends, recoveries } = stats.read(0, 1024001);
  assert.equal(trends.activeMs, 120000);
  assert.equal(trends.count, 2);
  assert.equal(trends.first.fps, 50);
  assert.equal(trends.latest.fps, 2397 / 60);
  assert.equal(trends.latest.update, 3);
  assert.equal(trends.latest.draw, 6);
  assert.equal(trends.latest.stuttersPerMinute, 1);
  assert.equal(trends.latest.stutterMs, 100);
  assert.equal(trends.latest.longest, 100);
  assert.equal(recoveries.count, 1);
  assert.equal(recoveries.last, 250);
});

test('the rolling hour keeps the opening minute after it has left the history', () => {
  const stats = new PerformanceStats();
  for (let i = 0; i < 60; i++) stats.frame(3, 4, 1000, 30);
  for (let i = 0; i < 120 * 60; i++) stats.frame(1, 2, 500, 60);
  const { trends } = stats.read(0);
  assert.equal(trends.count, 60);
  assert.equal(trends.first.target, 30);
  assert.equal(trends.slowest.fps, 2);
  assert.equal(trends.latest.target, 60);
  assert.equal(trends.activeMs, 61 * 60000);
});
