import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SourceArtCache, artCacheStats, trimArtCaches } from '../src/render/artCache.js';
import { litActor, releaseActorLights } from '../src/render/actorlight.js';
import { bakeBudget } from '../src/render/governor.js';
import { warmRegionArt, drawWorldPicture } from '../src/render/sprites.js';

const MIB = 1024 * 1024;
let now = 0;
function advance(ms, constrained = false) {
  now += ms;
  trimArtCaches(now, constrained);
}
const picture = (width, height) => ({ naturalWidth: width, naturalHeight: height, complete: true });

test('one source budget protects the current view and the upcoming district', () => {
  const world = new SourceArtCache(), actors = new SourceArtCache();
  advance(1000);
  world.store('old', picture(4096, 4096));
  world.store('route', picture(4096, 4096));
  actors.store('visible', picture(4096, 4096));
  advance(10000);
  assert.equal(artCacheStats().bytes, 192 * MIB);
  assert.equal(artCacheStats().budgetBytes, 96 * MIB);
  world.get('route');
  actors.get('visible');
  advance(4000, true);
  assert.equal(artCacheStats().budgetBytes, 48 * MIB);
  assert.equal(world.peek('old'), undefined);
  assert.ok(world.peek('route'));
  assert.ok(actors.peek('visible'));
  assert.equal(artCacheStats().bytes, 128 * MIB);
  advance(0, true);
  assert.equal(artCacheStats().bytes, 128 * MIB);
  world.clear();
  actors.clear();
});

test('retiring distant pictures is incremental even after a long trip', () => {
  const pool = new SourceArtCache();
  for (let i = 0; i < 13; i++) pool.store(i, picture(4096, 4096));
  advance(13000);
  assert.equal(pool.size, 5);
  advance(1000);
  assert.equal(pool.size, 1);
  assert.equal(pool.weight, 64 * MIB);
  pool.clear();
});

test('a retired rig cannot charge its late image to a new rig with the same key', () => {
  const rigs = new SourceArtCache({ layered: true });
  let loaded;
  const layer = { addEventListener(event, fn) { assert.equal(event, 'load'); loaded = fn; } };
  rigs.set('rat', { id: 1 }, 0);
  rigs.include('rat', layer);
  rigs.include('rat', picture(64, 64));
  assert.equal(rigs.weight, 64 * 64 * 4);
  rigs.delete('rat');
  rigs.set('rat', { id: 2 }, 0);
  rigs.include('rat', picture(32, 48));
  Object.assign(layer, picture(512, 512));
  loaded();
  assert.equal(artCacheStats().bytes, 32 * 48 * 4);
  rigs.clear();
});

test('preview and rendering share one source until it ages out', () => {
  const previous = globalThis.Image;
  const requested = [];
  globalThis.Image = class {
    constructor() { Object.assign(this, picture(32, 64)); requested.push(this); }
  };
  try {
    const path = 'assets/world/obj-shrine.webp';
    assert.equal(warmRegionArt(path, false), true);
    assert.equal(requested[0].fetchPriority, 'low');
    advance(110000);
    assert.equal(warmRegionArt(path, false), false);
    advance(15000);
    const ctx = { drawImage: img => assert.equal(img, requested[0]) };
    assert.equal(drawWorldPicture(ctx, 'obj-shrine', 0, 0), true);
    assert.equal(requested.length, 1);
    advance(125000);
    assert.equal(warmRegionArt(path, false), true);
    assert.equal(requested.length, 2);
  } finally {
    advance(125000);
    if (previous === undefined) delete globalThis.Image;
    else globalThis.Image = previous;
  }
});

test('retiring a lighting variant closes ready and late bitmaps exactly once', async () => {
  const doc = globalThis.document, create = globalThis.createImageBitmap, clock = bakeBudget.clock;
  const art = picture(48, 48), waiting = [], closed = [];
  globalThis.document = { createElement: () => ({ getContext: () => ({
    drawImage() {}, fillRect() {}, createLinearGradient: () => ({ addColorStop() {} }),
  }) }) };
  globalThis.createImageBitmap = () => new Promise(resolve => waiting.push(resolve));
  try {
    bakeBudget.clock = () => 0;
    bakeBudget.frame();
    litActor(art, 'day', 1);
    const first = { close() { closed.push('day'); } };
    waiting.shift()(first);
    await Promise.resolve();
    assert.equal(litActor(art, 'day', 1), first);
    litActor(art, 'night', 1);
    litActor(art, 'dawn', 1);
    assert.deepEqual(closed, ['day']);
    assert.equal(artCacheStats().bytes, 48 * 48 * 4 * 2);
    releaseActorLights(art);
    releaseActorLights(art);
    waiting.shift()({ close() { closed.push('night'); } });
    waiting.shift()({ close() { closed.push('dawn'); } });
    await Promise.resolve();
    assert.deepEqual(closed, ['day', 'night', 'dawn']);
    assert.equal(artCacheStats().bytes, 0);
  } finally {
    bakeBudget.clock = clock;
    bakeBudget.frame();
    if (doc === undefined) delete globalThis.document;
    else globalThis.document = doc;
    if (create === undefined) delete globalThis.createImageBitmap;
    else globalThis.createImageBitmap = create;
  }
});
