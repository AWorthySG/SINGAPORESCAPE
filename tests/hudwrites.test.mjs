// HUD writes that don't make the browser restyle the page (responsiveness
// pass 2). The stylesheets' :has() rules make any change to the HUD's
// structure (a text node swapped by textContent, innerHTML, a forced layout
// read) restyle dozens of HUD elements, about 5 ms a time on a mid-range
// phone. Counters, cooldowns and labels edit their text in place instead,
// hops restart without reading the layout back, and the hover line (hidden
// on touch screens) is not rewritten on every step while it can't be seen.
import './seed.mjs';
import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';

import { setText, countUp } from '../src/ui/uifx.js';
import { bump, sheetCloseGhost } from '../src/ui/motion.js';
import { UI } from '../src/ui/ui.js';

// Stand-in nodes: a text node with `data`, and an element whose textContent
// setter swaps in a new text node (as the DOM's does).
function text(data) { return { nodeType: 3, data, get textContent() { return this.data; } }; }
function elem(initial = '') {
  const e = { kids: initial ? [text(initial)] : [], swaps: 0 };
  Object.defineProperties(e, {
    firstChild: { get: () => e.kids[0] || null },
    lastChild: { get: () => e.kids.at(-1) || null },
    textContent: { get: () => e.kids.map((k) => k.data).join(''), set: (v) => { e.swaps++; e.kids = String(v) ? [text(String(v))] : []; } },
  });
  return e;
}

afterEach(() => { delete globalThis.document; delete globalThis.matchMedia; delete globalThis.requestAnimationFrame; delete globalThis.getComputedStyle; });

test('setText edits the one text node in place, and only when the text changes', () => {
  const el = elem('12');
  const node = el.firstChild;
  setText(el, '13');
  assert.equal(el.firstChild, node, 'the same node, its text edited');
  assert.equal(node.data, '13');
  setText(el, 13);
  assert.equal(el.swaps, 0, 'numbers too, and nothing written for the same text');
  // Empty text and empty elements go through textContent, so :empty rules see what they did.
  setText(el, '');
  assert.equal(el.swaps, 1);
  assert.equal(el.firstChild, null);
  setText(el, 'Lv 5');
  assert.equal(el.swaps, 2);
  assert.equal(el.textContent, 'Lv 5');
  // More than one child (an icon and a number): replaced as before.
  const mixed = elem('x');
  mixed.kids.push({ nodeType: 1, data: '' });
  setText(mixed, '9');
  assert.equal(mixed.swaps, 1);
  setText(null, 'x');   // no element: no throw
});

test('combat folds the log with an unread count, and a pin survives another fight', () => {
  const classes = new Set();
  const events = {};
  const pinEvents = {};
  const pin = { addEventListener: (name, run) => { pinEvents[name] = run; }, setAttribute() {} };
  const collapse = { addEventListener: (name, run) => { events[name] = run; }, setAttribute() {} };
  const panel = {
    classList: { contains: (k) => classes.has(k), toggle: (k, on) => on ? classes.add(k) : classes.delete(k), remove: (k) => classes.delete(k) },
    contains: () => false, querySelector: () => pin,
  };
  const title = elem('Log');
  const ui = Object.assign(Object.create(UI.prototype), {
    el: { chatLog: { parentElement: panel }, chatTitle: title, chatPin: pin },
    _collapse: { chat: false }, _saveCollapse() {},
    _drawChat() { this._chatDrawn = this._chatSeq; this._renderChatTitle(); },
  });
  ui._wireCollapse('chat', panel, collapse, 'log');
  ui.setCombatHud(true);
  assert.ok(classes.has('collapsed'));
  ui._chatSeq = 3;
  ui._renderChatTitle();
  assert.equal(title.textContent, 'Log · 3 new');
  events.click({ stopPropagation() {} });
  assert.equal(title.textContent, 'Log');
  pinEvents.click();
  assert.equal(ui._collapse.chatPinned, true);
  ui.setCombatHud(false);
  ui.setCombatHud(true);
  assert.ok(!classes.has('collapsed'));
  events.click({ stopPropagation() {} });
  assert.equal(ui._collapse.chatPinned, false);
  assert.ok(classes.has('collapsed'));
  ui.setCombatHud(false);
  assert.ok(!classes.has('collapsed'), 'combat folding preserves the exploration preference');
});

test('a counting number edits its text in place frame by frame', () => {
  globalThis.document = { body: { classList: { contains: () => false } } };
  globalThis.matchMedia = () => ({ matches: false });
  const queue = [];
  globalThis.requestAnimationFrame = (cb) => queue.push(cb);
  const el = Object.assign(elem('0'), { isConnected: true, classList: { add() {}, remove() {} } });
  const node = el.firstChild;
  countUp(el, 'hud-test', 500, (n) => `+${n} XP`, 100);
  const t0 = performance.now();
  for (let i = 0; queue.length && i < 100; i++) queue.shift()(t0 + i * 50);
  assert.equal(el.textContent, '+500 XP');
  assert.equal(el.firstChild, node, 'never a new node');
  assert.equal(el.swaps, 0);
});

test('a hop restarts without reading the layout back', () => {
  globalThis.document = { body: { classList: { contains: () => false } } };
  globalThis.matchMedia = () => ({ matches: false });
  let reads = 0;
  const cls = new Set();
  const anims = [];
  const el = {
    classList: { contains: (c) => cls.has(c), add: (c) => cls.add(c), remove: (c) => cls.delete(c) },
    get offsetWidth() { reads++; return 10; },
    getAnimations: () => anims,
    addEventListener() {},
  };
  bump(el, 'ui-bump', {});
  assert.ok(cls.has('ui-bump'));
  assert.equal(reads, 0, 'a fresh hop just takes the class');
  // Still hopping: started again from the top, in place.
  const a = { animationName: 'uiBump', currentTime: 120 };
  anims.push(a);
  bump(el, 'ui-bump', {});
  assert.equal(a.currentTime, 0);
  assert.equal(reads, 0);
  // Ended but not yet tidied (no animation left): the old restart.
  anims.length = 0;
  bump(el, 'ui-bump', {});
  assert.equal(reads, 1);
  assert.ok(cls.has('ui-bump'));
});

test('the hover line is kept, not rewritten, while the stylesheets hide it', () => {
  const frames = [];
  globalThis.requestAnimationFrame = (cb) => frames.push(cb);
  let display = 'none';
  globalThis.getComputedStyle = () => ({ display });
  const realTimeout = globalThis.setTimeout;
  let writes = 0;
  const hover = { _html: '', get innerHTML() { return this._html; }, set innerHTML(v) { writes++; this._html = v; }, get firstChild() { return this._html ? {} : null; } };
  const ui = Object.assign(Object.create(UI.prototype), { el: { hover } });
  const flush = async () => { while (frames.length) frames.shift()(); await new Promise((r) => realTimeout(r, 5)); };
  return (async () => {
    UI.prototype.setHoverText.call(ui, 'Talk to', 'Aziz');
    assert.equal(writes, 1, 'drawn at first');
    await flush();   // after the frame: the check finds it hidden
    assert.equal(ui._hoverHidden, true);
    UI.prototype.setHoverText.call(ui, 'Chop', 'Oak');
    UI.prototype.setHoverText.call(ui, 'Mine', 'Copper rocks');
    assert.equal(writes, 1, 'hidden: nothing written while walking past things');
    clearTimeout(ui._hoverTimer);
    // The recheck (or a resize) puts the latest line in, and looks again.
    display = 'block';
    UI.prototype._hoverRecheck.call(ui);
    assert.equal(writes, 2);
    assert.match(hover.innerHTML, /Mine <span class="target">Copper rocks<\/span>/);
    await flush();
    assert.equal(ui._hoverHidden, false, 'shown: drawn straight away from now on');
    UI.prototype.setHoverText.call(ui, 'Walk here');
    assert.equal(writes, 3);
  })();
});

test('the sheet\'s closing copy is scrolled just before the next frame', () => {
  globalThis.matchMedia = (q) => ({ matches: /portrait/.test(q) && !/landscape/.test(q) });
  globalThis.document = { body: { classList: { contains: () => false } } };
  const frames = [];
  globalThis.requestAnimationFrame = (cb) => frames.push(cb);
  let bodyReads = 0;
  const node = (id, extra = {}) => {
    const n = {
      id, children: [], classList: { add() {}, remove() {}, contains: () => false }, style: {},
      isConnected: true, setAttribute() {}, addEventListener() {}, after() {}, remove() {}, appendChild(c) { this.children.push(c); },
      insertBefore(c) { this.children.push(c); }, querySelectorAll: () => [], ...extra,
    };
    n.cloneNode = () => node(id);
    return n;
  };
  const body = node('panel-body');
  Object.defineProperty(body, 'scrollTop', { get() { bodyReads++; return 90; } });
  const panel = node('sidepanel', { children: [body], querySelector: () => body });
  const ghost = sheetCloseGhost(panel, {}, 240);
  assert.ok(ghost);
  assert.equal(bodyReads, 0, 'the known scroll is used, not read back');
  const copy = ghost.children.find((c) => c.id === 'panel-body');
  assert.equal(copy.scrollTop, undefined, 'not set mid-script');
  frames.forEach((f) => f());
  assert.equal(copy.scrollTop, 240);
});
