import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { drawMascotHero, mascotBodySrc } from '../src/render/mascotHero.js';
import { heroArtSrc } from '../src/render/sprites.js';

// Width and height of a WebP from its header (VP8L, VP8 or VP8X).
function size(path) {
  const b = readFileSync(new URL(`../${path}`, import.meta.url));
  const kind = b.toString('ascii', 12, 16);
  if (kind === 'VP8L') { const v = b.readUInt32LE(21); return [(v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1]; }
  if (kind === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
}

// A canvas that ignores everything except where the feet and hands are painted.
function feetCanvas() {
  const feet = [];
  const self = new Proxy({}, {
    get(_, key) {
      if (key === 'ellipse') return (x) => feet.push(x);
      if (key === 'feet') return feet;
      return () => self;
    },
    set() { return true; },
  });
  return self;
}

test('the Dancer has long hair: her pictures widen by the hair and load fresh', () => {
  // The hair hangs 18 px past each side of the 138 px egg, front and back.
  assert.deepEqual(size(mascotBodySrc('dancer')), [174, 236]);
  assert.deepEqual(size(mascotBodySrc('dancer', true)), [174, 236]);
  assert.deepEqual(size('assets/creatures/hero/dancer.webp'), [174, 256]);
  assert.match(heroArtSrc('dancer'), /\?v=long-hair$/);
});

test('the hair does not move the Dancer\'s feet or hands off her egg', () => {
  const body = (w) => ({ naturalWidth: w, naturalHeight: 236, src: 'x' });
  const opts = (jobClass) => ({ jobClass, calm: true, time: 0 });
  const dancer = feetCanvas(), plain = feetCanvas();
  drawMascotHero(dancer, body(174), opts('dancer'), 0, 1);
  drawMascotHero(plain, body(138), opts('archer'), 0, 1);
  assert.ok(dancer.feet.length >= 2, 'both feet are painted');
  assert.deepEqual(dancer.feet.map((x) => x.toFixed(3)), plain.feet.map((x) => x.toFixed(3)));
});
