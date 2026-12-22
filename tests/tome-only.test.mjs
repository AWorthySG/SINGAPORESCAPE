import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLASSES, canWear, starterWeapon } from '../src/data/classes.js';
import { HIGH_TIERS, highGearId } from '../src/data/aworthyEquipment.js';
import { fieldGearId } from '../src/data/fieldMaterials.js';
import { ITEMS } from '../src/data/items.js';
import { skillXpForLevel } from '../src/data/xp.js';
import { offhandBlocked } from '../src/game/equipment.js';
import { Game } from '../src/game/game.js';
import { gearComparison } from '../src/game/gearcomparison.js';
import { captureLoadout, inspectLoadout } from '../src/game/loadouts.js';
import { restoreSnapshot, snapshot } from '../src/game/save.js';
import { carriedForSlot, gearSlotLabel } from '../src/ui/gearcompareui.js';

test('every Magic class can pair its own weapon with ordinary and fitted tomes only', () => {
  const designs = ['novice_tome', 'arcane_tome', 'merlion_tome', 'abyssal_margin_tome', 'aworthy_tome',
    ...HIGH_TIERS.map((tier) => highGearId(tier, 'aworthy_tome')),
    // Later tomes: the Azurite codex (a crafted sidegrade) and the Monsoon Trails bosses' tomes.
    'azurite_codex', 'monsoon_pearl_pincer_tome', 'monsoon_ricecake_regent_tome', 'monsoon_rattan_matron_tome', 'monsoon_typhoon_swallow_tome'];
  const tomes = new Set(designs.flatMap((id) => [id, fieldGearId(id)]));
  const pieces = Object.values(ITEMS).filter((it) => it.equip?.slot === 'shield');
  for (const cls of CLASSES.filter((c) => c.style === 'magic')) {
    assert.equal(gearSlotLabel('shield', cls.id), 'Tome');
    const mains = [starterWeapon(cls.id), null];
    for (const { id } of pieces) {
      assert.equal(canWear(cls.id, id), tomes.has(id), `${cls.name} · ${id}`);
      for (const main of mains) assert.equal(offhandBlocked(main, id, cls.id), !tomes.has(id), `${cls.name} · ${main} · ${id}`);
    }
  }
  assert.ok(canWear('knight', 'rune_kiteshield'));
  assert.ok(canWear('swordsman', 'rune_buckler'));
  assert.ok(canWear('fisher', 'bronze_tackle_box'));
  assert.equal(canWear('ninja', 'novice_tome'), false);
});

function zealot() {
  const game = new Game({ wildTrees: false });
  game.newGame();
  game.chooseClass('zealot');
  game.skills.xp.magic = game.skills.xp.defence = skillXpForLevel(game.skills, 'magic', 99);
  return game;
}

test('manual and automatic equipment, comparisons, the slot picker and saved outfits agree', () => {
  const game = zealot();
  const tome = fieldGearId('merlion_tome');
  game.inventory.add(tome, 1);
  const messages = [];
  game.msg = (message) => messages.push(message);
  for (const id of ['wooden_shield', 'rune_buckler', fieldGearId('rune_kiteshield')]) {
    game.inventory.add(id, 1);
    game.equipItem(game.inventory.slots.findIndex((s) => s?.id === id));
    assert.match(messages.at(-1), /tome/i);
    assert.equal(game.inventory.count(id), 1);
    assert.equal(game._canEquipNow(id), false);
    assert.equal(gearComparison(game, id).ready, false);
    const set = captureLoadout(game, 'Shield');
    set.gear.shield = { id, q: null };
    assert.equal(inspectLoadout(game, set).ready, false);
  }
  assert.deepEqual(carriedForSlot(game, 'shield').map((s) => s.id), [tome]);
  game.equipBest();
  assert.equal(game.equipment.get('shield'), tome);
  const orb = starterWeapon('priest');
  const censer = game.equipment.get('weapon');
  game.inventory.add(orb, 1);
  game.equipItem(game.inventory.slots.findIndex((s) => s?.id === orb));
  assert.equal(game.equipment.get('weapon'), censer);
  assert.equal(game.inventory.count(orb), 1);
  assert.equal(gearComparison(game, orb).ready, false);
  assert.equal(game.equipment.get('shield'), tome);
});

test('a legacy shield goes to the bank once with its upgrades, preserving valid tome loadouts', () => {
  const old = zealot(), id = fieldGearId('rune_buckler');
  old.equipment.set('shield', 'novice_tome');
  const tomeSet = captureLoadout(old, 'Tome');
  old.inventory.add('novice_tome', 1);
  old.equipment.set('shield', id, 'epic');
  old.equipment.refines[id] = 5;
  old.equipment.enchants[id] = [{ stat: 'crit', value: 1 }];
  old.loadouts = [captureLoadout(old, 'Buckler'), tomeSet];
  const game = new Game({ wildTrees: false });
  assert.equal(restoreSnapshot(game, snapshot(old)), true);
  assert.equal(game.equipment.get('shield'), null);
  assert.ok(game.bank.items.some((piece) => piece.id === id && piece.q === 'epic'));
  assert.equal(game.equipment.refineLevel(id), 5);
  assert.deepEqual(game.equipment.enchantLines(id), [{ stat: 'crit', value: 1 }]);
  assert.equal(game.loadouts[0].gear.shield, null);
  assert.equal(game.loadouts[1].gear.shield.id, 'novice_tome');
  game.equipItem(game.inventory.slots.findIndex((s) => s?.id === 'novice_tome'));
  assert.equal(restoreSnapshot(game, snapshot(game)), true);
  assert.equal(game.equipment.get('shield'), 'novice_tome');
  assert.equal(game.bank.count(id), 1);
});
