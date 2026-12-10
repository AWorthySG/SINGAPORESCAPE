import { FIELD_BY_HARVEST, FIELD_FIND_CHANCE, FIELDWORK_COST, fieldGearId } from '../data/fieldMaterials.js';
import { ITEMS } from '../data/items.js';

// An independent stream keeps these finds from changing the gathering rolls
// for rare relics, depletion, whole trees, and other existing rewards.
let randomState = Date.now() | 1;
function fieldRoll() {
  randomState = (Math.imul(randomState, 1664525) + 1013904223) | 0;
  return (randomState >>> 0) / 4294967296;
}

export function awardFieldFind(game, harvest, chance = FIELD_FIND_CHANCE, roll = fieldRoll) {
  const find = FIELD_BY_HARVEST[harvest];
  if (!find || roll() >= chance || !game.inventory.add(find.id, 1)) return false;
  game.msg(`Field find: ${find.name}.`, 'game');
  return true;
}

/** Rework one exact copy, retaining its quality. Refining and enchantments
 * are recorded by design ID in Equipment, so both designs keep their own. */
export function reworkGear(game, id, quality, material) {
  const item = ITEMS[id];
  if (!item?.equip || !game.inventory.countQ(id, quality)) return false;
  const output = item.fieldBase || fieldGearId(id);
  if (!ITEMS[output]) return false;
  if (!item.fieldBase && (!ITEMS[material]?.tags?.includes('field_find') || !game.inventory.has(material, FIELDWORK_COST))) return false;
  const bag = game.inventory;
  const held = bag.hold();
  try {
    if (!item.fieldBase) bag.remove(material, FIELDWORK_COST);
    bag.remove(id, 1, quality);
    bag.add(output, 1, quality);
  } finally {
    if (held) bag.release();
  }
  game.msg(`You rework ${item.name.toLowerCase()} into ${ITEMS[output].name.toLowerCase()}.`, 'system');
  game.saveSoon = true;
  return true;
}
