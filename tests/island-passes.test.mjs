import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeArenaHandler } from '../api/_lib/arena.js';
import { signToken, TOKEN_DAYS } from '../api/_lib/security.js';
import { keys, memoryStore } from '../api/_lib/store.js';
import { nearby, readPose } from '../src/arena/islandProtocol.js';

const join = { action: 'islandTicket', channel: 'public', name: 'Myna 7', cls: 'sniper' };

async function server() {
  let time = 1_800_000_000_000;
  const now = () => time;
  const secret = 'shared-island-test-secret';
  const store = memoryStore(now);
  const handle = makeArenaHandler(() => ({ store, now, secret }));
  const accounts = {};
  for (const username of ['hana', 'mei']) {
    await store.set(keys.user(username), JSON.stringify({ username, ver: 1, email: 'private@example.test' }));
    accounts[username] = { authorization: 'Bearer ' + signToken(username, 1, secret, now()) };
  }
  async function call(body, headers = {}) {
    const res = {
      headers: {},
      setHeader(name, value) { this.headers[name] = value; },
      end(value) { this.body = JSON.parse(value); },
    };
    await handle({ method: 'POST', headers, body }, res);
    assert.equal(res.headers['Cache-Control'], 'no-store');
    return { status: res.statusCode, ...res.body };
  }
  const issue = (extra = {}, user = 'hana') => call({ ...join, ...extra }, accounts[user]);
  const redeem = ticket => call({ action: 'islandRedeem', ticket });
  return { call, issue, redeem, accounts, now, advance: ms => { time += ms; } };
}

test('an island pass binds a nickname and class to an anonymous identity scoped to the island', async () => {
  const { issue, call, redeem, accounts, now } = await server();
  assert.equal((await call(join)).status, 401);
  const response = await issue({ username: 'mei', id: 'fake', hp: 1000 });
  const { ticket } = response;
  assert.match(ticket, /^[a-f0-9]{64}$/);
  assert.deepEqual(response, { status: 200, ticket });
  const claim = { action: 'islandRedeem', ticket, name: 'Robin', cls: 'bus_captain', channel: 'A1B2C3D4' };
  for (const headers of [accounts.hana, { origin: 'https://game.test', host: 'game.test' }, { 'sec-fetch-site': 'same-origin' }]) {
    assert.equal((await call(claim, headers)).status, 403);
  }
  const pass = await call(claim);
  assert.match(pass.id, /^[a-f0-9]{24}$/);
  assert.deepEqual(pass, { status: 200, id: pass.id, name: join.name, cls: join.cls, channel: 'public', expires: now() + 1_800_000 });
  const next = async (extra, user) => {
    const seat = await redeem((await issue(extra, user)).ticket);
    assert.equal(seat.status, 200);
    return seat.id;
  };
  assert.equal(await next({ name: 'Robin', cls: 'bus_captain' }), pass.id);
  assert.notEqual(await next({ channel: 'A1B2C3D4' }), pass.id);
  assert.notEqual(await next({}, 'mei'), pass.id);
});

test('the private co-op key stays with the account across islands and never appears in the client ticket', async () => {
  const { issue, redeem } = await server();
  const a = await issue({ coop: true, account: 'fake' });
  assert.deepEqual(a, { status: 200, ticket: a.ticket });
  const first = await redeem(a.ticket);
  const next = await redeem((await issue({ coop: true, channel: 'ABC98765' })).ticket);
  assert.match(first.account, /^[a-f0-9]{64}$/);
  assert.equal(first.account, next.account);
  assert.notEqual(first.id, next.id);
  assert.notEqual(first.account, (await redeem((await issue({ coop: true }, 'mei')).ticket)).account);
});

test('a pass is single-use, expires after 35 seconds and cannot outlive sign-in', async () => {
  const { issue, redeem, advance, now } = await server();
  const expiry = now() + TOKEN_DAYS * 86400_000;
  const first = await issue(), second = await issue();
  advance(34_999);
  const results = await Promise.all([redeem(first.ticket), redeem(first.ticket)]);
  assert.deepEqual(results.map(r => r.status).sort(), [200, 410]);
  advance(1);
  assert.equal((await redeem(second.ticket)).status, 410);
  advance(expiry - now() - 5000);
  assert.equal((await redeem((await issue()).ticket)).expires, expiry);
  const last = await issue();
  advance(5000);
  assert.equal((await redeem(last.ticket)).status, 410);
});

test('islands and Arena matches use independent tickets and join budgets', async () => {
  const { issue, call, redeem, accounts, advance } = await server();
  const pass = await issue();
  assert.equal((await call({ action: 'liveRedeem', ticket: pass.ticket })).status, 410);
  assert.equal((await redeem(pass.ticket)).status, 200);
  for (let i = 1; i < 24; i++) assert.equal((await issue()).status, 200);
  assert.equal((await issue()).status, 429);
  const duel = await call({ action: 'liveTicket', mode: 'quick', cls: 'sniper' }, accounts.hana);
  assert.equal((await redeem(duel.ticket)).status, 410);
  assert.equal((await call({ action: 'liveRedeem', ticket: duel.ticket })).status, 200);
  advance(60_000);
  assert.equal((await issue()).status, 200);
});

test('invalid names, channels, classes and malformed tickets are refused', async () => {
  const { issue, redeem } = await server();
  for (const name of ['Me', '7 Mei', 'Mei ', 'a'.repeat(17), '<b>Mei</b>', ['Mei']]) assert.equal((await issue({ name })).status, 400);
  for (const channel of ['private', 'abcdef12', 'ABC/DEFG', ['public']]) assert.equal((await issue({ channel })).status, 400);
  for (const cls of ['unknown', '__proto__', ['sniper']]) assert.equal((await issue({ cls })).status, 400);
  for (const ticket of [null, 'a'.repeat(63), ['a'.repeat(64)]]) assert.equal((await redeem(ticket)).status, 400);
});

test('poses carry only bounded presentation data and the 32-tile range is circular', () => {
  const pose = { x: 5.04, y: 8.8, dx: 9, dy: -2, activity: 'mine', name: 'Other', id: 'forged', damage: 99 };
  assert.deepEqual(readPose(pose), { x: 5.03125, y: 8.78125, dx: 1, dy: -1, activity: 'mine' });
  for (const bad of [{ x: NaN }, { y: '3' }, { x: -1 }, { x: 1032 }, { y: 680 }, { activity: 'trade' }]) {
    assert.equal(readPose({ ...pose, ...bad }), null);
  }
  const centre = { x: 500, y: 320 };
  assert.equal(nearby(null, centre), false);
  assert.equal(nearby(centre, { x: 532, y: 320 }), true);
  assert.equal(nearby({ x: 532, y: 321 }, centre), false);
});
