// First openings of the big windows (the Encyclopedia, a skill guide, the
// local map, the Journal) stay quick: what they need is worked out ahead in
// idle moments, drawn a little at a time, or laid out once instead of three
// times. The output must be exactly what it was; only when the work happens moves.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { clearSave } from '../src/game/save.js';
import { ITEMS } from '../src/data/items.js';
import { SHOPS } from '../src/data/shops.js';
import { CLUE_TIERS } from '../src/data/clues.js';
import { PATTERNS } from '../src/data/islandlife.js';
import { SLAYER_REWARDS } from '../src/data/slayer.js';
import { RARE_DROP_TABLE } from '../src/data/npcs.js';
import { TOKEN_SHOP } from '../src/game/culling.js';
import { gatherSources, itemSources } from '../src/game/skillguide.js';
import { roundsForClass } from '../src/game/rounds.js';
import { obtainableItems, warmDiscovery } from '../src/game/discovery.js';
import { openSkillGuide, skillListHTML, PAGE } from '../src/ui/skillguideui.js';
import { MapViewport, mapFrame } from '../src/ui/mapviewport.js';
import { UI } from '../src/ui/ui.js';

function newGame() {
  const m = new Map();
  globalThis.localStorage = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  game.ui = new Proxy({}, { get: () => () => {} });
  return game;
}

// (First in the file: nothing else here has asked for the lists yet.)
test('the Encyclopedia lists are worked out ahead, a little per idle moment, and come out the same', () => {
  const asked = [];
  warmDiscovery((fn, options) => asked.push([fn, options]));
  assert.equal(asked.length, 1, 'nothing worked out at once');
  assert.equal(asked[0][1].timeout, 5000);
  const spent = { timeRemaining: () => 0 };   // no idle time left: one monster or a few hundred items a step
  let steps = 0;
  while (asked.length > steps) asked[steps++][0](spent);
  assert.ok(steps > 10, `spread over many idle moments (${steps})`);
  const expected = Object.keys(ITEMS).filter((id) => id !== 'coins' && itemSources(id).length > 0);
  assert.deepEqual(obtainableItems(), expected, 'the same items, in the same order');
  assert.doesNotThrow(() => warmDiscovery(null), 'a browser without idle callbacks works them out at first use');
});

test('item sources read from the fixed tables match a search of each table', () => {
  const kinds = (id, kind, key) => itemSources(id).filter((s) => s.kind === kind).map(key);
  const tables = new Set([...gatherSources().flatMap((s) => s.gives.map((g) => g.id)),
    ...Object.values(SHOPS).flatMap((sh) => (sh.stock || []).map((e) => e.id)),
    ...Object.values(CLUE_TIERS).flatMap((t) => (t.reward || []).map((e) => e.id)),
    ...PATTERNS.map((p) => p.reward), ...TOKEN_SHOP.map((e) => e.id), ...SLAYER_REWARDS.map((e) => e.id), ...RARE_DROP_TABLE.map((e) => e.id)]);
  const ids = [...tables].filter((id) => ITEMS[id]).concat(Object.keys(ITEMS).filter((_, i) => i % 40 === 0));
  for (const id of ids) {
    assert.deepEqual(kinds(id, 'node', (s) => s.source), gatherSources().filter((s) => s.gives.some((g) => g.id === id)), `${id}: nodes`);
    assert.deepEqual(kinds(id, 'node', (s) => s.chance), gatherSources().map((s) => s.gives.find((g) => g.id === id)).filter(Boolean).map((g) => g.chance), `${id}: first give per node`);
    assert.deepEqual(kinds(id, 'shop', (s) => s.shopId), Object.entries(SHOPS).filter(([, sh]) => (sh.stock || []).some((e) => e.id === id)).map(([k]) => k), `${id}: shops`);
    assert.deepEqual(kinds(id, 'casket', (s) => s.tier), Object.entries(CLUE_TIERS).filter(([, t]) => (t.reward || []).some((e) => e.id === roundsForClass(id))).map(([k]) => k), `${id}: caskets`);   // (a casket's rounds come as each class's own family, #1189)
    assert.deepEqual(kinds(id, 'textileOrder', (s) => s.name), PATTERNS.filter((p) => p.reward === id).map((p) => p.name), `${id}: textiles`);
    assert.equal(kinds(id, 'token', (s) => s.cost)[0], TOKEN_SHOP.find((e) => e.id === id)?.cost, `${id}: tokens`);
    assert.equal(kinds(id, 'slayer', (s) => s.cost)[0], SLAYER_REWARDS.find((e) => e.id === id)?.cost, `${id}: slayer`);
    assert.equal(kinds(id, 'raredrop', () => true).length, RARE_DROP_TABLE.some((e) => e.id === id) ? 1 : 0, `${id}: rare drop table`);
  }
});

test('a skill guide\'s first opening adds the cards that can show at once, then the rest a few a frame', (t) => {
  const g = newGame();
  const frames = [];
  const saved = { document: globalThis.document, innerHeight: globalThis.innerHeight, raf: globalThis.requestAnimationFrame };
  t.after(() => {
    for (const [k, v] of Object.entries({ document: saved.document, innerHeight: saved.innerHeight, requestAnimationFrame: saved.raf })) {
      if (v === undefined) delete globalThis[k]; else globalThis[k] = v;
    }
  });
  // The list: set whole (innerHTML), or a card at a time before "Show more".
  const list = {
    set innerHTML(html) { this.whole = html; this.cards = []; },
    get innerHTML() { return this.whole; },
    insertAdjacentHTML(_where, html) { this.cards.push(html); },
    get lastElementChild() { return { insertAdjacentHTML: (_where, html) => list.cards.push(html) }; },
    getBoundingClientRect: () => ({ bottom: 5000 }),   // already past two screens: one card, then the rest
  };
  globalThis.document = { createElement: () => list };
  globalThis.innerHeight = 800;
  globalThis.requestAnimationFrame = (fn) => frames.push(fn);
  const body = {
    insertAdjacentHTML(_where, html) { this.innerHTML += html; },
    appendChild() {}, querySelector: () => null, contains: () => false, addEventListener() {},
    getBoundingClientRect: () => ({ top: 100 }),
  };
  const ui = { game: g, el: { modalBody: body }, openModal(title, render) { this.modal = { title }; body.innerHTML = ''; render(body); } };
  // A workshop skill: gathering guides open on their resource catalogue first (#1184).
  openSkillGuide(ui, 'smithing');
  const whole = skillListHTML(g, 'smithing', { filter: 'all', search: '', shown: PAGE });
  assert.ok(whole.cards.length > 4, 'a long list');
  assert.equal(whole.html, whole.head + whole.cards.join('') + whole.tail, 'the pieces make the same list');
  assert.equal(list.innerHTML, whole.head + whole.tail, 'the count, notes and Show more first');
  assert.deepEqual(list.cards, whole.cards.slice(0, 1), 'then only the first card');
  while (frames.length) frames.shift()();
  assert.deepEqual(list.cards, whole.cards, 'every card, in order, over the next frames');

  // A redraw (a search, a filter) before they are all in stops the trickle.
  openSkillGuide(ui, 'smithing');
  list._cards = null;
  while (frames.length) frames.shift()();
  assert.equal(list.cards.length, 1);
});

test('the local map opens measured and painted once, already where it opens', (t) => {
  const saved = { document: globalThis.document, ResizeObserver: globalThis.ResizeObserver };
  t.after(() => { for (const [k, v] of Object.entries(saved)) { if (v === undefined) delete globalThis[k]; else globalThis[k] = v; } });
  const button = () => ({ addEventListener() {}, set textContent(v) {} });
  globalThis.document = { createElement: () => ({ setAttribute() {}, set innerHTML(v) {}, querySelectorAll: () => [button(), button(), button(), button()] }) };
  globalThis.ResizeObserver = class { observe() {} disconnect() {} };
  const el = { clientWidth: 400, clientHeight: 300, before() {}, addEventListener() {} };
  const drawn = [];
  const view = new MapViewport(el, 1000, 600, { draw: (f) => drawn.push(f), still: () => true, focus: () => null, focusLabel: 'My position',
    start: { x: 120.5, y: 300.5, zoom: 2.25 } });
  assert.equal(drawn.length, 1, 'one painting');
  assert.deepEqual(drawn[0], mapFrame(400, 300, 1000, 600, { x: 120.5, y: 300.5, zoom: 2.25 }), 'at the opening view');
  assert.equal(view.target, view.view);
  const plain = new MapViewport(el, 1000, 600, { draw: (f) => drawn.push(f), still: () => true, focus: () => null, focusLabel: '' });
  assert.equal(drawn.at(-1).zoom, 1, 'without one, the whole island as before');
  assert.equal(plain.view.zoom, 1);
});

test('the Journal is not drawn at start-up while out of sight; it catches up when shown', () => {
  const g = newGame();
  const ui = { game: g, el: { questPanel: {} }, _panelHidden: () => true, _filterPanelList() {} };
  UI.prototype.renderQuestPanel.call(ui);
  assert.equal(ui.el.questPanel.innerHTML, undefined, 'nothing drawn yet');
  assert.equal(ui._questStale, true, 'noted, for _catchUpPanels');
});
