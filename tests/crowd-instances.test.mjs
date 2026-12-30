import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Instances } from '../src/world-3d/instances.js';

const scene = { game: {}, view: { x: 0, z: 0 }, crowd: 2 };
const make = () => new Instances({ gl: {
  getExtension() { return null; }, createBuffer() { return {}; },
  bindBuffer() {}, bufferData() {}, deleteBuffer(buffer) { buffer.deleted = true; },
} });
function triangle(m, phase = 0) {
  m.vertex(Math.sin(phase) * .1, 0, 0, 0, 0, 1, 0xffffff);
  m.vertex(0, 1, 0, 0, 0, 1, 0xffffff);
  m.vertex(1, 0, 0, 0, 0, 1, 0xffffff);
}

test('walkers and idle actors share geometry and bake just one new quarter step per frame', () => {
  const models = make();
  let poses = 0, first;
  function walk(m, phase) { poses++; triangle(m, phase); }
  for (let i = 0; i < 6; i++) {
    models.begin(scene);
    models.put('npc/boar', triangle, 1, 0, 1, 0, 1, 0, 0, .125, walk);
    models.put('npc/boar', triangle, 2, 0, 1);
    first ??= models.list[0].buffer;
    models.prepare();
    assert.equal(models.items.size, 1);
    assert.equal(models.list[0].at.length, 16);
    assert.equal(poses, Math.min(i + 1, 4));
    assert.equal(models.list[0].at[3], i < 4 ? 1 : 2.125);
    assert.equal(models.list[0].at[11], 1);
  }
  assert.equal(first.deleted, true);
  assert.equal(models.bytes, 3 * (20 + 12));
  assert.equal(models.pendingStride, null);
});

test('a topology change keeps the neutral geometry and does not retry each frame', () => {
  const models = make();
  let poses = 0;
  for (let i = 0; i < 4; i++) {
    models.begin(scene);
    models.put('npc/guard', triangle, 0, 0, 0, 0, 1, 0, 0, 3, () => { poses++; });
    models.prepare();
    assert.equal(models.list[0].at[3], 1);
  }
  assert.equal(poses, 1);
});

test('a reinforcement wave draws every identity immediately and refines nearer models first', () => {
  const models = make();
  for (let i = 0; i < 4; i++) {
    models.begin(scene);
    for (const id of ['one', 'two', 'three']) models.put('npc/' + id, triangle, 2, 0, 0);
    models.prepare();
    assert.equal(models.qty, 3);
    assert.equal(models.list.length, 3);
    assert.equal(models.newFoes, i < 3 ? 1 : 0);
    assert.ok(models.items.has('npc/one'));
  }
  assert.ok(models.items.has('npc/three'));
});
