// An easier interface: the one notification lane (src/ui/notices.js and
// noticelane.js), short numbers, the quick-use slot's choice, the foldable
// Objectives, the Interact caption and the phone sheet's half / full snap.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { clearSave } from '../src/game/save.js';
import { shortNumber } from '../src/core/utils.js';
import { NoticeQueue, MAX_VISIBLE, MAX_QUEUED } from '../src/ui/notices.js';
import { NoticeLane } from '../src/ui/noticelane.js';
import { quickUseChoice, quickUse, healOf } from '../src/game/quickuse.js';
import { interactCaption, trackerHTML, loadTrackerFolded, saveTrackerFolded, loadTrackerSelection, TRACKER_KEY, sheetSnap, objectiveProgress, objectiveRowHTML, questTrackerRow } from '../src/ui/hudease.js';
import { UI } from '../src/ui/ui.js';
import { craftingRecipeKey, setCraftingProject } from '../src/game/craftingtracker.js';

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
function newGame() {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.ui = new Proxy({}, { get: () => () => {} });
  return game;
}
/** An empty pack (the starter kit cleared) with just these stacks. */
function packWith(game, stacks) {
  game.inventory.slots.fill(null);
  for (const [id, n] of stacks) game.inventory.add(id, n);
}

// ---------------- Short numbers ----------------
test('shortNumber: full digits under 10,000, then K / M / B, never rounding up', () => {
  assert.equal(shortNumber(0), '0');
  assert.equal(shortNumber(999), '999');
  assert.equal(shortNumber(9999), '9,999');
  assert.equal(shortNumber(10000), '10.0K');
  assert.equal(shortNumber(12345), '12.3K');
  assert.equal(shortNumber(14600), '14.6K', 'no floating-point slip to 14.5K');
  assert.equal(shortNumber(99999), '99.9K', 'rounds down: a coin count never looks bigger than it is');
  assert.equal(shortNumber(456789), '456K', 'no decimal from 100 of a unit up');
  assert.equal(shortNumber(999999), '999K');
  assert.equal(shortNumber(1200000), '1.2M');
  assert.equal(shortNumber(3456789), '3.4M');
  assert.equal(shortNumber(1e9), '1.0B');
  assert.equal(shortNumber(-25000), '-25.0K');
  assert.equal(shortNumber(NaN), '0');
  assert.equal(shortNumber('2500'), '2,500');
});

// ---------------- The notification queue ----------------
test('the lane shows two at a time, queues the rest and brings them in as cards expire', () => {
  const q = new NoticeQueue();
  for (let i = 1; i <= 4; i++) q.push({ html: `note ${i}`, ttl: 1000 }, 0);
  assert.equal(MAX_VISIBLE, 2);
  assert.deepEqual(q.visible().map((x) => x.html), ['note 1', 'note 2']);
  assert.equal(q.queued().length, 2);
  assert.equal(q.nextExpiry(), 1000);
  assert.equal(q.tick(999), false, 'nothing is due yet');
  assert.ok(q.tick(1000), 'the first two time out');
  assert.deepEqual(q.visible().map((x) => x.html), ['note 3', 'note 4']);
  assert.equal(q.visible()[0].shownAt, 1000, 'their clock starts when they show, not when they were queued');
  q.tick(2000);
  assert.equal(q.items.length, 0);
});

test('duplicates merge into one card with a count, and a repeat keeps it up longer', () => {
  const q = new NoticeQueue();
  q.push({ html: '<span class="big">Rare drop!</span>Dragon dagger', ttl: 1000 }, 0);
  const again = q.push({ html: '<span class="big">Rare drop!</span>Dragon dagger', ttl: 1000 }, 800);
  assert.equal(q.items.length, 1);
  assert.equal(again.count, 2);
  q.tick(1500);
  assert.equal(q.items.length, 1, 'the clock restarted at the repeat');
  // A waiting duplicate merges too, without jumping the queue.
  q.push({ html: 'a' }, 0); q.push({ html: 'b' }, 0); q.push({ html: 'b' }, 0);
  assert.equal(q.items.filter((x) => x.html === 'b').length, 1);
});

test('a boss warning takes the visible notice slot and leaves the earlier notice queued', () => {
  const q = new NoticeQueue({ max: 1 });
  const earlier = q.push({ kind: 'level', html: 'Ranged level up', priority: 1 }, 0);
  const warning = q.push({ kind: 'boss-warning', html: 'A boss is nearby', priority: 5 }, 10);
  assert.deepEqual(q.visible(), [warning]);
  assert.deepEqual(q.queued(), [earlier]);
  q.dismiss(warning.id, 20);
  assert.deepEqual(q.visible(), [earlier]);
});

test('tap to dismiss, tags clear only their own cards, and priority and the backlog cap', () => {
  const q = new NoticeQueue();
  const a = q.push({ html: 'Wave 1', tag: 'waves' }, 0);
  q.push({ html: 'Level up!' }, 0);
  q.push({ html: 'Queued' }, 0);
  assert.ok(q.dismissTag('waves', 10));
  assert.ok(!q.items.includes(a));
  assert.deepEqual(q.visible().map((x) => x.html), ['Level up!', 'Queued'], 'the next one comes in at once');
  assert.equal(q.dismissTag(null), false, 'untagged cards are never cleared by tag');
  q.dismiss(q.visible()[0].id, 20);
  assert.equal(q.items.length, 1);
  // A more urgent card waiting goes first.
  const p = new NoticeQueue({ max: 1 });
  p.push({ html: 'first' }, 0); p.push({ html: 'later' }, 0); p.push({ html: 'urgent', priority: 2 }, 0);
  p.dismiss(p.visible()[0].id, 1);
  assert.equal(p.visible()[0].html, 'urgent');
  // A flood keeps at most MAX_QUEUED waiting, dropping the oldest low-priority ones.
  const f = new NoticeQueue();
  for (let i = 0; i < 20; i++) f.push({ html: `drop ${i}`, priority: i === 3 ? 1 : 0 }, 0);
  assert.equal(f.queued().length, MAX_QUEUED);
  assert.ok(f.queued().some((x) => x.html === 'drop 3'), 'the important one survives the trim');
  assert.ok(f.queued().some((x) => x.html === 'drop 19'), 'the newest are kept');
});

test('game banners and tips go through the lane (headless: queue only)', () => {
  const g = newGame();
  const ui = { game: g, el: {} };
  g.ui = new Proxy(ui, { get: (t, k) => (k in t ? t[k] : typeof UI.prototype[k] === 'function' ? UI.prototype[k].bind(t) : () => {}) });
  g.banner('<span class="big">Golden hours</span>Woodcutting XP +50%');
  g.banner('<span class="big">Night hunt</span>+50% combat XP');
  g.banner('<span class="big">Golden hours</span>Woodcutting XP +50%');
  assert.ok(ui.lane instanceof NoticeLane);
  assert.equal(ui.lane.queue.items.length, 2, 'the repeat merged');
  // A tip takes its place in the same lane; "Don't show tips" turns them off.
  g.tipsOn = true;
  UI.prototype.showTip.call(ui, 'move');
  assert.ok(ui.lane.has('tip'));
  assert.ok(g.tipsSeen.has('move'), 'seen as soon as it shows');
  UI.prototype.tipsOff.call(ui);
  assert.equal(g.tipsOn, false);
  assert.ok(!ui.lane.has('tip'), 'the tip card goes at once');
});

// ---------------- Quick-use slot ----------------
test('quick use picks the food or healing potion that best fits the wound', () => {
  const g = newGame();
  g.skills.addXp('hitpoints', 200000);
  const max = g.maxHp();
  assert.ok(max >= 60, 'enough life for the heals to differ');
  packWith(g, [['kaya_toast', 4], ['chicken_rice', 2], ['healing_potion', 3], ['attack_potion', 5]]);
  const toast = healOf(g, 'kaya_toast'), rice = healOf(g, 'chicken_rice'), pot = healOf(g, 'healing_potion');
  assert.ok(toast < rice && rice < pot, `heals rise: ${toast} < ${rice} < ${pot}`);
  assert.equal(healOf(g, 'attack_potion'), 0, 'buff potions are not quick-use');
  // Full life: the smallest heal (nothing big is wasted).
  g.player.hp = max;
  assert.equal(quickUseChoice(g).id, 'kaya_toast');
  assert.equal(quickUseChoice(g).count, 4);
  // A middling wound: the smallest that covers it.
  g.player.hp = max - (toast + 1);
  assert.equal(quickUseChoice(g).id, rice >= toast + 1 ? 'chicken_rice' : 'healing_potion');
  // A wound nothing covers: the biggest heal, the potion, which it drinks.
  g.player.hp = 1;
  const c = quickUseChoice(g);
  assert.equal(c.id, 'healing_potion');
  assert.ok(c.drink);
  quickUse(g);
  assert.equal(g.inventory.count('healing_potion'), 2);
  assert.ok(g.player.hp > 1);
  // Nothing that heals: no choice, and the slot hides.
  packWith(g, [['attack_potion', 5]]);
  assert.equal(quickUseChoice(g), null);
  assert.equal(quickUse(g), null);
});

// ---------------- Objectives fold ----------------
test('the objectives fold to one line, remembered per viewer', () => {
  globalThis.localStorage = fakeStorage();
  const rows = ['<div class="trk-row">Wild Macaque 0/11</div>', '<div class="trk-row">Young Bandit 0/18</div>'];
  const open = trackerHTML(rows, false);
  assert.match(open, /class="trk-title trk-fold" aria-expanded="true"/);
  assert.ok(open.includes('Wild Macaque') && !open.includes('Young Bandit'));
  const folded = trackerHTML(rows, true);
  assert.match(folded, /ui-objective[\s\S]*>2 objectives</, 'counts both choices, under the map');
  assert.ok(!folded.includes('Wild Macaque'), 'one line only');
  assert.match(trackerHTML([rows[1]], true), /1 objective</);
  assert.equal(trackerHTML([], true), '');
  assert.equal(loadTrackerFolded(), false, 'open by default');
  saveTrackerFolded(true);
  assert.equal(localStorage.getItem(TRACKER_KEY), '1');
  assert.equal(loadTrackerFolded(), true);
  saveTrackerFolded(false);
  assert.equal(loadTrackerFolded(), false);
  // Storage that throws (a private window) never breaks the tracker.
  globalThis.localStorage = { getItem() { throw new Error('no'); }, setItem() { throw new Error('no'); } };
  assert.equal(loadTrackerFolded(), false);
  assert.doesNotThrow(() => saveTrackerFolded(true));
  assert.deepEqual(loadTrackerSelection(), new Set());
  globalThis.localStorage = fakeStorage();
});

test('the picker keeps multiple objectives visible with independent Go actions', () => {
  const g = newGame();
  const cls = new Set();
  let onClick = null;
  const el = { innerHTML: '', querySelector: () => null,
    classList: { toggle: (c, on) => (on ? cls.add(c) : cls.delete(c)), contains: (c) => cls.has(c) },
    addEventListener: (t, fn) => { if (t === 'click') onClick = fn; } };
  const pickerState = new Map();
  const body = {
    innerHTML: '',
    querySelectorAll() {
      return [...this.innerHTML.matchAll(/data-objective="([^"]+)"/g)].map(([, id]) => ({
        dataset: { objective: id },
        setAttribute: (name, value) => pickerState.set(`${id}:${name}`, value),
      }));
    },
  };
  let pickerOpen = false;
  const ui = Object.assign(Object.create(UI.prototype), {
    game: g, el: { tracker: el }, _trkPointer: () => '',
    openModal(_title, render) { pickerOpen = true; render(body); },
    closeModal() { pickerOpen = false; },
  });
  const rowIds = () => ui._trkVisible.map(({ id }) => id);
  const press = (selector) => onClick({ target: { closest: (s) => (s === selector ? {} : null) } });
  const choose = (id) => {
    const button = { dataset: { objective: id }, setAttribute() {} };
    body.onclick({ target: { closest: (s) => (s.includes('data-objective') && !s.includes('-done') ? button : null) } });
  };
  ui.renderTracker();
  assert.ok(!cls.has('hidden'), 'the starter bounties show');
  assert.ok(!cls.has('folded'));
  const [lead] = rowIds();
  const second = ui._trkObjectives.find(({ id }) => id.startsWith('bounty:') && id !== lead).id;
  assert.match(lead, /^bounty:/);
  assert.deepEqual(rowIds(), [lead], 'starts with one objective');
  press('.trk-more');
  assert.ok(pickerOpen);
  assert.equal(pickerState.get(`${lead}:aria-pressed`), 'true');
  assert.equal(pickerState.get(`${lead}:aria-disabled`), 'true');
  choose(second);
  assert.ok(pickerOpen, 'keep the picker open for more selections');
  assert.deepEqual(rowIds(), [lead, second]);
  assert.equal(pickerState.get(`${lead}:aria-disabled`), 'false');
  assert.equal(pickerState.get(`${second}:aria-pressed`), 'true');
  assert.deepEqual(loadTrackerSelection(), new Set([lead, second]));
  assert.ok(el.innerHTML.includes(`data-trk-id="${lead}"`) && el.innerHTML.includes(`data-trk-id="${second}"`));
  choose(lead);
  assert.deepEqual(rowIds(), [second], 'a selected objective can be removed');
  assert.equal(pickerState.get(`${lead}:aria-pressed`), 'false');
  choose(lead);

  const went = [];
  g.goToHunt = ({ npcId }) => went.push(npcId);
  for (const id of [lead, second]) {
    const wrapper = { dataset: { trkId: id } };
    const button = { closest: (s) => (s.includes('data-trk-id') ? wrapper : null) };
    onClick({ target: { closest: (s) => (s === '.trk-direct-go' ? button : button.closest(s)) } });
  }
  assert.deepEqual(went, [lead, second].map((id) => id.slice('bounty:'.length)));
  body.onclick({ target: { closest: (s) => (s.includes('data-objective-done') ? {} : null) } });
  assert.ok(!pickerOpen);
  let focusedRow = null;
  el.ownerDocument = { activeElement: {
    classList: { contains: (cls) => cls === 'trk-direct-go' },
    closest: () => ({ dataset: { trkId: second } }),
  } };
  el.contains = (node) => node === el.ownerDocument.activeElement;
  el.querySelectorAll = () => rowIds().map((id) => ({
    dataset: { trkId: id },
    querySelector: () => ({ focus: () => { focusedRow = id; } }),
  }));
  g.bounties.list.find(({ id }) => `bounty:${id}` === second).have++;
  ui.renderTracker();
  assert.equal(focusedRow, second, 'a progress redraw keeps keyboard focus on the same Go button');
  el.ownerDocument.activeElement = null;

  const expanded = rowIds();
  press('.trk-fold');
  assert.ok(cls.has('folded'));
  assert.match(el.innerHTML, /objectives?</);
  assert.equal(localStorage.getItem(TRACKER_KEY), '1', 'remembered');
  press('unrelated');
  assert.ok(cls.has('folded'), 'a tap elsewhere on it does nothing');
  press('.trk-fold');
  assert.deepEqual(rowIds(), expanded, 'unfolding restores both rows');

  g.bounties.list.find(({ id }) => `bounty:${id}` === lead).done = true;
  ui.renderTracker();
  assert.deepEqual(rowIds(), [second], 'completing one leaves the other in place');
  assert.deepEqual(loadTrackerSelection(), new Set([second]));
  press('.trk-more');
  choose(second);
  assert.deepEqual(rowIds(), [second], 'the picker cannot remove the last remaining objective');

  const key = craftingRecipeKey('crafting', 'pot', [{ id: 'clay' }]);
  assert.ok(setCraftingProject(g, { key, batches: 1 }));
  ui.renderTracker();
  assert.deepEqual(new Set(rowIds()), new Set([second, `craft:${key}`]), 'pinning a recipe adds a row without replacing other selections');
  const previous = rowIds();
  g.quests.pest_control.state = 'active';
  g.setPrimaryQuest('pest_control');
  ui.renderTracker();
  assert.deepEqual(rowIds(), ['quest:pest_control', ...previous]);
  assert.match(el.innerHTML, /Main · Pest Control/);
  press('.trk-more');
  assert.match(body.innerHTML, /<option value="pest_control" selected>Pest Control/);
  assert.equal(pickerState.get('quest:pest_control:aria-disabled'), 'true');
  assert.deepEqual(loadTrackerSelection(), new Set(previous), 'main selection is per save');
  g.setPrimaryQuest(null);
  ui.renderTracker();
  assert.deepEqual(rowIds(), previous);
});

test('the Objective card tiles wear painted stickers, each over its old glyph', () => {
  const g = newGame();
  g.chooseClass('rogue');   // goals (and so the Next step row) come with a class
  g.goldenSkills = () => [];
  g.assignSlayerTask();
  assert.ok(g.slayer.task, 'a Slayer task to show');
  assert.ok(setCraftingProject(g, { key: craftingRecipeKey('crafting', 'pot', [{ id: 'clay' }]), batches: 1 }), 'a pinned recipe to show');
  const el = { innerHTML: '', classList: { toggle() {} }, addEventListener() {} };
  const ui = { game: g, el: { tracker: el }, _paintTracker: UI.prototype._paintTracker, _trkPointer: () => '', openObjectivePicker() {} };
  UI.prototype.renderTracker.call(ui);
  const row = (kind) => ui._trkObjectives.find(({ id }) => id.startsWith(`${kind}:`))?.html || '';
  // The painting, then the glyph that shows only if it can't load (compact.css: .gl-art + .gl).
  const art = (name, glyph) => new RegExp(`assets/icons/${name}\\.webp"[^>]*onerror="this\\.remove\\(\\)" /><span class="gl" aria-hidden="true">${glyph}</span>`);
  assert.match(row('slayer'), art('skill-slayer', '&#9760;'), 'the Slayer mascot');
  assert.match(row('bounty'), art('ui-bounty', '&#9733;'), "the bounty board's job sheet");
  assert.match(row('craft'), art('skill-crafting', '&#9733;'), 'the Crafting mascot');
  // Next step (and a new player's "Your first quest" disc) points with the gold arrow.
  assert.match(row('next'), art('ui-aim-arrow', '&#10148;'), 'the gold arrow');
  assert.match(row('bounty'), /trk-ic trk-bounty/, 'the bounty keeps its gold tile');
});

test('an objective row reads as name, step, a mint meter and its count (the Objective card)', () => {
  assert.deepEqual(objectiveProgress('5/8 rats'), { step: '', count: '5/8 rats', amount: { have: 5, need: 8 } });
  assert.deepEqual(objectiveProgress('Lesson 4/6: Smithing — 0/3'), { step: 'Lesson 4/6: Smithing', count: '0/3', amount: { have: 0, need: 3 } });
  assert.deepEqual(objectiveProgress('Penance: 3/10 good karma'), { step: 'Penance', count: '3/10 good karma', amount: { have: 3, need: 10 } });
  assert.deepEqual(objectiveProgress('Talk to Aziz'), { step: 'Talk to Aziz', count: '', amount: null });
  const row = objectiveRowHTML({ ic: 'trk-bounty', art: '&#9733;', name: 'Toyol <b>', progress: '6/8', after: '<span class="trk-dist">9m</span>' });
  assert.equal((row.match(/class="trk-row[ "]/g) || []).length, 1, 'one row, as the tracker counts them');
  assert.match(row, /trk-ic trk-bounty/);
  assert.match(row, /Toyol &lt;b&gt;/, 'the name is escaped');
  assert.match(row, /class="trk-meter"[^>]*><i style="width:75%">/);
  assert.match(row, /class="trk-prog">6\/8</);
  assert.match(row, /class="trk-where"><span class="trk-dist">9m/, 'the pointer sits on the name line');
  assert.match(objectiveRowHTML({ name: 'Done', progress: '8/8 rats' }), /trk-prog done/, 'a met count turns mint');
  assert.doesNotMatch(objectiveRowHTML({ name: 'Talk', progress: 'Talk to Aziz' }), /trk-meter/, 'nothing to count, no meter');
  // A quest: its district's painting once visited, else the scroll; a hand-in marks it ready.
  const quest = { id: 'q', name: 'Pest Control', region: 'Kampong Glam' };
  const away = questTrackerRow({ zonesVisited: new Set() }, quest, '5/8 rats', { kind: 'npc', text: 'Kill rats' });
  assert.match(away, /ui-quest-unknown/);
  assert.doesNotMatch(away, /trk-ready/);
  const home = questTrackerRow({ zonesVisited: new Set(['Kampong Glam']) }, quest, '8/8 rats', { kind: 'npc', text: 'Hand in to Aziz' });
  assert.match(home, /assets\/world\//);
  assert.match(home, /trk-ready/);
  const rows = ['A', 'B', 'C'].map((name) => `<div class="trk-row">${name}</div>`);
  assert.match(trackerHTML(rows, false, { visible: rows.slice(0, 2) }), /class="trk-more[^"]*" data-more="1"/);
});

// ---------------- Interact caption ----------------
test('the Interact button always says what it will do, short enough to fit', () => {
  const obj = (label) => ({ kind: 'obj', ref: { def: { label } } });
  assert.deepEqual(interactCaption(['Chop down', 'Oak tree', 'woodcutting', false], obj('Oak')), ['Chop', 'Oak']);
  assert.deepEqual(interactCaption(['Mine', 'Copper rock', 'mining', false], obj('Copper')), ['Mine', 'Copper']);
  assert.deepEqual(interactCaption(['Talk to', 'Pest Control Officer Aziz'], { kind: 'npc' }), ['Talk to', 'Aziz']);
  assert.deepEqual(interactCaption(['Talk to', 'Auntie Mei'], { kind: 'npc' }), ['Talk to', 'Auntie Mei']);
  assert.deepEqual(interactCaption(['Take', 'Logs'], { kind: 'item' }), ['Take', 'Logs']);
  assert.deepEqual(interactCaption(['Mine', 'Iron rock (needs Mining 15)', 'mining', true], obj('Iron')), ['Needs', 'Mining 15']);
  assert.deepEqual(interactCaption(null), ['Interact', '']);
  // The real labels from the game read the same way.
  const g = newGame();
  g.skills.addXp('woodcutting', 1e6);
  const tree = g.world.objects.find((o) => o.def.type === 'tree' && o.def.label === 'Oak');
  assert.ok(tree, 'an oak in the world');
  assert.deepEqual(interactCaption(g._interactLabel({ kind: 'obj', ref: tree }), { kind: 'obj', ref: tree }), ['Chop', 'Oak']);
});

// ---------------- Phone sheet snap ----------------
test('the phone sheet snaps: up to full, down to half, further down folds', () => {
  assert.equal(sheetSnap({ full: false, dy: -60, h: 370 }), 'full');
  assert.equal(sheetSnap({ full: false, dy: -20, h: 370 }), null, 'a nudge stays put');
  assert.equal(sheetSnap({ full: false, dy: 90, h: 370 }), 'close');
  assert.equal(sheetSnap({ full: false, dy: 40, h: 370 }), null);
  assert.equal(sheetSnap({ full: true, dy: 90, h: 630 }), 'half');
  assert.equal(sheetSnap({ full: true, dy: 400, h: 630 }), 'close');
  assert.equal(sheetSnap({ full: true, dy: 10, h: 630 }), null);
});

test('dragging the panel handle up makes it full; folding it resets to half', async () => {
  const listeners = {};
  const classes = new Set();
  const mk = (name) => {
    const own = {};
    return {
      name, style: { height: '', width: '' }, classList: { contains: (c) => (name === 'handle' ? c === 'sheet-handle' : classes.has(c)), add: (c) => classes.add(c), remove: (c) => classes.delete(c), toggle: (c, on) => (on ? classes.add(c) : classes.delete(c)) },
      addEventListener: (t, fn) => { (own[t] ||= []).push(fn); listeners[name] = own; },
      fire: (t, e = {}) => (own[t] || []).forEach((fn) => fn({ type: t, target: { closest: () => null }, pointerId: 1, ...e })),
      setPointerCapture() {}, getBoundingClientRect: () => ({ height: 370 }), closest: () => null,
    };
  };
  const panel = mk('panel'), handle = mk('handle'), head = mk('head');
  panel.querySelector = (s) => (s === '.sheet-handle' ? handle : null);
  const prev = { document: globalThis.document, matchMedia: globalThis.matchMedia, window: globalThis.window };
  globalThis.window = mk('window');
  globalThis.document = { getElementById: () => null };
  globalThis.matchMedia = (q) => ({ matches: q.includes('(orientation: portrait)') });
  let folded = 0;
  try {
    // A snap goes through _setSheetSize (which also remembers each tab's size): here, just the class.
    UI.prototype._initSheets.call({ el: { sidepanel: panel, panelHead: head, modalTitle: null }, _collapseApply: { panel: () => { folded++; } },
      _setSheetSize: (full) => panel.classList.toggle('sheet-full', full) });
    handle.fire('pointerdown', { clientX: 10, clientY: 400 });
    handle.fire('pointermove', { clientX: 10, clientY: 300 });
    assert.equal(panel.style.height, '470px', 'the sheet grows with the finger');
    handle.fire('pointerup');
    assert.ok(classes.has('sheet-full'), 'snapped full');
    assert.equal(panel.style.height, '', 'the stylesheet takes over again');
    handle.fire('pointerdown', { clientX: 10, clientY: 300 });
    handle.fire('pointermove', { clientX: 10, clientY: 380 });
    handle.fire('pointerup');
    assert.ok(!classes.has('sheet-full'), 'down a little: back to half');
    assert.equal(folded, 0);
    handle.fire('pointerdown', { clientX: 10, clientY: 300 });
    handle.fire('pointermove', { clientX: 10, clientY: 400 });
    handle.fire('pointerup');
    assert.equal(folded, 1, 'further down from half folds it');
  } finally { Object.assign(globalThis, prev); }
});
