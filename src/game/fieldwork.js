import { FIELD_BY_HARVEST, FIELD_FIND_CHANCE, FIELDWORK_COST } from '../data/fieldMaterials.js';
import { fieldBonus, materialGearId } from '../data/fieldFittings.js';
import { ITEMS } from '../data/items.js';
import { EQUIP_SLOTS } from './equipment.js';

// An independent stream keeps these finds from changing the gathering rolls
// for rare relics, depletion, whole trees, and other existing rewards.
let randomState = Date.now() | 1;
function fieldRoll() {
  randomState = (Math.imul(randomState, 1664525) + 1013904223) | 0;
  return (randomState >>> 0) / 4294967296;
}

export function awardFieldFind(game, harvest, chance = FIELD_FIND_CHANCE, roll = fieldRoll) {
  const find = FIELD_BY_HARVEST[harvest];
  if (find && game._autoLife?.fieldFind === find.id && game.inventory.has(find.id, FIELDWORK_COST)) return false;
  if (!find || roll() >= chance || !game.inventory.add(find.id, 1)) return false;
  game.msg(`Field find: ${find.name}.`, 'game');
  return true;
}

// Resolve from the original design every time. Changing a fitting replaces
// its bonuses and can never stack a second set on top of the first.
function fitting(game, id, quality, material, slot) {
  const item = ITEMS[id];
  if (!item?.equip) return null;
  if (slot != null) {
    const eq = game.equipment;
    if (!EQUIP_SLOTS.includes(slot) || eq.get(slot) !== id || eq.qualityIn(slot) !== quality) return null;
  } else if (!game.inventory.countQ(id, quality)) return null;
  const output = material == null ? item.fieldBase : materialGearId(item.fieldBase || id, material);
  if (!output || output === id || !ITEMS[output]?.equip) return null;
  const cost = material == null ? 0 : FIELDWORK_COST;
  return { output, cost, ready: !cost || game.inventory.has(material, cost) };
}

/** Preview the same copy records used when the piece is worn. Switching
 * one of two identical weapons can also change the other hand's upgrades. */
export function previewFieldwork(game, id, quality = null, material = null, slot = null) {
  const plan = fitting(game, id, quality, material, slot);
  if (!plan) return null;
  const eq = game.equipment, result = ITEMS[plan.output];
  const before = eq.itemBonuses(id, slot ? eq.copyIn(slot) : 'main', quality);
  const after = eq.itemBonuses(plan.output, slot ? eq.copyFor(plan.output, slot) : 'main', quality);
  const bonus = material ? fieldBonus(material, eq.baseBonuses(result.fieldTemplate)) : null;
  let otherHand = null;
  if (slot === 'weapon') {
    const off = eq.get('shield');
    if (off && (off === id || off === plan.output)) {
      const q = eq.qualityIn('shield');
      otherHand = {
        before: eq.itemBonuses(off, eq.copyIn('shield'), q),
        after: eq.itemBonuses(off, off === plan.output ? 'off' : 'main', q),
      };
    }
  }
  return { ...plan, before, after, bonus, otherHand };
}

/** Revalidate the exact slot or bag copy and the matching pair on confirm. */
export function reworkGear(game, id, quality = null, material = null, slot = null) {
  const plan = fitting(game, id, quality, material, slot);
  if (!plan?.ready) return false;
  const { output, cost } = plan;
  const bag = game.inventory;
  const held = bag.hold();
  try {
    if (cost) bag.remove(material, cost);
    if (slot) game.equipment.set(slot, output, quality);
    else {
      bag.remove(id, 1, quality);
      bag.add(output, 1, quality);
    }
  } finally {
    if (held) bag.release();
  }
  game.msg(`You ${cost ? 'fitted' : 'restored'} ${ITEMS[output].name}.`, 'system');
  game.saveSoon = true;
  return true;
}
