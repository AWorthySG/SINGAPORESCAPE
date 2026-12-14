import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WorkerRecovery } from '../src/core/workerRecovery.js';

function harness() {
  let time = 0;
  const timers = new Map();
  const doc = Object.assign(new EventTarget(), { hidden: false });
  const recovery = new WorkerRecovery({ status: 'idle' }, {
    document: doc,
    performance: { now: () => time },
    setTimeout(fn, ms) { timers.set(fn, time + ms); return fn; },
    clearTimeout(fn) { timers.delete(fn); },
  });
  function hide(hidden) {
    doc.hidden = hidden;
    doc.dispatchEvent(new Event('visibilitychange'));
  }
  function advance(ms) {
    time += ms;
    for (const [fn, due] of timers) if (due <= time) fn();
  }
  return { recovery, timers, hide, advance };
}

test('worker deadlines pause in hidden tabs and cancel cleanly while suspended', () => {
  const { recovery, timers, hide, advance } = harness();
  let expired = 0;
  recovery.watch(5000, () => expired++);
  const cancel = recovery.watch(8000, () => assert.fail('cancelled work expired'));
  const [stale] = timers.keys();
  advance(2000);
  hide(true);
  assert.equal(timers.size, 0);
  assert.equal(recovery.available(), false);
  cancel();
  advance(90000);
  hide(false);
  stale();
  assert.equal(timers.size, 1);
  advance(2999);
  assert.equal(expired, 0);
  advance(1);
  assert.equal(expired, 1);
  hide(true);
  hide(false);
  assert.equal(timers.size, 0);
});

test('retries are on demand, capped, and reset only after a successful reply', () => {
  const { recovery, timers, advance } = harness();
  for (const ms of [5000, 10000, 20000, 40000, 80000, 120000, 120000]) {
    recovery.started();
    recovery.stopped(true);
    assert.equal(recovery.stats.status, 'retry');
    advance(ms - 1);
    assert.equal(recovery.available(), false);
    advance(1);
    assert.equal(recovery.available(), true);
    assert.equal(timers.size, 0);
  }
  recovery.started();
  recovery.succeeded();
  recovery.succeeded();
  assert.equal(recovery.stats.recoveries, 1);
  assert.equal(recovery.stats.failures, 7);
  recovery.stopped(true);
  advance(5000);
  assert.equal(recovery.available(), true);
  recovery.stopped(true, { name: 'SecurityError' });
  advance(600000);
  assert.equal(recovery.stats.status, 'fallback');
  assert.equal(recovery.available(), false);
});

function fakeWorkers(t) {
  const threads = [];
  const replacements = {
    Worker: class {
      constructor() { threads.push(this); }
      postMessage(message) { this.last = message; }
      terminate() { this.terminated = true; }
    },
    document: new EventTarget(),
    OffscreenCanvas: class { transferToImageBitmap() {} },
    ImageBitmap: class {},
  };
  for (const [key, value] of Object.entries(replacements)) {
    const old = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, configurable: true });
    t.after(() => {
      if (old) Object.defineProperty(globalThis, key, old);
      else delete globalThis[key];
    });
  }
  return threads;
}

test('cancelling a world frees painter capacity and closes late images without delivery', async t => {
  const threads = fakeWorkers(t);
  const { requestMapPaint, mapPaintBusy, cancelMapPaint, mapWorkerStats } =
    await import('../src/render/mapWorker.js?retry');
  const world = { width: 16, height: 16, terrain: new Uint8Array(256), objects: [], objectsIn: () => [] };
  const other = { ...world };
  const paint = target => requestMapPaint(target, 0, 0, 16, 16, 8, () => assert.fail('stale paint'));
  for (let n = 0; n < 5; n++) assert.equal(paint(world), true);
  const [thread] = threads, { id } = thread.last;
  assert.equal(paint(other), true);
  assert.equal(mapPaintBusy(), true);
  assert.equal(mapPaintBusy(16, 16, 8, true), false);
  cancelMapPaint(world);
  assert.equal(mapPaintBusy(), false);
  let closed = false;
  thread.onmessage({ data: { id, image: { close() { closed = true; } } } });
  assert.equal(closed, true);
  assert.equal(mapWorkerStats.status, 'active');
  cancelMapPaint(other);
  assert.equal(thread.terminated, true);
  assert.equal(mapWorkerStats.status, 'idle');
});

test('route failures resolve pending callers and stale messages cannot affect a replacement', async t => {
  const threads = fakeWorkers(t);
  const { requestTravel, routeStats } = await import('../src/engine/navigation.js?retry');
  const cfg = { grid: new Uint8Array(1), width: 1, height: 1 };
  const game = { world: { zones: [] }, pathCfg: () => cfg };
  const results = [];
  const send = () => requestTravel(game, {}, result => results.push(result));
  send();
  const [first] = threads;
  first.onerror();
  send();
  assert.deepEqual(results, [null, null]);
  assert.equal(threads.length, 1);
  routeStats.retryAt = 0;
  send();
  const second = threads[1];
  assert.ok(second.last.grid);
  first.onerror();
  second.onmessage({ data: { id: second.last.id, result: [] } });
  assert.deepEqual(results, [null, null, []]);
  assert.equal(routeStats.recoveries, 1);
  second.onerror(); // retire the idle worker and its timer
});
