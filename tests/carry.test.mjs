// Carrying upgrades over (src/game/carry.js): putting a better piece into a
// slot moves the old piece's full refine and compatible enchantments onto it.
// Moved, not copied, so swapping back and forth never makes more of anything.
import './seed.mjs';   // seeded Math.random: no test fails on an unlucky roll
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { freshGame } from '../tools/balance/common.mjs';
import { xpForLevel, skillXpForLevel } from '../src/data/xp.js';
import { GLYPH_TIERS, glyphPower } from '../src/data/enchanting.js';
import { Equipment } from '../src/game/equipment.js';
import { planCarry, applyCarry, carrySummary } from '../src/game/carry.js';
import { gearComparison } from '../src/game/gearcomparison.js';
import { MAX_REFINE } from '../src/game/refine.js';
import { saveGame, loadGame } from '../src/game/save.js';
import { Game } from '../src/game/game.js';

const CRIT = { stat: 'crit', value: 6 };
const EMBER = { k: 'ember', t: 3, e: 2 };

/** A level-80 hero of `cls` wearing `main` (and `off` in the off-hand), with an empty pack, saying things into `said`. */
function hero(cls, main, off = null) {
  const g = freshGame(cls);
  for (const k of ['attack', 'strength', 'defence', 'ranged', 'hitpoints']) g.skills.xp[k] = skillXpForLevel(g.skills, k, 80);
  g.equipment.slots.weapon = main; g.equipment.slots.shield = off;
  g.inventory.slots = g.inventory.slots.map(() => null);
  g.said = [];
  g.msg = (m) => g.said.push(m);
  return g;
}
const slotOf = (g, id) => g.inventory.slots.findIndex((s) => s?.id === id);
function equip(g, id, opts) {
  if (slotOf(g, id) < 0) g.inventory.add(id, 1);
  g.equipItem(slotOf(g, id), opts);
}
const totalRefine = (e) => Object.values(e.refines).reduce((s, v) => s + v, 0);
const totalLines = (e) => Object.values(e.enchants).reduce((s, l) => s + l.length, 0);

test('a better weapon takes the old one\'s refine and enchant, and says so', () => {
  const g = hero('swordsman', 'iron_sword');
  g.equipment.refines.iron_sword = 8;
  g.equipment.enchants.iron_sword = [{ ...CRIT }];
  equip(g, 'rune_sword');
  const e = g.equipment;
  assert.equal(e.get('weapon'), 'rune_sword');
  assert.equal(e.refineLevel('rune_sword'), 8);
  assert.deepEqual(e.enchantLines('rune_sword'), [CRIT]);
  // Moved, not copied: the old sword is stripped of what went across.
  assert.equal(e.refineLevel('iron_sword'), 0);
  assert.deepEqual(e.enchantLines('iron_sword'), []);
  assert.ok(g.said.includes('Your ★8 refine and +6% crit chance enchant carry over to your rune sword.'), g.said.join(' | '));
  assert.equal(g.inventory.count('iron_sword'), 1, 'the old sword is back in the pack');
});

test('the full refine moves up to ★15 and a refined new piece trades levels', () => {
  const g = hero('swordsman', 'iron_sword');
  g.equipment.refines.iron_sword = MAX_REFINE;
  equip(g, 'rune_sword');
  assert.equal(g.equipment.refineLevel('rune_sword'), MAX_REFINE);
  assert.equal(g.equipment.refineLevel('iron_sword'), 0);
  assert.ok(g.said.includes('Your ★15 refine carries over to your rune sword.'), g.said.join(' | '));

  const h = hero('swordsman', 'iron_sword');
  h.equipment.refines.iron_sword = 12;
  h.equipment.refines.rune_sword = 3;
  equip(h, 'rune_sword');
  assert.equal(h.equipment.refineLevel('rune_sword'), 12);
  assert.equal(h.equipment.refineLevel('iron_sword'), 3);

  // Nothing moves when the new piece is already refined as high.
  const k = hero('swordsman', 'iron_sword');
  k.equipment.refines.iron_sword = 6;
  k.equipment.refines.rune_sword = 7;
  equip(k, 'rune_sword');
  assert.equal(k.equipment.refineLevel('rune_sword'), 7);
  assert.equal(k.equipment.refineLevel('iron_sword'), 6);
});

test('a worse piece, an empty slot or another weapon style takes nothing', () => {
  const g = hero('swordsman', 'rune_sword');
  g.equipment.refines.rune_sword = 8;
  g.equipment.enchants.rune_sword = [{ ...CRIT }];
  equip(g, 'iron_sword');
  assert.equal(g.equipment.get('weapon'), 'iron_sword');
  assert.equal(g.equipment.refineLevel('rune_sword'), 8, 'a downgrade leaves the upgrades where they are');
  assert.equal(g.equipment.refineLevel('iron_sword'), 0);
  assert.equal(g.equipment.enchantLines('rune_sword').length, 1);
  assert.ok(!g.said.some((m) => /carr(y|ies) over/.test(m)));
  // An empty slot: nothing to carry from.
  g.unequip('weapon');
  equip(g, 'rune_sword');
  assert.equal(g.equipment.refineLevel('rune_sword'), 8);
  // A pistol over a scimitar is another style: no carry, even though it rates higher.
  const e = new Equipment();
  e.slots.weapon = 'iron_scimitar'; e.refines.iron_scimitar = 5;
  assert.equal(planCarry(e, 'rune_pistol', 'weapon'), null);
  // A shield is not a weapon: an off-hand weapon never takes a shield's upgrades.
  e.slots.shield = 'steel_kiteshield'; e.refines.steel_kiteshield = 5;
  assert.equal(planCarry(e, 'rune_scimitar', 'shield'), null);
});

test('swapping back and forth never multiplies refines or enchants', () => {
  const g = hero('swordsman', 'iron_sword');
  const e = g.equipment;
  e.refines.iron_sword = 12; e.refines.rune_sword = 4;
  e.enchants.iron_sword = [{ ...CRIT }, { stat: 'haste', value: 2 }];
  e.enchants.rune_sword = [{ stat: 'bossDmg', value: 4 }];
  const refs = totalRefine(e), lines = totalLines(e);
  for (let i = 0; i < 12; i++) {
    equip(g, i % 2 ? 'iron_sword' : 'rune_sword');
    assert.equal(totalRefine(e), refs, `refine levels after swap ${i + 1}`);
    assert.equal(totalLines(e), lines, `enchant lines after swap ${i + 1}`);
    assert.ok(e.refineLevel('rune_sword') <= 12 && e.refineLevel('iron_sword') <= 12);
  }
  assert.equal(e.refineLevel('rune_sword'), 12);
  assert.equal(e.refineLevel('iron_sword'), 4);
});

test('enchant lines the new piece can\'t roll stay behind, and the move is named in chat', () => {
  const e = new Equipment();
  e.slots.amulet = 'sapphire_amulet';   // a magic amulet: Magic bonus lines
  e.enchants.sapphire_amulet = [{ stat: 'magPct', value: 3 }, { ...CRIT }];
  const plan = planCarry(e, 'ruby_amulet', 'amulet');   // a melee amulet: Physical damage bonus lines
  assert.ok(plan);
  assert.deepEqual(plan.enchants.moved, [CRIT]);
  assert.deepEqual(plan.enchants.skipped, [{ stat: 'magPct', value: 3 }]);
  applyCarry(e, plan);
  assert.deepEqual(e.enchantLines('ruby_amulet'), [CRIT]);
  assert.deepEqual(e.enchantLines('sapphire_amulet'), [{ stat: 'magPct', value: 3 }]);
  // Stronger lines on the new piece stay while old lines fill its open slots.
  const f = new Equipment();
  f.slots.amulet = 'sapphire_amulet';
  f.enchants.sapphire_amulet = [{ stat: 'crit', value: 1 }];
  f.enchants.ruby_amulet = [{ stat: 'crit', value: 5 }];
  applyCarry(f, planCarry(f, 'ruby_amulet', 'amulet'));
  assert.deepEqual(f.enchantLines('ruby_amulet'), [{ stat: 'crit', value: 5 }, { stat: 'crit', value: 1 }]);
  assert.deepEqual(f.enchantLines('sapphire_amulet'), []);
  // Mastery belongs to the gear type (every amulet shares Amulet mastery), so
  // there is nothing to move; quality stays with its own copy.
  const m = new Equipment();
  m.set('amulet', 'sapphire_amulet', 'epic'); m.setMastery('sapphire_amulet', 9000); m.refines.sapphire_amulet = 3;
  const mp = planCarry(m, 'ruby_amulet', 'amulet');
  assert.ok(mp?.refine, 'the refine still carries');
  applyCarry(m, mp);
  assert.equal(m.masteryPoints('ruby_amulet'), 9000, 'one Amulet mastery for both');
  assert.equal(m.masteryPoints('sapphire_amulet'), 9000);
  assert.equal(m.qualityIn('amulet'), 'epic', 'the carry never moves quality');
});

test('enchant transfer replaces weaker lines on full gear and keeps both sets of incompatible lines', () => {
  const e = new Equipment();
  const oldId = 'sapphire_amulet', newId = 'ruby_amulet';
  e.set('amulet', oldId);
  const magic = { stat: 'magPct', value: 5 }, physical = { stat: 'atkPct', value: 2 };
  const weakHaste = { stat: 'haste', value: 2 }, weakCrit = { stat: 'crit', value: 5 }, pierce = { stat: 'pierce', value: 9 };
  e.enchants[oldId] = [magic, CRIT, weakHaste];
  e.enchants[newId] = [physical, weakCrit, pierce];

  const plan = planCarry(e, newId, 'amulet');
  assert.deepEqual(plan.enchants.moved, [CRIT]);
  assert.deepEqual(e.enchantLines(newId), [physical, weakCrit, pierce], 'preview leaves lines in place');
  applyCarry(e, plan);
  assert.deepEqual(e.enchantLines(newId), [physical, pierce, CRIT]);
  assert.deepEqual(e.enchantLines(oldId), [magic, weakHaste, weakCrit]);
  assert.equal(totalLines(e), 6);
});

test('the tooltip preview names what would carry over', () => {
  const e = new Equipment();
  e.slots.weapon = 'iron_scimitar'; e.refines.iron_scimitar = 8; e.enchants.iron_scimitar = [{ ...CRIT }];
  assert.equal(carrySummary(planCarry(e, 'rune_scimitar', 'weapon')), '★8 refine and +6% crit chance enchant');
});

test('manual upgrades trade glyphs into open sockets by power and preserve empowerment', () => {
  const g = hero('swordsman', 'iron_sword');
  // Enchanting at the tier IV glyph's level (100 before resource levels were spaced out).
  g.skills.xp.enchanting = skillXpForLevel(g.skills, 'enchanting', GLYPH_TIERS[3].level);
  const en = g.enchanting;
  const frost = { k: 'frost', t: 1, e: 0 }, storm = { k: 'storm', t: 2, e: 0 }, weak = { k: 'ember', t: 1, e: 0 };
  en.glyphs.iron_sword = [EMBER, frost];
  en.glyphs.rune_sword = [weak, storm];
  const before = en.serialize();
  const cmp = gearComparison(g, 'rune_sword');
  assert.deepEqual(cmp.glyphs.next, ['Storm II', 'Ember III +2']);
  assert.equal(carrySummary(cmp.carry), 'Ember III +2 glyph');
  assert.deepEqual(en.serialize(), before, 'preview keeps both saved bindings in place');

  equip(g, 'rune_sword');
  assert.deepEqual(en.on('rune_sword'), [storm, EMBER]);
  assert.deepEqual(en.on('iron_sword'), [frost, weak]);
  assert.equal(en.power().ember, glyphPower(3, 2));
  assert.ok(g.said.includes('Your Ember III +2 glyph carries over to your rune sword.'));
  equip(g, 'iron_sword');
  assert.deepEqual(en.on('rune_sword'), [storm, EMBER], 'downgrading keeps the stronger bindings where they are');
});

test('armour transfers its strongest glyph and keeps exactly one glyph per piece', () => {
  const g = hero('swordsman', 'iron_sword');
  g.equipment.set('body', 'bronze_platebody');
  const en = g.enchanting;
  const ward = { k: 'ward', t: 2, e: 1 }, thorns = { k: 'thorns', t: 1, e: 0 };
  en.glyphs.bronze_platebody = [ward];
  en.glyphs.rune_platebody = [thorns];

  equip(g, 'rune_platebody');
  assert.deepEqual(en.on('rune_platebody'), [ward]);
  assert.deepEqual(en.on('bronze_platebody'), [thorns]);
  assert.equal(en.power().ward, glyphPower(2, 1));
});

test('an existing glyph in a now-locked socket keeps its position during an upgrade', () => {
  const g = hero('swordsman', 'iron_sword');
  g.skills.xp.enchanting = skillXpForLevel(g.skills, 'enchanting', 55);
  const en = g.enchanting;
  const frost = { k: 'frost', t: 1, e: 0 }, storm = { k: 'storm', t: 2, e: 0 };
  en.glyphs.iron_sword = [EMBER];
  en.glyphs.rune_sword = [frost, storm];

  equip(g, 'rune_sword');
  assert.deepEqual(en.on('rune_sword'), [EMBER, storm]);
  assert.deepEqual(en.on('iron_sword'), [frost]);
});

test('dual wielding: each hand carries on its own, and each copy of a twin pair keeps its own record', () => {
  // The off-hand's scimitar passes its upgrades to a better off-hand scimitar; the main hand is untouched.
  const g = hero('corsair', 'rune_scimitar', 'iron_scimitar');
  g.equipment.refines.iron_scimitar = 6;
  g.equipment.enchants.iron_scimitar = [{ ...CRIT }];
  equip(g, 'adamant_scimitar', { offhand: true });
  assert.equal(g.equipment.get('shield'), 'adamant_scimitar');
  assert.equal(g.equipment.refineLevel('adamant_scimitar'), 6);
  assert.deepEqual(g.equipment.enchantLines('adamant_scimitar'), [CRIT]);
  assert.equal(g.equipment.refineLevel('rune_scimitar'), 0, 'the main hand gains nothing');

  // A pair of iron scimitars: replacing the main copy carries the main copy's
  // upgrades, and the copy left in the off-hand keeps its own (the glyph they
  // share stays with the copy still worn)...
  const h = hero('corsair', 'iron_scimitar', 'iron_scimitar');
  h.equipment.refines.iron_scimitar = 5;
  h.equipment.offRefines.iron_scimitar = 3;
  h.enchanting.glyphs.iron_scimitar = [EMBER];
  equip(h, 'rune_scimitar');
  assert.equal(h.equipment.get('weapon'), 'rune_scimitar');
  assert.equal(h.equipment.refineLevel('rune_scimitar'), 5, 'the main copy\'s ★5 moves to the new weapon');
  assert.equal(h.equipment.refineLevel('iron_scimitar', h.equipment.copyIn('shield')), 3, 'the off-hand copy keeps its own ★3');
  assert.equal(h.equipment.refineLevel('iron_scimitar', 'off'), 0);
  assert.deepEqual(h.enchanting.on('iron_scimitar'), [EMBER]);
  assert.deepEqual(h.enchanting.on('rune_scimitar'), []);
  // ...and replacing the second one carries its upgrades and the glyph over.
  equip(h, 'mithril_scimitar', { offhand: true });
  assert.equal(h.equipment.get('shield'), 'mithril_scimitar');
  assert.equal(h.equipment.refineLevel('mithril_scimitar'), 3);
  assert.equal(h.equipment.refineLevel('rune_scimitar'), 5);
  assert.equal(h.equipment.refineLevel('iron_scimitar'), 0);
  assert.deepEqual(h.enchanting.on('iron_scimitar'), []);
  assert.deepEqual(h.enchanting.on('mithril_scimitar'), [EMBER]);
});

test('Equip best: every dual wielder\'s twin pair carries its upgrades, one better copy at a time', () => {
  const HASTE = { stat: 'haste', value: 3 };
  for (const [cls, weak, strong] of [['rogue', 'iron_dagger', 'rune_dagger'],
    ['pistoler', 'iron_pistol', 'rune_pistol'], ['ninja', 'iron_shuriken', 'rune_shuriken'], ['corsair', 'iron_scimitar', 'rune_scimitar']]) {
    const g = hero(cls, weak, weak), e = g.equipment;
    e.refines[weak] = 10; e.enchants[weak] = [{ ...CRIT }];
    e.offRefines[weak] = 7; e.offEnchants[weak] = [{ ...HASTE }];
    // One better copy drops: it goes in the main hand with the main copy's upgrades,
    // and the copy left in the off-hand keeps its own.
    g.inventory.add(strong, 1);
    g.equipBest();
    assert.equal(e.get('weapon'), strong, cls);
    assert.equal(e.refineLevel(strong), 10, `${cls}: the new weapon takes ★10`);
    assert.deepEqual(e.enchantLines(strong), [CRIT], cls);
    assert.equal(e.get('shield'), weak, cls);
    assert.equal(e.refineLevel(weak, e.copyIn('shield')), 7, `${cls}: the off-hand copy keeps its ★7`);
    assert.deepEqual(e.enchantLines(weak, e.copyIn('shield')), [HASTE], cls);
    // A second better copy: the pair is whole again with both sets of upgrades.
    g.inventory.add(strong, 1);
    g.equipBest();
    assert.ok(e.twinWorn(strong), cls);
    assert.equal(e.refineLevel(strong), 10, cls);
    assert.equal(e.refineLevel(strong, 'off'), 7, cls);
    assert.deepEqual(e.enchantLines(strong, 'off'), [HASTE], cls);
    assert.equal(e.refineLevel(weak) + e.refineLevel(weak, 'off'), 0, `${cls}: nothing left behind or copied`);
  }
});

test('the Gear panel\'s General, Packs and Bosses outfits carry a twin pair\'s upgrades', () => {
  const HASTE = { stat: 'haste', value: 3 };
  for (const purpose of ['general', 'packs', 'bosses']) {
    for (const [cls, weak, strong] of [['rogue', 'iron_dagger', 'rune_dagger'],
      ['ninja', 'iron_shuriken', 'rune_shuriken'], ['corsair', 'iron_scimitar', 'rune_scimitar']]) {
      const g = hero(cls, weak, weak), e = g.equipment, at = `${cls} ${strong} for ${purpose}`;
      e.refines[weak] = 10; e.enchants[weak] = [{ ...CRIT }];
      e.offRefines[weak] = 7; e.offEnchants[weak] = [{ ...HASTE }];
      g.inventory.add(strong, 1);
      g.equipBest(purpose);
      assert.equal(e.get('weapon'), strong, at);
      assert.equal(e.refineLevel(strong), 10, `${at}: the new weapon takes ★10`);
      assert.deepEqual(e.enchantLines(strong), [CRIT], at);
      assert.equal(e.get('shield'), weak, at);
      assert.equal(e.refineLevel(weak, e.copyIn('shield')), 7, `${at}: the off-hand copy keeps its ★7`);
      assert.deepEqual(e.enchantLines(weak, e.copyIn('shield')), [HASTE], at);
      g.inventory.add(strong, 1);
      g.equipBest(purpose);
      assert.ok(e.twinWorn(strong), at);
      assert.equal(e.refineLevel(strong), 10, at);
      assert.equal(e.refineLevel(strong, 'off'), 7, at);
      assert.deepEqual(e.enchantLines(strong, 'off'), [HASTE], at);
      assert.equal(e.refineLevel(weak) + e.refineLevel(weak, 'off'), 0, `${at}: nothing left behind or copied`);
    }
  }
});

test('the Gear panel\'s Equip best in slot (General, Packs, Bosses) carries a single weapon\'s and each armour piece\'s upgrades', () => {
  for (const purpose of ['general', 'packs', 'bosses']) {
    const g = hero('swordsman', 'iron_sword'), e = g.equipment;
    e.slots.head = 'iron_full_helm';
    e.refines.iron_sword = 10; e.enchants.iron_sword = [{ ...CRIT }];
    e.refines.iron_full_helm = 6; e.enchants.iron_full_helm = [{ stat: 'haste', value: 2 }];
    g.inventory.add('rune_sword', 1);
    g.inventory.add('rune_full_helm', 1);
    g.equipBest(purpose);
    assert.equal(e.get('weapon'), 'rune_sword', purpose);
    assert.equal(e.refineLevel('rune_sword'), 10, `${purpose}: the new sword takes ★10`);
    assert.deepEqual(e.enchantLines('rune_sword'), [CRIT], purpose);
    assert.equal(e.refineLevel('iron_sword'), 0, `${purpose}: nothing left behind or copied`);
    assert.equal(e.get('head'), 'rune_full_helm', purpose);
    assert.equal(e.refineLevel('rune_full_helm'), 6, `${purpose}: the new helm takes ★6`);
    assert.deepEqual(e.enchantLines('rune_full_helm'), [{ stat: 'haste', value: 2 }], purpose);
    assert.equal(e.refineLevel('iron_full_helm'), 0, purpose);
  }
});

test('a twin formed around a lone off-hand copy keeps that copy\'s upgrades in the off-hand', () => {
  const HASTE = { stat: 'haste', value: 3 };
  const g = hero('rogue', 'iron_dagger', 'rune_dagger'), e = g.equipment;
  e.refines.iron_dagger = 10; e.enchants.iron_dagger = [{ ...CRIT }];
  e.refines.rune_dagger = 5; e.enchants.rune_dagger = [{ ...HASTE }];
  g.inventory.add('rune_dagger', 1);
  g.equipBest();
  assert.ok(e.twinWorn('rune_dagger'));
  assert.equal(e.refineLevel('rune_dagger'), 10, 'the new main copy takes the retired dagger\'s ★10');
  assert.deepEqual(e.enchantLines('rune_dagger'), [CRIT]);
  assert.equal(e.refineLevel('rune_dagger', 'off'), 5, 'the copy already in the off-hand keeps its ★5');
  assert.deepEqual(e.enchantLines('rune_dagger', 'off'), [HASTE]);
  assert.equal(e.refineLevel('iron_dagger'), 0);
});

test('a main-hand upgrade takes the shared glyph after replacing the twin with a shield', () => {
  const g = hero('corsair', 'iron_scimitar', 'iron_scimitar');
  g.enchanting.glyphs.iron_scimitar = [EMBER];
  equip(g, 'bronze_kiteshield');
  equip(g, 'rune_scimitar', { offhand: false });
  assert.equal(g.equipment.get('weapon'), 'rune_scimitar');
  assert.equal(g.equipment.get('shield'), 'bronze_kiteshield');
  assert.deepEqual(g.enchanting.on('iron_scimitar'), []);
  assert.deepEqual(g.enchanting.on('rune_scimitar'), [EMBER]);
});

test('replacing one of two matching scimitars transfers that hand’s upgrades', () => {
  const g = hero('corsair', 'rune_scimitar', 'rune_scimitar');
  const e = g.equipment, haste = { stat: 'haste', value: 3 };
  e.refines.rune_scimitar = MAX_REFINE;
  e.enchants.rune_scimitar = [CRIT];
  e.offRefines.rune_scimitar = 8;
  e.offEnchants.rune_scimitar = [haste];
  g.enchanting.glyphs.rune_scimitar = [EMBER];

  assert.equal(gearComparison(g, 'dragon_scimitar', null, 'weapon').carry.refine.carried, MAX_REFINE);
  equip(g, 'dragon_scimitar');
  assert.equal(e.refineLevel('dragon_scimitar'), MAX_REFINE);
  assert.deepEqual(e.enchantLines('dragon_scimitar'), [CRIT]);
  assert.equal(e.refineLevel('rune_scimitar', e.copyIn('shield')), 8);
  assert.deepEqual(e.enchantLines('rune_scimitar', e.copyIn('shield')), [haste]);
  assert.deepEqual(g.enchanting.on('rune_scimitar'), [EMBER]);

  equip(g, 'dragon_scimitar', { offhand: true });
  assert.equal(e.refineLevel('dragon_scimitar'), MAX_REFINE);
  assert.equal(e.refineLevel('dragon_scimitar', 'off'), 8);
  assert.deepEqual(e.enchantLines('dragon_scimitar', 'off'), [haste]);
  assert.equal(e.refineLevel('rune_scimitar'), 0);
  assert.equal(e.refineLevel('rune_scimitar', 'off'), 0);
  assert.deepEqual(g.enchanting.on('dragon_scimitar'), [EMBER]);
});

test('matching an existing off-hand scimitar preserves both sets of upgrades', () => {
  const g = hero('corsair', 'iron_scimitar', 'rune_scimitar');
  const e = g.equipment, haste = { stat: 'haste', value: 3 };
  e.refines.iron_scimitar = MAX_REFINE;
  e.enchants.iron_scimitar = [CRIT];
  e.refines.rune_scimitar = 8;
  e.enchants.rune_scimitar = [haste];

  equip(g, 'rune_scimitar', { offhand: false });
  assert.ok(e.twinWorn('rune_scimitar'));
  assert.equal(e.refineLevel('rune_scimitar'), MAX_REFINE);
  assert.deepEqual(e.enchantLines('rune_scimitar'), [CRIT]);
  assert.equal(e.refineLevel('rune_scimitar', 'off'), 8);
  assert.deepEqual(e.enchantLines('rune_scimitar', 'off'), [haste]);
});

test('fitting a second scimitar by hand carries the previous off-hand’s upgrades', () => {
  const g = hero('corsair', 'iron_scimitar', 'iron_scimitar');
  const e = g.equipment;
  e.refines.iron_scimitar = 12;
  e.offRefines.iron_scimitar = MAX_REFINE;
  e.offEnchants.iron_scimitar = [CRIT];
  g.inventory.add('dragon_scimitar', 2);

  equip(g, 'dragon_scimitar', { offhand: false });
  assert.equal(e.get('shield'), 'iron_scimitar');
  assert.equal(g.inventory.count('dragon_scimitar'), 1);
  equip(g, 'dragon_scimitar', { offhand: true });
  assert.ok(e.twinWorn('dragon_scimitar'));
  assert.equal(e.refineLevel('dragon_scimitar'), 12);
  assert.equal(e.refineLevel('dragon_scimitar', 'off'), MAX_REFINE);
  assert.deepEqual(e.enchantLines('dragon_scimitar', 'off'), [CRIT]);
  assert.equal(e.refineLevel('iron_scimitar', 'off'), 0);
});

test('Equip best carries upgrades over too', () => {
  const g = hero('swordsman', 'iron_sword');
  g.equipment.refines.iron_sword = 8;
  g.equipment.enchants.iron_sword = [{ ...CRIT }];
  g.inventory.add('rune_sword', 1);
  g.equipBest();
  assert.equal(g.equipment.get('weapon'), 'rune_sword');
  assert.equal(g.equipment.refineLevel('rune_sword'), 8);
  assert.deepEqual(g.equipment.enchantLines('rune_sword'), [CRIT]);
  assert.equal(g.equipment.refineLevel('iron_sword'), 0);
  assert.equal(g.equipBest(), 0, 'and it doesn\'t swap back');
});

test('Equip best carries the full refine and enchant lines when its winner ranks lower in the gear guide', () => {
  const g = hero('swordsman', 'starmetal_sword');
  const e = g.equipment;
  for (const slot of Object.keys(e.slots)) if (slot !== 'weapon') e.clearSlot(slot);
  for (const skill of Object.keys(g.skills.xp)) g.skills.xp[skill] = skillXpForLevel(g.skills, skill, 250);
  e.refines.starmetal_sword = MAX_REFINE;
  e.refines.merlion_blade = 3;
  e.enchants.starmetal_sword = [CRIT];
  e.enchants.merlion_blade = [{ stat: 'haste', value: 7 }];
  g.enchanting.glyphs.starmetal_sword = [EMBER];
  g.inventory.add('merlion_blade', 1);
  assert.equal(planCarry(e, 'merlion_blade', 'weapon'), null, 'the manual comparison ranks the blade lower');

  assert.equal(g.equipBest(), 1);
  assert.equal(e.get('weapon'), 'merlion_blade');
  assert.equal(e.refineLevel('merlion_blade'), MAX_REFINE);
  assert.equal(e.refineLevel('starmetal_sword'), 3);
  assert.deepEqual(e.enchantLines('merlion_blade'), [{ stat: 'haste', value: 7 }, CRIT]);
  assert.deepEqual(e.enchantLines('starmetal_sword'), []);
  assert.deepEqual(g.enchanting.on('merlion_blade'), [EMBER]);
  assert.deepEqual(g.enchanting.on('starmetal_sword'), []);
  assert.equal(g.equipBest(), 0);
});

test('a save from before carrying loads, and carrying works on it', () => {
  const g = hero('swordsman', 'iron_sword');
  g.equipment.refines.iron_sword = 9;
  g.equipment.enchants.iron_sword = [{ ...CRIT }];
  assert.ok(saveGame(g));
  const g2 = new Game();
  assert.ok(loadGame(g2));
  g2.ui = new Proxy({}, { get: () => () => {} });
  g2.msg = () => {};
  assert.equal(g2.equipment.refineLevel('iron_sword'), 9);
  g2.inventory.slots = g2.inventory.slots.map(() => null);
  g2.inventory.add('rune_sword', 1);
  g2.equipItem(slotOf(g2, 'rune_sword'));
  assert.equal(g2.equipment.refineLevel('rune_sword'), 9);
  assert.deepEqual(g2.equipment.enchantLines('rune_sword'), [CRIT]);
  // An older equipment block (no quality tally, no refines) loads as before.
  const e = new Equipment();
  e.load({ weapon: 'iron_scimitar', _mastery: {}, _enchants: { iron_scimitar: [CRIT] } });
  assert.equal(e.get('weapon'), 'iron_scimitar');
  assert.deepEqual(e.enchantLines('iron_scimitar'), [CRIT]);
});
