import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLASSES } from '../src/data/classes.js';
import { moveKeysFor, VALID_CLASSES } from '../src/arena/rules.js';
import {
  advanceLiveMatch, canLiveCast, createLiveMatch, liveAim, liveSkillText, liveStats, liveTiming, MAX_SP, reachFor, SP_REGEN,
} from '../src/arena/liveCombat.js';
import { practiceInput } from '../src/arena/livePractice.js';
import { idleInput, readLiveInput } from '../src/arena/liveInput.js';

const match = (a = 'sniper', b = 'swordsman') => createLiveMatch([a, b], 1800000000037);
const at = (s, ms, ...inputs) => advanceLiveMatch(s, inputs, s.start + ms);
const tap = (key, ax = 1, ay = 0) => ({ key, ax, ay });

test('the first legal press keeps its aim through heartbeats and movement before the next sample', () => {
  const s = match(), controls = idleInput();
  const send = (input, ms) => readLiveInput(controls, { ...idleInput(), ...input }, s, 0, s.start + ms);
  send(tap('X'), -1);
  assert.equal(controls.key, null);
  at(s, 0);
  assert.ok(send(tap('Z', 0, 1), 1));
  assert.equal(send({ x: Infinity }, 2), false);
  send({ x: 1, y: 1, ax: 1 }, 10);
  send({ ...tap('X'), x: 1, y: 1 }, 20);
  assert.ok(Math.abs(Math.hypot(controls.x, controls.y) - 1) < 1e-9);
  at(s, 50, controls);
  const { key, ax, ay } = s.fighters[0].cast;
  assert.deepEqual({ key, ax, ay }, tap('Z', 0, 1));
  assert.equal(controls.key, null);
  send(tap('X'), 55);
  assert.equal(controls.key, null);
});

test('either fighter can strafe and fire one aimed shot while the other sends no input', () => {
  for (const seat of [0, 1]) {
    const s = match('sniper', 'sniper');
    const me = s.fighters[seat], rival = s.fighters[1 - seat];
    const act = input => seat ? [undefined, input] : [input];
    const direction = seat ? -1 : 1;
    at(s, 0, ...act({ y: 1, ax: direction, ay: 0 }));
    assert.ok(me.y > 200);
    assert.equal(me.x, seat ? 700 : 300);
    at(s, 50, ...act({ key: 'Z', ax: direction, ay: 0, damage: 1000, winner: seat }));
    const hit = me.cast.hit;
    advanceLiveMatch(s, [], hit);
    assert.equal(s.projectiles.length, 1);
    assert.equal(Math.sign(s.projectiles[0].vx), direction);
    assert.equal(s.projectiles[0].vy, 0);
    assert.equal(rival.hp, 100);
    advanceLiveMatch(s, [], hit + 300);
    assert.equal(rival.hp, 84);
    assert.equal(s.projectiles.length, 0);
    assert.equal(s.winner, null);
    assert.deepEqual(s.events.map(e => e.type), ['cast', 'launch', 'hit']);
    at(s, 5000, ...act({ ax: direction, ay: 0, attack: true })); // Old hold-to-attack client.
    assert.equal(rival.hp, 84);
    assert.equal(me.cast, null);
  }
});

test('the last aim survives movement, locks on press and grants no charge for missing', () => {
  const s = match(), [me, rival] = s.fighters;
  at(s, 0, { ax: 0, ay: 1 });
  at(s, 50, { ...tap('Z', 0, 0), x: 1 });
  assert.ok(me.x > 300);
  assert.equal(me.y, 200);
  const hit = me.cast.hit;
  advanceLiveMatch(s, [{ ax: 1, ay: 0 }], hit);
  assert.equal(s.projectiles[0].vx, 0);
  assert.ok(s.projectiles[0].vy > 0);
  advanceLiveMatch(s, [], hit + 500);
  assert.ok(s.events.some(e => e.type === 'miss'));
  assert.equal(rival.hp, 100);
  assert.equal(me.charge, 0);
});

test('one tap over multiple simulation steps casts once even if several cooldowns elapse', () => {
  const s = match();
  at(s, 0);
  at(s, 4000, tap('Z'));
  assert.equal(s.fighters[0].cast.start, s.now);
  assert.equal(s.fighters[1].hp, 100);
  at(s, 5000);
  assert.equal(s.fighters[1].hp, 84);
});

test('a melee swing in empty space spends its cooldown without chasing or turning toward the rival', () => {
  for (const [range, ax] of [[400, 1], [100, -1]]) {
    const s = match('swordsman'), [me, rival] = s.fighters;
    rival.x = me.x + range;
    at(s, 0, tap('Z', ax));
    assert.equal(me.cast.key, 'Z');
    assert.equal(me.cd.Z, s.start + me.interval);
    at(s, 1000);
    assert.equal(me.x, 300);
    assert.equal(rival.hp, 100);
    assert.equal(me.charge, 0);
    assert.ok(s.events.some(e => e.type === 'miss'));
  }
});

test('guard and dash cancel a regular spell wind-up without refunding SP or cooldown', () => {
  for (const dash of [false, true]) {
    const s = match('wizard'), [me, rival] = s.fighters;
    const cast = liveTiming(me.cls, 'X');
    at(s, 0, tap('X'));
    assert.equal(me.sp, MAX_SP - cast.cost);
    at(s, 50, { key: 'G', y: dash ? 1 : 0 });
    const expires = s.now + (dash ? 350 : 850);
    assert.equal(me.cast.key, 'G');
    assert.equal(me.cd.X, s.start + cast.cooldown);
    assert.equal(me.cd.G, s.now + liveTiming(me.cls, 'G').cooldown);
    assert.equal(dash ? me.dodgeUntil : me.guardUntil, expires);
    assert.equal(me.charge, dash ? 0 : 1);
    assert.equal(me.block, dash ? 0 : 23);
    advanceLiveMatch(s, [], expires);
    assert.equal(me.cast, null);
    assert.equal(me.block, 0);
    assert.equal(me.y > 200, dash);
    at(s, 1000);
    assert.ok(Math.abs(me.sp - (MAX_SP - cast.cost + SP_REGEN)) < 1e-8);
    assert.equal(rival.hp, 100);
    assert.ok(!s.events.some(e => e.type === 'launch'));
  }
});

test('instant shots launch on press and stay in flight through a guard, with one hit on arrival', () => {
  for (const [cls, key, damage] of [['sniper', 'X', 15], ['wizard', 'B', 24]]) {
    const s = match(cls), [me, rival] = s.fighters;
    const start = key === 'B' ? 7000 : 0;
    at(s, start - 50);
    at(s, start, { ...tap(key), y: 1 });
    assert.equal(me.cast.start, me.cast.hit);
    assert.equal(me.cast.end, s.now + liveTiming(cls, key).recovery);
    assert.equal(me.vy, 190, 'no wind-up slowdown on an instant release');
    assert.equal(s.projectiles[0].start, s.now);
    assert.equal(s.projectiles[0].oy, me.y);
    assert.equal(s.projectiles[0].ty, me.y);
    assert.equal(rival.hp, 100);
    at(s, start + 50, tap('G'));
    at(s, start + 1000);
    assert.equal(rival.hp, 100 - damage);
    assert.equal(s.events.filter(e => e.type === 'launch').length, 1);
    assert.equal(s.events.filter(e => e.type === 'hit').length, 1);
  }
});

test('instant melee and defence resolve together before recovery, in either seat order', () => {
  for (const seat of [0, 1]) {
    const s = match('swordsman', 'swordsman');
    const attacker = s.fighters[seat], defender = s.fighters[1 - seat];
    s.fighters[1].x = 400;
    at(s, 0, tap(seat ? 'T' : 'X'), tap(seat ? 'X' : 'T', -1));
    assert.equal(defender.hp, 97, '14 block stops part of the 17 damage strike immediately');
    assert.equal(attacker.charge, 2);
    assert.equal(canLiveCast(attacker, 'C', s.now), false);
    advanceLiveMatch(s, [], attacker.cast.end);
    assert.equal(defender.hp, 97);
    assert.equal(canLiveCast(attacker, 'C', s.now), true);
  }
});

test('an airborne shot survives a guard by the shooter and the defender can still block or dodge', () => {
  for (const defence of ['none', 'guard', 'dash']) {
    const s = match();
    at(s, 0, tap('Z'));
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

test('taps during the countdown, recovery or cooldown never queue a cast', () => {
  const s = match(), [me] = s.fighters;
  assert.equal(s.start - s.now, 3000);
  assert.equal(s.end - s.start, 90000);
  at(s, -100, { key: 'X', x: 1 });
  assert.equal(me.x, 300);
  at(s, 0);
  assert.equal(me.cast, null);
  at(s, 50, tap('Z'));
  const { end } = me.cast, ready = me.cd.Z;
  advanceLiveMatch(s, [], end - 100);
  advanceLiveMatch(s, [{ key: 'X' }], end - 50);
  advanceLiveMatch(s, [], end);
  assert.equal(me.cast, null);
  assert.equal(me.sp, MAX_SP);
  advanceLiveMatch(s, [], ready - 100);
  advanceLiveMatch(s, [], ready - 50);
  const early = tap('Z');
  advanceLiveMatch(s, [early], ready - 1);
  advanceLiveMatch(s, [early], ready);
  assert.equal(me.cast, null);
  assert.ok(canLiveCast(me, 'Z', s.now));
  advanceLiveMatch(s, [{ key: 'Z' }], ready + 50);
  assert.equal(me.cast.start, ready + 50);
});

test('the deadline freezes the result even if one fighter never sent an input', () => {
  const s = match();
  at(s, 0, tap('Z'));
  at(s, 95000);
  assert.equal(s.now, s.end);
  assert.equal(s.winner, 0);
  const result = JSON.stringify(s);
  at(s, 96000, {}, { key: 'B' });
  assert.equal(JSON.stringify(s), result);
  assert.equal(at(match(), 90000).winner, -1);
});

test('SP limits paid skills, regenerates on the match clock and leaves basic attacks available', () => {
  const s = match(), [me] = s.fighters;
  assert.equal(me.sp, MAX_SP);
  assert.equal(MAX_SP, 100);
  assert.equal(SP_REGEN, 6);
  me.sp = 20;
  at(s, 0, tap('X'));
  assert.equal(me.cast, null);
  assert.equal(me.cd.X, 0);
  assert.equal(canLiveCast(me, 'X', s.now), false);
  assert.equal(canLiveCast(me, 'Z', s.now), true);
  assert.equal(canLiveCast(me, 'G', s.now), true);
  at(s, 1000);
  assert.ok(Math.abs(me.sp - 26) < 1e-8);
  assert.equal(me.cast, null);
  assert.equal(canLiveCast(me, 'X', s.now), true);
  at(s, 1050, tap('X'));
  assert.equal(me.cast.key, 'X');
  assert.ok(me.sp > 2 && me.sp < 3);
  at(s, 30000);
  assert.equal(me.sp, MAX_SP);
});

test('attack speed governs Z independently of haste on other casts', () => {
  const timings = CLASSES.map(({ id }) => ({ ...liveStats(id), cls: id, x: liveTiming(id, 'X') }));
  timings.sort((a, b) => a.haste - b.haste);
  const slow = timings[0], fast = timings.at(-1);
  assert.ok(fast.haste > slow.haste);
  assert.ok(fast.x.cooldown < slow.x.cooldown);
  assert.equal(fast.x.recovery, slow.x.recovery);
  assert.deepEqual(liveTiming(fast.cls, 'G'), liveTiming(slow.cls, 'G'));
  assert.ok(liveStats('pistoler').aspd > liveStats('sniper').aspd);
  for (const stat of timings) {
    assert.equal(liveTiming(stat.cls, 'Z').cooldown, stat.interval, stat.cls);
    assert.ok(Math.abs(stat.aspd - 1000 / stat.interval) < 0.01, stat.cls);
  }
});

test('all classes use the advertised SP and cooldowns for their playable buttons', () => {
  assert.equal(CLASSES.length, 57);
  assert.deepEqual(new Set(CLASSES.map(c => c.id)), VALID_CLASSES);
  const costs = { Z: 0, X: 24, C: 18, T: 30, B: 45, G: 0 };
  for (const { id, style } of CLASSES) {
    const keys = moveKeysFor(id);
    for (const key of keys) {
      const s = match(id);
      s.fighters[1].x = 400;
      const when = key === 'B' ? 7000 : 0;
      at(s, when - 50);
      const me = s.fighters[0];
      if (key === 'B') assert.equal(canLiveCast(me, key, s.now), false);
      const preview = liveAim(s, 0, key);
      at(s, when, tap(key));
      const timing = liveTiming(id, key);
      assert.equal(me.cast?.key, key, id);
      assert.ok(liveSkillText(id, key), id + '/' + key);
      assert.equal(me.cd[key], s.now + timing.cooldown, id);
      assert.equal(timing.cost, costs[key], id);
      assert.equal(me.sp, MAX_SP - timing.cost, id);
      assert.equal(me.interval, liveStats(id).interval, id);
      assert.equal(me.haste, liveStats(id).haste, id);
      assert.equal(me.aspd, liveStats(id).aspd, id);
      if (key !== 'G') {
        for (const field of ['attack', 'projectile', 'reach', 'arc', 'radius', 'travel']) {
          assert.equal(me.cast[field], preview[field], id + '/' + key + ' ' + field);
        }
        assert.equal(me.cast.hit - s.now, timing.windup, id + '/' + key);
        assert.equal(me.cast.end - me.cast.hit, timing.recovery, id + '/' + key);
        const delayed = key === 'Z' || (style === 'magic' && key !== 'B');
        assert.equal(timing.windup > 0, delayed, id + '/' + key);
        assert.equal(me.last, delayed ? null : key, id + '/' + key);
        assert.equal(s.events.some(e => e.type === 'launch'), !delayed && preview.projectile, id + '/' + key);
      }
      advanceLiveMatch(s, [], me.cast.end);
      assert.equal(me.last, key, id);
      assert.equal(me.cast, null, id);
      for (const f of s.fighters) assert.ok([f.hp, f.charge, f.x, f.y].every(Number.isFinite), id);
    }
  }
});

test('practice uses movement, aim and single presses without a held attack flag', () => {
  for (const { id } of CLASSES) {
    const s = match('swordsman', id), keys = moveKeysFor(id);
    const idle = practiceInput(s, 1, s.start);
    assert.ok(!idle.x && !idle.y && !idle.key, id);
    at(s, 200);
    for (let ms = 250; ms <= 4000 && s.winner === null; ms += 50) {
      const input = practiceInput(s, 1, s.now);
      assert.ok(Math.hypot(input.x, input.y) <= 1 + 1e-9, id);
      assert.ok(Math.hypot(input.ax, input.ay) <= 1 + 1e-9, id);
      assert.ok(!('attack' in input), id);
      if (input.key) {
        assert.ok(keys.includes(input.key), id);
        assert.ok(canLiveCast(s.fighters[1], input.key, s.now), id);
        assert.equal(practiceInput(s, 1, s.now).key, null, id + ' taps a skill only once');
      }
      at(s, ms, undefined, input);
    }
    assert.ok(s.seq > 0, id + ' took action against an idle opponent');
    assert.deepEqual(practiceInput(s, 1, s.end), idle, id);
  }
});

test('vehicle speed is always on and B cannot be cast even after the ultimate unlock time', () => {
  for (const [id, speed] of [['bus_captain', 240], ['delivery_rider', 270], ['grab_driver', 255]]) {
    const s = match(id), [me, rival] = s.fighters;
    assert.equal(reachFor(id, 'B'), 0);
    assert.ok(!('B' in me.cd));
    at(s, 7000);
    at(s, 7050, { x: 1, key: 'B' });
    assert.equal(me.vx, speed);
    assert.equal(canLiveCast(me, 'B', s.now), false);
    assert.equal(me.cast, null);
    assert.equal(rival.hp, 100);
    assert.equal(s.seq, 0);
  }
});

test('the Grab driver can take a booking and spend Fare on a live Drop-off', () => {
  const s = match('grab_driver'), [driver, target] = s.fighters;
  target.x = 420;
  at(s, 0, tap('Z'));
  advanceLiveMatch(s, [], driver.cast.end);
  assert.equal(driver.mark, 'Booked');
  assert.equal(driver.charge, 2);
  const before = target.x, life = target.hp;
  advanceLiveMatch(s, [tap('X')], s.now + 50);
  assert.equal(life - target.hp, 23);
  assert.ok(target.x > before);
  assert.equal(driver.mark, null);
  assert.equal(driver.charge, 0);
});

test('the third stop empowers one bus ram and slingbag damage scales below 35 life', () => {
  const s = match('bus_captain'), [driver, target] = s.fighters;
  target.x = 420;
  at(s, -50);
  for (const [key, damage] of [['Z', 14], ['C', 5], ['T', 17], ['Z', 18]]) {
    const hp = target.hp;
    advanceLiveMatch(s, [tap(key)], s.now + 50);
    advanceLiveMatch(s, [], driver.cast.end);
    assert.equal(hp - target.hp, damage, key);
  }
  assert.equal(driver.mark, null);
  assert.equal(driver.block, 10);
  for (const [hp, expected] of [[35, 14], [34, 18]]) {
    const r = match('delivery_rider'), rival = r.fighters[1];
    rival.x = 400;
    rival.hp = hp;
    at(r, 0, tap('Z'));
    advanceLiveMatch(r, [], r.fighters[0].cast.hit);
    assert.equal(rival.hp, hp - expected);
  }
});
