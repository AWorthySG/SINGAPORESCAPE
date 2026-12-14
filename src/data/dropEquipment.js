import { ACCESSORY_STYLE, COMBAT_METALS, ITEMS, wearLevel } from './items.js';
import { AWORTHY_EQUIPMENT, HIGH_TIERS, highGearId } from './aworthyEquipment.js';
import { fieldGearId } from './fieldMaterials.js';

import { lootTier, lootUnlock } from './combatDrops.js';

// Many accessories have no equip requirement. Use the same power band as
// accessoriesFor even on authored and rare tables, including fitted copies.
function equipmentPower(id) {
  const item = ITEMS[id];
  if (!item?.equip || item.tool || item.stackable) return 1;
  const power = ACCESSORY_STYLE[item.fieldBase || id]?.[1] || 0;
  return Math.max(wearLevel(id), (power - 3) * 12);
}

export function minimumDropLevel(id, boss = false) {
  if (!ITEMS[id]?.equip) return 1;
  const tier = equipmentPower(id);
  return Math.max(wearLevel(id), lootUnlock(tier, boss));
}

// Applied only after a piece has been selected. A miss never rerolls
// into another piece, so coins, supplies and rare materials keep their odds.
export const GEAR_RETENTION = [
  [900, 0.025], [500, 0.04], [300, 0.06], [220, 0.12], [170, 0.20],
  [130, 0.30], [80, 0.45], [40, 0.65], [20, 0.85], [1, 1],
];
export function gearRetention(id, boss = false) {
  if (!ITEMS[id]?.equip) return 1;
  const tier = equipmentPower(id);
  const rate = GEAR_RETENTION.find(([from]) => tier >= from)[1];
  return boss ? Math.min(1, 2 * rate) : rate;
}

// The loot ladder lists related designs, never a second set of level cutoffs.
// Keep unrelated equipment (trophies, signatures and crafted-only jewellery)
// out of the general pool even when it shares a slot or a weapon type.
const tracks = new Map();
const peers = new Map();
function track(ids) {
  const ordered = ids.filter((id) => ITEMS[id]?.equip).sort((a, b) => wearLevel(a) - wearLevel(b));
  for (const id of ordered) {
    tracks.set(id, ordered);
    const tied = ordered.filter((other) => wearLevel(other) === wearLevel(id));
    if (tied.length > 1) peers.set(id, tied);
  }
}
for (const item of Object.values(ITEMS)) {
  if (!item.id.startsWith('bronze_') || !item.equip || item.tool) continue;
  track(COMBAT_METALS.map((metal) => metal + item.id.slice('bronze'.length)));
}
track(['shortbow', 'oak_shortbow', 'willow_shortbow', 'maple_shortbow', 'yew_shortbow', 'magic_shortbow',
  'dark_bow', 'crystal_bow', 'twisted_bow', 'jade_bow', 'starmetal_bow', 'celestial_bow', 'eternal_bow']);
track(['longbow', 'oak_longbow', 'willow_longbow', 'maple_longbow', 'yew_longbow', 'magic_longbow', 'dragon_longbow',
  'obsidian_longbow', 'orichalcum_longbow', 'jade_longbow', 'starmetal_longbow', 'celestial_longbow', 'eternal_longbow']);
track(['staff', 'air_staff', 'water_staff', 'earth_staff', 'magic_staff', 'fire_staff', 'nature_staff', 'mystic_staff',
  'chaos_staff', 'ancient_staff', 'death_staff', 'blood_staff', 'obsidian_staff', 'jade_staff', 'imperial_staff',
  'starmetal_staff', 'celestial_staff', 'eternal_staff']);
track(['apprentice_wand', 'oak_wand', 'teak_wand', 'maple_wand', 'mystic_wand', 'master_wand', 'obsidian_wand',
  'orichalcum_wand', 'jade_wand', 'starmetal_wand', 'celestial_wand', 'eternal_wand']);
track(['novice_tome', 'arcane_tome', 'merlion_tome']);
track(['leather_whip', 'rattan_whip', 'studded_whip', 'serpent_whip', 'coral_whip', 'orchid_whip', 'dragon_whip',
  'celestial_whip', 'jade_whip', 'starmetal_whip', 'astral_whip', 'eternal_whip']);
for (const part of ['headdress', 'dancer_top', 'dancer_skirt', 'slippers', 'bangles', 'sash']) {
  track(['silk', 'golden', 'jade', 'eternal'].map((set) => `${set}_${part}`));
}
track(['wizard_hat', 'mystic_hat', 'astral_hat', 'eternal_hat']);
track(['wizard_robe_top', 'mystic_top', 'astral_robe_top', 'eternal_robe_top']);
track(['wizard_robe_bottom', 'mystic_bottom', 'astral_robe_bottom', 'eternal_robe_bottom']);
track(['coif', 'dragonhide_coif', 'starhide_coif', 'eternalhide_coif']);
track(['hide_vest', 'studded_body', 'dragonhide_body', 'starhide_body', 'eternalhide_body']);
track(['leather_chaps', 'dragonhide_chaps', 'starhide_chaps', 'eternalhide_chaps']);
track(['dragonhide_vambraces', 'starhide_vambraces', 'eternalhide_vambraces']);

export function gearAtLevel(id, level) {
  // Downgrade an out-of-band authored accessory to one in the same slot
  // and style. Starter bosses keep their accessory rolls at the same weight.
  if (ACCESSORY_STYLE[id] && equipmentPower(id) > level) {
    const [style] = ACCESSORY_STYLE[id];
    const slot = ITEMS[id].equip.slot;
    return Object.keys(ACCESSORY_STYLE).filter((key) => ACCESSORY_STYLE[key][0] === style
      && ITEMS[key].equip.slot === slot && equipmentPower(key) <= level)
      .sort((a, b) => equipmentPower(b) - equipmentPower(a))[0];
  }
  const ladder = tracks.get(id);
  if (!ladder) return wearLevel(id) <= level ? id : null;
  const best = ladder.findLast((piece) => wearLevel(piece) <= level);
  // Preserve a named alternative at the same level (e.g. bronze and iron).
  return best && wearLevel(best) === wearLevel(id) ? id : best;
}

export function equipmentTable(table, level) {
  return table.flatMap((row) => {
    if (!ITEMS[row.id]?.equip) return [row];
    const id = gearAtLevel(row.id, level);
    if (!id || equipmentPower(id) > level) return [];
    // Keep both bronze and iron in circulation, and both level 20 staves.
    const tied = peers.get(id);
    if (tied) return tied.map((piece) => ({ ...row, id: piece, weight: row.weight / tied.length }));
    return [id === row.id ? row : { ...row, id }];
  });
}

// Each workshop design has a single counterpart for its weapon type, armour
// family and slot, or off-hand type. The crest set itself stays crafting-only.
const designs = new Map();
function role(id) {
  const { weaponType, family, slot } = ITEMS[id].equip;
  if (weaponType) return weaponType;
  if (family) return `${family}:${slot}`;
  return slot === 'shield' ? id : slot;
}
for (const { id, base } of AWORTHY_EQUIPMENT) designs.set(role(base), id);

/** Class substitutions must retain both the workshop tier and fieldwork fitting. */
export function workshopEquivalent(id, target) {
  const item = ITEMS[id], design = designs.get(target);
  if (!item?.highTier || !design) return null;
  const next = highGearId({ key: item.highTier }, design);
  return item.fieldBase ? fieldGearId(next) : next;
}

// Split the existing weight instead of adding extra rolls or diluting coins
// and supplies. Keep these rare alternatives out of mandatory collection pages.
export const WORKSHOP_DROP_SHARE = 0.01;
const originalTables = new WeakMap();
export function withWorkshopDrops(table, level) {
  const tier = HIGH_TIERS.findLast((t) => t.level <= level);
  if (!tier) return table;
  const rare = new Map();
  const ordinary = table.map((row) => {
    if (!tracks.has(row.id) && !ACCESSORY_STYLE[row.id]) return row;
    const design = designs.get(role(row.id));
    if (!design) return row;
    const id = highGearId(tier, design);
    if (wearLevel(id) > level) return row;
    const share = row.weight * WORKSHOP_DROP_SHARE;
    rare.set(id, (rare.get(id) || 0) + share);
    return { ...row, weight: row.weight - share };
  });
  const result = ordinary.concat([...rare].map(([id, weight]) => ({ id, weight, collection: false })));
  originalTables.set(result, table);
  return result;
}

// Endless Gate waves can change a creature's level in either direction.
// Start from the original weights so each equipment roll is split only once.
const lastWave = new WeakMap();
export function waveDropTable(base, level) {
  if (level === base.level) return base.dropTable;
  const previous = lastWave.get(base.dropTable);
  if (previous?.level === level) return previous.table;
  const ordinary = originalTables.get(base.dropTable) || base.dropTable;
  const tier = lootTier(level, base.boss);
  const table = withWorkshopDrops(equipmentTable(ordinary, tier), tier);
  lastWave.set(base.dropTable, { level, table });
  return table;
}
