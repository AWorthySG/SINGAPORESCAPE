import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { SAVE_KEY } from '../src/config.js';
import { ACCOUNT_OWNER_KEY, SYNC_KEY } from '../src/game/accountsave.js';
import { CloudSync, ACCOUNT_KEY } from '../src/game/cloud.js';
import { autosave, saveGame, saveSwitchCheckpoint, snapshot, suppressSaves, switchSavePending } from '../src/game/save.js';

function install(t, key, value) {
  const original = Object.getOwnPropertyDescriptor(globalThis, key);
  Object.defineProperty(globalThis, key, { configurable: true, writable: true, value });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, key, original);
    else delete globalThis[key];
  });
}

function session(t) {
  const data = new Map([
    [ACCOUNT_OWNER_KEY, 'mei'],
    [ACCOUNT_KEY, JSON.stringify({ username: 'mei', token: 'a' })],
    [SYNC_KEY, JSON.stringify({ user: 'mei', rev: 1, savedAt: 1 })],
  ]);
  install(t, 'localStorage', {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: key => data.delete(key),
  });
  const game = new Game({ wildTrees: false });
  Object.assign(game, { jobClass: 'rogue', pendingStyleChoice: false, ownsDeviceSave: () => true });
  t.after(() => { suppressSaves(); suppressSaves(false); });
  return { game, data, read: () => JSON.parse(data.get(SAVE_KEY)) };
}

test('a timeout and a second worker failure keep progress safe, then a good save resets the retry delay', t => {
  const { game, data, read } = session(t);
  const reports = [], workers = [];
  let now = 100, idle, timeout;
  game.performanceStats = { saveWorker: (...args) => reports.push(args) };
  const timer = globalThis.setTimeout;
  install(t, 'setTimeout', (fn, ms, ...args) => {
    if (ms !== 2500) return timer(fn, ms, ...args);
    timeout = fn;
  });
  install(t, 'performance', { now: () => now });
  install(t, 'navigator', {});
  install(t, 'window', {
    setTimeout, clearTimeout, requestIdleCallback(fn) { idle = fn; return 1; }, cancelIdleCallback() {},
  });
  install(t, 'Worker', class {
    constructor() { workers.push(this); }
    postMessage(message) { this.message = structuredClone(message); }
    terminate() { this.stopped = true; }
  });
  function save(at) {
    game.playMs = now = at;
    autosave(game, false);
    idle({ didTimeout: true });
  }
  assert.equal(saveGame(game), true);
  save(200);
  const late = workers[0].onmessage;
  game.playMs = now = 2700;
  timeout();
  assert.equal(read().playMs, 2700);
  assert.equal(workers[0].stopped, true);
  assert.deepEqual(reports.at(-1), ['retry', 5000]);
  save(7500);
  assert.equal(read().playMs, 7500);
  assert.equal(workers.length, 1);
  save(7700);
  workers[1].onerror();
  assert.deepEqual(reports.at(-1), ['retry', 10000]);
  assert.equal(read().playMs, 7700);
  save(17700);
  const worker = workers[2], { id, data: payload } = worker.message;
  worker.onmessage({ data: { id, raw: JSON.stringify(payload) } });
  late({ data: { id: workers[0].message.id, raw: '{}' } });
  assert.equal(read().playMs, 17700);
  assert.deepEqual(reports.at(-1), ['recovered', 0]);
  save(18000);
  assert.deepEqual(worker.message.reuse, { id, keys: ['bank', 'inventory'] });
  // Another tab replaced the save while this worker was busy.
  data.set(SAVE_KEY, '{"newer":true}');
  worker.onmessageerror();
  assert.deepEqual(reports.at(-1), ['retry', 5000]);
  assert.deepEqual(read(), { newer: true });
});

test('internal checkpoints reuse unchanged slots and still see direct edits, swaps and quality changes', t => {
  const { game, read } = session(t);
  game.inventory.slots = [{ id: 'coins', qty: 4 }, null];
  game.bank.items = [{ id: 'bronze_sword', qty: 1, q: 'fine' }];
  const inventory = t.mock.method(game.inventory, 'serialize');
  const bank = t.mock.method(game.bank, 'serialize');
  assert.equal(saveGame(game), true);
  assert.equal(saveGame(game), true);
  assert.equal(inventory.mock.callCount(), 1);
  assert.equal(bank.mock.callCount(), 1);
  game.inventory.slots[0].qty++;
  game.inventory.slots.reverse();
  game.bank.items[0].q = 'epic';
  assert.equal(saveGame(game), true);
  assert.equal(inventory.mock.callCount(), 2);
  assert.equal(bank.mock.callCount(), 2);
  const outside = snapshot(game);
  outside.inventory[1].qty = 99;
  outside.bank[0].q = 'fine';
  assert.equal(saveGame(game), true);
  assert.deepEqual(read().inventory, game.inventory.slots);
  assert.deepEqual(read().bank, game.bank.items);
});

test('the cloud timer avoids reading a large save during cooldown', t => {
  session(t);
  const sync = new CloudSync({ now: () => 30000 });
  sync._lastTry = 1000;
  sync.status = 'synced';
  const reads = t.mock.method(localStorage, 'getItem');
  assert.equal(sync.tick(), false);
  assert.equal(reads.mock.calls.some(call => call.arguments[0] === SAVE_KEY), false);
});

function switching(t) {
  const sessionState = session(t);
  const workers = [];
  let runIdle;
  install(t, 'performance', { now: () => 1000000 });
  install(t, 'navigator', {});
  install(t, 'window', {
    setTimeout, clearTimeout,
    requestIdleCallback(fn) { runIdle = fn; return 1; },
    cancelIdleCallback() { runIdle = null; },
  });
  install(t, 'Worker', class {
    constructor() { workers.push(this); }
    postMessage(message) { this.message = structuredClone(message); }
    terminate() { this.stopped = true; }
  });
  assert.equal(saveGame(sessionState.game), true);
  return { ...sessionState, workers, commitIdle: () => runIdle({ didTimeout: true }) };
}

test('an emergency save supersedes a blur worker and the return snapshot reads the latest progress', t => {
  const { game, read, data, workers, commitIdle } = switching(t);
  let uploads = 0;
  game.playMs = 10;
  saveSwitchCheckpoint(game, { blur: true, afterSave: () => uploads++ });
  const [first] = workers;
  const late = first.onmessage;
  assert.equal(switchSavePending(game), true);
  game.playMs = 20;
  assert.equal(saveGame(game), true);
  assert.equal(switchSavePending(game), false);
  late({ data: { id: first.message.id, raw: JSON.stringify(first.message.data) } });
  assert.equal(read().playMs, 20);
  assert.equal(uploads, 0);
  saveSwitchCheckpoint(game);
  assert.equal(workers.length, 1);
  game.playMs = 30;
  commitIdle();
  const second = workers[1];
  assert.equal(second.message.data.playMs, 30);
  data.set(ACCOUNT_OWNER_KEY, 'another-player');
  second.onmessage({ data: { id: second.message.id, raw: JSON.stringify(second.message.data) } });
  assert.equal(read().playMs, 20);
});

test('worker checkpoints reuse exact milestone and discovery lists and detect same-size replacements', async t => {
  const { game, workers, read } = switching(t);
  const ids = Array.from({ length: 64 }, (_, i) => 'entry-' + i);
  game.achievements = new Set(ids);
  game.discovery.items = new Set(ids);
  let reply;
  install(t, 'self', { postMessage(message) { reply = message; } });
  install(t, 'indexedDB', undefined);
  await import('../workers/save-checkpoint.js?switch');
  async function publish() {
    saveSwitchCheckpoint(game, { blur: true });
    const [worker] = workers;
    await self.onmessage({ data: worker.message });
    worker.onmessage({ data: reply });
    return worker.message;
  }
  const first = await publish();
  const repeated = await publish();
  assert.equal(repeated.reuse.id, first.id);
  assert.ok(repeated.reuse.keys.includes('achievements'));
  assert.ok(repeated.reuse.keys.includes('discovery'));
  assert.deepEqual(read().discovery, game.discovery.serialize());
  game.achievements.delete(ids[0]);
  game.achievements.add('new-achievement');
  game.discovery.items = new Set([...game.discovery.items].filter(id => id !== ids[0]).concat('new-item'));
  const latest = await publish();
  assert.ok(!latest.reuse.keys.includes('achievements'));
  assert.ok(!latest.reuse.keys.includes('discovery'));
  assert.deepEqual(read().achievements, [...game.achievements]);
  assert.deepEqual(read().discovery, game.discovery.serialize());
});
