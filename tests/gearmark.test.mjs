// At-a-glance gear markers (src/game/gearmark.js, src/ui/gearmarkui.js): a ▲ on
// gear Equip best would wear in place of yours, a ▼ on gear it rates below,
// nothing when it would leave the slot, in the bag, the bank and shops; the dual
// wielder's off-hand counted as Equip best counts it; a ▲ in the bag only when
// pressing Equip best changes that slot; each copy's mark kept until your gear,
// levels, class or Equip best's purpose change.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Game } from '../src/game/game.js';
import { clearSave } from '../src/game/save.js';
import { xpForLevel } from '../src/data/xp.js';
import { EQUIP_SLOTS } from '../src/game/equipment.js';
import { purposeGain, upgradeSlots, wouldWear } from '../src/game/bestpick.js';
import { packUpgrade, packUpgrades } from '../src/game/whatnext.js';
import { gearMark, gearMarker, gearMarkOf } from '../src/game/gearmark.js';
import { gearMarkHTML, gearMarkIcon, gearMarkTag } from '../src/ui/gearmarkui.js';
import { ITEMS } from '../src/data/items.js';
import { compareGear } from '../src/game/gear.js';
import { baseGearGame } from '../src/game/gearscore.js';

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
  assert.equal(gearMark(g, 'mithril_sword', 'mythic'), 'up', 'a Mythic copy hits harder: Equip best would wear it');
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
  assert.deepEqual(purposeGain(g, { id: 'mithril_dagger' }).slots, ['shield'], 'mithril beats the bronze off-hand only');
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

test('the ▲ is Equip best\'s own judgement, not base stats', () => {
  // A level 15 Swordsman: the Amulet of glory has the bigger base stats, but
  // Equip best (weighing each at full upgrades) keeps the Holy beads. Base
  // stats put a ▲ on the glory amulet and the button then did nothing.
  const g = newGame('swordsman', 15);
  g.equipment.set('weapon', 'iron_sword');
  g.equipment.set('amulet', 'holy_beads');
  g.inventory.add('amulet_of_glory', 1);
  assert.equal(compareGear('amulet_of_glory', baseGearGame(g).equipment, 'amulet', null, g.combatMode()).verdict, 'upgrade', 'stronger base stats');
  assert.equal(gearMark(g, 'amulet_of_glory'), 'down');
  assert.ok(!upgradeSlots(g).has('amulet'));
  assert.equal(g.equipBest(), 0);
  assert.equal(g.equipment.get('amulet'), 'holy_beads');
});

const setPurpose = (g, purpose) => { g.ui = new Proxy({ _equipBestPurpose: purpose }, { get: (t, k) => (k in t ? t[k] : () => {}) }); };

test('the marks follow the purpose Equip best is set to (General when none is)', () => {
  // A level 60 Swordsman wearing the Sigil of the Twin Pillars: the Champion granite
  // amulet's monster damage wins for Packs, the sigil for General and Bosses.
  const g = newGame('swordsman', 60);
  g.equipment.set('weapon', 'rune_sword');
  g.equipment.set('amulet', 'worthy_sigil');
  g.inventory.add('champion_granite_amulet', 1);
  assert.equal(gearMarker(g)('champion_granite_amulet'), 'down', 'no purpose picked: General');
  for (const [purpose, mark] of [['packs', 'up'], ['bosses', 'down'], ['general', 'down']]) {
    setPurpose(g, purpose);
    assert.equal(gearMarker(g)('champion_granite_amulet'), mark, purpose);
    assert.equal(upgradeSlots(g, purpose).has('amulet'), mark === 'up', `${purpose}: the button agrees`);
  }
});

// A loadout of pieces near the level, then a bag of others (some Epic), with
// runes and arrows so every style can attack.
function kitted(cls, level, purpose) {
  const g = newGame(cls, level);
  if (purpose !== 'general') setPurpose(g, purpose);
  for (const id of ['mind_rune', 'air_rune', 'water_rune', 'earth_rune', 'fire_rune', 'chaos_rune', 'death_rune', 'blood_rune', 'nature_rune', 'iron_arrow']) g.inventory.add(id, 5000);
  const req = (id) => Math.max(0, ...Object.values(ITEMS[id].equip.req || {}));
  const pool = Object.keys(ITEMS).filter((id) => ITEMS[id].equip && !ITEMS[id].tool && g._canEquipNow(id) && req(id) >= level * 0.4).sort();
  pool.forEach((id, i) => { if (i % 6 === 0) g.inventory.add(id, 1); });
  g.equipBest(purpose);
  for (const s of [...g.inventory.slots]) if (s && ITEMS[s.id].equip) g.inventory.remove(s.id, s.qty, s.q);
  pool.forEach((id, i) => { if (i % 6 === 3) g.inventory.add(id, 1, i % 4 === 3 ? 'epic' : null); });
  return g;
}

for (const [cls, level, purpose] of [['swordsman', 30, 'general'], ['rogue', 90, 'general'], ['wizard', 60, 'bosses'], ['archer', 150, 'packs']]) {
  test(`${cls}, level ${level}, ${purpose}: a slot shows ▲ on a bag piece exactly when Equip best changes it`, () => {
    const g = kitted(cls, level, purpose);
    // Both hands count as one: Equip best weighs them together.
    const group = (slot) => (slot === 'weapon' || slot === 'shield' ? 'weapon+off-hand' : slot);
    const agree = () => {
      const mark = gearMarker(g), up = new Set();
      for (const s of g.inventory.slots) if (s && ITEMS[s.id].equip && mark(s.id, s.q) === 'up') up.add(group(ITEMS[s.id].equip.slot));
      const changes = new Set([...upgradeSlots(g, purpose)].filter((slot) => slot !== 'ammo').map(group));
      assert.deepEqual([...up].sort(), [...changes].sort(), 'the slots with a ▲ are the slots Equip best changes');
      return changes.size;
    };
    assert.ok(agree() > 0, 'some upgrades to find');
    g.equipBest(purpose);
    assert.equal(agree(), 0, 'once it has been pressed, no ▲ is left');
  });
}

test('marker HTML: a corner badge and a worded tag (never colour alone)', () => {
  // Drawn stickers (an SVG chevron), not the ▲ / ▼ text glyphs, with words for a screen reader.
  assert.match(gearMarkHTML('up'), /class="gear-up gm-badge gm-up" role="img"[^>]*aria-label="Equip best would wear this[^"]*"><svg /);
  assert.match(gearMarkHTML('down'), /class="gear-down gm-badge gm-down"[^>]*><svg /);
  assert.ok(!/[▲▼]/.test(gearMarkHTML('up') + gearMarkHTML('down')), 'no text glyphs');
  assert.equal(gearMarkHTML(null), '');
  assert.match(gearMarkTag('up'), /class="gm-tag up"><span class="gm-badge gm-up" aria-hidden="true"><svg [^]*<\/span>Equip best would wear this</);
  assert.match(gearMarkTag('down'), /Equip best keeps yours/);
  assert.equal(gearMarkTag(null), '');
  for (const kind of ['same', 'style']) assert.match(gearMarkIcon(kind), new RegExp(`class="gm-badge gm-${kind}"`), `${kind} has a badge too`);
  assert.equal(gearMarkIcon(null), '');
});

test('the bag, bank and shops draw the marks, and the comparison offers a one-tap equip', () => {
  const ui = readFileSync(new URL('../src/ui/ui.js', import.meta.url), 'utf8');
  const trade = readFileSync(new URL('../src/ui/tradeui.js', import.meta.url), 'utf8');
  const compare = readFileSync(new URL('../src/ui/gearcompareui.js', import.meta.url), 'utf8');
  assert.match(ui, /this\._invMarkOf = null;/, 'the bag takes one marker per draw');
  assert.match(ui, /\(this\._invMarkOf \|\|= gearMarker\(this\.game\)\)\(s\.id, s\.q\)/, '(made when a mounted gear cell first asks)');
  assert.match(ui, /html \+= gearMarkHTML\(mark\);/, 'a Bag slot draws its badge (over a kept picture too)');
  assert.match(ui, /\$\{gearMarkHTML\(marker\)\}/, 'item cells (bank, shops) draw the badge');
  assert.match(ui, /\+ itemTipDescription\(item\) \+ \(item\.equip \? this\._gearTip\(id, 'main', q\) : ''\)/, 'plain gear in the bank and shops shows its comparison too');
  // A bank row's art is drawn when it scrolls into view and redrawn when its mark changes.
  assert.match(trade, /ui\._bankMarkOf = gearMarker\(game\);/);
  assert.match(trade, /mark: \(\) => ui\._bankMarkOf\(id, q\), deferArt: true/, 'each copy marked by its own quality');
  assert.match(ui, /const next = typeof mark === 'function' \? mark\(\) : mark;\s*if \(next === lastMark\) return;/, 'a bank row is redrawn when its mark changes');
  assert.match(trade, /const mark = markOf\(id, q\);/, 'shop rows mark each quality separately');
  assert.match(compare, /className = `gc-equip/);
  assert.match(compare, /const mark = gearMarker\(ui\.game\)\(id, data\.quality\) \|\| '';/, 'its badge is the bag\'s');
  assert.match(ui, /this\.scheduleInventory\(\);   \/\/ the ▲ \/ ▼ on gear follow the purpose/, 'picking a purpose redraws the marks');
});

test('a Lantern hood and two ring choices lead to one stable Equip best outfit', () => {
  const g = newGame('rogue', 90);
  const fixed = {
    cape: ['fieldwork_warlord_cape_kit'], amulet: ['monsoon_sorghum_tusk_amulet'],
    weapon: ['sig_bakau_mud_lobster', 'epic'], shield: ['fieldwork_obsidian_dagger_kit', 'epic'],
    body: ['dragon_scout_jerkin'], legs: ['dragon_scout_breeches', 'epic'],
    hands: ['obsidian_scout_gloves'], feet: ['fieldwork_rune_scout_boots_kit'],
  };
  for (const [slot, copy] of Object.entries(fixed)) g.equipment.set(slot, ...copy);
  const heads = ['fieldwork_lantern_kite_head_kit', 'fieldwork_rune_scout_hood_kit'];
  const rings = ['fieldwork_orchid_ring_kit', 'monsoon_sunwheel_stag_ring'];
  const choices = new Set();
  for (const i of [0, 1]) {
    g.inventory.clear();
    g.equipment.set('head', heads[i], 'epic');
    g.equipment.set('ring', rings[i], i ? null : 'epic');
    g.inventory.add(heads[1 - i], 1, 'epic');
    g.inventory.add(rings[1 - i], 1, i ? 'epic' : null);
    g.equipBest();
    choices.add([g.equipment.get('head'), g.equipment.get('ring')].join('/'));
    assert.equal(g.equipBest(), 0, 'another press should leave both pieces in place');
    assert.equal(upgradeSlots(g, 'general').size, 0);
  }
  assert.equal(choices.size, 1);
});
