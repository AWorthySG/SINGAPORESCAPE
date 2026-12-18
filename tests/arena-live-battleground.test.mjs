// The battleground, team modes, scaled PvP damage, the ring, pickups, the
// objective, auto combat, bot difficulty and the awa-v2 fallback.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  liveAim, liveFocus, LIVE_DURATION, PVP_DAMAGE_SCALE, PVP_HEAL_SCALE, PICKUPS, RING_DPS, RING_FINAL, RING_SHRINK, RING_TIME,
  advanceLiveMatch, createLiveMatch, forfeitLiveFighter, liveRingAt, livePower,
} from '../src/arena/liveCombat.js';
import { FIGHTER_RADIUS, LIVE_MAPS, WATER_SLOW, blockedAt, getLiveMap, inWater, lineOfSight, navigate, placeCircle } from '../src/arena/liveMap.js';
import { createBotPad, practiceInput } from '../src/arena/livePractice.js';
import { MANUAL_OVERRIDE_MS, createAutoPilot } from '../src/arena/liveAuto.js';
import { idleInput, readLiveInput } from '../src/arena/liveInput.js';
import { LEGACY_PROTOCOL, LIVE_PROTOCOL, detectLiveProtocol, liveRoute, normaliseLiveMatch, normaliseLiveState } from '../src/arena/liveProtocol.js';

const T0 = 1800000000037;
const at = (s, ms, ...inputs) => advanceLiveMatch(s, inputs, s.start + ms);
const tap = (key, ax = 1, ay = 0) => ({ key, ax, ay });
const put = (f, x, y) => Object.assign(f, { x, y });
const bg = (classes = ['sniper', 'swordsman'], extra = {}) => createLiveMatch(classes, T0, { map: 'battleground', ...extra });

test('the battleground is a large, point-symmetric map whose spawns and pickups are clear and connected', () => {
  const map = LIVE_MAPS.battleground;
  assert.ok(map.width * map.height >= 8 * 1000 * 400);
  assert.ok(map.solids.length >= 20 && map.water.length >= 4 && map.pickups.length >= 4);
  const key = r => [r.x, r.y, r.w, r.h].join();
  const solids = new Set(map.solids.map(key));
  for (const r of map.solids) assert.ok(solids.has(key({ x: map.width - r.x - r.w, y: map.height - r.y - r.h, w: r.w, h: r.h })));
  const points = [...Object.values(map.spawns).flat().map(([x, y]) => ({ x, y })), ...map.pickups, map.objective];
  for (const p of points) assert.equal(blockedAt(map, p.x, p.y), null, JSON.stringify(p));
  // Walk a 20-unit grid from the first spawn: every point must be reachable.
  const cell = 20, cols = Math.ceil(map.width / cell), rows = Math.ceil(map.height / cell);
  const open = (c, r) => c >= 1 && r >= 1 && c < cols && r < rows && !blockedAt(map, c * cell, r * cell, FIGHTER_RADIUS - 2);
  const seen = new Set(), queue = [[13, 50]];
  seen.add('13,50');
  while (queue.length) {
    const [c, r] = queue.pop();
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = (c + dc) + ',' + (r + dr);
      if (!seen.has(k) && open(c + dc, r + dr)) { seen.add(k); queue.push([c + dc, r + dr]); }
    }
  }
  for (const p of points) assert.ok(seen.has(Math.round(p.x / cell) + ',' + Math.round(p.y / cell)), JSON.stringify(p));
});

test('legacy matches keep the old court, full damage and 90 seconds; new matches default to the battleground', () => {
  const old = createLiveMatch(['sniper', 'swordsman'], T0);
  assert.deepEqual([old.map, old.mode, old.end - old.start, old.rules.damage, old.pickups.length], ['court', '1v1', 90000, 1, 0]);
  const s = bg();
  assert.deepEqual([s.map, s.mode, s.end - s.start, s.rules.damage, s.rules.heal], ['battleground', '1v1', LIVE_DURATION, 0.1, 0.1]);
  assert.equal(LIVE_DURATION, 300000);
  assert.deepEqual(s.fighters.map(f => [f.x, f.y, f.team]), [[260, 1000, 0], [2940, 1000, 1]]);
  assert.throws(() => createLiveMatch(['sniper', 'sniper'], T0, { mode: '2v2' }), RangeError);
  assert.throws(() => createLiveMatch(['sniper', 'sniper'], T0, { map: 'mars' }), RangeError);
  const ffa = createLiveMatch(['sniper', 'monk', 'knight', 'wizard'], T0, { mode: 'ffa4' });
  assert.deepEqual(ffa.fighters.map(f => f.team), [0, 1, 2, 3]);
  assert.equal(new Set(ffa.fighters.map(f => f.x + ':' + f.y)).size, 4);
});

test('PvP hits, heals and recoil are cut by 90% compared with the classic rules', () => {
  assert.equal(PVP_DAMAGE_SCALE, 0.1);
  assert.equal(PVP_HEAL_SCALE, 0.1);
  // Battleground rules also apply the sniper's live power (LIVE_POWER).
  const tenth = n => Math.round(n * 10) / 10;
  const shot = tenth(100 - tenth(1.6 * livePower('sniper'))), mend = tenth(50 + tenth(1.1 * livePower('knight')));
  for (const [s, expected] of [[createLiveMatch(['sniper', 'swordsman'], T0), 84], [createLiveMatch(['sniper', 'swordsman'], T0, { map: 'court' }), shot]]) {
    at(s, 0, tap('Z'));
    advanceLiveMatch(s, [], s.fighters[0].cast.hit + 300);
    assert.equal(s.fighters[1].hp, expected);
    assert.ok(Math.abs(s.events.find(e => e.type === 'hit').damage - (100 - expected)) < 1e-9);
  }
  for (const [s, expected] of [[createLiveMatch(['knight', 'sniper'], T0), 61], [createLiveMatch(['knight', 'sniper'], T0, { map: 'court' }), mend]]) {
    s.fighters[0].hp = 50;
    at(s, 0, tap('T'));
    advanceLiveMatch(s, [], s.fighters[0].cast.hit);
    assert.equal(s.fighters[0].hp, expected);
  }
});

test('solid cover stops shots and melee, low stalls do not, and open ground lets both through', () => {
  // A viaduct pillar stands at x 1250-1310, y 550-610.
  const blocked = bg();
  put(blocked.fighters[0], 1100, 580);
  put(blocked.fighters[1], 1450, 580);
  at(blocked, 0, tap('Z'));
  advanceLiveMatch(blocked, [], blocked.fighters[0].cast.hit + 400);
  assert.equal(blocked.fighters[1].hp, 100);
  assert.ok(blocked.events.some(e => e.type === 'miss' && e.label === 'Blocked by cover' && e.x >= 1240 && e.x <= 1260));
  const open = bg();
  put(open.fighters[0], 1100, 650);
  put(open.fighters[1], 1450, 650);
  at(open, 0, tap('Z'));
  advanceLiveMatch(open, [], open.fighters[0].cast.hit + 400);
  assert.equal(open.fighters[1].hp, Math.round(1000 - 16 * livePower('sniper')) / 10);
  const map = getLiveMap('battleground');
  // The drinks stall blocks feet but shots fly over it.
  assert.ok(blockedAt(map, 1600, 928));
  assert.ok(lineOfSight(map, { x: 1500, y: 928 }, { x: 1700, y: 928 }));
  for (const [y, hit] of [[580, false], [645, true]]) {
    const s = bg(['swordsman', 'sniper']);
    put(s.fighters[0], 1228, y);
    put(s.fighters[1], 1332, y);
    at(s, 0, tap('Z'));
    advanceLiveMatch(s, [], s.fighters[0].cast.end);
    assert.equal(s.fighters[1].hp < 100, hit, 'melee at y ' + y);
  }
});

test('fighters cannot walk through cover and wade through the canal at reduced speed', () => {
  const s = bg(['swordsman', 'sniper']), me = s.fighters[0];
  // Blk 103's lower half is at x 560-680, y 1040-1300.
  put(me, 450, 1100);
  at(s, 0, { x: 1 });
  at(s, 2000, { x: 1 });
  assert.equal(me.x, 560 - FIGHTER_RADIUS);
  const placed = placeCircle(getLiveMap('battleground'), 600, 1100);
  assert.equal(blockedAt(getLiveMap('battleground'), placed.x, placed.y), null);
  const walk = (x, y) => {
    const m = bg(['swordsman', 'sniper']), f = m.fighters[0];
    put(f, x, y);
    at(m, 0, { y: 1 });
    at(m, 500, { y: 1 });
    return f.y - y;
  };
  const map = getLiveMap('battleground');
  assert.ok(inWater(map, 1070, 700) && !inWater(map, 900, 700));
  const ratio = walk(1070, 700) / walk(900, 700);
  assert.ok(Math.abs(ratio - WATER_SLOW) < 0.01, String(ratio));
});

test('the ring closes on the hawker centre in the final two minutes and hurts only fighters outside it', () => {
  const s = bg(['swordsman', 'swordsman']);
  assert.deepEqual([RING_TIME, RING_SHRINK], [120000, 90000]);
  assert.equal(liveRingAt(s, s.end - RING_TIME - 1), null);
  const early = liveRingAt(s, s.end - RING_TIME), late = liveRingAt(s, s.end - RING_TIME + RING_SHRINK), last = liveRingAt(s, s.end);
  assert.ok(early.r > 1800 && late.r === last.r && late.r === LIVE_MAPS.battleground.objective.r * RING_FINAL);
  assert.ok(late.r >= 150, 'room for a fight inside the final ring');
  const [inside, outside] = s.fighters;
  at(s, 0);
  put(inside, 1600, 1000);
  put(outside, 1600, 1100);
  at(s, LIVE_DURATION - 10000 - 50);
  assert.equal(outside.hp, 100);
  put(outside, 2940, 1000);
  const hp = [inside.hp, outside.hp];
  at(s, LIVE_DURATION - 7000);
  assert.equal(inside.hp, hp[0]);
  assert.equal(outside.hp, hp[1] - 4 * RING_DPS); // Whole seconds -10, -9, -8 and -7.
  assert.ok(s.events.some(e => e.type === 'ring' && e.target === 1));
});

test('pickups heal, shield and refill SP, go to the closest fighter and respawn on their timers', () => {
  const s = bg(['swordsman', 'swordsman']), [me, rival] = s.fighters;
  const food = s.pickups.find(p => p.kind === 'food'), shield = s.pickups.find(p => p.kind === 'shield');
  const sp = s.pickups.find(p => p.kind === 'sp');
  me.hp = 50;
  put(me, food.x, food.y);
  put(rival, food.x + 30, food.y);
  at(s, 0);
  assert.equal(me.hp, 50 + PICKUPS.food.heal);
  assert.equal(rival.hp, 100);
  assert.equal(food.readyAt, s.start + PICKUPS.food.respawn);
  me.hp = 50;
  at(s, PICKUPS.food.respawn - 50);
  assert.equal(me.hp, 50);
  at(s, PICKUPS.food.respawn);
  assert.equal(me.hp, 50 + PICKUPS.food.heal);
  me.sp = 10;
  put(me, sp.x, sp.y);
  at(s, PICKUPS.food.respawn + 50);
  assert.ok(Math.abs(me.sp - (10 + PICKUPS.sp.sp + 0.3)) < 1e-9, String(me.sp));
  put(rival, shield.x, shield.y);
  at(s, PICKUPS.food.respawn + 100);
  assert.equal(rival.armour, PICKUPS.shield.armour);
  // The shield soaks scaled damage before life.
  put(me, shield.x - 100, shield.y);
  const hp = rival.hp;
  at(s, PICKUPS.food.respawn + 2000, tap('Z'));
  advanceLiveMatch(s, [], me.cast.end);
  assert.equal(rival.hp, hp);
  assert.ok(rival.armour < PICKUPS.shield.armour);
});

test('2v2 teams never hit each other, win by a team wipe, and at time-out add hawker points to team life', () => {
  const s = createLiveMatch(['sniper', 'swordsman', 'swordsman', 'swordsman'], T0, { map: 'court', mode: '2v2' });
  const [shooter, enemy, ally] = s.fighters;
  for (const f of s.fighters) put(f, 900, 380);
  put(shooter, 100, 200);
  put(ally, 250, 200);
  put(enemy, 450, 200);
  at(s, 0, tap('Z'));
  advanceLiveMatch(s, [], shooter.cast.hit + 400);
  assert.equal(ally.hp, 100);
  assert.equal(enemy.hp, Math.round(1000 - 16 * livePower('sniper')) / 10);
  forfeitLiveFighter(s, 3);
  assert.equal(s.winner, null);
  enemy.hp = 1;
  at(s, 3000, tap('Z'));
  advanceLiveMatch(s, [], shooter.cast.hit + 400);
  assert.equal(s.winner, 0);
  assert.equal(s.reason, 'knockout');
  assert.deepEqual(s.ranking.slice(0, 2).sort(), [0, 2]);

  // Hold the hawker centre alone for two minutes.
  const o = createLiveMatch(['swordsman', 'swordsman', 'swordsman', 'swordsman'], T0, { mode: '2v2', duration: 120000 });
  // Scoring only: the ring has its own test, and a two-minute match is all ring.
  o.rules.ring = null;
  const c = LIVE_MAPS.battleground.objective;
  [[c.x, c.y], [c.x + 270, c.y], [c.x + 100, c.y], [c.x - 270, c.y]].forEach(([x, y], i) => put(o.fighters[i], x, y));
  o.fighters[0].hp = o.fighters[2].hp = 60;
  at(o, 120000);
  assert.equal(o.reason, 'time');
  assert.equal(o.points[0], 120);
  assert.equal(o.points[1], 0);
  assert.equal(o.winner, 0);
  assert.deepEqual(o.standings.map(t => [t.team, t.score]), [[0, 240], [1, 200]]);
  // A shared zone scores nobody.
  const both = createLiveMatch(['swordsman', 'swordsman'], T0, { duration: 30000 });
  put(both.fighters[0], c.x - 60, c.y);
  put(both.fighters[1], c.x + 60, c.y);
  at(both, 5000);
  assert.deepEqual(both.points, [0, 0]);
  assert.equal(both.holder, -1);
});

test('free-for-all ranks survivors by life, then the knocked out by how long they lasted', () => {
  const s = createLiveMatch(['monk', 'knight', 'wizard', 'sniper'], T0, { mode: 'ffa4', duration: 30000, map: 'court' });
  // Stay inside the court's final ring so only the forfeits and life matter.
  put(s.fighters[0], 440, 200);
  put(s.fighters[2], 560, 200);
  at(s, 1000);
  forfeitLiveFighter(s, 3);
  at(s, 2000);
  forfeitLiveFighter(s, 1, 'disconnect');
  assert.equal(s.winner, null);
  s.fighters[0].hp = 80;
  s.fighters[2].hp = 90;
  at(s, 30000);
  assert.equal(s.reason, 'time');
  assert.equal(s.winner, 2);
  assert.deepEqual(s.ranking, [2, 0, 1, 3]);
  const last = createLiveMatch(['monk', 'knight', 'wizard', 'sniper'], T0, { mode: 'ffa4' });
  for (const seat of [0, 1, 2]) forfeitLiveFighter(last, seat);
  assert.equal(last.winner, 3);
  assert.equal(last.reason, 'forfeit');
});

test('Auto drives a seat with ordinary inputs and a manual press takes over for a moment', () => {
  const s = bg(['archer', 'swordsman']);
  const pilot = createAutoPilot({ seat: 0, seed: 5 });
  const controls = idleInput();
  assert.equal(pilot.next(s, s.start + 500, controls), controls);
  pilot.set(true);
  let keys = 0;
  for (let ms = 250; ms <= 15000; ms += 50) {
    const input = pilot.next(s, s.now + 50, controls);
    assert.equal(input.auto, true);
    assert.ok(Math.hypot(input.x, input.y) <= 1 + 1e-9 && Math.hypot(input.ax, input.ay) <= 1 + 1e-9);
    if (input.key) keys++;
    at(s, ms, input);
  }
  assert.ok(keys > 0);
  assert.ok(Math.hypot(s.fighters[0].x - 260, s.fighters[0].y - 1000) > 300, 'Auto walks towards the fight');
  assert.equal(s.fighters[0].auto, true);
  const now = s.now;
  assert.equal(pilot.touch({ x: 0, y: 0, ax: 1, ay: 0 }, now), false, 'aim alone never interrupts Auto');
  assert.equal(pilot.touch({ x: 1, y: 0 }, now), true);
  readLiveInput(controls, { x: 1, y: 0, ax: 1, ay: 0, key: null, auto: true }, s, 0, now);
  assert.equal(pilot.next(s, now + MANUAL_OVERRIDE_MS - 50, controls), controls);
  assert.notEqual(pilot.next(s, now + MANUAL_OVERRIDE_MS, controls), controls);
  pilot.set(false);
  assert.equal(pilot.next(s, now + 5000, controls), controls);
});

test('practice bots are repeatable under seeds and hard beats easy in most seeded matches', () => {
  const play = (classes, levels, seed, mode = '1v1') => {
    const s = createLiveMatch(classes, T0 + seed, { mode });
    const pads = classes.map((_, i) => createBotPad(i, seed * 31 + i));
    let now = s.now;
    while (s.winner === null) {
      now += 50;
      advanceLiveMatch(s, classes.map((_, i) => practiceInput(s, i, now, { difficulty: levels[i % 2], pad: pads[i] })), now);
    }
    return s;
  };
  assert.equal(JSON.stringify(play(['archer', 'knight'], ['hard', 'easy'], 3)), JSON.stringify(play(['archer', 'knight'], ['hard', 'easy'], 3)));
  let hard = 0, games = 0;
  for (const [a, b] of [['swordsman', 'swordsman'], ['archer', 'archer'], ['wizard', 'knight']]) {
    for (const flip of [0, 1]) {
      const s = play(flip ? [b, a] : [a, b], flip ? ['easy', 'hard'] : ['hard', 'easy'], 11 + games);
      games++;
      if (s.winner === flip) hard++;
    }
  }
  assert.ok(hard >= games - 1, hard + ' of ' + games);
  const team = play(['swordsman', 'archer', 'swordsman', 'archer'], ['hard', 'easy'], 7, '2v2');
  assert.equal(team.winner, 0);
});

test('bots walk round cover instead of into it', () => {
  const map = getLiveMap('battleground');
  const from = { x: 450, y: 850 }, to = { x: 800, y: 850 };
  const step = navigate(map, from, to);
  assert.ok(Math.abs(step.y) > 0.2, 'heads for a corner of Blk 103');
  // Straight through the void deck under the block.
  assert.deepEqual(navigate(map, { x: 450, y: 1000 }, { x: 800, y: 1000 }), { x: 1, y: 0 });
  assert.deepEqual(navigate(map, { x: 300, y: 600 }, { x: 300, y: 650 }), { x: 0, y: 1 });
});

test('the client falls back to the classic awa-v2 court when the Worker has not been updated', async () => {
  const reply = (ok, body) => async () => ({ ok, json: async () => body });
  assert.equal(await detectLiveProtocol(reply(true, { protocol: 3 })), LIVE_PROTOCOL);
  assert.equal(await detectLiveProtocol(reply(false, null)), LEGACY_PROTOCOL);
  assert.equal(await detectLiveProtocol(reply(true, { protocol: 2 })), LEGACY_PROTOCOL);
  assert.equal(await detectLiveProtocol(async () => { throw new TypeError('CORS'); }), LEGACY_PROTOCOL);
  // null, not undefined: undefined would pick up the real fetch and ask the
  // live Worker, which answers v3 now that it is published.
  assert.equal(await detectLiveProtocol(null), LEGACY_PROTOCOL);
  const fresh = liveRoute(LIVE_PROTOCOL, '2v2');
  assert.deepEqual([fresh.url.endsWith('/v3'), fresh.format, fresh.map, fresh.downgraded], [true, '2v2', 'battleground', false]);
  const old = liveRoute(LEGACY_PROTOCOL, '2v2');
  assert.deepEqual([old.url.endsWith('/v2'), old.protocol, old.format, old.map, old.downgraded], [true, 'awa-v2', '1v1', 'court', true]);
  const match = normaliseLiveMatch({ type: 'match', seat: 1, code: 'ABCDEFGH', users: ['a', 'b'] }, old);
  assert.deepEqual([match.format, match.map, match.protocol], ['1v1', 'court', 2]);
  // An old Worker's frames have no seats, teams or map. Once filled in,
  // targeting, aim previews and Auto read them like any other frame.
  const legacy = JSON.parse(JSON.stringify(createLiveMatch(['sniper', 'swordsman'], T0)));
  for (const field of ['map', 'mode', 'rules', 'pickups', 'points']) delete legacy[field];
  for (const f of legacy.fighters) { delete f.seat; delete f.team; }
  normaliseLiveState(legacy);
  assert.equal(legacy.map, 'court');
  assert.equal(liveFocus(legacy, 0), legacy.fighters[1]);
  assert.equal(liveAim(legacy, 0, 'Z').projectile, true);
  const pilot = createAutoPilot({ seat: 1, on: true });
  assert.equal(pilot.next(legacy, legacy.start + 1000).auto, true);
});
