// The gear run windows (src/ui/smartgearui.js) and the hooks for them:
// the "Keep refining until…" and "Keep enchanting until…" cards, the "Improve
// worn gear" window, the salvage windows' bulk buttons above their lists, the
// Equip best note, and the ui.js / index.html / CSS wiring. Drawn into a
// stand-in DOM that keeps each element's listeners, so a tap can be played:
// the first tap must only ask, and nothing is spent until the confirm.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Game } from '../src/game/game.js';
import { clearSave } from '../src/game/save.js';
import { skillXpForLevel } from '../src/data/xp.js';
import { EQUIP_SLOTS } from '../src/game/equipment.js';
import { enchantPool } from '../src/game/mastery.js';
import { bestAim, improvePlan } from '../src/game/smartgear.js';
import { mountRefineRun, mountEnchantRun, openImprove, refineForecastText, stopText, enchantPill } from '../src/ui/smartgearui.js';
import { openDismantle, openSacrifice, picksText } from '../src/ui/salvageui.js';
import { handleGameShortcut } from '../src/ui/keyboard.js';
import { watchUpgrades, equipBestNoteHTML } from '../src/ui/whatnextui.js';

function newGame(cls) {
  const m = new Map();
  globalThis.localStorage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  clearSave();
  const g = new Game(); g.start(); g.chooseClass(cls);
  g.ui = new Proxy({}, { get: () => () => {} });
  // Level 200 on each skill's own curve (combat levels more slowly since #1134).
  for (const s of Object.keys(g.skills.xp)) g.skills.xp[s] = skillXpForLevel(g.skills, s, 200);
  return g;
}
function lateGame() {
  const g = newGame('swordsman');
  for (const s of EQUIP_SLOTS) g.equipment.clearSlot(s);
  g.inventory.clear();
  for (const [s, id] of [['weapon', 'jade_sword'], ['head', 'jade_full_helm'], ['body', 'jade_platebody'], ['legs', 'jade_platelegs'], ['shield', 'jade_kiteshield'], ['ring', 'jade_ring']]) g.equipment.set(s, id);
  g.equipment.refines.jade_sword = 9;
  g.equipment.enchants.jade_sword = [{ stat: 'crit', value: 5 }, { stat: 'critDmg', value: 15 }, { stat: 'atkPct', value: 10 }];
  g.inventory.add('starmetal_sword', 1);
  g.inventory.add('upgrade_stone', 600); g.inventory.add('upgrade_ward', 12); g.inventory.add('refine_scroll', 300); g.inventory.add('coins', 2e7);
  return g;
}

// ---- A stand-in DOM: elements keep their listeners, and the whole tree reads back as HTML, in order ----
function el(tag = 'div') {
  return {
    tag, className: '', textContent: '', disabled: false, children: [], _html: '', on: {}, attrs: {}, dataset: {},
    get innerHTML() { return this._html; }, set innerHTML(v) { this._html = v; this.children = []; },
    appendChild(c) { this.children.push(c); return c; },
    insertAdjacentHTML(_, h) { this.children.push({ html: h }); },
    addEventListener(type, fn) { (this.on[type] ||= []).push(fn); },
    setAttribute(k, v) { this.attrs[k] = v; },
    // (One element per selector, so a filter tick's own listener can be played.)
    querySelector(sel) {
      if (sel.startsWith('.')) return byClass(this, sel.slice(1))[0] || null;
      const qty = sel.match(/^\[data-sacrifice-qty="([1a])"\]$/);
      if (qty) return all(this, (n) => n.dataset.sacrificeQty === qty[1])[0] || null;
      return ((this._qs ||= {})[sel] ||= el());
    },
    querySelectorAll: () => [],
    click() { if (!this.disabled) tap(this); },
    focus() { this.focused = true; },
  };
}
const html = (n) => (n.html !== undefined ? n.html : `<${n.tag} class="${n.className}">${n._html}${n.textContent}${n.children.map(html).join('')}</${n.tag}>`);
const all = (n, ok, out = []) => { if (n.html === undefined) { if (ok(n)) out.push(n); n.children.forEach((c) => all(c, ok, out)); } return out; };
const byClass = (root, cls) => all(root, (n) => ` ${n.className} `.includes(` ${cls} `));
const tap = (n, ev = {}) => (n.on.click || []).forEach((f) => f(ev));
function withDom(fn) {
  const had = globalThis.document;
  globalThis.document = { createElement: el };
  try { return fn(); } finally { globalThis.document = had; }
}
/** A UI stand-in: openModal draws into a stand-in body. */
function fakeUI(g) {
  const ui = { game: g, calls: [], el: {} };
  ui.openModal = (title, render) => {
    ui.modal = { title, render };
    ui.el.modalBody = ui.body = el();
    ui.title = title;
    render(ui.body);
  };
  ui.openMastery = () => ui.calls.push('openMastery');
  return ui;
}

test('Keep refining until…: the card, a first tap that only asks, and a confirm that keeps to the limits', () => withDom(() => {
  const g = lateGame();
  const ui = { game: g, modal: {} };
  const body = el();
  const rerender = () => { body.innerHTML = '<div class="gear-intro"></div>'; mountRefineRun(ui, body, 'jade_sword', 'main', rerender); };
  rerender();
  const out = html(body);
  for (const s of ['Keep refining until…', 'Stop at', 'Scrolls, at most', 'Wards, at most', 'Refine up to ★12', 'One try at a time']) assert.ok(out.includes(s), s);
  const o = ui._smart.refine['jade_sword#main'];
  assert.equal(o.target, 12);
  const scrolls = g.inventory.count('refine_scroll'), wards = g.inventory.count('upgrade_ward');
  tap(byClass(body, 'smart-go')[0]);
  assert.ok(ui.modal._smartSt.pending, 'the first tap asks');
  assert.equal(g.inventory.count('refine_scroll'), scrolls, 'and spends nothing');
  assert.match(ui.modal._smartSt.pending.html, /at most \d+ refine scrolls and \d+ upgrade wards/);
  const confirm = byClass(body, 'salvage-confirm');
  assert.equal(confirm.length, 1, 'the confirm shows in the window');
  // Cancel spends nothing...
  tap(byClass(body, 'salvage-cancel')[0]);
  assert.equal(ui.modal._smartSt.pending, null);
  assert.equal(g.inventory.count('refine_scroll'), scrolls);
  // ...a limit changed while a confirm shows puts that confirm away (it must say what it will do)...
  tap(byClass(body, 'smart-go')[0]);
  tap(byClass(body, 'smart-pm')[3]);
  assert.equal(ui.modal._smartSt.pending, null, 'the confirm made with the old limits is gone');
  assert.equal(o.maxScrolls, 45, '+5 at 40');
  o.maxScrolls = 40; rerender();
  // ...and Refine runs it, within both limits.
  tap(byClass(body, 'smart-go')[0]);
  tap(byClass(body, 'salvage-go')[0]);
  assert.ok(ui.modal._smartSt.result, 'a result to show');
  assert.ok(scrolls - g.inventory.count('refine_scroll') <= o.maxScrolls, 'scroll limit kept');
  assert.ok(wards - g.inventory.count('upgrade_ward') <= o.maxWards, 'ward limit kept');
  assert.ok(byClass(body, 'salvage-result').length, 'the green box');
  assert.notEqual(ui._smart.refine['jade_sword#main'], o, 'the next run starts from fresh suggestions');
}));

test('refine forecast words and stop words', () => {
  const f = { reach: 0.8, ends: { 9: 0.05, 10: 0.05, 11: 0.1, 12: 0.8 }, scrolls: { avg: 21, max: 40 }, wards: { avg: 2, max: 4 } };
  const t = refineForecastText(f, { level: 9, target: 12, maxScrolls: 40, maxWards: 4 });
  assert.match(t, /Reaches ★12 about 8 times in 10; otherwise it stops at ★11 or ★10\./);
  assert.match(t, /Likely uses about 21 scrolls and 2 wards; never more than 40 and 4\./);
  assert.match(refineForecastText({ ...f, reach: 0.97 }, { level: 9, target: 12, maxScrolls: 40, maxWards: 4 }), /Almost surely reaches ★12/);
  assert.match(stopText('downgrade', { start: true }), /Tick 'Keep going…'/);
  assert.equal(stopText('scrollcap'), 'your scroll limit');
});

test('Keep enchanting until…: every select offers Anything and the seven lines, set to what helps you most', () => withDom(() => {
  const g = lateGame();
  const ui = { game: g, modal: {} };
  const body = el();
  mountEnchantRun(ui, body, 'jade_platebody', 'main', () => {});
  const sels = all(body, (n) => n.tag === 'select');
  assert.equal(sels.length, 3);
  for (const s of sels) {
    assert.match(s.innerHTML, /<option value="">Anything<\/option>/);
    for (const stat of enchantPool('jade_platebody')) assert.ok(s.innerHTML.includes(`<option value="${stat}">`), stat);
    assert.equal((s.innerHTML.match(/<option /g) || []).length, 8);
  }
  const best = bestAim(g, 'jade_platebody');
  assert.deepEqual(sels.map((s) => s.value), [0, 1, 2].map((i) => best[i] || ''));
  const out = html(body);
  assert.ok(out.includes('Enchant until done'));
  assert.ok(out.includes('Tries, at most') && out.includes('Wards, at most'));
  assert.ok(out.includes('It keeps every line you aim for and never makes a line weaker.'));
  // Choosing "Anything" everywhere: nothing to aim for, so it can't start.
  const o = ui._smart.enchant['jade_platebody#main'];
  o.aim = [null, null, null];
  const b2 = el();
  mountEnchantRun(ui, b2, 'jade_platebody', 'main', () => {});
  assert.ok(html(b2).includes('Choose at least one line to aim for.'));
  assert.ok(byClass(b2, 'smart-go')[0].disabled);
}));

test('Improve worn gear: three steps with their costs, a confirm naming the most it spends, and an empty state', () => withDom(() => {
  const g = lateGame();
  Object.assign(g.equipment.refines, { jade_full_helm: 3, jade_platebody: 5 });
  g.inventory.add('mithril_bar', 300);
  const ui = fakeUI(g);
  openImprove(ui);
  assert.equal(ui.title, 'Improve worn gear');
  assert.equal(ui.modal.kind, 'improve');
  const out = html(ui.body);
  for (const s of ['Refine to ★9', 'Fill empty enchant lines', 'Feed materials up to Master', 'scrolls', 'Mithril bar', 'What each piece gets', 'Gear mastery: piece by piece…', 'Dismantle spare gear…']) assert.ok(out.includes(s), s);
  assert.match(out, /Auto refine.*Uses refine scrolls up to ★15.*a ward in your pack/);
  assert.match(out, /Auto enchant.*Spends upgrade stones and coins to fill empty enchantment lines/);
  assert.match(out, /Works on worn gear using supplies in your pack/);
  const autoToggles = (body) => all(byClass(body, 'smart-auto-upgrades')[0], (node) => node.tag === 'input');
  assert.deepEqual(autoToggles(ui.body).map((toggle) => toggle.checked), [false, false]);
  assert.equal(ui.modal.pauseAutoUpgrades(), false);
  const plan = improvePlan(g);
  assert.ok(out.includes(`${plan.fill.stones.toLocaleString('en-US')} stones · ${plan.fill.coins.toLocaleString('en-US')} coins`), 'the fill step\'s cost');
  const stones = g.inventory.count('upgrade_stone');
  const go = byClass(ui.body, 'smart-go')[0];
  assert.match(go.innerHTML, /Improve \d+ pieces/);
  tap(go);
  assert.equal(g.inventory.count('upgrade_stone'), stones, 'the first tap spends nothing');
  const pending = ui.modal._smartSt.pending;
  assert.equal(ui.modal.pauseAutoUpgrades(), true);
  assert.match(pending.html, /at most [\d,]+ refine scrolls/);
  assert.ok(pending.html.includes(`${plan.fill.stones.toLocaleString('en-US')} upgrade stones and ${plan.fill.coins.toLocaleString('en-US')} coins`));
  assert.match(pending.html, /No wards are used/);
  // Nothing left to do: the empty state.
  const h = lateGame();
  for (const p of ['jade_full_helm', 'jade_platebody', 'jade_platelegs', 'jade_kiteshield', 'jade_ring']) {
    h.equipment.refines[p] = 9;
    h.equipment.enchants[p] = [{ stat: 'crit', value: 4 }, { stat: 'crit', value: 4 }, { stat: 'crit', value: 4 }];
  }
  const ui2 = fakeUI(h);
  openImprove(ui2);
  assert.ok(html(ui2.body).includes('Every safe upgrade is done'));
  assert.ok(!byClass(ui2.body, 'smart-go').length, 'no Improve button');
  const [refine, enchant] = autoToggles(ui2.body);
  const setToggle = (toggle, checked) => { toggle.checked = checked; toggle.on.change[0](); };
  setToggle(refine, true);
  assert.equal(h.autoUpgrade.refine, true);
  assert.equal(h.autoUpgrade.enchant, false);
  h.inventory.remove('upgrade_ward', h.inventory.count('upgrade_ward'));
  ui2.modal.refreshAutoUpgradeStatus();
  assert.match(html(ui2.body), /Waiting for a protection ward/);
  assert.equal(byClass(ui2.body, 'smart-auto-source')[0].textContent, 'Find wards');
  assert.equal(byClass(ui2.body, 'smart-auto-source')[0].hidden, false);
  setToggle(enchant, true);
  setToggle(refine, false);
  openImprove(ui2);
  assert.deepEqual(autoToggles(ui2.body).map((toggle) => toggle.checked), [false, true]);
}));

test('a run\'s confirm whose piece has changed is put away, and its button spends nothing', () => withDom(() => {
  const n = (s) => Number(s.replace(/,/g, ''));
  // Enchant: three tries priced at no lines (10 + 25 + 50 stones); after a pick
  // by hand further down the window the same three would cost 25 + 50 + 50.
  const g = lateGame();
  const ui = { game: g, modal: {} };
  const body = el();
  const rerender = () => { body.innerHTML = '<div class="gear-intro"></div>'; mountEnchantRun(ui, body, 'jade_platebody', 'main', rerender); };
  rerender();
  const o = ui._smart.enchant['jade_platebody#main'];
  o.maxPicks = 3; o.aim = ['atkPct', 'crit', 'critDmg'];
  rerender();
  tap(byClass(body, 'smart-go')[0]);
  const stale = ui.modal._smartSt.pending;
  assert.match(stale.html, /at most 3 tries \(85 stones/);
  g.pickEnchant('jade_platebody', 0, null, 'main');
  const stones = g.inventory.count('upgrade_stone'), coins = g.inventory.count('coins');
  assert.match(stale.go(), /Nothing was spent/, 'pressed before the window redrew: nothing happens');
  assert.equal(g.inventory.count('upgrade_stone'), stones);
  assert.equal(g.inventory.count('coins'), coins);
  rerender();
  assert.equal(ui.modal._smartSt.pending, null, 'the redraw puts it away');
  assert.equal(byClass(body, 'salvage-confirm').length, 0);
  // A fresh confirm runs, within the stones and coins it names.
  tap(byClass(body, 'smart-go')[0]);
  const m = /\(([\d,]+) stones, ([\d,]+) coins\)/.exec(ui.modal._smartSt.pending.html);
  tap(byClass(body, 'salvage-go')[0]);
  assert.ok(stones - g.inventory.count('upgrade_stone') <= n(m[1]), `${stones - g.inventory.count('upgrade_stone')} stones, at most ${m[1]}`);
  assert.ok(coins - g.inventory.count('coins') <= n(m[2]));

  // Refine: a try by hand (★9 → ★10) while the confirm waits.
  const h = lateGame();
  const ui2 = { game: h, modal: {} };
  const b2 = el();
  const re2 = () => { b2.innerHTML = '<div class="gear-intro"></div>'; mountRefineRun(ui2, b2, 'jade_sword', 'main', re2); };
  re2();
  tap(byClass(b2, 'smart-go')[0]);
  const waiting = ui2.modal._smartSt.pending;
  h.refineItem('jade_sword', 0.01);
  assert.equal(h.equipment.refineLevel('jade_sword'), 10);
  const scrolls = h.inventory.count('refine_scroll');
  assert.match(waiting.go(), /Nothing was spent/);
  assert.equal(h.inventory.count('refine_scroll'), scrolls);
  re2();
  assert.equal(ui2.modal._smartSt.pending, null);

  // Improve: a swap while it waits (a note's "Wear it" runs Equip best) would
  // send the plan's scrolls to the jade sword, now in the bag.
  const k = lateGame();
  Object.assign(k.equipment.refines, { jade_full_helm: 3, jade_platebody: 5 });
  const ui3 = fakeUI(k);
  openImprove(ui3);
  tap(byClass(ui3.body, 'smart-go')[0]);
  const plan = ui3.modal._smartSt.pending;
  assert.ok(k.equipBest() > 0);
  const before = ['refine_scroll', 'upgrade_stone', 'coins'].map((id) => k.inventory.count(id));
  assert.match(plan.go(), /Nothing was spent/);
  assert.deepEqual(['refine_scroll', 'upgrade_stone', 'coins'].map((id) => k.inventory.count(id)), before);
  assert.equal(k.equipment.refineLevel('jade_sword'), 0, 'the jade sword (its ★9 carried away) was not refined in the bag');
  ui3.modal.render(ui3.body);
  assert.equal(ui3.modal._smartSt.pending, null);
}));

test('a bulk confirm takes the pieces it named: a tick changed puts it away, and it keeps its own ticks', () => withDom(() => {
  const g = lateGame();
  g.inventory.add('rune_sword', 3);
  g.inventory.add('jade_platebody', 5);   // as high as what you wear: not "below my worn tier"
  const ui = fakeUI(g);
  ui._salvageFilters = { offClass: false, belowTier: true, below: 'epic' };
  openDismantle(ui);
  tap(byClass(ui.body, 'salvage-bulk')[0]);
  assert.match(html(ui.body), /Dismantle <b>3 pieces/);
  // Untick "Below my worn tier" (its own change listener) while the confirm waits.
  const tick = all(ui.body, (x) => x.tag === 'label' && /Below my worn tier/.test(x._html))[0];
  tick.querySelector('input').on.change[0]({ target: { checked: false } });
  assert.ok(!/salvage-confirm/.test(html(ui.body)), 'the confirm for 3 pieces is gone');
  tap(byClass(ui.body, 'salvage-bulk')[0]);
  assert.match(html(ui.body), /Dismantle <b>8 pieces/);
  // The ticks change some other way before Dismantle all: it still takes the 8 it named.
  ui._salvageFilters.belowTier = true;
  tap(byClass(ui.body, 'salvage-go')[0]);
  assert.equal(g.inventory.count('rune_sword') + g.inventory.count('jade_platebody'), 0, 'all 8 named pieces went');
}));

test('Dismantle all and Sacrifice all sit above their lists, and their confirms name the kinds', () => withDom(() => {
  const g = lateGame();
  for (const [id, n] of [['rune_sword', 3], ['dragon_sword', 2], ['rune_platebody', 1], ['mithril_sword', 4]]) g.inventory.add(id, n);
  const ui = fakeUI(g);
  openDismantle(ui);
  let out = html(ui.body);
  const first = out.indexOf('gear-row');
  assert.ok(first > 0);
  assert.ok(out.indexOf('Dismantle all…') < first && out.indexOf('salvage-bulk') < first, 'heading and button before the list');
  assert.ok(out.indexOf('One kind at a time') < first);
  tap(byClass(ui.body, 'salvage-bulk')[0]);
  out = html(ui.body);
  assert.match(out, /salvage-confirm/);
  assert.match(out, /Mithril sword ×4, Rune sword ×3, Dragon sword ×2 and 1 more kind/);
  openSacrifice(ui, 'jade_sword');
  out = html(ui.body);
  const row = out.indexOf('gear-row');
  assert.ok(row > 0 && out.indexOf('Sacrifice all…') < row && out.indexOf('salvage-bulk') < row);
  tap(byClass(ui.body, 'salvage-bulk')[0]);
  assert.match(html(ui.body), /×\d/, 'the sacrifice confirm names its kinds too');
  assert.equal(picksText([{ id: 'rune_sword', n: 1 }, { id: 'iron_sword', n: 5 }]), 'Iron sword ×5 and Rune sword ×1');
}));

test('sacrifice shortcuts preview and confirm with separate presses and honour bulk filters', () => withDom(() => {
  const g = lateGame(), ui = fakeUI(g);
  g.inventory.add('rune_sword', 3);
  g.inventory.add('mithril_sword', 2);
  g.inventory.add('rune_platebody', 1);
  openSacrifice(ui, 'jade_sword');
  const press = (key, { target, repeat = false } = {}) => handleGameShortcut({ key, target, repeat, preventDefault() {} }, g, ui);

  const row = byClass(ui.body, 'salvage-row').find((r) => html(r).includes('Rune sword'));
  const target = { closest: (selector) => selector === '.salvage-row' ? row : null };
  assert.ok(press('1', { target }));
  assert.equal(press('a'), false, 'All cannot approve a one-copy preview');
  assert.ok(press('Enter'));
  assert.equal(g.inventory.count('rune_sword'), 2);

  assert.ok(press('a'));
  assert.match(html(ui.body), /Sacrifice <b>4 pieces/);
  assert.equal(g.inventory.count('rune_sword'), 2, 'preview spends nothing');
  assert.equal(press('a', { repeat: true }), false);
  assert.ok(press('Enter', { repeat: true }), 'held Enter cannot confirm');
  assert.equal(g.inventory.count('rune_sword'), 2);

  assert.ok(press('a'));
  assert.equal(g.inventory.count('rune_sword'), 0);
  assert.equal(g.inventory.count('mithril_sword'), 0);
  assert.equal(g.inventory.count('rune_platebody'), 1);
  assert.equal(g.inventory.count('starmetal_sword'), 1, 'higher-tier gear stays out of the batch');
  assert.equal(press('a'), false, 'the result does not need a separate OK to keep using the shortcut');
  assert.ok(g.equipment.masteryXp('jade_sword') > 0);
}));

test('the hint when the ticks leave nothing to take names what would let something in', () => withDom(() => {
  const g = lateGame();
  g.inventory.remove('starmetal_sword', 1);
  g.inventory.add('jade_platebody', 1);   // a spare copy of what you wear: not "below my worn tier"
  const ui = fakeUI(g);
  ui._salvageFilters = { offClass: false, belowTier: true, below: 'epic' };
  openDismantle(ui);
  assert.match(html(ui.body), /Nothing matches the ticked boxes: untick 'Below my worn tier' to include pieces as high as yours/);
  // An Epic copy as well: the quality is what keeps it out.
  g.inventory.remove('jade_platebody', 1);
  g.inventory.add('rune_platebody', 1, 'epic');
  openDismantle(ui);
  assert.match(html(ui.body), /raise 'Quality below'/);
  // Only a piece Equip best would wear (its ★ and lines carried over): no tick lets it in, so none is named.
  g.inventory.remove('rune_platebody', 1);
  g.inventory.add('starmetal_sword', 1);
  openDismantle(ui);
  assert.match(html(ui.body), /Nothing to take: every piece listed is better than what you wear/);
  assert.ok(!/untick|raise/.test(html(ui.body).match(/salvage-nomatch[^<]*</)?.[0] || ''), 'no tick named');
}));

test('ui.js hooks', () => {
  const src = readFileSync(new URL('../src/ui/ui.js', import.meta.url), 'utf8');
  assert.match(src, /eq-improve/);
  assert.match(src, /const n = upgradeSlots\(this\.game, this\._equipBestPurpose\)\.size;/, 'the bar counts what the chosen purpose would change');
  assert.match(src, /label: 'Refine…', target: item\.name, fn: \(\) => this\.openRefine\(id, copy, q\)/, 'worn slot: Refine uses the worn quality');
  assert.match(src, /label: 'Enchant…', target: item\.name, fn: \(\) => this\.openEnchant\(id, null, copy, q\)/, 'worn slot: Enchant carries the worn quality');
  assert.match(src, /label: 'Refine…', target: item\.name, fn: \(\) => this\.openRefine\(s\.id, 'main', s\.q \?\? null\)/, 'bag: Refine uses the selected quality');
  assert.match(src, /label: 'Enchant…', target: item\.name, fn: \(\) => this\.openEnchant\(s\.id, null, 'main', s\.q \?\? null\)/, 'bag: Enchant carries the selected quality');
  assert.match(src, /cell\.addEventListener\('contextmenu', \(e\) => \{ e\.preventDefault\(\); this\.showContextMenu\(e\.clientX, e\.clientY, acts\(\)\); \}\);/);
  assert.match(src, /Tap to swap or unequip.*hold or right-click to refine or enchant/);
  assert.match(src, /label: 'Swap', target: item\.name, fn: choose/);
  assert.match(src, /label: 'Unequip', target: item\.name, fn: \(\) => this\.game\.unequip\(slot\)/);
  assert.match(src, /mountRefineRun\(this, body, id, copy, \(\) => redraw\(body, render\)\)/);
  assert.match(src, /mountEnchantRun\(this, body, id, copy, \(\) => redraw\(body, render\)\)/);
  assert.match(src, /Improve all worn gear…/);
  assert.match(src, /openImproveGear\(\) \{ return this\._openLazy\(SMART_GEAR, \(m\) => m\.openImprove\(this\)\); \}/);
  assert.match(src, /Reroll the offer \(uses a ward, \$\{wards\} left; wards also save ★10\+ refines\)/);
  assert.match(src, /class="ench-preview">On offer now: /);
  assert.match(src, /<div class="gt-verdict \$\{verdict\}">\$\{badge\}\$\{label\}<\/div>/);
  assert.match(src, /Equipping carries over/);
});

test('gearease.css: linked after qol.css, well formed, and a thumb-sized stepper on a phone', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(page.indexOf('href="styles/gearease.css"') > page.indexOf('href="styles/qol.css"'), 'after qol.css');
  const css = readFileSync(new URL('../styles/gearease.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  let depth = 0;
  for (const ch of css) { if (ch === '{') depth++; else if (ch === '}') { depth--; assert.ok(depth >= 0, 'an extra }'); } }
  assert.equal(depth, 0, 'every { is closed');
  const phone = css.slice(css.indexOf('@media (max-width: 540px)'));
  assert.match(phone, /\.smart-pm \{ width: 40px; height: 40px; \}/);
  assert.match(css, /\.eq-bestbar \{ display: flex;/);
  const main = readFileSync(new URL('../styles/main.css', import.meta.url), 'utf8');
  assert.ok(!/smart-|eq-improve/.test(main), 'nothing new in main.css');
});

test('Equip best says what went on, and puts away stale "Wear it" notes', async () => {
  const g = lateGame();
  g.inventory.remove('starmetal_sword', 1);
  const pushed = [], dismissed = [];
  const ui = { game: g, lane: { push: (n) => pushed.push(n), dismissTag: (t) => dismissed.push(t) } };
  watchUpgrades(ui, { settleMs: 0, debounceMs: 0 });
  await new Promise((r) => setTimeout(r, 5));
  g.inventory.add('starmetal_sword', 1);
  g.bus.emit('inventory');
  await new Promise((r) => setTimeout(r, 5));
  assert.equal(pushed.length, 1);
  assert.equal(pushed[0].tag, 'wear');
  assert.match(pushed[0].html, /<b>Upgrade:<\/b> Equip best would wear Starmetal sword\./);
  ui.noticeAct('wearbest');
  assert.ok(dismissed.includes('wear'), 'stale notes put away');
  const note = pushed.find((n) => n.key === 'equipbest');
  assert.ok(note, 'a note on screen');
  assert.equal(note.tag, 'equipbest');
  assert.match(note.html, /Best in slot:<\/b> Starmetal sword ★9/);
  assert.match(note.html, /upgrades carried over/);
  assert.equal(equipBestNoteHTML([]), '&#10003; You already wear your best gear.');
  let inline = '';
  ui.showEquipBestResult = (html) => { inline = html; return true; };
  const notices = pushed.length;
  assert.equal(g.equipBest(), 0);
  assert.match(inline, /You already wear your best gear/);
  assert.equal(pushed.length, notices, 'the visible Gear bar gets a single result');
  const four = ['weapon', 'head', 'body', 'legs'].map((slot, i) => ({ slot, from: null, to: ['jade_sword', 'jade_full_helm', 'jade_platebody', 'jade_platelegs'][i], q: null, carried: false }));
  assert.match(equipBestNoteHTML(four), /Jade sword, Jade full helm and 2 more$/);
});

// ---- On a phone (the window body is about 487 px tall) ----

test('"Best for me" sits on the "Aim for" line, not a row of its own, and puts the best back', () => withDom(() => {
  const g = lateGame();
  const ui = { game: g, modal: {} };
  let body = el();
  const rerender = () => { body = el(); mountEnchantRun(ui, body, 'jade_platebody', 'main', rerender); };
  rerender();
  assert.equal(byClass(body, 'smart-chip').length, 0, 'no chip while the choices are the best');
  const best = bestAim(g, 'jade_platebody');
  const o = ui._smart.enchant['jade_platebody#main'];
  o.aim = ['lifesteal', best[1] || null, best[2] || null];   // (never one of the best: it adds no damage)
  rerender();
  const head = byClass(body, 'smart-aim-head')[0];
  assert.ok(head && html(head).includes('Aim for'), 'the "Aim for" line');
  const chip = byClass(head, 'smart-chip')[0];
  assert.ok(chip, 'the chip is on that line');
  assert.equal(byClass(byClass(body, 'smart-best')[0], 'smart-chip').length, 0, 'not under the "Best for your damage" words');
  tap(chip);
  assert.deepEqual(o.aim.filter(Boolean).sort(), best.slice().sort(), 'the best again');
}));

test('the enchant pill says "likely" only when it nearly always gets there, as the forecast does', () => {
  assert.equal(enchantPill({ done: 0.97, picks: { avg: 4.6 } }), 'likely 5 tries');
  assert.equal(enchantPill({ done: 0.95, picks: { avg: 0.4 } }), 'likely 1 try');
  assert.equal(enchantPill({ done: 0.7, picks: { avg: 2 } }), '7 in 10', 'not "likely 2 tries" when 3 runs in 10 stop short');
  assert.equal(enchantPill({ done: 0.05, picks: { avg: 9 } }), '1 in 10');
  assert.equal(enchantPill({ done: 0.02, picks: { avg: 9 } }), 'rarely');
});

test('Improve short of scrolls and stones: where more come from, in words, with one Dismantle button (the footer\'s)', () => withDom(() => {
  const g = lateGame();
  Object.assign(g.equipment.refines, { jade_full_helm: 3, jade_platebody: 5 });
  g.inventory.remove('refine_scroll', g.inventory.count('refine_scroll') - 2);
  g.inventory.remove('upgrade_stone', g.inventory.count('upgrade_stone'));
  const ui = fakeUI(g);
  openImprove(ui);
  const hints = byClass(ui.body, 'smart-more');
  assert.equal(hints.length, 2, 'short of scrolls, and of stones for the next line');
  for (const h of hints) {
    assert.match(html(h), /Dismantling spare gear gives stones and scrolls/);
    assert.equal(all(h, (n) => n.tag === 'button').length, 0, 'no button of its own');
  }
  const dismantle = all(ui.body, (n) => n.tag === 'button' && /Dismantle spare gear…/.test(n.innerHTML));
  assert.equal(dismantle.length, 1, 'just the footer\'s');
  // The Refine card keeps its own: there it is the only way there.
  const ui2 = { game: g, modal: {} };
  const b2 = el();
  mountRefineRun(ui2, b2, 'jade_full_helm', 'main', () => {});
  assert.equal(all(b2, (n) => n.tag === 'button' && /Dismantle spare gear…/.test(n.innerHTML)).length, 1);
}));

test('gearease.css: each stepper\'s − and + stay beside its own number, and the chip\'s tap area never reaches a select', () => {
  const css = readFileSync(new URL('../styles/gearease.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.match(css, /\.smart-pmrow \{[^}]*max-width: 144px/);
  assert.match(css, /\.smart-aim-head \{ display: flex;/);
  const m = css.match(/\.smart-chip::before \{[^}]*inset: (-?\d+)px (-?\d+)px (-?\d+)px/);
  assert.ok(m, 'a bigger tap area');
  assert.ok(Number(m[3]) >= -2, 'at most 2 px down: the first select is 2 px below the chip');
});
