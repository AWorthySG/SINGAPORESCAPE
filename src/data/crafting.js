import { HIDE_CRAFT } from './trades.js';
import { diveCraftRecipes } from './diving.js';
import { trowelCraftRecipes } from './archaeology.js';
import { BEE_CRAFT } from './beekeeping.js';
import { CRAFTED_ACCESSORIES } from './accessories.js';
import { KEEP_CRAFT } from './kampongkeeping.js';
import { CLASS_EQUIPMENT } from './classEquipment.js';
import { PROFESSION_CRAFT } from './professions.js';
import { AWORTHY_CRAFT_LEVEL, AWORTHY_CREST, AWORTHY_EQUIPMENT, HIGH_TIERS, highGearId } from './aworthyEquipment.js';
import { ARMOUR_SIDEGRADE_RECIPES } from './armourAlternatives.js';
import { WEAPON_SIDEGRADE_RECIPES } from './weaponSidegrades.js';
import { ACCESSORY_SIDEGRADE_RECIPES } from './accessorySidegrades.js';
import { christmasCrafts } from './christmas.js';
import { lanternGearRecipes } from './lanternMarket.js';
import { monsoonGearRecipes } from './monsoonGear.js';
import { ISLAND_GATHERING } from './islandGathering.js';
import { PORT_RESOURCES } from './portResources.js';
import { alignResourceXp, spaceWorkshop, workshopTier } from './resourcelevels.js';

// Keep the original level 425 XP rate for finished gear. Making one of the
// two or three materials it needs gives half the XP of a non-weapon piece.
function tierCraft(result, inputs, level, group, replacements = {}) {
  const baseXp = group === 'weapon' ? 2600 : group === 'material' ? 950 : 1900;
  return { result, inputs: inputs.map(([id, qty]) => ({ id: replacements[id] ?? id, qty })),
    level, xp: Math.round(baseXp * level / 425), tool: 'chisel', upgrade: true };
}

// Crafting recipes. Worked at a crafting table: inputs -> result. Jewelry needs a
// chisel. Gives the materials gathered from the new mining/woodcutting nodes a use.
const tableRecipes = [
  { result: 'polished_mandai_garnet', inputs: [{ id: 'rough_mandai_garnet', qty: 1 }], level: 112, xp: 290, tool: 'chisel' },
  { result: 'mandai_canopy_ring', inputs: [{ id: 'polished_mandai_garnet', qty: 2 }, { id: 'orichalcum_bar', qty: 1 }, { id: 'damar_resin', qty: 2 }], level: 124, xp: 486, tool: 'chisel' },
  // Dragon equipment has no smeltable bar tier. Reinforce this tackle box with hide and rune fittings.
  { result: 'dragon_tackle_box', inputs: [{ id: 'rune_bar', qty: 2 }, { id: 'croc_hide', qty: 2 }],
    level: 85, xp: 185, tool: 'chisel', upgrade: true },
  ...AWORTHY_EQUIPMENT.map(({ id, group, inputs }) => tierCraft(id, inputs, AWORTHY_CRAFT_LEVEL, group)),
  { result: 'pot', inputs: [{ id: 'clay', qty: 1 }], level: 1, xp: 6 },
  { result: 'bowl', inputs: [{ id: 'clay', qty: 1 }], level: 5, xp: 9 },
  { result: 'gold_ring', inputs: [{ id: 'gold_bar', qty: 1 }], level: 5, xp: 18 },
  { result: 'gold_amulet', inputs: [{ id: 'gold_bar', qty: 1 }], level: 8, xp: 30 },
  { result: 'sapphire_ring', inputs: [{ id: 'silver_bar', qty: 1 }, { id: 'sapphire', qty: 1 }], level: 12, xp: 50, tool: 'chisel' },
  { result: 'sapphire_amulet', inputs: [{ id: 'silver_bar', qty: 1 }, { id: 'sapphire', qty: 1 }], level: 16, xp: 65, tool: 'chisel' },
  { result: 'emerald_amulet', inputs: [{ id: 'silver_bar', qty: 1 }, { id: 'emerald', qty: 1 }], level: 27, xp: 90, tool: 'chisel' },
  { result: 'ruby_amulet', inputs: [{ id: 'silver_bar', qty: 1 }, { id: 'ruby', qty: 1 }], level: 42, xp: 125, tool: 'chisel' },
  { result: 'granite_shield', inputs: [{ id: 'granite', qty: 2 }], level: 50, xp: 130 },
  { result: 'diamond_amulet', inputs: [{ id: 'silver_bar', qty: 1 }, { id: 'diamond', qty: 1 }], level: 55, xp: 165, tool: 'chisel' },
  { result: 'granite_maul', inputs: [{ id: 'granite', qty: 5 }], level: 58, xp: 240 },

  // ---- Pottery ----
  { result: 'jug', inputs: [{ id: 'clay', qty: 1 }], level: 8, xp: 12 },
  { result: 'pie_dish', inputs: [{ id: 'clay', qty: 1 }], level: 10, xp: 14 },

  // ---- Glassblowing (sandstone or quartz -> glass) ----
  { result: 'molten_glass', inputs: [{ id: 'sandstone', qty: 1 }], level: 20, xp: 35 },
  { result: 'molten_glass', inputs: [{ id: 'quartz', qty: 1 }], level: 28, xp: 35 },
  { result: 'molten_glass', qty: 3, inputs: [{ id: 'quartzite', qty: 1 }], level: 49, xp: 94 },
  { result: 'vial', inputs: [{ id: 'molten_glass', qty: 1 }], level: 22, xp: 18 },
  { result: 'glass_orb', inputs: [{ id: 'molten_glass', qty: 1 }], level: 28, xp: 30 },
  { result: 'lantern', inputs: [{ id: 'molten_glass', qty: 1 }, { id: 'bronze_bar', qty: 1 }], level: 33, xp: 45 },

  // ---- Gem rings (need a chisel) ----
  { result: 'emerald_ring', inputs: [{ id: 'silver_bar', qty: 1 }, { id: 'emerald', qty: 1 }], level: 30, xp: 95, tool: 'chisel' },
  { result: 'ruby_ring', inputs: [{ id: 'silver_bar', qty: 1 }, { id: 'ruby', qty: 1 }], level: 44, xp: 130, tool: 'chisel' },
  { result: 'diamond_ring', inputs: [{ id: 'silver_bar', qty: 1 }, { id: 'diamond', qty: 1 }], level: 58, xp: 170, tool: 'chisel' },

  // ---- Pearl jewellery: a caster's first rungs, and prayer beads ----
  { result: 'pearl_ring', inputs: [{ id: 'silver_bar', qty: 1 }, { id: 'pearl', qty: 1 }], level: 10, xp: 40, tool: 'chisel' },
  { result: 'holy_beads', inputs: [{ id: 'pearl', qty: 2 }], level: 12, xp: 45 },
  { result: 'pearl_amulet', inputs: [{ id: 'silver_bar', qty: 1 }, { id: 'pearl', qty: 2 }], level: 14, xp: 55, tool: 'chisel' },
  { result: 'ring_of_devotion', inputs: [{ id: 'gold_bar', qty: 1 }, { id: 'pearl', qty: 1 }], level: 20, xp: 70, tool: 'chisel' },

  // ---- Specialised jewellery ----
  ...CRAFTED_ACCESSORIES.map(([result, , , , , , level, xp, materials]) => ({
    result, level, xp, tool: 'chisel', inputs: materials.map(([id, qty]) => ({ id, qty })),
  })),
  // Player-selected gear crafts, kept out of bulk material processing.
  ...CLASS_EQUIPMENT.map(({ id, recipe }) => ({ ...recipe, result: id, tool: 'chisel', upgrade: true })),
  ...ARMOUR_SIDEGRADE_RECIPES,
  ...WEAPON_SIDEGRADE_RECIPES,
  ...ACCESSORY_SIDEGRADE_RECIPES,

  // ---- Granite armour ----
  { result: 'granite_helm', inputs: [{ id: 'granite', qty: 1 }], level: 45, xp: 90 },
  { result: 'granite_legs', inputs: [{ id: 'granite', qty: 3 }], level: 55, xp: 170 },
  { result: 'granite_body', inputs: [{ id: 'granite', qty: 4 }], level: 60, xp: 230 },
];

const upgrades = [
  // ---- Refine scrolls and upgrade wards (see refine.js and mastery.js) ----
  // Crafting, because it is already the trade that sets gems into metal with
  // a chisel; the feathers are the quills the smith-lore is written with
  // (Hunter's bird snares). `qty` come out per make; `upgrade` keeps these out
  // of "Craft all", so gems and bars are only spent on them by choice.
  //
  // Scroll yield against combat: a good fight around level 100 drops about ten
  // scrolls in ten minutes (0.8% a kill at ~30 kills a minute, a champion's
  // 35%, a boss's 6-10). A gem rock gives a level-40+ miner roughly 8 gems in
  // ten minutes (half sapphires, a quarter emeralds, then rubies and the odd
  // diamond), and the bars take about as long again, so twenty minutes of
  // gathering and crafting comes to about 12-16 scrolls for a crafter who can
  // use every tier (fewer lower down): close to the pace of fighting. Each
  // scroll costs some 420-890 coins of gem and bar, against 60-350 for a
  // stone, so scrolls stay the dearer of the two; the higher tiers give more
  // per craft, making the most of a rare gem.
  { result: 'refine_scroll', qty: 1, inputs: [{ id: 'sapphire', qty: 1 }, { id: 'steel_bar', qty: 1 }, { id: 'feather', qty: 5 }], level: 35, xp: 60, tool: 'chisel', upgrade: true },
  { result: 'refine_scroll', qty: 2, inputs: [{ id: 'emerald', qty: 1 }, { id: 'mithril_bar', qty: 1 }, { id: 'feather', qty: 5 }], level: 52, xp: 110, tool: 'chisel', upgrade: true },
  { result: 'refine_scroll', qty: 4, inputs: [{ id: 'ruby', qty: 1 }, { id: 'adamant_bar', qty: 1 }, { id: 'feather', qty: 10 }], level: 70, xp: 200, tool: 'chisel', upgrade: true },
  { result: 'refine_scroll', qty: 7, inputs: [{ id: 'diamond', qty: 1 }, { id: 'rune_bar', qty: 1 }, { id: 'feather', qty: 10 }], level: 90, xp: 340, tool: 'chisel', upgrade: true },
  // Fishing supplies. As with wards, opt in at the table so "Craft all"
  // never cuts up a catch or makes a pile of duplicate reusable lures.
  { result: 'fishing_bait', qty: 8, inputs: [{ id: 'hunter_bait', qty: 4 }, { id: 'seashell', qty: 1 }], level: 1, xp: 6, upgrade: true },
  { result: 'prawn_bait', qty: 5, inputs: [{ id: 'raw_anchovy', qty: 2 }, { id: 'sea_lettuce', qty: 1 }], level: 5, xp: 9, tool: 'lobster_pot', upgrade: true },
  { result: 'tamban_bait', qty: 4, inputs: [{ id: 'raw_sardine', qty: 4 }], level: 8, xp: 12, tool: 'knife', upgrade: true },
  { result: 'squid_bait', qty: 12, inputs: [{ id: 'raw_bigfin_reef_squid', qty: 1 }], level: 16, xp: 30, tool: 'knife', upgrade: true },
  { result: 'squid_bait', qty: 24, inputs: [{ id: 'raw_longfin_squid', qty: 1 }], level: 28, xp: 55, tool: 'knife', upgrade: true },
  { result: 'soft_grub_lure', inputs: [{ id: 'barbed_hooks', qty: 1 }, { id: 'beeswax', qty: 2 }], level: 1, xp: 6, upgrade: true },
  { result: 'diving_minnow_lure', inputs: [{ id: 'barbed_hooks', qty: 2 }, { id: 'oak_logs', qty: 1 }, { id: 'sea_glass', qty: 1 }], level: 10, xp: 22, tool: 'knife', upgrade: true },
  { result: 'surface_popper_lure', inputs: [{ id: 'barbed_hooks', qty: 2 }, { id: 'mangrove_logs', qty: 1 }, { id: 'feather', qty: 2 }], level: 15, xp: 30, tool: 'knife', upgrade: true },
  { result: 'metal_micro_jig', inputs: [{ id: 'barbed_hooks', qty: 1 }, { id: 'iron_bar', qty: 1 }], level: 20, xp: 35, tool: 'chisel', upgrade: true },
  { result: 'feather_lure', qty: 10, inputs: [{ id: 'barbed_hooks', qty: 10 }, { id: 'feather', qty: 10 }], level: 25, xp: 40 },
  { result: 'egi_jig', inputs: [{ id: 'barbed_hooks', qty: 2 }, { id: 'teak_logs', qty: 1 }, { id: 'pistol_shrimp_shell', qty: 1 }, { id: 'feather', qty: 2 }], level: 30, xp: 75, tool: 'knife', upgrade: true },
  { result: 'sinking_stickbait', inputs: [{ id: 'barbed_hooks', qty: 2 }, { id: 'mahogany_logs', qty: 1 }, { id: 'steel_bar', qty: 1 }], level: 50, xp: 130, tool: 'knife', upgrade: true },
  // Wards are rare: a boss drops 1-3, a champion one time in ten. Making one
  // takes two top gems, a pearl and two adamant bars (some 6,400 coins of
  // material for a 2,500-coin ward), and the hornbill casque recipe is for
  // the very top end (Hunter 120 to catch one).
  { result: 'upgrade_ward', qty: 1, inputs: [{ id: 'diamond', qty: 1 }, { id: 'ruby', qty: 1 }, { id: 'pearl', qty: 1 }, { id: 'adamant_bar', qty: 2 }], level: 80, xp: 400, tool: 'chisel', upgrade: true },
  { result: 'upgrade_ward', qty: 3, inputs: [{ id: 'hornbill_casque', qty: 1 }, { id: 'diamond', qty: 1 }, { id: 'rune_bar', qty: 2 }], level: 120, xp: 900, tool: 'chisel', upgrade: true },
];

// ---- Endgame crafting (tiers 100-300) ----
// The endgame jewellery (items.js ENDGAME_JEWELLERY), cut from the tier's ore
// or bar with a chisel, and the Dancer's war fans and later whips, which
// otherwise only drop: a fan is the tier's bar beaten into ribs and fletched
// with feathers, a whip the bar drawn into links over a braided crocodile-hide
// core. Levels are the tier's level plus small per-piece offsets. `xp` is the
// tier's best make (its jewellery, or its whip), each tier about 35% more than
// the last, starting from the upgrade ward (400), the best make below level
// 100 that needs no rare Hunter trophy: one make is a tick whatever it is, so
// that is also ~35% more XP an hour. (The casque ward, 900 at level 120, sits
// above the 100 tier; its hornbill casques are too rare to train on.)
// Finished equipment can roll quality, with better odds above the recipe's level.
// Robes, hide and dancewear stay drop-only: the game has no cloth, silk or
// endgame hide to make them from.
const _CRAFT_TIERS = [
  { k: 'obsidian', base: 100, xp: 540, jewel: 'obsidian_ring', from: ['obsidian_shard', 2] },
  { k: 'orichalcum', base: 130, xp: 729, jewel: 'orichalcum_amulet', from: ['orichalcum_bar', 2] },
  { k: 'jade', base: 160, xp: 985, jewel: 'jade_ring', from: ['raw_jade', 2], whip: 'jade_whip' },
  { k: 'starmetal', base: 200, xp: 1330, jewel: 'star_amulet', from: ['starmetal_ore', 2], whip: 'starmetal_whip' },
  { k: 'celestial', base: 250, xp: 1796, jewel: 'celestial_ring', from: ['celestial_crystal', 2], whip: 'astral_whip' },
  { k: 'eternal', base: 300, xp: 2425, jewel: 'eternal_amulet', from: ['eternal_ore', 2], whip: 'eternal_whip' },
];
for (const T of _CRAFT_TIERS) {
  const bar = `${T.k}_bar`;
  upgrades.push({ result: T.jewel, inputs: [{ id: T.from[0], qty: T.from[1] }], level: T.base, xp: T.xp, tool: 'chisel' });
  upgrades.push({ result: `${T.k}_fan`, inputs: [{ id: bar, qty: 1 }, { id: 'feather', qty: 20 }], level: T.base + 4, xp: Math.round(T.xp * 0.75) });
  if (T.whip) upgrades.push({ result: T.whip, inputs: [{ id: bar, qty: 2 }, { id: 'croc_hide', qty: 2 }], level: T.base + 8, xp: T.xp });
}

// A boss victory or a chisel supplies the same material. Each design keeps
// its original quantities, with Empyrean fittings in place of Eternal ones.
for (const tier of HIGH_TIERS) {
  const materials = {
    [AWORTHY_CREST]: tier.material, eternal_bar: 'empyrean_bar', eternal_heartwood: 'empyrean_logs',
    gilt_paper: 'dawn_silk_paper', wool: 'dawn_silk', naga_scale: 'simurgh_pinions',
    diamond: 'empyrean_nacre', celestial_crystal: 'prism_glass',
  };
  upgrades.push(tierCraft(tier.material, tier.inputs, tier.level, 'material'));
  for (const { id, inputs, group } of AWORTHY_EQUIPMENT) {
    upgrades.push(tierCraft(highGearId(tier, id), inputs, tier.level, group, materials));
  }
}

// Preserve workshop order. Profession, hide, dive and dig recipes already
// carry skill levels. Finish the rest after calculating XP from raw tiers.
export const CRAFT = [
  ...PROFESSION_CRAFT,
  ...spaceWorkshop(tableRecipes),
  ...HIDE_CRAFT,
  ...spaceWorkshop(KEEP_CRAFT),
  ...diveCraftRecipes(),
  ...trowelCraftRecipes(),
  ...spaceWorkshop(BEE_CRAFT),
  ...spaceWorkshop(upgrades),
  ...spaceWorkshop(ISLAND_GATHERING.map(({ tier, logs, stone, result, craftXp }) => ({
    result, level: tier, xp: craftXp, tool: 'chisel', inputs: [{ id: logs, qty: 2 }, { id: stone, qty: 1 }],
  }))),
  ...PORT_RESOURCES.map(({ drop, count = 1, result, qty }) => ({
    result, qty, level: 1, xp: 6, inputs: [{ id: drop, qty: count }], overseasMaterial: true,
  })),
];
alignResourceXp(CRAFT, 'xp', 'level', { tierOf: workshopTier });
CRAFT.push(...monsoonGearRecipes(CRAFT));
CRAFT.push(...lanternGearRecipes(CRAFT));
CRAFT.push(...christmasCrafts(CRAFT));
