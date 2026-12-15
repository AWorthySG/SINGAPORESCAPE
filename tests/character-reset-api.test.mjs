import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeAuthHandler, makeSaveHandler, LIMITS } from '../api/_lib/accounts.js';
import { keys, memoryStore } from '../api/_lib/store.js';
import { signToken } from '../api/_lib/security.js';

const reset = baseRev => ({ baseRev, confirm: 'delete-character' });
const character = { version: 1, player: { name: 'Old hero' }, savedAt: 123 };

async function fixture() {
  const now = () => 1_800_000_000_000;
  const store = memoryStore(now);
  const secret = 'character-reset-test-only';
  const deps = () => ({ store, secret, now });
  const save = makeSaveHandler(deps), auth = makeAuthHandler(deps);
  const user = { username: 'player', ver: 1 };
  await store.set(keys.user(user.username), JSON.stringify(user));
  const token = signToken(user.username, user.ver, secret, now());
  async function request(method, body, headers = {}, url = '/api/save') {
    const req = { method, url, body, headers: {
      host: 'game.test', origin: 'https://game.test', authorization: 'Bearer ' + token, ...headers,
    } };
    const res = { setHeader() {}, end(text) { this.json = JSON.parse(text); } };
    await (url === '/api/auth' ? auth : save)(req, res);
    return { status: res.statusCode, ...res.json };
  }
  return { store, request };
}

test('a character reset replaces both data and summary but keeps the login and revision history', async () => {
  const { store, request } = await fixture();
  await store.saveCas('other', 0, '{"rev":1}', JSON.stringify(character));
  await request('PUT', { baseRev: 0, save: character, summary: { name: 'Old hero' } });
  assert.deepEqual(await request('DELETE', reset(1)), { status: 200, rev: 2, deleted: true });
  assert.equal(await store.get(keys.data('player')), 'null');
  assert.equal(await store.get(keys.data('other')), JSON.stringify(character));
  const full = await request('GET');
  const meta = await request('GET', undefined, {}, '/api/save?meta=1');
  const me = await request('POST', { action: 'me', includeSaveHead: true }, {}, '/api/auth');
  assert.equal(me.username, 'player');
  for (const h of [full, meta, me.head]) {
    assert.deepEqual([h.rev, h.deleted, h.summary, h.size], [2, true, null, 0]);
  }
  assert.equal(full.save, null);
  for (const stale of [await request('PUT', { baseRev: 1, save: character }), await request('DELETE', reset(1))]) {
    assert.deepEqual([stale.status, stale.rev, stale.deleted], [409, 2, true]);
  }
  const next = { ...character, player: { name: 'New hero' }, savedAt: 456 };
  assert.equal((await request('PUT', { baseRev: 2, save: next })).rev, 3);
  const current = await request('GET');
  assert.equal(current.deleted, undefined);
  assert.deepEqual(current.save, next);
});

test('character deletion requires authentication, origin, confirmation and the exact numeric revision', async () => {
  const { store, request } = await fixture();
  await request('PUT', { baseRev: 0, save: character });
  assert.equal((await request('DELETE', reset(1), { authorization: '' })).status, 401);
  assert.equal((await request('DELETE', reset(1), { origin: 'https://other.test' })).status, 403);
  for (const invalid of [undefined, { baseRev: 1 }, { baseRev: 1, confirm: true },
    reset(undefined), reset(null), reset('1'), reset(false), reset(-1), reset(1.5), reset(Number.MAX_SAFE_INTEGER)]) {
    assert.equal((await request('DELETE', invalid)).status, 400);
  }
  assert.equal((await request('DELETE', reset(0))).status, 409);
  await store.set(keys.limit('saveUser', 'player'), String(LIMITS.saveUser[0]));
  assert.equal((await request('DELETE', reset(1))).status, 429);
  assert.deepEqual((await request('GET')).save, character);
});

test('a server handoff before or during a deletion blocks it', async () => {
  const { store, request } = await fixture();
  const cas = store.saveCas;
  store.saveCas = async (...args) => {
    // Another caller wins after the API read the head and before the reset writes.
    await cas('player', 0, JSON.stringify({ rev: 1, away: { session: 'running' } }), JSON.stringify(character));
    return cas(...args);
  };
  const race = await request('DELETE', reset(0));
  assert.deepEqual([race.status, race.rev, race.parked], [409, 1, 'running']);
  store.saveCas = cas;
  const parked = await request('DELETE', reset(1));
  assert.deepEqual([parked.status, parked.parked], [409, 'running']);
  assert.deepEqual((await request('GET')).save, character);
});

test('a restart before the first upload blocks delayed initial uploads', async () => {
  const { request } = await fixture();
  assert.deepEqual(await request('DELETE', reset(0)), { status: 200, rev: 1, deleted: true });
  assert.equal((await request('PUT', { baseRev: 0, save: character })).status, 409);
  assert.equal((await request('GET')).save, null);
});
