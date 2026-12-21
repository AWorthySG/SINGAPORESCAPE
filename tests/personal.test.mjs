import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Inventory } from '../src/game/inventory.js';
import { Bank } from '../src/game/bank.js';
import { arrange, moveHome, shareRoom, readRoom, readPersonal, personal, pal, feed, stage, breed, outfitOptions } from '../src/game/personal.js';

function game() {
  const g = { inventory: new Inventory(), bank: new Bank(), playMs: 1000,
    pets: { owned: { pet_kopi_chick: 1, pet_kaya_otter: 1 } }, equipment: { slots: { weapon: 'bronze_sword' } },
    lifePlay: { album: { raw_trout: { count: 2 } } }, msg() {} };
  g.inventory.add('coins', 3000);
  return g;
}

test('homes keep independent layouts and display catches or replicas without creating or consuming equipment', () => {
  const g = game();
  assert.equal(arrange(g, 'bronze_sword', 10, 20), true);
  assert.equal(arrange(g, 'raw_trout', 70, 90), true);
  assert.equal(arrange(g, 'raw_anchovy', 20, 50), false);
  assert.equal(arrange(g, 0, 86, 51), true);
  const room = shareRoom(g);
  assert.equal(moveHome(g, 1), true);
  assert.deepEqual(shareRoom(g), { p: 1, t: [] });
  assert.equal(moveHome(g, 2), false);
  assert.equal(moveHome(g, 0), true);
  assert.deepEqual(shareRoom(g), room);
  assert.equal(g.equipment.slots.weapon, 'bronze_sword');
  assert.equal(g.inventory.count('bronze_sword'), 0);
  assert.equal(g.inventory.count('coins'), 500);
  assert.equal(moveHome(g, 1), true);
  assert.equal(g.inventory.count('coins'), 500);
});

test('shared homes are bounded and only include known display pieces', () => {
  assert.deepEqual(readRoom({ p: 300, t: [['constructor', 0, 0], ['coins', 3, 4], ['wooden_stool', 40, 108]] }),
    { p: 0, t: [['wooden_stool', 40, 0]] });
  assert.equal(readRoom({ p: 6, t: Array(200).fill(['oak_chair', 2, 2]) }).t.length, 12);
});

test('a companion inherits a coat and a parent personality, without duplicating rare species awards', () => {
  const g = game(), a = pal(g, 'pet_kopi_chick'), b = pal(g, 'pet_kaya_otter');
  g.inventory.add('sardine', 2);
  assert.equal(feed(g, a, 'sardine'), true);
  assert.equal(feed(g, a, 'sardine'), false);
  assert.equal(g.inventory.count('sardine'), 1);
  assert.equal(breed(g, a, b), null);
  a.bond = 30; b.bond = 80;
  assert.equal(stage(a), 1);
  assert.equal(stage(b), 2);
  const child = breed(g, a, b, () => 0);
  assert.equal(child.coat, 4);
  assert.equal(child.trait, a.trait);
  assert.equal(g.pets.owned.pet_kopi_chick, 1);
  assert.deepEqual(readPersonal(JSON.parse(JSON.stringify(g.personal)), g.pets).young, [child]);
});

test('a city costume changes only the displayed body and weapon finish', () => {
  const g = game();
  Object.assign(personal(g), { outfit: 4, finish: 2 });
  assert.equal(outfitOptions(g).outfitClass, 'hawker');
  assert.ok(outfitOptions(g).weaponTint);
  assert.deepEqual(g.equipment.slots, { weapon: 'bronze_sword' });
});
