import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EffectBatch } from '../src/render/effectBatch.js';

// WebGL scissors start at the bottom left, Canvas copies at the top left.
function paint(bounds, canvas = { width: 200, height: 150 }) {
  const noop = () => {}, calls = [];
  let clip, colour;
  const gl = {
    canvas: { width: 200, height: 150 }, isContextLost: () => false,
    getExtension: () => ({
      vertexAttribDivisorANGLE: noop,
      drawArraysInstancedANGLE: () => calls.push(['draw', ...clip]),
    }),
    createBuffer: () => ({}), bindBuffer: noop, bufferData: noop, useProgram: noop,
    enableVertexAttribArray: noop, disableVertexAttribArray: noop, vertexAttribPointer: noop,
    enable: noop, disable: noop, blendFunc: noop, viewport: noop,
    scissor: (...rect) => { clip = rect; },
    clearColor: (...rgba) => { colour = rgba; },
    clear: () => calls.push(['clear', colour, ...clip]),
  };
  const ctx = { canvas, save: noop, restore: noop,
    drawImage: (source, ...rects) => calls.push(['copy', source === gl.canvas, ...rects]) };
  const batch = new EffectBatch(gl, () => ({ Corner: 0, Position: 1, Shape: 2, Colour: 3 }));
  batch.prepare(1, 100, 75);
  batch.mark((bounds.x0 + bounds.x1) / 2, (bounds.y0 + bounds.y1) / 2, 1, 0, 0, 1, 0, [255, 220, 80], 1);
  assert.equal(batch.paint(ctx, 100, 75, true, bounds), true);
  return calls;
}

test('sparks clear a transparent two-pixel guard without enlarging the draw or scaled copy', () => {
  assert.deepEqual(paint({ x0: 20, y0: 15, x1: 40, y1: 25 }), [
    ['clear', [0, 0, 0, 0], 36, 96, 48, 28],
    ['draw', 38, 98, 44, 24],
    ['copy', true, 38, 28, 44, 24, 19, 14, 22, 12],
  ]);
});

test('the guard can extend past a small viewport but stops at the shared canvas edges', () => {
  assert.deepEqual(paint({ x0: 0, y0: 0, x1: 100, y1: 75 }, { width: 100, height: 75 }), [
    ['clear', [0, 0, 0, 0], 0, 73, 102, 77],
    ['draw', 0, 75, 100, 75],
    ['copy', true, 0, 0, 100, 75, 0, 0, 100, 75],
  ]);
  assert.deepEqual(paint({ x0: 90, y0: 70, x1: 100, y1: 75 }), [
    ['clear', [0, 0, 0, 0], 176, 0, 24, 14],
    ['draw', 178, 0, 22, 12],
    ['copy', true, 178, 138, 22, 12, 89, 69, 11, 6],
  ]);
});
