import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Trades } from '../tools/shared-island/trades.js';

const a = { account: 'privateA', id: 'a', name: 'Kaya', channel: 'public' };
const b = { account: 'privateB', id: 'b', name: 'Coffee', channel: 'public' };
const coins = { source: 'bag', id: 'coins', qty: 120 };
const sword = { source: 'bank', id: 'bronze_sword', qty: 1, q: 'epic' };
const ta = 'a'.repeat(64), tb = 'b'.repeat(64);

function room() {
  const rows = new Map();
  const market = new Trades({
    get: k => structuredClone(rows.get(k)),
    put: (k, v) => rows.set(k, structuredClone(v)),
  });
  const view = me => market.view(me).trade;
  const message = (me, op, fields) => ({ id: view(me)?.id, rev: view(me)?.rev, op: 'trade.' + op, ...fields });
  const send = (me, op, fields) => market.command(me, message(me, op, fields), null, 500);
  const prepare = (me, ticket, fields) => market.prepare(me, message(me, 'prepare', { ticket, ...fields }), 1000);
  market.command(a, { op: 'trade.invite', kind: 'character' }, b, 100);
  assert.equal(view(b).incoming, true);
  assert.equal(view(b).kind, 'character');
  assert.deepEqual(view(a).offer, []);
  assert.equal(view(a).dest, 'bank');
  send(b, 'accept');
  return { market, view, send, prepare };
}

test('character offers bind the source, grade, quantity and receiving container to one revision', () => {
  const { view, send } = room();
  assert.throws(() => send(a, 'confirm'));
  send(a, 'offer', { items: [{ ...coins, q: null }, sword], dest: 'bag' });
  assert.deepEqual(view(b).theirOffer, [coins, sword]);
  assert.equal(view(b).theirDest, 'bag');
  send(b, 'confirm');
  const rev = view(a).rev;
  send(a, 'offer', { items: [coins, sword], dest: 'bank' });
  assert.equal(view(b).confirmed, false);
  assert.throws(() => send(a, 'confirm', { rev }));
  send(a, 'confirm');
  send(a, 'offer', { items: [coins, sword], dest: 'bank' });
  assert.equal(view(a).confirmed, false);
  send(b, 'offer', { items: [{ ...coins, source: 'bank' }, coins], dest: 'bag' });
  assert.equal(view(a).theirOffer.length, 2);
});

test('invalid offers leave the old approved revision intact', () => {
  const { view, send } = room();
  send(b, 'offer', { items: [sword], dest: 'bank' });
  send(a, 'confirm');
  const before = structuredClone(view(a));
  for (const items of [
    null, { token: 1 }, [null], [coins, coins], Array.from({ length: 13 }, (_, i) => ({ ...coins, id: 'item_' + i })),
    [{ ...coins, id: '__proto__' }], [{ ...coins, source: 'equipped' }], [{ ...coins, q: 'unknown' }],
    [{ ...coins, qty: Number.MAX_SAFE_INTEGER + 1 }], [{ ...coins, qty: '1' }], [{ ...coins, qty: -1 }],
    [{ ...coins, qty: 0 }], [{ ...coins, qty: 2.5 }], [{ ...coins, account: 'injected' }],
  ]) assert.throws(() => send(b, 'offer', { items, dest: 'bag' }));
  assert.throws(() => send(b, 'offer', { items: [coins], dest: 'equipped' }));
  assert.deepEqual(view(a), before);
});

test('two fresh account-bound tickets lock a single settlement, with no effect on raid balances', () => {
  const { market, view, send, prepare } = room();
  const vault = market.view(a).inventory;
  send(b, 'offer', { items: [sword], dest: 'bank' });
  send(a, 'confirm');
  assert.throws(() => prepare(a, ta));
  send(b, 'confirm');
  const { id, rev, status } = view(a);
  assert.equal(status, 'settling');
  assert.throws(() => send(a, 'offer', { items: [], dest: 'bag' }));
  assert.throws(() => prepare(a, 'short'));
  assert.throws(() => prepare(b, tb, { rev: rev - 1 }));
  assert.throws(() => prepare({ ...b, channel: 'PRIVATE1' }, tb, { id, rev }));
  assert.equal(prepare(b, tb), null);
  assert.equal(JSON.stringify(view(a)).includes(tb), false);
  assert.throws(() => prepare(b, tb));
  assert.throws(() => prepare(a, tb));
  const locked = prepare(a, ta);
  assert.equal(locked.id, id);
  assert.deepEqual(locked.tickets, [ta, tb]);
  assert.deepEqual(locked.players, [a, b]);
  assert.deepEqual(locked.offers, [[], [sword]]);
  assert.deepEqual(locked.destinations, ['bank', 'bank']);
  assert.equal(JSON.stringify(view(b)).includes('private'), false);
  assert.equal(JSON.stringify(view(b)).includes(ta), false);
  assert.throws(() => prepare(a, ta));
  assert.throws(() => send(b, 'cancel'));
  assert.deepEqual(market.drop(a), []);
  assert.deepEqual(market.expire(60000), []);
  assert.deepEqual(market.resolve(id), [a.id, b.id]);
  assert.deepEqual(market.resolve(id), []);
  assert.deepEqual(market.view(a).inventory, vault);
  assert.equal(market.busy(b), false);
});

test('a gift may be cancelled before the second ticket, and abandoned settlements time out', () => {
  for (const action of ['cancel', 'disconnect', 'timeout', 'locked timeout']) {
    const { market, view, send, prepare } = room();
    send(a, 'offer', { items: [coins], dest: 'bank' });
    send(a, 'confirm');
    send(b, 'confirm');
    prepare(a, ta);
    if (action === 'cancel') send(b, 'cancel');
    if (action === 'disconnect') market.drop(a);
    if (action === 'timeout') market.expire(50500);
    if (action === 'locked timeout') {
      prepare(b, tb);
      market.expire(61000);
    }
    assert.equal(view(a), null);
    assert.equal(view(b), null);
    assert.throws(() => prepare(b, tb));
  }
});
