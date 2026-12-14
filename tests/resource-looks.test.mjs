import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resourceLook } from '../src/render/resourceLooks.js';
import { worldArtMax } from '../src/render/sprites.js';
import { drawDiveBed, DIVE_BED_BOX } from '../src/render/diveart.js';
import { rockLayout } from '../src/render/miningRock.js';

const tree = (x, objId = 'oak') => ({ x, y: 38, objId, def: { type: 'tree' } });

test('one species has a mix of crowns, proportions and directions across a grove', () => {
  const grove = Array.from({ length: 80 }, (_, i) => resourceLook(tree(i)));
  assert.equal(new Set(grove.map(o => o.crown)).size, 3);
  assert.equal(new Set(grove.map(o => o.flip)).size, 2);
  assert.ok(new Set(grove.map(o => o.sx / o.sy)).size > 60);
  assert.ok(Math.max(...grove.map(o => o.sy)) - Math.min(...grove.map(o => o.sy)) > .25);
  for (const look of grove) {
    assert.ok(look.sx >= .76 && look.sx <= 1.2);
    assert.ok(look.sy >= .74 && look.sy <= 1.23);
  }
});

test('tree shape survives cutting, regrowth, object reuse and a fresh load', () => {
  const o = tree(13);
  const look = resourceLook(o);
  assert.deepEqual(worldArtMax(o), [66 * look.sx, 74 * look.sy, 15]);
  assert.deepEqual(resourceLook({ ...o, shakeT: 225 }), look);
  o.depleted = true;
  const stump = resourceLook(o);
  assert.equal(stump.flip, look.flip);
  assert.deepEqual(worldArtMax(o), [34 * stump.sx, 28 * stump.sy, 14]);
  assert.equal(resourceLook(o, true), look, 'ground shading does not depend on the harvest');
  o.depleted = false;
  assert.equal(resourceLook(o), look);
  o.x++;
  assert.deepEqual(resourceLook(o), resourceLook(tree(14)));
  assert.notEqual(resourceLook(o), look);
  assert.equal(resourceLook({ ...o, worldEvent: true }), null);
  assert.equal(resourceLook({ ...o, x: undefined }), null);
});

test('broad crowns are more common on rain trees than bamboo', () => {
  const low = id => Array.from({ length: 100 }, (_, x) => resourceLook(tree(x, id))).filter(l => l.crown === 1).length;
  assert.ok(low('rain_tree') > low('bamboo'));
});

test('plots retain their footprint and gatherable patches keep their shape through harvest', () => {
  const o = { x: 54, y: 32, objId: 'farm_patch', def: { type: 'farm' } };
  const soil = resourceLook(o);
  assert.equal(soil.sy, 1);
  o.crop = 'durian';
  assert.equal(resourceLook(o).sx, 1);
  assert.equal(resourceLook(o).flip, soil.flip);
  for (const type of ['garden', 'forage', 'hunt', 'fishing', 'dig']) {
    const patch = { x: 21, y: 9, def: { type } };
    const look = resourceLook(patch);
    assert.ok(look);
    assert.deepEqual(resourceLook({ ...patch, depleted: true }), look);
  }
});

test('ore seams and reef shapes are local to their tile and the seabed stays anchored', () => {
  const rock = x => rockLayout({ x, y: 18, objId: 'iron_rock' });
  assert.notEqual(rock(4).width / rock(4).height, rock(5).width / rock(5).height);
  function reef(x) {
    let transform;
    const ctx = { globalAlpha: 1, save() {}, restore() {}, drawImage() {}, transform(...v) { transform = v; } };
    drawDiveBed(ctx, { x, y: 23 }, 50, 72, { naturalWidth: 100, naturalHeight: 80 });
    const [sx, , , sy, dx, dy] = transform;
    const base = 72 + DIVE_BED_BOX[2];
    assert.ok(Math.abs(50 * sx + dx - 50) < .001 && Math.abs(base * sy + dy - base) < .001);
    return [sx, sy, ctx.globalAlpha];
  }
  assert.deepEqual(reef(7), reef(7));
  assert.notDeepEqual(reef(7), reef(8));
});
