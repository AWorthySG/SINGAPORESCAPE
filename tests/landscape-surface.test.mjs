import test from 'node:test';
import assert from 'node:assert/strict';
import { Mesh } from '../src/preview-3d/mesh.js';
import { landscape } from '../src/preview-3d/landscape.js';
import { surface, finish, illuminated } from '../src/preview-3d/surfaces.js';
import { stationModel } from '../src/world-3d/rail/index.js';
import { portModel } from '../src/world-3d/ports/index.js';
import { treeModel } from '../src/world-3d/groves.js';

test('a nested worksite keeps explicit finishes and leaves the next mesh clean', () => {
  const m = new Mesh();
  m.coarse = 1;
  landscape(m, 'town', () => {
    landscape(m, 'garden', () => surface(m, finish.glaze, () => m.box(0, .5, 0, .7, 1, .6, 0x1eb8cb)));
    assert.equal(m.site, 'town');
    m.box(0, .5, .34, .3, .3, .012, 0x669bbc);
  });
  assert.equal(m.site, null);
  assert.equal(m.surfaces[0] & 255, finish.glaze);
  assert.equal(m.surfaces[m.count - 1] & 255, finish.glazing);
  assert.equal(m.litBuffer.length, m.count * 9);
  m.reset();
  m.box(0, 0, 0, .5, .5, .5, 0x669bbc);
  assert.equal(m.marked, false);
  assert.equal(m.surfaces[0], 0);
});

test('station, harvest and siege meshes carry valid finishes at both detail levels', () => {
  const m = new Mesh();
  const valid = new Set([...Object.values(finish), ...Object.values(illuminated)]);
  for (const far of [false, true]) {
    const sites = [
      ...['mayflower', 'ang_mo_kio'].map(stationId =>
        stationModel({ objId: 'mrt_station', stationId }, far, {})[0]),
      ...[100, 52, 0].map(hp => portModel({
        art: 'overseas/batam/hall', def: { footprint: [3, 2] }, siege: { hp },
      }, far)[0]),
      ...['willow', 'bamboo', 'mangrove'].flatMap(objId =>
        [true, false].map(depleted => mesh => treeModel(mesh, { objId, def: { type: 'tree' }, depleted }, far))),
    ];
    for (const draw of sites) {
      m.reset();
      m.coarse = far ? 2 : 1;
      draw(m);
      assert.ok(m.count > 0 && m.marked);
      assert.equal(m.count % 3, 0);
      assert.ok(m.litBuffer.every(Number.isFinite));
      for (let i = 0; i < m.count; i += 3) {
        const id = m.surfaces[i] & 255;
        assert.ok(valid.has(id));
        assert.equal(m.surfaces[i + 1] & 255, id);
        assert.equal(m.surfaces[i + 2] & 255, id);
      }
    }
  }
});
