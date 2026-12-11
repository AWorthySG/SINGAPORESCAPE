// A living town (src/game/townlife.js, src/render/townlife.js): the town's day
// on the clock, villagers at the food stalls at lunch, shutters and night
// lamps, townsfolk who turn and wave as you pass, and remarks that know the
// hour, the weather, your latest level and your gear. Never in the way: no one
// who serves you is moved or hidden at any hour, and the game's own seeded
// rolls are left alone.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';
import { clearSave } from '../src/game/save.js';
import { DAY_CYCLE_MS } from '../src/config.js';
import { findPath } from '../src/engine/pathfinding.js';
import { weatherAt } from '../src/render/weather.js';
import { routineTarget, tickLife } from '../src/game/npclife.js';
import { memoryLines, remarkFor } from '../src/game/memory.js';
import {
  townPhase, shutterAt, isEssential, lunchSpots, lunchTime, tickTown, townLines, setFestivalLines, isWaving, waveK,
  WAVE_GAP, WAVE_MS, REACT_RANGE,
} from '../src/game/townlife.js';
import { drawStallShutter, lampFor, drawNightLamp } from '../src/render/townlife.js';
import {
  PHASE_LINES, HEAVY_RAIN_LINES, STORM_LINES, FEAT_LINES, BIG_FEAT_LINES, GEAR_LINES,
} from '../src/data/townlife.js';

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
function newGame() {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g = new Game();
  g.start();
  g.chooseStartingStyle('melee');
  g.ui = new Proxy({}, { get: () => () => {} });
  return g;
}
function setHour(g, h) {
  const day = Math.floor(g.playMs / DAY_CYCLE_MS);
  g.playMs = day * DAY_CYCLE_MS + (h / 24) * DAY_CYCLE_MS;
}
// World ticks with the frames between them (so people walk). The clock is
// held at `hour` (ticks move it on a little).
function run(g, ticks, hour) {
  for (let i = 0; i < ticks; i++) {
    if (hour != null) setHour(g, hour);
    g.doTick();
    for (let f = 0; f < 6; f++) for (const n of g.npcs) n.update(100);
  }
}
function standAt(g, x, y) {
  const t = g._nearestFree(x, y) || { x, y };
  const p = g.player;
  p.stopNow(); p.clearAction();
  p.x = p.tx = t.x; p.y = p.ty = t.y;
  g.updateRegion();
}
// A canvas that only counts what is drawn.
function fakeCtx() {
  const calls = { fill: 0, rect: 0, image: 0 };
  const ctx = new Proxy({ calls, globalAlpha: 1 }, {
    get(t, k) {
      if (k in t) return t[k];
      if (k === 'fillRect' || k === 'strokeRect') return () => { calls.rect++; };
      if (k === 'fill') return () => { calls.fill++; };
      if (k === 'drawImage') return () => { calls.image++; };
      return () => {};
    },
    set(t, k, v) { t[k] = v; return true; },
  });
  return ctx;
}

test('the town keeps a day: dawn, morning, lunch, afternoon, evening and night', () => {
  const want = { 0: 'night', 4: 'night', 5: 'dawn', 6.5: 'dawn', 7: 'morning', 10.9: 'morning', 11: 'lunch', 13.5: 'lunch',
    14: 'afternoon', 17.9: 'afternoon', 18: 'evening', 20.5: 'evening', 21: 'night', 23.9: 'night', 24: 'night', [-1]: 'night' };
  for (const [h, id] of Object.entries(want)) assert.equal(townPhase(Number(h)), id, `${h}h`);
  // Shutters: up all day, rolling up at dawn, half down from nine at night.
  assert.equal(shutterAt(12), 0);
  assert.equal(shutterAt(7), 0);
  assert.equal(shutterAt(2), 1);
  assert.equal(shutterAt(22), 1);
  assert.ok(shutterAt(6.5) > 0 && shutterAt(6.5) < 1, 'rolling up as the keeper arrives');
  assert.ok(shutterAt(20.5) > 0 && shutterAt(20.5) < 1, 'coming down after dinner');
});

test('stall shutters are drawn only out of hours, and only on stalls', () => {
  const g = newGame();
  const stall = g.world.objects.find((o) => o.def.type === 'stall');
  assert.ok(stall, 'the world has a stall');
  const ctx = fakeCtx();
  assert.equal(drawStallShutter(ctx, stall, 100, 100, 12), false, 'open at noon');
  assert.equal(ctx.calls.rect, 0);
  assert.equal(drawStallShutter(ctx, stall, 100, 100, 23), true, 'half down at night');
  assert.ok(ctx.calls.rect > 0);
  const lamp = g.world.objects.find((o) => o.objId === 'lamp');
  assert.equal(drawStallShutter(ctx, lamp, 100, 100, 23), false, 'not on anything else');
  // The stall still works at night: stealing from it is unchanged.
  setHour(g, 23);
  assert.equal(stall.depleted, false);
});

test('no one who serves you is moved or hidden at any hour; they hold a lamp at night', () => {
  const g = newGame();
  g.doTick();
  const kg = g.npcs.filter((n) => !n.attackable && g.world.zoneAt(n.spawnX, n.spawnY)?.name === 'Kampong Glam');
  const essentials = kg.filter(isEssential);
  for (const id of ['shopkeeper', 'banker', 'hawker', 'fletcher', 'guide', 'skills_tutor', 'slayer_master']) {
    assert.ok(essentials.some((n) => n.npcId === id), `${id} counts as essential`);
  }
  assert.ok(!isEssential(g.npcs.find((n) => n.npcId === 'villager')), 'a villager is not');
  assert.ok(!isEssential(g.npcs.find((n) => n.def.role === 'mark')), 'nor a thieving mark');
  const posts = new Map(essentials.map((n) => [n, { x: n.x, y: n.y }]));
  standAt(g, 58, 55);
  for (const h of [0, 3, 5.5, 6.5, 9, 12, 15, 19, 21.5, 23]) {
    run(g, 12, h);
    for (const n of essentials) {
      assert.ok(g.npcs.includes(n) && n.alive, `${n.npcId} is still in the world at ${h}h`);
      if (!n.life) assert.deepEqual({ x: n.x, y: n.y }, posts.get(n), `${n.npcId} keeps their post at ${h}h`);
      // Anyone with a routine (a region quest giver) goes only where you can walk to.
      if (n.life) {
        const to = routineTarget(g, n, h) || n.life.post;
        const path = findPath(g.pathCfg(), n.life.post, to, { maxNodes: 4000 });
        assert.ok((to.x === n.life.post.x && to.y === n.life.post.y) || path.length, `${n.npcId} reachable at ${h}h`);
      }
    }
  }
  // Lamps: after dark, on the people who serve you, and nobody else.
  const shop = essentials.find((n) => n.npcId === 'shopkeeper');
  assert.equal(lampFor(shop, 0.1), 0, 'no lamp at noon');
  assert.equal(lampFor(shop, 0.95), 1, 'a lamp at midnight');
  assert.equal(lampFor(g.npcs.find((n) => n.npcId === 'villager'), 0.95), 0);
  assert.equal(drawNightLamp(fakeCtx(), shop, 100, 100, 0.95, 0, false), true);
});

test('at lunch the villager goes to the food stall and mills about, then wanders home', () => {
  const g = newGame();
  g.doTick();
  const v = g.npcs.find((n) => n.npcId === 'villager' && n.life && g.world.zoneAt(n.x, n.y)?.name === 'Kampong Glam');
  assert.ok(v, 'Kampong Glam has a villager with a routine');
  standAt(g, v.x + 1, v.y + 1);
  assert.equal(lunchTime(v, 12), true);
  assert.equal(lunchTime(v, 8), false);
  assert.equal(lunchTime(g.npcs.find((n) => n.npcId === 'shopkeeper'), 12), false, 'shopkeepers mind the shop');
  const spots = lunchSpots(g, v);
  assert.ok(spots?.length, 'there is food nearby');
  run(g, 60, 12);
  const at = (n) => spots.some((s) => s.x === n.x && s.y === n.y) || n.isMoving;
  assert.ok(at(v), 'at the food at lunch');
  // They keep moving about the food rather than standing still.
  const seen = new Set();
  for (let i = 0; i < 80; i++) { run(g, 1, 12.5); seen.add(`${v.x},${v.y}`); }
  assert.ok(seen.size >= 2, 'milling about');
  for (const s of seen) {
    const [x, y] = s.split(',').map(Number);
    assert.ok(spots.some((p) => Math.max(Math.abs(p.x - x), Math.abs(p.y - y)) <= 1), 'never far from the food');
  }
  // After lunch they head back towards home.
  run(g, 40, 14.5);
  const post = v.life.post;
  assert.ok(Math.max(Math.abs(v.x - post.x), Math.abs(v.y - post.y)) <= Math.max(5, v.wander + 1), 'back near home');
});

test('two residents cannot claim the same step, or walk onto a service post', () => {
  const g = newGame();
  standAt(g, 58, 55);
  setHour(g, 8);
  const { x, y } = g.player, shared = { x, y: y + 4 };
  const a = new NPC('villager', x - 1, shared.y, 0, {});
  const b = new NPC('villager', x + 1, shared.y, 0, {});
  const bank = new NPC('banker', x, shared.y + 2, 0);
  g.npcs = [a, b, bank];
  tickLife(g);

  a.setPath([shared]);
  assert.equal(a.isMoving, true);
  b.setPath([shared]);
  assert.equal(b.isMoving, false, 'a moving resident has reserved the tile');

  a.update(1200);
  assert.deepEqual(a.tile(), shared);
  b.setPath([shared]);
  assert.equal(b.isMoving, false, 'an occupied tile is still reserved after arrival');

  const next = { x: b.x, y: b.y + 1 };
  b.setPath([next, bank.tile()]);
  b.update(2400);
  assert.deepEqual(b.tile(), next, 'recheck occupancy when the second step starts');
  assert.equal(b.isMoving, false);
  assert.equal(b.progress, 0);
  assert.deepEqual(bank.tile(), { x, y: shared.y + 2 }, 'the banker keeps the service post');
});

test('townsfolk turn to face you as you pass, and waves are rate-limited', () => {
  const g = newGame();
  g.doTick();
  const shop = g.npcs.find((n) => n.npcId === 'shopkeeper');
  setHour(g, 9);
  standAt(g, shop.x - 2, shop.y + 2);
  const p = g.player;
  run(g, 4, 9);
  assert.deepEqual(shop.facing, { dx: Math.sign(p.x - shop.x), dy: Math.sign(p.y - shop.y) }, 'the shopkeeper turned to you');
  // Walk in and out of range again and again: one person waves at most once per WAVE_GAP.
  const far = { x: shop.x - REACT_RANGE - 4, y: shop.y + 2 }, near = { x: shop.x - 2, y: shop.y + 2 };
  let waves = 0, last = -1e9, minGap = Infinity;
  for (let i = 0; i < 400; i++) {
    const spot = i % 6 < 3 ? near : far;
    standAt(g, spot.x, spot.y);
    const before = isWaving(shop);
    g.tickCount++;
    tickTown(g);
    if (!before && isWaving(shop)) {
      waves++;
      minGap = Math.min(minGap, g.tickCount - last);
      last = g.tickCount;
      waveK(shop, 0); waveK(shop, WAVE_MS);   // the wave plays out
    }
  }
  assert.ok(waves >= 1, 'they waved at least once');
  assert.ok(minGap >= WAVE_GAP, `no faster than once per ${WAVE_GAP} ticks (got ${minGap})`);
  // The wave's clock starts on the first frame that draws it and ends after WAVE_MS.
  const v = g.npcs.find((n) => n.npcId === 'banker');
  assert.equal(waveK(v, 0), -1, 'not waving: no wave');
});

test('the wicked get no waves', () => {
  const g = newGame();
  g.doTick();
  g.alignment = () => -80;
  const shop = g.npcs.find((n) => n.npcId === 'shopkeeper');
  setHour(g, 9);
  for (let i = 0; i < 300; i++) {
    standAt(g, i % 8 < 4 ? shop.x - 2 : shop.x - 9, shop.y + 2);
    g.tickCount++;
    tickTown(g);
    assert.equal(isWaving(shop), false);
  }
});

test('remarks know the hour, the weather, your latest level, your gear and a festival', () => {
  const g = newGame();
  g.doTick();
  const texts = () => memoryLines(g, 'Kampong Glam').map((l) => l.text);
  setHour(g, 12);
  assert.ok(texts().some((t) => PHASE_LINES.lunch.includes(t)), 'lunch talk at noon');
  assert.ok(townLines(g).every((l) => l.kind !== 'feat'), 'no level news yet');
  // A level gained is news, and a big one gets the big lines.
  g.bus.emit('levelup', { skill: 'woodcutting', level: 7 });
  let feat = memoryLines(g, 'Kampong Glam').filter((l) => l.kind === 'feat');
  assert.ok(feat.length && feat.every((l) => l.text.includes('Woodcutting') || l.text.includes('7')), 'level news');
  assert.ok(feat.some((l) => FEAT_LINES.some((f) => f.startsWith(l.text.slice(0, 5)))));
  assert.ok(remarkFor(g, 'Kampong Glam', 0).length, 'news comes first');
  g.bus.emit('levelup', { skill: 'fishing', level: 50 });
  feat = memoryLines(g, 'Kampong Glam').filter((l) => l.kind === 'feat');
  assert.ok(feat.some((l) => l.text.includes('Fishing') && l.text.includes('50')));
  assert.equal(feat.length, BIG_FEAT_LINES.length, 'the big lines for a big level');
  // ...and goes stale after a day.
  g.playMs += DAY_CYCLE_MS * 1.1;
  assert.ok(townLines(g).every((l) => l.kind !== 'feat'));
  // The weapon in your hand.
  const wid = g.equipment.get('weapon');
  if (wid) assert.ok(townLines(g).some((l) => l.kind === 'gear' && GEAR_LINES.includes(l.line)));
  // Heavy rain and storms: find such a moment in the deterministic forecast.
  let stormMs = null, rainMs = null;
  for (let ms = 0; ms < 400 * 137000 && (stormMs == null || rainMs == null); ms += 30000) {
    const w = weatherAt(ms);
    if (w.storm > 0.5 && stormMs == null) stormMs = ms;
    else if (w.storm <= 0.5 && w.rain > 0.6 && rainMs == null) rainMs = ms;
  }
  assert.ok(stormMs != null && rainMs != null, 'the forecast has storms and downpours');
  g.playMs = stormMs;
  assert.ok(townLines(g).some((l) => STORM_LINES.includes(l.line)), 'storm talk');
  g.playMs = rainMs;
  assert.ok(townLines(g).some((l) => HEAVY_RAIN_LINES.includes(l.line)), 'Wah, so heavy the rain!');
  // A festival module can add its own lines (and they count as news).
  setFestivalLines(() => ['Happy Hari Raya!']);
  try {
    assert.ok(memoryLines(g, 'Kampong Glam').some((l) => l.kind === 'festival' && l.text === 'Happy Hari Raya!'));
    assert.equal(remarkFor(g, 'Kampong Glam', 0.0001).length > 0, true);
  } finally { setFestivalLines(null); }
});

test('no new speech bubbles: the town adds no chatter of its own', () => {
  const g = newGame();
  g.doTick();
  const shop = g.npcs.find((n) => n.npcId === 'shopkeeper');
  standAt(g, shop.x - 2, shop.y + 2);
  for (const n of g.npcs) { n.chatText = ''; n.chatTimer = 0; }
  for (let i = 0; i < 200; i++) { g.tickCount++; tickTown(g); }
  assert.ok(g.npcs.every((n) => !n.chatText), 'tickTown never sets a bubble');
});

test('the town never rolls the game\'s dice', () => {
  const g = newGame();
  g.doTick();
  const v = g.npcs.find((n) => n.npcId === 'villager' && n.life);
  standAt(g, v.x + 1, v.y + 1);
  const real = Math.random;
  let calls = 0;
  Math.random = () => { calls++; return real(); };
  try {
    for (const h of [5.5, 9, 12, 13, 15, 22]) {
      setHour(g, h);
      for (let i = 0; i < 40; i++) { g.tickCount++; tickTown(g); }
      townLines(g);
    }
  } finally { Math.random = real; }
  assert.equal(calls, 0);
});
