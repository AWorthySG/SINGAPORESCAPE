// The phone dock's shortcut row (src/ui/phoneDock.js): switching tabs puts
// the row back at its start only when it was scrolled sideways, and in the
// next frame. Setting scrollLeft straight after the tab's own changes made
// the browser restyle and lay out the page mid-tap, on every tab tap.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { installPhoneDock } from '../src/ui/phoneDock.js';

function fakeElement(tag) {
  return {
    tagName: tag.toUpperCase(), dataset: {}, style: {}, children: [], listeners: {}, isConnected: false,
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    append(...k) { this.children.push(...k); }, prepend(...k) { this.children.unshift(...k); },
    replaceChildren(...k) { this.children = k; }, after() {},
    attributes: {}, setAttribute(k, v) { this.attributes[k] = v; }, getAttribute(k) { return this.attributes[k] ?? null; },
    addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); },
    querySelector: () => null,
    get firstElementChild() { return this.children[0] || null; },
  };
}

test('the dock\'s shortcut row goes back to its start on a tab switch only when scrolled, a frame later', (t) => {
  const saved = { document: globalThis.document, raf: globalThis.requestAnimationFrame };
  const frames = [];
  globalThis.requestAnimationFrame = (fn) => frames.push(fn);
  const tabs = fakeElement('div'), subtabs = fakeElement('div'), journal = fakeElement('button');
  tabs.querySelector = (s) => (s.includes('quests') ? journal : null);
  let tools = null;
  subtabs.after = (el) => { tools = el; };
  globalThis.document = {
    createElement: fakeElement,
    getElementById: (id) => ({ 'panel-tabs': tabs, 'panel-subtabs': subtabs }[id] || null),
  };
  t.after(() => {
    if (saved.document) globalThis.document = saved.document; else delete globalThis.document;
    if (saved.raf) globalThis.requestAnimationFrame = saved.raf; else delete globalThis.requestAnimationFrame;
  });
  const ui = { _touchLayout: { matches: true }, game: { deviceProfile: { detected: 'phone' } }, el: { sidepanel: fakeElement('aside') } };
  const dock = installPhoneDock(ui);
  assert.ok(dock && tools, 'installed, with its shortcut row after the sub-tabs');
  let left = 0, writes = 0;
  Object.defineProperty(tools, 'scrollLeft', { get: () => left, set: (v) => { writes++; left = v; } });
  const scrolled = (x) => { left = x; for (const fn of tools.listeners.scroll) fn(); };

  dock.show('equipment');
  dock.show('skills');
  assert.equal(tools.dataset.tab, 'skills');
  assert.ok(tools.children.length > 1, 'the skills row is drawn');
  assert.equal(writes + frames.length, 0, 'never scrolled: nothing to put back');
  scrolled(80);
  dock.show('combat');
  assert.equal(writes, 0, 'not in the middle of the tap');
  assert.equal(frames.length, 1);
  frames.shift()();
  assert.equal(left, 0, 'back at the start, a frame later');
  scrolled(0);
  dock.show('quests');
  assert.equal(writes + frames.length, 1, 'once only');
  const [toggle, inbox, log] = tools.children;
  assert.equal(toggle.className, 'pd-quest-tools');
  assert.equal(toggle.getAttribute('aria-expanded'), 'false');
  toggle.onclick();
  assert.equal(toggle.getAttribute('aria-expanded'), 'true');
  dock.show('skills');
  dock.show('quests');
  assert.deepEqual(tools.children, [toggle, inbox, log], 'subviews keep the actual controls');
  toggle.onclick();
  assert.equal(toggle.getAttribute('aria-expanded'), 'false');
});
