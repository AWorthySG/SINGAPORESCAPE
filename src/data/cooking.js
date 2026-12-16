import { BEE_DISHES } from './beekeeping.js';
import { NEW_FISH } from './freshCatches.js';
import { KEEP_DISHES } from './kampongkeeping.js';
import { TRADE_DISHES } from './islandTrades.js';
import { EMPYREAN_LEVEL } from './tooltiers.js';
import { alignResourceXp, spaceResources } from './resourcelevels.js';

// Cooking definitions: raw item -> result, tier, xp, and legacy burn-stop tier.
export const COOKING = {
  raw_anchovy: { result: 'anchovy', level: 1, xp: 30, burnStop: 34 },
  raw_sardine: { result: 'sardine', level: 1, xp: 40, burnStop: 38 },
  raw_trout: { result: 'trout', level: 15, xp: 70, burnStop: 50 },
  raw_chicken: { result: 'cooked_chicken', level: 1, xp: 30, burnStop: 33 },
  raw_salmon: { result: 'salmon', level: 25, xp: 90, burnStop: 58 },
  raw_tuna: { result: 'tuna', level: 30, xp: 100, burnStop: 63 },
  raw_lobster: { result: 'lobster', level: 40, xp: 120, burnStop: 74 },
  raw_swordfish: { result: 'swordfish', level: 45, xp: 140, burnStop: 86 },
  raw_shark: { result: 'shark', level: 80, xp: 210, burnStop: 94 },
  raw_mackerel: { result: 'mackerel', level: 10, xp: 60, burnStop: 45 },
  raw_pike: { result: 'pike', level: 20, xp: 80, burnStop: 53 },
  raw_eel: { result: 'eel', level: 38, xp: 95, burnStop: 62 },
  raw_grouper: { result: 'grouper', level: 50, xp: 130, burnStop: 80 },
  raw_stingray: { result: 'stingray', level: 60, xp: 160, burnStop: 88 },
  raw_manta_ray: { result: 'manta_ray', level: 80, xp: 224, burnStop: 95 },
  // Singapore freshwater
  raw_tilapia: { result: 'tilapia', level: 8, xp: 55, burnStop: 44 },
  raw_marble_goby: { result: 'marble_goby', level: 22, xp: 78, burnStop: 56 },
  raw_peacock_bass: { result: 'peacock_bass', level: 30, xp: 90, burnStop: 60 },
  raw_speckled_temensis: { result: 'speckled_temensis', level: 42, xp: 115, burnStop: 70 },
  raw_giant_snakehead: { result: 'giant_snakehead', level: 52, xp: 140, burnStop: 80 },
  // Singapore saltwater
  raw_red_snapper: { result: 'red_snapper', level: 25, xp: 82, burnStop: 56 },
  raw_golden_snapper: { result: 'golden_snapper', level: 38, xp: 108, burnStop: 66 },
  raw_mangrove_jack: { result: 'mangrove_jack', level: 32, xp: 94, burnStop: 60 },
  raw_barramundi: { result: 'barramundi', level: 28, xp: 88, burnStop: 58 },
  raw_red_drum: { result: 'red_drum', level: 36, xp: 100, burnStop: 64 },
  raw_tenggiri: { result: 'tenggiri', level: 46, xp: 122, burnStop: 72 },
  raw_longfin_trevally: { result: 'longfin_trevally', level: 48, xp: 126, burnStop: 74 },
  raw_giant_trevally: { result: 'giant_trevally', level: 64, xp: 168, burnStop: 86 },
  raw_diamond_trevally: { result: 'diamond_trevally', level: 56, xp: 150, burnStop: 80 },
  raw_hybrid_grouper: { result: 'hybrid_grouper', level: 60, xp: 160, burnStop: 84 },
  // More freshwater
  raw_climbing_perch: { result: 'climbing_perch', level: 12, xp: 50, burnStop: 46 },
  raw_ikan_keli: { result: 'ikan_keli', level: 16, xp: 56, burnStop: 50 },
  raw_belida: { result: 'belida', level: 30, xp: 92, burnStop: 60 },
  raw_arapaima: { result: 'arapaima', level: 62, xp: 178, burnStop: 88 },
  raw_arowana: { result: 'arowana', level: 70, xp: 230, burnStop: 92 },
  // More saltwater
  raw_milkfish: { result: 'milkfish', level: 26, xp: 86, burnStop: 58 },
  raw_queenfish: { result: 'queenfish', level: 32, xp: 96, burnStop: 62 },
  raw_threadfin: { result: 'threadfin', level: 38, xp: 112, burnStop: 68 },
  raw_white_pomfret: { result: 'white_pomfret', level: 42, xp: 120, burnStop: 72 },
  raw_coral_trout: { result: 'coral_trout', level: 46, xp: 135, burnStop: 76 },
  raw_cobia: { result: 'cobia', level: 54, xp: 155, burnStop: 82 },
  raw_tiger_barb: { result: 'grilled_tiger_barb', level: 19, xp: 76, burnStop: 53 },
  raw_sand_whiting: { result: 'steamed_sand_whiting', level: 40, xp: 125, burnStop: 67 },
  raw_gourami: { result: 'steamed_gourami', level: 6, xp: 45, burnStop: 40 },
  raw_striped_mullet: { result: 'grilled_striped_mullet', level: 23, xp: 83, burnStop: 55 },
  raw_rabbitfish: { result: 'sambal_rabbitfish', level: 52, xp: 148, burnStop: 79 },
  raw_glass_perchlet: { result: 'crispy_perchlets', level: 5, xp: 39, burnStop: 32 },
  raw_flower_crab: { result: 'chilli_flower_crab', level: 59, xp: 185, burnStop: 87 },
  raw_crescent_grunter: { result: 'grilled_crescent_grunter', level: 48, xp: 139, burnStop: 77 },
  raw_longfin_squid: { result: 'grilled_longfin_squid', level: 64, xp: 177, burnStop: 87 },
  raw_bigfin_reef_squid: { result: 'grilled_bigfin_reef_squid', level: 35, xp: 99, burnStop: 63 },
  // Hunter game
  raw_venison: { result: 'venison', level: 35, xp: 105, burnStop: 66 },
  raw_boar_meat: { result: 'boar_steak', level: 50, xp: 145, burnStop: 78 },
  // Endgame fish (tiers 100-400). An occasional perfect dish pays half again
  // (about 4% more on average), and each tier's xp is set for ~35% more a cook
  // than the tier before (set when it was one cook a tick), starting from the seafood
  // platter (270), the best below tier 100 (tests/fish-cook.test.mjs).
  raw_dorado: { result: 'grilled_dorado', level: 100, xp: 352, burnStop: 100 },
  raw_bluefin_tuna: { result: 'tuna_sashimi', level: 130, xp: 476, burnStop: 130 },
  raw_sailfish: { result: 'sambal_sailfish', level: 160, xp: 643, burnStop: 160 },
  raw_moonfish: { result: 'moonfish_curry', level: 200, xp: 869, burnStop: 200 },
  raw_rift_eel: { result: 'rift_eel_claypot', level: 250, xp: 1174, burnStop: 250 },
  raw_dragon_arowana: { result: 'arowana_feast', level: 300, xp: 1585, burnStop: 300 },
  raw_empyrean_voidfin: { result: 'empyrean_voidfin_fillets', level: EMPYREAN_LEVEL, xp: 2140, burnStop: EMPYREAN_LEVEL },
};
for (const { id, result, cooking } of NEW_FISH) COOKING[id] = { result, ...cooking };
spaceResources(Object.values(COOKING));
spaceResources(Object.values(COOKING), 'burnStop');

// Combination dishes use cooked ingredients and crafted pottery.
export const DISHES = spaceResources([
  // Local hawker dishes, unlocked by gathering aromatic herbs.
  { result: 'chicken_rice', inputs: [{ id: 'bowl', qty: 1 }, { id: 'cooked_chicken', qty: 1 }, { id: 'galangal', qty: 1 }, { id: 'pandan_leaves', qty: 1 }], level: 18, xp: 120 },
  { result: 'satay', inputs: [{ id: 'cooked_chicken', qty: 1 }, { id: 'lemongrass', qty: 1 }, { id: 'turmeric', qty: 1 }], level: 22, xp: 130 },
  { result: 'nasi_lemak', inputs: [{ id: 'bowl', qty: 1 }, { id: 'pandan_leaves', qty: 1 }, { id: 'anchovy', qty: 1 }, { id: 'chilli', qty: 1 }], level: 30, xp: 165 },
  { result: 'meat_pie', inputs: [{ id: 'pie_dish', qty: 1 }, { id: 'cooked_chicken', qty: 1 }], level: 20, xp: 110 },
  { result: 'laksa', inputs: [{ id: 'bowl', qty: 1 }, { id: 'mackerel', qty: 1 }], level: 25, xp: 130 },
  { result: 'fish_pie', inputs: [{ id: 'pie_dish', qty: 1 }, { id: 'salmon', qty: 1 }], level: 30, xp: 145 },
  { result: 'seafood_stew', inputs: [{ id: 'bowl', qty: 1 }, { id: 'lobster', qty: 1 }, { id: 'tuna', qty: 1 }], level: 40, xp: 185 },
  { result: 'seafood_platter', inputs: [{ id: 'bowl', qty: 1 }, { id: 'shark', qty: 1 }, { id: 'lobster', qty: 1 }], level: 60, xp: 270 },
  // Skill chains: boss-fight meals (a `meal` boost, see Game._eatMeal) from Hunter meat, farmed herbs and fish.
  { result: 'boar_rendang', inputs: [{ id: 'bowl', qty: 1 }, { id: 'boar_steak', qty: 1 }, { id: 'chilli', qty: 1 }, { id: 'lemongrass', qty: 1 }], level: 25, xp: 140 },
  { result: 'fish_head_curry', inputs: [{ id: 'bowl', qty: 1 }, { id: 'tuna', qty: 1 }, { id: 'tongkat_ali', qty: 1 }, { id: 'chilli', qty: 2 }], level: 75, xp: 250 },
  { result: 'raincap_soup', inputs: [{ id: 'bowl', qty: 1 }, { id: 'raincap_mushroom', qty: 2 }], level: 5, xp: 32 },
  { result: 'sea_lettuce_broth', inputs: [{ id: 'bowl', qty: 1 }, { id: 'sea_lettuce', qty: 2 }, { id: 'crispy_perchlets', qty: 1 }], level: 24, xp: 110 },
  // Beekeeping's honey dishes (beekeeping.js).
  ...BEE_DISHES,
  // Kampong Keeping's egg and milk dishes (kampongkeeping.js).
  ...KEEP_DISHES,
  ...TRADE_DISHES,
]);

// Single ingredients and combination dishes both train Cooking.
alignResourceXp([...Object.values(COOKING), ...DISHES]);
