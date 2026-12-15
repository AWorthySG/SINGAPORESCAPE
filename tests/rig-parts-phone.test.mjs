// A phone, or a device short of memory, decodes monsters' moving parts at
// half size (rigink.js shrinkRigPart) and lets the full pictures go; tablets
// and computers keep them whole. The source budget (artCache.js) weighs the
// smaller copies, and a retired rig closes them at once.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { handsetDevice } from '../src/render/deviceProfile.js';
import { HANDSET, LOW_MEMORY, SourceArtCache } from '../src/render/artCache.js';
import { SMALL_RIG_PARTS, SMALL_RIG_PX, releaseRigArt, shrinkRigPart, smallRigScale } from '../src/render/rigink.js';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const ANDROID = 'Mozilla/5.0 (Linux; Android 12; SM-A135F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36';
const IPAD = 'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const WINDOWS = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Safari/537.36';
const win = (userAgent, screen, touch = 0) => ({
  navigator: { userAgent, maxTouchPoints: touch, platform: '' },
  screen,
  matchMedia: () => ({ matches: false }),
});

test('only a phone itself is a handset: not a tablet, a computer or a worker', () => {
  assert.equal(handsetDevice(win(IPHONE, { width: 430, height: 932 }, 5)), true);
  assert.equal(handsetDevice(win(ANDROID, { width: 915, height: 412 })), true, 'held sideways');
  assert.equal(handsetDevice(win(IPAD, { width: 820, height: 1180 }, 5)), false, 'a tablet draws the parts bigger');
  assert.equal(handsetDevice(win(WINDOWS, { width: 1920, height: 1080 })), false);
  assert.equal(handsetDevice({ navigator: { userAgent: IPHONE } }), false, 'no screen (a worker)');
  assert.equal(handsetDevice(undefined), false);
  assert.equal(HANDSET, false, 'Node is no phone');
  assert.equal(SMALL_RIG_PARTS, LOW_MEMORY || HANDSET);
  assert.equal(SMALL_RIG_PARTS, false, 'so headless runs keep the full pictures');
});

test('a part comes down so the side that sets its drawn size is 256px, and is never enlarged', () => {
  assert.equal(SMALL_RIG_PX, 256);
  assert.equal(smallRigScale(512, 512), 0.5);
  assert.equal(smallRigScale(512, 341), 256 / 341, 'drawn 34 units tall, as the square ones are');
  assert.equal(smallRigScale(1024, 300), 256 / 544, 'a wide canvas is fitted 64 units across');
  assert.equal(smallRigScale(330, 325), 256 / 325);
  assert.equal(smallRigScale(320, 249), 1, 'small enough already');
  assert.equal(smallRigScale(256, 256), 1);
});

test('each part is swapped for a smaller bitmap once loaded, or kept whole when the browser cannot make one', async () => {
  const shrink = (img) => new Promise((resolve) => shrinkRigPart(img, resolve));
  const part = (w, h, loaded = true) => ({
    naturalWidth: loaded ? w : 0, naturalHeight: loaded ? h : 0, complete: loaded,
    addEventListener(type, fn) { this.listener = [type, fn]; },
  });
  assert.equal(await shrink(part(512, 512)), null, 'no createImageBitmap (headless): the full picture');
  const asked = [];
  globalThis.createImageBitmap = async (img, o) => { asked.push(o); return { width: o.resizeWidth, height: o.resizeHeight, close() {} }; };
  try {
    const copy = await shrink(part(512, 512));
    assert.deepEqual([copy.width, copy.height], [256, 256]);
    assert.deepEqual(asked[0], { resizeWidth: 256, resizeHeight: 256, resizeQuality: 'high' });
    const wide = await shrink(part(512, 341));
    assert.deepEqual([wide.width, wide.height], [384, 256], 'both sides by the same factor');
    assert.equal(await shrink(part(320, 249)), null, 'small enough already: no copy made');
    assert.equal(asked.length, 2);
    // Still loading: the copy is made once the picture is in.
    const loading = part(512, 512, false);
    const later = shrink(loading);
    assert.equal(loading.listener[0], 'load');
    Object.assign(loading, { naturalWidth: 512, naturalHeight: 512, complete: true });
    loading.listener[1]();
    assert.equal((await later).width, 256);
    // A browser that ignores the resize options hands back the full size: let that go, keep the picture.
    let closed = 0;
    globalThis.createImageBitmap = async () => ({ width: 512, height: 512, close() { closed++; } });
    assert.equal(await shrink(part(512, 512)), null);
    assert.equal(closed, 1);
    globalThis.createImageBitmap = async () => { throw new Error('could not decode'); };
    assert.equal(await shrink(part(512, 512)), null, 'a failed copy keeps the picture');
  } finally {
    delete globalThis.createImageBitmap;
  }
});

test('where the browser can fetch the file, a part is decoded from it off the main thread, shrunk or whole', async () => {
  const shrink = (img, small) => new Promise((resolve) => shrinkRigPart(img, resolve, small));
  const url = 'https://game.test/assets/creatures/species/rig/civet_body.webp';
  const part = (w, h) => ({ src: url, naturalWidth: w, naturalHeight: h, complete: true, addEventListener() {} });
  const saved = { fetch: globalThis.fetch, document: globalThis.document };
  const fetched = [], decoded = [];
  let full = [512, 512];
  globalThis.document = { baseURI: 'https://game.test/' };
  globalThis.fetch = async (href, init) => { fetched.push([href, init.priority]); return { ok: true, blob: async () => ({ file: href }) }; };
  globalThis.createImageBitmap = async (source, o) => { decoded.push([source, o]); return { width: o.resizeWidth ?? full[0], height: o.resizeHeight ?? full[1], close() {} }; };
  try {
    const small = await shrink(part(512, 512), true);
    assert.deepEqual([small.width, small.height], [256, 256]);
    assert.deepEqual(fetched[0], [url, 'auto']);
    assert.deepEqual(decoded[0], [{ file: url }, { resizeWidth: 256, resizeHeight: 256, resizeQuality: 'high', premultiplyAlpha: 'premultiply' }],
      'the file is decoded (and shrunk) off the main thread, not the picture on it');
    const whole = await shrink(part(512, 512), false);
    assert.deepEqual([whole.width, whole.height], [512, 512], "a boss's own set, a tablet or a computer: whole, but still decoded off the main thread");
    assert.deepEqual(decoded[1], [{ file: url }, { premultiplyAlpha: 'premultiply' }]);
    full = [320, 249];
    const already = await shrink(part(320, 249), true);
    assert.deepEqual([already.width, already.height], [320, 249], 'small enough already: decoded whole off the main thread');
    globalThis.fetch = async () => ({ ok: false, status: 404 });
    assert.equal(await shrink(part(512, 512), true), null, 'a failed request keeps the picture');
    delete globalThis.document;
    const before = decoded.length;
    full = [512, 512];
    const picture = part(512, 512);
    assert.equal((await shrink(picture, true)).width, 256, 'no document (no page to fetch from): the picture itself is shrunk, as before');
    assert.equal(decoded[before][0], picture);
    assert.equal(await shrink(part(512, 512), false), null, 'and nothing is gained from a whole copy of it');
  } finally {
    delete globalThis.createImageBitmap;
    globalThis.fetch = saved.fetch;
    if (saved.document === undefined) delete globalThis.document;
    else globalThis.document = saved.document;
  }
});

test('the source budget weighs the smaller copy, and a retired rig closes its copies', () => {
  const rigs = new SourceArtCache({ layered: true });
  const entry = { imgs: {} }, full = { naturalWidth: 512, naturalHeight: 512, complete: true };
  rigs.set('civet', entry, 0);
  rigs.include('civet', full);
  assert.equal(rigs.weight, 512 * 512 * 4);
  assert.equal(rigs.replace('civet', entry, full, { width: 256, height: 256 }), true);
  assert.equal(rigs.weight, 256 * 256 * 4, 'a quarter of the memory');
  rigs.delete('civet');
  rigs.set('civet', { imgs: {} }, 0);
  assert.equal(rigs.replace('civet', entry, full, { width: 256, height: 256 }), false, 'a late copy for a retired set');
  assert.equal(rigs.weight, 0, 'is not counted against the new one');
  rigs.clear();
  let closed = 0;
  releaseRigArt({ body: { width: 256, height: 256, close() { closed++; } }, head: { naturalWidth: 512, naturalHeight: 512, complete: true } });
  assert.equal(closed, 1, 'the bitmap is closed; a picture has nothing to close');
});
