// A lighter cold start on phones: the Journal behind its closed tab leaves its
// pictures to load when the tab opens (lazyIcons), and the title lets go of
// its painting once it has faded. The content pack defaults are covered in
// content-pack-start.test.mjs.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { clearSave } from '../src/game/save.js';
import { lazyIcons } from '../src/render/icons.js';
import { renderQuestJournal } from '../src/ui/questjournal.js';
import { TitleScreen } from '../src/ui/title.js';

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}

const images = (html) => html.match(/<img [^>]*>/g) || [];

test('lazyIcons marks every picture once and leaves lazy ones and other markup alone', () => {
  const html = '<span><img class="a" src="x.webp" /></span><img src="y.webp" alt="" loading="lazy"><b>text</b><img src="z.webp">';
  const lazy = lazyIcons(html);
  assert.equal(images(lazy).length, 3);
  for (const tag of images(lazy)) assert.equal(tag.match(/loading=/g).length, 1, tag);
  assert.ok(lazy.includes('<b>text</b>'));
  assert.equal(lazyIcons(lazy), lazy, 'idempotent');
});

test('the Journal behind a closed tab defers its pictures; an open one draws them at once', () => {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseClass('swordsman');
  game.ui = new Proxy({}, { get: () => () => {} });
  let html = '';
  const panel = {
    get innerHTML() { return html; }, set innerHTML(value) { html = value; },
    querySelector: () => null, querySelectorAll: () => [], closest: () => null,
    ownerDocument: { activeElement: null }, contains: () => false,
  };
  let hidden = true;
  const ui = { game, renderQuestPanel() {}, _panelHidden: () => hidden };
  renderQuestJournal(ui, panel);
  const closed = images(html);
  assert.ok(closed.length >= 3, `the journal has pictures (${closed.length})`);
  assert.ok(closed.every((tag) => /loading="lazy"/.test(tag)), 'a closed tab fetches none of them');
  hidden = false;
  html = '';
  ui._journalHTML = null;
  renderQuestJournal(ui, panel);
  assert.ok(images(html).length >= 3);
  assert.ok(images(html).every((tag) => !/loading="lazy"/.test(tag) || /journal-art|width="32" height="32"/.test(tag)),
    'an open tab loads its icons straight away (district stamps were always lazy)');
});

test('the title releases its painting once it has faded, and never shows again', (t) => {
  const previousDocument = globalThis.document;
  globalThis.document = { body: { classList: { add() {}, remove() {} } } };
  t.after(() => {
    if (previousDocument) globalThis.document = previousDocument;
    else delete globalThis.document;
  });
  const classes = new Set(['ready', 'title-keyart-on']);
  let removed = 0;
  const keyArt = { complete: true, naturalWidth: 1920, addEventListener() {}, remove() { removed++; } };
  const splash = Object.assign(new EventTarget(), {
    style: {},
    classList: { contains: (c) => classes.has(c), add: (c) => classes.add(c) },
    querySelector: (s) => ({ '.title-keyart': keyArt }[s]),
  });
  const title = new TitleScreen(splash, { still: true });
  title.warm();
  assert.equal(title.tracker.items.length, 1);
  title.exit(() => {});
  assert.ok(classes.has('hidden') && !title.active);
  assert.equal(removed, 1, 'the key art leaves the page');
  assert.equal(title.el.keyArt, null);
  assert.equal(title._sky, null);
  assert.equal(title.tracker.items.length, 0, 'the loading tracker lets go of it too');
  title.warm();
  title.exit(() => assert.fail('the title cannot be entered twice'));
  assert.equal(title.tracker.items.length, 0, 'warming again fetches nothing');
});
