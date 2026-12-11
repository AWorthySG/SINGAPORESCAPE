import { PATTERNS } from '../data/islandlife.js';
import { ITEMS } from '../data/items.js';
import { shieldBarred } from '../data/classes.js';
import { offhandBlocked } from './equipment.js';

const dyeIds = new Set(PATTERNS.map((pattern) => pattern.id));

export function readAppearance(data) {
  const look = {};
  // Preserve old wardrobe choices in saves. The hero uses its class art.
  for (const slot of ['head', 'cape', 'weapon']) {
    const id = data?.[slot];
    if (id === 'equipped' || (id === 'class' && slot !== 'weapon') || (ITEMS[id]?.equip?.slot === slot && !ITEMS[id].tool)) look[slot] = id;
  }
  if (dyeIds.has(data?.dye)) look.dye = data.dye;
  return look;
}

/** The exact items held alongside the class art. Each hand has its own item. */
export function equippedWeaponAppearance(equipment, classId) {
  const weaponId = equipment?.get?.('weapon') ?? null;
  const offhand = equipment?.get?.('shield');
  const item = ITEMS[offhand];
  const offhandWeaponId = item?.equip?.weaponType ? offhand : null;
  // Quivers, tomes, and tackle boxes also occupy this equipment slot.
  const physicalShield = item?.equip?.slot === 'shield' && /(?:shield|buckler|aegis)$/.test(item.fieldBase || offhand);
  const shieldId = physicalShield && !shieldBarred(classId, offhand) && !offhandBlocked(weaponId, offhand, classId) ? offhand : null;
  return { weaponId, offhandWeaponId, shieldId, hasWeapon: !!weaponId, dualWield: equipment?.isDualWielding?.() ?? false };
}
