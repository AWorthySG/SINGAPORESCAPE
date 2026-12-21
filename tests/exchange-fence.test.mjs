import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeSaveHandler, makeAuthHandler } from '../api/_lib/accounts.js';
import { keys, memoryStore } from '../api/_lib/store.js';
import { signToken } from '../api/_lib/security.js';
import { CloudSync, decideSync, saveSummary } from '../src/game/cloud.js';
import { Game } from '../src/game/game.js';
import { advanceAway } from '../src/game/away.js';
import { snapshot } from '../src/game/save.js';

const tradeSeal = 'a'.repeat(32);
const receipt = {
  id: 'a0f54c4a-a291-4314-a247-80cd339e7397', at: 1700000000000, name: 'Myna',
  sent: [{ source: 'bank', id: 'coins', qty: 55 }], received: [{ source: 'bag', id: 'logs', qty: 2 }],
  dest: 'bank',
};

async function account() {
  const now = () => receipt.at + 1000;
  const store = memoryStore(now);
  const secret = 'test-secret-for-exchange-persistence';
  const deps = () => ({ now, store, secret });
  const save = makeSaveHandler(deps);
  const auth = makeAuthHandler(deps);
  const token = signToken('hana', 1, secret, now());
  await store.set(keys.user('hana'), JSON.stringify({ username: 'hana', ver: 1 }));
  async function call(method, body) {
    const req = { method, body, headers: { authorization: 'Bearer ' + token } };
    const res = { setHeader() {}, end(text) { this.json = JSON.parse(text); } };
    await (method === 'POST' ? auth : save)(req, res);
    return { status: res.statusCode, ...res.json };
  }
  return { store, call };
}

test('only an exchange installs a seal and ordinary uploads cannot omit it, roll back or forge receipts', async () => {
  const { store, call } = await account();
  const old = { savedAt: 1, inventory: [{ id: 'coins', qty: 55 }] };
  const traded = { savedAt: 2, inventory: [], tradeSeal, tradeReceipts: [receipt] };
  assert.equal((await call('PUT', { baseRev: 0, save: traded })).status, 400);
  assert.equal((await call('PUT', { baseRev: 0, save: old })).rev, 1);
  await store.saveCas('hana', 1, JSON.stringify({ rev: 2, tradeSeal }), JSON.stringify(traded));
  const head = await call('POST', { action: 'me', includeSaveHead: true });
  assert.equal(head.head.tradeSeal, tradeSeal);
  for (const save of [old, { ...old, tradeSeal: 'b'.repeat(32) }]) {
    const conflict = await call('PUT', { baseRev: 2, save });
    assert.equal(conflict.status, 409);
    assert.equal(conflict.tradeSeal, tradeSeal);
  }
  assert.equal((await call('GET')).rev, 2);
  const current = { ...traded, savedAt: 3, tradeReceipts: [{ fake: true }] };
  assert.equal((await call('PUT', { baseRev: 2, save: current })).rev, 3);
  assert.deepEqual((await call('GET')).save.tradeReceipts, [receipt]);
  assert.equal((await call('DELETE', { baseRev: 3, confirm: 'delete-character' })).rev, 4);
  assert.equal((await call('PUT', { baseRev: 4, save: old })).rev, 5);
  assert.equal((await call('GET')).tradeSeal, undefined);
});

test('a trade takes priority over matching timestamps and stale device choices', async () => {
  const cloud = { rev: 3, summary: { savedAt: 100 }, tradeSeal };
  const last = { rev: 2, savedAt: 50 };
  for (const savedAt of [50, 100, 101]) {
    assert.equal(decideSync({ local: { savedAt }, cloud, last }), 'download');
  }
  const local = saveSummary({ savedAt: 100, tradeSeal });
  assert.equal(decideSync({ local, cloud, last }), 'link');
  const sync = new CloudSync();
  sync.tradePending = true;
  sync.account = { username: 'hana' };
  sync.uploadNow = () => { throw new Error('Unexpected background upload'); };
  assert.equal(sync.tick(), false);
  assert.equal(await sync.flushOnLeave(), false);
  assert.equal(sync._leaveFlushed, false);
});

test('trade history survives a firemaking handoff without re-awarding anything', () => {
  const game = new Game();
  game.newGame();
  game.jobClass = 'swordsman';
  game.pendingStyleChoice = false;
  game.backgroundEnabled = game.awayEnabled = true;
  game.inventory.add('logs', 3);
  assert.ok(game.startFiremaking('logs', 3));
  game.tradeSeal = tradeSeal;
  game.tradeReceipts = [receipt];
  const data = JSON.parse(JSON.stringify(snapshot(game)));
  const next = advanceAway(data, 6000, { deadline: Date.now() + 30000 });
  assert.equal(next.save.tradeSeal, tradeSeal);
  assert.deepEqual(next.save.tradeReceipts, [receipt]);
  assert.equal(next.save.bank.filter(s => s.id === 'logs').length, data.bank.filter(s => s.id === 'logs').length);
});
