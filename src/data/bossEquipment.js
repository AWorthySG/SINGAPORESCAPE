import { CLASSES } from './classes.js';
import { fieldGearId } from './fieldMaterials.js';
import { gearSignature, ITEMS } from './items.js';

const MIN_EQUIPMENT = 58;
const MAX_EQUIPMENT = 62;
const TOTAL_EQUIPMENT = 68;

function regularEquipment(id) {
  const item = ITEMS[id];
  return item?.equip && !item.stackable && !gearSignature(item);
}

function equipmentGroup(id) {
  const { weaponType, family, slot } = ITEMS[id].equip;
  return weaponType || `${family || ''}:${slot}`;
}

/** Give bosses with more special gear a slightly smaller ordinary pool, at
 * the same total weight. */
export function balanceBossEquipment(authored, shared, metal, index, specialCount) {
  const target = Math.max(MIN_EQUIPMENT, Math.min(MAX_EQUIPMENT, TOTAL_EQUIPMENT - specialCount));
  const equipment = new Map();
  const rows = [];
  let sharedWeight = 0;
  for (const [drops, isAuthored] of [[authored, true], [shared, false]]) {
    for (const drop of drops) {
      if (!regularEquipment(drop.id)) {
        rows.push({ drop });
        continue;
      }
      let row = equipment.get(drop.id);
      if (!row) {
        row = { drop, group: equipmentGroup(drop.id), fixed: 0, share: 0 };
        rows.push(row);
        equipment.set(drop.id, row);
      }
      // Authored drops keep their odds. So do the profession weapons, which
      // give every profession an ordinary weapon source at every boss tier.
      if (isAuthored || drop.collection === false) row.fixed += drop.weight;
      else {
        row.share += drop.weight;
        sharedWeight += drop.weight;
      }
    }
  }

  while (equipment.size > target) {
    const counts = new Map();
    for (const { group } of equipment.values()) counts.set(group, (counts.get(group) || 0) + 1);
    const [cut] = [...equipment.values()].filter((row) => !row.fixed).sort((a, b) =>
      Number(counts.get(b.group) > 1) - Number(counts.get(a.group) > 1) || a.share - b.share);
    if (!cut) break;
    equipment.delete(cut.drop.id);
  }

  // Rotate the extra weapon types so bosses with smaller authored tables
  // offer different classes a reason to hunt them at the same metal tier.
  const start = index % CLASSES.length;
  const groups = new Set([...equipment.values()].map((row) => row.group));
  for (let i = 0; equipment.size < target && i < CLASSES.length; i++) {
    const { weapon } = CLASSES[(start + i) % CLASSES.length];
    const id = `${metal}_${weapon}`;
    if (groups.has(weapon) || !regularEquipment(id) || !ITEMS[fieldGearId(id)]) continue;
    const row = { drop: { id }, group: weapon, fixed: 0, share: 3 };
    rows.push(row);
    equipment.set(id, row);
    groups.add(weapon);
  }

  const retainedWeight = [...equipment.values()].reduce((sum, row) => sum + row.share, 0);
  const scale = retainedWeight ? sharedWeight / retainedWeight : 1;
  return rows.flatMap(({ drop, group, fixed, share }) => {
    if (!group) return [drop];
    return equipment.has(drop.id) ? [{ ...drop, weight: fixed + share * scale }] : [];
  });
}
