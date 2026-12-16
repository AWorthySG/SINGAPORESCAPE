import { ACCESSORY_STYLE, COMBAT_METALS, ITEMS, wearLevel } from './items.js';
import { AWORTHY_CREST, AWORTHY_EQUIPMENT, AWORTHY_WEAR_LEVEL, HIGH_TIERS, highGearId } from './aworthyEquipment.js';
import { fieldGearId } from './fieldMaterials.js';

import { lootTier, lootUnlock } from './combatDrops.js';

// A supply on a shared table can outclass the equipment from the same
// kill. Keep the quantity and weight of ordinary supplies by substituting
// the best permitted material in the same family. Rare rolls never reroll.
const supplyTiers = new Map();
const supplyTracks = new Map();
function supplies(entries) {
  const track = entries.filter(([id]) => ITEMS[id]);
  for (const [id, tier] of track) {
    supplyTracks.set(id, track);
    supplyTiers.set(id, tier);
  }
}
const metalPower = new Map(COMBAT_METALS.map(metal => [metal, wearLevel(metal + '_sword')]));
metalPower.set('empyrean', 400);
for (const suffix of ['_arrow', '_rounds', '_pistol_rounds', '_bar']) {
  supplies([...metalPower].map(([metal, level]) => [metal + suffix, level]));
}
supplies([['copper_ore', 1], ['iron_ore', 1], ['coal', 5], ['mithril_ore', 20], ['adamantite_ore', 30],
  ['runite_ore', 40], ['obsidian_shard', 80], ['orichalcum_ore', 100], ['raw_jade', 130], ['starmetal_ore', 170],
  ['celestial_crystal', 220], ['eternal_ore', 300], ['empyrean_ore', 400]]);
supplies([['sapphire', 5], ['emerald', 20], ['ruby', 40], ['diamond', 80]]);
supplies([['mind_rune', 1], ['chaos_rune', 15], ['death_rune', 35], ['blood_rune', 55]]);
supplies([['air_rune', 1], ['nature_rune', 15]]);
for (const tier of HIGH_TIERS) supplyTiers.set(tier.material, tier.level);
supplyTiers.set(AWORTHY_CREST, AWORTHY_WEAR_LEVEL);

export function supplyAtLevel(id, tier) {
  if ((supplyTiers.get(id) || 1) <= tier) return id;
  return supplyTracks.get(id)?.findLast(([, needed]) => needed <= tier)?.[0];
}

// Many accessories have no equip requirement. Use the same power band as
// accessoriesFor even on authored and rare tables, including fitted copies.
const equipmentTiers = new Map();
export function equipmentPower(id) {
  const cached = equipmentTiers.get(id);
  if (cached !== undefined) return cached;
  const item = ITEMS[id];
  if (!item?.equip || item.tool || item.stackable) return 1;
  const base = item.fieldBase || id;
  const power = ACCESSORY_STYLE[base]?.[1] || 0;
  // Named variants can have an earlier skill unlock than their metal or
  // inherit a signature's older skill requirement. Respect the higher tier.
  const design = ITEMS[base]?.signature?.base || base;
  const material = metalPower.get(design.split('_', 1)[0]) || 1;
  const tier = Math.max(wearLevel(id), wearLevel(design), material, (power - 3) * 12);
  equipmentTiers.set(id, tier);
  return tier;
}

export function minimumDropLevel(id, boss = false) {
  if (ITEMS[id]?.aworthy) return Infinity;
  if (supplyTiers.has(id)) return lootUnlock(supplyTiers.get(id), boss);
  if (!ITEMS[id]?.equip) return 1;
  if (ITEMS[id].tool || ITEMS[id].stackable) return wearLevel(id);
  return lootUnlock(equipmentPower(id), boss);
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
  const ordered = ids.filter((id) => ITEMS[id]?.equip).sort((a, b) => equipmentPower(a) - equipmentPower(b));
  for (const id of ordered) {
    tracks.set(id, ordered);
    const tied = ordered.filter((other) => equipmentPower(other) === equipmentPower(id));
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
  if (!ladder) return equipmentPower(id) <= level ? id : null;
  const best = ladder.findLast((piece) => equipmentPower(piece) <= level);
  // Preserve a named alternative at the same level (e.g. bronze and iron).
  return best && equipmentPower(best) === equipmentPower(id) ? id : best;
}

export function equipmentTable(table, level) {
  return table.flatMap((row) => {
    if (supplyTiers.has(row.id)) {
      const supply = supplyAtLevel(row.id, level);
      return !supply ? [{ nothing: true, weight: row.weight }] : [supply === row.id ? row : { ...row, id: supply }];
    }
    if (row.nothing || !ITEMS[row.id]?.equip) return [row];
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
