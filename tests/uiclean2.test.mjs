// UI clean-up, round 2: Settings in grouped cards of switch rows, a shorter
// phone sheet (the Bag opens full), the inventory controls, the quick actions
// grid, the Monster Codex opening on what
// you have met, dialogue farewells, bank pins only where chosen, one sticker
// family for banners and toasts, and one close button. Headless: a small
// stand-in DOM where a method builds elements, the CSS checked as text.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { Game } from '../src/game/game.js';
import { clearSave } from '../src/game/save.js';
import { UI, farewellSplit } from '../src/ui/ui.js';
import { codexListHTML, defaultCodexState, activeFilterCount } from '../src/ui/codexui.js';
import { markKept } from '../src/ui/bankkeepui.js';
import { toggleKeep } from '../src/game/bankkeep.js';
import { qbLabel } from '../src/ui/quickbar.js';
import { cardHTML } from '../src/ui/noticelane.js';
import { PanelSizer } from '../src/ui/panelsize.js';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const strip = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
function newGame() {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g = new Game();
  g.start();
  g.chooseStartingStyle('melee');
  g.ui = new Proxy({}, { get: () => () => {} });
  return g;
}
/** A UI stand-in: the real methods, no-ops for everything else. */
function uiFor(g, el = {}, own = {}) {
  const t = { game: g, el, ...own };
  return new Proxy(t, { get: (o, k) => (k in o ? o[k] : typeof UI.prototype[k] === 'function' ? UI.prototype[k].bind(o) : () => {}) });
}

// A small element: children, classes, attributes, listeners, and a
// querySelector that hands back one child per selector (made on first ask).
function el(tag = 'div') {
  const cls = new Set();
  const e = {
    tag, children: [], parentNode: null, attrs: {}, on: {}, sub: {}, title: '', hidden: false, dataset: {}, _text: '',
    get className() { return [...cls].join(' '); },
    set className(v) { cls.clear(); String(v).split(/\s+/).filter(Boolean).forEach((c) => cls.add(c)); },
    classList: {
      add: (...c) => c.forEach((x) => cls.add(x)), remove: (...c) => c.forEach((x) => cls.delete(x)), contains: (c) => cls.has(c),
      toggle: (c, on) => { const want = on === undefined ? !cls.has(c) : !!on; if (want) cls.add(c); else cls.delete(c); return want; },
    },
    get textContent() { return this._text; }, set textContent(v) { this._text = String(v); },
    set innerHTML(v) { this._html = v; if (v === '') this.children = []; }, get innerHTML() { return this._html || ''; },
    appendChild(c) { c.parentNode?.children && (c.parentNode.children = c.parentNode.children.filter((x) => x !== c)); c.parentNode = this; this.children.push(c); return c; },
    insertBefore(c, ref) { c.parentNode = this; const i = this.children.indexOf(ref); this.children.splice(i < 0 ? this.children.length : i, 0, c); return c; },
    before(c) { const p = this.parentNode; if (!p) return; c.parentNode?.children && (c.parentNode.children = c.parentNode.children.filter((x) => x !== c)); c.parentNode = p; p.children.splice(p.children.indexOf(this), 0, c); },
    setAttribute(k, v) { this.attrs[k] = String(v); }, getAttribute(k) { return this.attrs[k]; },
    removeAttribute(k) { delete this.attrs[k]; },
    addEventListener(t, fn) { (this.on[t] ||= []).push(fn); },
    click() { for (const fn of this.on.click || []) fn({ target: this }); },
    querySelector(sel) { return (this.sub[sel] ||= el()); },
    querySelectorAll() { return []; },
    get firstChild() { return this.children[0] || null; },
    get nextSibling() { const p = this.parentNode; return p ? p.children[p.children.indexOf(this) + 1] || null : null; },
    remove() { const p = this.parentNode; if (p) { p.children = p.children.filter((x) => x !== this); this.parentNode = null; } },
    replaceChildren(...c) { this.children = []; c.forEach((x) => this.appendChild(x)); },
  };
  return e;
}
const walk = (n, out = []) => { out.push(n); for (const c of n.children) walk(c, out); return out; };

// ---------------- Settings ----------------
test('Settings: grouped cards of label + switch rows; every switch still works', () => {
  const g = newGame();
  g.audio = { muted: false, musicOn: true, ambienceOn: true, volume: 1, sfxVolume: 1, musicVolume: 1,
    unlock() {}, toggle() { this.muted = !this.muted; return this.muted; }, toggleMusic() { this.musicOn = !this.musicOn; return this.musicOn; },
    toggleAmbience() { this.ambienceOn = !this.ambienceOn; return this.ambienceOn; } };
  const had = Object.getOwnPropertyDescriptor(globalThis, 'document');
  globalThis.document = { createElement: el };
  try {
    const panel = el();
    const ui = uiFor(g, { settings: panel }, { controller: null, updateDayNight() {}, _minimalHudTick() {}, _now: () => 0, lane: { dismissKind() {} }, perfOn: false, setPerf(on) { this.perfOn = on; }, panelSize: new PanelSizer(null, null) });
    // Keep downloads offline in this DOM stand-in, but exercise the real
    // search result and navigation without activating a control.
    const pack = el('section');
    let refreshes = 0;
    pack.refresh = () => { refreshes++; };
    ui._contentPackSettings = pack;
    UI.prototype._buildSettingsPanel.call(ui);
    const groups = panel.children.filter((c) => c.classList.contains('set-group'));
    assert.deepEqual(groups.map((x) => x.children[0].textContent), ['Account', 'Sound', 'Display', 'Gameplay', 'Help']);
    const jump = panel.children.find((c) => c.classList.contains('set-jump'));
    assert.deepEqual(jump.children.map((c) => c.textContent), groups.map((c) => c.children[0].textContent));
    const heading = groups[2].children[0];
    const jumped = [];
    heading.style = {}; jump.offsetHeight = 40;
    heading.focus = (opts) => jumped.push(opts.preventScroll);
    heading.scrollIntoView = (opts) => jumped.push(opts.block);
    jump.children[2].click();
    assert.deepEqual(jumped, [true, 'start']);
    assert.equal(heading.style.scrollMarginBlockStart, '46px');
    assert.equal(refreshes, 1);
    assert.deepEqual(groups[2].children.filter((c) => c.className === 'set-subheading').map((c) => c.textContent),
      ['Graphics & camera', 'HUD & reading', 'Effects & motion', 'Downloads']);
    assert.equal(ui.settingCommands.filter((e) => e.id === 'Touch layout').length, 1);
    const moves = [];
    pack.style = {};
    pack.querySelector('input, [aria-checked="true"], #set-pack-title').focus = () => moves.push('title');
    pack.scrollIntoView = (opts) => moves.push(opts.block);
    panel.sub['.set-jump'] = jump;
    ui.showPanelView = (view) => moves.push(view);
    ui.modal = null;
    ui._setPage = 'Sound';
    assert.equal(UI.prototype.revealSetting.call(ui, 'Downloadable content pack'), true);
    assert.equal(ui._setPage, 'Display');
    assert.equal(groups[2].hidden, false);
    assert.deepEqual(moves, ['settings', 'title', 'center']);
    assert.equal(UI.prototype.revealSetting.call(ui, 'Unknown'), false);
    const sound = groups[1];
    assert.deepEqual(sound.children.filter((c) => c.className === 'set-slider').length, 3, 'the three volume sliders sit together in Sound');
    assert.ok(groups.every((x, i) => i === 1 || !x.children.some((c) => c.className === 'set-slider')));
    const rows = walk(panel).filter((n) => n.classList.contains('set-row'));
    const row = (label) => rows.find((r) => r.querySelector('.set-lbl').textContent === label);
    // Each switch: a role="switch" with aria-checked, its title the old pill's words.
    const sw = row('Sound');
    assert.equal(sw.attrs.role, 'switch');
    assert.equal(sw.attrs['aria-checked'], 'true');
    assert.equal(sw.title, 'Sound: On');
    sw.click();
    assert.equal(g.audio.muted, true);
    assert.equal(sw.attrs['aria-checked'], 'false');
    assert.equal(sw.title, 'Sound: Off');
    for (const [label, read] of [['Minimal HUD', () => !!g.minimalHud], ['Colour-blind friendly', () => !!g.colourBlind],
      ['Reduce motion', () => !!g.reduceMotion], ['Screen shake', () => g.screenShake !== false], ['Tips', () => g.tipsOn !== false],
      ['Tap outside a window to close it', () => g.tapClose !== false], ['Show performance', () => !!ui.perfOn], ['Music', () => g.audio.musicOn]]) {
      const r = row(label);
      assert.ok(r, `${label} has a row`);
      const was = read();
      r.click();
      assert.equal(read(), !was, `${label} flips`);
      assert.equal(r.classList.contains('on'), !was, `${label} shows it`);
    }
    // Camera angle: Gentle / Deep / Deeper side by side, Deep lit to begin
    // with; a tap picks one, and the row fades while Depth view is off.
    const angle = rows.find((r) => r.classList.contains('set-seg'));
    assert.equal(angle.children[0].textContent, 'Camera angle');
    const segs = angle.children[1].children;
    assert.deepEqual(segs.map((b) => b.textContent), ['Gentle', 'Deep', 'Deeper']);
    assert.deepEqual(segs.map((b) => b.attrs['aria-checked']), ['false', 'true', 'false']);
    segs[2].click();
    assert.equal(g.cameraAngle, 'deeper');
    assert.ok(segs[2].classList.contains('on') && !segs[1].classList.contains('on'));
    assert.ok(!angle.classList.contains('off'));
    row('Depth view').click();
    assert.equal(g.depthView, false);
    assert.ok(angle.classList.contains('off'), 'faded with Depth view off');
    row('Depth view').click();
    assert.ok(!angle.classList.contains('off'));
    // The few-choice rows show their value on a chip and move on with a tap.
    const labels = row('World labels');
    assert.ok(labels.classList.contains('set-cycle'));
    const before = labels.querySelector('.set-val').textContent;
    labels.click();
    assert.notEqual(labels.querySelector('.set-val').textContent, before);
    // The side panel sizes itself to the device (no size chip any more), and the
    // Bigger menu text switch stays (off unless chosen).
    assert.ok(!rows.some((r) => r.querySelector('.set-lbl').textContent === 'Side panel size'), 'no size choice');
    assert.ok(!rows.some((r) => r.querySelector('.set-lbl').textContent === 'Larger text in menus'), 'renamed');
    const bigText = row('Bigger menu text');
    assert.equal(bigText.attrs.role, 'switch');
    assert.equal(bigText.attrs['aria-checked'], 'false', 'off by default');
    bigText.click();
    assert.equal(ui.panelSize.bigText, true);
    assert.equal(bigText.attrs['aria-checked'], 'true');
    // Round 1's entries are kept: postcard mode and the time of day, in Display.
    const display = groups[2];
    assert.ok(display.children.some((c) => /^Postcard mode/.test(c.textContent)));
    assert.ok(display.children.some((c) => c.className === 'set-clock'));
    // A tip card's "Don't show tips" turns the Tips switch off where it shows.
    g.tipsOn = true; ui._tipsBtn.refresh();
    UI.prototype.tipsOff.call(ui);
    assert.equal(row('Tips').attrs['aria-checked'], 'false');
  } finally { if (had) Object.defineProperty(globalThis, 'document', had); else delete globalThis.document; }
  const css = strip(read('styles/compact.css'));
  assert.match(css, /#settings-panel \.set-row\.on \.ab-switch \{ background: var\(--aw-accent/);
});

// ---------------- Phone sheet ----------------
test('the phone sheet opens the Bag, worn gear and Skills at full height', () => {
  const g = newGame();
  const panel = el();
  panel.classList.add('compact-ui');
  const ui = uiFor(g, { sidepanel: panel });
  ui._panelView = 'inventory';
  UI.prototype._fullForBag.call(ui);
  assert.ok(panel.classList.contains('sheet-full'), 'Bag: full');
  panel.classList.remove('sheet-full');
  ui._panelView = 'equipment';
  UI.prototype._fullForBag.call(ui);
  assert.ok(panel.classList.contains('sheet-full'), 'Gear: full');
  panel.classList.remove('sheet-full');
  ui._panelView = 'skills';
  UI.prototype._fullForBag.call(ui);
  assert.ok(panel.classList.contains('sheet-full'), 'Skills: full (at half it showed about three skills)');
  panel.classList.remove('sheet-full');
  // #1196 gave the Combat and Quest lists the full height too.
  ui._panelView = 'combat';
  UI.prototype._fullForBag.call(ui);
  assert.ok(panel.classList.contains('sheet-full'), 'Combat: full');
  panel.classList.remove('sheet-full');
  ui._panelView = 'settings';
  UI.prototype._fullForBag.call(ui);
  assert.ok(!panel.classList.contains('sheet-full'), 'Settings: half, as before');
  ui._panelView = 'inventory';
  panel.classList.add('collapsed');
  UI.prototype._fullForBag.call(ui);
  assert.ok(!panel.classList.contains('sheet-full'), 'never while folded');
  panel.classList.remove('collapsed', 'compact-ui');
  UI.prototype._fullForBag.call(ui);
  assert.ok(!panel.classList.contains('sheet-full'), 'desktop: no snap');

  const css = strip(read('styles/compact.css'));
  assert.match(css, /#sidepanel:not\(\.collapsed\) #panel-collapse \{ width: 44px; height: 44px; \}/, 'the sheet has a full-sized close button');
  assert.match(css, /#sidepanel\.sheet-full:not\(\.collapsed\) \{ height: auto; \}/, 'the Bag fits its contents');
  const html = read('index.html');
  // (The bar shares the panels' search-bar styling, class "panel-tools".)
  assert.match(html, /data-view="inventory">\s*<div id="inventory-bar"[^>]*>[\s\S]*?id="inv-search"[\s\S]*?id="inv-filter"/);
});

test('Bag search and categories compose while keeping the original slot actions', () => {
  const g = newGame(), grid = el(), search = el('input'), filter = el('select'), empty = el('p');
  const byId = { 'inv-search': search, 'inv-filter': filter, 'inventory-empty': empty };
  search.value = ''; filter.value = 'all';
  // The bar adds a Favourites choice to the category list (#1087).
  const choices = [];
  filter.add = (option, at) => choices.splice(at, 0, option);
  g.inventory.slots = [{ id: 'bronze_axe', qty: 1, q: 'fine' }, { id: 'coins', qty: 650 }, { id: 'cooked_chicken', qty: 3 }, null];
  let used = null;
  // The real Bag methods (the cells are mounted by _mountInventory since the
  // Bag redraw work); anything else the stand-in lacks reads as absent.
  const ui = new Proxy({ game: g, el: { inventory: grid }, _dropTips() {}, _tip() {}, _invDefault(i) { used = i; } },
    { get: (o, k) => (k in o ? o[k] : typeof UI.prototype[k] === 'function' ? UI.prototype[k] : undefined) });
  const had = Object.getOwnPropertyDescriptor(globalThis, 'document'), hadOption = globalThis.Option;
  globalThis.document = { getElementById: (id) => byId[id] || null, createElement: el };
  globalThis.Option = function Option(text, value) { this.text = text; this.value = value; };
  try {
    ui.renderInventory();
    assert.deepEqual(choices.map((o) => o.value), ['favourites']);
    const [axe, coins, food, free] = grid.children;
    assert.ok(axe.tag === 'button' && axe.type === 'button' && !axe.disabled && free.disabled);
    assert.match(coins.getAttribute('aria-label'), /coins, 650/i);
    const visible = () => grid.children.filter((c) => !c.hidden);
    search.value = '  AXE   fine '; search.on.input[0]();
    assert.deepEqual(visible(), [axe]);
    filter.value = 'food'; filter.on.change[0]();
    assert.equal(visible().length, 0);
    assert.equal(empty.hidden, false);
    assert.match(empty.textContent, /No items match/);
    let focused = false;
    search.focus = () => { focused = true; };
    const clear = empty.children.find((button) => button.textContent === 'Clear all filters');
    clear.click();
    assert.ok(focused && empty.hidden);
    assert.equal(search.value, '');
    assert.equal(filter.value, 'all');
    assert.deepEqual(visible(), [axe, coins, food, free]);
    filter.value = 'food'; filter.on.change[0]();
    assert.deepEqual(visible(), [food]);
    food.click(); assert.equal(used, 2, 'uses the underlying bag position');
    filter.value = 'other'; filter.on.change[0]();
    assert.deepEqual(visible(), [coins]);
    assert.ok(empty.hidden);
  } finally {
    if (had) Object.defineProperty(globalThis, 'document', had); else delete globalThis.document;
    if (hadOption === undefined) delete globalThis.Option; else globalThis.Option = hadOption;
  }
});

test('item actions open inside the viewport and return keyboard focus to the Bag', () => {
  const menu = el(), opener = el('button'), focus = [];
  menu.style = {}; menu.offsetWidth = 200; menu.offsetHeight = 180;
  menu.classList.add('hidden');
  opener.isConnected = true;
  opener.focus = () => focus.push('slot');
  menu.querySelector = () => ({ focus: () => focus.push('action') });
  const ui = { el: { contextMenu: menu }, _dropTips() {}, hideContextMenu: UI.prototype.hideContextMenu, _placeItemPopup: UI.prototype._placeItemPopup };
  const doc = globalThis.document, win = globalThis.window;
  globalThis.document = { createElement: el }; globalThis.window = { innerWidth: 320, innerHeight: 240 };
  try {
    let used = false;
    UI.prototype.showContextMenu.call(ui, 315, 239, [{ label: 'Examine', fn: () => { used = true; } }], 'Coins', opener);
    assert.match(menu.innerHTML, /ctx-title">Coins/);
    assert.equal(menu.children[0].tag, 'button');
    assert.deepEqual(menu.style, { left: '116px', top: '56px' });
    menu.children[0].click();
    assert.ok(used && menu.classList.contains('hidden'));
    assert.deepEqual(focus, ['action', 'slot']);
  } finally {
    if (doc === undefined) delete globalThis.document; else globalThis.document = doc;
    if (win === undefined) delete globalThis.window; else globalThis.window = win;
  }
});

// ---------------- Quick actions ----------------
test('quick actions open a labelled grid on desktop and phone', () => {
  assert.equal(qbLabel('Eat <best>'), '<span class="qb-lbl" aria-hidden="true">Eat &lt;best&gt;</span>');
  const src = read('src/ui/quickbar.js');
  assert.match(src, /aria-controls="quick-actions"/);
  assert.match(src, /!el\.contains\(e\.target\)\) this\._setOpen\(false\)/, 'a tap elsewhere folds it');
  const css = strip(read('styles/compact.css'));
  assert.match(css, /#quickbar \.qb-pop \{ display: none; \}/, 'the shortcuts are folded by default');
  assert.match(read('styles/hud-desktop.css'), /#quickbar\.open \.qb-pop \{[^}]*bottom: calc\(100% \+ 8px\);[^}]*display: grid/, 'desktop: the grid opens above the dock');
  assert.match(css, /#quickbar\.open \.qb-pop \{[^}]*position: absolute; top: calc\(100% \+ 8px\); right: -4px;[^}]*grid-template-columns: repeat\(2, 60px\)/, 'phone: two columns under the button, at the right edge');
});

// ---------------- Monster Codex ----------------
test('the Monster Codex opens on what you have met, with a friendly word while that is nothing', () => {
  const g = newGame();
  g.kills = {};
  const st = defaultCodexState();
  assert.equal(st.disc, 'seen');
  assert.equal(activeFilterCount(st), 0);
  const empty = codexListHTML(g, st);
  assert.match(empty, /class="cx-empty"/);
  assert.match(empty, /ui-monster-journal\.webp"[^>]*alt=""/);
  assert.match(empty, /cx-show-unseen/);
  assert.doesNotMatch(empty, /cx-row/, 'no wall of silhouettes');
  // A search or a filter that finds nothing says so plainly instead.
  assert.match(codexListHTML(g, { ...st, search: 'zzz' }), /No creatures match/);
  assert.equal(activeFilterCount({ ...st, region: 'Bukit Timah', minLevel: 3 }), 2);
  assert.equal(activeFilterCount({ ...st, disc: 'all' }), 1);
  g.kills = { chicken: 2 };
  const one = codexListHTML(g, st);
  assert.equal((one.match(/class="cx-row[ "]/g) || []).length, 1, 'the one met');
  const src = read('src/ui/codexui.js');
  assert.match(src, /body\.appendChild\(search\);/, 'the search on its own row');
  assert.match(src, /cx-filter-chip/);
});

// ---------------- Dialogue ----------------
test('a dialogue keeps its farewell apart, as a small button', () => {
  const ask = { label: 'Where am I?', next: 'where' }, bye = { label: 'Goodbye.', next: 'end' };
  assert.deepEqual(farewellSplit([ask, bye]), { main: [ask], bye });
  assert.deepEqual(farewellSplit([ask, { label: 'Leave.' }]).bye, { label: 'Leave.' }, 'no next ends it too');
  assert.equal(farewellSplit([bye]).bye, null, 'a lone farewell stays the one choice');
  const act = { label: 'Any skilling contracts today?', next: 'end', action: 'skillContracts' };
  assert.equal(farewellSplit([ask, act]).bye, null, 'a choice that does something is not a farewell');
  assert.equal(farewellSplit([bye, ask]).bye, null, 'only the last one');
  const src = read('src/ui/dialogueui.js');
  assert.match(src, /createElement\('button'\)/);
  assert.match(src, /isBye \? 'dlg-bye' : 'dialogue-option'/);
});

test('the Crying kid opens his dialogue and accepts a choice with his borrowed portrait', () => {
  const game = newGame(), kid = game.npcs.find((n) => n.def.moral === 'lost_child');
  const body = el(), talk = body.querySelector('.talk'), options = talk.querySelector('.talk-options');
  talk.querySelector('img').style = {};
  options.append = (...buttons) => { options.children = buttons; };
  body.querySelector('.dlg-words').focus = () => {};
  const ui = {
    game, el: { modalBody: body }, _moralTree: UI.prototype._moralTree,
    openModal(title, render) { this.modal = { title, render }; render(body); },
  };
  const had = Object.getOwnPropertyDescriptor(globalThis, 'document');
  globalThis.document = { createElement: el };
  try {
    UI.prototype.openDialogue.call(ui, kid);
    assert.equal(ui.modal.kind, 'dialogue');
    assert.match(body.innerHTML, /townsfolk\/villager\.webp/);
    const [good, evil] = options.children;
    assert.match(good.textContent, /Help him find his mum/);
    assert.match(evil.textContent, /Take the purse/);
    good.click();
    assert.equal(game.moral.choices.lost_child, 'good');
    assert.match(body.innerHTML, /a frantic auntie scoops him up/);
    UI.prototype.openDialogue.call(ui, kid);
    assert.match(body.innerHTML, /Mummy says you are a hero/);
    assert.deepEqual(options.children.map((b) => b.textContent), ['Goodbye.']);

    const alias = { ...kid, npcId: 'unregistered_speaker', artId: null };
    UI.prototype.openDialogue.call(ui, alias);
    assert.match(body.innerHTML, /Mummy says you are a hero/);
    assert.doesNotMatch(body.innerHTML, /dlg-portrait/);
  } finally {
    if (had) Object.defineProperty(globalThis, 'document', had);
    else delete globalThis.document;
  }
});

test('a dialogue prints the host name once and credits a different speaker beside their words', async () => {
  const { openConversation } = await import('../src/ui/dialogueui.js');
  const body = el(), talk = body.querySelector('.talk');
  talk.querySelector('img').style = {};
  const options = talk.querySelector('.talk-options');
  options.append = (...children) => { options.children = children; };
  let focused = false;
  body.querySelector('.dlg-words').focus = (opts) => { focused = opts.preventScroll; };
  const had = Object.getOwnPropertyDescriptor(globalThis, 'document');
  globalThis.document = { createElement: el };
  const log = [];
  const ui = {
    game: {
      msg: (text, cls) => log.push([text, cls]),
      handleDialogueAction() { this.msg('Neighbour <Ming>: I can use that.', 'system'); },
    },
    el: { modalBody: body },
    openModal(title, render) { this.modal = { title, render }; render(body); },
  };
  try {
    openConversation(ui, { npcId: 'guide', name: 'Kampong Guide', def: { dialogue: 'guide' } }, {
      start: { speaker: 'Kampong Guide', text: 'Come and meet your neighbour.', options: [{ label: 'Hello & welcome', next: 'guest' }] },
      guest: { speaker: 'Neighbour <Ming>', text: 'That is kind of you.',
        options: [{ label: 'Here it is.', action: 'handIn', next: 'said' }] },
      said: { speaker: 'Neighbour <Ming>', text: 'I can use that.', postedToLog: true },
    });
    assert.equal(ui.modal.title, 'Kampong Guide');
    assert.match(body.innerHTML, /class="dlg-portrait" aria-hidden="true"/);
    assert.match(body.innerHTML, /class="talk-copy">Come and meet your neighbour\./);
    assert.doesNotMatch(body.innerHTML, /Kampong Guide/);
    options.children[0].click();
    assert.match(body.innerHTML, /class="talk-speaker">Neighbour &lt;Ming&gt;/);
    assert.match(body.innerHTML, /Hello &amp; welcome/);
    assert.doesNotMatch(body.innerHTML, /dlg-portrait/, 'the guide does not appear to deliver the neighbour’s words');
    assert.equal(focused, true);
    assert.equal(body.scrollTop, 0);
    ui.modal.render(body);
    assert.deepEqual(log, [
      ['Kampong Guide: Come and meet your neighbour.', 'system'],
      ['You: Hello & welcome', 'system'],
      ['Neighbour <Ming>: That is kind of you.', 'system'],
    ], 'the Log keeps plain text and does not repeat a redrawn line');
    options.children[0].click();
    assert.deepEqual(log.slice(3), [
      ['You: Here it is.', 'system'],
      ['Neighbour <Ming>: I can use that.', 'system'],
    ], 'an acknowledgement already logged by a quest action appears once');
    openConversation(ui, { npcId: 'villager', name: 'Villager', def: { dialogue: 'villager' } }, {
      start: { text: 'Good morning.' },
    });
    assert.equal(log.length, 5, 'ordinary social dialogue stays out of the quest transcript');
  } finally {
    if (had) Object.defineProperty(globalThis, 'document', had);
    else delete globalThis.document;
  }
});

// ---------------- Bank pins ----------------
test('bank pins: always on the items you chose to keep, on hover for tools and coins', () => {
  const g = newGame();
  const ui = { game: g };
  const cell = () => el();
  assert.ok(!markKept(ui, cell(), 'bones').classList.contains('bank-kept'), 'loot: no pin');
  const axe = markKept(ui, cell(), 'bronze_axe');
  assert.ok(axe.classList.contains('bank-kept') && axe.classList.contains('bank-kept-auto'), 'a tool: kept, pin on hover');
  toggleKeep(g, 'bones');
  const kept = markKept(ui, cell(), 'bones');
  assert.ok(kept.classList.contains('bank-kept') && !kept.classList.contains('bank-kept-auto'), 'chosen: the pin shows');
  const css = strip(read('styles/compact.css'));
  assert.match(css, /\.item-cell\.bank-kept-auto::after \{ opacity: 0; \}/);
  assert.match(css, /\.item-cell\.bank-kept-auto:hover::after, \.item-cell\.bank-kept-auto:focus-visible::after \{ opacity: 1; \}/);
});

// ---------------- Banners, toasts and close buttons ----------------
test('banners and toasts are one sticker family; every close is one .close-x', () => {
  const css = strip(read('styles/compact.css'));
  const fam = /#hover-text, #region-label, #notice-lane \.nl-card, #rep-pill, #cloud-toast \{([^}]*)\}/.exec(css);
  assert.ok(fam, 'one rule for all five');
  for (const want of ['var(--paper', 'border: 2px solid var(--aw-ink', 'var(--shadow-float-sm']) assert.ok(fam[1].includes(want), want);
  assert.match(css, /@keyframes stickerIn \{ from \{ opacity: 0; translate: 0 -6px; scale: \.96; \}/);
  // The entry never holds its last frame: the pill's fade out and Minimal HUD's hiding still work.
  for (const m of css.matchAll(/animation: stickerIn [^;]*;/g)) assert.match(m[0], /backwards;$/);
  const html = read('index.html');
  for (const id of ['modal-close', 'panel-collapse', 'chat-collapse', 'minimap-collapse']) assert.match(html, new RegExp(`id="${id}" class="close-x"`), id);
  assert.match(cardHTML({ id: 1, kind: 'tip', html: 'hi', count: 1 }), /class="nl-x close-x"/);
  assert.match(read('src/ui/accountui.js'), /class="acct-x close-x"/);
  assert.match(read('src/ui/photomode.js'), /class="pm-x close-x"/);
  assert.match(css, /\.close-x, #modal-close\.close-x, [^{]*\{[^}]*background: var\(--aw-white\) none; border: 2px solid var\(--aw-ink/);

});

test('one width for the Codex-type windows', () => {
  const css = strip(read('styles/compact.css'));
  assert.match(css, /--modal-w-codex: min\(1100px, 96vw\)/);
  assert.match(css, /#modal-window:is\(.*:has\(\.codex-grid\)\) \{ width: var\(--modal-w-codex\); \}/, 'the Knowledge Codex too');
});
