// Materials and recipes shared by the island's foragers and workshops.
import { EMPYREAN_LEVEL } from './tooltiers.js';
import { alignResourceXp, spaceResources } from './resourcelevels.js';
import { tradeRewards } from './tradeRewards.js';
import { CHRISTMAS_GOODS, CHRISTMAS_RECIPES } from './christmas.js';
import { LANTERN_GOODS, LANTERN_PATCHES, LANTERN_RECIPES } from './lanternMarket.js';
import { MONSOON_ITEMS, MONSOON_PATCHES, MONSOON_RECIPES } from './monsoonTrades.js';

export const ISLAND_TRADES = [
  { id: 'foraging', name: 'Foraging', icon: '🌿', color: '#537e4f', group: 'gathering',
    desc: 'Gather wild fruit, flowers and spices for tea. Each pick also gives fibre for paper or a decorative imprint on pottery.' },
  { id: 'pottery', name: 'Pottery', icon: '🏺', color: '#a9633f', group: 'making',
    desc: 'Fire local clay into cups and teapots at the pottery wheel. Use glazed vessels for kopi, tea and gear from Monsoon Trails and Lantern Market.' },
  { id: 'tea_blending', name: 'Tea Blending', icon: '🍵', color: '#557b65', group: 'making',
    desc: 'Blend wild herbs, farmed citrus and honey into restorative teas at a tea counter.' },
  { id: 'papermaking', name: 'Papermaking', icon: '📜', color: '#8b7055', group: 'making',
    desc: 'Press reed, bark and coloured pulp into paper for tea sachets, kueh wrappers and gear from Monsoon Trails and Lantern Market.' },
  { id: 'kopi_brewing', name: 'Kopi Brewing', icon: '☕', color: '#965531', group: 'making',
    desc: 'Roast coffee cherries and strain a fresh brew through a kopi sock at the kopi counter.' },
  { id: 'kueh_making', name: 'Kueh Making', icon: '🍥', color: '#a84570', group: 'making',
    desc: 'Steam coconut rice and colourful trays of kueh at the Kampong Glam steamer.' },
  { id: 'freeganism', name: 'Freeganism', icon: '♻️', color: '#23856b', group: 'gathering',
    desc: 'Pick up surplus food, second-hand goods and spare parts. Pass useful finds on to neighbours for local reputation.' },
];

export const TRADE_WORKSHOPS = {
  // The wheel sits at the east edge by the pond's clay banks.
  pottery: { objId: 'pottery_wheel', name: 'Pottery wheel', verb: 'Fire', x: 69, y: 62 },
  // The kopitiam runs east from the monument towards the market and MRT.
  tea_blending: { objId: 'tea_counter', name: 'Tea counter', verb: 'Blend', x: 61, y: 51 },
  papermaking: { objId: 'paper_press', name: 'Paper press', verb: 'Press', x: 54, y: 52 },
  kopi_brewing: { objId: 'kopi_counter', name: 'Kopi counter', verb: 'Brew', x: 64, y: 53,
    art: 'obj-tea_counter', tint: 'sepia(.68) saturate(1.6) brightness(.87)' },
  // (Three tiles south of the MRT: the old enchanting table still stands at
  // 67,54 when the trade workshops go up, before the courts move south.)
  kueh_making: { objId: 'kueh_steamer', name: 'Kueh steamer', verb: 'Steam', x: 67, y: 57,
    art: 'obj-hawker_counter', tint: 'hue-rotate(-52deg) saturate(1.2)' },
};

// A share of two crops from each communal plot, using the paired-pick
// format of the wild patches. Both starter plots are in Kampong Glam.
export const BASE_GARDENS = spaceResources([
  { objId: 'coffee_garden', name: 'Coffee and cane garden', label: 'Coffee', level: 1, xp: 55, gives: 'coffee_cherries', fibre: 'sugarcane', picks: 8, respawn: 10,
    art: 'obj-roselle_thicket', tint: 'saturate(1.4) brightness(.87)', sites: [[45, 52], [45, 56], [45, 60]] },
  { objId: 'coconut_garden', name: 'Coconut and rice garden', label: 'Coconut', level: 1, xp: 55, gives: 'coconut', fibre: 'glutinous_rice', picks: 8, respawn: 10,
    art: 'obj-coastal_herb_bank', tint: 'hue-rotate(-23deg) saturate(1.3)', sites: [[47, 52], [47, 56], [47, 60]] },
  { objId: 'palm_garden', name: 'Sugar palm and pandan garden', label: 'Sugar palm', level: 22, xp: 155, gives: 'palm_sap', fibre: 'garden_pandan', picks: 8, respawn: 12,
    art: 'obj-mint_verge', tint: 'hue-rotate(19deg) brightness(.89)', sites: [[48, 34], [50, 38], [45, 35]] },
  { objId: 'cacao_garden', name: 'Cacao and tapioca garden', label: 'Cacao', level: 55, xp: 420, gives: 'cacao_pod', fibre: 'tapioca', picks: 8, respawn: 14,
    art: 'obj-roselle_thicket', tint: 'hue-rotate(34deg) brightness(.93)', sites: [[41, 148], [44, 148], [47, 149]] },
  { objId: 'nutmeg_garden', name: 'Nutmeg and pumpkin garden', label: 'Nutmeg', level: 95, xp: 1120, gives: 'nutmeg', fibre: 'pumpkin', picks: 8, respawn: 16,
    art: 'obj-moon_jasmine_bower', tint: 'sepia(.65) saturate(1.8)', sites: [[347, 34], [349, 38], [354, 37]] },
  { objId: 'vanilla_garden', name: 'Vanilla and taro garden', label: 'Vanilla', level: 150, xp: 2450, gives: 'vanilla_pod', fibre: 'violet_taro', picks: 8, respawn: 18,
    art: 'obj-moon_jasmine_bower', tint: 'hue-rotate(83deg) brightness(1.12)', sites: [[479, 233], [479, 237], [476, 228]] },
  { objId: 'cloud_spice_garden', name: 'Cloud spice garden', label: 'Cloud spice', level: 240, xp: 4750, gives: 'cloud_cardamom', fibre: 'jade_yam', picks: 8, respawn: 20,
    art: 'obj-coastal_herb_bank', tint: 'hue-rotate(72deg) brightness(1.14)', sites: [[417, 338], [417, 342], [354, 295]] },
  { objId: 'sunrise_garden', name: 'Sunrise garden', label: 'Sunrise', level: EMPYREAN_LEVEL, xp: 9700, gives: 'star_anise', fibre: 'sunrise_rice', picks: 8, respawn: 22,
    art: 'obj-mint_verge', tint: 'hue-rotate(-69deg) saturate(1.5)', sites: [[480, 318], [467, 330], [463, 330]] },
]);

// The placement pass for the new beds runs after all existing locations.
export const COMMUNITY_GARDENS = [...BASE_GARDENS, ...MONSOON_PATCHES.filter(p => p.skill === 'farming')]
  .sort((a, b) => a.level - b.level);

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
// The fruit or flower goes to the tea counter, the paired fibre to the
// paper press. Anchors are in Kranji, Sungei Buloh, Mandai and the Peaks.
export const HARVEST_PATCHES = [
  { objId: 'bilimbi_thicket', name: 'Bilimbi thicket', label: 'Bilimbi', level: 32, xp: 225,
    gives: 'bilimbi_fruit', fibre: 'kenaf_ribbon', picks: 8, respawn: 13,
    examine: 'Sour green fruit hangs in clusters on the trunks. Tall kenaf grows between the trees.',
    sites: [[462, 144], [467, 147], [478, 158]] },
  { objId: 'senduduk_bank', name: 'Senduduk bank', label: 'Senduduk', level: 78, xp: 795,
    gives: 'senduduk_bloom', fibre: 'nipah_strips', picks: 8, respawn: 15,
    examine: 'Purple senduduk flowers line the bank above the nipah palms. Gather blooms and strips of fallen frond.',
    sites: [[36, 142], [44, 157], [51, 151]] },
  { objId: 'tampoi_grove', name: 'Tampoi grove', label: 'Tampoi', level: 180, xp: 3240,
    gives: 'tampoi_fruit', fibre: 'ramie_tow', picks: 8, respawn: 19,
    examine: 'The thick rind hides sweet white flesh. The ramie under these trees yields fine pale fibres.',
    sites: [[452, 215], [456, 222], [484, 232]] },
  { objId: 'star_anise_bower', name: 'Star anise bower', label: 'Star anise', level: 310, xp: 6820,
    gives: 'star_anise_pod', fibre: 'moonvine_silk', picks: 8, respawn: 21,
    examine: 'Silvery moonvines climb the branches among fragrant, star-shaped pods.',
    sites: [[458, 320], [468, 312], [482, 327]] },
];
export const FORAGE_PATCHES = spaceResources([...ORIGINAL_FORAGE_PATCHES, ...SUPPLEMENTAL_FORAGE_PATCHES, ...REGIONAL_FORAGE_PATCHES, ...HARVEST_PATCHES])
  .concat(MONSOON_PATCHES.filter(p => p.skill === 'foraging'), LANTERN_PATCHES)
  .sort((a, b) => a.level - b.level);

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

export const CLAY_DEPOSITS = [
  { objId: 'river_clay_bank', name: 'River clay bank', gives: 'river_clay', level: 20, xp: 31, ore: '#a96649', sites: [[62, 65], [64, 66], [66, 64]] },
  { objId: 'kaolin_seam', name: 'Kaolin seam', gives: 'kaolin', level: 50, xp: 53, ore: '#e2dcd3', sites: [[41, 153], [43, 153], [45, 154]] },
  { objId: 'celadon_clay_seam', name: 'Celadon clay seam', gives: 'celadon_clay', level: 90, xp: 81, ore: '#a2af89', sites: [[346, 39], [348, 41], [352, 41]] },
];

// Keep the new seams out of the original clay placement pass so that
// existing workshops, gardens and saved gathering locations stay put.
export const GLAZE_MINERALS = [
  { objId: 'jasper_seam', name: 'Jasper seam', gives: 'jasper_nodule', level: 32, xp: 53, ore: '#b3543a',
    examine: 'Rust-red bands in the quarry wall. A potter uses jasper for a speckled glaze.',
    sites: [[186, 31], [193, 35], [201, 29]] },
  { objId: 'azurite_seam', name: 'Azurite seam', gives: 'azurite_cluster', level: 78, xp: 157, ore: '#287bcd',
    examine: 'Blue crystals catch the light on the rock face. Potters use them to decorate flasks.',
    sites: [[257, 35], [266, 33], [271, 40]] },
  { objId: 'rhodonite_seam', name: 'Rhodonite seam', gives: 'rhodonite_chunk', level: 180, xp: 424, ore: '#ca6680',
    examine: 'Dark seams divide the rose-pink stone. A potter can pick out a blossom pattern on a teapot with it.',
    sites: [[462, 234], [470, 240], [480, 220]] },
  { objId: 'fluorite_seam', name: 'Fluorite seam', gives: 'fluorite_prism', level: 310, xp: 1080, ore: '#69bfa7',
    examine: 'Violet and sea-green crystals streak the hillside. Their colours inspire the glaze on a lidded gaiwan.',
    sites: [[452, 333], [477, 311], [487, 322]] },
];
export const TRADE_MINERALS = spaceResources([...CLAY_DEPOSITS, ...GLAZE_MINERALS]).sort((a, b) => a.level - b.level);
export const MULBERRY_GROVE = {
  objId: 'paper_mulberry', gives: 'mulberry_log', sites: [[52, 31], [55, 33], [57, 31]],
};

// One award per batch. Use ordinary gathering XP for the clay and fuel,
// or two picks of the lead herb or fibre. Mixed pulp has its own steps
// between fibre tiers. The same pick gives both herb and fibre, so count
// it once. Keep these rates on the recipes as the inputs are fixed.
const pottery = [
  { result: 'terracotta_teacup', level: 1, xp: 70, qty: 2, inputs: [['clay', 1]] },   // (a clay rock's XP)
  { result: 'red_clay_teapot', level: 25, xp: 393.2, qty: 2, inputs: [['river_clay', 2], ['oak_logs', 1]] },
  { result: 'jasper_cup', level: 32, xp: 480, qty: 2, inputs: [['river_clay', 2], ['jasper_nodule', 1], ['oak_logs', 1]] },
  { result: 'porcelain_tea_cup', level: 55, xp: 624, qty: 2, inputs: [['kaolin', 2], ['coal', 1]] },
  { result: 'changi_salt_jar', level: 62, xp: 744, qty: 2, inputs: [['brine_clay', 2], ['coal', 1]] },
  { result: 'azurite_flask', level: 78, xp: 800, qty: 2, inputs: [['kaolin', 2], ['azurite_cluster', 1], ['coal', 1]] },
  { result: 'celadon_tea_jar', level: 95, xp: 860, qty: 3, inputs: [['celadon_clay', 2], ['kaolin', 1], ['fine_ash', 1]] },
  { result: 'rhodonite_pot', level: 180, xp: 2680, qty: 3, inputs: [['celadon_clay', 2], ['rhodonite_chunk', 1], ['fine_ash', 1]] },
  { result: 'fluorite_gaiwan', level: 310, xp: 5420, qty: 3, inputs: [['kaolin', 2], ['celadon_clay', 1], ['fluorite_prism', 1], ['fine_ash', 1]] },
];
const tea = [
  { result: 'mint_tea', level: 1, xp: 110, qty: 2, inputs: [['wild_mint', 2], ['terracotta_teacup', 1]] },
  { result: 'lemon_myrtle_tea', level: 18, xp: 256, qty: 2, inputs: [['lemon_myrtle_leaf', 2], ['terracotta_teacup', 1], ['rattan_paper', 1]] },
  { result: 'roselle_tea', level: 25, xp: 310, qty: 3, inputs: [['roselle_calyx', 2], ['lemon_balm', 1], ['red_clay_teapot', 1], ['reed_paper', 1]] },
  { result: 'bilimbi_cooler', level: 32, xp: 450, qty: 3, inputs: [['bilimbi_fruit', 2], ['wild_mint', 1], ['jasper_cup', 1], ['kenaf_paper', 1]] },
  { result: 'coastal_pandan_tea', level: 55, xp: 840, qty: 3, inputs: [['beach_pandan', 2], ['calamansi', 1], ['porcelain_tea_cup', 1], ['mulberry_paper', 1]] },
  { result: 'finger_lime_tea', level: 70, xp: 1330, qty: 3, inputs: [['torch_lily_petal', 2], ['finger_lime', 1], ['porcelain_tea_cup', 1], ['rush_paper', 1]] },
  { result: 'rambutan_roselle_tea', level: 70, xp: 1330, qty: 3, inputs: [['roselle_calyx', 2], ['rambutan', 2], ['porcelain_tea_cup', 1], ['rush_paper', 1]] },
  { result: 'senduduk_tea', level: 78, xp: 1590, qty: 3, inputs: [['senduduk_bloom', 2], ['wildflower_honey', 1], ['azurite_flask', 1], ['nipah_paper', 1]] },
  { result: 'golden_jasmine_tea', level: 95, xp: 2240, qty: 4, inputs: [['moon_jasmine', 2], ['blue_galangal', 1], ['orchid_honey', 1], ['celadon_tea_jar', 1], ['gilt_paper', 1]] },
  { result: 'mangosteen_pea_tea', level: 95, xp: 2240, qty: 4, inputs: [['mangosteen', 2], ['butterfly_pea', 1], ['wild_mint', 2], ['celadon_tea_jar', 1], ['gilt_paper', 1]] },
  { result: 'damar_glade_tea', level: 121, xp: 3460, qty: 4, inputs: [['glade_ginger', 2], ['wildflower_honey', 1], ['changi_salt_jar', 1], ['changi_ink_paper', 1]] },
  { result: 'silverleaf_tea', level: 150, xp: 4900, qty: 4, inputs: [['silverleaf', 2], ['wildflower_honey', 1], ['celadon_tea_jar', 1], ['silverreed_paper', 1]] },
  { result: 'tampoi_punch', level: 180, xp: 6480, qty: 4, inputs: [['tampoi_fruit', 2], ['glade_ginger', 1], ['rhodonite_pot', 1], ['ramie_paper', 1]] },
  { result: 'sunfruit_tea', level: 275, xp: 9500, qty: 4, inputs: [['sunfruit', 1], ['cloud_ginger_root', 2], ['celadon_tea_jar', 1], ['star_sedge_paper', 1]] },
  { result: 'star_anise_tea', level: 310, xp: 13640, qty: 4, inputs: [['star_anise_pod', 2], ['cloud_cardamom', 1], ['fluorite_gaiwan', 1], ['moonvine_paper', 1]] },
  { result: 'dawn_lily_tea', level: EMPYREAN_LEVEL, xp: 19400, qty: 4, inputs: [['dawn_lily', 1], ['dawnfern_frond', 2], ['celadon_tea_jar', 1], ['dawn_silk_paper', 1]] },
];
const paper = [
  { result: 'reed_paper', level: 1, xp: 110, qty: 3, inputs: [['paper_reed', 2]] },
  { result: 'rattan_paper', level: 18, xp: 256, qty: 3, inputs: [['rattan_fibre', 2], ['paper_reed', 1]] },
  { result: 'mulberry_paper', level: 22, xp: 320, qty: 3, inputs: [['mulberry_log', 1], ['paper_reed', 2]] },
  { result: 'kenaf_paper', level: 32, xp: 450, qty: 3, inputs: [['kenaf_ribbon', 2], ['paper_reed', 1]] },
  { result: 'indigo_paper', level: 55, xp: 720, qty: 3, inputs: [['mulberry_paper', 2], ['cloudleaf', 1], ['butterfly_pea', 1]] },
  { result: 'changi_ink_paper', level: 65, xp: 980, qty: 3, inputs: [['saltgrass_fibre', 2], ['reef_squid_ink', 1], ['reed_paper', 1]] },
  { result: 'rush_paper', level: 70, xp: 1330, qty: 3, inputs: [['rush_fibre', 2], ['mulberry_paper', 1]] },
  { result: 'nipah_paper', level: 78, xp: 1590, qty: 3, inputs: [['nipah_strips', 2], ['kenaf_paper', 1]] },
  { result: 'gilt_paper', level: 95, xp: 2240, qty: 3, inputs: [['indigo_paper', 1], ['golden_bark', 2], ['gold_ore', 1]] },
  { result: 'silverreed_paper', level: 150, xp: 4900, qty: 3, inputs: [['silverreed', 2], ['reed_paper', 1]] },
  { result: 'ramie_paper', level: 180, xp: 6480, qty: 3, inputs: [['ramie_tow', 2], ['nipah_paper', 1]] },
  { result: 'star_sedge_paper', level: 240, xp: 9500, qty: 3, inputs: [['star_sedge', 2], ['silverreed_paper', 1]] },
  { result: 'moonvine_paper', level: 310, xp: 13640, qty: 3, inputs: [['moonvine_silk', 2], ['ramie_paper', 1]] },
  { result: 'dawn_silk_paper', level: EMPYREAN_LEVEL, xp: 19400, qty: 3, inputs: [['dawn_silk', 2], ['star_sedge_paper', 1]] },
];

// The counter handles hulling, roasting and sock filtering. The steamer
// mills the rice and reduces palm sap to gula melaka as part of the batch.
// Each starter batch needs exactly two harvests of one level-one garden.
const kopi = [
  { result: 'kopi_o_kosong', level: 1, xp: 110, qty: 2, inputs: [['coffee_cherries', 2]] },
  { result: 'kopi_o', level: 8, xp: 162, qty: 2, inputs: [['coffee_cherries', 2], ['sugarcane', 1]] },
  { result: 'kopi', level: 15, xp: 216, qty: 2, inputs: [['coffee_cherries', 2], ['condensed_milk', 1]] },
  { result: 'kopi_gula_melaka', level: 22, xp: 310, qty: 3, inputs: [['coffee_cherries', 2], ['palm_sap', 2]] },
  { result: 'pandan_kopi', level: 35, xp: 490, qty: 3, inputs: [['coffee_cherries', 2], ['pandan_leaves', 1], ['palm_sap', 2], ['coconut', 1]] },
  { result: 'soya_kopi', level: 35, xp: 490, qty: 3, inputs: [['coffee_cherries', 2], ['fresh_soya_milk', 2], ['palm_sap', 2]] },
  { result: 'kopi_cacao', level: 55, xp: 840, qty: 3, inputs: [['coffee_cherries', 2], ['cacao_pod', 2], ['condensed_milk', 1]] },
  { result: 'nutmeg_kopi', level: 95, xp: 2240, qty: 4, inputs: [['coffee_cherries', 2], ['nutmeg', 2], ['fresh_milk', 1]] },
  { result: 'vanilla_kopi', level: 150, xp: 4900, qty: 4, inputs: [['coffee_cherries', 2], ['vanilla_pod', 2], ['coconut_blossom_honey', 1]] },
  { result: 'kopi_halia', level: 150, xp: 4900, qty: 3, inputs: [['coffee_cherries', 2], ['glade_ginger', 2], ['condensed_milk', 1], ['nutmeg', 1]] },
  { result: 'cloud_kopi', level: 240, xp: 9500, qty: 4, inputs: [['coffee_cherries', 2], ['cloud_cardamom', 2], ['cloud_ginger_root', 1]] },
  { result: 'sunrise_kopi', level: EMPYREAN_LEVEL, xp: 19400, qty: 4, inputs: [['coffee_cherries', 2], ['star_anise', 2], ['dawn_lily', 1], ['vanilla_pod', 1]] },
];
const kueh = [
  { result: 'pulut_kelapa', level: 1, xp: 110, qty: 2, inputs: [['glutinous_rice', 2], ['coconut', 2]] },
  { result: 'kueh_tutu', level: 8, xp: 162, qty: 2, inputs: [['rice', 2], ['coconut', 2], ['sugarcane', 1]] },
  { result: 'kueh_lapis', level: 15, xp: 216, qty: 2, inputs: [['rice', 2], ['coconut', 2], ['pandan_leaves', 1], ['sugarcane', 1]] },
  { result: 'ondeh_ondeh', level: 22, xp: 310, qty: 3, inputs: [['glutinous_rice', 1], ['coconut', 1], ['garden_pandan', 2], ['palm_sap', 2]] },
  { result: 'sweet_potato_ang_ku', level: 22, xp: 310, qty: 3, inputs: [['sweet_potato', 2], ['glutinous_rice', 2], ['coconut', 1], ['palm_sap', 1]] },
  { result: 'kueh_salat', level: 35, xp: 490, qty: 3, inputs: [['glutinous_rice', 2], ['garden_pandan', 2], ['coconut', 2], ['egg', 1], ['sugarcane', 1]] },
  { result: 'kueh_ubi_kayu', level: 55, xp: 840, qty: 3, inputs: [['tapioca', 2], ['coconut', 1], ['sugarcane', 1]] },
  { result: 'pumpkin_kueh', level: 95, xp: 2240, qty: 4, inputs: [['pumpkin', 2], ['rice', 1], ['nutmeg', 1]] },
  { result: 'pulut_durian', level: 95, xp: 2240, qty: 4, inputs: [['durian', 2], ['glutinous_rice', 2], ['coconut', 2], ['palm_sap', 1]] },
  { result: 'violet_orh_kueh', level: 150, xp: 4900, qty: 4, inputs: [['violet_taro', 2], ['rice', 1], ['glade_ginger', 1]] },
  { result: 'tampoi_kueh', level: 180, xp: 6480, qty: 4, inputs: [['tampoi_fruit', 2], ['glutinous_rice', 2], ['coconut', 1], ['palm_sap', 1]] },
  { result: 'jade_ang_ku_kueh', level: 240, xp: 9500, qty: 4, inputs: [['jade_yam', 2], ['glutinous_rice', 2], ['garden_pandan', 1], ['palm_sap', 1]] },
  { result: 'sunrise_salat', level: EMPYREAN_LEVEL, xp: 19400, qty: 4, inputs: [['sunrise_rice', 2], ['garden_pandan', 2], ['egg', 1], ['coconut', 1], ['dawn_lily', 1]] },
];

// Each vessel serves one blend. Keep the two unlocks together and use the
// same batch rewards as the other island workshops before level spacing.
const teaServiceItems = {};
function addTeaService(tier, vessel, blend) {
  const { xp, value, heal, healPct, batch } = tradeRewards(tier);
  pottery.push({ result: vessel.id, level: tier, xp: Math.round(xp * .88), qty: batch, inputs: vessel.inputs });
  tea.push({ result: blend.id, level: tier, xp: xp * 2, qty: batch, inputs: [...blend.inputs, [vessel.id, 1]] });
  teaServiceItems[vessel.id] = {
    name: vessel.name, icon: vessel.icon, value: Math.round(value * 1.26), stackable: true, tags: ['ingredient'],
    examine: `${vessel.note} Take it to a tea counter for ${blend.name.toLowerCase()}.`,
  };
  teaServiceItems[blend.id] = {
    ...serving(blend.name, Math.round(value * 1.8), heal, healPct, blend.note), drink: true, icon: '🍵',
  };
}

addTeaService(12, {
  id: 'lotus_cup', name: 'Lotus cup', icon: '🍵', inputs: [['clay', 2], ['paper_reed', 1]],
  note: 'Reed marks fan out into pink petals along a pale green rim.',
}, {
  id: 'pomelo_tea', name: 'Honey pomelo tea', inputs: [['surplus_pomelo', 1], ['wildflower_honey', 1], ['tea_leaves', 1]],
  note: 'Pink pomelo segments break into little beads in the warm honey tea.',
});
addTeaService(42, {
  id: 'straw_glaze_bowl', name: 'Straw-glazed bowl', icon: '🥣', inputs: [['river_clay', 2], ['rice_straw', 1], ['glaze_ash', 1]],
  note: 'Rice straw leaves gold streaks in the speckled ash glaze.',
}, {
  id: 'barley_tea', name: 'Pandan barley tea', inputs: [['roasted_barley', 2], ['garden_pandan', 1], ['reed_paper', 1]],
  note: 'A fresh knot of pandan scents the amber brew. Toasted barley gives it a nutty finish.',
});
addTeaService(88, {
  id: 'abalone_gaiwan', name: 'Abalone gaiwan', icon: '🍵', inputs: [['kaolin', 2], ['abalone_shell', 1], ['indigo_shard', 1]],
  note: 'A pearly shell knob tops an indigo-banded porcelain bowl.',
}, {
  id: 'straits_chai', name: 'Straits chai', inputs: [['tea_leaves', 2], ['straits_spice', 1], ['condensed_milk', 1], ['nipah_paper', 1]],
  note: 'A pinch of spice from the sailing route settles on the copper-coloured milk tea.',
});
addTeaService(185, {
  id: 'sapphire_teapot', name: 'Sapphire teapot', icon: '🫖', inputs: [['celadon_clay', 2], ['sea_sapphire', 1], ['kiln_sherd', 1]],
  note: 'Tiny pieces of old kiln ware form a pale mosaic against the sapphire glaze.',
}, {
  id: 'sapphire_oolong', name: 'Sapphire oolong', inputs: [['tea_leaves', 2], ['moon_jasmine', 2], ['silverreed_paper', 1]],
  note: 'A deep blue teapot pours clear golden oolong fragrant with moon jasmine.',
});

export const TRADE_RECIPES = { pottery, tea_blending: tea, papermaking: paper, kopi_brewing: kopi, kueh_making: kueh };
for (const [skill, recipes] of Object.entries(TRADE_RECIPES)) {
  // Market and Monsoon rows already use the final life skill level shared with the
  // relevant gathering, workshop and equipment entries.
  const all = spaceResources(recipes).concat(MONSOON_RECIPES[skill], LANTERN_RECIPES[skill] || [], CHRISTMAS_RECIPES[skill]);
  TRADE_RECIPES[skill] = alignResourceXp(all).sort((a, b) => a.level - b.level);
}

const crop = (name, icon, value, examine) => ({
  name, icon, value, stackable: true, tags: ['ingredient'], examine,
});
function serving(name, value, heal, healPct, examine) {
  return { name, value, heal, ...(healPct ? { healPct } : {}), stackable: true, examine };
}
export const KOPITIAM_ITEMS = {
  ...teaServiceItems,
  ...MONSOON_ITEMS,
  ...LANTERN_GOODS,
  ...CHRISTMAS_GOODS,
  sugarcane_snack_set: { ...serving('Sugarcane snack set', 35, 12, 0, 'Warm curry puff and kaya toast with a glass of freshly pressed cane juice.'),
    icon: '🍞', artFrom: ['kaya_toast', 'saturate(1.38) hue-rotate(12deg)'] },
  mint_chilli_burger_set: { ...serving('Mint chilli burger set', 67, 20, 0, 'A chicken burger and golden fries with a tangy chilli and wild mint dip.'),
    icon: '🍔', artFrom: ['meat_pie', 'saturate(1.45) hue-rotate(-12deg)'] },
  pandan_soya_set: { ...serving('Pandan soya breakfast set', 72, 24, 0, 'A red bean pancake with sweet soya milk steeped in garden pandan.'),
    icon: '🥞', artFrom: ['kueh_lapis', 'hue-rotate(56deg) saturate(.9)'] },
  coffee_cherries: crop('Coffee cherries', '🍒', 11, 'Two beans hide in each ripe cherry. The kopi counter roasts and grinds them for you.'),
  sugarcane: crop('Sugarcane', '🎋', 10, 'Press the stalks for a little sweetness in your kopi or kueh.'),
  coconut: crop('Coconut', '🥥', 11, 'Grate the flesh for kueh or squeeze out rich coconut milk.'),
  glutinous_rice: crop('Glutinous rice', '🌾', 10, 'Short grains that stick together when steamed.'),
  palm_sap: crop('Sugar palm sap', '🍯', 34, 'Boils down to deep brown gula melaka at the counter or steamer.'),
  garden_pandan: crop('Garden pandan', '🌿', 30, 'A fragrant variety grown for its deep green juice.'),
  cacao_pod: crop('Cacao pod', '🫘', 89, 'Roast the beans for a chocolate note in your kopi.'),
  tapioca: crop('Tapioca root', '🍠', 83, 'Grate and steam it with coconut to make kueh ubi kayu.'),
  nutmeg: crop('Nutmeg', '🟤', 240, 'Grate a little over a hot cup or a tray of pumpkin kueh.'),
  pumpkin: crop('Pumpkin', '🎃', 230, 'Bright orange flesh for savoury pumpkin kueh.'),
  vanilla_pod: crop('Vanilla pod', '🫘', 790, 'Split this orchid pod for tiny, fragrant seeds.'),
  violet_taro: crop('Violet taro', '🍠', 690, 'Its purple flecks show through each slice of orh kueh.'),
  cloud_cardamom: crop('Cloud cardamom', '🌱', 1810, 'Crush these highland pods into the grounds before brewing.'),
  jade_yam: crop('Jade yam', '🍠', 1490, 'Mash into a smooth filling for ang ku kueh.'),
  star_anise: crop('Star anise', '✴️', 4970, 'A star of warm spice for the first brew of the day.'),
  sunrise_rice: crop('Sunrise rice', '🌾', 4230, 'Sticky grains turn gold in the steam.'),
  kopi_o_kosong: serving('Kopi O kosong', 14, 10, 0, 'Black kopi, no sugar. Strained through a cloth sock.'),
  kopi_o: serving('Kopi O', 20, 13, 0, 'Black kopi sweetened with cane sugar.'),
  kopi: serving('Kopi', 27, 16, 0, 'A kopitiam classic with sweet condensed milk.'),
  kopi_gula_melaka: serving('Kopi gula melaka', 47, 20, 0, 'Dark palm sugar gives this cup a caramel finish.'),
  pandan_kopi: serving('Pandan kopi', 68, 25, .12, 'Pandan, coconut and a swirl of gula melaka.'),
  soya_kopi: { ...serving('Soya kopi', 54, 24, .12, 'Fresh soya milk and gula melaka stirred into a strong kopi.'), artFrom: ['kopi', 'brightness(1.18) saturate(.65)'] },
  kopi_cacao: serving('Cacao kopi', 108, 32, .16, 'Fresh cacao and coffee beans, roasted side by side.'),
  nutmeg_kopi: serving('Nutmeg kopi', 225, 60, .25, 'A dusting of nutmeg over a milky brew.'),
  vanilla_kopi: serving('Vanilla kopi', 620, 100, .31, 'Vanilla and coconut blossom honey soften the roast.'),
  kopi_halia: { ...serving('Kopi halia', 470, 94, .31, 'Hot ginger kopi with condensed milk and freshly grated nutmeg.'), artFrom: ['nutmeg_kopi', 'sepia(.36) saturate(1.5)'] },
  cloud_kopi: serving('Cloud kopi', 1700, 135, .4, 'Cardamom and cloud ginger in a fragrant highland cup.'),
  sunrise_kopi: serving('Sunrise kopi', 4600, 180, .52, 'A star of anise floats among dawn lily petals.'),
  pulut_kelapa: serving('Pulut kelapa', 25, 12, 0, 'Warm sticky rice tossed with fresh grated coconut.'),
  kueh_tutu: serving('Kueh tutu', 32, 14, 0, 'A little steamed rice flour cake with a sweet coconut centre.'),
  kueh_lapis: serving('Kueh lapis', 41, 16, 0, 'Pandan and coconut layers. Peel them apart one at a time.'),
  ondeh_ondeh: serving('Ondeh ondeh', 64, 20, 0, 'Bite through the coconut and pandan skin for a burst of molten gula melaka.'),
  sweet_potato_ang_ku: { ...serving('Sweet potato ang ku kueh', 42, 19, 0, 'A soft sweet potato shell around coconut cooked in palm sugar.'), artFrom: ['jade_ang_ku_kueh', 'hue-rotate(-78deg) saturate(1.28)'] },
  kueh_salat: serving('Kueh salat', 87, 25, .12, 'Smooth pandan custard over a firm layer of coconut sticky rice.'),
  kueh_ubi_kayu: serving('Kueh ubi kayu', 110, 32, .16, 'Soft steamed tapioca rolled in coconut.'),
  pumpkin_kueh: serving('Pumpkin kueh', 226, 60, .25, 'A savoury wedge with chunks of golden pumpkin.'),
  pulut_durian: { ...serving('Pulut durian', 185, 58, .25, 'Durian and coconut cream spooned over steamed glutinous rice.'), artFrom: ['pulut_kelapa', 'sepia(.65) saturate(1.42)'] },
  violet_orh_kueh: serving('Violet orh kueh', 620, 100, .31, 'A purple taro cake fragrant with glade ginger.'),
  tampoi_kueh: serving('Tampoi kueh', 890, 114, .35, 'Steamed orange and white rice layers folded in banana leaf and topped with little cubes of tampoi.'),
  jade_ang_ku_kueh: serving('Jade ang ku kueh', 1700, 135, .4, 'A tortoise shell stamped in pandan dough, filled with sweet jade yam.'),
  sunrise_salat: serving('Sunrise salat', 4600, 180, .52, 'Dawn lily custard glows above a golden layer of sunrise rice.'),
};
for (const { result } of kopi) Object.assign(KOPITIAM_ITEMS[result], { icon: '☕', drink: true });
for (const { result } of kueh) KOPITIAM_ITEMS[result].icon = '🍥';

export const TRADE_CROPS = spaceResources([
  ['lemon_balm', 'Lemon balm', 14, 92, 15, 11, [3, 6], 0, 14, '#8cb15a'],
  ['calamansi', 'Calamansi', 44, 155, 33, 25, [2, 5], 6, 52, '#deb134'],
], 2);

export const TRADE_DISHES = [
  // A surplus tray supplies both parts of a set. Add fresh produce at the range.
  { result: 'sugarcane_snack_set', inputs: [{ id: 'potato_curry_puff', qty: 1 }, { id: 'kaya_toast', qty: 1 }, { id: 'sugarcane', qty: 1 }], level: 5, xp: 40 },
  { result: 'mint_chilli_burger_set', inputs: [{ id: 'crispy_chicken_burger', qty: 1 }, { id: 'golden_fries', qty: 1 }, { id: 'wild_mint', qty: 1 }, { id: 'chilli', qty: 1 }], level: 18, xp: 120 },
  { result: 'pandan_soya_set', inputs: [{ id: 'red_bean_pancake', qty: 1 }, { id: 'fresh_soya_milk', qty: 1 }, { id: 'garden_pandan', qty: 1 }, { id: 'sugarcane', qty: 1 }], level: 30, xp: 165 },
  { result: 'mint_rice_bowl', inputs: [{ id: 'bowl', qty: 1 }, { id: 'rice', qty: 1 }, { id: 'wild_mint', qty: 2 }, { id: 'cooked_chicken', qty: 1 }], level: 10, xp: 96 },
  { result: 'myrtle_quail_rice', inputs: [{ id: 'bowl', qty: 1 }, { id: 'red_rice', qty: 1 }, { id: 'lemon_myrtle_leaf', qty: 1 }, { id: 'raw_quail', qty: 1 }], level: 28, xp: 160 },
  { result: 'calamansi_trout', inputs: [{ id: 'trout', qty: 1 }, { id: 'calamansi', qty: 1 }, { id: 'beach_pandan', qty: 1 }], level: 40, xp: 195 },
  { result: 'roselle_honey_cake', inputs: [{ id: 'pie_dish', qty: 1 }, { id: 'roselle_calyx', qty: 2 }, { id: 'wildflower_honey', qty: 1 }, { id: 'egg', qty: 1 }], level: 60, xp: 265 },
  { result: 'ubin_grunter_rice', inputs: [{ id: 'bowl', qty: 1 }, { id: 'grilled_crescent_grunter', qty: 1 }, { id: 'rice', qty: 1 }, { id: 'calamansi', qty: 1 }], level: 54, xp: 236 },
  { result: 'changi_purslane_squid', inputs: [{ id: 'changi_salt_jar', qty: 1 }, { id: 'grilled_longfin_squid', qty: 1 }, { id: 'sea_purslane', qty: 2 }], level: 71, xp: 268 },
];

export const TRADE_ITEMS = {
  bilimbi_fruit: ['Bilimbi fruit', '🍈', 48], kenaf_ribbon: ['Kenaf ribbon', '🌾', 43],
  senduduk_bloom: ['Senduduk bloom', '🌸', 167], nipah_strips: ['Nipah strips', '🌾', 152],
  tampoi_fruit: ['Tampoi fruit', '🍊', 1110], ramie_tow: ['Ramie tow', '🌾', 935],
  star_anise_pod: ['Wild star anise pod', '✴️', 3180], moonvine_silk: ['Moonvine silk', '🧵', 2720],
  jasper_nodule: ['Jasper nodule', '🪨', 46], azurite_cluster: ['Azurite cluster', '💎', 182],
  rhodonite_chunk: ['Rhodonite chunk', '🪨', 1125], fluorite_prism: ['Fluorite prism', '💎', 3120],
  jasper_cup: ['Jasper-glazed cup', '🍵', 88], azurite_flask: ['Azurite-glazed flask', '🏺', 220],
  rhodonite_pot: ['Rhodonite-glazed teapot', '🫖', 1370], fluorite_gaiwan: ['Fluorite-glazed gaiwan', '🍵', 3400],
  kenaf_paper: ['Kenaf paper', '📜', 54], nipah_paper: ['Nipah paper', '📜', 184],
  ramie_paper: ['Ramie paper', '📜', 1030], moonvine_paper: ['Moonvine paper', '📜', 2840],
  bilimbi_cooler: ['Bilimbi cooler', '🥤', 91, 24, .1], senduduk_tea: ['Senduduk tea', '🍵', 315, 50, .22],
  tampoi_punch: ['Tampoi punch', '🥤', 1690, 114, .35], star_anise_tea: ['Star anise tea', '🍵', 3910, 155, .46],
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
  rambutan_roselle_tea: ['Rambutan roselle tea', '🍵', 224, 43, .2, ['roselle_tea', 'hue-rotate(14deg) brightness(1.15)']],
  mangosteen_pea_tea: ['Mangosteen butterfly pea tea', '🍵', 360, 59, .25, ['golden_jasmine_tea', 'hue-rotate(222deg) saturate(.95)']],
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
  ...Object.keys(KOPITIAM_ITEMS).filter((id) => !KOPITIAM_ITEMS[id].artFrom),
  ...Object.keys(TRADE_ITEMS).filter((id) => !TRADE_ITEMS[id][5]), ...TRADE_CROPS.flatMap(([id]) => [id, `${id}_seed`]), 'foragers_tonic',
];
