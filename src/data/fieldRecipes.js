// A find can stand in for one ingredient at a particular workshop. Reuse
// the normal recipe so its unlock, yield, tool and XP always stay in sync.
// The third column is the number of matching finds needed per replacement.
const pulp = ['reed_paper', 'paper_reed', 2];
const pigment = ['indigo_paper', 'butterfly_pea', 2];
const glaze = ['celadon_tea_jar', 'fine_ash', 2];
const flash = ['diving_minnow_lure', 'sea_glass', 2];
const binding = ['soft_grub_lure', 'beeswax', 2];
const tonic = ['foragers_tonic', 'lemon_balm', 2];
const bait = ['tamban_bait', 'raw_sardine', 1];
const cream = ['kopi', 'condensed_milk', 2];
const grog = ['brick', 'clay', 3];
const laksa = ['laksa', 'mackerel', 1];
const curry = ['fish_head_curry', 'tuna', 1];
const stew = ['seafood_stew', 'tuna', 1];

const byMaterial = {
  bark: pulp, driftwood: ['arrow_shaft', 'logs', 3], resin: binding,
  seed: pulp, leaf: pulp, pod: pigment, root: tonic, flower: pigment,
  clay: ['terracotta_teacup', 'clay', 3], slate: ['nature_rune', 'laterite', 3],
  crystal: ['death_rune', 'quartz', 3],
  silverfish: bait, stripedfish: bait, goby: ['prawn_bait', 'raw_anchovy', 1], eel: bait,
  shrimp: ['prawn_bait', 'raw_anchovy', 1], shell: ['fishing_bait', 'seashell', 2],
  seaglass: flash, sponge: glaze, seaweed: ['prawn_bait', 'sea_lettuce', 2], pearl: flash,
  hide: ['feather_lure', 'feather', 1], feather: ['bamboo_decoy', 'feather', 1],
  tooth: flash, egg: glaze, wool: ['feather_lure', 'feather', 1],
  comb: tonic, capsule: pigment, ceramic: grog, clasp: ['repair_kit', 'scrap_parts', 2],
};

// Keep higher-grade fibres, clays and botanicals at their own tiers.
// Scales and shed shells go into lure finishes or glaze, never cut bait.
const byHarvest = {
  rattan_fibre: ['rattan_paper', 'rattan_fibre', 2], mulberry_log: ['mulberry_paper', 'mulberry_log', 2],
  saltgrass_fibre: ['changi_ink_paper', 'saltgrass_fibre', 2], rush_fibre: ['rush_paper', 'rush_fibre', 2],
  golden_bark: ['gilt_paper', 'golden_bark', 2], silverreed: ['silverreed_paper', 'silverreed', 2],
  star_sedge: ['star_sedge_paper', 'star_sedge', 2], dawn_silk: ['dawn_silk_paper', 'dawn_silk', 2],
  wild_mint: ['mint_tea', 'wild_mint', 2], lemon_myrtle_leaf: ['lemon_myrtle_tea', 'lemon_myrtle_leaf', 2],
  lemon_balm: ['roselle_tea', 'lemon_balm', 2], calamansi: ['coastal_pandan_tea', 'calamansi', 2],
  finger_lime: ['finger_lime_tea', 'finger_lime', 2], moon_jasmine: ['golden_jasmine_tea', 'moon_jasmine', 2],
  glade_ginger: ['damar_glade_tea', 'glade_ginger', 2], silverleaf: ['silverleaf_tea', 'silverleaf', 2],
  sunfruit: ['sunfruit_tea', 'sunfruit', 2], dawn_lily: ['dawn_lily_tea', 'dawn_lily', 2],
  misai_kucing: ['magic_potion', 'misai_kucing', 2], pandan_leaves: ['kueh_lapis', 'pandan_leaves', 2],
  galangal: ['chicken_rice', 'galangal', 2], lemongrass: ['satay', 'lemongrass', 2], turmeric: ['satay', 'turmeric', 2],
  goat_milk: cream, fresh_milk: cream, buffalo_milk: cream, beeswax: binding, royal_jelly: binding, propolis: binding,
  river_clay: ['red_clay_teapot', 'river_clay', 3], kaolin: ['porcelain_tea_cup', 'kaolin', 3],
  brine_clay: ['changi_salt_jar', 'brine_clay', 3], celadon_clay: ['celadon_tea_jar', 'celadon_clay', 3],
  kiln_clay: grog, limestone: glaze, granite: glaze,
  raw_anchovy: ['nasi_lemak', 'anchovy', 2], raw_glass_perchlet: ['sea_lettuce_broth', 'crispy_perchlets', 2],
  raw_mackerel: laksa, raw_tenggiri: laksa, raw_white_pomfret: laksa, raw_salmon: ['fish_pie', 'salmon', 1],
  raw_red_snapper: curry, raw_golden_snapper: curry, raw_grouper: curry, raw_coral_trout: curry,
  raw_hybrid_grouper: curry, raw_mangrove_jack: curry, raw_barramundi: curry,
  raw_tuna: stew, raw_bluefin_tuna: stew, raw_lobster: ['seafood_stew', 'lobster', 1],
  raw_arowana: flash, raw_dragon_arowana: flash, raw_arapaima: flash, raw_rift_eel: flash,
  raw_stingray: flash, raw_manta_ray: flash, raw_shark: flash, koi: flash,
  raw_flower_crab: glaze, raw_longfin_squid: glaze, raw_venison: flash, croc_hide: flash,
  pangolin_scales: flash, jade_bead: flash, gold_leaf: ['gilt_paper', 'gold_ore', 3],
};

export function fieldRecipes(recipes, finds) {
  const templates = new Map();
  for (const recipe of recipes) {
    if (!recipe.output) continue;
    for (const input of recipe.inputs) {
      const key = (recipe.kind === 'smelt' ? 'smelt' : recipe.output.id) + ':' + input.id;
      if (!templates.has(key)) templates.set(key, recipe);
    }
  }
  const variants = [];
  for (const find of finds) {
    const { art, source, id } = find;
    // Smelt fragments only in the matching ore's first furnace recipe.
    const ore = art === 'ore' || ['raw_jade', 'obsidian_shard', 'celestial_crystal'].includes(source);
    const [result, replace, count] = ore ? ['smelt', source, 3] : byHarvest[source] || byMaterial[art] || [];
    const base = templates.get(result + ':' + replace);
    if (!base) continue;
    const inputs = base.inputs.flatMap((i) => {
      if (i.id !== replace) return [i];
      // Keep some of the named ingredient for mixed batches, e.g. two
      // sardines and two sprats for four portions of tamban bait.
      const units = Math.ceil(i.qty / 2);
      const replacement = { id, qty: units * count };
      return units === i.qty ? [replacement] : [replacement, { id: i.id, qty: i.qty - units }];
    });
    variants.push({ ...base, key: 'find:' + id, fieldFind: id, inputs, note: 'Choose under Field finds' });
  }
  return variants;
}
