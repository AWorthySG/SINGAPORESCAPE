import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeAuthHandler, makeSaveHandler } from '../api/_lib/accounts.js';
import { signToken } from '../api/_lib/security.js';
import { keys, memoryStore } from '../api/_lib/store.js';
import { SAVE_KEY } from '../src/config.js';
import { ACCOUNT_KEY, CloudApi, CloudSync } from '../src/game/cloud.js';
import { ACCOUNT_OWNER_KEY, SYNC_KEY } from '../src/game/accountsave.js';
import { savesAreSuppressed, suppressSaves } from '../src/game/save.js';

const character = (savedAt, name = 'First hero') => JSON.stringify({
  version: 1, savedAt, player: { name }, skills: {}, inventory: [], jobClass: 'rogue',
});

// Exercise the client and real account routes together without external requests.
async function fixture(t) {
  const prior = globalThis.localStorage;
  t.after(() => { globalThis.localStorage = prior; suppressSaves(false); });
  const now = () => 1_800_000_000_000;
  const store = memoryStore(now), secret = 'character-reset-client-test';
  const deps = () => ({ store, secret, now });
  const auth = makeAuthHandler(deps), save = makeSaveHandler(deps);
  const user = { username: 'player', ver: 1 };
  await store.set(keys.user(user.username), JSON.stringify(user));
  const token = signToken(user.username, user.ver, secret, now());
  const calls = [];
  const api = new CloudApi({ fetchImpl: async (url, { method, body, headers }) => {
    calls.push(method + ' ' + url);
    const req = { method, body, url, headers: { host: 'game.test', origin: 'https://game.test', authorization: headers.Authorization } };
    const res = { headers: {}, setHeader(key, value) { this.headers[key] = value; }, end(text) { this.text = text; } };
    await (url === 'api/auth' ? auth : save)(req, res);
    return new Response(res.text, { status: res.statusCode, headers: res.headers });
  } });
  let reloads = 0;
  function openDevice(values) {
    // A new document starts with saving enabled.
    suppressSaves(false);
    globalThis.localStorage = {
      getItem: key => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, String(value)),
      removeItem: key => values.delete(key),
    };
    return new CloudSync({ api, now, reload: () => { reloads++; } });
  }
  const device = new Map([[ACCOUNT_KEY, JSON.stringify({ username: 'player', token })], [SAVE_KEY, character(100)]]);
  const sync = openDevice(device);
  assert.equal(await sync.boot(), true);
  assert.equal(sync.last.rev, 1);
  return { sync, api, calls, device, openDevice, store, reloads: () => reloads,
    cloud: () => store.get(keys.data(user.username)) };
}

test('restart keeps the login, opens an empty save, then syncs the next character', async t => {
  const { sync, api, device, openDevice, reloads, cloud } = await fixture(t);
  const login = device.get(ACCOUNT_KEY);
  const pending = sync.deleteCharacter();
  assert.equal(savesAreSuppressed(), true);
  assert.equal(await sync.uploadNow(), false);
  assert.equal(await sync.flushOnLeave(), false);
  assert.equal(await pending, null);
  assert.equal(reloads(), 1);
  assert.equal(device.get(ACCOUNT_KEY), login);
  assert.equal(device.has(SAVE_KEY), false);
  assert.equal(await cloud(), 'null');
  assert.equal(savesAreSuppressed(), true, 'the old page cannot save on exit');

  const fresh = openDevice(device);
  assert.equal(await fresh.boot(), true);
  assert.equal(fresh.localSave(), null);
  assert.deepEqual(fresh.last, { user: 'player', rev: 2, savedAt: 0 });
  device.set(SAVE_KEY, character(200, 'Next hero'));
  assert.equal(await fresh.sync(), 'upload');
  assert.equal(fresh.last.rev, 3);
  assert.equal(await cloud(), character(200, 'Next hero'));
  assert.equal((await api.call('save', { token: fresh.account.token })).data.deleted, undefined);
});

test('another device clears its unchanged copy and asks about unsynced progress', async t => {
  const { sync, device, openDevice, cloud } = await fixture(t);
  const unchanged = new Map(device), played = new Map(device);
  played.set(SAVE_KEY, character(150));
  assert.equal(await sync.deleteCharacter(), null);
  const idle = openDevice(unchanged);
  assert.equal(await idle.boot(), true);
  assert.equal(unchanged.has(SAVE_KEY), false);
  assert.equal(savesAreSuppressed(), false);

  const offline = openDevice(played);
  assert.equal(await offline.boot(), false);
  assert.equal(offline.choice.cloud.deleted, true);
  assert.equal(played.get(SAVE_KEY), character(150));
  assert.equal(offline.tick(), false);
  assert.equal(await offline.takeCloud(), true);
  assert.equal(played.has(SAVE_KEY), false);
  assert.equal(await cloud(), 'null');
});

test('a running device must explicitly choose to restore its local character after a reset', async t => {
  const { sync, device, openDevice, cloud } = await fixture(t);
  const played = new Map(device);
  const other = openDevice(played);
  assert.equal(await other.boot(), true);
  openDevice(device);
  assert.equal(await sync.deleteCharacter(), null);
  openDevice(played);
  played.set(SAVE_KEY, character(150));
  assert.equal(await other.uploadNow(), false);
  assert.equal(other.choice.cloud.deleted, true);
  assert.equal(await cloud(), 'null');
  assert.equal(await other.keepDevice(), true);
  assert.equal(await cloud(), character(150));
});

test('a lost deletion reply is confirmed with a read, never a second delete', async t => {
  const { sync, api, calls, device, cloud } = await fixture(t);
  const send = api.fetch;
  api.fetch = async (url, opts) => {
    const response = await send(url, opts);
    if (opts.method === 'DELETE') throw new TypeError('Response lost');
    return response;
  };
  assert.equal(await sync.deleteCharacter(), null);
  assert.deepEqual(calls.slice(2), ['DELETE api/save', 'GET api/save?meta=1']);
  assert.equal(device.has(SAVE_KEY), false);
  assert.equal(await cloud(), 'null');
});

test('an offline failure or a newer cloud revision cannot erase either save', async t => {
  const { sync, api, device, store, cloud, reloads } = await fixture(t);
  const send = api.fetch;
  api.fetch = async () => { throw new TypeError('Offline'); };
  assert.ok(await sync.deleteCharacter());
  assert.equal(savesAreSuppressed(), false);
  assert.equal(device.get(SAVE_KEY), character(100));
  assert.equal(await cloud(), character(100));
  api.fetch = async (url, opts) => {
    if (opts.method === 'DELETE') await store.saveCas('player', 1, '{"rev":2}', character(200));
    return send(url, opts);
  };
  assert.ok(await sync.deleteCharacter());
  assert.equal(savesAreSuppressed(), false);
  assert.equal(device.get(SAVE_KEY), character(100));
  assert.equal(await cloud(), character(200));
  assert.equal(reloads(), 0);
});

test('a reset racing a cloud download cannot silently discard unsynced XP', async t => {
  const { sync, device, store } = await fixture(t);
  device.set(SAVE_KEY, character(150));
  sync.choice = { local: sync.localSave().summary, cloud: { rev: 1 } };
  await store.saveCas('player', 1, '{"rev":2,"deleted":true}', 'null');
  assert.equal(await sync.takeCloud(), false);
  assert.equal(sync.choice.cloud.deleted, true);
  assert.equal(device.get(SAVE_KEY), character(150));
});

test('a late success cannot clear a different account opened in another tab', async t => {
  const { sync, api, device, reloads } = await fixture(t);
  const send = api.fetch;
  api.fetch = async (url, opts) => {
    const response = await send(url, opts);
    device.set(ACCOUNT_KEY, JSON.stringify({ username: 'other', token: 'another-token' }));
    device.set(ACCOUNT_OWNER_KEY, 'other');
    device.set(SYNC_KEY, JSON.stringify({ user: 'other', rev: 4, savedAt: 300 }));
    device.set(SAVE_KEY, character(300, 'Another account'));
    return response;
  };
  assert.ok(await sync.deleteCharacter());
  assert.equal(device.get(SAVE_KEY), character(300, 'Another account'));
  assert.equal(JSON.parse(device.get(SYNC_KEY)).rev, 4);
  assert.equal(reloads(), 0);
});
