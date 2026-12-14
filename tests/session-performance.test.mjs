import test from 'node:test';
import assert from 'node:assert/strict';
import { PerformanceStats } from '../src/core/performanceStats.js';
import { BackgroundProgress } from '../src/game/background.js';
import { Game } from '../src/game/game.js';
import { autosave } from '../src/game/save.js';

test('replay cost, first draw and passive gaps are separate from active frame timing', () => {
  const stats = new PerformanceStats();
  stats.frame(2, 5);
  stats.returned({ awayMs: 60000, waitMs: 300, replayMs: 15000, replayWorkMs: 75 }, 500);
  stats.returnDraw(520, 60000, 11);
  stats.returnDraw(576, 56, 9);
  stats.returnDraw(3501, 200, 100);
  stats.gathering(33, 9);
  stats.monster(2);
  stats.hud(3);
  stats.callbacks(7);
  const s = stats.read(1, 3600);
  assert.equal(s.resume.firstDrawMs, 20);
  assert.equal(s.resume.peakGapMs, 56);
  assert.equal(s.resume.peakWorkMs, 11);
  assert.equal(s.resume.replayWorkMs, 75);
  assert.equal(s.resume.replayMs, 15000);
  assert.equal(s.gatherInterval.mean, 33);
  assert.equal(s.gatherWork.mean, 9);
  assert.equal(s.draw.mean, 5);
  assert.equal(s.monster.peak, 2);
  assert.equal(s.hud.peak, 3);
  assert.equal(s.callbacks.peak, 7);
  stats.returned({ source: 'server', waitMs: 123 }, 4100);
  assert.equal(stats.read(0, 4100).resume.firstDrawMs, null);
});

test('save status tracks retry deadlines and successful recovery without retaining save data', () => {
  const stats = new PerformanceStats();
  stats.saveWorker('retry', 5000, 100);
  assert.equal(stats.read(0, 500).worker.retryMs, 4600);
  stats.saveWorker('retry', 10000, 5200);
  stats.saveWorker('recovered', 0, 15200);
  const { worker } = stats.read(0, 15300);
  assert.equal(worker.retryMs, 0);
  assert.equal(worker.failures, 2);
  assert.equal(worker.recoveries, 1);
});

test('a throttled wake coalesces elapsed autosaves and returns exact progress in short slices', () => {
  let time = 0, cpu = 0, earned = 0, held = 0, frame, wake, result;
  const writes = [];
  const loop = { active: false, requestFrame(fn) { frame = fn; return 1; }, cancelFrame() {} };
  const game = {
    backgroundEnabled: true, player: { alive: true }, skills: { xp: {} },
    update(dt) {
      earned += dt;
      if (this.replayingOnReturn) {
        assert.equal(this.skipPresentation, true);
        cpu += 3;
      } else {
        autosave(this, false);
        assert.equal(typeof this.backgroundSaveBatch.write, 'function');
        this.backgroundSaveBatch.write = () => writes.push(earned);
      }
    },
    msg() {},
  };
  const progress = new BackgroundProgress(game, {
    loop, canPlay: () => true, now: () => time, budgetNow: () => cpu,
    setTimer(fn) { wake = fn; return 1; }, clearTimer() {},
    onStart() { held++; }, onFinish(ms, work) { result = { ms, work }; },
    requestIdle: null, checkpoint() { writes.push(earned); },
  });
  progress.start();
  time = 65000;
  wake();
  assert.deepEqual(writes, [65000]);
  time += 425;
  loop.active = true;
  progress.leave();
  assert.equal(game.skipPresentation, false);
  frame();
  frame();
  assert.equal(held, 1);
  assert.deepEqual(result, { ms: 425, work: 15 });
  assert.deepEqual(writes, [65000, 65425]);
  assert.equal(game.backgroundSaveBatch, null);
});

test('unseen combat still records damage and critical hits without spawning floating numbers', () => {
  const events = [];
  const player = {};
  const state = {
    player, skipPresentation: true, maxHp: () => 100,
    _reeling: () => false, bus: { emit: (name, data) => events.push([name, data.dmg]) },
  };
  Game.prototype.addHitsplat.call(state, player, 25, { critX: 2 });
  assert.deepEqual(events, [['damage-log', 25], ['hit', 25]]);
});
