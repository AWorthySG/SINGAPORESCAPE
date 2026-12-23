import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FOLLOW_UPS, FOLLOW_WINDOW, READY_WINDOW, planFollow, buttonAim, canFollow, followAim, followState } from '../src/ui/liveFollowUp.js';
import { basicTarget } from '../src/arena/liveLock.js';
import { VALID_CLASSES, moveKeysFor } from '../src/arena/rules.js';
import { canLiveCast, createLiveMatch } from '../src/arena/liveCombat.js';

test('an active button tap uses the ring, while dragging and an unlocked tap use manual aim', () => {
  const s = createLiveMatch(['sniper', 'rogue'], 0);
  const manual = { ax: 0, ay: -1 }, locked = basicTarget(s, 0, s.start);
  for (const key of ['X', 'C', 'T', 'B']) {
    assert.deepEqual(buttonAim(s, 0, key, locked, manual, false), { seat: 1, ax: 1, ay: 0 });
    assert.deepEqual(buttonAim(s, 0, key, locked, manual, true), manual);
    assert.deepEqual(buttonAim(s, 0, key, null, manual, false), manual);
  }
  assert.deepEqual(buttonAim(s, 0, 'G', locked, manual, false), manual);
});

test('a queued drag survives basic acknowledgement, aim changes and retargeting', () => {
  const s = createLiveMatch(['sniper', 'rogue'], 0), f = s.fighters[0];
  const original = { ax: -1, ay: 0 }, locked = basicTarget(s, 0, s.start);
  const next = planFollow(f, 'X', s.start, { key: 'Z', time: s.start,
    until: s.start + 300, previous: -1, cooldown: f.cd.Z });
  next.direction = buttonAim(s, 0, 'X', locked, original, true);
  f.cast = { key: 'Z', start: s.start + 50, end: s.start + 850 };
  assert.equal(followState(f, next, s.start + 100), 'wait');
  original.ax = 0;
  original.ay = 1;
  assert.equal(followState(f, next, f.cast.end), 'send');
  assert.deepEqual(followAim(s, 0, next, locked, original, true), { ax: -1, ay: 0 });
});

test('a queued tap follows the selected rival and keeps self-defence available on losing sight', () => {
  const s = createLiveMatch(['sniper', 'rogue', 'knight', 'monk'], 0, { map: 'court', mode: 'ffa4' });
  const [me, rival, closer] = s.fighters, manual = { ax: -1, ay: 0 };
  Object.assign(me, { x: 200, y: 100 });
  Object.assign(rival, { x: 400, y: 100 });
  const chosen = basicTarget(s, 0, s.start, 1);
  const tap = key => ({ key, direction: buttonAim(s, 0, key, chosen, manual, false) });
  const shot = tap('X'), retreat = tap('C');
  Object.assign(closer, { x: 290, y: 100 });
  Object.assign(rival, { x: 200, y: 350 });
  const current = basicTarget(s, 0, s.start + 100);
  assert.equal(current.seat, 2);
  assert.deepEqual(followAim(s, 0, shot, current, manual, true), { seat: 1, ax: 0, ay: 1 });
  rival.hp = 0;
  assert.equal(followAim(s, 0, shot, current, manual, true), null);
  assert.deepEqual(followAim(s, 0, retreat, current, manual, true), retreat.direction);
  assert.deepEqual(followAim(s, 0, shot, current, manual, false), manual);
  assert.deepEqual(followAim(s, 0, { key: 'X' }, current, manual, true), manual);
});

test('each Arena combo gives two distinct playable choices, including mounted classes', () => {
  for (const cls of VALID_CLASSES) {
    const [first, options] = FOLLOW_UPS[cls];
    const keys = [first, ...Object.keys(options)];
    assert.equal(keys.length, 3, cls);
    assert.equal(new Set(keys).size, 3, cls);
    for (const key of keys) assert.ok(moveKeysFor(cls).includes(key), cls + ' ' + key);
  }
});

function recovering(cls = 'sniper') {
  const state = createLiveMatch([cls, 'rogue'], 10000);
  const f = state.fighters[0], start = state.start + 10000;
  f.cast = { start, end: start + 1000, key: 'X' };
  const next = { key: 'T', from: 'X', start, at: f.cast.end };
  return { f, next, at: f.cast.end };
}

test('a manual follow-up can be selected near recovery but never sent early', () => {
  const { f, next, at } = recovering();
  assert.equal(canFollow(f, 'T', at - FOLLOW_WINDOW - 1), false);
  assert.equal(canFollow(f, 'T', at - FOLLOW_WINDOW), true);
  assert.equal(canFollow(f, 'T', at), false);
  assert.equal(canFollow(f, 'G', at - 1), false);
  assert.equal(canLiveCast(f, 'G', at - 1), true);
  assert.equal(canLiveCast(f, 'T', at - 1), false);
  assert.equal(followState(f, next, at - 1), 'wait');
  assert.equal(followState(f, next, at), 'send');
  f.last = 'X';
  f.cast = null;
  assert.equal(followState(f, next, at + 50), 'send');
  assert.equal(followState(f, next, at + 400), 'drop');
});

test('passives, cooldowns, low SP, interruption and knockout stop a follow-up', () => {
  const { f, next, at } = recovering('delivery_rider');
  assert.equal(canFollow(f, 'B', at - 100), false);
  assert.equal(canFollow(f, 'X', at - 100), false);
  f.cd.T = at + 1;
  assert.equal(canFollow(f, 'T', at - 100), false);
  assert.equal(followState(f, next, at), 'drop');
  f.cd.T = 0;
  f.sp = 0;
  assert.equal(canFollow(f, 'T', at - 100), false);
  assert.equal(followState(f, next, at), 'drop');
  f.sp = 100;
  f.cast.key = 'G';
  assert.equal(followState(f, next, at - 20), 'drop');
  f.cast.key = 'X';
  f.hp = 0;
  assert.equal(followState(f, next, at), 'drop');
});

test('a second skill waits for its own opener even before the cast is visible', () => {
  const s = createLiveMatch(['wizard', 'monk'], 0), me = s.fighters[0];
  const sent = { key: 'X', time: s.start, until: s.start + 300, previous: -1, cooldown: 0 };
  const next = planFollow(me, 'T', s.start + 15, sent);
  assert.equal(planFollow(me, 'X', s.start + 15, sent), null);
  assert.equal(followState(me, next, s.start + 90), 'wait');
  assert.equal(followState(me, { ...next }, sent.until), 'drop');
  me.cast = { key: 'X', start: s.start + 50, end: s.start + 950 };
  assert.equal(followState(me, next, s.start + 120), 'wait');
  assert.equal(next.at, me.cast.end);
  assert.equal(followState(me, next, me.cast.end), 'send');
  me.cast.key = 'G';
  assert.equal(followState(me, next, me.cast.end), 'drop');
});

test('cooldown grace buffers one manual skill and never sends before the deadline', () => {
  const { f, at } = recovering();
  f.cd.T = at + READY_WINDOW;
  const next = planFollow(f, 'T', at - 10);
  assert.equal(followState(f, next, at), 'wait');
  f.cast = null;
  f.last = 'X';
  assert.equal(followState(f, next, f.cd.T), 'send');
  assert.equal(planFollow(f, 'T', at - 1), null);
  const free = planFollow(f, 'T', at);
  assert.equal(followState(f, free, f.cd.T - 1), 'wait');
  assert.equal(followState(f, free, f.cd.T), 'send');
  f.sp = 0;
  assert.equal(followState(f, free, f.cd.T), 'drop');
});
