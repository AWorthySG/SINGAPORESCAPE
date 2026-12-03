import { PATTERNS } from '../data/islandlife.js';
import { ITEMS } from '../data/items.js';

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

/** The equipped weapons to draw with the class art, including a lone off-hand weapon. */
export function equippedWeaponAppearance(equipment) {
  const weaponId = equipment?.get?.('weapon') ?? null;
  const offhand = equipment?.get?.('shield');
  const offhandWeaponId = ITEMS[offhand]?.equip?.weaponType ? offhand : null;
  return { weaponId, offhandWeaponId, hasWeapon: !!weaponId, dualWield: equipment?.isDualWielding?.() ?? false };
}
