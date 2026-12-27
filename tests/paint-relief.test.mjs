import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lightPaint, facadeArt } from '../src/render/paintRelief.js';
import { bakeBudget } from '../src/render/governor.js';

function paint(values, shape, flip = false) {
  const rgba = new Uint8ClampedArray(values.flatMap(alpha => [122, 136, 110, alpha]));
  let result;
  const g = {
    getImageData: () => ({ data: rgba }),
    putImageData: picture => { result = picture.data; },
  };
  lightPaint(g, values.length, 1, shape, flip);
  return values.map((_, i) => Array.from(result.subarray(i * 4, i * 4 + 4)));
}

test('paint preserves cutouts and antialiasing, with light fixed in the world when a plant flips', () => {
  const alpha = [0, 112, 255, 255, 255, 0, 255, 255, 0];
  for (const shape of ['canopy', 'resource', 'facade']) {
    const pixels = paint(alpha, shape);
    assert.deepEqual(pixels.map(p => p[3]), alpha);
    assert.deepEqual(pixels[5], [122, 136, 110, 0]);
    assert.ok(pixels[2][0] > pixels[4][0], 'lit face stands out against the recess');
    assert.deepEqual(paint([...alpha].reverse(), shape, true).reverse(), pixels);
  }
});

test('a busy frame defers building art and a cached facade needs no further pixel reads', () => {
  const original = globalThis.document;
  const picture = { width: 50, height: 28 };
  let reads = 0;
  globalThis.document = { createElement: () => ({
    getContext: () => ({
      drawImage() {}, putImageData() {},
      getImageData(x, y, w, h) {
        reads++;
        return { data: new Uint8ClampedArray(w * h * 4) };
      },
    }),
  }) };
  try {
    bakeBudget.frame(0);
    assert.equal(facadeArt(picture), picture);
    bakeBudget.frame();
    const cached = facadeArt(picture);
    assert.notEqual(cached, picture);
    assert.deepEqual([cached.width, cached.height], [50, 28]);
    assert.equal(facadeArt(picture), cached);
    assert.equal(reads, 1);
    assert.equal(lightPaint({ getImageData() { throw Error('private'); }, putImageData() {} }, 1, 1, 'facade'), false);
  } finally {
    bakeBudget.frame();
    if (original === undefined) delete globalThis.document;
    else globalThis.document = original;
  }
});
