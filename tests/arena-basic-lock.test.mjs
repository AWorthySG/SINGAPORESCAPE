import { test } from 'node:test';
import assert from 'node:assert/strict';
import { advanceLiveMatch, createLiveMatch, liveTiming, reachFor } from '../src/arena/liveCombat.js';
import { basicTarget, createBasicLock, dragBasicTarget, lockedSkillAim, LOCK_FRESH_MS } from '../src/arena/liveLock.js';
import { planFollow, canFollow, followState } from '../src/ui/liveFollowUp.js';
import { liveClientPoint, livePoint } from '../src/ui/liveStage.js';

const court = (cls = 'sniper') => createLiveMatch([cls, 'swordsman'], 1800000000037);
const four = mode => createLiveMatch(Array(4).fill('pistoler'), 1800000000037, { mode, map: 'court' });
const put = (fighter, x, y) => Object.assign(fighter, { x, y });

test('priority breaks ties by distance, then respects a manual choice until it becomes unavailable', () => {
  const s = four('2v2'), [me, near, ally, far] = s.fighters;
  put(me, 500, 200);
  put(near, 400, 200);
  put(ally, 550, 200);
  put(far, 710, 200);
  ally.hp = 1;
  for (const priority of ['nearest', 'lowHP', 'lowPct']) {
    assert.equal(basicTarget(s, 0, s.start, null, null, priority).seat, 1);
  }
  far.hp = 20;
  assert.equal(basicTarget(s, 0, s.start).seat, 1);
  for (const priority of ['lowHP', 'lowPct']) {
    const lock = createBasicLock(0, priority);
    assert.equal(lock.update(s, s.start).seat, 3);
    assert.equal(lock.select(s, s.start, 1).seat, 1);
    const next = structuredClone(s);
    assert.equal(lock.update(next, s.start + 50).seat, 1);
    next.fighters[1].hp = 0;
    assert.equal(lock.update(structuredClone(next), s.start + 100).seat, 3);
  }
});

test('dragging Attack previews without committing and releases on exactly the selected seat, including zero', () => {
  const s = four('ffa4'), [far, close, behind, me] = s.fighters;
  put(me, 500, 200);
  put(close, 565, 200);
  put(far, 875, 200);
  put(behind, 400, 200);
  const rect = { left: 60, top: 140, width: 500, height: 200 };
  const project = i => liveClientPoint(rect, s.fighters[i]);
  const p = project(0), at = livePoint({ getBoundingClientRect: () => rect }, p.x, p.y);
  assert.ok(Math.abs(at.x - far.x) < .001 && Math.abs(at.y - far.y) < .001);
  const lock = createBasicLock(3), now = s.start;
  const before = structuredClone(s);
  const choose = dx => dragBasicTarget(s, 3, now, { x: 200, y: 500, dx, dy: 0, width: 800, height: 600 }, project);
  assert.equal(lock.update(s, now).seat, 1);
  assert.equal(choose(8), null);
  assert.equal(choose(22).seat, 1);
  const pick = choose(110);
  assert.equal(pick.seat, 0);
  assert.equal(lock.target.seat, 1, 'preview keeps the previous lock');
  lock.sent(now);
  assert.equal(lock.select(s, now, pick.seat).seat, 0);
  assert.equal(lock.update(s, now).seat, 0);
  assert.equal(lock.ready(s, now + 50), false, 'choosing a rival does not reset attack recovery');
  assert.deepEqual(s, before);
});

test('an invalid drag cannot transfer to another rival on release, even if they occupy the same point', () => {
  const s = createLiveMatch(Array(4).fill('pistoler'), 0, { mode: '2v2', map: 'battleground' });
  const [me, first, ally, rival] = s.fighters;
  put(me, 500, 1000);
  put(first, 410, 1000);
  put(ally, 550, 1000);
  put(rival, 740, 1000);
  const lock = createBasicLock(0);
  const pick = () => dragBasicTarget(s, 0, s.start, { x: 200, y: 360, dx: 60, dy: 0 }, i => s.fighters[i]);
  assert.equal(lock.update(s, s.start).seat, 1);
  const choice = pick();
  assert.equal(choice.seat, 3);
  assert.equal(lock.select(s, s.start, 2), null);
  assert.equal(lock.select(s, s.start - 1, 3), null);
  assert.equal(lock.select(s, s.end, 3), null);
  me.y = rival.y = 820;
  assert.equal(pick(), null, 'the HDB blocks the rival, the ally is ineligible');
  assert.equal(lock.select(s, s.start, choice.seat), null);
  me.y = rival.y = 1000;
  put(first, rival.x, rival.y);
  for (const change of [{ outAt: s.start }, { hp: 0 }, { x: 980 }]) {
    const latest = structuredClone(s);
    Object.assign(latest.fighters[3], change);
    assert.equal(lock.select(latest, s.start + 50, choice.seat), null);
    assert.equal(lock.target.seat, 1);
  }
});

test('a court fighter acquires at the edge of its own reach without moving or spending a cast', () => {
  for (const cls of ['rogue', 'lancer', 'pistoler', 'wizard', 'sniper']) {
    const s = court(cls), [me, foe] = s.fighters;
    put(me, 100, 200);
    put(foe, me.x + reachFor(cls), me.y);
    const before = structuredClone(s);
    assert.equal(basicTarget(s, 0, s.start - 1), null);
    assert.deepEqual(basicTarget(s, 0, s.start), { seat: 1, ax: 1, ay: 0 });
    assert.deepEqual(s, before);
    foe.x += 1;
    assert.equal(basicTarget(s, 0, s.start, 1, foe), null);
    foe.x -= 1;
    assert.equal(basicTarget(s, 0, s.start + 50)?.seat, 1);
  }
});

test('2v2 ignores teammates, keeps a rival through a crossing and allows a deliberate tap to switch', () => {
  const s = four('2v2'), [me, first, ally, second] = s.fighters;
  put(me, 500, 200);
  put(ally, 500, 250);
  put(first, 380, 200);
  put(second, 700, 200);
  const lock = createBasicLock(0);
  assert.equal(lock.update(s, s.start).seat, 1);
  put(second, 580, 200);
  const frame = structuredClone(s);
  assert.equal(lock.update(frame, s.start + 50).seat, 1);
  assert.equal(lock.update(frame, s.start + 50, ally).seat, 1);
  assert.deepEqual(lock.update(frame, s.start + 50, { x: 584, y: 205 }), { seat: 3, ax: 1, ay: 0 });
  assert.equal(lock.update(frame, s.start + 50, { x: 10, y: 10 }).seat, 3);
  frame.fighters[3].hp = 0;
  assert.equal(lock.update(structuredClone(frame), s.start + 100).seat, 1);
});

test('free-for-all can lock seat zero, reassign after a forfeit and clear on knockout or match end', () => {
  const s = four('ffa4'), [first, second, third, me] = s.fighters;
  put(me, 500, 200);
  put(first, 500, 100);
  put(second, 695, 200);
  put(third, 260, 200);
  const aim = () => basicTarget(s, 3, s.start, 0);
  assert.deepEqual(aim(), { seat: 0, ax: 0, ay: -1 });
  first.outAt = s.start;
  assert.equal(aim().seat, 1);
  second.hp = 0;
  assert.equal(aim().seat, 2);
  me.hp = 0;
  assert.equal(aim(), null);
  me.hp = 100;
  assert.equal(basicTarget(s, 3, s.end), null);
  s.winner = 0;
  assert.equal(aim(), null);
});

test('battleground walls break a lock while low hawker stalls allow shots', () => {
  const s = createLiveMatch(['sniper', 'archer'], 0, { map: 'battleground' });
  const [me, foe] = s.fighters;
  // Opposite sides of Blk 103, then both in its void deck.
  put(me, 500, 820);
  put(foe, 740, 820);
  assert.equal(basicTarget(s, 0, s.start, 1, foe), null);
  me.y = foe.y = 1000;
  assert.equal(basicTarget(s, 0, s.start).seat, 1);
  put(me, 1480, 930);
  put(foe, 1720, 930);
  assert.equal(basicTarget(s, 0, s.start).seat, 1);
});

test('projectiles lead a walking rival but do not predict a dodge', () => {
  const s = court(), foe = s.fighters[1];
  foe.vy = 170;
  const { ax, ay } = basicTarget(s, 0, s.start);
  assert.ok(ax > 0 && ay > 0);
  assert.ok(Math.abs(Math.hypot(ax, ay) - 1) < 1e-9);
  foe.dash = { x: 0, y: 1, speed: 650, end: s.start + 200 };
  assert.deepEqual(basicTarget(s, 0, s.start), { seat: 1, ax: 1, ay: 0 });
});

test('instant Sniper skills lead a crossing rival for flight alone while a basic still includes its wind-up', () => {
  const s = court('sniper');
  s.fighters[1].vy = 150;
  const basic = basicTarget(s, 0, s.start);
  const shot = lockedSkillAim(s, 0, 'X', basic.seat);
  const ultimate = lockedSkillAim(s, 0, 'B', basic.seat);
  assert.ok(shot.ay > 0 && shot.ay < basic.ay);
  assert.deepEqual(shot, ultimate);
  assert.ok(Math.abs(Math.hypot(ultimate.ax, ultimate.ay) - 1) < 1e-9);
});

test('a queued free-for-all skill tracks its original rival even when another rival moves closer', () => {
  const s = four('ffa4'), [rival, other, , me] = s.fighters;
  put(me, 500, 200);
  put(rival, 500, 100);
  put(other, 730, 200);
  const seat = basicTarget(s, 3, s.start).seat;
  assert.equal(seat, 0);
  assert.deepEqual(lockedSkillAim(s, 3, 'T', seat), { seat: 0, ax: 0, ay: -1 });
  put(rival, 250, 200);
  put(other, 570, 200);
  assert.equal(basicTarget(s, 3, s.start + 50).seat, 1);
  assert.deepEqual(lockedSkillAim(s, 3, 'T', seat), { seat: 0, ax: -1, ay: 0 });
  rival.outAt = s.start + 100;
  assert.equal(lockedSkillAim(s, 3, 'T', seat), null);
  assert.equal(lockedSkillAim(four('2v2'), 0, 'X', 2), null);
});

test('a selected rival must remain visible and within the tapped skill’s reach', () => {
  const s = createLiveMatch(['pistoler', 'archer'], 0, { map: 'battleground' });
  const [me, foe] = s.fighters;
  put(me, 500, 820);
  put(foe, 740, 820);
  assert.equal(lockedSkillAim(s, 0, 'X', 1), null);
  me.y = foe.y = 1000;
  foe.x = me.x + reachFor(me.cls, 'X');
  assert.equal(basicTarget(s, 0, s.start), null);
  assert.equal(lockedSkillAim(s, 0, 'X', 1).seat, 1);
  foe.x++;
  assert.equal(lockedSkillAim(s, 0, 'X', 1), null);
  assert.equal(lockedSkillAim(s, 0, 'B', 1).seat, 1);
});

test('a defensive retreat faces the rival without leading, while Guard and vehicle passives take no aim', () => {
  const s = court('sniper');
  s.fighters[1].vy = 150;
  assert.deepEqual(lockedSkillAim(s, 0, 'C', 1), { seat: 1, ax: 1, ay: 0 });
  assert.equal(lockedSkillAim(s, 0, 'G', 1), null);
  for (const cls of ['bus_captain', 'delivery_rider', 'grab_driver']) {
    const match = court(cls);
    put(match.fighters[1], 400, 200);
    assert.ok(lockedSkillAim(match, 0, 'X', 1));
    assert.equal(lockedSkillAim(match, 0, 'B', 1), null);
  }
});

test('a sent manual skill holds off basic attacks through acknowledgement and cast recovery', () => {
  const s = court(), lock = createBasicLock(0);
  lock.update(s, s.start);
  lock.sent(s.start);
  const inFlight = structuredClone(s);
  lock.update(inFlight, s.start + 50);
  assert.equal(lock.ready(inFlight, s.start + LOCK_FRESH_MS - 1), false);
  advanceLiveMatch(s, [{ key: 'X', ax: 1, ay: 0 }], s.start);
  const cast = s.fighters[0].cast;
  assert.equal(cast.key, 'X');
  assert.equal(lock.ready(s, cast.end), false); // No lock sampled for this new snapshot yet.
  lock.update(s, s.start + LOCK_FRESH_MS);
  assert.equal(lock.ready(s, cast.end - 1), false);
  assert.equal(lock.ready(s, cast.end), true);
  assert.equal(s.fighters[0].cast, cast);
  lock.clear();
  assert.equal(lock.target, null);
  assert.equal(lock.ready(s, cast.end), false);
});

test('a manual follow-up sent before acknowledgement waits for the actual locked basic', () => {
  const s = court(), f = s.fighters[0], at = s.start;
  const sent = { key: 'Z', time: at, until: at + LOCK_FRESH_MS, previous: -1, cooldown: f.cd.Z };
  const next = planFollow(f, 'X', at + 20, sent);
  assert.equal(planFollow(f, 'G', at + 20, sent), null);
  assert.equal(followState(f, next, at + 40), 'wait');
  advanceLiveMatch(s, [{ key: 'Z', ax: 1, ay: 0 }], at + 50);
  assert.equal(canFollow(f, 'X', at + 50), true);
  assert.equal(followState(f, next, at + 50), 'wait');
  assert.equal(next.at, f.cast.end);
  assert.equal(followState(f, next, f.cast.end), 'send');
});

test('repeated basics follow the class attack interval even if the rival leaves and returns', () => {
  for (const cls of ['rogue', 'pistoler', 'sniper']) {
    const s = court(cls), lock = createBasicLock(0);
    const [me, foe] = s.fighters;
    put(me, 100, 200);
    put(foe, 200, 200);
    const direction = lock.update(s, s.start);
    assert.ok(lock.ready(s, s.start));
    lock.sent(s.start);
    advanceLiveMatch(s, [{ key: 'Z', ax: direction.ax, ay: direction.ay }], s.start);
    const readyAt = s.start + liveTiming(cls, 'Z').cooldown;
    assert.equal(me.cd.Z, readyAt);
    put(foe, 980, 200);
    assert.equal(lock.update(structuredClone(s), s.start + 50), null);
    put(foe, 200, 200);
    advanceLiveMatch(s, [], readyAt - 50);
    const frame = structuredClone(s);
    lock.update(frame, readyAt - 50);
    assert.equal(lock.ready(frame, readyAt - 1), false);
    assert.equal(lock.ready(frame, readyAt), true);
    advanceLiveMatch(s, [{ key: 'Z', ax: lock.target.ax, ay: lock.target.ay }], readyAt);
    assert.equal(me.cast.start, readyAt);
    assert.equal(me.cd.Z, readyAt + liveTiming(cls, 'Z').cooldown);
  }
});

test('a tap picks the visible rival while range and aim still use the room positions', () => {
  const s = four('ffa4'), [me, a, b, far] = s.fighters;
  put(me, 300, 200);
  put(a, 410, 185);
  put(b, 410, 215);
  put(far, 990, 200);
  const tap = { x: 410, y: 185, displayed: [me, b, a, far] };
  const target = basicTarget(s, 0, s.start, null, tap);
  assert.equal(target.seat, 2);
  assert.ok(target.ay > 0);
  put(b, 999, 390);
  assert.equal(basicTarget(s, 0, s.start, null, tap).seat, 1);
});
