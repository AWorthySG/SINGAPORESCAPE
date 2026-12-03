// Materials and recipes shared by the island's foragers and workshops.
export const ISLAND_TRADES = [
  { id: 'foraging', name: 'Foraging', icon: '🌿', color: '#537e4f', group: 'gathering',
    desc: 'Gather wild leaves, flowers and paper fibres from patches across the island.' },
  { id: 'pottery', name: 'Pottery', icon: '🏺', color: '#a9633f', group: 'making',
    desc: 'Fire local clay into cups, teapots and glazed vessels at a pottery wheel.' },
  { id: 'tea_blending', name: 'Tea Blending', icon: '🍵', color: '#557b65', group: 'making',
    desc: 'Blend wild herbs, farmed citrus and honey into restorative teas at a tea counter.' },
  { id: 'papermaking', name: 'Papermaking', icon: '📜', color: '#8b7055', group: 'making',
    desc: 'Press reed, bark and coloured pulp into paper for teas and other crafts.' },
];

export const TRADE_WORKSHOPS = {
  // The wheel sits at the east edge by the pond's clay banks.
  pottery: { objId: 'pottery_wheel', name: 'Pottery wheel', verb: 'Fire', x: 69, y: 62 },
  tea_blending: { objId: 'tea_counter', name: 'Tea counter', verb: 'Blend', x: 65, y: 48 },
  papermaking: { objId: 'paper_press', name: 'Paper press', verb: 'Press', x: 53, y: 52 },
};

export const FORAGE_PATCHES = [
  { objId: 'mint_verge', name: 'Mint and reeds', label: 'Mint', level: 1, xp: 55, gives: 'wild_mint', fibre: 'paper_reed', picks: 8, respawn: 10,
    sites: [[54, 63], [60, 65], [66, 65]] },
  { objId: 'roselle_thicket', name: 'Roselle thicket', label: 'Roselle', level: 22, xp: 155, gives: 'roselle_calyx', fibre: 'cloudleaf', picks: 8, respawn: 12,
    sites: [[49, 34], [51, 38], [46, 35]] },
  { objId: 'coastal_herb_bank', name: 'Coastal herb bank', label: 'Coastal herbs', level: 55, xp: 420, gives: 'beach_pandan', fibre: 'blue_galangal', picks: 8, respawn: 14,
    sites: [[42, 149], [44, 150], [46, 149]] },
  { objId: 'moon_jasmine_bower', name: 'Moon jasmine bower', label: 'Moon jasmine', level: 95, xp: 1120, gives: 'moon_jasmine', fibre: 'golden_bark', picks: 8, respawn: 16,
    sites: [[348, 34], [350, 38], [353, 37]] },
];

export const TRADE_MINERALS = [
  { objId: 'river_clay_bank', name: 'River clay bank', gives: 'river_clay', level: 20, xp: 31, ore: '#a96649', sites: [[62, 65], [64, 66], [66, 64]] },
  { objId: 'kaolin_seam', name: 'Kaolin seam', gives: 'kaolin', level: 50, xp: 53, ore: '#e2dcd3', sites: [[41, 153], [43, 153], [45, 154]] },
  { objId: 'celadon_clay_seam', name: 'Celadon clay seam', gives: 'celadon_clay', level: 90, xp: 81, ore: '#a2af89', sites: [[346, 39], [348, 41], [352, 41]] },
];
export const MULBERRY_GROVE = {
  objId: 'paper_mulberry', gives: 'mulberry_log', sites: [[52, 31], [55, 33], [57, 31]],
};

const pottery = [
  { result: 'terracotta_teacup', level: 1, xp: 26, qty: 2, inputs: [['clay', 1]] },
  { result: 'red_clay_teapot', level: 25, xp: 92, qty: 2, inputs: [['river_clay', 2], ['oak_logs', 1]] },
  { result: 'porcelain_tea_cup', level: 55, xp: 235, qty: 2, inputs: [['kaolin', 2], ['coal', 1]] },
  { result: 'celadon_tea_jar', level: 95, xp: 530, qty: 3, inputs: [['celadon_clay', 2], ['kaolin', 1], ['fine_ash', 1]] },
];
const tea = [
  { result: 'mint_tea', level: 1, xp: 32, qty: 2, inputs: [['wild_mint', 2], ['terracotta_teacup', 1]] },
  { result: 'roselle_tea', level: 25, xp: 98, qty: 3, inputs: [['roselle_calyx', 2], ['lemon_balm', 1], ['red_clay_teapot', 1], ['reed_paper', 1]] },
  { result: 'coastal_pandan_tea', level: 55, xp: 260, qty: 3, inputs: [['beach_pandan', 2], ['calamansi', 1], ['porcelain_tea_cup', 1], ['mulberry_paper', 1]] },
  { result: 'golden_jasmine_tea', level: 95, xp: 560, qty: 4, inputs: [['moon_jasmine', 2], ['blue_galangal', 1], ['orchid_honey', 1], ['celadon_tea_jar', 1], ['gilt_paper', 1]] },
];
const paper = [
  { result: 'reed_paper', level: 1, xp: 24, qty: 3, inputs: [['paper_reed', 2]] },
  { result: 'mulberry_paper', level: 22, xp: 84, qty: 3, inputs: [['mulberry_log', 1], ['paper_reed', 2]] },
  { result: 'indigo_paper', level: 55, xp: 215, qty: 3, inputs: [['mulberry_paper', 2], ['cloudleaf', 1], ['butterfly_pea', 1]] },
  { result: 'gilt_paper', level: 95, xp: 495, qty: 3, inputs: [['indigo_paper', 1], ['golden_bark', 2], ['gold_ore', 1]] },
];

export const TRADE_RECIPES = { pottery, tea_blending: tea, papermaking: paper };

export const TRADE_CROPS = [
  ['lemon_balm', 'Lemon balm', 14, 92, 15, 11, [3, 6], 0, 14, '#8cb15a'],
  ['calamansi', 'Calamansi', 44, 155, 33, 25, [2, 5], 6, 52, '#deb134'],
];

export const TRADE_DISHES = [
  { result: 'mint_rice_bowl', inputs: [{ id: 'bowl', qty: 1 }, { id: 'rice', qty: 1 }, { id: 'wild_mint', qty: 2 }, { id: 'cooked_chicken', qty: 1 }], level: 10, xp: 96 },
  { result: 'calamansi_trout', inputs: [{ id: 'trout', qty: 1 }, { id: 'calamansi', qty: 1 }, { id: 'beach_pandan', qty: 1 }], level: 40, xp: 195 },
  { result: 'roselle_honey_cake', inputs: [{ id: 'pie_dish', qty: 1 }, { id: 'roselle_calyx', qty: 2 }, { id: 'wildflower_honey', qty: 1 }, { id: 'egg', qty: 1 }], level: 60, xp: 265 },
];

export const TRADE_ITEMS = {
  wild_mint: ['Wild mint', '🌿', 11], paper_reed: ['Paper reed', '🌾', 10],
  roselle_calyx: ['Roselle calyx', '🌺', 34], beach_pandan: ['Beach pandan', '🌿', 32],
  blue_galangal: ['Blue galangal', '🫚', 90], cloudleaf: ['Cloudleaf', '🌿', 88],
  golden_bark: ['Golden bark', '🪵', 240], moon_jasmine: ['Moon jasmine', '🌼', 245],
  river_clay: ['River clay', '🟤', 24], kaolin: ['Kaolin', '⚪', 75], celadon_clay: ['Celadon clay', '🟢', 220],
  mulberry_log: ['Paper mulberry log', '🪵', 28],
  terracotta_teacup: ['Terracotta teacup', '☕', 14], red_clay_teapot: ['Red clay teapot', '🫖', 56],
  porcelain_tea_cup: ['Porcelain tea cup', '🍵', 150], celadon_tea_jar: ['Celadon tea jar', '🏺', 305],
  mint_tea: ['Mint tea', '🍵', 27, 12], roselle_tea: ['Roselle tea', '🍵', 68, 20],
  coastal_pandan_tea: ['Coastal pandan tea', '🍵', 165, 32, .16], golden_jasmine_tea: ['Golden jasmine tea', '🍵', 430, 60, .25],
  reed_paper: ['Reed paper', '📜', 12], mulberry_paper: ['Mulberry paper', '📜', 36],
  indigo_paper: ['Indigo paper', '📜', 91], gilt_paper: ['Gilt paper', '📜', 235],
  mint_rice_bowl: ['Mint rice bowl', '🍚', 64, 28], calamansi_trout: ['Calamansi trout', '🐟', 155, 43],
  roselle_honey_cake: ['Roselle honey cake', '🍰', 220, 60, .18],
};

export const TRADE_ITEM_ART = [
  ...Object.keys(TRADE_ITEMS), ...TRADE_CROPS.flatMap(([id]) => [id, `${id}_seed`]), 'foragers_tonic',
];
