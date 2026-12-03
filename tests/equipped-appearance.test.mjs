import { test } from 'node:test';
import assert from 'node:assert/strict';
import { equippedWeaponAppearance, readAppearance } from '../src/game/appearance.js';
import { Equipment } from '../src/game/equipment.js';

test('the class portrait receives the exact weapon and ignores armour and accessories', () => {
  const equipment = new Equipment();
  const empty = { weaponId: null, offhandWeaponId: null, hasWeapon: false, dualWield: false };
  assert.deepEqual(equippedWeaponAppearance(), empty);
  assert.deepEqual(equippedWeaponAppearance(equipment), empty);

  const set = { head: 'aworthy_full_helm', cape: 'aworthy_cape', body: 'aworthy_platebody', legs: 'aworthy_platelegs',
    hands: 'aworthy_gauntlets', feet: 'aworthy_boots', amulet: 'aworthy_amulet', ring: 'aworthy_ring' };
  for (const [slot, id] of Object.entries(set)) equipment.set(slot, id);
  equipment.set('weapon', 'aworthy_crossbow');
  const crossbow = { ...empty, weaponId: 'aworthy_crossbow', hasWeapon: true };
  for (const id of ['aworthy_quiver', 'aworthy_tome', 'aworthy_kiteshield']) {
    equipment.set('shield', id);
    assert.deepEqual(equippedWeaponAppearance(equipment), crossbow);
  }
  equipment.set('weapon', 'bronze_crossbow');
  assert.deepEqual(equippedWeaponAppearance(equipment), { ...crossbow, weaponId: 'bronze_crossbow' });
});

test('a lone off-hand weapon and both members of a dual pair are shown', () => {
  const equipment = new Equipment();
  equipment.set('weapon', 'bronze_dagger');
  equipment.set('shield', 'iron_dagger');
  assert.deepEqual(equippedWeaponAppearance(equipment), {
    weaponId: 'bronze_dagger', offhandWeaponId: 'iron_dagger', hasWeapon: true, dualWield: true,
  });
  equipment.clearSlot('weapon');
  assert.deepEqual(equippedWeaponAppearance(equipment), {
    weaponId: null, offhandWeaponId: 'iron_dagger', hasWeapon: false, dualWield: false,
  });
});

test('old cosmetic choices still load with their existing values', () => {
  const itemLooks = { head: 'bronze_helm', cape: 'batik_cape', weapon: 'bronze_dagger', dye: 'pandan' };
  assert.deepEqual(readAppearance(itemLooks), itemLooks);
  assert.deepEqual(readAppearance({ head: 'equipped', cape: 'class', weapon: 'class', dye: 'unknown' }),
    { head: 'equipped', cape: 'class' });
});
