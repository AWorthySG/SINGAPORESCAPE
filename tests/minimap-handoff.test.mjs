import './seed.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { UI } from '../src/ui/ui.js';
import { MinimapChunks, bakeInSpareTime } from '../src/render/minimapart.js';

const world = () => ({ width: 2, height: 2, terrain: new Uint8Array([1, 1, 2, 3]), objects: [] });

test('a server return retires map pictures and old entities but keeps matching flat ground and zoom', () => {
  const previous = world();
  const chunks = new MinimapChunks(previous);
  const closed = [];
  const picture = id => ({ close: () => closed.push(id) });
  chunks.store(1, picture('chunk'));
  chunks.pending.add(2);
  const ground = picture('flat');
  const ui = Object.assign(Object.create(UI.prototype), {
    game: { world: world() },
    _mmChunks: chunks, _mmServices: { objects: previous.objects }, _mmZoomIndex: 2,
    _mmQuest: [{}], _mmIdle: [{}], _mmObjs: [{}], _mmWhole: true,
    _miniTerr: ground, _mapBase: picture('decorated'), _mapPainting: true,
    _mapWarmAt: 8000, _mapBake: { world: previous }, _cancelMapBake: () => closed.push('bake'),
  });
  ui.rebindMapWorld(previous);
  assert.equal(ui._mmChunks, null);
  assert.equal(chunks.world, null);
  assert.equal(chunks.pending.size, 0);
  chunks.store(2, picture('late'));
  assert.equal(chunks.map.size, 0);
  assert.deepEqual(closed.sort(), ['bake', 'chunk', 'decorated', 'late']);
  assert.equal(ui._mmServices, null);
  assert.deepEqual([ui._mmQuest, ui._mmIdle, ui._mmObjs], [[], [], []]);
  assert.equal(ui._mmWhole, false);
  assert.equal(ui._mapPainting, false);
  assert.equal(ui._mapWarmAt, undefined);
  assert.equal(ui._mapBake, undefined);
  assert.equal(ui._mapBase, null);
  assert.equal(ui._mmZoomIndex, 2);
  assert.equal(ui._miniTerr, ground);

  const second = ui.game.world;
  ui.game.world = world();
  ui.game.world.terrain[3]++;
  ui.rebindMapWorld(second);
  assert.equal(ui._miniTerr, undefined);
  assert.equal(closed.at(-1), 'flat');
});

test('a queued idle callback cannot resume a cancelled fallback bake', t => {
  const old = globalThis.requestIdleCallback, oldCancel = globalThis.cancelIdleCallback;
  t.after(() => {
    if (old) globalThis.requestIdleCallback = old;
    else delete globalThis.requestIdleCallback;
    if (oldCancel) globalThis.cancelIdleCallback = oldCancel;
    else delete globalThis.cancelIdleCallback;
  });
  let queued, cancelled;
  globalThis.requestIdleCallback = fn => { queued = fn; return 42; };
  globalThis.cancelIdleCallback = id => { cancelled = id; };
  const cancel = bakeInSpareTime({ step: () => assert.fail('stale paint') }, () => assert.fail('stale image'));
  cancel();
  assert.equal(cancelled, 42);
  queued();
});
