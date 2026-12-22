import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IDLE_DELAY_MS, MAX_FRAME_DELTA_MS, LoopController } from '../src/core/loop-controller.js';

function harness(options = {}) {
  let time = 1000;
  let nextId = 1;
  let focused = true;
  const rafs = new Map();
  const timers = new Map();
  const drawn = [];
  const win = new EventTarget();
  const doc = Object.assign(new EventTarget(), {
    hidden: false,
    visibilityState: 'visible',
    hasFocus: () => focused,
  });
  const loop = new LoopController({
    win,
    doc,
    now: () => time,
    requestFrame(callback) {
      const id = nextId++;
      rafs.set(id, callback);
      return id;
    },
    cancelFrame: (id) => rafs.delete(id),
    setTimer(callback, delay) {
      const id = nextId++;
      timers.set(id, { id, callback, at: time + Math.max(delay, 0) });
      return id;
    },
    clearTimer: (id) => timers.delete(id),
    onFrame: (...args) => drawn.push(args),
    wantsFrame: () => true,
    ...options,
  });

  function advance(ms) {
    const target = time + ms;
    for (let jobs = 0; jobs < 100; jobs++) {
      const next = [...timers.values()].sort((a, b) => a.at - b.at)[0];
      if (!next || next.at > target) {
        time = target;
        return;
      }
      time = next.at;
      timers.delete(next.id);
      next.callback();
    }
    assert.fail('the loop scheduled too many timers during one clock advance');
  }

  function frame(ms = 20) {
    advance(ms);
    for (const id of [...rafs.keys()]) {
      const callback = rafs.get(id);
      rafs.delete(id);
      callback?.(time);
    }
  }

  function show(visible) {
    doc.hidden = !visible;
    doc.visibilityState = visible ? 'visible' : 'hidden';
    doc.dispatchEvent(new Event('visibilitychange'));
  }

  function focus(value) {
    focused = value;
    win.dispatchEvent(new Event(value ? 'focus' : 'blur'));
  }

  return { loop, drawn, win, doc, rafs, advance, frame, show, focus };
}

test('a trusted desktop press recovers a missed focus event only in a focused document', () => {
  const { loop, focus, doc } = harness();
  loop.start();
  focus(false);
  loop._input({ type: 'pointerdown', isTrusted: true });
  assert.equal(loop.active, false);
  doc.hasFocus = () => true;
  loop._input({ type: 'pointermove', isTrusted: true });
  assert.equal(loop.active, false);
  loop._input({ type: 'pointerdown', isTrusted: true });
  assert.equal(loop.active, true);
  loop.stop();
});

test('showing a hidden game does not wake it until its window also has focus', () => {
  const transitions = [];
  const { loop, drawn, frame, show, focus } = harness({
    onPause: () => transitions.push('pause'),
    onResume: () => transitions.push('resume'),
  });
  loop.start();
  frame();
  transitions.length = 0;
  const before = drawn.length;
  assert.equal(loop.active, true);

  show(false);
  assert.equal(loop.reason, 'hidden');
  focus(false);
  loop.invalidate();
  frame();
  show(true);
  assert.equal(loop.reason, 'blur');
  assert.equal(loop.active, false);
  frame();
  assert.equal(drawn.length, before);
  assert.deepEqual(transitions, ['pause']);

  focus(true);
  frame();
  assert.equal(loop.reason, null);
  assert.equal(loop.active, true);
  assert.equal(drawn.length, before + 1);
  assert.deepEqual(transitions, ['pause', 'resume']);
});

test('a single background session spans blur and hide, and ends even on pagehide while hidden', () => {
  const changes = [];
  const { loop, focus, show, win, advance } = harness({ onBackgroundChange: on => changes.push(on) });
  loop.start();
  focus(false);
  show(false);
  win.dispatchEvent(new Event('pagehide'));
  assert.deepEqual(changes, [true, false]);
  win.dispatchEvent(new Event('pageshow'));
  show(true);
  focus(true);
  advance(IDLE_DELAY_MS);
  assert.deepEqual(changes, [true, false, true, false, true], 'idle sleep keeps the simulation running');
  focus(false);
  loop.stop();
  assert.deepEqual(changes.slice(-2), [true, false]);
});

test('browser freeze and back/forward cache keep one continuous background interval', () => {
  const changes = [];
  const { loop, show, win, doc } = harness({ onBackgroundChange: on => changes.push(on) });
  loop.start();
  show(false);
  win.dispatchEvent(Object.assign(new Event('pagehide'), { persisted: true }));
  doc.dispatchEvent(new Event('freeze'));
  doc.dispatchEvent(new Event('resume'));
  win.dispatchEvent(new Event('pageshow'));
  assert.deepEqual(changes, [true]);
  show(true);
  assert.deepEqual(changes, [true, false]);
});

test('activity resets the one-minute idle deadline and wakes an idle game', () => {
  const { loop, drawn, advance, frame, win } = harness();
  loop.start();
  advance(IDLE_DELAY_MS - 1);
  win.dispatchEvent(new Event('keydown'));
  const pressed = loop.now();
  assert.equal(loop.lastInputAt, pressed);
  advance(IDLE_DELAY_MS - 1);
  assert.equal(loop.active, true);

  advance(1);
  assert.equal(loop.reason, 'idle');
  assert.equal(loop.active, false);
  const before = drawn.length;
  frame();
  assert.equal(drawn.length, before);

  win.dispatchEvent(new Event('pointermove'));
  assert.equal(loop.active, true);
  assert.equal(loop.reason, null);
  assert.equal(loop.lastInputAt, loop.now(), 'the wake input uses the same clock as frames');
  loop.noteActivity();
  assert.ok(loop.lastInputAt > pressed);
  frame();
  assert.equal(drawn.length, before + 1);
});

test('ongoing gameplay defers idle sleep until a minute after its last activity', () => {
  const { loop, drawn, advance, frame } = harness();
  let ticks = 0;
  loop.start();
  loop.setInterval(() => ticks++, IDLE_DELAY_MS / 2);
  for (let i = 0; i < 5; i++) {
    frame(IDLE_DELAY_MS / 2);
    loop.noteActivity();
  }
  assert.equal(drawn.length, 5);
  assert.equal(ticks, 5);
  assert.equal(loop.active, true);

  advance(IDLE_DELAY_MS - 1);
  assert.equal(loop.active, true);
  advance(1);
  assert.equal(loop.reason, 'idle');
  loop.noteActivity();
  assert.equal(loop.active, false);
});

test('gameplay activity cannot wake a hidden or unfocused game', () => {
  const { loop, drawn, frame, show, focus } = harness();
  loop.start();
  frame();
  loop.noteActivity();
  focus(false);
  assert.equal(loop.reason, 'blur');
  loop.noteActivity();
  show(false);
  focus(true);
  loop.noteActivity();
  frame(IDLE_DELAY_MS);
  assert.equal(loop.reason, 'hidden');
  assert.equal(drawn.length, 1);

  show(true);
  frame();
  assert.equal(loop.active, true);
  assert.equal(drawn.at(-1)[1], 0);
});

test('the game clock excludes time spent away and frame delta is bounded on return', () => {
  const { loop, drawn, frame, show, advance } = harness();
  loop.start();
  frame();
  assert.equal(drawn[0][1], 0);
  frame(25);
  assert.equal(drawn[1][1], 25);

  show(false);
  const frozen = loop.now();
  advance(5000);
  assert.equal(loop.now(), frozen);
  show(true);
  assert.equal(loop.now(), frozen);
  frame(20);
  const [resumedAt, resumedDelta] = drawn.at(-1);
  assert.equal(resumedAt, frozen + 20);
  assert.equal(resumedDelta, 0);

  frame(MAX_FRAME_DELTA_MS + 50);
  assert.equal(drawn.at(-1)[1], MAX_FRAME_DELTA_MS);
});

test('a quiet active scene can sleep until it is explicitly invalidated', () => {
  const { loop, drawn, frame, rafs } = harness({ wantsFrame: () => false });
  loop.start();
  loop.invalidate();
  frame();
  assert.equal(drawn.length, 1);
  assert.equal(rafs.size, 0);

  frame(100);
  assert.equal(drawn.length, 1);
  assert.equal(loop.active, true);
  loop.invalidate();
  loop.invalidate();
  frame();
  assert.equal(drawn.length, 2);
  assert.equal(rafs.size, 0);
});

test('game timers finish after their remaining active time and can be cancelled', () => {
  const { loop, show, advance } = harness();
  const fired = [];
  loop.start();
  loop.setTimeout(() => fired.push('kept'), 100);
  const cancelled = loop.setTimeout(() => fired.push('cancelled'), 90);
  advance(45);
  show(false);
  loop.clearTimer(cancelled);
  advance(5000);
  assert.deepEqual(fired, []);
  show(true);
  advance(54);
  assert.deepEqual(fired, []);
  advance(1);
  assert.deepEqual(fired, ['kept']);
});

test('fast displays are capped near 60 draws per second and stop releases the loop', () => {
  const { loop, drawn, focus, frame, rafs, win } = harness();
  loop.start();
  for (let i = 0; i < 60; i++) frame(4);
  assert.ok(drawn.length >= 8 && drawn.length <= 15, `drew ${drawn.length} frames over 240 ms`);

  loop.stop();
  const count = drawn.length;
  focus(false);
  focus(true);
  win.dispatchEvent(new Event('pointerdown'));
  frame();
  assert.equal(loop.active, false);
  assert.equal(loop.reason, 'stopped');
  assert.equal(rafs.size, 0);
  assert.equal(drawn.length, count);
});
