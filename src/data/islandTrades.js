// Materials and recipes shared by the island's foragers and workshops.
import { EMPYREAN_LEVEL } from './tooltiers.js';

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
  // The counter and the press stand two tiles clear of the hen runs and the
  // enchanting circle (islandTrades.js spaces work sites), so they keep these
  // exact tiles in both layouts rather than being nudged off them.
  tea_blending: { objId: 'tea_counter', name: 'Tea counter', verb: 'Blend', x: 66, y: 49 },
  papermaking: { objId: 'paper_press', name: 'Paper press', verb: 'Press', x: 54, y: 52 },
};

export const ORIGINAL_FORAGE_PATCHES = [
  { objId: 'mint_verge', name: 'Mint and reeds', label: 'Mint', level: 1, xp: 55, gives: 'wild_mint', fibre: 'paper_reed', picks: 8, respawn: 10,
    sites: [[54, 63], [60, 65], [66, 65]] },
  { objId: 'roselle_thicket', name: 'Roselle thicket', label: 'Roselle', level: 22, xp: 155, gives: 'roselle_calyx', fibre: 'cloudleaf', picks: 8, respawn: 12,
    sites: [[49, 34], [51, 38], [46, 35]] },
  { objId: 'coastal_herb_bank', name: 'Coastal herb bank', label: 'Coastal herbs', level: 55, xp: 420, gives: 'beach_pandan', fibre: 'blue_galangal', picks: 8, respawn: 14,
    sites: [[42, 149], [44, 150], [46, 149]] },
  { objId: 'moon_jasmine_bower', name: 'Moon jasmine bower', label: 'Moon jasmine', level: 95, xp: 1120, gives: 'moon_jasmine', fibre: 'golden_bark', picks: 8, respawn: 16,
    sites: [[348, 34], [350, 38], [353, 37]] },
];

export const SUPPLEMENTAL_FORAGE_PATCHES = [
  { objId: 'lemon_myrtle_verge', name: 'Lemon myrtle verge', label: 'Myrtle', level: 18, xp: 128, gives: 'lemon_myrtle_leaf', fibre: 'rattan_fibre', picks: 8, respawn: 12,
    sites: [[42, 56], [38, 57], [22, 24]] },
  { objId: 'torch_lily_bank', name: 'Torch lily bank', label: 'Torch lily', level: 70, xp: 665, gives: 'torch_lily_petal', fibre: 'rush_fibre', picks: 8, respawn: 15,
    sites: [[257, 48], [261, 48], [440, 75]] },
  { objId: 'silverleaf_copse', name: 'Silverleaf copse', label: 'Silverleaf', level: 150, xp: 2450, gives: 'silverleaf', fibre: 'silverreed', picks: 8, respawn: 18,
    sites: [[480, 233], [480, 237], [477, 228]] },
  { objId: 'cloud_ginger_terrace', name: 'Cloud ginger terrace', label: 'Cloud ginger', level: 240, xp: 4750, gives: 'cloud_ginger_root', fibre: 'star_sedge', picks: 8, respawn: 20,
    sites: [[418, 338], [418, 342], [355, 295]] },
  { objId: 'dawnfern_hollow', name: 'Dawnfern hollow', label: 'Dawnfern', level: EMPYREAN_LEVEL, xp: 9700, gives: 'dawnfern_frond', fibre: 'dawn_silk', picks: 8, respawn: 22,
    sites: [[481, 318], [468, 330], [464, 330], [460, 330]] },
];
export const REGIONAL_FORAGE_PATCHES = [
  { objId: 'changi_purslane_bank', name: 'Sea purslane bank', label: 'Sea purslane', level: 61, xp: 490,
    gives: 'sea_purslane', fibre: 'saltgrass_fibre', picks: 8, respawn: 15,
    sites: [[265, 69], [268, 72], [272, 71], [279, 66]] },
  { objId: 'damar_understory', name: 'Damar understory', label: 'Damar understory', level: 118, xp: 1730,
    gives: 'glade_ginger', fibre: 'damar_resin', picks: 8, respawn: 18,
    sites: [[478, 212], [481, 215], [485, 210], [490, 215]] },
];
export const FORAGE_PATCHES = [...ORIGINAL_FORAGE_PATCHES, ...SUPPLEMENTAL_FORAGE_PATCHES, ...REGIONAL_FORAGE_PATCHES].sort((a, b) => a.level - b.level);

// These anchors are translated onto the Singapore map before placement.
export const REGIONAL_WORKSITES = [
  { id: 'ubin_rhu_grove', name: 'Ubin Rhu Grove', objId: 'rhu_tree', sites: [[212, 22], [215, 24], [213, 27], [207, 26], [205, 22], [218, 25]] },
  { id: 'changi_brine_clay_seams', name: 'Changi Brine Clay Seams', objId: 'brine_clay_seam', sites: [[273, 72], [276, 75], [279, 72], [283, 75], [286, 70], [281, 77]] },
  { id: 'mandai_damar_stand', name: 'Mandai Damar Stand', objId: 'damar_tree', sites: [[475, 210], [479, 205], [482, 208], [485, 205], [488, 210], [491, 206]] },
  { id: 'mandai_garnet_cut', name: 'Mandai Garnet Cut', objId: 'mandai_garnet_seam', sites: [[465, 222], [469, 223], [465, 227], [461, 226], [460, 221], [470, 227]] },
  { objId: 'pottery_wheel', sites: [[263, 55]] },
  { objId: 'paper_press', sites: [[267, 55]] },
  { objId: 'tea_counter', sites: [[471, 215]] },
];

export const TRADE_MINERALS = [
  { objId: 'river_clay_bank', name: 'River clay bank', gives: 'river_clay', level: 20, xp: 31, ore: '#a96649', sites: [[62, 65], [64, 66], [66, 64]] },
  { objId: 'kaolin_seam', name: 'Kaolin seam', gives: 'kaolin', level: 50, xp: 53, ore: '#e2dcd3', sites: [[41, 153], [43, 153], [45, 154]] },
  { objId: 'celadon_clay_seam', name: 'Celadon clay seam', gives: 'celadon_clay', level: 90, xp: 81, ore: '#a2af89', sites: [[346, 39], [348, 41], [352, 41]] },
];
export const MULBERRY_GROVE = {
  objId: 'paper_mulberry', gives: 'mulberry_log', sites: [[52, 31], [55, 33], [57, 31]],
};

// One award per batch. Use ordinary gathering XP for the clay and fuel,
// or two picks of the lead herb or fibre. Mixed pulp has its own steps
// between fibre tiers. The same pick gives both herb and fibre, so count
// it once. Keep these rates on the recipes as the inputs are fixed.
const pottery = [
  { result: 'terracotta_teacup', level: 1, xp: 67.2, qty: 2, inputs: [['clay', 1]] },
  { result: 'red_clay_teapot', level: 25, xp: 393.2, qty: 2, inputs: [['river_clay', 2], ['oak_logs', 1]] },
  { result: 'porcelain_tea_cup', level: 55, xp: 624, qty: 2, inputs: [['kaolin', 2], ['coal', 1]] },
  { result: 'changi_salt_jar', level: 62, xp: 744, qty: 2, inputs: [['brine_clay', 2], ['coal', 1]] },
  { result: 'celadon_tea_jar', level: 95, xp: 860, qty: 3, inputs: [['celadon_clay', 2], ['kaolin', 1], ['fine_ash', 1]] },
];
const tea = [
  { result: 'mint_tea', level: 1, xp: 110, qty: 2, inputs: [['wild_mint', 2], ['terracotta_teacup', 1]] },
  { result: 'lemon_myrtle_tea', level: 18, xp: 256, qty: 2, inputs: [['lemon_myrtle_leaf', 2], ['terracotta_teacup', 1], ['rattan_paper', 1]] },
  { result: 'roselle_tea', level: 25, xp: 310, qty: 3, inputs: [['roselle_calyx', 2], ['lemon_balm', 1], ['red_clay_teapot', 1], ['reed_paper', 1]] },
  { result: 'coastal_pandan_tea', level: 55, xp: 840, qty: 3, inputs: [['beach_pandan', 2], ['calamansi', 1], ['porcelain_tea_cup', 1], ['mulberry_paper', 1]] },
  { result: 'finger_lime_tea', level: 70, xp: 1330, qty: 3, inputs: [['torch_lily_petal', 2], ['finger_lime', 1], ['porcelain_tea_cup', 1], ['rush_paper', 1]] },
  { result: 'golden_jasmine_tea', level: 95, xp: 2240, qty: 4, inputs: [['moon_jasmine', 2], ['blue_galangal', 1], ['orchid_honey', 1], ['celadon_tea_jar', 1], ['gilt_paper', 1]] },
  { result: 'damar_glade_tea', level: 121, xp: 3460, qty: 4, inputs: [['glade_ginger', 2], ['wildflower_honey', 1], ['changi_salt_jar', 1], ['changi_ink_paper', 1]] },
  { result: 'silverleaf_tea', level: 150, xp: 4900, qty: 4, inputs: [['silverleaf', 2], ['wildflower_honey', 1], ['celadon_tea_jar', 1], ['silverreed_paper', 1]] },
  { result: 'sunfruit_tea', level: 275, xp: 9500, qty: 4, inputs: [['sunfruit', 1], ['cloud_ginger_root', 2], ['celadon_tea_jar', 1], ['star_sedge_paper', 1]] },
  { result: 'dawn_lily_tea', level: EMPYREAN_LEVEL, xp: 19400, qty: 4, inputs: [['dawn_lily', 1], ['dawnfern_frond', 2], ['celadon_tea_jar', 1], ['dawn_silk_paper', 1]] },
];
const paper = [
  { result: 'reed_paper', level: 1, xp: 110, qty: 3, inputs: [['paper_reed', 2]] },
  { result: 'rattan_paper', level: 18, xp: 256, qty: 3, inputs: [['rattan_fibre', 2], ['paper_reed', 1]] },
  { result: 'mulberry_paper', level: 22, xp: 320, qty: 3, inputs: [['mulberry_log', 1], ['paper_reed', 2]] },
  { result: 'indigo_paper', level: 55, xp: 720, qty: 3, inputs: [['mulberry_paper', 2], ['cloudleaf', 1], ['butterfly_pea', 1]] },
  { result: 'changi_ink_paper', level: 65, xp: 980, qty: 3, inputs: [['saltgrass_fibre', 2], ['reef_squid_ink', 1], ['reed_paper', 1]] },
  { result: 'rush_paper', level: 70, xp: 1330, qty: 3, inputs: [['rush_fibre', 2], ['mulberry_paper', 1]] },
  { result: 'gilt_paper', level: 95, xp: 2240, qty: 3, inputs: [['indigo_paper', 1], ['golden_bark', 2], ['gold_ore', 1]] },
  { result: 'silverreed_paper', level: 150, xp: 4900, qty: 3, inputs: [['silverreed', 2], ['reed_paper', 1]] },
  { result: 'star_sedge_paper', level: 240, xp: 9500, qty: 3, inputs: [['star_sedge', 2], ['silverreed_paper', 1]] },
  { result: 'dawn_silk_paper', level: EMPYREAN_LEVEL, xp: 19400, qty: 3, inputs: [['dawn_silk', 2], ['star_sedge_paper', 1]] },
];

export const TRADE_RECIPES = { pottery, tea_blending: tea, papermaking: paper };

export const TRADE_CROPS = [
  ['lemon_balm', 'Lemon balm', 14, 92, 15, 11, [3, 6], 0, 14, '#8cb15a'],
  ['calamansi', 'Calamansi', 44, 155, 33, 25, [2, 5], 6, 52, '#deb134'],
];

export const TRADE_DISHES = [
  { result: 'mint_rice_bowl', inputs: [{ id: 'bowl', qty: 1 }, { id: 'rice', qty: 1 }, { id: 'wild_mint', qty: 2 }, { id: 'cooked_chicken', qty: 1 }], level: 10, xp: 96 },
  { result: 'myrtle_quail_rice', inputs: [{ id: 'bowl', qty: 1 }, { id: 'red_rice', qty: 1 }, { id: 'lemon_myrtle_leaf', qty: 1 }, { id: 'raw_quail', qty: 1 }], level: 28, xp: 160 },
  { result: 'calamansi_trout', inputs: [{ id: 'trout', qty: 1 }, { id: 'calamansi', qty: 1 }, { id: 'beach_pandan', qty: 1 }], level: 40, xp: 195 },
  { result: 'roselle_honey_cake', inputs: [{ id: 'pie_dish', qty: 1 }, { id: 'roselle_calyx', qty: 2 }, { id: 'wildflower_honey', qty: 1 }, { id: 'egg', qty: 1 }], level: 60, xp: 265 },
  { result: 'ubin_grunter_rice', inputs: [{ id: 'bowl', qty: 1 }, { id: 'grilled_crescent_grunter', qty: 1 }, { id: 'rice', qty: 1 }, { id: 'calamansi', qty: 1 }], level: 54, xp: 236 },
  { result: 'changi_purslane_squid', inputs: [{ id: 'changi_salt_jar', qty: 1 }, { id: 'grilled_longfin_squid', qty: 1 }, { id: 'sea_purslane', qty: 2 }], level: 71, xp: 268 },
];

export const TRADE_ITEMS = {
  sea_purslane: ['Sea purslane', '🌿', 95, 0, 0, ['wild_mint', 'saturate(.82) hue-rotate(20deg)']],
  saltgrass_fibre: ['Saltgrass fibre', '🌾', 88, 0, 0, ['paper_reed', 'hue-rotate(28deg) brightness(1.04)']],
  glade_ginger: ['Glade ginger', '🫚', 390, 0, 0, ['blue_galangal', 'sepia(.58) brightness(1.12)']],
  damar_resin: ['Damar resin', '💧', 365, 0, 0, ['sapphire', 'sepia(1) saturate(1.8) hue-rotate(-18deg)']],
  changi_salt_jar: ['Changi salt-glaze jar', '🏺', 195, 0, 0, ['celadon_tea_jar', 'sepia(.38) saturate(.62)']],
  changi_ink_paper: ['Changi ink paper', '📜', 120, 0, 0, ['indigo_paper', 'saturate(.47) brightness(.88)']],
  damar_glade_tea: ['Damar glade tea', '🍵', 870, 84, .28, ['golden_jasmine_tea', 'hue-rotate(28deg) saturate(.75)']],
  ubin_grunter_rice: ['Ubin grunter rice', '🍚', 282, 36, .16, ['mint_rice_bowl', 'sepia(.25)']],
  changi_purslane_squid: ['Changi purslane squid', '🍲', 580, 44, .2, ['seafood_stew', 'hue-rotate(18deg) saturate(.72)']],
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
  lemon_myrtle_leaf: ['Lemon myrtle leaf', '🌿', 26, 0, 0, ['wild_mint', 'hue-rotate(-28deg) saturate(1.25)']],
  rattan_fibre: ['Rattan fibre', '🌾', 21, 0, 0, ['paper_reed', 'sepia(.45) saturate(1.15)']],
  torch_lily_petal: ['Torch lily petal', '🌺', 132, 0, 0, ['roselle_calyx', 'hue-rotate(28deg) saturate(1.35)']],
  rush_fibre: ['Rush fibre', '🌾', 118, 0, 0, ['paper_reed', 'hue-rotate(52deg) saturate(1.3)']],
  silverleaf: ['Silverleaf', '🌿', 790, 0, 0, ['cloudleaf', 'hue-rotate(34deg) saturate(.45) brightness(1.2)']],
  silverreed: ['Silverreed', '🌾', 690, 0, 0, ['paper_reed', 'hue-rotate(105deg) saturate(.38) brightness(1.2)']],
  cloud_ginger_root: ['Cloud ginger root', '🫚', 1810, 0, 0, ['blue_galangal', 'hue-rotate(36deg) brightness(1.1)']],
  star_sedge: ['Star sedge', '🌾', 1490, 0, 0, ['paper_reed', 'hue-rotate(153deg) brightness(1.12)']],
  dawnfern_frond: ['Dawnfern frond', '🌿', 4970, 0, 0, ['wild_mint', 'hue-rotate(-96deg) saturate(1.45) brightness(1.14)']],
  dawn_silk: ['Dawn silk', '🌾', 4230, 0, 0, ['paper_reed', 'hue-rotate(-25deg) saturate(1.5) brightness(1.2)']],
  lemon_myrtle_tea: ['Lemon myrtle tea', '🍵', 49, 17, 0, ['mint_tea', 'hue-rotate(-25deg) saturate(1.18)']],
  finger_lime_tea: ['Finger lime tea', '🍵', 260, 44, .2, ['coastal_pandan_tea', 'hue-rotate(35deg) brightness(1.13)']],
  silverleaf_tea: ['Silverleaf tea', '🍵', 1320, 100, .31, ['golden_jasmine_tea', 'hue-rotate(131deg) saturate(.68)']],
  sunfruit_tea: ['Sunfruit tea', '🍵', 2850, 135, .4, ['golden_jasmine_tea', 'hue-rotate(-23deg) saturate(1.25)']],
  dawn_lily_tea: ['Dawn lily tea', '🍵', 5500, 180, .52, ['golden_jasmine_tea', 'hue-rotate(-63deg) saturate(1.32)']],
  rattan_paper: ['Rattan paper', '📜', 30, 0, 0, ['reed_paper', 'sepia(.6) saturate(1.1)']],
  rush_paper: ['Rush paper', '📜', 150, 0, 0, ['mulberry_paper', 'hue-rotate(65deg)']],
  silverreed_paper: ['Silverreed paper', '📜', 720, 0, 0, ['gilt_paper', 'saturate(.28) brightness(1.22)']],
  star_sedge_paper: ['Star sedge paper', '📜', 1580, 0, 0, ['indigo_paper', 'hue-rotate(23deg) brightness(1.15)']],
  dawn_silk_paper: ['Dawn silk paper', '📜', 4500, 0, 0, ['gilt_paper', 'hue-rotate(-45deg) saturate(1.35) brightness(1.12)']],
  myrtle_quail_rice: ['Myrtle quail rice', '🍚', 115, 37, 0, ['mint_rice_bowl', 'hue-rotate(-35deg) saturate(1.35)']],
};

export const TRADE_ITEM_ART = [
  ...Object.keys(TRADE_ITEMS).filter((id) => !TRADE_ITEMS[id][5]), ...TRADE_CROPS.flatMap(([id]) => [id, `${id}_seed`]), 'foragers_tonic',
];
