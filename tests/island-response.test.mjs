import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IslandResponse } from '../tools/shared-island/islandResponse.js';
import { Trades } from '../tools/shared-island/trades.js';
import { CALL_DURATION, CALL_PERIOD, CALL_STOPS, INCIDENTS, atResponse, responseClock } from '../src/arena/response.js';

test('rescue calls alternate priority jobs, end after eight minutes and rotate locations', () => {
  const start = responseClock(0);
  assert.equal(start.focus, 0);
  assert.equal(responseClock(12000).focus, 1);
  assert.equal(responseClock(CALL_DURATION).active, false);
  assert.equal(responseClock(CALL_PERIOD).incident, INCIDENTS[1]);
  for (const incident of INCIDENTS) {
    const [x, y] = CALL_STOPS[incident[1]];
    assert.equal(atResponse(incident, { x, y }), true);
    assert.equal(atResponse(incident, { x: x + 13, y }), false);
  }
});

test('the last action pays the full participating crew, including disconnected players, only once', () => {
  const rows = new Map(), packets = [], db = {
    atomic: f => f(), get: k => structuredClone(rows.get(k)), put: (k, v) => rows.set(k, structuredClone(v)),
  };
  const a = { id: 'a', account: 'secretA', pose: { x: 549, y: 404 } };
  const b = { id: 'b', account: 'secretB', pose: { x: 500, y: 404 } };
  const trades = new Trades(db), online = new Map([['a', a], ['b', b]]);
  const room = new IslandResponse({ db, online, trades, teamOf: new Map(),
    send: (_, packet) => packets.push(structuredClone(packet)), notice() {}, trade() {} });
  for (const p of [a, b]) room.command(p, { op: 'response.watch' }, 1);
  const act = (p, now) => room.command(p, { op: 'response.act', id: 0, role: responseClock(now).focus }, now);
  act(b, 1000);
  assert.equal(packets.at(-1).data.state.total, 0);
  act(a, 2000);
  act(a, 3000);
  assert.equal(packets.at(-1).data.state.total, 24);
  assert.equal(trades.inventory(a).items.token, 1);
  room.disconnect(a);
  online.delete('a');
  b.pose.x = a.pose.x;
  for (let i = 1; i <= 45; ++i) act(b, i * 4000);
  assert.ok(packets.at(-1).data.state.won);
  assert.equal(trades.inventory(a).items.token, 2);
  assert.equal(trades.inventory(b).items.token, 4);
  assert.doesNotMatch(JSON.stringify(packets), /secret/);
});
