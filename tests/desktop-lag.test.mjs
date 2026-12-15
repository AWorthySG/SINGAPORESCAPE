// Desktops and laptops: Automatic eases a High density canvas on its first
// step (resolution.js), a computer with plenty of memory keeps more decoded
// art (artCache.js), and the low graphics tier drops the window's backdrop
// blur (main.css).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { canvasDpr, easedDensity } from '../src/render/resolution.js';

const sharp = { deviceDpr: 2, w: 1920, h: 1080, desktopQuality: 'crisp' };

test('an eased High density canvas keeps the usual desktop budget, never below 1x', () => {
  assert.equal(canvasDpr(sharp), 2, 'full detail: High density as before');
  const eased = canvasDpr({ ...sharp, eased: true });
  assert.ok(Math.abs(1920 * 1080 * eased * eased - 3.7e6) < 1, 'the usual 3.7 million pixels');
  assert.equal(canvasDpr({ ...sharp, w: 2560, h: 1600, eased: true }), 1, 'a big sharp screen: 1x, not below');
  assert.equal(canvasDpr({ ...sharp, deviceDpr: 1, eased: true }), 1, 'a 1x screen is unchanged');
  assert.equal(canvasDpr({ ...sharp, lowFx: true, eased: true }), 1, 'the flat step still draws at 1x');
  const huge = { deviceDpr: 1, w: 5120, h: 2160, desktopQuality: 'crisp' };
  assert.equal(canvasDpr({ ...huge, eased: true }), canvasDpr(huge), 'never more pixels than High density itself');
  assert.equal(canvasDpr({ ...sharp, desktopQuality: 'auto', eased: true }), canvasDpr({ ...sharp, desktopQuality: 'auto' }),
    'only High density eases');
  assert.equal(canvasDpr({ ...sharp, eased: true, scale: 0.9 }), eased * 0.9, 'Automatic resolution steps still apply');
});

test('only Automatic, stepped down, eases a High density it was not told to keep', () => {
  const game = (profile, step, quality = 'crisp') => ({ graphicsProfile: profile, autoRenderStep: step, desktopDisplay: { quality } });
  assert.equal(easedDensity(game('automatic', 0)), false, 'full detail');
  assert.equal(easedDensity(game('automatic', 1)), true, 'lighter scenery');
  assert.equal(easedDensity(game('automatic', 3)), true);
  assert.equal(easedDensity(game('automatic', 1), true), false, 'High density picked in Settings stays');
  assert.equal(easedDensity(game('high', 1)), false, 'High, Ultra and the rest never step');
  assert.equal(easedDensity(game('automatic', 1, 'auto')), false);
  assert.equal(easedDensity({ graphicsProfile: 'automatic', autoRenderStep: 2, desktopDisplay: null }), false, 'a phone');
  assert.equal(easedDensity(null), false);
});

test('a computer with plenty of memory keeps twice the decoded art, and stepping down keeps the usual amount', async () => {
  const MIB = 1024 * 1024;
  Object.defineProperty(globalThis.navigator, 'deviceMemory', { value: 8, configurable: true });
  try {
    const roomy = await import('../src/render/artCache.js?roomy');
    roomy.trimArtCaches(1000, false);
    assert.equal(roomy.artCacheStats().budgetBytes, 192 * MIB);
    roomy.trimArtCaches(2000, true);
    assert.equal(roomy.artCacheStats().budgetBytes, 96 * MIB, 'lower graphics: the old full budget, not half of it');
    roomy.trimArtCaches(3000, false, true);
    assert.equal(roomy.artCacheStats().budgetBytes, 36 * MIB, 'a heap under pressure still lets go');
  } finally {
    delete globalThis.navigator.deviceMemory;
  }
});

test('the low graphics tier drops the blur behind a window on a desktop', () => {
  const css = readFileSync(new URL('../styles/main.css', import.meta.url), 'utf8');
  const block = css.slice(css.indexOf('#modal-overlay { -webkit-backdrop-filter: blur(1.5px)'));
  assert.match(block.slice(0, block.indexOf('\n}')), /#game-root\.low-fx #modal-overlay \{ -webkit-backdrop-filter: none; backdrop-filter: none; \}/);
});
