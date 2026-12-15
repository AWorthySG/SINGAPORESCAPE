// The world canvas's pixel ratio (src/render/resolution.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canvasDpr, PIXEL_BUDGET, MIN_DPR } from '../src/render/resolution.js';

const iphone13 = { deviceDpr: 3, w: 390, h: 664 };
const desktop = { deviceDpr: 2, w: 1280, h: 720 };

test('both a sharp phone and a sharp desktop draw at 1.5x at most', () => {
  assert.equal(canvasDpr(iphone13), 1.5);
  assert.equal(canvasDpr(desktop), 1.5);
  assert.equal(canvasDpr({ ...desktop, scale: 2 }), 1.5);
  assert.equal(canvasDpr({ ...iphone13, deviceDpr: 1 }), 1, 'never above the screen itself');
});

test('the governor can still lower the resolution on any screen', () => {
  assert.equal(canvasDpr({ ...iphone13, scale: 0.7 }), 1.5 * 0.7);
  assert.equal(canvasDpr({ ...desktop, scale: 0.85 }), 1.5 * 0.85);
  assert.equal(canvasDpr({ ...desktop, lowFx: true, scale: 0.7 }), 0.7);
});

test('Graphics: Low draws at 1x; a big screen stays within the pixel budget; never below the floor', () => {
  assert.equal(canvasDpr({ ...iphone13, lowFx: true }), 1);
  const big = canvasDpr({ deviceDpr: 2, w: 2560, h: 1440 });
  assert.ok(big < 1 && Math.abs(2560 * 1440 * big * big - PIXEL_BUDGET) < 1);
  assert.equal(canvasDpr({ deviceDpr: 1, w: 1280, h: 720, scale: 0.5 }), MIN_DPR, 'the governor never steps below the floor');
  // A vast screen whose budget is already under the floor keeps that budget
  // (#1088): the governor cannot take it lower, nor does the floor raise it.
  const vast = canvasDpr({ deviceDpr: 1, w: 4000, h: 4000, scale: 0.6 });
  assert.ok(vast < MIN_DPR && Math.abs(4000 * 4000 * vast * vast - PIXEL_BUDGET) < 1);
  assert.equal(canvasDpr(), 1);
});
