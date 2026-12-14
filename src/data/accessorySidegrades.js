// Crafted alternatives to the usual jewellery and off-hand upgrades. Ring and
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
