import { COMBAT_METALS, ITEMS, gearSignature, wearLevel } from '../data/items.js';
import { AWORTHY_EQUIPMENT, HIGH_TIERS, highGearId } from '../data/aworthyEquipment.js';
import { equipmentPower, gearAtLevel } from '../data/dropEquipment.js';
import { fieldGearId } from '../data/fieldMaterials.js';
import { fittedStats } from '../data/fieldFittings.js';

// The two early signature bands end at Obsidian. A fieldwork fitting changes
// the stats, but both versions advance the same underlying design.
export function signatureDesign(id) {
  const item = ITEMS[id];
  if (!gearSignature(item)) return null;
  const design = item.fieldBase || id;
  return equipmentPower(design) <= 80 ? design : null;
}

const tiers = [
  ...COMBAT_METALS.map(key => ({
    key, name: key[0].toUpperCase() + key.slice(1), level: wearLevel(key + '_sword'),
    // Dragon has no smeltable bar. Use the rune fittings from dragon crafting.
    material: key === 'dragon' ? 'rune_bar' : key + '_bar',
  })),
  ...HIGH_TIERS.map(tier => ({ ...tier, workshop: true })),
];
const offence = ['attack', 'strength', 'ranged', 'magic', 'magicStr', 'dance'];
const flat = new Set([...offence, 'defence', 'hp']);
const paths = new Map();
const noSteps = Object.freeze([]);
const noBonuses = Object.freeze({});

// Match the new weapon's perks without stacking them on top of existing
// bonuses. Grip and fieldwork trade-offs are already in each reference.
function improved(previous, reference, factor) {
  const next = { ...previous };
  for (const [stat, value] of Object.entries(reference)) {
    if (stat === 'speed') continue;
    const floor = flat.has(stat) ? Math.round(value * factor) : value;
    if (floor > (next[stat] || 0)) next[stat] = floor;
  }
  // A strong early signature can already beat the next ordinary weapon.
  // Never charge a material for a repeat tier or just a secondary perk.
  return offence.some(k => next[k] > (previous[k] || 0)) ? Object.freeze(next) : null;
}

/** Ordered, one-material upgrades available to this signature design. */
export function signatureSteps(id) {
  const design = signatureDesign(id);
  if (!design) return noSteps;
  if (paths.has(design)) return paths.get(design);

  const { equip } = ITEMS[design];
  // The workshop links every weapon type to its Eternal counterpart. Start
  // there so even signatures based on an untracked item (e.g. a Rhu surf
  // rod) get the full ordinary ladder, including named bows and whips.
  const weapon = AWORTHY_EQUIPMENT.find(({ group, base }) =>
    group === 'weapon' && ITEMS[base].equip.weaponType === equip.weaponType);
  if (!weapon) return noSteps;
  const start = equipmentPower(design), steps = [];
  let plain = equip.bonuses, fitted = ITEMS[fieldGearId(design)].equip.bonuses;
  for (const tier of tiers) {
    const { name, level, material } = tier;
    if (level <= start) continue;
    const benchmark = tier.workshop ? highGearId(tier, weapon.id) : gearAtLevel(weapon.base, level);
    const target = ITEMS[benchmark];
    if (!target || target.equip.weaponType !== equip.weaponType) continue;
    const factor = tier.workshop ? 0.93 : 1.1;
    const bonuses = improved(plain, target.equip.bonuses, factor);
    const fittedBonuses = improved(fitted, ITEMS[fieldGearId(benchmark)].equip.bonuses, factor);
    if (!bonuses || !fittedBonuses) continue;
    steps.push(Object.freeze({ level, name, material, benchmark, bonuses, fittedBonuses }));
    plain = bonuses;
    fitted = fittedBonuses;
  }
  paths.set(design, Object.freeze(steps));
  return steps;
}

/** Base stats before mastery, quality, refinement and enchantments. */
export function signatureBonuses(id, level) {
  const item = ITEMS[id];
  const step = level > 0 && signatureSteps(id).find(s => s.level === level);
  if (!step) return item?.equip?.bonuses || noBonuses;
  if (item.fieldMaterial) return fittedStats(item.fieldMaterial, step.fittedBonuses);
  return item.fieldBase ? step.fittedBonuses : step.bonuses;
}
