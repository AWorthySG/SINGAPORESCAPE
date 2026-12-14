import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BackgroundProgress, hasBackgroundWork } from '../src/game/background.js';
import { MAX_FRAME_DELTA_MS } from '../src/core/loop-controller.js';

function setup(cost = 0, options = {}) {
  let time = 0, timer, frame;
  const steps = [], messages = [];
  const game = {
    backgroundEnabled: true, skills: { xp: { smithing: 400 } },
    player: { alive: true, action: { type: 'smith' } },
    _inCombat: () => false,
    update(dt) {
      assert.ok(this.backgroundProgress);
      assert.ok(dt > 0 && dt <= MAX_FRAME_DELTA_MS);
      this.skills.xp.smithing += dt / 100;
      steps.push(dt);
      time += cost;
    },
    msg: text => messages.push(text),
  };
  const loop = {
    active: false, requestFrame(fn) { frame = fn; return 1; }, cancelFrame() { frame = null; },
  };
  const checkpoints = [];
  const work = new BackgroundProgress(game, {
    loop, now: () => time, budgetNow: () => time, canPlay: () => !game.replaced,
    setTimer(fn) { assert.ok(!timer); timer = fn; return 1; },
    clearTimer() { timer = null; },
    checkpoint() { checkpoints.push(game.skills.xp.smithing); },
    onFinish() {},
    ...options,
  });
  return {
    work, game, steps, messages, checkpoints,
    advance(ms) { time += ms; },
    wake() { const fn = timer; timer = null; fn(); },
    leaveAgain() { loop.active = false; work.start(); },
    resume() { loop.active = true; work.leave(); },
    frame() { const fn = frame; frame = null; fn(); },
  };
}

test('delayed wakes and the final fraction count just once, then checkpoint earned XP', () => {
  const s = setup();
  s.work.start();
  s.work.start();
  s.advance(6000);
  s.wake();
  s.advance(250);
  s.resume();
  assert.equal(s.steps.reduce((a, b) => a + b), 6250);
  assert.deepEqual(s.checkpoints, [462.5]);
  assert.match(s.messages[0], /Background progress.*6s.*63 XP/);
  assert.equal(s.game.backgroundProgress, false);
  assert.equal(s.work.running, false);
});

test('a slow device yields and drains only elapsed background time over frames', () => {
  const s = setup(3);
  s.work.start();
  s.advance(950);
  s.resume();
  assert.equal(s.steps.length, 2);
  for (let i = 0; s.work.running && i < 10; i++) s.frame();
  assert.equal(s.steps.reduce((a, b) => a + b), 950);
  assert.equal(s.checkpoints.length, 1);
});

test('spare time drains a slice between paints without resimulating time or skipping a checkpoint', () => {
  let idle, replayed;
  const s = setup(3, {
    requestIdle(fn) { idle = fn; return 1; },
    cancelIdle() { idle = null; },
    onFinish(ms) { replayed = ms; },
  });
  const flags = [];
  const update = s.game.update.bind(s.game);
  s.game.update = dt => { flags.push(s.game.replayingOnReturn); update(dt); };
  s.work.start();
  s.advance(200);
  s.wake();
  // The previous wake also used 6 ms on this simulated clock.
  s.advance(694);
  s.resume();
  assert.equal(s.work.pending, 500);
  idle({ timeRemaining: () => 5 });
  assert.equal(s.work.pending, 400);
  s.frame();
  assert.equal(s.work.pending, 200);
  idle({ timeRemaining: () => 10 });
  assert.equal(s.work.running, false);
  assert.equal(s.game.replayingOnReturn, false);
  assert.equal(replayed, 700);
  assert.equal(s.steps.reduce((sum, dt) => sum + dt, 0), 900);
  assert.deepEqual(flags, [false, false, ...Array(7).fill(true)]);
  assert.equal(s.checkpoints.length, 1);
});

test('a busy frame yields immediately and a second switch cancels the queued idle callback', () => {
  let idle;
  const s = setup(3, {
    requestIdle(fn) { idle = fn; return 1; },
    cancelIdle() { idle = null; },
  });
  s.work.start();
  s.advance(1000);
  s.resume();
  idle({ timeRemaining: () => 1 });
  assert.equal(s.work.pending, 800);
  s.frame();
  assert.equal(s.work.pending, 600);
  s.leaveAgain();
  assert.equal(idle, null);
  assert.equal(s.game.replayingOnReturn, false);
  s.advance(200);
  s.resume();
  while (s.work.running) s.frame();
  assert.equal(s.steps.reduce((sum, dt) => sum + dt, 0), 1200);
  assert.equal(s.checkpoints.length, 1);
});

test('a replaced character cannot advance or checkpoint, and a finished job leaves the world running', () => {
  const s = setup();
  s.work.start();
  s.advance(1500);
  s.game.replaced = true;
  s.wake();
  assert.deepEqual(s.steps, []);
  assert.deepEqual(s.checkpoints, []);
  const t = setup();
  const next = t.game.update.bind(t.game);
  t.game.update = dt => { next(dt); t.game.player.action = null; };
  t.work.start();
  t.advance(1200);
  t.wake();
  assert.equal(t.steps.length, 12);
  assert.equal(t.work.running, true);
  t.resume();
  assert.equal(t.checkpoints.length, 1);
});

test('an idle character stays in the world but a story or character choice waits for input', () => {
  const { game } = setup();
  game.backgroundEnabled = false;
  assert.equal(hasBackgroundWork(game), false);
  game.backgroundEnabled = true;
  game.story = { scene: { paused: true } };
  assert.equal(hasBackgroundWork(game), false);
  game.story.scene = null;
  game.player.action = null;
  game.pendingClassChoice = true;
  assert.equal(hasBackgroundWork(game), false);
  game.pendingClassChoice = false;
  assert.equal(hasBackgroundWork(game), true);
  game.autoBattle = true;
  assert.equal(hasBackgroundWork(game), true);
  game.autoBattle = false;
  game._farms = [{ crop: 'chilli', growLeft: 4 }];
  assert.equal(hasBackgroundWork(game), true);
});

test('a suspended open tab can recover longer than two minutes without a giant update', () => {
  const s = setup();
  s.work.start();
  s.advance(600_125);
  s.resume();
  assert.equal(s.steps.reduce((sum, dt) => sum + dt, 0), 600_125);
  assert.equal(s.checkpoints.length, 1);
});

test('changing desktops again before replay finishes retains outstanding time exactly once', () => {
  const s = setup(3);
  s.work.start();
  s.advance(950);
  s.resume();
  assert.equal(s.work.pending, 750);
  s.leaveAgain();
  s.advance(500);
  s.resume();
  for (let i = 0; s.work.running && i < 12; i++) s.frame();
  assert.equal(s.steps.reduce((sum, dt) => sum + dt, 0), 1450);
  assert.equal(s.checkpoints.length, 1);
});
