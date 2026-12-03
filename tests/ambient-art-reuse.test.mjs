import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { drawHookBird } from '../src/render/birdart.js';
import { drawKitePole, drawSkyKite } from '../src/render/wauart.js';
import { Critters } from '../src/render/critters.js';
import { TERRAIN } from '../src/data/world.js';

const oldImage = globalThis.Image;
const loaded = new Set();
const requested = new Set();
globalThis.Image = class {
  get src() { return this.url; }
  set src(url) { this.url = url; requested.add(url); }
  get complete() { return loaded.has(this.src); }
  get naturalWidth() { return this.complete ? 160 : 0; }
  get naturalHeight() { return this.naturalWidth; }
};
after(() => {
  if (oldImage === undefined) delete globalThis.Image;
  else globalThis.Image = oldImage;
});

function drawingContext() {
  const drawn = [];
  let fills = 0;
  const noop = () => {};
  const ctx = new Proxy({ drawImage(img) { drawn.push(img.src); }, fill() { fills++; } }, {
    get: (state, key) => state[key] ?? noop,
  });
  return { ctx, drawn, get fills() { return fills; } };
}

test('the cage shows its own songbird portrait once loaded, with the drawn body while it loads', () => {
  const drawing = drawingContext();
  const a = 'assets/icons/bird-zebra_dove.webp', b = 'assets/icons/bird-white_rumped_shama.webp';
  drawHookBird(drawing.ctx, { bird: 'zebra_dove' }, 32, 32, 0, false);
  assert.ok(requested.has(a));
  assert.ok(drawing.fills > 0);
  assert.deepEqual(drawing.drawn, []);
  loaded.add(a); loaded.add(b);
  drawHookBird(drawing.ctx, { bird: 'zebra_dove' }, 32, 32, 0, false);
  drawHookBird(drawing.ctx, { bird: 'white_rumped_shama' }, 32, 32, 0, false);
  drawHookBird(drawing.ctx, {}, 32, 32, 0, false);
  assert.deepEqual(drawing.drawn, [a, b]);
});

test('flying and displaying a wau use the particular kite’s item art', () => {
  const drawing = drawingContext();
  const a = 'assets/icons/item-wau_bulan.webp', b = 'assets/icons/item-wau_helang.webp';
  const game = { player: { x: 3, y: 5, action: { type: 'wau', t: 2, kite: 'wau_bulan' } } };
  drawSkyKite(drawing.ctx, game, 0, 0);
  assert.ok(requested.has(a));
  assert.ok(drawing.fills > 0);
  assert.deepEqual(drawing.drawn, []);
  loaded.add(a); loaded.add(b);
  drawSkyKite(drawing.ctx, game, 0, 0);
  drawKitePole(drawing.ctx, { kite: 'wau_helang' }, 32, 32, 0);
  assert.deepEqual(drawing.drawn, [a, b]);
});

test('a kingfisher perches on its still and cycles four painted frames when it takes flight', () => {
  const critters = new Critters(1);
  const world = { inBounds: () => true, terrainAt: (x, y) => [TERRAIN.WATER, TERRAIN.GRASS, TERRAIN.SAND][y % 3],
    objectAt: () => null, isBlocked: (x, y) => y % 3 === 0 };
  const env = { world, zone: 'MacRitchie Reservoir', night: 0, px: -5000, py: -5000, low: false };
  const [bird] = critters.pool;
  for (let i = 0; i < 6000 && !(bird.on && bird.sp === 'kingfisher' && !bird.flee); i++) critters.update(16, env, 0, 0, 800, 600);
  assert.ok(bird.on && bird.sp === 'kingfisher' && !bird.flee);
  const drawing = drawingContext(), still = 'assets/fx/critter-kingfisher.webp';
  loaded.add(still);
  const standing = [];
  critters.collectStanding(drawing.ctx, world, 0, 0, standing);
  assert.equal(standing.length, 1);
  standing[0].draw();
  assert.deepEqual(drawing.drawn, [still]);
  critters.update(16, { ...env, px: bird.x, py: bird.y }, 0, 0, 800, 600);
  assert.equal(bird.flee, true);
  critters.drawAir(drawing.ctx, 0, 0, 0);
  assert.equal(drawing.drawn.at(-1), still, 'the still remains while flight art loads');
  const flight = [0, 1, 2, 3].map(i => `assets/fx/critter-kingfisher_fly-${i}.webp`);
  for (const frame of flight) {
    assert.ok(requested.has(frame), frame);
    loaded.add(frame);
  }
  drawing.drawn.length = 0;
  for (const time of [0, 80, 160, 240]) critters.drawAir(drawing.ctx, 0, 0, time);
  assert.deepEqual(drawing.drawn.sort(), flight);
});
