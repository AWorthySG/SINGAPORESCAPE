// Footprints and water rings (src/game/groundmarks.js, drawn by
// src/render/groundmarks.js): which grounds take a print, how long one lasts,
// that the buffers never grow, and where a step rings the water. The logic is
// plain data, so it runs headless; one scenario walks the real hero over sand.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { TERRAIN } from '../src/data/world.js';
import { TILE } from '../src/config.js';
import { Game } from '../src/game/game.js';
import {
  GroundMarks, PRINT, PRINT_CAP, PRINT_LIFE_MS, RIPPLE_CAP, RIPPLE_LIFE_MS, WET_PRINTS, printKind, printFade, stepMarks,
} from '../src/game/groundmarks.js';
import { drawGroundMarks } from '../src/render/groundmarks.js';
import { hasPuddle, wetAt, slotWeather, WEATHER_SLOT_MS, Weather } from '../src/render/weather.js';

// A small world of one ground, with an optional row of water along y = 0.
function fakeWorld(ground, { waterRow = false, tidal = null } = {}) {
  return {
    width: 40, height: 40, tidalRoute: tidal,
    inBounds: (x, y) => x >= 0 && y >= 0 && x < 40 && y < 40,
    terrainAt(x, y) {
      if (tidal && tidal.tiles.some((t) => t.x === x && t.y === y)) return TERRAIN.WATER;
      return waterRow && y === 0 ? TERRAIN.WATER : ground;
    },
  };
}
const walker = (x, y, extra = {}) => ({ x, y, facing: { dx: 1, dy: 0 }, ...extra });

test('sand and mud take prints; paving, boardwalks and grass never do', () => {
  assert.equal(printKind(TERRAIN.SAND, 0), PRINT.SAND);
  assert.equal(printKind(TERRAIN.WATER, 0, true), PRINT.MUD, 'the tidal flats at low tide');
  for (const t of [TERRAIN.STONE, TERRAIN.WOOD, TERRAIN.GRASS, TERRAIN.DARKGRASS]) {
    assert.equal(printKind(t, 0), PRINT.NONE);
    assert.equal(printKind(t, 1), PRINT.NONE, 'not even in the rain');
  }
  // An earth path only once the rain has soaked it.
  assert.equal(printKind(TERRAIN.PATH, 0), PRINT.NONE);
  assert.equal(printKind(TERRAIN.PATH, WET_PRINTS - 0.01), PRINT.NONE);
  assert.equal(printKind(TERRAIN.PATH, WET_PRINTS), PRINT.WET);
});

test('a print holds, then fades out within its life (20 to 40 seconds)', () => {
  for (const kind of [PRINT.SAND, PRINT.MUD, PRINT.WET]) {
    const life = PRINT_LIFE_MS[kind];
    assert.ok(life >= 20000 && life <= 40000, `kind ${kind} lasts ${life}ms`);
    assert.equal(printFade(0, kind), 1);
    assert.equal(printFade(life * 0.5, kind), 1, 'still crisp halfway');
    const a = printFade(life * 0.7, kind), b = printFade(life * 0.9, kind);
    assert.ok(a < 1 && b < a && b > 0, 'fading steadily');
    assert.equal(printFade(life, kind), 0);
    assert.equal(printFade(life + 5000, kind), 0);
  }
  assert.equal(printFade(100, PRINT.NONE), 0);
});

test('the buffers are fixed: walking all day overwrites the oldest marks', () => {
  const m = new GroundMarks();
  const arrays = [m.px, m.py, m.pa, m.pt, m.pk, m.rx, m.ry, m.rs, m.rt];
  for (let i = 0; i < PRINT_CAP * 5; i++) m.addPrint(i, i, 0, PRINT.SAND, 1000 + i);
  for (let i = 0; i < RIPPLE_CAP * 5; i++) m.addRipple(i, i, 1, 1000 + i);
  assert.deepEqual([m.px, m.py, m.pa, m.pt, m.pk, m.rx, m.ry, m.rs, m.rt], arrays, 'the same arrays, never replaced');
  assert.equal(m.px.length, PRINT_CAP);
  assert.equal(m.rx.length, RIPPLE_CAP);
  // The newest PRINT_CAP prints are the ones kept.
  assert.equal(Math.min(...m.px), PRINT_CAP * 4);
  assert.equal(m.livePrints(1000 + PRINT_CAP * 5), PRINT_CAP);
  assert.equal(m.livePrints(1000 + PRINT_CAP * 5 + PRINT_LIFE_MS[PRINT.SAND]), 0, 'all faded');
  assert.equal(m.liveRipples(1000 + RIPPLE_CAP * 5 + RIPPLE_LIFE_MS), 0);
});

test('a step on sand leaves a pair of prints along the way you walked', () => {
  const w = fakeWorld(TERRAIN.SAND), m = new GroundMarks();
  stepMarks(w, m, walker(10, 10), 9, 10, 500);
  assert.equal(m.livePrints(500), 2);
  assert.equal(m.pa[0], 0, 'heading east');
  assert.ok(m.px[0] < m.px[1], 'one foot behind, one ahead');
  assert.ok(m.py[0] !== m.py[1], 'either side of the line');
  assert.ok(m.px[0] > 10 * TILE && m.px[1] < 11 * TILE, 'on the tile stepped onto');
  stepMarks(w, m, walker(10, 11), 10, 10, 600);
  assert.ok(Math.abs(m.pa[2] - Math.PI / 2) < 1e-6, 'heading south');
  assert.equal(m.liveRipples(600), 0, 'dry sand: no rings');
});

test('stone and grass stay clean; a wet earth path takes a print', () => {
  for (const t of [TERRAIN.STONE, TERRAIN.GRASS, TERRAIN.WOOD]) {
    const m = new GroundMarks();
    stepMarks(fakeWorld(t), m, walker(10, 10), 9, 10, 0);
    assert.equal(m.livePrints(0), 0);
  }
  const m = new GroundMarks();
  stepMarks(fakeWorld(TERRAIN.PATH), m, walker(10, 10), 9, 10, 0);
  assert.equal(m.livePrints(0), 0, 'a dry path');
  m.wet = 0.6;
  stepMarks(fakeWorld(TERRAIN.PATH), m, walker(10, 10), 9, 10, 0);
  assert.equal(m.livePrints(0), 2);
  assert.equal(m.pk[0], PRINT.WET);
});

test('walking the shore rings the water beside you; inland does not', () => {
  const w = fakeWorld(TERRAIN.SAND, { waterRow: true }), m = new GroundMarks();
  assert.equal(stepMarks(w, m, walker(5, 1), 4, 1, 0), true);
  assert.equal(m.liveRipples(0), 1);
  assert.ok(m.ry[0] < 1 * TILE + TILE / 2, 'the ring is out on the water side');
  assert.equal(stepMarks(w, m, walker(5, 6), 4, 6, 0), false);
  assert.equal(m.liveRipples(0), 1);
  // Low graphics: the prints stay, the rings go.
  const low = new GroundMarks();
  assert.equal(stepMarks(w, low, walker(5, 1), 4, 1, 0, { ripples: false }), false);
  assert.equal(low.liveRipples(0), 0);
  assert.equal(low.livePrints(0), 2);
  // Rings spread and are gone in about a second.
  assert.equal(m.liveRipples(RIPPLE_LIFE_MS - 1), 1);
  assert.equal(m.liveRipples(RIPPLE_LIFE_MS), 0);
});

test('wading the tidal flats leaves mud prints and rings at your feet', () => {
  const tidal = { open: true, tiles: [{ x: 8, y: 8 }, { x: 9, y: 8 }] };
  const w = fakeWorld(TERRAIN.GRASS, { tidal }), m = new GroundMarks();
  assert.equal(stepMarks(w, m, walker(9, 8), 8, 8, 0), true);
  assert.equal(m.pk[0], PRINT.MUD);
  assert.equal(m.liveRipples(0), 1);
  assert.ok(Math.abs(m.rx[0] - (9 * TILE + TILE / 2)) < 1 && Math.abs(m.ry[0] - (8 * TILE + TILE / 2)) > TILE / 2, 'on the shallows beside the strip');
  // Big monsters leave bigger prints; small ones (prints: false) only ring the water.
  const big = new GroundMarks();
  stepMarks(w, big, walker(9, 8, { def: { scale: 1.4 } }), 8, 8, 0);
  assert.ok(Math.abs(big.px[1] - big.px[0]) > Math.abs(m.px[1] - m.px[0]), 'a longer stride');
  const small = new GroundMarks();
  stepMarks(w, small, walker(9, 8, { def: { scale: 1 } }), 8, 8, 0, { prints: false });
  assert.equal(small.livePrints(0), 0);
  assert.equal(small.liveRipples(0), 1);
});

test('rain puddles ring when you walk through them, only while they are there', () => {
  const w = fakeWorld(TERRAIN.PATH);
  let px = -1, py = -1;
  for (let y = 2; y < 40 && px < 0; y++) for (let x = 2; x < 38; x++) if (hasPuddle(w, x, y)) { px = x; py = y; break; }
  assert.ok(px >= 0, 'some path tile holds a puddle');
  const dry = new GroundMarks();
  stepMarks(w, dry, walker(px, py), px - 1, py, 0);
  assert.equal(dry.liveRipples(0), 0, 'no puddles when dry');
  const wet = new GroundMarks();
  wet.wet = 0.8; wet.puddles = true;
  assert.equal(stepMarks(w, wet, walker(px, py), px - 1, py, 0), true);
  assert.equal(wet.liveRipples(0), 1);
  assert.equal(wet.livePrints(0), 2, 'and a soft print in the wet earth');
  // Puddles hidden (small screens draw none): no rings from nothing.
  const hidden = new GroundMarks();
  hidden.wet = 0.8; hidden.puddles = false;
  stepMarks(w, hidden, walker(px, py), px - 1, py, 0);
  assert.equal(hidden.liveRipples(0), 0);
});

test('the ground stays wet for a few minutes after a shower ends', () => {
  let slot = 1;
  while (!(slotWeather(slot) && !slotWeather(slot + 1))) slot++;
  const end = (slot + 1) * WEATHER_SLOT_MS;
  const just = wetAt(end + 1000), later = wetAt(end + 60000), dry = wetAt(end + WEATHER_SLOT_MS - 1);
  assert.ok(just > 0.5, `soaked just after (${just})`);
  assert.ok(later < just && later > 0.2, 'drying a minute on');
  assert.ok(dry < just * 0.2, 'mostly dry by the next slot');
  let drySlot = 2;
  while (slotWeather(drySlot) || slotWeather(drySlot - 1)) drySlot++;
  assert.equal(wetAt(drySlot * WEATHER_SLOT_MS + 1000), 0, 'dry after a dry spell');
  // A game loaded just after the shower starts with its puddles.
  const weather = new Weather();
  const g = { currentZoneName: 'Kampong Glam', playMs: end + 1000 };
  weather.update(g, 16);
  assert.ok(weather.wet > 0.5);
});

test('drawing: prints are culled off screen; rings go in low graphics and reduced motion', () => {
  const m = new GroundMarks();
  m.addPrint(100, 100, 0, PRINT.SAND, 0);
  m.addPrint(5000, 100, 0, PRINT.SAND, 0);
  m.addRipple(120, 120, 1, 0);
  const calls = [];
  const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : (...a) => calls.push([k, ...a])), set: (t, k, v) => { t[k] = v; return true; } });
  drawGroundMarks(ctx, m, 0, 0, 400, 300, 200, false, false);
  const ellipses = calls.filter((c) => c[0] === 'ellipse');
  assert.ok(ellipses.every((c) => c[1] < 500), 'the far print is skipped');
  assert.ok(ellipses.length >= 3 + 1, 'toe, heel, rim and a ring');
  calls.length = 0;
  drawGroundMarks(ctx, m, 0, 0, 400, 300, 200, true, false);
  assert.ok(calls.some((c) => c[0] === 'fill'), 'prints stay in low graphics');
  assert.equal(m.liveRipples(200), 0, 'the rings are dropped');
  assert.equal(calls.filter((c) => c[0] === 'save').length, calls.filter((c) => c[0] === 'restore').length);
});

test('the real hero walking over sand leaves prints, headless and without a canvas', () => {
  globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  const g = new Game(); g.start();
  g.ui = new Proxy({}, { get: () => () => {} });
  const W = g.world;
  // A run of four open sand tiles in a row.
  let sx = -1, sy = -1;
  for (let y = 1; y < W.height - 1 && sx < 0; y++) for (let x = 1; x < W.width - 5; x++) {
    let ok = true;
    for (let i = 0; i < 4 && ok; i++) ok = W.terrainAt(x + i, y) === TERRAIN.SAND && !W.isBlocked(x + i, y) && !W.objectAt(x + i, y);
    if (ok) { sx = x; sy = y; break; }
  }
  assert.ok(sx >= 0, 'the world has a beach');
  const p = g.player;
  p.x = p.tx = sx; p.y = p.ty = sy; p.moving = false;
  g.update(16);
  p.setPath([{ x: sx + 1, y: sy }, { x: sx + 2, y: sy }, { x: sx + 3, y: sy }]);
  for (let i = 0; i < 300 && (p.moving || p.path.length); i++) g.update(16);
  assert.equal(p.x, sx + 3, 'walked the beach');
  const m = g.groundMarks;
  assert.ok(m, 'the marks are kept on the game');
  assert.equal(m.livePrints(g.playMs), 6, 'two prints for each of three steps');
  for (let i = 0; i < 6; i++) assert.equal(m.pk[i], PRINT.SAND);
});
