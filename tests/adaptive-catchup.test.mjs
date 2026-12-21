import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BackgroundProgress } from '../src/game/background.js';
import { Character } from '../src/game/character.js';
import { Game } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';

test('returning to a busy window shrinks replay slices and yields to input without losing elapsed time', () => {
  let cpu = 0, frame, input = false, elapsed = 0;
  const stops = [];
  const game = {
    backgroundEnabled: true, player: { alive: true }, skills: { xp: {} },
    update(dt) { cpu++; elapsed += dt; },
  };
  const progress = new BackgroundProgress(game, {
    loop: { active: true, now: () => 100, requestFrame(fn) { frame = fn; return 1; }, cancelFrame() {} },
    canPlay: () => true, now: () => 2350, budgetNow: () => cpu, inputPending: () => input,
    setTimer: () => 1, clearTimer() {}, requestIdle: null,
    checkpoint() { stops.push(elapsed); }, onFinish() { stops.push('done'); },
  });
  progress.start(0);
  progress.leave();
  assert.equal(elapsed, 600);
  frame(140);  // delayed paint
  assert.equal(elapsed, 900);
  frame(156);  // gradually reclaim headroom
  assert.equal(elapsed, 1300);
  input = true;
  frame(172);
  assert.equal(elapsed, 1400);
  input = false;
  for (let stamp = 188; progress.running && stamp < 400; stamp += 16) frame(stamp);
  assert.deepEqual(stops, [2350, 'done']);
});

test('fast catch-up earns exactly the same rewards in fewer frames and still yields to input', () => {
  function replay(fast) {
    let cpu = 0, frame, frames = 0, input = false, reported, checkpoint, activity = 0;
    const steps = [];
    const game = {
      backgroundEnabled: true, player: { alive: true }, skills: { xp: { fishing: 0 } },
      update(dt) { cpu++; steps.push(dt); this.skills.xp.fishing += dt; },
      msg() {},
    };
    const loop = {
      active: true, now: () => 0, noteActivity() { activity++; },
      requestFrame(fn) { frame = fn; return 1; }, cancelFrame() { frame = null; },
    };
    const work = new BackgroundProgress(game, {
      loop, canPlay: () => true, now: () => 20175, budgetNow: () => cpu, inputPending: () => input,
      setTimer: () => 1, clearTimer() {}, requestIdle: null,
      checkpoint() { checkpoint = game.skills.xp.fishing; }, onFinish(ms) { reported = ms; },
    });
    work.start(0);
    assert.equal(work.setFast(true), false, 'no acceleration in the background');
    work.leave();
    assert.equal(work.setFast(fast), fast);
    const paint = () => frame(++frames * 16);
    paint();
    const before = steps.length;
    input = true;
    paint();
    assert.equal(steps.length, before + 1, 'yield after one step for pending input');
    input = false;
    while (work.running && frames < 100) paint();
    assert.equal(activity, frames, 'a long replay stays active');
    assert.equal(work.running, false);
    assert.equal(work.fast, false);
    assert.equal(reported, 20175);
    assert.equal(checkpoint, reported);
    return { steps, frames };
  }
  const normal = replay(false), fast = replay(true);
  assert.deepEqual(fast.steps, normal.steps);
  assert.ok(fast.frames < normal.frames);
});

test('switching away clears fast mode and skipping keeps only the time already processed', () => {
  let cpu = 0, frame, earned = 0;
  const writes = [];
  const game = {
    backgroundEnabled: true, player: { alive: true }, skills: { xp: {} },
    update(dt) { cpu++; earned += dt; }, msg() {},
  };
  const loop = {
    active: true, now: () => 0, requestFrame(fn) { frame = fn; return 1; }, cancelFrame() { frame = null; },
  };
  const work = new BackgroundProgress(game, {
    loop, canPlay: () => true, now: () => 30000, budgetNow: () => cpu,
    setTimer: () => 1, clearTimer() {}, requestIdle: null,
    checkpoint() { writes.push(earned); }, onFinish() {},
  });
  work.start(0);
  work.leave();
  work.setFast(true);
  frame(16);
  work.setFast(false);
  const before = earned;
  frame(32);
  assert.equal(earned - before, 600, 'normal frame budget restored immediately');
  work.setFast(true);
  loop.active = false;
  work.start();
  assert.equal(work.fast, false);
  assert.equal(frame, null);
  loop.active = true;
  work.leave();
  assert.equal(earned + work.pending, 30000);
  assert.ok(work.pending > 0);
  work.finish();
  assert.deepEqual(writes, [earned]);
  assert.equal(frame, null);
});

test('a quiet gather reuses only resting bodies and stops at ticks, combat or a timed expiry', () => {
  const npc = () => Object.assign(new Character(5, 6), { update: NPC.prototype.update, alive: true, _offOn: true });
  const still = npc(), walking = npc(), dying = npc(), casting = npc();
  walking.path = [{ x: 5, y: 7 }];
  dying.alive = false;
  dying.deathT = 420;
  casting.castT = 100;
  const all = [still, walking, dying, casting];
  const state = {
    tickAcc: 0, tickCount: 3, player: { alive: true, action: { type: 'mine' }, path: [] },
    story: {}, cine: {}, potions: {},
  };
  const batch = { actors: [], remaining: 1000 };
  const index = { foreign: [], attackerCount: () => 0 };
  const actors = () => Game.prototype._gatherReplayActors.call(state, batch, all, index, 100);
  assert.deepEqual(actors(), [walking, dying, casting]);
  state.tickAcc = 500;
  assert.equal(actors(), all);
  state.tickAcc = 0;
  state.tickCount++;
  still.swing = 40;
  assert.deepEqual(actors(), all);
  still.swing = 0;
  state.player.action = { type: 'attack' };
  assert.equal(actors(), all);
  state.player.action = { type: 'fish' };
  state.potions.healing = 120;
  assert.equal(actors(), all);
});
