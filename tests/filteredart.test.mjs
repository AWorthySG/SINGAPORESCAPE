// Tints baked once (filteredart.js): a filter set on the screen's canvas for
// every draw was parsed and resolved through the page's styles each frame of a
// fight. Node has no DOM, so the canvases here are stand-ins that note what is
// drawn on them and with which filter.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filteredArt, filteredColour } from '../src/render/filteredart.js';

test('headless there is nothing to bake, and callers draw as before', () => {
  assert.equal(typeof document, 'undefined');
  const img = { src: 'assets/icons/item-headless.webp', naturalWidth: 160, naturalHeight: 160 };
  assert.equal(filteredArt(img, 'sepia(.4) saturate(1.3)'), null);
  assert.equal(filteredArt(img, null), null, 'no tint, nothing to do');
  assert.equal(filteredArt({ src: 'x', naturalWidth: 0 }, 'sepia(.4)'), null, 'not loaded yet');
  assert.equal(filteredColour('#49dfff', 'hue-rotate(38deg) saturate(.8)'), '#49dfff');
  assert.equal(filteredColour('#49dfff', null), '#49dfff');
});

test('a tinted picture is baked once, at its own size, on a canvas of its own', (t) => {
  const made = [];
  globalThis.document = {
    createElement: () => {
      const g = { filter: 'none', draws: [], drawImage(img, x, y) { this.draws.push([img, x, y, this.filter]); } };
      const cv = { width: 0, height: 0, g, getContext: () => g };
      made.push(cv);
      return cv;
    },
  };
  t.after(() => { delete globalThis.document; });
  const img = { src: 'assets/icons/item-borrowed.webp', naturalWidth: 160, naturalHeight: 120 };
  const tint = 'sepia(.4) saturate(1.3)';
  const baked = filteredArt(img, tint);
  assert.ok(baked);
  assert.deepEqual([baked.width, baked.height], [160, 120], 'the picture\'s own size, so it draws in its place');
  assert.deepEqual(baked.g.draws, [[img, 0, 0, tint]], 'drawn once through the tint');
  assert.equal(filteredArt(img, tint), baked, 'and kept');
  assert.equal(made.length, 1);
  const other = filteredArt(img, 'hue-rotate(20deg)');
  assert.ok(other && other !== baked, 'another tint is its own copy');
});

test('a flat colour is read back through the filter once', (t) => {
  let reads = 0;
  globalThis.document = {
    createElement: () => ({
      width: 0, height: 0,
      getContext: () => ({ filter: 'none', fillStyle: '', fillRect() {}, getImageData: () => { reads++; return { data: [10, 200, 30, 255] }; } }),
    }),
  };
  t.after(() => { delete globalThis.document; });
  assert.equal(filteredColour('#49dfff', 'hue-rotate(128deg) saturate(.78)'), 'rgb(10,200,30)');
  assert.equal(filteredColour('#49dfff', 'hue-rotate(128deg) saturate(.78)'), 'rgb(10,200,30)');
  assert.equal(reads, 1);
});
