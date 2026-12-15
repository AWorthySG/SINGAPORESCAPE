// A long game's pack holds hundreds of pieces (it is endless), and every
// pickup redrew it: cells you have scrolled past now skip the browser's layout
// work, and whether each piece beats your gear is worked out once until your
// gear, levels or style change (ui.js renderInventory).
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../styles/main.css', import.meta.url), 'utf8');
const ui = readFileSync(new URL('../src/ui/ui.js', import.meta.url), 'utf8');

test('off-screen pack cells skip layout, and the grid contains its changes', () => {
  assert.match(css, /\.inv-slot \{ content-visibility: auto; contain-intrinsic-size: auto 52px; \}/);
  assert.match(css, /#inventory-grid \{ contain: layout style; \}/);
});

test('the green arrow is worked out per copy until gear, levels, style or purpose change', () => {
  // The cache now lives in gearmark.js (gearMarker), shared with the bank and shops; tests/gearmark.test.mjs checks it.
  // Each redraw starts a fresh marker, made on first use by a mounted gear cell.
  assert.match(ui, /this\._invMarkOf = null;/);
  assert.match(ui, /\(this\._invMarkOf \|\|= gearMarker\(this\.game\)\)\(s\.id, s\.q\)/);
});
