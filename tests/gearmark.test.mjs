// At-a-glance gear markers (src/game/gearmark.js, src/ui/gearmarkui.js): a ▲ on
// gear that beats what you wear, a ▼ on weaker gear, nothing for a sidegrade,
// in the bag, the bank and shops; the dual wielder's off-hand counted as Equip
// best counts it; each piece's mark kept until your gear, levels or class change.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Game } from '../src/game/game.js';
import { clearSave } from '../src/game/save.js';
import { xpForLevel } from '../src/data/xp.js';
import { EQUIP_SLOTS } from '../src/game/equipment.js';
import { wouldWear } from '../src/game/bestpick.js';
import { packUpgrade, packUpgrades } from '../src/game/whatnext.js';
import { gearMark, gearMarker, gearMarkOf, offhandGain } from '../src/game/gearmark.js';
import { gearMarkHTML, gearMarkTag } from '../src/ui/gearmarkui.js';

function newGame(cls, level = 200) {
  const m = new Map();
  globalThis.localStorage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  clearSave();
  const g = new Game(); g.start(); g.chooseClass(cls);
  g.ui = new Proxy({}, { get: () => () => {} });
  for (const s of Object.keys(g.skills.xp)) g.skills.xp[s] = xpForLevel(level);
  for (const s of EQUIP_SLOTS) g.equipment.clearSlot(s);
  g.inventory.clear();
  return g;
}
const slotOf = (g, id) => g.inventory.slots.findIndex((s) => s?.id === id);

test('a better piece gets ▲, a weaker one ▼, and the marks agree with Equip best', () => {
  const g = newGame('swordsman');
  g.equipment.set('weapon', 'mithril_sword');
  g.equipment.set('body', 'mithril_platebody');
  for (const id of ['rune_sword', 'bronze_sword', 'rune_platebody', 'iron_platebody']) g.inventory.add(id, 1);
  assert.equal(gearMark(g, 'rune_sword'), 'up');
  assert.equal(gearMark(g, 'bronze_sword'), 'down');
  assert.equal(gearMark(g, 'rune_platebody'), 'up');
  assert.equal(gearMark(g, 'iron_platebody'), 'down');
  for (const s of g.inventory.slots.filter(Boolean)) assert.equal(gearMark(g, s.id) === 'up', wouldWear(g, s), `${s.id} agrees with Equip best`);
  assert.ok(wouldWear(g, { id: 'mithril_sword', q: 'mythic' }), 'Equip best still values quality');
  assert.equal(gearMark(g, 'mithril_sword', 'mythic'), null, 'a Mythic copy has the same base stats');
  assert.equal(gearMark(g, 'mithril_sword'), null, 'the same piece as the worn one is neither');
});

test('an empty slot takes anything you can wear; sidegrades and pieces you cannot wear get nothing', () => {
  const g = newGame('swordsman');
  g.equipment.set('weapon', 'mithril_sword');
  assert.equal(gearMark(g, 'iron_full_helm'), 'up', 'fills an empty head slot');
  assert.equal(gearMark(g, 'rune_dagger'), null, 'another class\'s weapon');
  assert.equal(gearMark(g, 'bronze_pickaxe'), null, 'a tool');
  assert.equal(gearMark(g, 'coins'), null, 'not gear at all');
  const low = newGame('swordsman', 1);
  low.equipment.set('weapon', 'bronze_sword');
  assert.equal(gearMark(low, 'rune_sword'), null, 'too high a level to wear yet: no promise');
});

test('dual wielders: a dagger weaker than the main hand but better than the off-hand is an upgrade', () => {
  const g = newGame('rogue');
  g.equipment.set('weapon', 'rune_dagger');
  g.equipment.set('shield', 'bronze_dagger');
  g.inventory.add('mithril_dagger', 1);
  g.inventory.add('dragon_dagger', 1);
  assert.ok(offhandGain(g, 'mithril_dagger') > 0, 'mithril beats the bronze off-hand');
  assert.equal(gearMark(g, 'mithril_dagger'), 'up', 'Equip best puts it in the off-hand');
  assert.equal(gearMark(g, 'dragon_dagger'), 'up', 'dragon beats the main hand');
  // The "Wear it" note and the tracker (whatnext.js) agree with the ▲, off-hand case included.
  assert.ok(wouldWear(g, g.inventory.slots[slotOf(g, 'mithril_dagger')]), 'Equip best recognises the off-hand upgrade');
  assert.deepEqual(packUpgrades(g).map((s) => s.id).sort(), ['dragon_dagger', 'mithril_dagger']);
  g.inventory.remove('dragon_dagger', 1);
  assert.equal(packUpgrade(g)?.id, 'mithril_dagger', 'the note offers the off-hand dagger');
  g.inventory.add('dragon_dagger', 1);
  // ...and Equip best really does put both on.
  g.equipBest();
  assert.equal(g.equipment.get('weapon'), 'dragon_dagger');
  assert.equal(g.equipment.get('shield'), 'rune_dagger', 'the best spare (the old main hand) fills the off-hand');
  // Now bronze trails both hands.
  assert.equal(gearMark(g, 'bronze_dagger'), 'down');
  // An empty off-hand takes any matching dagger, as Equip best fills it.
  g.equipment.clearSlot('shield');
  assert.equal(gearMark(g, 'bronze_dagger'), 'up');
});

test('the marker remembers each piece until your gear, levels or class change', () => {
  const g = newGame('swordsman');
  g.equipment.set('weapon', 'mithril_sword');
  g.inventory.add('rune_sword', 1);
  let calls = 0;
  const real = g._canEquipNow.bind(g);
  g._canEquipNow = (id) => { calls++; return real(id); };
  const mark = gearMarker(g);
  assert.equal(mark('rune_sword'), 'up');
  const after = calls;
  for (let i = 0; i < 50; i++) mark('rune_sword');
  assert.equal(gearMarker(g)('rune_sword'), 'up');
  assert.equal(calls, after, 'worked out once, then remembered');
  // Equipping it changes the key: the old sword now reads ▼.
  g.equipItem(slotOf(g, 'rune_sword'));
  assert.equal(g.equipment.get('weapon'), 'rune_sword');
  assert.equal(gearMarker(g)('mithril_sword'), 'down');
  assert.ok(calls > after, 'weighed afresh after the equip');
  // A level change is a new key too.
  const n = calls;
  g.skills.xp.attack = xpForLevel(1);
  gearMarker(g)('mithril_sword');
  assert.ok(calls > n, 'weighed afresh after a level change');
});

test('gearMarkOf is the uncached rule the marker uses', () => {
  const g = newGame('swordsman');
  g.equipment.set('weapon', 'mithril_sword');
  for (const id of ['rune_sword', 'bronze_sword', 'iron_full_helm']) assert.equal(gearMarkOf(g, id), gearMark(g, id));
});

test('marker HTML: a corner badge and a worded tag (never colour alone)', () => {
  assert.match(gearMarkHTML('up'), /class="gear-up"[^>]*>▲</);
  assert.match(gearMarkHTML('down'), /class="gear-down"[^>]*>▼</);
  assert.equal(gearMarkHTML(null), '');
  assert.match(gearMarkTag('up'), /▲ Stronger base stats/);
  assert.match(gearMarkTag('down'), /▼ Weaker/);
  assert.equal(gearMarkTag(null), '');
});

test('the bag, bank and shops draw the marks, and the comparison offers a one-tap equip', () => {
  const ui = readFileSync(new URL('../src/ui/ui.js', import.meta.url), 'utf8');
  const trade = readFileSync(new URL('../src/ui/tradeui.js', import.meta.url), 'utf8');
  const compare = readFileSync(new URL('../src/ui/gearcompareui.js', import.meta.url), 'utf8');
  assert.match(ui, /this\._invMarkOf = gearMarker\(this\.game\);/, 'the bag takes one marker per draw');
  assert.match(ui, /cell\.innerHTML = html \+ gearMarkHTML\(mark\);/);
  assert.match(ui, /\$\{gearMarkHTML\(marker\)\}/, 'item cells (bank, shops) draw the badge');
  assert.match(ui, /\$\{item\.equip \? this\._gearTip\(id, 'main', q\) : ''\}/, 'plain gear in the bank and shops shows its comparison too');
  // A bank row's art is drawn when it scrolls into view and redrawn when its mark changes.
  assert.match(trade, /ui\._bankMarkOf = gearMarker\(game\);/);
  assert.match(trade, /mark: \(\) => ui\._bankMarkOf\(id\), deferArt: true/);
  assert.match(ui, /const next = typeof mark === 'function' \? mark\(\) : mark;\s*if \(next === lastMark\) return;/, 'a bank row is redrawn when its mark changes');
  assert.match(trade, /const mark = markOf\(id\);/, 'shop rows carry the mark in their key');
  assert.match(compare, /className = `gc-equip/);
});
