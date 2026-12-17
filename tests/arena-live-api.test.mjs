import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeArenaHandler } from '../api/_lib/arena.js';
import { keys, memoryStore } from '../api/_lib/store.js';
import { signToken } from '../api/_lib/security.js';

async function server() {
  let time = 1_800_000_000_000;
  const now = () => time;
  const secret = 'live-match-test-secret';
  const store = memoryStore(now);
  const handle = makeArenaHandler(() => ({ store, now, secret }));
  await store.set(keys.user('hana'), JSON.stringify({ username: 'hana', ver: 1, email: 'private@example.test' }));
  const account = { authorization: 'Bearer ' + signToken('hana', 1, secret, now()) };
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
  const issue = (extra = {}) => call({ action: 'liveTicket', cls: 'bus_captain', mode: 'quick', ...extra }, account);
  const redeem = ticket => call({ action: 'liveRedeem', ticket });
  return { call, issue, redeem, account, advance: ms => { time += ms; } };
}

test('only a signed-in account can issue a ticket, and the match server receives only the bound selection', async () => {
  const { call, issue, account } = await server();
  for (const action of ['liveTicket', 'ladder', 'roomCreate']) {
    assert.equal((await call({ action, mode: 'quick', cls: 'sniper' })).status, 401);
  }
  for (const mode of ['quick', 'create', 'join', 'resume']) {
    const code = 'AHJ29PKZ';
    const response = await issue({ mode, code, user: 'asad', hp: 999999, seat: 0 });
    const { ticket } = response;
    assert.match(ticket, /^[a-f0-9]{64}$/);
    assert.deepEqual(response, { status: 200, ticket });
    const claim = { action: 'liveRedeem', ticket, user: 'jun', cls: 'sniper', mode: 'join', code: '22222222' };
    assert.equal((await call(claim, account)).status, 403);
    assert.equal((await call(claim, { origin: 'https://game.test', host: 'game.test' })).status, 403);
    assert.deepEqual(await call(claim), {
      status: 200, user: 'hana', cls: 'bus_captain', mode,
      code: mode === 'join' || mode === 'resume' ? code : null, format: '1v1', ranked: false,
    });
  }
});

test('two sockets cannot claim one ticket and an unused ticket expires after 45 seconds', async () => {
  const { issue, redeem, advance } = await server();
  const a = await issue(), b = await issue();
  assert.notEqual(a.ticket, b.ticket);
  advance(44999);
  const results = await Promise.all([redeem(a.ticket), redeem(a.ticket)]);
  assert.deepEqual(results.map(r => r.status).sort(), [200, 410]);
  advance(1);
  const expired = await redeem(b.ticket);
  assert.equal(expired.status, 410);
  assert.deepEqual(await redeem('0'.repeat(64)), expired);
  assert.equal(expired.user, undefined);
});

test('live tickets require valid modes, classes, invitation codes and ticket strings', async () => {
  const { issue, redeem } = await server();
  for (const cls of ['__proto__', 'toString', 'unknown', ['sniper']]) assert.equal((await issue({ cls })).status, 400);
  for (const mode of ['roomJoin', 'ranked', null, ['quick']]) assert.equal((await issue({ mode })).status, 400);
  for (const format of ['3v3', '', null, ['2v2'], '__proto__']) assert.equal((await issue({ format })).status, 400);
  for (const mode of ['join', 'resume']) {
    for (const code of [undefined, null, 'ABCD', 'ABCD0001', 'IJKLMNOP', 'abcde234', ['ABCD2345']]) {
      assert.equal((await issue({ mode, code })).status, 400);
    }
  }
  for (const ticket of [undefined, 'a'.repeat(63), 'g'.repeat(64), ['a'.repeat(64)]]) {
    assert.equal((await redeem(ticket)).status, 400);
  }
});

test('live invitation and connection limits are independent of turn-based rooms', async () => {
  const { issue, call, account, advance } = await server();
  for (let i = 0; i < 12; i++) assert.equal((await issue({ mode: 'create' })).status, 200);
  assert.equal((await issue({ mode: 'create' })).status, 429);
  assert.equal((await call({ action: 'roomCreate', cls: 'sniper' }, account)).status, 200);
  advance(60000);
  for (let i = 0; i < 60; i++) assert.equal((await issue()).status, 200);
  assert.equal((await issue()).status, 429);
  advance(240000);
  assert.equal((await issue({ mode: 'create' })).status, 200);
});

test('a live ticket carries the requested match format to the server', async () => {
  const { issue, redeem } = await server();
  for (const format of ['1v1', '2v2', 'ffa4']) {
    const { ticket } = await issue({ format });
    assert.equal((await redeem(ticket)).format, format);
  }
});

test('a live ticket carries only a strict Ranked wish, and the ladder action needs an account', async () => {
  const { issue, redeem, call, account } = await server();
  for (const [ranked, want] of [[true, true], [false, false], ['yes', false], [1, false], [undefined, false]]) {
    const { ticket } = await issue({ ranked });
    assert.equal((await redeem(ticket)).ranked, want);
  }
  assert.equal((await call({ action: 'liveLadder' })).status, 401);
  const ladder = await call({ action: 'liveLadder', format: '1v1' }, account);
  assert.equal(ladder.status, 200);
  assert.equal(typeof ladder.configured, 'boolean');
});
