// Phones short of memory keep less baked art (artCache.js memoryLimit), and
// let the boss effect sheets go once no boss has been about for a while.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { lowMemoryDevice } from '../src/render/deviceProfile.js';
import { LOW_MEMORY, memoryLimit, onArtTrim, trimArtCaches } from '../src/render/artCache.js';

// A stand-in Image that records what was asked for (set before fxart.js loads).
const asked = [];
globalThis.Image = class { set src(v) { asked.push(v); } };
const fx = await import('../src/render/fxart.js');

const ANDROID = 'Mozilla/5.0 (Linux; Android 12; SM-A135F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36';
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const WINDOWS = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Safari/537.36';
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';
const win = (userAgent, deviceMemory, { touch = 0, screen = { width: 390, height: 844 }, coarse = false } = {}) => ({
  navigator: { userAgent, deviceMemory, maxTouchPoints: touch, platform: '' },
  screen,
  matchMedia: (q) => ({ matches: q === '(pointer: coarse)' ? coarse : false }),
});

test('a device is short of memory at 4 GB or less, or as a phone that does not say', () => {
  assert.equal(lowMemoryDevice(win(ANDROID, 4)), true, 'a 4 GB Android phone');
  assert.equal(lowMemoryDevice(win(ANDROID, 2)), true);
  assert.equal(lowMemoryDevice(win(ANDROID, 8)), false, 'an 8 GB phone keeps the full caches');
  assert.equal(lowMemoryDevice(win(WINDOWS, 4)), true, 'a 4 GB laptop too');
  assert.equal(lowMemoryDevice(win(WINDOWS, 8)), false);
  // Safari and Firefox don't tell: a phone or tablet is taken to be short.
  assert.equal(lowMemoryDevice(win(IPHONE, undefined, { touch: 5 })), true, 'an iPhone');
  assert.equal(lowMemoryDevice(win(MAC, undefined, { screen: { width: 1512, height: 982 } })), false, 'a Mac');
  assert.equal(lowMemoryDevice(win(WINDOWS, undefined)), false, 'Firefox on Windows');
  // A worker sees only its navigator.
  assert.equal(lowMemoryDevice({ navigator: { deviceMemory: 2 } }), true);
  assert.equal(lowMemoryDevice({ navigator: {} }), false);
  assert.equal(lowMemoryDevice({}), false);
  assert.equal(lowMemoryDevice(undefined), false);
});

test('the cache limits halve on a device short of memory, and only there', async () => {
  assert.equal(LOW_MEMORY, false, 'Node says nothing of its memory');
  assert.equal(memoryLimit(700), 700);
  Object.defineProperty(globalThis.navigator, 'deviceMemory', { value: 4, configurable: true });
  try {
    const low = await import('../src/render/artCache.js?low-memory');
    assert.equal(low.LOW_MEMORY, true);
    assert.equal(low.memoryLimit(700), 350, 'the monster stickers');
    assert.equal(low.memoryLimit(24), 12, 'the terrain chunks');
    assert.equal(low.memoryLimit(6 * 1024 * 1024), 3 * 1024 * 1024, 'the tinted pictures');
    assert.equal(low.memoryLimit(1), 1, 'never none');
  } finally {
    delete globalThis.navigator.deviceMemory;
  }
});

test('trimming the art caches runs the idle checks on the same clock', () => {
  const seen = [];
  onArtTrim((now) => seen.push(now));
  trimArtCaches(10_000);
  trimArtCaches(10_100);   // (within the 750 ms between passes)
  trimArtCaches(11_000);
  assert.deepEqual(seen, [10_000, 11_000]);
});

test('boss sheets unused for two minutes of play are let go, and fetched again for the next boss', () => {
  const sheets = fx.bossFxArt().filter((k) => !k.startsWith('censer'));
  const file = (k) => `assets/fx/${k}.webp`;
  assert.equal(fx.retireBossFx(0), false, 'nothing to let go before a boss came near');
  assert.equal(fx.preloadBossFx(), true);
  const n = asked.length;
  assert.equal(fx.retireBossFx(1000), false, 'the clock starts when they are fetched');
  fx.fxImage('fx-hazard-circle');   // a warning drawn
  const t = 1000 + fx.BOSS_FX_IDLE_MS + 1;
  assert.equal(fx.retireBossFx(t), false, 'drawn within the time');
  assert.equal(fx.retireBossFx(t + fx.BOSS_FX_IDLE_MS - 1), false, 'not yet two minutes since');
  assert.equal(fx.retireBossFx(t + fx.BOSS_FX_IDLE_MS), true);
  assert.equal(fx.bossFxAsked(), false, 'so the next boss nearby asks for them again');
  fx.fxImage('censer-link');
  assert.equal(asked.length, n, 'the censer chain stays');
  assert.equal(fx.preloadBossFx(), true);
  assert.deepEqual(asked.slice(n).sort(), sheets.map(file).sort(), 'only the boss sheets are fetched again');
});
