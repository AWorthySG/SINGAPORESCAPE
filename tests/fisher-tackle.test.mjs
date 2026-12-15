import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS } from '../src/data/items.js';
import { canWear } from '../src/data/classes.js';
import { CRAFT } from '../src/data/crafting.js';
import { fieldGearId } from '../src/data/fieldMaterials.js';
import { MONSOON_GEAR, MONSOON_TACKLE } from '../src/data/monsoonGear.js';
import { Game } from '../src/game/game.js';
import { itemKind } from '../src/game/encyclopedia.js';
import { gearComparison } from '../src/game/gearcomparison.js';
import { captureLoadout, inspectLoadout } from '../src/game/loadouts.js';
import { loadGame, saveGame } from '../src/game/save.js';
import { itemSources } from '../src/game/skillguide.js';
import { itemArtSrc } from '../src/render/icons.js';

const fresh = (classId) => {
  const game = new Game({ wildTrees: false });
  game.newGame();
  game.chooseClass(classId);
  return game;
};
const equip = (game, id) => game.equipItem(game.inventory.slots.findIndex((s) => s?.id === id));

test('each quiver tier has a Fisher-only tackle box with an acquisition recipe', () => {
  const ids = Object.keys(ITEMS).filter((id) => id.endsWith('_quiver'));
  assert.equal(ids.length, 23);
  for (const quiver of ids) {
    const id = quiver.replace('_quiver', '_tackle_box');
    const item = ITEMS[id];
    assert.ok(item?.equip.tackleBox, id);
    assert.deepEqual(item.equip.bonuses, ITEMS[quiver].equip.bonuses);
    assert.equal(canWear('fisher', id), true);
    assert.equal(canWear('ranger', id), false);
    assert.equal(canWear(null, id), false);
    assert.equal(canWear('fisher', quiver), false);
    assert.ok(itemSources(id).some((source) => source.kind === 'recipe'), `${item.name} is obtainable`);
  }
});

test('Fishers can make each Monsoon box directly and rework it with the matching quiver bonuses', () => {
  const boxes = Object.keys(MONSOON_TACKLE);
  assert.equal(boxes.length, 4);
  for (const id of boxes) {
    const quiver = id.replace(/_tackle_box$/, '_quiver');
    assert.ok(MONSOON_GEAR[quiver] && !MONSOON_GEAR[id]);
    const recipe = CRAFT.find(r => r.result === id);
    assert.equal(recipe.level, CRAFT.find(r => r.result === quiver).level);
    assert.ok(recipe.upgrade && recipe.tool === 'chisel' && recipe.xp > 0);
    assert.ok(recipe.inputs.some(i => i.id === 'barbed_hooks' && i.qty === 10));
    assert.ok(recipe.inputs.some(i => i.id === 'relic_' + ITEMS[id].monsoonBoss && i.qty === 1));
    assert.ok(recipe.inputs.every(i => ITEMS[i.id] && !ITEMS[i.id].equip && i.qty > 0));
    for (const [box, match] of [[id, quiver], [fieldGearId(id), fieldGearId(quiver)]]) {
      assert.deepEqual(ITEMS[box].equip, { ...ITEMS[match].equip, classId: 'fisher', tackleBox: true });
      assert.ok(canWear('fisher', box) && !canWear('ranger', box));
      assert.equal(itemArtSrc(box).split('?')[0], `assets/icons/item-${box}.webp`);
    }
  }
});

test('the Fisher keeps tackle when switching weapons and Equip best picks a better box', () => {
  const game = fresh('fisher');
  const equipped = () => game.equipment.get('shield');
  assert.equal(equipped(), 'bronze_tackle_box');
  for (const id of ['iron_crossbow', 'iron_tackle_box', 'iron_quiver', 'wooden_shield']) game.inventory.add(id, 1);
  assert.equal(gearComparison(game, 'iron_crossbow').stowed, null);
  assert.equal(gearComparison(game, 'iron_quiver').ready, false);
  equip(game, 'iron_quiver');
  equip(game, 'wooden_shield');
  equip(game, 'iron_crossbow');
  assert.equal(game.equipment.get('weapon'), 'iron_crossbow');
  assert.equal(equipped(), 'bronze_tackle_box');
  game.equipBest();
  // Equip best weighs every weapon type the Fisher wields: its own rod hits
  // harder than the iron crossbow, and the better box goes on beside it.
  assert.equal(game.equipment.get('weapon'), 'bronze_casting_rod');
  assert.equal(equipped(), 'iron_tackle_box');
  equip(game, 'iron_crossbow');
  assert.equal(game.equipment.get('weapon'), 'iron_crossbow');
  assert.equal(equipped(), 'iron_tackle_box');
});

test('gathering fishing rods and Fisher combat rods stay in their own equipment families', () => {
  const game = fresh('fisher');
  assert.equal(itemKind('fishing_rod'), 'Fishing tool');
  assert.match(itemKind('bronze_casting_rod'), /^Fisher combat weapon/);
  assert.match(ITEMS.eternal_rod.name, /fishing rod$/);
  assert.match(ITEMS.eternal_casting_rod.name, /combat rod$/);
  assert.equal(game.hasTool('rod'), true);
  equip(game, 'fishing_rod');
  assert.equal(game.equipment.get('weapon'), 'bronze_casting_rod');
  game.inventory.remove('fishing_rod', 1);
  assert.equal(game.hasTool('rod'), false, 'the equipped combat rod cannot gather fish');
});

test('a Ranger still wears a quiver with a crossbow and cannot equip tackle', () => {
  const game = fresh('ranger');
  game.inventory.add('iron_crossbow', 1);
  game.inventory.add('iron_tackle_box', 1);
  equip(game, 'iron_crossbow');
  equip(game, 'iron_tackle_box');
  assert.equal(game.equipment.get('weapon'), 'iron_crossbow');
  assert.equal(game.equipment.get('shield'), 'bronze_quiver');
  assert.equal(game.inventory.count('iron_tackle_box'), 1);
});

test('a returning Fisher keeps a legacy quiver and its upgrades and receives tackle once', () => {
  const saved = new Map();
  const storage = globalThis.localStorage;
  globalThis.localStorage = { getItem: (k) => saved.get(k) ?? null, setItem: (k, v) => saved.set(k, v), removeItem: (k) => saved.delete(k) };
  try {
    const old = fresh('fisher');
    old.fisherTackleGiven = false;
    old.skills.xp.ranged = 1000000;
    old.skills.xp.defence = 1000000;
    old.equipment.set('weapon', 'iron_crossbow');
    old.equipment.set('shield', 'iron_quiver', 'epic');
    old.equipment.refines.iron_quiver = 5;
    old.equipment.enchants.iron_quiver = [{ stat: 'crit', value: 1 }];
    old.loadouts = [captureLoadout(old, 'Crossbow')];
    assert.equal(saveGame(old), true);

    const game = new Game({ wildTrees: false });
    assert.equal(loadGame(game), true);
    assert.equal(game.equipment.get('shield'), 'iron_tackle_box');
    assert.ok(game.inventory.slots.some((s) => s?.id === 'iron_quiver' && s.q === 'epic'));
    assert.equal(game.equipment.refineLevel('iron_quiver'), 5);
    assert.deepEqual(game.equipment.enchantLines('iron_quiver'), [{ stat: 'crit', value: 1 }]);
    assert.equal(game.loadouts[0].gear.shield.id, 'iron_tackle_box');
    assert.equal(inspectLoadout(game, game.loadouts[0]).ready, true);

    game.equipment.clearSlot('shield');
    assert.equal(saveGame(game), true);
    assert.equal(loadGame(game), true);
    assert.equal(game.equipment.get('shield'), null);
    assert.equal(game.inventory.count('iron_quiver'), 1);
  } finally { globalThis.localStorage = storage; }
});
