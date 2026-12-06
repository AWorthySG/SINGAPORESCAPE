// The world canvas's pixel ratio (src/render/resolution.js, used by main.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canvasDpr, PIXEL_BUDGET, MAX_DPR, TRIMMED_TOUCH_DPR, MIN_DPR } from '../src/render/resolution.js';

const iphone13 = { deviceDpr: 3, w: 390, h: 664 };

test('a phone draws at 2x at most, however sharp its screen', () => {
  assert.equal(canvasDpr({ ...iphone13, touch: true }), MAX_DPR);
  assert.equal(canvasDpr({ ...iphone13, deviceDpr: 2, touch: true }), 2);
  assert.equal(canvasDpr({ ...iphone13, deviceDpr: 1, touch: true }), 1, 'never above the screen itself');
});

test('a touch screen comes down to 1.5x while the decoration is trimmed; a desktop keeps 2x', () => {
  assert.equal(canvasDpr({ ...iphone13, touch: true, trimmed: true }), TRIMMED_TOUCH_DPR);
  assert.equal(canvasDpr({ ...iphone13, touch: false, trimmed: true }), MAX_DPR);
  // About half the pixels per frame.
  const px = (d) => Math.floor(390 * d) * Math.floor(664 * d);
  assert.ok(px(TRIMMED_TOUCH_DPR) / px(MAX_DPR) < 0.6);
  // The governor's own steps still apply on top.
  assert.equal(canvasDpr({ ...iphone13, touch: true, trimmed: true, scale: 0.7 }), TRIMMED_TOUCH_DPR * 0.7);
});

test('Graphics: Low draws at 1x; a big screen stays within the pixel budget; never below the floor', () => {
  assert.equal(canvasDpr({ ...iphone13, touch: true, lowFx: true }), 1);
  const big = canvasDpr({ deviceDpr: 2, w: 2560, h: 1440 });
  assert.ok(big < 1 && Math.abs(2560 * 1440 * big * big - PIXEL_BUDGET) < 1);
  assert.equal(canvasDpr({ deviceDpr: 1, w: 4000, h: 4000, scale: 0.6 }), MIN_DPR);
  assert.equal(canvasDpr(), 1);
});

test('without the touch trim it is the same sum main.js always made', () => {
  const old = (dpr, w, h, low, scale) => Math.max(0.6, Math.min(low ? 1 : 2, dpr || 1, Math.sqrt(2.4e6 / Math.max(1, w * h))) * scale);
  for (const [dpr, w, h, low, scale] of [[3, 390, 664, false, 1], [2, 1920, 1080, false, 0.85], [1, 800, 600, true, 0.7], [2.625, 412, 915, false, 0.6], [undefined, 0, 0, false, 1]]) {
    assert.equal(canvasDpr({ deviceDpr: dpr, w, h, lowFx: low, scale }), old(dpr, w, h, low, scale));
  }
});
