import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLASSES } from '../src/data/classes.js';
import { COMBAT_METALS, ITEMS } from '../src/data/items.js';
import { HIGH_TIERS } from '../src/data/aworthyEquipment.js';
import { fieldGearId } from '../src/data/fieldMaterials.js';
import { Game } from '../src/game/game.js';
import { restoreSnapshot, snapshot } from '../src/game/save.js';
import { EQUIP_SLOTS } from '../src/game/equipment.js';
import { migrateWeaponSave, retiredWeaponId } from '../src/game/weaponMigration.js';

const fresh = cls => {
  const game = new Game({ wildTrees: false });
  game.newGame();
  game.chooseClass(cls);
  return game;
};
function outfit(name, id, q = null, off = null) {
  const gear = Object.fromEntries(EQUIP_SLOTS.map(slot => [slot, null]));
  gear.weapon = { id, q };
  gear.shield = off;
  return { name, gear, blessings: [] };
}

test('retired metal, fitted and workshop designs map to a real primary for every class', () => {
  for (const { id, weapon } of CLASSES) {
    for (const tier of [...COMBAT_METALS, ...HIGH_TIERS.map(t => t.key), 'aworthy']) {
      const old = tier + '_crossbow';
      const next = retiredWeaponId(old, id);
      assert.equal(ITEMS[next]?.equip?.weaponType, weapon, id + '/' + tier);
      assert.equal(ITEMS[retiredWeaponId(fieldGearId(old), id)]?.fieldBase, next);
      if (tier === 'aworthy') assert.ok(ITEMS[next].aworthy);
      if (HIGH_TIERS.some(t => t.key === tier)) assert.equal(ITEMS[next].highTier, tier);
    }
  }
  assert.equal(retiredWeaponId('breakwater_crossbow', 'archer'), 'yew_shortbow');
  assert.equal(retiredWeaponId('fieldwork_breakwater_crossbow_kit', 'sniper'), 'fieldwork_rune_rifle_kit');
  assert.equal(retiredWeaponId('bronze_crossbow', null), 'longbow');
  assert.equal(retiredWeaponId('glass_orb', 'wizard'), 'glass_orb');
  assert.equal(retiredWeaponId('fake_parang', 'corsair'), 'fake_parang');
});

test('a Corsair keeps both upgraded hands, quality stacks and family progress through a second load', () => {
  const data = snapshot(fresh('corsair')), eq = data.equipment;
  eq.weapon = eq.shield = 'iron_parang';
  eq._slotQuality = { weapon: 'epic', shield: 'fine' };
  eq._refines = { iron_parang: 11, iron_scimitar: 3 };
  eq._offRefines = { iron_parang: 7 };
  eq._enchants = { iron_parang: [{ stat: 'crit', value: 2 }], iron_scimitar: [{ stat: 'haste', value: 1 }] };
  eq._offEnchants = { iron_parang: [{ stat: 'pierce', value: 2 }] };
  eq._mastery = { 'weapon:scimitar': 100, 'weapon:parang': 250 };
  eq._weaponGrowth = { kills: { scimitar: 30, parang: 70 }, bosses: { parang: 2 }, forms: { parang: { rank: 1, path: 'sunbird' } } };
  data.enchanting.glyphs = { iron_parang: [{ k: 'ember', t: 2, e: 1 }] };
  data.bank = [{ id: 'iron_parang', qty: 4 }, { id: 'iron_scimitar', qty: 3 }, { id: 'iron_parang', qty: 1, q: 'mythic' }];
  data.inventory = [{ id: 'iron_parang', qty: 1, q: 'fine' }];
  data.bankKeep = ['iron_parang'];
  data.bankKits = [{ name: 'Trip', items: [{ id: 'iron_parang', qty: 1 }, { id: 'iron_scimitar', qty: 2 }] }];
  data.loadouts = [outfit('Twin', 'iron_parang', 'epic', { id: 'iron_parang', q: 'fine' })];
  data.player.targetPriority = 'lowHP';
  const g = fresh('corsair');
  assert.ok(restoreSnapshot(g, data));
  const first = snapshot(g);
  assert.ok(restoreSnapshot(g, first));
  assert.equal(g.player.targetPriority, 'lowHP');
  assert.equal(g.equipment.get('weapon'), 'iron_scimitar');
  assert.equal(g.equipment.get('shield'), 'iron_scimitar');
  assert.equal(g.equipment.qualityIn('shield'), 'fine');
  assert.equal(g.equipment.refineLevel('iron_scimitar'), 11);
  assert.equal(g.equipment.refineLevel('iron_scimitar', 'off'), 7);
  assert.equal(g.equipment.enchantLines('iron_scimitar').length, 2);
  assert.equal(g.equipment.enchantLines('iron_scimitar', 'off')[0].stat, 'pierce');
  assert.equal(g.equipment.masteryXp('iron_scimitar'), 350);
  assert.equal(g.equipment.weaponGrowth.kills.scimitar, 100);
  assert.deepEqual(g.equipment.weaponGrowth.forms.scimitar, { rank: 1, path: 'sunbird' });
  assert.deepEqual(g.enchanting.on('iron_scimitar'), [{ k: 'ember', t: 2, e: 1 }]);
  assert.equal(g.bank.count('iron_scimitar'), 8);
  assert.equal(g.inventory.countQ('iron_scimitar', 'fine'), 1);
  assert.ok(g.bankKeep.has('iron_scimitar'));
  assert.deepEqual(g.bankKits[0].items, [{ id: 'iron_scimitar', qty: 3 }]);
  assert.equal(g.loadouts[0].gear.shield.id, 'iron_scimitar');
});

test('a former dual wielder with a two-handed primary banks the spare and recovers excess glyphs', () => {
  const data = {
    jobClass: 'brawler', equipment: { weapon: 'iron_kerambit', shield: 'iron_kerambit', _slotQuality: { shield: 'superior' } },
    loadouts: [outfit('Claws', 'iron_kerambit', null, { id: 'iron_kerambit', q: 'superior' })],
    enchanting: { glyphs: { iron_kerambit: [{ k: 'gale', t: 1, e: 1 }], iron_claws: [{ k: 'ember', t: 3 }, { k: 'frost', t: 3 }] } },
  };
  assert.ok(migrateWeaponSave(data));
  assert.equal(data.equipment.weapon, 'iron_claws');
  assert.equal(data.equipment.shield, null);
  assert.equal(data.loadouts[0].gear.shield, null);
  assert.deepEqual(data.bank, [{ id: 'iron_claws', qty: 1, q: 'superior' }, { id: 'gale_glyph_1', qty: 1 }, { id: 'arcane_shard', qty: 1 }]);
  const after = structuredClone(data);
  assert.equal(migrateWeaponSave(data), false);
  assert.deepEqual(data, after);
});

test('only magic copies used by a worn or saved outfit are exchanged, preserving spare and unrelated gear', () => {
  const data = {
    jobClass: 'tuition_teacher', equipment: { weapon: 'rune_orb', _slotQuality: { weapon: 'epic' } },
    loadouts: [outfit('Daily', 'rune_orb', 'epic'), outfit('Boss', 'rune_orb', 'fine'), outfit('Trip', 'rune_orb', 'fine')],
    bank: [{ id: 'rune_orb', qty: 3, q: 'fine' }, { id: 'rune_orb', qty: 2, q: 'epic' }, { id: 'jade_censer', qty: 1 }],
  };
  assert.ok(migrateWeaponSave(data));
  assert.equal(data.equipment.weapon, 'rune_workbook');
  assert.ok(data.loadouts.every(set => set.gear.weapon.id === 'rune_workbook'));
  assert.deepEqual(data.bank, [{ id: 'rune_orb', qty: 2, q: 'fine' }, { id: 'rune_orb', qty: 2, q: 'epic' },
    { id: 'jade_censer', qty: 1 }, { id: 'rune_workbook', qty: 1, q: 'fine' }]);
  for (const [jobClass, weapon] of [['dancer', 'rune_fan'], ['monk', 'rune_monk_gloves'], ['priest', 'jade_orb'], ['zealot', 'jade_censer']]) {
    const current = { jobClass, equipment: { weapon } };
    assert.equal(migrateWeaponSave(current), false);
    assert.equal(current.equipment.weapon, weapon);
  }
});
