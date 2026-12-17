import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLASSES } from '../src/data/classes.js';
import { moveKeysFor, VALID_CLASSES } from '../src/arena/rules.js';
import { advanceLiveMatch, createLiveMatch, LIVE_CD, liveSkillText, reachFor } from '../src/arena/liveCombat.js';
import { practiceInput } from '../src/arena/livePractice.js';

const match = (a = 'sniper', b = 'swordsman') => createLiveMatch([a, b], 1800000000037);
const at = (s, ms, ...inputs) => advanceLiveMatch(s, inputs, s.start + ms);

test('either fighter can move and shoot while the other sends no input', () => {
  for (const seat of [0, 1]) {
    const s = match('sniper', 'sniper');
    const me = s.fighters[seat], rival = s.fighters[1 - seat];
    const before = { ...rival };
    const act = input => seat ? [undefined, input] : [input];
    const direction = seat ? -1 : 1;
    at(s, 0, ...act({ x: direction, y: 1 }));
    assert.ok(me.y > 200);
    assert.ok(seat ? me.x < 700 : me.x > 300);
    at(s, 50, ...act({ key: 'Z', damage: 1000, winner: seat }));
    const hit = me.cast.hit;
    advanceLiveMatch(s, [], hit);
    assert.equal(s.projectiles.length, 1);
    assert.deepEqual(rival, before);
    advanceLiveMatch(s, [], hit + 300);
    assert.equal(rival.hp, 84);
    assert.equal(s.projectiles.length, 0);
    assert.equal(s.winner, null);
    assert.deepEqual(s.events.map(e => e.type), ['cast', 'launch', 'hit']);
  }
});

test('guard and dash cancel the wind-up, keep the spent cooldown and end on their own timers', () => {
  for (const dash of [false, true]) {
    const s = match(), [me, rival] = s.fighters;
    at(s, 0, { key: 'Z' });
    at(s, 50, { key: 'G', y: dash ? 1 : 0 });
    const expires = s.now + (dash ? 350 : 850);
    assert.equal(me.cast.key, 'G');
    assert.equal(me.cd.Z, s.start + LIVE_CD.Z);
    assert.equal(me.cd.G, s.now + LIVE_CD.G);
    assert.equal(dash ? me.dodgeUntil : me.guardUntil, expires);
    assert.equal(me.charge, dash ? 0 : 1);
    assert.equal(me.block, dash ? 0 : 23);
    advanceLiveMatch(s, [], expires);
    assert.equal(me.cast, null);
    assert.equal(me.block, 0);
    assert.equal(me.y > 200, dash);
    at(s, 1000);
    assert.equal(rival.hp, 100);
    assert.ok(!s.events.some(e => e.type === 'launch'));
  }
});

test('an airborne shot survives a guard by the shooter and the defender can still block or dodge', () => {
  for (const defence of ['none', 'guard', 'dash']) {
    const s = match();
    at(s, 0, { key: 'Z' });
    at(s, 300);
    assert.equal(s.projectiles.length, 1);
    const copy = JSON.parse(JSON.stringify(s));
    const response = defence === 'none' ? undefined : { key: 'G', x: defence === 'dash' ? -1 : 0 };
    at(copy, 350, { key: 'G' }, response);
    at(copy, 750);
    const result = copy.events.at(-1);
    assert.equal(copy.fighters[1].hp, defence === 'none' ? 84 : 100);
    if (defence === 'dash') assert.equal(result.label, 'Dodged');
    else assert.equal(result.blocked, defence === 'guard' ? 16 : 0);
  }
});

test('the countdown discards early taps, buffers late taps and the deadline freezes the result', () => {
  const s = match(), [me] = s.fighters;
  assert.equal(s.start - s.now, 3000);
  assert.equal(s.end - s.start, 90000);
  at(s, -500, { key: 'X', x: 1 });
  assert.equal(me.queued, null);
  assert.equal(me.x, 300);
  at(s, -100, { key: 'Z' });
  assert.equal(me.cast, null);
  at(s, 0);
  assert.equal(me.cast.key, 'Z');
  at(s, 1100);
  at(s, 1150, { key: 'Z' });
  at(s, 1350);
  assert.equal(me.cast, null);
  at(s, 1400);
  assert.equal(me.cast.start, s.start + 1400);
  at(s, 95000);
  assert.equal(s.now, s.end);
  assert.equal(s.winner, 0);
  const result = JSON.stringify(s);
  at(s, 96000, {}, { key: 'B' });
  assert.equal(JSON.stringify(s), result);
  assert.equal(at(match(), 90000).winner, -1);
});

test('all 56 classes can cast their playable buttons and practice uses only legal controls', () => {
  assert.equal(CLASSES.length, 56);
  assert.deepEqual(new Set(CLASSES.map(c => c.id)), VALID_CLASSES);
  for (const { id } of CLASSES) {
    const keys = moveKeysFor(id);
    for (const key of keys) {
      const s = match(id);
      s.fighters[1].x = 400;
      const when = key === 'B' ? 7000 : 0;
      at(s, when - 50);
      at(s, when, { key });
      const me = s.fighters[0];
      assert.equal(me.cast?.key, key, id);
      assert.ok(liveSkillText(id, key), id + '/' + key);
      assert.equal(me.cd[key], s.now + LIVE_CD[key], id);
      advanceLiveMatch(s, [], me.cast.end);
      assert.equal(me.last, key, id);
      assert.equal(me.cast, null, id);
      for (const f of s.fighters) assert.ok([f.hp, f.charge, f.x, f.y].every(Number.isFinite), id);
    }

    const s = match('swordsman', id);
    const idle = { x: 0, y: 0, attack: false, key: null };
    assert.deepEqual(practiceInput(s, 1, s.start), idle, id);
    at(s, 200);
    for (let ms = 250; ms <= 4000 && s.winner === null; ms += 50) {
      const input = practiceInput(s, 1, s.now);
      assert.ok(Math.hypot(input.x, input.y) <= 1 + 1e-9, id);
      if (input.key) assert.ok(keys.includes(input.key), id);
      at(s, ms, undefined, input);
    }
    assert.ok(s.seq > 0, id + ' took action against an idle opponent');
    assert.deepEqual(practiceInput(s, 1, s.end), idle, id);
  }
});

test('bus and scooter speed are always on and B cannot be cast even after the ultimate unlock time', () => {
  for (const [id, speed] of [['bus_captain', 240], ['delivery_rider', 270]]) {
    const s = match(id), [me, rival] = s.fighters;
    assert.equal(reachFor(id, 'B'), 0);
    assert.ok(!('B' in me.cd));
    at(s, 7000);
    at(s, 7050, { x: 1, key: 'B' });
    assert.equal(me.vx, speed);
    assert.equal(me.queued, null);
    assert.equal(me.cast, null);
    assert.equal(rival.hp, 100);
    assert.equal(s.seq, 0);
  }
});

test('the third stop empowers one bus ram and slingbag damage scales below 35 life', () => {
  const s = match('bus_captain'), [driver, target] = s.fighters;
  target.x = 420;
  at(s, -50);
  for (const [key, damage] of [['Z', 14], ['C', 5], ['T', 17], ['Z', 18]]) {
    const hp = target.hp;
    advanceLiveMatch(s, [{ key }], s.now + 50);
    advanceLiveMatch(s, [], driver.cast.end);
    assert.equal(hp - target.hp, damage, key);
  }
  assert.equal(driver.mark, null);
  assert.equal(driver.block, 10);
  for (const [hp, expected] of [[35, 14], [34, 18]]) {
    const r = match('delivery_rider'), rival = r.fighters[1];
    rival.x = 400;
    rival.hp = hp;
    at(r, 0, { attack: true });
    at(r, 300);
    assert.equal(rival.hp, hp - expected);
  }
});
