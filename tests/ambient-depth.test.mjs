import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TILE } from '../src/config.js';
import { TERRAIN } from '../src/data/world.js';
import { AmbientLife } from '../src/render/ambient.js';
import { AirDepth } from '../src/render/airdepth.js';
import { AirMotes, GLOW, SAND, SPRAY } from '../src/render/airmotes.js';
import { Critters } from '../src/render/critters.js';
import { makeProjection, projectFlat, rowTransform } from '../src/render/projection.js';
import { WIND_DX, WIND_DY } from '../src/render/wind.js';

const pj = makeProjection(1.6, 390, 844);
const expectedTransform = (row) => {
  const { a, d, e, f } = rowTransform(pj, row);
  return [a, 0, 0, d, e, f];
};
const near = (actual, expected) => Math.abs(actual - expected) < 1e-9;

function record() {
  const noop = () => {};
  const stack = [], transforms = [], moves = [], arcs = [], stamps = [];
  const ctx = new Proxy({
    globalAlpha: 1, matrix: null,
    save() { stack.push(this.matrix); }, restore() { this.matrix = stack.pop(); },
    setTransform(...v) { this.matrix = v; transforms.push(v); },
    moveTo(x, y) { moves.push({ x, y, matrix: this.matrix }); },
    arc(x, y, r) { arcs.push({ x, y, r, matrix: this.matrix }); },
    drawImage(img, x, y, w, h) { stamps.push({ img, x, y, w, h, matrix: this.matrix }); },
  }, { get: (o, k) => (k in o ? o[k] : noop) });
  return { ctx, transforms, moves, arcs, stamps };
}

test('leaves, petals and birds in the air use different projection rows', () => {
  const amb = new AmbientLife();
  amb.on = true;
  Object.assign(amb.leaves[0], { on: true, x: 70, y: 100, life: 900, art: 'leaf_green' });
  Object.assign(amb.leaves[1], { on: true, x: 90, y: 205, life: 900, art: 'petal_pink' });
  Object.assign(amb.birds, { on: true, flee: true, x: 40, y: 169, n: 1 });
  Object.assign(amb.birds.m[0], { dy: 5 });
  Object.assign(amb.flock, { on: true, x: 120, y: 420, n: 2 });
  const tilted = record();
  amb.drawAir(tilted.ctx, 10, 20, 1000, pj);
  assert.equal(tilted.transforms.length, 5);
  for (const [i, row] of [80, 185, 154, 552, 560 + Math.cos(1) * 2].entries()) {
    assert.ok(expectedTransform(row).every((v, j) => near(v, tilted.transforms[i][j])), 'wrong airborne row');
  }
  assert.equal(tilted.ctx.matrix, null, 'restores the next layer’s transform');
  const flat = record();
  amb.drawAir(flat.ctx, 10, 20, 1000);
  assert.deepEqual(flat.transforms, []);
  assert.equal(amb.drawn, 10, 'same five decorations in each pass');
});

test('sand scales at its current row, spray rises over its shoreline row, and glow keeps its own row', () => {
  const motes = new AirMotes(3);
  motes.on = true;
  const dust = {}, light = {};
  motes._sprites.dust = dust;
  motes._sprites['214,255,120'] = light;
  Object.assign(motes.pool[0], { on: true, k: SAND, x: 125, y: 290, age: 500, life: 1000, s: 9 });
  Object.assign(motes.pool[1], { on: true, k: SPRAY, x: 215, y: 595, shoreY: 620, age: 500, life: 1000, s: 3 });
  Object.assign(motes.pool[2], { on: true, k: GLOW, x: 153, y: 768, age: 800, life: 2000, s: 2 });
  const tilted = record();
  motes.drawLow(tilted.ctx, 0, 0, pj);
  motes.drawGlow(tilted.ctx, 0, 0, 1000, pj);
  const [sand, glow] = tilted.stamps;
  const u = sand.x + sand.w / 2, v = sand.y + sand.h / 2;
  const pos = projectFlat(pj, 125, 290);
  // The whole sand layer is rotated to the wind, so unrotate its centre.
  assert.ok(near(u * WIND_DX - v * WIND_DY, pos.x));
  assert.ok(near(u * WIND_DY + v * WIND_DX, pos.y));
  assert.ok(near(sand.w, 9 * 2.1 * 2 * pos.s));
  assert.equal(tilted.arcs.length, 1);
  const { x, y, r, matrix } = tilted.arcs[0];
  assert.deepEqual([x, y, matrix], [215, 595, expectedTransform(620)]);
  assert.ok(near(r, 2.4));
  assert.deepEqual(glow.matrix, expectedTransform(768));
  assert.equal(glow.img, light);
  assert.equal(tilted.ctx.matrix, null);
  const flat = record();
  motes.drawLow(flat.ctx, 0, 0);
  assert.deepEqual(flat.transforms, []);
  assert.equal(flat.arcs[0].y, 595);
  assert.equal(flat.stamps.length, 1);
});

test('each heat shimmer rises upright over its own pavement tile', () => {
  const air = new AirDepth();
  const game = { world: { terrainAt: () => TERRAIN.STONE }, player: { x: 10, y: 10 } };
  const flat = record(), tilted = record();
  air.drawShimmer(flat.ctx, game, 0, 0, 5000, 1);
  air.drawShimmer(tilted.ctx, game, 0, 0, 5000, 1, pj);
  assert.ok(new Set(tilted.transforms.map((t) => t[0])).size > 1, 'there are several pavement rows');
  assert.equal(tilted.moves.length, flat.moves.length);
  for (const [i, { x, y }] of flat.moves.entries()) {
    const base = (Math.ceil(y / TILE - 0.8 - 1e-9) + 0.8) * TILE;
    assert.deepEqual(tilted.moves[i], { x, y, matrix: expectedTransform(base) });
  }
  assert.equal(tilted.ctx.matrix, null);
});

test('perched critters join the upright sprite pass, with the gecko in front of its wall', () => {
  const critters = new Critters(2);
  critters.rnd = () => 0.2;
  const wall = { x: 4, y: 3, objId: 'wall', def: { type: 'scenery' } };
  const world = { inBounds: () => true, terrainAt: () => TERRAIN.STONE,
    objectAt: () => wall, isBlocked: () => false };
  const env = { world, zone: 'Kampong Glam', night: 0, px: -2000, py: -2000 };
  const gecko = critters._trySpawn(env, 0, 0, 640, 480);
  const bird = critters._trySpawn({ ...env, world: { ...world, objectAt: () => null } }, 0, 0, 640, 480);
  assert.equal(gecko.perch, wall);
  assert.equal(bird.perch, null);
  const { ctx } = record(), standing = [];
  critters.collectStanding(ctx, world, 0, 0, standing);
  assert.equal(standing.length, 2);
  assert.equal(standing[0].sortY, wall.y + 0.4);
  assert.ok(standing[0].z > 1 && standing[0].z < 2, 'over its wall but under an actor on the same row');
  assert.equal(standing[1].sortY * TILE + 12, bird.y + 2.5, 'use the bird’s feet');
  for (const d of standing) assert.doesNotThrow(() => d.draw(), 'the same drawables work flat');
  bird.flee = true;
  const next = [];
  critters.collectStanding(ctx, world, 0, 0, next);
  assert.deepEqual(next, [standing[0]], 'the departing bird uses the air pass');
  assert.equal(next[0], standing[0], 'no reallocation of the perched drawable');
});

test('birds push off in succession and an individual hop eases between safe positions', () => {
  const world = { inBounds: () => true, terrainAt: () => TERRAIN.STONE, objectAt: () => null, isBlocked: () => false };
  const env = { world, zone: 'Kampong Glam', night: 0, px: -900, py: -900 };
  const critters = new Critters(1);
  critters.rnd = () => 0.2;
  const bird = critters._trySpawn(env, 0, 0, 640, 480), start = bird.x;
  critters.update(16, env, 0, 0, 640, 480);
  assert.equal(bird.x, start, 'the hop starts at the planted foot');
  assert.ok(bird.hopTo < start);
  critters.update(100, env, 0, 0, 640, 480);
  assert.ok(bird.x < start && bird.x > bird.hopTo, 'the hop is visibly in flight');
  const midHop = bird.x;
  critters.update(100, { ...env, calm: true }, 0, 0, 640, 480);
  assert.equal(bird.x, midHop, 'reduced motion does not advance hops');
  critters.update(100, env, 0, 0, 640, 480);
  critters.update(20, env, 0, 0, 640, 480);
  assert.equal(bird.x, bird.hopTo);

  const amb = new AmbientLife();
  Object.assign(amb.birds, { on: true, x: 120, y: 120, n: 2 });
  const game = { player: { renderCenter: () => ({ x: 105, y: 120 }) } };
  amb._updateBirds(game, 16, env.zone, 0, 0, 0, 640, 480);
  const [first, second] = amb.birds.m;
  assert.equal(first.dy, 0);
  assert.ok(first.launch < second.launch);
  amb._updateBirds(game, 60, env.zone, 0, 0, 0, 640, 480);
  assert.ok(first.dy < 0);
  assert.equal(second.dy, 0, 'the second bird still has its feet on the ground');
});

test('water rings expand and drift while quiet mode keeps the water glints still', (t) => {
  const saved = globalThis.Image;
  globalThis.Image = class { complete = true; naturalWidth = 32; naturalHeight = 32; };
  t.after(() => { globalThis.Image = saved; });
  const amb = new AmbientLife();
  amb.on = true;
  amb._water = [0, 0, 1, 0, 2, 0, 3, 0, 4, 0, 5, 0];
  const frame = (time) => {
    const shot = record();
    amb.drawWater(shot.ctx, 0, 0, time);
    return shot.stamps;
  };
  const a = frame(320)[0], b = frame(1320)[0];
  assert.match(a.img.src, /particle-ripple/);
  assert.ok(b.w > a.w && b.h > a.h, 'the surface ring expands');
  assert.ok(b.x + b.w / 2 > a.x + a.w / 2, 'its centre drifts downwind');
  amb.calm = true;
  const quiet = frame(320);
  assert.ok(quiet.length && quiet.every((d) => d.img.src.includes('particle-sparkle')));
  assert.deepEqual(quiet, frame(1320));
});
