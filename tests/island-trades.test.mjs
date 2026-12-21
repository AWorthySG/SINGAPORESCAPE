import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Trades } from '../tools/shared-island/trades.js';

const a = { account: 'private-A', id: 'abc', name: 'Amanda', channel: 'public' };
const b = { account: 'private-B', id: 'xyz', name: 'Boon', channel: 'public' };
const c = { account: 'private-C', id: 'qrs', name: 'Carol', channel: 'public' };

function setup() {
  const storage = new Map();
  const db = { get: key => structuredClone(storage.get(key)), put: (key, v) => storage.set(key, structuredClone(v)) };
  const market = new Trades(db);
  const read = user => market.view(user).inventory;
  const deal = user => market.view(user).trade;
  const command = (user, action, msg = {}, target = null) => {
    const trade = deal(user);
    return market.command(user, { op: 'trade.' + action, id: trade?.id, rev: trade?.rev, ...msg }, target, 1000);
  };
  return { db, market, read, deal, command };
}

test('one welcome relic per account across devices, new channels and worker restarts', () => {
  const { db, market, read, command } = setup();
  const first = read(a);
  assert.equal(Object.values(first.items).reduce((n, v) => n + v), 1);
  assert.equal(first.items[first.perk], 1);
  assert.equal(new Trades(db).perk({ ...a, channel: 'NEWROOM1', id: 'changed' }), first.perk);
  assert.throws(() => command(a, 'buy', { item: 'scale', rev: first.rev }));
  for (let i = 0; i < 4; ++i) market.reward(a, 'merlion');
  const rev = read(a).rev;
  command(a, 'buy', { rev, item: 'scale' });
  assert.equal(read(a).items.token, 0);
  assert.throws(() => command(a, 'buy', { rev, item: 'scale' }));
  command(a, 'equip', { item: 'scale', rev: read(a).rev });
  assert.equal(market.perk(a), 'scale');
});

test('invitations isolate channels, hide private ids, reject stale revisions and release on disconnect or timeout', () => {
  const { market, read, deal, command } = setup();
  const start = read(a);
  assert.throws(() => command(a, 'invite', {}, { ...b, channel: 'PRIVATE1' }));
  assert.throws(() => command(a, 'invite', {}, { ...b, account: a.account }));
  command(a, 'invite', {}, b);
  assert.equal(deal(b).incoming, true);
  assert.equal(JSON.stringify(market.view(b)).includes('private-'), false);
  assert.throws(() => command(c, 'invite', {}, b));
  assert.throws(() => command(a, 'accept'));
  const old = deal(a);
  assert.deepEqual(market.expire(31000), [a.id, b.id]);
  assert.equal(market.busy(b), false);
  command(a, 'invite', {}, b);
  assert.throws(() => command(b, 'accept', { id: old.id }));
  command(b, 'accept');
  const stale = deal(a);
  command(a, 'offer', { items: start.items });
  assert.throws(() => command(b, 'confirm', { rev: stale.rev }));
  command(a, 'confirm');
  assert.deepEqual(market.drop(b), [a.id, b.id]);
  assert.equal(deal(a), null);
  assert.deepEqual(read(a), start);
});

test('both players must sign the final offer, then both vaults and receipts change once', () => {
  const { db, market, read, deal, command } = setup();
  market.reward(a, 'night_safari_tiger');
  market.reward(b, 'mangrove_hydra');
  const beforeA = read(a), beforeB = read(b);
  command(a, 'invite', {}, b);
  command(b, 'accept');
  for (const items of [{ unknown: 5 }, { token: 1.5 }, { scale: -1 }, { token: '1' }, { token: 9 }, { token: null }]) {
    assert.throws(() => command(a, 'offer', { items }));
  }
  assert.throws(() => command(a, 'confirm'));
  command(a, 'offer', { items: { fang: 1 } });
  const old = deal(b);
  command(b, 'confirm');
  assert.throws(() => command(b, 'confirm'));
  command(b, 'offer', { items: { token: 2 } });
  assert.equal(deal(a).theyConfirmed, false);
  assert.throws(() => command(a, 'confirm', { rev: old.rev }));
  command(a, 'confirm');
  assert.deepEqual(read(a), beforeA);
  assert.deepEqual(read(b), beforeB);
  const final = deal(b);
  command(b, 'confirm');
  assert.throws(() => command(b, 'confirm', { id: final.id, rev: final.rev }));
  assert.equal(deal(b), null);
  assert.equal(read(a).items.token, 4);
  assert.equal(read(a).items.fang, beforeA.items.fang - 1);
  assert.equal(read(b).items.fang, beforeB.items.fang + 1);
  assert.equal(read(b).items.token, 0);
  const afterA = new Trades(db).view(a).inventory;
  assert.equal(afterA.history.length, 1);
  assert.deepEqual(afterA.history[0].received, read(b).history[0].sent);
  assert.deepEqual(afterA.history[0].sent, read(b).history[0].received);
});

test('gifting an equipped item clears its bonus and cancelling a later offer leaves both inventories intact', () => {
  const { command, read, market } = setup();
  const original = read(a);
  command(a, 'invite', {}, b);
  command(b, 'accept');
  command(a, 'offer', { items: original.items });
  command(a, 'confirm');
  command(b, 'confirm');
  assert.equal(market.perk(a), '');
  assert.throws(() => command(a, 'equip', { item: original.perk, rev: read(a).rev }));
  const owned = read(b);
  command(b, 'invite', {}, a);
  command(a, 'accept');
  command(b, 'offer', { items: owned.items });
  command(a, 'confirm');
  command(a, 'cancel');
  assert.deepEqual(read(b), owned);
});
