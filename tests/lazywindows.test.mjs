// The bank and shops, "Improve worn gear" (with the run cards in Refine and
// Enchant), the combat stat guide and the piano fetch their code the first time
// they open (ui.js lazyModule, islandmusicui.js), so a slow phone parses and
// compiles less at start-up. Once fetched they open at once, as before.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { UI } from '../src/ui/ui.js';
import { moduleGraph } from '../tools/modulepreload.mjs';

const LAZY = ['tradeui', 'bankkeepui', 'bankkitsui', 'smartgearui', 'combatstatguide', 'islandpianoui', 'piano-score'];

test('the big windows stay out of the start-up import graph and its preloads', () => {
  const graph = moduleGraph();
  for (const name of LAZY) assert.ok(!graph.includes(`src/ui/${name}.js`), `${name}.js loads when first opened`);
  // Plain import('./x.js') strings, so the site build keeps each as its own chunk.
  const ui = readFileSync(new URL('../src/ui/ui.js', import.meta.url), 'utf8');
  for (const name of ['tradeui', 'smartgearui', 'combatstatguide']) {
    assert.ok(ui.includes(`lazyModule(() => import('./${name}.js'))`), `${name}.js is fetched on demand`);
  }
  const music = readFileSync(new URL('../src/ui/islandmusicui.js', import.meta.url), 'utf8');
  assert.ok(music.includes("import('./islandpianoui.js')"), 'the piano is fetched on demand');
});

test('a window fetches its code on the first opening, once, and then opens at once', async () => {
  let fetches = 0;
  const ui = {
    modal: null,
    _openLazy: UI.prototype._openLazy,
    openCombatStatGuide: UI.prototype.openCombatStatGuide,
    // Like openFeature: wait for the module, then hand it to the opener.
    async openFeature(load, open) { fetches++; return open(await load); },
    openModal(title) { this.modal = { title }; },
  };
  await ui.openCombatStatGuide();
  assert.equal(fetches, 1);
  assert.equal(ui.modal.title, 'How combat stats are calculated');
  assert.equal(ui.modal.kind, 'combat-guide');
  ui.modal = null;
  ui.openCombatStatGuide();   // not awaited: the code is here now
  assert.equal(ui.modal?.kind, 'combat-guide', 'the second opening is synchronous');
  assert.equal(fetches, 1, 'fetched only once');
});

test('openings while the code is on its way share one fetch', async () => {
  const loads = [];
  const ui = { _openLazy: UI.prototype._openLazy, openFeature(load) { loads.push(load); return load; } };
  const shop = UI.prototype.openShop.call(ui, 'general');
  UI.prototype.openBank.call(ui);
  assert.equal(loads.length, 2);
  assert.equal(loads[0], loads[1], 'the bank and shops share a module, fetched once');
  assert.equal(await shop, await import('../src/ui/tradeui.js'));
});
