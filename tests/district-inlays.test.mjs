import './seed.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { TILE } from '../src/config.js';
import { TERRAIN as T } from '../src/data/world.js';
import { geographicTile } from '../src/data/worldlayout.js';
import { visitDistrictInlays } from '../src/render/districtInlays.js';
import { drawObjectSprite } from '../src/render/sprites.js';
import { OBJECTS } from '../src/data/objects.js';

function district(name, ground, anchor, moved) {
  const { x, y } = moved ? geographicTile(anchor.x, anchor.y) : anchor;
  const dx = x - anchor.x, dy = y - anchor.y;
  return {
    zoneAt: () => ({ name }),
    authoredTile: moved ? p => geographicTile(p.x, p.y) : undefined,
    terrainAt: (x, y) => ground(x - dx, y - dy),
    stamps(x0, y0, x1, y1) {
      const out = [];
      visitDistrictInlays(this, x0 + dx, y0 + dy, x1 + dx, y1 + dy, (x, y, id, paint) => {
        assert.equal(typeof paint, 'function');
        out.push([x - dx, y - dy, id]);
      });
      return out;
    },
  };
}

test('the floral medallion crosses chunk edges intact and leaves the heritage walk clear', () => {
  for (const moved of [false, true]) {
    const plaza = district('Kampong Glam', (x) => x === 67 ? T.PATH : T.STONE, { x: 46, y: 46 }, moved);
    const marks = plaza.stamps(46, 46, 71, 65);
    assert.deepEqual(marks.filter(([, , id]) => id.startsWith('roundel')), [
      [60, 53, 'roundel0'], [61, 53, 'roundel1'], [60, 54, 'roundel2'], [61, 54, 'roundel3'],
    ]);
    assert.deepEqual([...plaza.stamps(46, 46, 71, 54), ...plaza.stamps(46, 54, 71, 65)], marks);
    assert.ok(!marks.some(([x]) => x === 67));
    assert.ok(!marks.some(([x, y, id]) => id.startsWith('frieze') && (y === 51 && x === 51 || y === 59 && x === 57)));
  }
});

test('Sentosa breakers follow sand, skip timber and agree across layouts', () => {
  const beach = moved => district('Sentosa Beach', (x, y) => x === 52 ? T.WOOD : y < 98 ? T.SAND : T.WATER,
    { x: 0, y: 83 }, moved).stamps(35, 95, 62, 104);
  const marks = beach(true);
  assert.deepEqual(marks, beach(false));
  assert.ok(marks.some(([, , id]) => id.startsWith('lagoon')));
  assert.ok(marks.some(([, , id]) => id.startsWith('surf')));
  assert.ok(!marks.some(([x, y, id]) => x === 52 || id.startsWith('surf') !== (y === 98)));
});

test('adjacent fishing spots leave open water and the two rows of coops face different ways', () => {
  const original = globalThis.Image;
  globalThis.Image = class { complete = true; naturalWidth = 160; naturalHeight = 100; };
  try {
    function draw(objId, y, close = false) {
      const obj = { x: 52, y, objId, def: OBJECTS[objId] };
      const record = { mirror: false };
      const ctx = new Proxy({
        scale(x) { if (x < 0 && !record.width) record.mirror = true; },
        drawImage(img, x, y, w) { record.width ??= w; },
      }, { get(o, k) { return o[k] ?? (() => {}); } });
      drawObjectSprite(ctx, obj, 100, 100, 0, true, true, 1, null, 0, true, close);
      return record;
    }
    assert.ok(draw('harpoon_spot', 98, true).width < TILE);
    assert.ok(draw('harpoon_spot', 98).width > TILE);
    assert.notEqual(draw('pen_hens', 55).mirror, draw('pen_hens', 57).mirror);
  } finally {
    if (original === undefined) delete globalThis.Image;
    else globalThis.Image = original;
  }
});
