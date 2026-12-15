// The 2.5D details pass: shots that arc with a shadow under them, the flock's
// shadows cast along the sun, the near banks' drop to the water, the soft
// leaves in a forest's foreground, bushes that part as you push through them
// and the midday heat shimmer. The maths are plain functions, so these run
// headless, as does the drawing (against a recording context).
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { TERRAIN } from '../src/data/world.js';
import { TILE } from '../src/config.js';
import {
  AirDepth, SHOT_BASE, airborne, airShadow, flockShadow, heatShimmer, shotLift, throwArc,
} from '../src/render/airdepth.js';
import { spellPose } from '../src/render/fxdepth.js';
import { shadowVec } from '../src/render/depthview.js';
import { AmbientLife } from '../src/render/ambient.js';
import { ForegroundLeaves, PARALLAX_MAX, clearZone, foregroundLayout } from '../src/render/foreground.js';
import { ObjectReactions, partingLean } from '../src/render/ambience.js';
import { bankFace, bankFaceKind, bankFoot, bankLip } from '../src/render/terrainfx.js';

// A context that only remembers the shapes it was asked to fill.
function recorder() {
  const ellipses = [];
  const noop = () => {};
  return {
    ellipses, globalAlpha: 1, fillStyle: '',
    beginPath: noop, fill: noop, stroke: noop, save: noop, restore: noop, moveTo: noop, bezierCurveTo: noop,
    drawImage: noop, createRadialGradient: () => ({ addColorStop: noop }),
    ellipse(x, y, rx, ry) { ellipses.push({ x, y, rx, ry, a: this.globalAlpha }); },
  };
}

const arrow = (life = 1000) => ({ type: 'projectile', kind: 'arrow', x: 100, y: 200, ex: 300, ey: 240, arc: 18, life, maxLife: 1000 });

test('an arrow rises then falls, and lands exactly on its target', () => {
  const e = arrow();
  assert.equal(shotLift(e, 0), 0);
  assert.ok(Math.abs(shotLift(e, 1)) < 1e-9, 'back on the line at the end: the impact is where it always was');
  assert.ok(Math.abs(shotLift(e, 0.5) - 18) < 1e-9, 'its own arc at the top');
  assert.ok(shotLift(e, 0.25) < shotLift(e, 0.5) && shotLift(e, 0.75) < shotLift(e, 0.5));
  // Thrown stars and coins lob too, higher for a longer throw but always a shallow arc.
  const star = { ...e, kind: 'shuriken' };
  assert.ok(shotLift(star, 0.5) > 0 && shotLift(star, 1) < 1e-9);
  assert.ok(throwArc(40) <= throwArc(400) && throwArc(4000) <= 16 && throwArc(0) >= 5);
});

test('a shot casts a shadow: small and dark when low, larger and fainter when high', () => {
  const low = airShadow(SHOT_BASE, null, {}), high = airShadow(SHOT_BASE + 40, null, {});
  assert.ok(high.rx > low.rx && high.ry > low.ry, 'bigger when higher');
  assert.ok(high.a < low.a, 'fainter when higher');
  // The sun slides it away from itself; at night it sits straight under.
  const morning = shadowVec(0.32, {}), night = shadowVec(0.02, {});
  const m = airShadow(40, morning, {}), n = airShadow(40, night, {});
  assert.ok(m.dx < 0, 'the morning sun is in the east: the shadow falls west');
  assert.equal(n.dx, 0); assert.equal(n.dy, 0);
  assert.ok(n.a < airShadow(40, null, {}).a, 'fainter under the moon');
});

test('only flying shots cast shadows: no bullets, beams or ground circles', () => {
  assert.ok(airborne(arrow()));
  assert.ok(airborne({ type: 'projectile', kind: 'shuriken' }));
  assert.ok(airborne({ type: 'projectile', kind: 'bolt', el: 'fire' }));
  assert.ok(!airborne({ type: 'projectile', kind: 'bullet' }));
  for (const el of ['grace', 'holyfire', 'judgement', 'sanctuary', 'radiance']) assert.ok(!airborne({ type: 'projectile', kind: 'bolt', el }), el);
  assert.ok(!airborne({ type: 'projectile', kind: 'bolt', censer: true }), 'a censer bolt waits in the censer first');
  assert.ok(!airborne({ type: 'slash' }));
});

test('the shadow tracks right under the shot across its flight', () => {
  const air = new AirDepth();
  for (const t of [0.2, 0.5, 0.8]) {
    const e = arrow(1000 * (1 - t));
    const ctx = recorder();
    air.drawShotShadows(ctx, { effects: [e], jobClass: 'ranger', lowFx: false }, 0, 0, 0, null, spellPose);
    assert.equal(air.drawn, 1);
    const core = ctx.ellipses[0];
    assert.ok(Math.abs(core.x - (100 + 200 * t)) < 1e-6, 'straight under it across');
    assert.ok(Math.abs(core.y - (200 + 40 * t + SHOT_BASE)) < 1e-6, 'on the ground under its line');
  }
  // A spell bolt's shadow sits under the bolt too, the lob above it.
  const bolt = { type: 'projectile', kind: 'bolt', el: 'fire', x: 0, y: 0, ex: 200, ey: 0, life: 500, maxLife: 1000 };
  const ctx = recorder();
  air.drawShotShadows(ctx, { effects: [bolt], lowFx: false }, 0, 0, 0, null, spellPose);
  assert.ok(Math.abs(ctx.ellipses[0].x - 100) < 1e-6 && Math.abs(ctx.ellipses[0].y - SHOT_BASE) < 1e-6);
  assert.ok(spellPose(bolt, 0.5).y < 0, 'the bolt itself is up in the air');
  // Low graphics and adaptive trim both leave out the shadow pass.
  const off = recorder();
  air.drawShotShadows(off, { effects: [arrow(500)], lowFx: true }, 0, 0, 0, null, spellPose);
  assert.equal(off.ellipses.length, 0);
  air.drawShotShadows(off, { effects: [arrow(500)], fxTrim: true }, 0, 0, 0, null, spellPose);
  assert.equal(off.ellipses.length, 0);
  assert.equal(air.drawn, 0);
});

// A plain open world for the ambient life to run over.
function openGame(phase = 0.5) {
  const world = { width: 400, height: 400, inBounds: () => true, isBlocked: () => false, terrainAt: () => TERRAIN.GRASS, objectAt: () => null };
  return { world, currentZoneName: 'Nowhere Special', player: { x: 100, y: 100, renderCenter: () => ({ x: 3216, y: 3216 }) }, dayPhase: () => phase };
}
function flockRun(wx, phase = 0.5) {
  const a = new AmbientLife(), game = openGame(phase), seen = [];
  for (let t = 0; t < 120000; t += 50) {
    a.update(game, 50, t, 3000, 3000, 480, 320, phase === 0.5 ? 0 : 1, wx, false);
    if (a.flock.on && !seen.length || a.flock.on && seen.at(-1).off) seen.push({ t, x: a.flock.x, y: a.flock.y, n: a.flock.n });
    if (!a.flock.on && seen.length && !seen.at(-1).off) seen.at(-1).off = t;
  }
  return seen;
}

test('birds fly over now and then, the same way every time, by day under an open sky', () => {
  const clear = { rain: 0, storm: 0, gloom: 0 };
  const a = flockRun(clear), b = flockRun(clear);
  assert.deepEqual(a, b, 'the same schedule from the same start');
  assert.ok(a.length >= 2 && a.length <= 8, `a few flocks in two minutes (${a.length})`);
  assert.equal(flockRun({ ...clear, roofed: true }).length, 0, 'none under the arena roof');
  assert.equal(flockRun(clear, 0.02).length, 0, 'none at night');
});

test('a flock\'s shadows fall below it and along the sun', () => {
  const H = 150;
  const morning = flockShadow(H, shadowVec(0.32, {}), 1, {}), evening = flockShadow(H, shadowVec(0.68, {}), 1, {});
  assert.ok(morning.x < 0 && evening.x > 0, 'west in the morning, east by evening');
  assert.ok(morning.y > H * 0.8 && evening.y > H * 0.8, 'well below the birds');
  assert.ok(morning.a > 0 && morning.a <= 0.2);
  const dark = flockShadow(H, null, -1, {});
  assert.equal(dark.y, H); assert.ok(dark.x > 0, 'with no sun, a little behind the flock');
});

test('the foreground leaves keep well clear of the middle of the screen', () => {
  const sizes = [[390 / 1.5, 844 / 1.5, true], [844 / 1.5, 390 / 1.5, true], [1280 / 1.6667, 800 / 1.6667, false], [1920 / 2, 1080 / 2, false], [320, 568, true]];
  for (const [vw, vh, small] of sizes) {
    const slots = foregroundLayout(vw, vh, small, []), [x0, y0, x1, y1] = clearZone(vw, vh);
    assert.equal(slots.length, small ? 2 : 3);
    for (const s of slots) {
      // The nearest point of the clear zone to the pivot is further than anything of the silhouette can reach.
      const nx = Math.max(x0, Math.min(x1, s.x)), ny = Math.max(y0, Math.min(y1, s.y));
      const d = Math.hypot(nx - s.x, ny - s.y);
      assert.ok(d > s.reach + PARALLAX_MAX * Math.SQRT2, `${vw}x${vh}: a slot reaches ${s.reach.toFixed(0)} of ${d.toFixed(0)}`);
      assert.ok(s.x < 0 || s.x > vw || s.y < 0 || s.y > vh, 'pivoted just off the screen');
    }
  }
  // Reused: no new slots once they exist.
  const out = foregroundLayout(800, 480, false, []), first = out[0];
  assert.equal(foregroundLayout(800, 480, false, out)[0], first);
});

test('the foreground fades in only in the forests, and is off in low graphics and headless', () => {
  const fore = new ForegroundLeaves(), ctx = recorder();
  const game = { currentZoneName: 'Mandai Rainforest' };
  for (let t = 0; t < 3000; t += 50) fore.draw(ctx, game, 800, 480, 0, 0, t, 0.5, 0, false, false);
  assert.ok(fore.k > 0.9, 'eased in');
  assert.equal(fore.drawn, 0, 'no document: nothing painted');
  for (let t = 3000; t < 6000; t += 50) fore.draw(ctx, game, 800, 480, 0, 0, t, 0.5, 0, true, false);
  assert.ok(fore.k < 0.05, 'low graphics eases it out');
  const town = new ForegroundLeaves();
  for (let t = 0; t < 3000; t += 50) town.draw(ctx, { currentZoneName: 'Kampong Glam' }, 800, 480, 0, 0, t, 0.5, 0, false, false);
  assert.equal(town.k, 0);
});

test('a bush bends away from whoever pushes through it, then springs back', () => {
  assert.ok(partingLean(1, 1, 0, 0) < -0.2, 'pushed from the west: its top leans east');
  assert.ok(partingLean(-1, 1, 0, 0) > 0.2, 'pushed from the east: west');
  assert.equal(partingLean(1, 0, 123, 1), 0, 'upright once it has settled');
  for (let k = 0.1; k < 1; k += 0.1) assert.ok(Math.abs(partingLean(1, k, 50, 2)) < Math.abs(partingLean(1, 1, 0, 0)) + 0.04);
  // In play: the hero walking into a bush from its west bends it east.
  const bush = { x: 11, y: 10, objId: 'bush', def: { type: 'scenery' } };
  const world = { objectAt: (x, y) => (x === 11 && y === 10 ? bush : null), landmarks: [] };
  const player = { x: 10, y: 10, alive: true, moving: true, renderCenter: () => ({ x: 10 * TILE + 20, y: 10 * TILE + TILE / 2 }) };
  const react = new ObjectReactions();
  react.update({ player, world, nearbyNpcs: () => [] }, 16);
  assert.ok(react.skew(bush, 0) < -0.2);
  // A big monster pushing through from the east bends it the other way.
  const react2 = new ObjectReactions();
  const drake = { x: 12, y: 10, alive: true, isMoving: true, def: { scale: 1.5 } };
  react2.update({ player: { ...player, x: 9, moving: false }, world, nearbyNpcs: () => [drake] }, 16);
  assert.ok(react2.skew(bush, 0) > 0.2);
  // ...but a small one doesn't.
  const react3 = new ObjectReactions();
  react3.update({ player: { ...player, x: 9, moving: false }, world, nearbyNpcs: () => [{ ...drake, def: { scale: 1 } }] }, 16);
  assert.equal(react3.skew(bush, 0), 0);
});

test('the big monsters that part bushes are picked out of the nearby list once per list, not every frame', () => {
  const bush = { x: 11, y: 10, objId: 'bush', def: { type: 'scenery' } };
  const world = { objectAt: (x, y) => (x === 11 && y === 10 ? bush : null), landmarks: [] };
  const player = { x: 9, y: 10, alive: true, moving: false, renderCenter: () => ({ x: 9 * TILE + 16, y: 10 * TILE + TILE / 2 }) };
  // Hundreds of small monsters nearby (as in the wild), each noting when it is looked at.
  let looks = 0;
  const small = Array.from({ length: 600 }, (_, i) => ({ x: 9 + (i % 5), y: 10, isMoving: true, def: { scale: 1 }, get alive() { looks++; return true; } }));
  const drake = { x: 12, y: 10, alive: true, isMoving: true, def: { scale: 1.5 } };
  let list = [...small, drake];
  const game = { player, world, nearbyNpcs: () => list };
  const react = new ObjectReactions();
  for (let i = 0; i < 5; i++) react.update(game, 16);
  assert.ok(react.skew(bush, 0) > 0.2, 'the big one still parts the bush');
  assert.equal(looks, 0, 'the small ones are never checked frame by frame');
  // A fresh list (someone moved) is looked through again: a boss in it pushes too.
  const boss = { x: 10, y: 10, alive: true, isMoving: true, def: { boss: true } };
  list = [...small, boss];
  const react2 = new ObjectReactions();
  react2.update(game, 16);
  assert.ok(react2.skew(bush, 0) < -0.2, 'the boss from the west bends it east');
});

test('heat shimmers off the paving only around midday under a clear sky', () => {
  const clear = { rain: 0, gloom: 0 };
  assert.ok(heatShimmer(0.53, clear, 'Kampong Glam') > 0.9, 'midday');
  assert.equal(heatShimmer(0.3, clear, 'Kampong Glam'), 0, 'morning');
  assert.equal(heatShimmer(0.8, clear, 'Kampong Glam'), 0, 'evening');
  assert.equal(heatShimmer(0.05, clear, 'Kampong Glam'), 0, 'night');
  assert.equal(heatShimmer(0.53, { rain: 0.5, gloom: 0.4 }, 'Kampong Glam'), 0, 'rain');
  assert.equal(heatShimmer(0.53, { rain: 0, gloom: 0.3 }, 'Kampong Glam'), 0, 'overcast');
  assert.equal(heatShimmer(0.53, { ...clear, roofed: true }, 'Kampong Glam'), 0, 'under a roof');
  assert.equal(heatShimmer(0.53, clear, 'The Celestial Peaks'), 0, 'cold heights');
  // Drawn: a few faint wisps over hot ground only, capped.
  const air = new AirDepth(), ctx = recorder();
  ctx.lineCap = ''; ctx.strokeStyle = ''; ctx.lineWidth = 0;
  const world = { terrainAt: () => TERRAIN.STONE, objectAt: () => null };
  assert.doesNotThrow(() => air.drawShimmer(ctx, { world, player: { x: 10, y: 10 } }, 0, 0, 5000, 1));
});

test('banks facing the camera drop to the water; beaches slope in', () => {
  const zones = { 0: 'Mandai Rainforest', 1: 'Sentosa Beach', 2: 'Marina Bay' };
  // Column x is its own zone; row 5 is water, row 4 the bank.
  const world = (ground) => ({
    terrainAt: (x, y) => (y === 5 ? TERRAIN.WATER : ground),
    zoneAt: (x) => ({ name: zones[x] }),
  });
  assert.equal(bankFaceKind(world(TERRAIN.GRASS), 0, 4), 'd', 'an earth bank');
  assert.equal(bankFaceKind(world(TERRAIN.SAND), 0, 4), 'd', 'a sandy river bank');
  assert.equal(bankFaceKind(world(TERRAIN.SAND), 1, 4), null, 'a beach');
  assert.equal(bankFaceKind(world(TERRAIN.SAND), 2, 4), 'q', 'a quay');
  assert.equal(bankFaceKind(world(TERRAIN.GRASS), 0, 3), null, 'no water below');
  assert.equal(bankFaceKind(world(TERRAIN.GRASS), 0, 6), null, 'the far bank faces away');
  // The layers run lip, face, foot from the land out to the water.
  const peak = (f) => { let best = 0, at = 0; for (let a = 0; a <= 1; a += 0.01) if (f(a) > best) { best = f(a); at = a; } return at; };
  assert.ok(peak(bankLip) < peak(bankFace) && peak(bankFace) < peak(bankFoot));
  assert.equal(bankFace(0), 0); assert.equal(bankFoot(1), 0);
});
