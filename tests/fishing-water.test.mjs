import { test } from 'node:test';
import assert from 'node:assert/strict';
import { softenFishingWater, fishingWaterArt } from '../src/render/fishingwater.js';

test('fishing water crest treatment softens bright blue foam and preserves scale colour and alpha', () => {
  const dryHighlight = [236, 249, 254, 255];
  const wetFoam = [238, 250, 255, 220];
  const warmFish = [237, 177, 146, 255];
  const deepWater = [24, 92, 136, 255];
  const clear = [240, 250, 252, 0];
  const paint = new Uint8ClampedArray([...dryHighlight, ...clear, ...wetFoam, ...warmFish, ...deepWater, ...clear]);
  softenFishingWater(paint, 2, 3);
  assert.deepEqual([...paint.slice(0, 4)], dryHighlight);
  assert.ok(paint[8] < 195 && paint[9] < 222 && paint[10] < 228);
  assert.equal(paint[11], wetFoam[3]);
  assert.deepEqual([...paint.slice(12, 16)], warmFish);
  assert.deepEqual([...paint.slice(16, 20)], deepWater);
  assert.deepEqual([...paint.slice(20)], clear);
  const img = {};
  assert.equal(fishingWaterArt(img), img);
});
