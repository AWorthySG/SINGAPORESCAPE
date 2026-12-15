// "Equip best in slot" sits at the top of the Gear view (it sat below the worn
// slots, so a phone's short sheet meant scrolling down to it and back up), and
// says how many upgrades the bag holds.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { UI } from '../src/ui/ui.js';

const ui = readFileSync(new URL('../src/ui/ui.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../styles/main.css', import.meta.url), 'utf8');

test('the Equip best bar is built above the worn slots and counts the upgrades', () => {
  // Built before the worn tiles, which are now kept in place between redraws.
  const render = ui.slice(ui.indexOf('  renderEquipment() {'));
  const barAt = render.indexOf('this._equipBestBar(layout, !animate);');
  assert.ok(barAt > 0 && barAt < render.indexOf('for (const slot of EQUIP_LAYOUT)'));
  assert.match(ui, /layout\.parentNode\?\.insertBefore\(bar, layout\)/);
  assert.match(ui, /const n = upgradeSlots\(this\.game, this\._equipBestPurpose\)\.size;/);
  assert.doesNotMatch(ui, /this\.el\.equipBonuses\.prepend\(bis\)/, 'no second Equip best button further down');
});

test('it scrolls away with the Gear view instead of covering the worn gear', () => {
  // Pinned, the bar (with its purpose choices and note) covered most of the
  // panel and the worn gear scrolled out of sight beneath it.
  const panels = readFileSync(new URL('../styles/hud-panels.css', import.meta.url), 'utf8');
  assert.match(panels, /#game-root \.eq-bestbar \{ position: static;/);
  // Measured on screen: a bigger side panel is a bigger window, not a zoomed
  // one (panelsize.js), so the gap under the switch is already in the panel's px.
  assert.match(ui, /bar\.style\.top = `\$\{Math\.round\(under - pad\)\}px`/);
  assert.doesNotMatch(ui, /currentCSSZoom/);
});

test('Gear changes the Equip best purpose without equipping until the action is pressed', (t) => {
  const button = (purpose) => ({
    dataset: purpose ? { equipPurpose: purpose } : {}, attrs: {}, classList: { toggle() {} },
    setAttribute(name, value) { this.attrs[name] = value; },
    addEventListener(type, listener) { if (type === 'click') this.click = listener; },
  });
  const best = button(), buttons = ['general', 'packs', 'bosses'].map(button);
  const bar = { firstChild: best, querySelectorAll: () => buttons, querySelector: () => button() };
  const before = globalThis.document;
  globalThis.document = { createElement: () => bar };
  t.after(() => { if (before === undefined) delete globalThis.document; else globalThis.document = before; });

  const hud = Object.create(UI.prototype);
  const equipped = [], previews = [];
  hud.game = { equipBest: (purpose) => equipped.push(purpose) };
  hud._updateEquipBestBar = () => previews.push(hud._equipBestPurpose);
  // A new purpose redraws the bag too, so its ▲ / ▼ follow it (#971).
  const redrawn = [];
  hud.scheduleInventory = () => redrawn.push(hud._equipBestPurpose);
  const layout = { closest: () => null };   // (no side panel: no search toggle)
  hud._equipBestBar(layout);
  assert.match(bar.innerHTML, /Gear purpose/);
  assert.match(bar.innerHTML, /Bosses &amp; Champions/);
  assert.deepEqual(buttons.map((choice) => choice.attrs['aria-pressed']), ['true', 'false', 'false']);
  assert.match(best.title, /^General: Balances regular monster and boss damage/);
  best.click();

  buttons[1].click();
  assert.deepEqual(equipped, ['general']);
  assert.deepEqual(buttons.map((choice) => choice.attrs['aria-pressed']), ['false', 'true', 'false']);
  assert.match(best.title, /^Packs: Weights monster damage/);
  hud._equipBestBar(layout, true);   // (reopening the Gear view refreshes at once; a plain redraw waits a frame)
  best.click();
  buttons[2].click();
  best.click();

  assert.deepEqual(previews, ['general', 'packs', 'packs', 'bosses']);
  assert.deepEqual(equipped, ['general', 'packs', 'bosses']);
  assert.deepEqual(redrawn, ['packs', 'bosses']);
});

test('pack and level refreshes update the visible Gear bar once without rebuilding worn gear', () => {
  const hud = Object.create(UI.prototype);
  const raf = [], calls = [];
  let hidden = false;
  hud._eqBestBar = {};
  hud._panelHidden = () => hidden;
  hud.renderInventory = () => calls.push('bag');
  hud.renderEquipment = () => calls.push('worn gear');
  hud._refreshModalIfOpen = () => {};
  hud._updateEquipBestBar = () => { calls.push('gear counts'); hud._equipBestStale = false; };
  const before = globalThis.requestAnimationFrame;
  globalThis.requestAnimationFrame = (fn) => raf.push(fn);
  try {
    hud.scheduleInventory();
    hud.scheduleInventory();
    assert.equal(raf.length, 1);
    raf.shift()();
    // The bar's counts follow on a frame of their own, once.
    assert.deepEqual(calls, ['bag']);
    assert.equal(raf.length, 1);
    raf.shift()();
    assert.deepEqual(calls, ['bag', 'gear counts']);
    assert.equal(raf.length, 0);

    hidden = true;
    hud.scheduleInventory();
    raf.shift()();
    assert.equal(raf.length, 0);
    assert.deepEqual(calls, ['bag', 'gear counts', 'bag']);
    assert.equal(hud._equipBestStale, true);
    hidden = false;
    hud._catchUpPanels();
    assert.deepEqual(calls, ['bag', 'gear counts', 'bag', 'gear counts']);
    assert.equal(hud._equipBestStale, false);
  } finally {
    if (before) globalThis.requestAnimationFrame = before;
    else delete globalThis.requestAnimationFrame;
  }
});

test('the Gear bar reports the equip result while visible', () => {
  const hud = Object.create(UI.prototype), result = { innerHTML: '' };
  hud._eqBestBar = { querySelector: () => result };
  hud._panelHidden = () => false;
  try {
    assert.equal(hud.showEquipBestResult('Your ring is equipped.'), true);
    assert.equal(result.innerHTML, 'Your ring is equipped.');
    hud.modal = {};
    assert.equal(hud.showEquipBestResult('A different result'), false);
    hud.modal = null;
    hud._panelHidden = () => true;
    assert.equal(hud.showEquipBestResult('Another result'), false);
    assert.equal(result.innerHTML, 'Your ring is equipped.');
  } finally { clearTimeout(hud._equipBestResultTimer); }
});
