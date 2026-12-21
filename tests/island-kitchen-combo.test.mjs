import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRaid, actRaid, publicRaid } from '../tools/shared-island/raid.js';
import { Kitchen } from '../tools/shared-island/kitchen.js';
import { Trades } from '../tools/shared-island/trades.js';
import { raidPair, LINK_MS } from '../src/arena/islandRaid.js';
import { assignment, optionsFor, SHIFT_MS, ROTATION_MS } from '../src/arena/islandKitchen.js';

const crew = ['bus_captain', 'pistoler'].map((cls, i) => ({ id: String(i), name: 'Player' + i,
  account: 'private' + i, channel: 'public', cls }));

test('linked skills work in either order and must beat the deadline', () => {
  assert.equal(raidPair('knight', 'sniper').effect, 'cover');
  assert.equal(raidPair('knight', 'knight'), null);
  for (const ids of [['0', '1'], ['1', '0']]) {
    const raid = createRaid('merlion', crew, 0);
    actRaid(raid, ids[0], 'skill', 3000);
    const late = structuredClone(raid);
    actRaid(raid, ids[1], 'skill', 3000 + LINK_MS - 1);
    actRaid(late, ids[1], 'skill', 3000 + LINK_MS);
    assert.equal(late.hp - raid.hp, 24);
    assert.equal(publicRaid(raid).link, null);
    assert.equal(publicRaid(raid).combo.from, ids[0]);
    assert.equal(publicRaid(late).combo, null);
  }
});

test('kitchen rotates roles, only accepts the assigned teammate and pays tips once', () => {
  const store = new Map();
  const db = { get: key => structuredClone(store.get(key)), put: (key, row) => store.set(key, structuredClone(row)), atomic: fn => fn() };
  const trades = new Trades(db);
  const kitchen = new Kitchen({ db, trades, online: new Map(crew.map(p => [p.id, p])), teamOf: new Map(),
    send: (_, msg) => assert.ok(!JSON.stringify(msg).includes('private')), trade() {}, notice() {} });
  let now = 10000, id;
  const op = (i, name, args = {}) => kitchen.command(crew[i], { id, op: 'kitchen.' + name, ...args }, now);
  op(0, 'view'); op(1, 'view');
  op(0, 'create');
  id = kitchen.snapshot(crew[0], now).id;
  op(1, 'join');
  for (const i of [0, 1]) op(i, 'ready', { ready: true });
  const start = now;
  now += ROTATION_MS;
  kitchen.tick(now);
  assert.equal(kitchen.snapshot(crew[0], now).round, 1);
  for (let n = 0; n < 12; n++) {
    kitchen.tick(now);
    const ticket = kitchen.snapshot(crew[0], now).queue[0];
    for (let step = 0; step < 4; step++) {
      const choice = assignment(ticket);
      assert.ok(optionsFor(ticket).includes(choice));
      const work = { step, order: ticket.id, choice };
      assert.throws(() => op(step % 2, 'work', work));
      op(1 - step % 2, 'work', work);
      now += 650;
    }
  }
  now = start + SHIFT_MS;
  kitchen.tick(now);
  const earned = trades.inventory(crew[0]).items.token;
  assert.ok(earned > 0);
  kitchen.tick(now + 1);
  assert.equal(trades.inventory(crew[0]).items.token, earned);
  assert.equal(trades.inventory(crew[1]).items.token, earned);
});
