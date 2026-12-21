import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { timingSafeEqual } from 'node:crypto';
import { keys, memoryStore, workerStore } from '../api/_lib/store.js';
import accountWorker from '../tools/account-store/worker.js';

const receiptKey = 'awa:exchange:done:' + 'a'.repeat(64);
const anotherKey = 'awa:exchange:done:' + 'b'.repeat(64);
const receipt = JSON.stringify({ id: 'sale', at: 12345 });
const a = { user: 'alice', baseRev: 1, meta: '{"rev":2}', data: '{"inventory":[{"id":"coins","qty":5}]}' };
const b = { user: 'bob', baseRev: 2, meta: '{"rev":3}', data: '{"bank":[{"id":"coins","qty":10}]}' };
const before = ['1', '{"rev":1}', 'old bag', '2', '{"rev":2}', 'old bank', null];
const after = ['2', a.meta, a.data, '3', b.meta, b.data, receipt];

async function seed(store) {
  await store.saveCas(a.user, 0, before[1], before[2]);
  await store.saveCas(b.user, 0, '{"rev":1}', 'first');
  await store.saveCas(b.user, 1, before[4], before[5]);
}
async function snapshot(store) {
  const read = ({ user }) => store.mget([keys.rev(user), keys.meta(user), keys.data(user)]);
  return [...await read(a), ...await read(b), await store.get(receiptKey)];
}

async function exercise(store) {
  await seed(store);
  const write = (left, right, key = receiptKey) => store.exchangeCas(left, right, key, receipt);
  assert.equal(await write({ ...a, baseRev: 2 }, b), false);
  assert.equal(await write(a, { ...b, baseRev: 1 }), false);
  assert.equal(await write(a, { ...b, user: 'missing' }), false);
  assert.equal(await write({ ...a, ver: 1 }, { ...b, ver: 1 }), false);
  await store.set(keys.user(a.user), '{"ver":1}');
  await store.set(keys.user(b.user), '{"ver":2}');
  assert.equal(await write({ ...a, ver: 1 }, { ...b, ver: 1 }), false);
  await assert.rejects(write(a, a), /Invalid exchange/);
  await assert.rejects(write(a, b, keys.data('alice')), /Invalid exchange/);
  await assert.rejects(write({ ...a, meta: '魚'.repeat(6000) }, b), /Invalid exchange/);
  assert.deepEqual(await snapshot(store), before);

  assert.equal(await write({ ...a, ver: 1 }, { ...b, ver: 2 }), true);
  assert.deepEqual(await snapshot(store), after);
  assert.equal(await write(a, b, anotherKey), false);
  assert.equal(await store.get(anotherKey), null);
  // Even with current revisions, the same receipt cannot be spent twice.
  assert.equal(await write({ ...a, baseRev: 2 }, { ...b, baseRev: 3 }), false);
  assert.deepEqual(await snapshot(store), after);
}

test('exchange ties both save revisions to one receipt for seven days', async () => {
  let now = 1_800_000_000_000;
  const store = memoryStore(() => now);
  await exercise(store);
  now += 7 * 86400000;
  assert.deepEqual(await snapshot(store), [...after.slice(0, 6), null]);
});

test('contending confirmations cannot credit one save twice', async () => {
  const store = memoryStore();
  await seed(store);
  const results = await Promise.all([store.exchangeCas(a, b, receiptKey, receipt),
    store.exchangeCas(a, b, anotherKey, receipt)]);
  assert.equal(results.filter(Boolean).length, 1);
  assert.deepEqual(await snapshot(store), after);
  assert.equal(await store.get(anotherKey), null);
});

// Run the real private RPC handler against the account schema. Only the D1
// transport, batch transaction and Workers timing-safe primitive are adapted.
async function sqliteStore(t) {
  const sqlite = await import('node:sqlite').catch(() => null);
  if (!sqlite) { t.skip('The SQLite adapter needs node:sqlite.'); return; }
  const db = new sqlite.DatabaseSync(':memory:');
  t.after(() => db.close());
  db.exec(readFileSync(new URL('../tools/account-store/schema.sql', import.meta.url), 'utf8'));
  const DB = {
    prepare(sql) {
      return { bind: (...args) => ({
        first: () => db.prepare(sql).get(...args),
        run: () => ({ results: db.prepare(sql).all(...args) }),
      }) };
    },
    batch(queries) {
      db.exec('BEGIN');
      try {
        const result = queries.map(q => q.run());
        db.exec('COMMIT');
        return result;
      } catch (error) { db.exec('ROLLBACK'); throw error; }
    },
  };
  if (!crypto.subtle.timingSafeEqual) {
    crypto.subtle.timingSafeEqual = timingSafeEqual;
    t.after(() => { delete crypto.subtle.timingSafeEqual; });
  }
  const env = { DB, STORE_TOKEN: 'private-store-example' };
  const store = workerStore('https://example.test/', env.STORE_TOKEN,
    (url, init) => accountWorker.fetch(new Request(url, init), env));
  return { db, store };
}

test('D1 batch rejects stale or repeated trades without changing either save', async t => {
  const adapter = await sqliteStore(t);
  if (adapter) await exercise(adapter.store);
});

test('an ignored second D1 update rolls back the first save and receipt reservation', async t => {
  const adapter = await sqliteStore(t);
  if (!adapter) return;
  const { db, store } = adapter;
  await seed(store);
  db.exec("CREATE TRIGGER ignored BEFORE UPDATE ON account_saves WHEN OLD.username = 'bob' BEGIN SELECT RAISE(IGNORE); END;");
  await assert.rejects(store.exchangeCas(a, b, receiptKey, receipt), /503/);
  assert.deepEqual(await snapshot(store), before);
  db.exec('DROP TRIGGER ignored');
  assert.equal(await store.exchangeCas(a, b, receiptKey, receipt), true);
  assert.deepEqual(await snapshot(store), after);
});
