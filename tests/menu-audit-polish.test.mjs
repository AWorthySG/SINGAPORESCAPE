import './seed.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Game } from '../src/game/game.js';
import { PANEL_TABS, UI } from '../src/ui/ui.js';
import { pathJournalHTML } from '../src/ui/pathui.js';

function withDocument(doc, check) {
  const original = globalThis.document;
  globalThis.document = doc;
  try { check(); } finally {
    if (original === undefined) delete globalThis.document;
    else globalThis.document = original;
  }
}

function element(tag) {
  const attributes = {}, events = {};
  return {
    tag, attributes, events, dataset: {},
    classList: { add() {}, toggle() {} },
    setAttribute(name, value) { attributes[name] = value; },
    removeAttribute(name) { delete attributes[name]; },
    addEventListener(name, listener) { events[name] = listener; },
    appendChild() {},
  };
}

test('a Journal view only advertises a shortcut if it has one', () => {
  const row = element('div');
  row.querySelectorAll = () => [];
  const previous = PANEL_TABS.quests;
  PANEL_TABS.quests = [...new Set([...previous, 'regions'])];
  try {
    withDocument({ getElementById: () => row }, () => UI.prototype._renderSubtabs.call({}, 'quests', 'quests'));
  } finally { PANEL_TABS.quests = previous; }
  assert.match(row.innerHTML, /data-view="quests" aria-keyshortcuts="4"[^>]*>Quests<kbd[^>]*>4<\/kbd>/);
  assert.match(row.innerHTML, /data-view="regions">[^<]+<\/button>/);
  assert.doesNotMatch(row.innerHTML, /undefined/);
});

test('active quest cards are rendered once above the optional Journal details', () => {
  const game = new Game();
  const target = 'rq_kampong_glam';
  game.quests[target] = { state: 'active', step: 1, n: 0 };
  const questPanel = { querySelector: () => null, querySelectorAll: () => [] };
  UI.prototype.renderQuestPanel.call({ game, el: { questPanel } });
  const html = questPanel.innerHTML;
  assert.ok(html.indexOf('Active quests') >= 0);
  assert.ok(html.indexOf(`data-quest="${target}"`) < html.indexOf('class="path-card'));
  assert.equal(html.match(/class="quest-row[^"]*" data-quest="rq_kampong_glam"/g).length, 1);
  assert.match(html, /<details class="path-card [^"]+" data-tier="neutral"><summary/);
  assert.match(html, /<details class="quest-row cross-card"><summary/);
  const open = pathJournalHTML({ game, _pathOpen: true, _crossOpen: true });
  assert.match(open, /data-tier="neutral" open><summary/);
  assert.match(open, /class="quest-row cross-card" open><summary/);
});

test('skill group links jump within the Skills scroller and focus the heading', () => {
  const nav = { children: [], appendChild(button) { this.children.push(button); }, getBoundingClientRect: () => ({ bottom: 75 }) };
  Object.defineProperty(nav, 'childElementCount', { get: () => nav.children.length });
  const panel = { scrollTop: 20 };
  let target, focused;
  const grid = {
    closest: (selector) => { assert.equal(selector, '#panel-body'); return panel; },
    querySelector: (selector) => {
      target = selector;
      return { getBoundingClientRect: () => ({ top: 450 }), focus: (opts) => { focused = opts; } };
    },
  };
  const ui = { el: { skillsJump: nav } };
  withDocument({ createElement: element }, () => {
    UI.prototype._initSkillJumps.call(ui, grid);
    UI.prototype._initSkillJumps.call(ui, grid);
  });
  assert.deepEqual(nav.children.map((button) => button.textContent), ['Combat', 'Gathering', 'Production', 'Other']);
  nav.children[2].events.click();
  assert.equal(target, '#skills-group-making');
  assert.equal(panel.scrollTop, 389);
  assert.deepEqual(focused, { preventScroll: true });
});

test('bank items are native named buttons with keyboard access to the amount menu', () => {
  const calls = [];
  const ui = { _tip() {}, showContextMenu(...args) { calls.push(args); } };
  const options = [{ label: 'Withdraw 5' }];
  withDocument({ createElement: element }, () => {
    const button = UI.prototype._cell.call(ui, 'kaya_toast', 5, { action: 'Withdraw one', menu: () => options });
    assert.equal(button.tag, 'button');
    assert.equal(button.type, 'button');
    assert.equal(button.attributes['aria-label'], 'Withdraw one Kaya toast, 5 available');
    button.getBoundingClientRect = () => ({ left: 10, bottom: 20 });
    let prevented = false;
    button.events.keydown({ shiftKey: true, key: 'F10', preventDefault() { prevented = true; }, stopPropagation() {} });
    assert.equal(prevented, true);
    assert.deepEqual(calls[0], [10, 20, options, 'Amounts', button]);
    assert.equal(UI.prototype._cell.call(ui, 'kaya_toast', 5).tag, 'div', 'non-bank item cells keep their existing interaction');
  });
});
