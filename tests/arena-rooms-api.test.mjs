import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeArenaHandler } from '../api/_lib/arena.js';
import { keys, memoryStore } from '../api/_lib/store.js';
import { signToken } from '../api/_lib/security.js';
import { createMatch, resolveRound, MAX_ROUNDS } from '../src/arena/rules.js';

async function server() {
  let time = 1_800_000_000_000;
  const now = () => time;
  const secret = 'friendly-arena-test-key';
  const store = memoryStore(now);
  const handle = makeArenaHandler(() => ({ store, now, secret }));
  for (const username of ['hana', 'asad', 'jun']) {
    await store.set(keys.user(username), JSON.stringify({ username, ver: 1, email: 'private@example.test' }));
  }
  async function call(user, action, extra = {}) {
    const headers = user ? { authorization: 'Bearer ' + signToken(user, 1, secret, now()) } : {};
    const res = { setHeader() {}, end(v) { this.body = JSON.parse(v); } };
    await handle({ method: 'POST', body: { action, ...extra }, headers }, res);
    return { status: res.statusCode, ...res.body };
  }
  const { code } = await call('hana', 'roomCreate', { cls: 'staff_nurse' });
  const play = (user, round, move, step = 0) => call(user, 'roomPlay', { code, round, choice: { move, step } });
  const join = (user = 'asad') => call(user, 'roomJoin', { code: code.toLowerCase(), cls: 'sniper' });
  return { now, advance: ms => { time += ms; }, call, join, play, code, store };
}

test('only a second signed-in player can fill the invitation, even if two join simultaneously', async () => {
  const { code, join, call } = await server();
  assert.match(code, /^[A-HJ-NP-Z2-9]{8}$/);
  assert.equal((await call(null, 'roomRead', { code })).status, 401);
  assert.equal((await join('hana')).status, 409);
  assert.equal((await call('jun', 'roomCreate', { cls: 'toString' })).status, 400);
  assert.equal((await call('jun', 'roomJoin', { code, cls: '__proto__' })).status, 400);
  const results = await Promise.all([join(), join('jun')]);
  assert.deepEqual(results.map(r => r.status).sort(), [200, 409]);
  const { users, state, seat } = results.find(r => r.status === 200);
  assert.equal(seat, 1);
  assert.equal(users[0], 'hana');
  assert.deepEqual(state, createMatch('staff_nurse', 'sniper'));
  const outsider = users[1] === 'jun' ? 'asad' : 'jun';
  for (const action of ['roomRead', 'roomPlay', 'roomLeave']) {
    const res = await call(outsider, action, { code });
    assert.equal(res.status, 410);
    assert.equal(res.users, undefined);
  }
  assert.equal((await join(users[1])).seat, 1);
});

test('a committed move is hidden and cannot be replaced by another tab, a stale round or a forged result', async () => {
  const { code, join, play, call, now } = await server();
  const start = await join();
  assert.equal(start.deadline - now(), 40000);
  assert.equal((await play('hana', 1, 'B')).status, 400);
  assert.equal((await play('hana', 1, 'Z', 2)).status, 400);
  assert.equal((await play('hana', 2, 'X')).status, 400);
  await call('hana', 'roomPlay', {
    code, round: 1, choice: { move: 'Z', step: 1, hit: 100 }, winner: 0, seat: 1, state: { winner: 0 },
  });
  await play('hana', 1, 'G');
  const pending = await call('asad', 'roomRead', { code });
  assert.deepEqual(pending.locked, [true, false]);
  assert.deepEqual(pending.state, start.state);
  assert.doesNotMatch(JSON.stringify(pending), /"move"|"step"|"choice"|"choices"|private@example/);
  const next = await play('asad', 1, 'Z', -1);
  assert.deepEqual(next.state, resolveRound(start.state, [{ move: 'Z', step: 1 }, { move: 'Z', step: -1 }]));
  assert.deepEqual((await play('hana', 1, 'X')).locked, [false, false]);
});

test('old locked rides can finish, while new moves cannot request legacy vehicle attacks', async () => {
  const { code, now, store, call, play } = await server();
  const key = 'awa:arena:room:' + code;
  const log = JSON.parse(await store.get(key));
  log[0].cls = 'bus_captain';
  log.push({ at: now(), user: 'asad', cls: 'delivery_rider' });
  for (const seat of [0, 1, 0, 1, 0]) {
    log.push({ at: now(), seat, choice: { move: log.length === 6 ? 'B' : 'Z', step: 0 } });
  }
  await store.set(key, JSON.stringify(log));
  const finished = await play('asad', 3, 'Z');
  assert.equal(finished.state.log[2].sides[0].damage, 24);
  for (const user of ['hana', 'asad']) {
    const forged = await call(user, 'roomPlay', { code, round: 4, legacyRides: true, ridePassives: false,
      choice: { move: 'B', step: 0, legacyRides: true, ridePassives: false } });
    assert.equal(forged.status, 400);
  }
  await play('hana', 4, 'Z');
  assert.equal((await play('asad', 4, 'Z')).state.round, 5);
});

test('simultaneous commitments resolve exactly once and friend matches never pay or rank', async () => {
  const { code, join, play, call, store } = await server();
  let { state } = await join();
  for (let i = 1; i <= MAX_ROUNDS && state.winner === null; i++) {
    await Promise.all([play('hana', i, 'Z'), play('asad', i, 'Z')]);
    const room = await call('hana', 'roomRead', { code });
    state = resolveRound(state, [{ move: 'Z', step: 0 }, { move: 'Z', step: 0 }]);
    assert.deepEqual(room.state, state);
  }
  const done = await call('asad', 'roomRead', { code });
  assert.equal(done.phase, 'ended');
  assert.equal(done.reason, 'complete');
  assert.equal(done.reward, undefined);
  assert.equal(await store.zscore('awa:arena:ladder', 'hana'), null);
  assert.equal(await store.get('awa:arena:rec:asad'), null);
  assert.equal((await call('hana', 'result', { duel: code, won: true })).status, 404);
});

test('a late choice cannot reverse a timeout, two idle seats draw and leaving forfeits', async () => {
  for (const active of [null, 'hana', 'asad']) {
    const { join, play, advance, call, code } = await server();
    await join();
    if (active) await play(active, 1, 'Z');
    advance(40001);
    const result = await play('hana', 1, 'G');
    assert.equal(result.phase, 'ended');
    assert.equal(result.reason, 'timeout');
    assert.equal(result.state.winner, ['hana', 'asad'].indexOf(active));
    assert.deepEqual((await call('asad', 'roomLeave', { code })).state, result.state);
  }
  const { join, code, call } = await server();
  await join();
  const left = await call('hana', 'roomLeave', { code });
  assert.equal(left.reason, 'forfeit');
  assert.equal(left.state.winner, 1);
});

test('waiting rooms can be cancelled, time out after three minutes and expire completely', async () => {
  const { code, join, call, advance } = await server();
  assert.equal((await call('hana', 'roomLeave', { code })).phase, 'cancelled');
  assert.equal((await join()).status, 410);
  const fresh = await call('hana', 'roomCreate', { cls: 'karaoke_host' });
  advance(180001);
  assert.equal((await call('hana', 'roomRead', { code: fresh.code })).phase, 'cancelled');
  advance(900000);
  assert.equal((await call('hana', 'roomRead', { code: fresh.code })).status, 410);
});

test('an out-of-order pointer write cannot undo a resolved round or reopen a locked slot', async () => {
  const { code, join, play, call, store } = await server();
  const key = 'awa:arena:room:' + code;
  await join();
  const older = await store.get(key);
  await play('hana', 1, 'Z');
  const committed = await play('asad', 1, 'T');
  await store.setEx(key, older, 900);
  assert.deepEqual((await call('hana', 'roomRead', { code })).state, committed.state);
  assert.deepEqual((await play('hana', 1, 'C')).state, committed.state);
  assert.equal((await play('hana', 2, 'Z', 1)).status, 400, 'rooted by the Sniper');
  assert.equal((await play('asad', 2, 'T')).status, 400, 'technique is cooling down');
  assert.deepEqual((await play('hana', 2, 'Z')).locked, [true, false]);
});
