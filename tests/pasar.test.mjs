import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { keys, memoryStore } from '../api/_lib/store.js';
import { market } from '../api/_lib/market.js';
import { priceDays, jobDuration } from '../src/game/pasar.js';

const coins = qty => ({ source: 'bag', id: 'coins', qty });
const sword = qty => ({ source: 'bank', id: 'bronze_sword', q: 'epic', qty });
const lot = { op: 'post', kind: 'sell', item: 'bronze_sword', q: 'epic', qty: 3, price: 20, region: 'Chinatown' };

async function setup() {
  let at = 1800000000000;
  const deps = { now: () => at, secret: 'market-regression', store: memoryStore(() => at) };
  const actors = ['owner_private', 'maker_private', 'buyer_private'].map(username => ({ username, ver: 1 }));
  for (const user of actors) {
    await deps.store.set(keys.user(user.username), JSON.stringify(user));
    const save = { version: 1, savedAt: at, player: {}, skills: { smithing: 1e12, cooking: 10000 },
      jobClass: 'sniper', inventory: [{ id: 'coins', qty: 500 }, { id: 'raw_anchovy', qty: 10 }],
      bank: [{ id: 'bronze_sword', q: 'epic', qty: 3 }] };
    await deps.store.saveCas(user.username, 0, JSON.stringify({ rev: 1, savedAt: at, summary: {} }), JSON.stringify(save));
  }
  const run = async (i, args) => market(deps, actors[i], {
    id: randomUUID(), baseRev: Number(await deps.store.get(keys.rev(actors[i].username))), payment: [], ...args,
  });
  const board = i => market(deps, actors[i], { op: 'browse' });
  return { board, run, advance: t => { at += t; } };
}

test('a partial sale holds proceeds for offline pickup and returns the correct quality on closing', async () => {
  const { board, run } = await setup();
  const posted = await run(0, { ...lot, payment: [sword(3)] });
  assert.deepEqual(posted.bank, []);
  const listing = (await board(1)).orders[0];
  assert.equal(listing.mine, false);
  assert.equal(JSON.stringify(listing).includes('owner_private'), false);
  const fill = { id: randomUUID(), baseRev: 1, op: 'fill', key: listing.key, rev: listing.rev, qty: 2, payment: [coins(40)] };
  await assert.rejects(run(0, { ...fill, baseRev: 2 }), e => e.status === 409);
  const bought = await run(1, fill);
  assert.equal(bought.inventory[0].qty, 460);
  assert.equal(bought.bank[0].qty, 5);
  assert.equal((await run(1, fill)).tradeSeal, bought.tradeSeal);
  await assert.rejects(run(2, { ...fill, id: randomUUID() }), e => e.status === 409);
  const [order] = (await board(0)).orders;
  const result = await run(0, { op: 'close', key: order.key, rev: order.rev });
  assert.deepEqual(result.bank, [{ id: 'coins', qty: 40 }, { id: 'bronze_sword', q: 'epic', qty: 1 }]);
  assert.equal((await board(0)).orders.length, 0);
});

test('a funded bid cannot be filled with lower quality equipment or insufficient stock', async () => {
  const { board, run } = await setup();
  const posted = await run(0, { ...lot, kind: 'buy', payment: [coins(60)] });
  assert.equal(posted.inventory[0].qty, 440);
  const [order] = (await board(1)).orders;
  const fill = { op: 'fill', key: order.key, rev: order.rev, qty: 3 };
  await assert.rejects(run(1, { ...fill, payment: [{ ...sword(3), q: 'fine' }] }));
  await assert.rejects(run(1, { ...fill, qty: 4, payment: [sword(4)] }));
  const paid = await run(1, { ...fill, payment: [sword(3)] });
  assert.deepEqual(paid.bank, [{ id: 'coins', qty: 60 }]);
  const mine = (await board(0)).orders[0];
  const delivered = await run(0, { op: 'collect', key: mine.key, rev: mine.rev });
  assert.equal(delivered.bank[0].qty, 6);
});

test('workshop checks assignment and timing, pays once and returns the finished goods only', async () => {
  const { run, board, advance } = await setup();
  const post = await run(0, {
    op: 'post', kind: 'job', region: 'Marina Bay', item: 'anchovy', qty: 10, price: 90,
    payment: [{ id: 'raw_anchovy', source: 'bag', qty: 10 }, coins(90)],
  });
  assert.equal(post.inventory[0].qty, 410);
  assert.equal(post.inventory.some(x => x?.id === 'raw_anchovy'), false);
  const { key, rev } = (await board(1)).orders[0];
  await run(1, { op: 'start', key, rev });
  const deliver = { op: 'finish', key, rev: rev + 1 };
  await assert.rejects(run(1, deliver));
  await assert.rejects(run(0, { ...deliver, op: 'close' }));
  advance(jobDuration(10));
  await assert.rejects(run(2, deliver));
  const paid = await run(1, deliver);
  assert.equal(paid.bank.find(x => x.id === 'coins').qty, 90);
  await assert.rejects(run(1, deliver));
  const received = await run(0, { op: 'collect', key, rev: rev + 2 });
  assert.equal(received.bank.find(x => x.id === 'anchovy').qty, 10);
});

test('unfilled deposits are refunded after expiry and cannot be filled again', async () => {
  const { run, board, advance } = await setup();
  await run(0, { ...lot, payment: [sword(3)] });
  const [{ key, rev }] = (await board(1)).orders;
  advance(7 * 86400000);
  assert.equal((await board(1)).orders.length, 0);
  await assert.rejects(run(1, { op: 'fill', key, rev, qty: 3, payment: [coins(60)] }));
  const result = await run(0, { op: 'close', key, rev });
  assert.equal(result.bank[0].qty, 3);
  await assert.rejects(run(0, { op: 'close', key, rev }));
});

test('daily prices use Singapore midnight, exact quality and volume weighting', () => {
  const at = Date.parse('2026-08-09T00:00:00+08:00');
  const days = priceDays([[at - 1, 'ore', '', 1, 9], [at, 'ore', '', 10, 10],
    [at, 'ore', '', 30, 30], [at, 'ore', 'epic', 1, 1]], 'ore', null, at);
  assert.equal(days[6].avg, 25);
  assert.equal(days[5].avg, 9);
  assert.equal(days[4].avg, null);
});
