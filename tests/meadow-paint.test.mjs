import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TILE } from '../src/config.js';
import { TERRAIN as T } from '../src/data/world.js';
import { packGroundBuffer } from '../src/render/island-ground.js';
import { buildGroundChunk } from '../src/render/island-mesh.js';
import { paintMeadowDetails, paintMeadowVerge } from '../src/render/island-meadow.js';
import { MEADOW_PX, meadowPaint, meadowStrength } from '../src/render/meadow-paint.js';

test('only level lawn triangles carry the grass material in the packed buffer', () => {
  const row = [T.GRASS, T.PATH, T.STONE, T.DARKGRASS, T.SAND, T.WATER];
  const world = {
    width: row.length, height: 1, relief: null,
    terrainAt(x, y) { return y === 0 ? row[x] ?? T.WATER : T.WATER; },
  };
  const quads = [], mesh = buildGroundChunk(world, 0, 0, quads);
  const bytes = packGroundBuffer(mesh, quads);
  const pos = new Float32Array(bytes.buffer);
  assert.equal(bytes.length, mesh.length / 6 * 16);
  const painted = [];
  for (let i = 0; i < mesh.length / 6; i++) {
    for (let ch = 0; ch < 3; ch++) {
      assert.equal(pos[i * 4 + ch], mesh[i * 6 + ch]);
      assert.ok(Math.abs(bytes[i * 16 + 12 + ch] / 255 - mesh[i * 6 + 3 + ch]) <= .5 / 255);
    }
    const weight = bytes[i * 16 + 15];
    if (weight) {
      const left = weight === 255 ? 0 : 3 * TILE;
      assert.ok(pos[i * 4] >= left && pos[i * 4] <= left + TILE);
      assert.equal(pos[i * 4 + 2], 0);
      painted.push(weight);
    }
  }
  assert.deepEqual(painted, [...Array(6).fill(255), ...Array(6).fill(Math.round(.32 * 255))]);
  assert.equal(meadowStrength('alpine', false), 0);
  assert.equal(meadowStrength('bleak', true), 0);
});

test('flowers, leaves and roadside tufts stay in their own tile and rebuild identically', () => {
  const base = [.52, .74, .39], corners = Array(4).fill(base);
  const draw = x => {
    const mesh = [];
    for (let edge = 0; edge < 4; edge++) paintMeadowVerge(mesh, x, 4, 0, corners, edge, 'park');
    paintMeadowDetails(mesh, x, 4, 0, base, 'park', .8);
    return mesh;
  };
  let tallest = 0;
  for (let x = 0; x < 128; x++) {
    const mesh = draw(x);
    assert.deepEqual(draw(x), mesh);
    for (let i = 0; i < mesh.length; i += 6) {
      assert.ok(mesh[i] >= x * TILE && mesh[i] <= (x + 1) * TILE);
      assert.ok(mesh[i + 1] >= 4 * TILE && mesh[i + 1] <= 5 * TILE);
      tallest = Math.max(tallest, mesh[i + 2]);
    }
  }
  assert.ok(tallest > 9);
});

test('the repeating paint sheet is created once and fits whole tile crops', t => {
  const prev = Object.getOwnPropertyDescriptor(globalThis, 'document');
  t.after(() => prev ? Object.defineProperty(globalThis, 'document', prev) : delete globalThis.document);
  let marks = 0;
  const ctx = { beginPath() {}, moveTo() {}, lineTo() {}, quadraticCurveTo() {}, closePath() {}, fill() { marks++; } };
  const canvas = { getContext: () => ctx };
  Object.defineProperty(globalThis, 'document', { configurable: true, value: { createElement: () => canvas } });
  assert.equal(meadowPaint(), canvas);
  assert.equal(canvas.width, MEADOW_PX);
  assert.equal(canvas.height, MEADOW_PX);
  assert.equal(MEADOW_PX % TILE, 0);
  assert.equal(MEADOW_PX & (MEADOW_PX - 1), 0);
  const first = marks;
  assert.ok(first > 0);
  assert.equal(meadowPaint(), canvas);
  assert.equal(marks, first);
});
