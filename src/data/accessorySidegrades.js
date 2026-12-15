// Crafted alternatives to the usual armour, jewellery and off-hand upgrades.
// These join after the armour pass, so include family traits here. Ring and
// amulet bonuses below are the raw values before the shared jewellery pass.
const sidegrades = [
  {
    id: 'ubin_oyster_pendant', name: 'Ubin oyster pendant', icon: '📿', value: 460,
    artFrom: ['pearl_amulet', 'sepia(.2) hue-rotate(145deg) saturate(.8)'],
    examine: 'A piece of Ubin oyster shell mounted in bronze. It adds Defence and life for long trips away from town.',
    equip: { slot: 'amulet', req: { defence: 16 }, bonuses: { defence: 5, hp: 4 } },
    recipe: { level: 24, xp: 76, tool: 'chisel', materials: [['oyster_shell', 2], ['bronze_bar', 1]] },
  },
  {
    id: 'honeyglass_pendant', name: 'Honeyglass pendant', icon: '📿', value: 410,
    artFrom: ['holy_beads', 'sepia(.68) saturate(1.9) brightness(1.03)'],
    examine: 'Golden beads of glass around wax from a kampong hive. They build Faith and return a little life when you land a blow.',
    equip: { slot: 'amulet', req: { prayer: 15 }, bonuses: { prayer: 3, lifesteal: 1, hp: 1 } },
    recipe: { level: 24, xp: 76, materials: [['beeswax', 2], ['molten_glass', 1], ['bronze_bar', 1]] },
  },
  {
    id: 'cowrie_current_ring', name: 'Cowrie current ring', icon: '💍', value: 1850,
    artFrom: ['emerald_ring', 'sepia(.35) hue-rotate(37deg) saturate(.85)'],
    examine: 'A Changi cowrie set in a band of sea glass. The curved setting helps ranged fighters keep up a quick rhythm.',
    equip: { slot: 'ring', style: 'ranged', req: { ranged: 40 }, bonuses: { ranged: 6, haste: 2 } },
    recipe: { level: 52, xp: 175, tool: 'chisel', materials: [['cowrie_shell', 2], ['sea_glass', 2], ['silver_bar', 1]] },
  },
  {
    id: 'pistol_shell_buckler', name: 'Pistol-shell buckler', icon: '🛡️', value: 5150,
    artFrom: ['steel_buckler', 'sepia(.73) hue-rotate(-22deg) saturate(1.3)'],
    examine: 'A light buckler lined with cast-off pistol shrimp shells. Its lining adds life and its jagged rim pierces armour.',
    equip: { slot: 'shield', req: { defence: 40 }, bonuses: { defence: 22, hp: 8, pierce: 3 } },
    recipe: { level: 58, xp: 205, tool: 'chisel', materials: [['pistol_shrimp_shell', 3], ['mithril_bar', 1], ['wool', 1]] },
  },
  {
    id: 'marina_nacre_pendant', name: 'Marina nacre pendant', icon: '📿', value: 1650,
    artFrom: ['pearl_amulet', 'hue-rotate(42deg) saturate(.78) brightness(1.08)'],
    examine: 'Silver links hold two brass charms from a sunken tongkang, each inlaid with Marina Bay nacre. It bolsters Defence, life and Faith.',
    equip: { slot: 'amulet', req: { defence: 55 }, bonuses: { defence: 7, hp: 8, prayer: 5 } },
    recipe: { level: 70, xp: 245, tool: 'chisel', materials: [['mother_of_pearl', 3], ['sunken_trinket', 2], ['silver_bar', 1]] },
  },
  {
    id: 'mandai_split_ring', name: 'Mandai split ring', icon: '💍', value: 28500,
    artFrom: ['ruby_ring', 'hue-rotate(-24deg) saturate(.72) brightness(.85)'],
    examine: 'Two garnet halves separated by an obsidian ridge. The setting favours armour pierce and deeper critical hits.',
    equip: { slot: 'ring', req: { defence: 115 }, bonuses: { pierce: 4, critDmg: 5 } },
    recipe: { level: 124, xp: 486, tool: 'chisel', materials: [['polished_mandai_garnet', 2], ['obsidian_bar', 1], ['damar_resin', 2]] },
  },
  {
    id: 'abyssal_margin_tome', name: 'Abyssal margin tome', icon: '📘', value: 54000,
    artFrom: ['arcane_tome', 'hue-rotate(25deg) brightness(.82) saturate(.82)'],
    examine: 'Mulberry pages with margins framed in deep-blue nacre. The close-set script builds Faith and quickens spellcasting.',
    equip: { slot: 'shield', style: 'magic', req: { magic: 130 }, bonuses: { magic: 20, magicStr: 2, defence: 11, prayer: 14, haste: 2 } },
    recipe: { level: 144, xp: 645, tool: 'chisel', materials: [['abyssal_nacre', 3], ['mulberry_paper', 6], ['orichalcum_bar', 1]] },
  },
  {
    id: 'moonwake_mantle', name: 'Moonwake mantle', icon: '🧣', value: 68500,
    artFrom: ['songket_cape', 'hue-rotate(153deg) saturate(.68) brightness(1.07)'],
    examine: 'A wool mantle with a jade clasp and moon-shell stitches along the hem. It adds life, Defence and Faith for long fights.',
    equip: { slot: 'cape', req: { defence: 160 }, bonuses: { defence: 20, hp: 24, prayer: 6 } },
    recipe: { level: 174, xp: 925, tool: 'chisel', materials: [['moon_shell', 2], ['wool', 4], ['jade_bar', 1]] },
  },
  {
    id: 'kenaf_wristwraps', name: 'Kenaf wristwraps', icon: '🧤', value: 1050,
    examine: 'Orange stitching holds the braided kenaf snug around your wrists. The light wraps let you strike faster.',
    equip: { slot: 'hands', family: 'leather', req: { defence: 30 },
      bonuses: { defence: 7, attack: 4, crit: 1, pierce: 2, haste: 2 } },
    recipe: { level: 36, xp: 110, materials: [['kenaf_ribbon', 4], ['kenaf_paper', 2], ['wool', 1]] },
  },
  {
    id: 'jasper_swallow', name: 'Jasper swallow', icon: '📿', value: 1450,
    examine: 'A silver chain carries a red jasper swallow. Slivers of glazed cup form its forked tail. It sharpens critical shots.',
    equip: { slot: 'amulet', style: 'ranged', req: { ranged: 32 }, bonuses: { ranged: 8, crit: 1, critDmg: 3 } },
    recipe: { level: 38, xp: 125, tool: 'chisel', materials: [['jasper_nodule', 2], ['jasper_cup', 1], ['silver_bar', 1]] },
  },
  {
    id: 'nipah_sandals', name: 'Nipah sandals', icon: '🩴', value: 6800,
    examine: 'Green nipah leaves criss-cross the toes. Flexible hide soles let a Dancer slip straight into the next step.',
    equip: { slot: 'feet', family: 'dancewear', req: { agility: 75 },
      bonuses: { dance: 10, defence: 6, pierce: 4, lifesteal: 1, haste: 3 } },
    recipe: { level: 82, xp: 330, materials: [['nipah_strips', 5], ['croc_hide', 1], ['rattan_fibre', 2]] },
  },
  {
    id: 'azurite_codex', name: 'Azurite codex', icon: '📘', value: 22400,
    examine: 'The scribe mixed ground azurite in a blue flask and brushed the ink onto nipah paper. The verses strengthen spells and build Faith.',
    equip: { slot: 'shield', style: 'magic', tome: true, req: { magic: 78 },
      bonuses: { magic: 22, magicStr: 3, defence: 5, prayer: 6, magPct: 4 } },
    recipe: { level: 84, xp: 355, tool: 'chisel',
      materials: [['nipah_paper', 6], ['azurite_cluster', 2], ['azurite_flask', 1], ['gold_bar', 1]] },
  },
  {
    id: 'ramie_mantle', name: 'Ramie mantle', icon: '🧣', value: 76500,
    examine: 'An emerald pins the ivory ramie hood in place. The mantle quickens attacks and helps you clear ordinary monsters.',
    equip: { slot: 'cape', req: { defence: 175 }, bonuses: { defence: 15, hp: 12, haste: 2, mobDmg: 6 } },
    recipe: { level: 184, xp: 1030, tool: 'chisel',
      materials: [['ramie_tow', 6], ['ramie_paper', 3], ['emerald', 1], ['wool', 2]] },
  },
  {
    id: 'rhodonite_bloom', name: 'Rhodonite bloom', icon: '💍', value: 94000,
    examine: 'Pink rhodonite petals frame a black ceramic heart in a band of obsidian. It helps melee fighters and Dancers land harder hits against bosses.',
    equip: { slot: 'ring', style: 'melee', req: { defence: 180 },
      bonuses: { attack: 8, strength: 9, dance: 9, crit: 2, bossDmg: 3 } },
    recipe: { level: 186, xp: 1080, tool: 'chisel',
      materials: [['rhodonite_chunk', 3], ['rhodonite_pot', 1], ['obsidian_bar', 1]] },
  },
  {
    id: 'moonvine_diadem', name: 'Moonvine diadem', icon: '👑', value: 284000,
    examine: 'Violet moonvine silk winds through a silver lattice of skyglass. The paper prayers tucked beneath the crown build Faith as you cast.',
    equip: { slot: 'head', family: 'robes', combatLevel: 300, req: { magic: 300 },
      bonuses: { magic: 32, magicStr: 7, defence: 18, pierce: 10, magPct: 6, prayer: 20, haste: 4 } },
    recipe: { level: 340, xp: 2550, tool: 'chisel',
      materials: [['moonvine_silk', 5], ['moonvine_paper', 3], ['fluorite_prism', 1], ['celestial_bar', 2]] },
  },
  {
    id: 'fluorite_aegis', name: 'Fluorite aegis', icon: '🛡️', value: 410000,
    examine: 'Fluorite prisms surround a gaiwan lid at the centre of this kite shield. They scatter rainbow light and help you deal extra damage to bosses.',
    equip: { slot: 'shield', combatLevel: 300, req: { defence: 300 },
      bonuses: { defence: 278, hp: 36, pierce: 3, bossDmg: 6 } },
    recipe: { level: 345, xp: 2610, tool: 'chisel',
      materials: [['fluorite_prism', 4], ['fluorite_gaiwan', 1], ['moonvine_silk', 2], ['eternal_bar', 3]] },
  },
];

export const ACCESSORY_SIDEGRADES = Object.fromEntries(
  sidegrades.map(({ id, recipe, ...item }) => [id, { ...item, sidegrade: true }]),
);

export const ACCESSORY_SIDEGRADE_RECIPES = sidegrades.map(({ id, recipe: { materials, ...recipe } }) => ({
  ...recipe,
  result: id,
  inputs: materials.map(([material, qty]) => ({ id: material, qty })),
  upgrade: true,
}));
