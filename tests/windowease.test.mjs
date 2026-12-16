// Windows that remember where you were, and close easily (src/ui/windowease.js):
// the bank and Codex reopen on their tab and filters (across a reload too),
// each window keeps its scroll, Esc closes only the top-most thing, a tap
// outside closes a window (and walks: on the joystick) but never a dialogue or a confirmation,
// the Settings toggle, and older saves without the new fields.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { clearSave, saveGame } from '../src/game/save.js';
import { SAVE_KEY } from '../src/config.js';
import { UI } from '../src/ui/ui.js';
import { openCodex } from '../src/ui/codexui.js';
import { openSkillGuide } from '../src/ui/skillguideui.js';
import {
  WindowMemory, OPEN_GRACE_MS, outsideTapAction, closeTopWindow, toggleTapClose, tapCloseLabel,
  swipeCloses, snapshotUiMemory, applyUiMemory, initWindowEase,
} from '../src/ui/windowease.js';

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
function newGame(fresh = true) {
  if (fresh) { globalThis.localStorage = fakeStorage(); clearSave(); }
  const g = new Game();
  g.start();
  if (fresh) g.chooseClass('swordsman');
  g.ui = new Proxy({}, { get: () => () => {} });
  return g;
}
/** A stand-in for #modal-body: redrawing it throws the scroll to the top, as a browser does. */
function fakeBody() {
  return {
    scrollTop: 0, html: '',
    set innerHTML(v) { this.html = v; this.scrollTop = 0; },
    querySelector(sel) { return this.has?.(sel) || null; },
    contains: () => false,
  };
}
const classes = (hidden = true) => {
  const s = new Set(hidden ? ['hidden'] : []);
  return { add: (c) => s.add(c), remove: (c) => s.delete(c), contains: (c) => s.has(c), toggle: (c, on) => on ? s.add(c) : s.delete(c) };
};
/** Just enough of the UI to open and close the shared window. */
function fakeUI(game) {
  const ui = {
    game, bus: game.bus, modal: null, _cardOpen: false,
    el: { modalBody: fakeBody(), modalTitle: { textContent: '' }, modalOverlay: { classList: classes() }, modalClose: { classList: classes(false) }, contextMenu: { classList: classes() } },
    _dropTips() {}, hideTooltip() {},
    hideContextMenu() { this.el.contextMenu.classList.add('hidden'); },
    closeTouchCard() { this._cardOpen = false; },
    openModal: UI.prototype.openModal, closeModal: UI.prototype.closeModal,
  };
  ui.winMem = new WindowMemory(ui);
  return ui;
}

test('a window reopens where it was scrolled to; a different window starts at its top', () => {
  const ui = fakeUI(newGame());
  const draw = (b) => { b.innerHTML = 'rows'; };
  ui.openModal('Bank of Singapore', draw);
  ui.el.modalBody.scrollTop = 520;
  ui.closeModal();
  assert.equal(ui.modal, null);
  ui.openModal('Gear Guide', draw);
  assert.equal(ui.el.modalBody.scrollTop, 0, 'another window opens at its own top');
  ui.el.modalBody.scrollTop = 90;
  // Opened from the Gear Guide: that one's place is kept too.
  ui.openModal('Bank of Singapore', draw);
  assert.equal(ui.el.modalBody.scrollTop, 520, 'the bank is back where it was');
  ui.openModal('Gear Guide', draw);
  assert.equal(ui.el.modalBody.scrollTop, 90);
});

test('the side panel restores each view using its pre-switch scroll position', (t) => {
  const previous = globalThis.document;
  const body = { scrollTop: 125 };
  globalThis.document = { getElementById: (id) => id === 'panel-body' ? body : null };
  t.after(() => { globalThis.document = previous; });
  const memory = new WindowMemory({});
  memory.panelTab = 'combat';
  memory.panelView = 'stats';
  memory.panelScroll.set('prayer', 280);
  memory.panelShown('combat', 'prayer', 615);
  assert.equal(memory.panelScroll.get('stats'), 615, 'the old view may have been clamped already');
  assert.equal(body.scrollTop, 280);
  // (Clamped to 0 by now; the browser's own place, 280, is what is told apart.)
  memory.panelShown('combat', 'combat', 0);
  assert.equal(memory.panelScroll.get('prayer'), 0, 'zero is a real saved position');
  body.scrollTop = 0;
  memory.panelShown('combat', 'stats', 0);
  assert.equal(body.scrollTop, 615);
  memory.panelShown('combat', 'combat', 615);
  assert.equal(body.scrollTop, 0, 'back at the top it was left at');
});

test('switching side panel views writes the scroll only when it changes', (t) => {
  // Setting scrollTop makes the browser lay the panel out there and then;
  // a view whose saved place is where the panel already is needs no write.
  const previous = globalThis.document;
  let writes = 0, top = 0;
  const body = { get scrollTop() { return top; }, set scrollTop(v) { writes++; top = v; } };
  globalThis.document = { getElementById: (id) => id === 'panel-body' ? body : null };
  t.after(() => { globalThis.document = previous; });
  const memory = new WindowMemory({ el: { sidepanel: { classList: { contains: () => false } } } });
  memory.panelView = 'inventory';
  memory.panelShown('inventory', 'equipment', memory.panelTop());
  assert.equal(writes, 0, 'both at the top: nothing written');
  memory.panelScroll.set('inventory', 300);
  memory.panelShown('inventory', 'inventory', memory.panelTop());
  assert.equal(writes, 1);
  assert.equal(top, 300);
  // A folded panel's hidden body can't be trusted: ask the page, write always.
  const folded = new WindowMemory({ el: { sidepanel: { classList: { contains: (c) => c === 'collapsed' } } } });
  assert.equal(folded.panelTop(), null);
  folded.panelView = 'skills';
  folded.panelShown('skills', 'inventory', folded.panelTop());
  assert.equal(writes, 2);
});

test('a folded side panel restores the scroll when reopened', (t) => {
  const previous = globalThis.document;
  const body = { scrollTop: 0 };
  const game = { uiMemory: null };
  const panel = { classList: classes(false) };
  globalThis.document = { getElementById: (id) => id === 'panel-body' ? body : null };
  t.after(() => { globalThis.document = previous; });
  const memory = new WindowMemory({ game, el: { sidepanel: panel } });
  memory.panelShown('skills', 'skills', 0);
  memory._top = 380;
  memory.panelFold();
  panel.classList.add('collapsed');
  assert.equal(game.uiMemory.panelScroll.skills, 380);
  assert.equal(memory.panelTop(), null);
  panel.classList.remove('collapsed');
  memory.panelUnfold();
  assert.equal(body.scrollTop, 380);
});

test('opening and swapping shared dialogs keeps focus inside and remembers the original opener', () => {
  const ui = fakeUI(newGame());
  const ownerDocument = {};
  const focusable = () => ({ isConnected: true, focus() { ownerDocument.activeElement = this; } });
  const opener = focusable(), innerButton = focusable();
  const win = Object.assign(focusable(), { ownerDocument, contains: (el) => el === win || el === innerButton });
  ui.el.modalWindow = win;
  opener.focus();
  ui.openModal('Bank', () => {});
  assert.equal(ownerDocument.activeElement, win);
  innerButton.focus();
  ui.openModal('Class choice', () => { ownerDocument.activeElement = null; }, { locked: true });
  assert.equal(ownerDocument.activeElement, win);
  assert.equal(ui.el.modalClose.classList.contains('hidden'), true);
  ui.closeModal();
  assert.ok(ui.modal, 'a required choice stays open');
  ui.modal.locked = false;
  ui.closeModal();
  assert.equal(ownerDocument.activeElement, opener);
});

test('after a tap, focus moves once the next frame is painted; after a key, at once', (t) => {
  // focus() restyles the page there and then: mid-tap it waits for the next
  // frame, unless the player is on the keyboard (their next key must land).
  const frames = [], raf = globalThis.requestAnimationFrame, listen = globalThis.addEventListener, doc = globalThis.document;
  const on = {}, timeout = globalThis.setTimeout;
  globalThis.requestAnimationFrame = (fn) => frames.push(fn);
  // (Just after the paint: a zero-delay timer set from the frame.)
  globalThis.setTimeout = (fn, ms, ...args) => (ms ? timeout(fn, ms, ...args) : frames.push(() => fn(...args)));
  globalThis.addEventListener = (type, fn) => { on[type] = fn; };
  globalThis.document = { getElementById: () => null };
  t.after(() => {
    globalThis.setTimeout = timeout;
    if (raf) globalThis.requestAnimationFrame = raf; else delete globalThis.requestAnimationFrame;
    if (listen) globalThis.addEventListener = listen; else delete globalThis.addEventListener;
    if (doc) globalThis.document = doc; else delete globalThis.document;
  });
  initWindowEase({ el: {} });   // notes keys or pointer
  const flush = () => { while (frames.length) frames.shift()(); };
  const ui = fakeUI(newGame());
  const ownerDocument = { body: {} };
  const focusable = () => ({ isConnected: true, ownerDocument, focus(o) { this.options = o; ownerDocument.activeElement = this; } });
  const opener = focusable(), other = focusable();
  const win = Object.assign(focusable(), { contains: (el) => el === win });
  ui.el.modalWindow = win;
  on.pointerdown();
  opener.focus();
  ui.openModal('Bank', () => {});
  assert.equal(ownerDocument.activeElement, opener, 'not in the middle of the tap');
  flush();
  assert.equal(ownerDocument.activeElement, win);
  assert.deepEqual(win.options, { preventScroll: true });
  ui.closeModal();
  assert.equal(ownerDocument.activeElement, win);
  flush();
  assert.equal(ownerDocument.activeElement, opener, 'back to what opened it');
  // Another window opened before that frame takes the same opener.
  ui.openModal('Bank', () => {});
  flush();
  ui.closeModal();
  ui.openModal('Gear Guide', () => {});
  flush();
  assert.equal(ownerDocument.activeElement, win);
  ui.closeModal();
  flush();
  assert.equal(ownerDocument.activeElement, opener);
  // Focus the player put somewhere else meanwhile stays there.
  ui.openModal('Bank', () => {});
  flush();
  ui.closeModal();
  other.focus();
  flush();
  assert.equal(ownerDocument.activeElement, other);
  // A key press: straight away, both ways.
  opener.focus();
  on.keydown();
  ui.openModal('Bank', () => {});
  assert.equal(ownerDocument.activeElement, win);
  ui.closeModal();
  assert.equal(ownerDocument.activeElement, opener);
  assert.equal(frames.length, 0);
});

test('a window opens at its top without writing the scroll when it already is', () => {
  // Setting scrollTop lays the page out there and then, before the new window has drawn.
  const ui = fakeUI(newGame());
  const body = ui.el.modalBody;
  let top = 0, writes = 0;
  Object.defineProperty(body, 'scrollTop', { get: () => top, set: (v) => { writes++; top = v; } });
  ui.openModal('Bank of Singapore', () => {});
  ui.closeModal();
  writes = 0;
  ui.openModal('Gear Guide', () => {});
  assert.equal(writes, 0, 'left at its top: nothing to reset');
  top = 300;
  ui.closeModal();
  ui.openModal('Bank of Singapore', () => {});
  assert.equal(top, 0, 'left scrolled: back to the top');
});

test('the skill guide opens at its top, undoing only a place the window memory put back', (t) => {
  const doc = globalThis.document;
  globalThis.document = { createElement: () => ({}) };
  t.after(() => { if (doc) globalThis.document = doc; else delete globalThis.document; });
  const ui = fakeUI(newGame());
  const body = Object.assign(ui.el.modalBody, { insertAdjacentHTML(_where, html) { this.html += html; }, appendChild() {}, addEventListener() {} });
  let top = 0, writes = 0;
  Object.defineProperty(body, 'scrollTop', { get: () => top, set: (v) => { writes++; top = v; } });
  Object.defineProperty(body, 'innerHTML', { get() { return this.html; }, set(v) { this.html = v; top = 0; } });
  // A workshop skill opens on its guide list (gathering skills open on their catalogue, #1184).
  openSkillGuide(ui, 'smithing');
  assert.equal(writes, 0, 'already at the top: no write lays the guide out mid-tap');
  top = 400;
  ui.closeModal();
  openSkillGuide(ui, 'smithing');
  assert.equal(top, 0, 'its remembered place undone: the guide starts at the top');
});

test('Back returns to the same linked window and controls, while Close dismisses the chain', () => {
  const ui = fakeUI(newGame());
  const body = ui.el.modalBody;
  body.childNodes = [];
  body.replaceChildren = (...nodes) => { body.childNodes = nodes; body.scrollTop = 0; };
  body.contains = (node) => body.childNodes.includes(node);
  ui.el.modalBack = { classList: classes() };
  ui.rememberModal = UI.prototype.rememberModal;

  const focus = { focus(options) { this.options = options; } };
  const search = { value: 'kaolin' };
  ui.openModal('Pottery guide', (body) => body.replaceChildren(search, focus));
  const guide = ui.modal;
  body.scrollTop = 236;
  ui.openModal('World Map', (body) => body.replaceChildren(), { back: ui.rememberModal(focus) });
  let resumed = 0;
  const viewport = { destroy() {}, resume() { resumed++; } };
  ui._mapViewport = viewport;
  const weather = { focus() {} };
  body.replaceChildren(weather);
  body.scrollTop = 120;
  ui.openModal('Weather and tides', (body) => body.replaceChildren(), { back: ui.rememberModal(weather) });

  assert.equal(ui.el.modalBack.classList.contains('hidden'), false);
  ui.modal.back();
  assert.equal(ui._mapViewport, viewport);
  assert.equal(resumed, 1);
  assert.equal(body.scrollTop, 120);
  ui.modal.back();
  assert.equal(ui.modal, guide);
  assert.equal(body.childNodes[0], search);
  assert.equal(search.value, 'kaolin');
  assert.equal(body.scrollTop, 236);
  assert.deepEqual(focus.options, { preventScroll: true });
  assert.equal(ui.el.modalBack.classList.contains('hidden'), true);

  ui.openModal('Item', (body) => body.replaceChildren(), { back: ui.rememberModal(focus) });
  assert.equal(closeTopWindow(ui), 'window');
  assert.equal(ui.modal, null);
  assert.equal(ui.el.modalBack.classList.contains('hidden'), true);
});

test('the bank search and the Codex section and filters come back after a reload', () => {
  const g = newGame();
  const ui = fakeUI(g);
  ui._bankSearch = 'ore';
  ui._codex = { search: 'slime', region: 'all', race: 'all', type: 'boss', disc: 'all', sort: 'name', minLevel: 5, maxLevel: null, shown: 40, id: null, view: 'items' };
  ui._gearGuide = { slot: 'body', style: 'magic' };
  ui._perksTab = 'ranged';
  ui._mapFilters = new Set(['mrt', 'shop']);
  ui.winMem.panelTab = 'skills';
  ui.closeModal();   // closing a window copies the choices into game.uiMemory
  assert.equal(g.uiMemory.win.bank.search, 'ore');
  assert.equal(saveGame(g), true);

  const g2 = newGame(false);
  assert.equal(g2.uiMemory.win.codex.view, 'items', 'saved with the game');
  const ui2 = fakeUI(g2);
  g2.bus.emit('tick');   // the UI picks the save's memory up once it has loaded
  assert.equal(ui2._bankSearch, 'ore', 'the bank search is back');
  assert.equal(ui2._codex.search, 'slime');
  assert.equal(ui2._codex.type, 'boss');
  assert.equal(ui2._codex.minLevel, 5);
  assert.equal(ui2._codex.shown, 40, 'the page size is the default, not saved');
  assert.deepEqual(ui2._gearGuide, { slot: 'body', style: 'magic' });
  assert.equal(ui2._perksTab, 'ranged');
  assert.deepEqual([...ui2._mapFilters], ['mrt', 'shop']);
  // Reopening the Codex with no section asked for: the one it was left on.
  let title = null;
  ui2.openModal = (t) => { title = t; ui2.modal = { title: t }; };
  openCodex(ui2);
  assert.equal(title, 'Item Encyclopedia', 'the Codex reopens on its last section');
  // A creature asked for still opens the monster list.
  openCodex(ui2, 'chicken');
  assert.equal(title, 'Monster Codex');
});

test('odd values in a save are skipped, not used', () => {
  const ui = { game: {} };
  applyUiMemory(ui, { win: { bank: { search: 42 }, codex: { search: { x: 1 }, sort: 'name' }, map: 'mrt', salvage: { offClass: true } } });
  assert.equal(ui._bankSearch, undefined);
  assert.equal(ui._codex.search, '', 'the default kept');
  assert.equal(ui._codex.sort, 'name');
  assert.equal(ui._mapFilters, undefined);
  assert.equal(ui._salvageFilters, undefined, 'only a whole set of salvage filters');
  applyUiMemory(ui, null);
  applyUiMemory(ui, 'junk');
  assert.deepEqual(snapshotUiMemory({}).win, {});
});

test('Esc closes the top-most thing only', () => {
  const ui = fakeUI(newGame());
  ui.openModal('Bank of Singapore', (b) => { b.innerHTML = 'x'; });
  ui.el.contextMenu.classList.remove('hidden');
  assert.equal(closeTopWindow(ui), 'menu');
  assert.ok(ui.modal, 'the window under the menu is still open');
  ui._cardOpen = true;
  assert.equal(closeTopWindow(ui), 'card');
  assert.ok(ui.modal);
  assert.equal(closeTopWindow(ui), 'window');
  assert.equal(ui.modal, null);
  assert.equal(closeTopWindow(ui), null, 'nothing left to close (the Auto pills never open a menu)');
  // The class picker can't be escaped.
  ui.openModal('Choose Your Class', () => {});
  ui.modal.kind = 'classpick'; ui.modal.locked = true;
  assert.equal(closeTopWindow(ui), null);
  assert.ok(ui.modal);
});

test('a tap outside closes a window and walks on, but never a dialogue or a confirmation', () => {
  const g = newGame();
  const ui = fakeUI(g);
  const later = () => ui.winMem.openedAt + OPEN_GRACE_MS + 1;
  ui.openModal('Bank of Singapore', () => {});
  ui.modal.kind = 'bank';
  assert.equal(outsideTapAction(ui, 'world', ui.winMem.openedAt + 10), 'none', 'not the tap that opened it');
  assert.equal(outsideTapAction(ui, 'world', later()), 'walk', 'over the game: close and walk there');
  assert.equal(outsideTapAction(ui, 'empty', later()), 'close');
  assert.equal(outsideTapAction(ui, 'hud', later()), 'none', 'a tap on the HUD leaves the window');
  assert.equal(outsideTapAction(ui, 'stick', later()), 'steer', 'a press on the joystick closes it and walks');
  // Dialogue waits for an answer.
  ui.modal.kind = 'dialogue';
  assert.equal(outsideTapAction(ui, 'world', later()), 'none');
  // A confirmation on show (Offer all, Dismantle...).
  ui.modal.kind = 'salvage';
  ui.el.modalBody.has = (sel) => (sel.includes('.salvage-confirm') ? {} : null);
  assert.equal(outsideTapAction(ui, 'world', later()), 'none');
  ui.el.modalBody.has = null;
  assert.equal(outsideTapAction(ui, 'world', later()), 'walk');
  // A locked window, and the setting turned off.
  ui.modal.locked = true;
  assert.equal(outsideTapAction(ui, 'world', later()), 'none');
  ui.modal.locked = false;
  g.tapClose = false;
  assert.equal(outsideTapAction(ui, 'world', later()), 'none');
  ui.closeModal();
  g.tapClose = true;
  assert.equal(outsideTapAction(ui, 'world', later()), 'none', 'no window, nothing to do');
});

test('Settings toggle: tap outside to close, saved with the settings', () => {
  const g = newGame();
  assert.equal(tapCloseLabel(g), 'Tap outside a window to close it: On', 'on by default');
  assert.equal(toggleTapClose(g), 'Tap outside a window to close it: Off');
  assert.equal(g.tapClose, false);
  assert.equal(g.saveSoon, true);
  saveGame(g);
  assert.equal(newGame(false).tapClose, false, 'kept across a reload');
  assert.equal(toggleTapClose(g), 'Tap outside a window to close it: On');
});

test('an older save without uiMemory or the setting loads, with the defaults', () => {
  const g = newGame();
  g.inventory.add('coins', 777);
  saveGame(g);
  const data = JSON.parse(localStorage.getItem(SAVE_KEY));
  delete data.uiMemory;
  delete data.settings.tapClose;
  localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  const g2 = newGame(false);
  assert.equal(g2.inventory.count('coins'), g.inventory.count('coins'), 'the save loaded');
  assert.equal(g2.uiMemory, null);
  assert.notEqual(g2.tapClose, false, 'tap outside to close is on');
  const ui = fakeUI(g2);
  g2.bus.emit('tick');
  assert.equal(ui._bankSearch, undefined);
});

test('a swipe down the title closes; a sideways or short drag does not', () => {
  assert.equal(swipeCloses(0, 80), true);
  assert.equal(swipeCloses(10, 40), false, 'too short');
  assert.equal(swipeCloses(90, 70), false, 'mostly sideways');
  assert.equal(swipeCloses(0, -120), false, 'upwards');
});
