import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { keys, memoryStore } from '../api/_lib/store.js';
import { islandRedeem, islandTicket } from '../api/_lib/islandTickets.js';
import { prepareTrade, settleTrade } from '../api/_lib/characterTrades.js';
import { resolveTrade } from '../api/_lib/resolveTrade.js';

const id = 'a1618670-c680-4515-985a-f98387410ee4';
const sword = { source: 'bank', id: 'bronze_sword', qty: 1, q: 'epic' };
const coins = { source: 'bag', id: 'coins', qty: 25 };

async function setup(offers = [[sword], [coins]]) {
  let time = 1_800_000_000_000;
  const deps = { secret: 'character-trade-example-server', now: () => time, store: memoryStore(() => time) };
  const users = ['first_private', 'second_private'].map(username => ({ username, ver: 1, expiresAt: time + 180000 }));
  const players = [];
  for (const [i, user] of users.entries()) {
    const name = i ? 'Orchid' : 'Longan';
    const { ticket } = await islandTicket(deps, user, { name, channel: 'A1B2C3D4', cls: 'sniper', coop: true });
    const { account, id, channel } = await islandRedeem(deps, ticket);
    players.push({ id, account, name, channel });
    await deps.store.set(keys.user(user.username), JSON.stringify(user));
    const save = { version: 1, savedAt: time, player: { name }, skills: {}, jobClass: 'sniper',
      equipment: { weapon: 'bronze_dagger' }, inventory: [{ id: 'coins', qty: i ? 100 : 5 }],
      bank: i ? [] : [{ id: 'bronze_sword', qty: 1, q: 'epic' }] };
    const meta = { rev: 1, savedAt: time, summary: { savedAt: time, jobClass: 'sniper', name } };
    await deps.store.saveCas(user.username, 0, JSON.stringify(meta), JSON.stringify(save));
  }
  const destinations = ['bank', 'bag'];
  const requests = players.map((me, i) => ({
    id, rev: 3, baseRev: 1, name: me.name, channel: me.channel,
    peer: { id: players[1 - i].id, name: players[1 - i].name },
    offer: offers[i], theirOffer: offers[1 - i], dest: destinations[i], theirDest: destinations[1 - i],
  }));
  const approve = async () => {
    const tickets = await Promise.all(requests.map(async (request, i) => {
      const result = await prepareTrade(deps, users[i], request);
      assert.match(result.ticket, /^[a-f0-9]{64}$/);
      assert.deepEqual(Object.keys(result), ['ticket']);
      return result.ticket;
    }));
    return { id, rev: 3, offers, destinations, players, tickets };
  };
  const read = async i => {
    const u = users[i].username;
    const [rev, meta, save] = await deps.store.mget([keys.rev(u), keys.meta(u), keys.data(u)]);
    return { rev: Number(rev), meta: JSON.parse(meta), save: JSON.parse(save) };
  };
  const settle = body => settleTrade(deps, body);
  return { approve, settle, read, requests, users, deps, advance(ms) { time += ms; } };
}

test('losing the connection before the commit retires the checkpoint for both players', async () => {
  const { approve, settle, read, deps, users } = await setup();
  const body = await approve();
  const before = await Promise.all([read(0), read(1)]);
  for (let i = 0; i < 2; i++) {
    assert.deepEqual(await resolveTrade(deps, users[0], { id, baseRev: 1 }), { committed: false, rev: 2 });
  }
  await assert.rejects(settle(body), e => e.status === 409);
  assert.deepEqual((await read(0)).save, before[0].save);
  assert.deepEqual(await read(1), before[1]);
});

test('recovering a missed receipt only returns the signed-in character’s delivered inventory', async () => {
  const { approve, settle, read, deps, users } = await setup();
  await settle(await approve());
  for (const [i, user] of users.entries()) {
    const { inventory, bank, tradeSeal, tradeReceipts, savedAt } = (await read(i)).save;
    assert.deepEqual(await resolveTrade(deps, user, { id, baseRev: 1 }),
      { committed: true, rev: 2, inventory, bank, tradeSeal, tradeReceipts, savedAt });
    assert.deepEqual(await resolveTrade(deps, user, { id: '11111111-1111-4111-8111-111111111111', baseRev: 1 }),
      { reload: true });
  }
});

test('a retry of a settled exchange cannot move the same gear and coins twice', async () => {
  const { approve, settle, read } = await setup();
  const body = await approve();
  assert.deepEqual(await settle(body), { ok: true });
  assert.deepEqual(await settle(body), { ok: true });
  const a = await read(0), b = await read(1);
  assert.deepEqual(a.save.bank, [{ id: 'coins', qty: 25 }]);
  assert.equal(b.save.inventory.find(x => x?.id === 'bronze_sword').q, 'epic');
  assert.equal(b.save.inventory.find(x => x?.id === 'coins').qty, 75);
  for (const { rev, meta, save } of [a, b]) {
    assert.equal(rev, 2);
    assert.equal(meta.rev, rev);
    assert.match(save.tradeSeal, /^[0-9a-f]{32}$/);
    assert.equal(save.tradeSeal, meta.tradeSeal);
    assert.equal(meta.summary.savedAt, save.savedAt);
    assert.equal(meta.size, Buffer.byteLength(JSON.stringify(save)));
    assert.equal(save.tradeReceipts.length, 1);
    assert.equal(save.tradeReceipts[0].id, id);
    assert.ok(!JSON.stringify(save.tradeReceipts).includes('_private'));
  }
  assert.notEqual(a.save.tradeSeal, b.save.tradeSeal);
  assert.deepEqual(a.save.tradeReceipts[0].received, [coins]);
  assert.deepEqual(b.save.tradeReceipts[0].received, [sword]);
  await assert.rejects(settle({ ...body, rev: 4 }), { status: 410 });
});

test('real gifts still need the recipient to approve the same order and destination', async () => {
  const { approve, settle, requests, read } = await setup([[sword], []]);
  requests[1].dest = 'bank';
  await assert.rejects(settle(await approve()), { status: 400 });
  assert.equal((await read(0)).rev, 1);
  requests[1].dest = 'bag';
  assert.deepEqual(await settle(await approve()), { ok: true });
  assert.equal((await read(0)).save.bank.length, 0);
  assert.deepEqual((await read(1)).save.tradeReceipts[0].sent, []);
});

test('changed identity, channel, revision, quality and source invalidate approval', async () => {
  for (const change of [
    t => { t.rev++; },
    t => { t.offers[0] = [{ ...sword, q: 'fine' }]; },
    t => { t.offers[1] = [{ ...coins, source: 'bank' }]; },
    t => { t.players[0].name = 'Visitor'; },
    t => { t.players.forEach(p => { p.channel = 'public'; }); },
    t => { t.players[0].account = t.players[1].account; },
    t => { t.tickets.reverse(); },
  ]) {
    const { approve, settle, read } = await setup();
    const t = await approve();
    change(t);
    await assert.rejects(settle(t), { status: 400 });
    assert.equal((await read(0)).rev, 1);
    assert.equal((await read(1)).rev, 1);
  }
});

test('cloud holdings and active authenticated saves are mandatory for each side', async () => {
  for (const reason of ['expired', 'parked', 'deleted', 'reset', 'insufficient', 'stale']) {
    const { approve, settle, deps, users, read, advance } = await setup([[sword], [{ ...coins, qty: reason === 'insufficient' ? 101 : 25 }]]);
    const t = await approve();
    const u = users[1].username;
    if (reason === 'expired') advance(41000);
    if (reason === 'reset') await deps.store.set(keys.user(u), JSON.stringify({ username: u, ver: 2 }));
    if (reason === 'parked' || reason === 'deleted') {
      const flags = reason === 'parked' ? { away: { session: 'away' } } : { deleted: true };
      await deps.store.set(keys.meta(u), JSON.stringify({ rev: 1, ...flags }));
    }
    if (reason === 'stale') await deps.store.saveCas(u, 1, '{"rev":2}', '{}');
    const before = await Promise.all([read(0), read(1)]);
    await assert.rejects(settle(t), { status: ['expired', 'reset'].includes(reason) ? 410 : 409 });
    assert.deepEqual(await Promise.all([read(0), read(1)]), before);
  }
});
