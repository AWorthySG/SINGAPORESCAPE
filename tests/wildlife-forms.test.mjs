import test from 'node:test';
import assert from 'node:assert/strict';
import { Mesh } from '../src/preview-3d/mesh.js';
import { animalCoat, bristle, enamel, finish, gel, illuminated, surface } from '../src/preview-3d/surfaces.js';
import { contour, marking } from '../src/world-3d/creatures/contour.js';
import { creature, speciesFor } from '../src/world-3d/wildlife.js';
import { NPCS } from '../src/data/npcs.js';

test('coat codes keep their relief tile, leaving the mascot, glass and explicit corneas alone', () => {
  const m = new Mesh();
  for (const kind of [finish.fur, finish.feather, finish.scale, finish.horn, finish.wet]) {
    const coat = animalCoat(kind);
    assert.equal(coat & 31, kind);
    assert.ok(coat >= 96 && coat < 128);
    surface(m, coat, () => {
      surface(m, finish.wet, () => assert.equal(m.material, finish.wet));
      surface(m, finish.horn, () => assert.equal(m.material, animalCoat(finish.horn)));
      assert.equal(m.material, coat);
    });
    assert.equal(m.material, 0);
  }
  for (const plain of [enamel.ivory, enamel.ink, illuminated.window, finish.metal, finish.cloth]) {
    assert.equal(animalCoat(plain), plain);
  }
});

test('flank paint follows the triangles across the spine and reduced silhouettes', () => {
  for (const coarse of [0, 1, 2]) {
    const m = new Mesh();
    m.coarse = coarse;
    const skin = contour(m, [[-2,0,0,0],[-1,1,-1,1],[0,2,-1,2],[1,1,-1,1],[2,0,0,0]], 0x785739);
    assert.deepEqual(skin(-.23, 0), skin(-.23, 2 * Math.PI));
    const [x,y,z] = skin(-.5, Math.PI / 2, 0);
    assert.ok(Math.abs(x - 1.5) < 1e-6 && Math.abs(y - .25) < 1e-6);
    assert.equal(z, -.5);
    const start = m.count;
    marking(m, skin, [[-1,-1,.02],[0,0,.04],[.8,1,.01]], 0x331222);
    assert.ok(m.count > start);
    assert.ok(m.buffer.every(Number.isFinite));
  }
});

test('animated monsters carry the same coat tags into their retained and dynamic meshes', () => {
  const samples = [
    ['tiger_cub', finish.fur], ['spotted_wood_owl', finish.feather],
    ['storm_drake', finish.scale], ['kiln_dragonet', finish.scale],
    ['night_safari_tiger', finish.fur], ['swamp_slime', gel], ['reef_shark', finish.wet],
    ['dugong', finish.wet], ['coral_leviathan', finish.wet], ['giant_crab', finish.horn], ['flying_fox', finish.fur],
  ];
  const m = new Mesh();
  for (const [npcId, kind] of samples) {
    const actor = {npcId, def: NPCS[npcId], hp: 100, maxHp: 100};
    const model = speciesFor(actor);
    for (const coarse of [0, 1, 2]) {
      m.reset();
      m.coarse = coarse;
      creature(m, model, actor, .49, .7, .54, 0);
      assert.equal(m.material, 0);
      const mesh = m.copy(), stream = m.litBuffer;
      const slot = mesh.surfaces.findIndex(v => (v & 255) === animalCoat(kind));
      assert.ok(slot >= 0, npcId);
      if (npcId === 'night_safari_tiger' && coarse < 2) {
        assert.ok(mesh.surfaces.some(tag => (tag & 255) === bristle), 'whiskers');
      }
      if (kind === gel) {
        assert.ok(mesh.surfaces.some(tag => (tag & 255) === finish.wet), 'corneas');
        assert.ok(mesh.surfaces.some(tag => (tag & 255) === finish.leaf), 'bud');
      }
      assert.equal(Math.floor(stream[slot * 9 + 8] / 2), animalCoat(kind), npcId);
      assert.ok(stream.every(Number.isFinite), npcId);
    }
  }
});
