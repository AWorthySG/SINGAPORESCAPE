// The Bag and the Journal's Awards keep what they have already drawn: a Bag
// slot whose marks change keeps its picture, and a redrawn Awards view swaps
// only the cards that changed instead of rebuilding the whole wall of them
// (ui.js _paintInventoryCell, renderAchievementPanel). The Journal's quest
// list and the hidden-tab artwork are covered in slotgrid.test.mjs. Headless,
// with small stand-ins for the elements.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { UI } from '../src/ui/ui.js';
import { ACHIEVEMENTS } from '../src/data/achievements.js';

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
function freshGame() {
  globalThis.localStorage = fakeStorage();
  const g = new Game();
  g.ui = new Proxy({}, { get: () => () => {} });
  g.start(); g.chooseStartingStyle('melee');
  return g;
}

/** A Bag slot: its picture, and whatever sits on it, with full rebuilds counted. */
function bagCell() {
  const cell = { _sig: null, firstChild: null, rebuilt: 0, overlay: '' };
  const after = () => ({ remove() { cell.overlay = ''; pic.nextSibling = null; } });
  const pic = {
    className: 'icon', nextSibling: null,
    insertAdjacentHTML(where, html) { assert.equal(where, 'afterend'); cell.overlay = html; pic.nextSibling = after(); },
  };
  Object.defineProperty(cell, 'innerHTML', {
    set(html) {
      cell.rebuilt++;
      const start = `<span class="icon">${cell._icon}</span>`;
      assert.ok(html.startsWith(start), 'the picture comes first, in its own span');
      cell.overlay = html.slice(start.length);
      cell.firstChild = pic;
      pic.nextSibling = cell.overlay ? after() : null;
    },
  });
  return cell;
}

test('a Bag slot whose marks change keeps its picture; another item draws its own', () => {
  const g = freshGame();
  const ui = { game: g, _gearBadge: UI.prototype._gearBadge, _qualityPip: UI.prototype._qualityPip };
  const paint = (cell, slot) => UI.prototype._paintInventoryCell.call(ui, cell, slot);
  const cell = bagCell();
  paint(cell, { id: 'bronze_sword', qty: 1 });
  assert.equal(cell.rebuilt, 1);
  assert.doesNotMatch(cell.overlay, /q-pip/);
  paint(cell, { id: 'bronze_sword', qty: 1, q: 'fine' });   // a finer copy of the same sword: a new pip on the same picture
  assert.equal(cell.rebuilt, 1, 'the picture is kept');
  assert.match(cell.overlay, /class="q-pip q-fine"/);
  paint(cell, { id: 'bronze_sword', qty: 1, q: 'fine' });
  assert.equal(cell.rebuilt, 1, 'nothing changed, nothing written');
  assert.match(cell.overlay, /q-pip/);
  paint(cell, { id: 'coins', qty: 5 });
  assert.equal(cell.rebuilt, 2, 'another item draws its own picture');
  assert.match(cell.overlay, /class="qty/);
});

test('a redrawn Awards view swaps only the cards that changed', (t) => {
  const g = freshGame();
  const saved = Object.getOwnPropertyDescriptor(globalThis, 'document');
  t.after(() => { if (saved) Object.defineProperty(globalThis, 'document', saved); else delete globalThis.document; });
  const swaps = [];
  const swappable = (html) => ({ html, replaceWith(el) { swaps.push(el.html); } });
  const element = (tag) => ({ tag, parentNode: null, className: '', innerHTML: '', addEventListener() {},
    get nextSibling() { const k = this.parentNode?.children; return k ? k[k.indexOf(this) + 1] || null : null; } });
  globalThis.document = {
    createElement(tag) {
      const el = element(tag);
      if (tag === 'div') Object.defineProperty(el, 'innerHTML', { set(html) { el.firstElementChild = swappable(html); } });
      return el;
    },
  };
  let writes = 0, head = null, cells = [];
  const panel = {
    children: [],
    get firstChild() { return this.children[0] || null; },
    set innerHTML(html) {
      writes++;
      for (const c of this.children) c.parentNode = null;   // the old buttons go with it
      this.children = [];
      head = swappable('head');
      cells = (html.match(/class="ach-cell /g) || []).map(() => swappable('cell'));
    },
    insertBefore(n, ref) {
      n.parentNode = this;
      const i = ref ? this.children.indexOf(ref) : -1;
      this.children.splice(i < 0 ? this.children.length : i, 0, n);
    },
    append(n) { n.parentNode = this; this.children.push(n); },
    querySelectorAll: (sel) => (sel === '.ach-cell' ? cells : []),
    querySelector: (sel) => (sel === '.ach-head' ? head : null),
  };
  const ui = { game: g, el: { achievementPanel: panel }, _panelHidden: () => false, openBestiary() {} };
  const draw = () => UI.prototype.renderAchievementPanel.call(ui);
  draw();
  assert.equal(writes, 1);
  assert.equal(cells.length, ACHIEVEMENTS.length, 'a card per award');
  const buttons = [...panel.children];
  draw();
  assert.equal(writes, 1, 'a second draw keeps the cards');
  assert.deepEqual(swaps, [], 'nothing changed, nothing swapped');
  assert.deepEqual(panel.children, buttons, 'the Codex, Collection log and records buttons stay');
  const won = ACHIEVEMENTS.find((a) => !g.achievements.has(a.id));
  g.achievements.add(won.id);
  draw();
  assert.equal(writes, 1, 'winning an award does not rebuild the view');
  assert.ok(swaps.some((html) => html.startsWith('<div class="ach-head">') && html.includes(`Unlocked: ${g.achievements.size} /`)), 'the count');
  assert.ok(swaps.some((html) => html.includes('class="ach-cell done"') && html.includes(`data-achievement="${won.id}"`)), 'the won card');
  assert.ok(swaps.length < 5, `only a few cards change (${swaps.length})`);
});
