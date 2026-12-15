import { SUPERMARKETS } from './supermarkets.js';

// Food outlets share one menu or grocery list across their branches.
export const FOOD_COUNTERS = {
  mcdonalds: ['McDonald’s', 'crispy_chicken_burger', 'golden_fries'],
  kfc: ['KFC', 'crunchy_drumstick', 'golden_fries'],
  yakun: ['Ya Kun Kaya Toast', 'kaya_toast', 'half_boiled_eggs', 'kopi_o'],
  oldchangkee: ['Old Chang Kee', 'potato_curry_puff', 'crunchy_drumstick'],
  toastbox: ['Toast Box', 'kaya_toast', 'kopi', 'teh_tarik'],
  mrbean: ['Mr Bean', 'fresh_soya_milk', 'red_bean_pancake'],
  ...SUPERMARKETS,
};

// Authored tile anchors beside shopping streets and MRT plazas. These are
// neighbourhood cues for the RPG, not a listing of real branch addresses.
export const BRANCHES = [
  ['Kampong Glam', 'mcdonalds', 68, 49],
  ['Kampong Glam', 'oldchangkee', 54, 62],
  ['Chinatown', 'yakun', 78, 61],
  ['Chinatown', 'mcdonalds', 90, 56],
  ['Marina Bay', 'toastbox', 184, 131],
  ['Marina Bay', 'kfc', 202, 140],
  ['Punggol Waterway', 'mrbean', 438, 33],
  ['Punggol Waterway', 'kfc', 449, 44],
  ['Transit Road, Nee Soon Camp', 'oldchangkee', 446, 151],
  ['Sentosa Beach', 'mcdonalds', 61, 90],
];
