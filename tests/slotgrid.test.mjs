// The bank's slots are kept between redraws (src/ui/slotgrid.js): a withdraw
// swaps only the slots that changed instead of rebuilding hundreds of them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bagPositions, deferSlotArt, keyedSlots, patchParts, placeSlots, rememberViewportRows, showViewportRows } from '../src/ui/slotgrid.js';

test('a long Bag keeps only the requested range and the buttons needed for focus and a press', () => {
  const slots = Array.from({ length: 2000 }, (_, i) => ({ id: String(i) }));
  const order = slots.map((_, i) => i).filter(i => i % 2);
  slots[1] = slots[15] = slots[19] = slots[1999] = null;
  const positions = bagPositions(order, slots, 510, 514, 8, 42);
  assert.deepEqual(positions, [1, 6, 8, 10, 42, 510, 511, 512, 513, 998]);
  assert.deepEqual(positions.map(i => order[i]), [3, 13, 17, 21, 85, 1021, 1023, 1025, 1027, 1997]);
  assert.deepEqual(bagPositions(order, slots, 6, 11, 8, 8), [1, 6, 7, 8, 9, 10, 998]);
  assert.deepEqual(bagPositions([], [], 0, 0, -1, -1), []);
});

// Just enough of a DOM element for the grid: children in order, with moves counted.
class Node_ {
  constructor(name) { this.name = name; this.parent = null; }
  get parentNode() { return this.parent; }
  get nextSibling() { const k = this.parent?.kids; return k ? k[k.indexOf(this) + 1] || null : null; }
  remove() { if (this.parent) { this.parent.kids.splice(this.parent.kids.indexOf(this), 1); this.parent.moves++; this.parent = null; } }
}
class Grid {
  constructor() { this.kids = []; this.moves = 0; }
  get firstChild() { return this.kids[0] || null; }
  insertBefore(n, ref) {
    if (n.parent) n.remove();
    const i = ref ? this.kids.indexOf(ref) : this.kids.length;
    this.kids.splice(i, 0, n); n.parent = this; this.moves++;
  }
  names() { return this.kids.map((k) => k.name).join(','); }
}

test('a slot is made once per key and kept until a prune finds it unused', () => {
  const slots = keyedSlots();
  let made = 0;
  const make = (k) => () => { made++; return new Node_(k); };
  const a = slots.get('a', make('a')), b = slots.get('b', make('b'));
  slots.prune();
  assert.equal(slots.get('a', make('a')), a, 'the same element comes back');
  assert.equal(made, 2);
  slots.prune();                       // b wasn't asked for this time
  assert.notEqual(slots.get('b', make('b')), b, 'a forgotten slot is made afresh');
  assert.equal(made, 3);
});

test('placing slots moves only what changed, in order', () => {
  const grid = new Grid();
  const [a, b, c, d, b2] = ['a', 'b', 'c', 'd', 'b2'].map((n) => new Node_(n));
  placeSlots(grid, [a, b, c]);
  assert.equal(grid.names(), 'a,b,c');
  grid.moves = 0;
  placeSlots(grid, [a, b, c]);
  assert.equal(grid.moves, 0, 'an unchanged bank touches nothing');
  placeSlots(grid, [a, b2, c]);         // b's amount changed
  assert.equal(grid.names(), 'a,b2,c');
  assert.equal(grid.moves, 2, 'one out, one in');
  grid.moves = 0;
  placeSlots(grid, [a, c]);             // withdrawn completely
  assert.equal(grid.names(), 'a,c');
  assert.equal(grid.moves, 1);
  placeSlots(grid, [d, a, c]);          // a new item at the front
  assert.equal(grid.names(), 'd,a,c');
  placeSlots(grid, []);
  assert.equal(grid.names(), '');
});

test('large lists hydrate artwork near the viewport and on focus, keeping all row shells', (t) => {
  const listeners = new Map(), watching = new Set();
  const scope = {}, ownerDocument = { activeElement: null };
  let attached = true, notify, mutate;
  const root = { ownerDocument, contains: (node) => attached && node === scope, addEventListener: (type, fn) => listeners.set(type, fn) };
  const Intersection = globalThis.IntersectionObserver, Mutation = globalThis.MutationObserver;
  globalThis.IntersectionObserver = class {
    constructor(callback, options) { assert.equal(options.root, root); notify = callback; }
    observe(row) { watching.add(row); }
    unobserve(row) { watching.delete(row); }
  };
  globalThis.MutationObserver = class {
    constructor(callback) { mutate = callback; }
    observe() {}
  };
  t.after(() => {
    if (Intersection) globalThis.IntersectionObserver = Intersection; else delete globalThis.IntersectionObserver;
    if (Mutation) globalThis.MutationObserver = Mutation; else delete globalThis.MutationObserver;
  });
  const painted = new Set();
  const rows = Array.from({ length: 50 }, (_, index) => ({ index, parentElement: root }));
  for (const row of rows) deferSlotArt(row, (show) => show ? painted.add(row) : painted.delete(row));
  showViewportRows(root, scope, rows);
  assert.equal(watching.size, 50);
  assert.equal(painted.size, 0, 'mounting the list does not build offscreen artwork');
  notify([{ target: rows[0], isIntersecting: true }, { target: rows[25], isIntersecting: false }]);
  assert.deepEqual([...painted], [rows[0]]);
  ownerDocument.activeElement = rows[49];
  listeners.get('focusin')({ target: rows[49] });
  assert.ok(painted.has(rows[49]), 'keyboard focus immediately paints the original row');
  notify([{ target: rows[0], isIntersecting: false }, { target: rows[24], isIntersecting: true }]);
  assert.deepEqual([...painted], [rows[49], rows[24]]);
  ownerDocument.activeElement = null;
  listeners.get('focusout')({ target: rows[49] });
  assert.deepEqual([...painted], [rows[24]], 'a row that lost offscreen focus can free its artwork');
  assert.equal(rows[0].index, 0, 'scrolling does not recycle game slot identities');
  const back = rememberViewportRows(root);
  attached = false;
  mutate();
  assert.equal(watching.size, 0, 'closing the old panel clears its observers');
  assert.equal(painted.size, 0);
  back();
  assert.equal(watching.size, 0, 'the old panel only resumes after its nodes are attached');
  attached = true;
  back();
  assert.equal(watching.size, 50, 'Back observes the exact restored row shells again');
  notify([{ target: rows[24], isIntersecting: true }]);
  assert.deepEqual([...painted], [rows[24]], 'the restored viewport paints without requiring a click or focus');
});

test('a list drawn in markup pieces makes again only the pieces that changed, in order', () => {
  const box = new Grid();
  let made = [];
  const make = (html) => { made.push(html); return [new Node_(html)]; };
  let { kept, fresh } = patchParts(box, ['head', '', 'card-a', 'card-b', 'foot'], null, make);
  assert.equal(box.names(), 'head,card-a,card-b,foot', 'an empty piece makes nothing');
  assert.equal(fresh.length, 4);
  made = []; box.moves = 0;
  ({ kept, fresh } = patchParts(box, ['head', 'card-a', 'card-b', 'foot'], kept, make));
  assert.deepEqual(made, [], 'an unchanged journal makes nothing');
  assert.equal(fresh.length, 0);
  assert.equal(box.moves, 0, 'and moves nothing');
  const cardA = box.kids[1];
  ({ kept, fresh } = patchParts(box, ['head', 'card-a', 'card-b 2/5', 'card-c', 'foot'], kept, make));
  assert.deepEqual(made, ['card-b 2/5', 'card-c'], 'only the changed and new cards are made');
  assert.deepEqual(fresh.map((p) => p.html), ['card-b 2/5', 'card-c'], 'and only they are handed back to wire up');
  assert.equal(box.names(), 'head,card-a,card-b 2/5,card-c,foot');
  assert.equal(box.kids[1], cardA, 'a kept card is the very same node');
  // A piece taken out from elsewhere is made again rather than trusted.
  box.kids[0].remove();
  made = [];
  ({ kept } = patchParts(box, ['head', 'card-a', 'card-b 2/5', 'card-c', 'foot'], kept, make));
  assert.deepEqual(made, ['head']);
  assert.equal(box.names(), 'head,card-a,card-b 2/5,card-c,foot');
});

test('rows whose tab is hidden keep their artwork; scrolled out of view they let it go', (t) => {
  const watching = new Set(), ownerDocument = { activeElement: null }, scope = {};
  let notify;
  const root = { ownerDocument, contains: (node) => node === scope, addEventListener() {} };
  const Intersection = globalThis.IntersectionObserver, Mutation = globalThis.MutationObserver;
  globalThis.IntersectionObserver = class {
    constructor(callback) { notify = callback; }
    observe(row) { watching.add(row); }
    unobserve(row) { watching.delete(row); }
  };
  globalThis.MutationObserver = class { observe() {} };
  t.after(() => {
    if (Intersection) globalThis.IntersectionObserver = Intersection; else delete globalThis.IntersectionObserver;
    if (Mutation) globalThis.MutationObserver = Mutation; else delete globalThis.MutationObserver;
  });
  const painted = new Set();
  let calls = 0;
  const rows = Array.from({ length: 30 }, (_, index) => ({ index }));
  for (const row of rows) deferSlotArt(row, (show) => { calls++; if (show) painted.add(row); else painted.delete(row); });
  showViewportRows(root, scope, rows);
  assert.equal(watching.size, 30);
  const box = (size) => ({ width: size, height: size });
  notify(rows.slice(0, 12).map((target) => ({ target, isIntersecting: true, boundingClientRect: box(52) })));
  assert.equal(painted.size, 12);
  calls = 0;
  // Another tab is chosen (or the panel folds): no row is drawn, each reports an empty box.
  notify(rows.map((target) => ({ target, isIntersecting: false, boundingClientRect: box(0) })));
  assert.equal(calls, 0, 'nothing is emptied while the tab is away, so nothing is rebuilt on its return');
  assert.equal(painted.size, 12);
  // Scrolled out of view, a row still has a real box and lets its artwork go.
  notify([{ target: rows[0], isIntersecting: false, boundingClientRect: box(52) }]);
  assert.ok(!painted.has(rows[0]));
  assert.equal(painted.size, 11);
});
