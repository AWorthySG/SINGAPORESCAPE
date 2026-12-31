import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Mesh } from '../src/preview-3d/mesh.js';
import { ModelCache } from '../src/preview-3d/modelCache.js';
import { Instances } from '../src/world-3d/instances.js';
import { Renderer } from '../src/render/renderer.js';
import { IslandWater } from '../src/render/island-water.js';
import { GROUND_CHUNK } from '../src/render/island-mesh.js';
import { mobileDetailDeadline } from '../src/render/mobileBattle.js';

test('a cache hit and a replacement renew the same slot without changing the eviction order of others', () => {
  const cache = new ModelCache();
  cache.set('a', 1);
  cache.set('b', 2);
  cache.set('c', 3);
  for (let i = 0; i < 500; i++) {
    assert.equal(cache.get('b'), 2);
    assert.equal(cache.get('c'), 3);
  }
  assert.equal(cache.oldest, 1);
  assert.equal(cache.set('a', 4), 4);
  assert.equal(cache.size, 3);
  assert.deepEqual([cache.shift(), cache.shift(), cache.shift(), cache.shift()], [2, 3, 4, undefined]);
  cache.set(0, 'new');
  cache.clear();
  assert.equal(cache.oldest, undefined);
  assert.equal(cache.has(0), false);
});

test('the model cache drains gradually after a crowd leaves and never deletes the visible actor', () => {
  const gl = {
    getExtension() {}, createBuffer() { return {}; }, bindBuffer() {}, bufferData() {},
    deleteBuffer(buffer) { assert.ok(!buffer.deleted); buffer.deleted = true; },
  };
  const models = new Instances({ gl });
  const scene = { game: {}, small: true, dt: 0, view: { x: 0, z: 0 } };
  const shape = m => m.tri([0, 0, 0], [0, 1, 0], [1, 0, 0], 0xffffff);
  models.begin(scene);
  for (const id of ['left', 'right', 'target']) models.put(id, shape, 1, 0, 1);
  models.prepare();
  const [a, b, target] = models.list;
  function frame(dt) {
    scene.dt = dt;
    models.begin(scene);
    models.put('target', shape, 1, 0, 1);
    models.prepare();
    assert.equal(models.list[0], target);
  }
  frame(3600000);
  assert.equal(models.items.size, 3, 'a suspended tab is not an hour of play');
  for (let i = 0; i < 448; i++) frame(100);
  assert.equal(models.items.size, 3);
  frame(100);
  assert.ok(a.buffer.deleted);
  assert.ok(!b.buffer.deleted);
  for (let i = 0; i < 500; i++) frame(100);
  assert.ok(b.buffer.deleted);
  assert.ok(!target.buffer.deleted);
  assert.equal(models.bytes, target.bytes);
});

test('a second burst restarts the grace period for disposable mesh storage', () => {
  const m = new Mesh();
  const large = m.data = new Float32Array(9 * 65536);
  m.surfaces = new Uint32Array(65536);
  m.reset(29000);
  m.count = 32000;
  m.reset(1000);
  m.count = 9400;
  m.reset(29000);
  assert.equal(m.data, large);
  m.reset(1000);
  assert.ok(m.data.length >= 9 * 18800 && m.data.length < large.length);
  assert.equal(m.surfaces, null);
  m.material = 1;
  m.vertex(0, 1, 0, 1, 0, 0, 0xffffff);
  assert.equal(m.copy().surfaces.length, 1);
});

test('a wide canvas view stays resident and fast travel frees the old pixels before the next bake', () => {
  let made = 0;
  const r = Object.assign(Object.create(Renderer.prototype), {
    game: { world: { width: 640, height: 320 } }, ctx: { drawImage() {} },
    tfx: { signature: () => 'stable' }, terrainCanvas: { chunks: new Map(), order: [] },
    _bakeChunk() {
      made++;
      return { width: 1024, height: 1024, fx: { foam: { a: { width: 512, height: 512 } } } };
    },
  });
  const draw = x => r._drawTerrainChunks(x, 0, 5 * 1024 - 1, 5 * 1024 - 1);
  draw(0);
  const first = r._visChunks[0], foam = first.fx.foam.a;
  draw(0);
  r._warmCanvasRoute(5119, 5119, { x: 320, y: 50 }, Infinity);
  assert.equal(made, 25);
  assert.equal(first.width, 1024);
  const bake = r._bakeChunk;
  r._bakeChunk = () => {
    assert.equal(first.width, 0);
    assert.equal(foam.height, 0);
    return bake();
  };
  draw(5 * 1024);
  assert.equal(r.terrainCanvas.chunks.size, 25);
});

test('an inactive flat view keeps a short grace period and releases its map in stages', () => {
  const pixels = { width: 12, height: 12 };
  let releases = 0;
  const r = Object.assign(Object.create(Renderer.prototype), {
    island: { releaseForWorld() { releases++; } }, depth: { releaseForWorld() { releases++; } },
    _critEnv: { world: {} }, _travelForecast: { reset() {} }, _warmShore() {}, _sceneryBox: { source: [] },
    terrainCanvas: { chunks: new Map([['a', pixels], ['b', {}]]), order: ['a', 'b'] },
  });
  r._restFlatView(0);
  r._restFlatView(11999);
  assert.equal(releases, 0);
  r._restFlatView(12000);
  r._restFlatView(12249);
  assert.equal(pixels.width, 0);
  assert.equal(r.terrainCanvas.chunks.size, 1);
  assert.equal(r._warmShore, null);
  assert.equal(r._sceneryBox, null);
  r._restFlatView(12250);
  assert.equal(r.terrainCanvas.chunks.size, 0);
  assert.equal(releases, 2);
});

test('the shoreline follows the actual terrain even at identical camera coordinates', () => {
  const shore = new IslandWater();
  const world = { terrain: [], width: 3 * GROUND_CHUNK };
  let built = 0;
  shore.build = () => ({ id: ++built, fx: { shore: [] }, banks: [] });
  const first = shore.visible(world, 0, 0, 3, 3)[0];
  assert.equal(shore.visible(world, 1, 1, 4, 4)[0], first);
  world.terrain = [];
  assert.notEqual(shore.visible(world, 1, 1, 4, 4)[0], first);
  assert.equal(built, 2);
});

test('automatic detail responds to sustained load without overriding manual modes or photos', () => {
  const game = { graphicsProfile: 'automatic', deviceProfile: { detected: 'desktop' }, worldFrameTarget: 60 };
  assert.equal(mobileDetailDeadline(game, 71), 0);
  game.heatLevel = 2;
  assert.ok(mobileDetailDeadline(game, 71) > 71);
  assert.equal(mobileDetailDeadline({ ...game, photoMode: true }, 71), 0);
  assert.equal(mobileDetailDeadline({ ...game, graphicsProfile: 'high' }, 71), 0);
});
