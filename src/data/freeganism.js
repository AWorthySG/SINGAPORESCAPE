import { alignResourceXp, spaceResources } from './resourcelevels.js';
import { MONSOON_PATCHES } from './monsoonTrades.js';

const ingredient = (name, icon, value, examine) => ({ name, icon, value, examine, stackable: true, tags: ['ingredient'] });
const rescue = (name, icon, value, examine, heal) => ({
  name, icon, value, examine, stackable: true, tags: ['rescued'], ...(heal ? { heal } : {}),
});
export const RECLAIM_ITEMS = {
  surplus_pomelo: ingredient('Surplus pomelo', '🍈', 18, 'The rind is a little scuffed, but the pink segments inside are juicy.'),
  roasted_barley: ingredient('Roasted barley', '🌾', 16, 'A sealed sachet of toasted grains with a nutty aroma.'),
  rice_vermicelli: ingredient('Rice vermicelli', '🍜', 22, 'A dry bundle of fine bee hoon, ready to soak before cooking.'),
  dried_shrimp: ingredient('Dried shrimp', '🦐', 24, 'A small packet of hae bee. A few pieces flavour a whole wok of noodles.'),
  rattan_splint: ingredient('Rattan splint', '🎋', 35, 'A slender strip of cane that flexes without snapping.'),
  silk_offcut: ingredient('Silk offcut', '🧵', 38, 'A bright scrap of lightweight silk from the end of a weaving roll.'),
  glaze_ash: ingredient('Glaze ash', '🏺', 60, 'A potter has sifted this fine wood ash for mixing into glaze.'),
  rice_straw: ingredient('Rice straw', '🌾', 54, 'Clean, dry stalks saved from the packing around a shipment of bowls.'),
  rescue_bread: rescue('Sourdough loaf', '🍞', 22, 'The bakery baked a few too many this morning. This crusty loaf came straight from the cooling rack in a fresh paper bag.', 7),
  rescue_bun: rescue('Bakery bun', '🥯', 12, 'A soft bun from today’s last batch, individually wrapped for the sharing point.', 4),
  rescue_peppers: rescue('Misshapen capsicums', '🫑', 17, 'Too crooked for the display tray. The market volunteers washed these crisp, unbroken peppers for sharing.', 5),
  rescue_corn: rescue('Short sweetcorn', '🌽', 16, 'A fresh cob with plump yellow kernels. The wholesaler’s trays take longer cobs. Ready for the soup pot.'),
  rescue_grapes: rescue('Loose grapes', '🍇', 18, 'These firm grapes came off the bunch during packing. A stallholder washed them and sealed them in a fresh punnet.', 5),
  rescue_durian: rescue('Mao Shan Wang durian', '🍈', 100, 'A fruit seller offered a whole, freshly fallen durian. Under its intact husk lies rich, bittersweet flesh.', 20),
  rescue_noodles: rescue('Instant noodles', '🍜', 15, 'A neighbour shared a spare packet from a multipack. The seal is intact and the noodles are well within date.'),
  rescue_beans: rescue('Canned baked beans', '🥫', 19, 'A sealed, undented tin with a clear date and months to spare, set aside for the community pantry.'),
  rescue_shirt: rescue('Cotton shirt', '👕', 22, 'Outgrown, freshly laundered and folded. Someone has even sewn the loose button back on.'),
  rescue_bag: rescue('Shoulder bag', '👜', 36, 'A school leaver offered this clean, tan satchel at the void deck. The shoulder strap is sturdy and both front buckles still fasten.'),
  rescue_shoes: rescue('Walking shoes', '👟', 30, 'A clean pair in the wrong size for the donor, with matching laces and plenty of tread.'),
  rescue_rice_cooker: rescue('Rice cooker', '🍚', 90, 'A family upgraded to a larger cooker. A repair volunteer checked the cord, inner pot and keep-warm switch.'),
  rescue_power_bank: rescue('Power bank', '🔋', 80, 'A spare charger from a neighbour. A technician checked the battery, casing and charging ports before the handover.'),
  rescue_console: rescue('Game console', '🎮', 170, 'The owner reset this working console for a new household. It comes with a controller and video cable.'),
  rescue_laptop: rescue('Laptop', '💻', 240, 'A donated laptop with a fresh install, a tested battery and its matching charger.'),
  rescue_tv: rescue('Television', '📺', 190, 'The family moving out taped the remote to the box. Volunteers checked the screen and speakers.'),
};

// One draw per search, including whole lots. Any unassigned probability
// means the volunteer has only the regular pair on offer.
const offers = stock => Object.entries(stock).map(([id, chance]) => ({ id, chance, rare: true, offer: true }));

// Each neighbourhood accepts one of each item per handover.
export const SHARING_REQUESTS = [
  { name: 'Void deck breakfast', region: 'Kampong Glam', items: ['rescue_bread', 'rescue_bun'], rep: 2 },
  { name: 'Community soup pot', region: 'Kranji Farmlands', items: ['rescue_peppers', 'rescue_corn'], rep: 2 },
  { name: 'Pantry top-up', region: 'Chinatown', items: ['rescue_noodles', 'rescue_beans'], rep: 2 },
  { name: 'Fruit tasting', region: 'Gardens by the Bay', items: ['rescue_grapes', 'rescue_durian'], rep: 6 },
  { name: 'Walking club', region: 'MacRitchie Reservoir', items: ['rescue_shirt', 'rescue_shoes'], rep: 3 },
  { name: 'First flat kitchen', region: 'Punggol Waterway', items: ['rescue_rice_cooker', 'rescue_corn'], rep: 5 },
  { name: 'Volunteer field kit', region: 'Pulau Ubin', items: ['rescue_bag', 'rescue_power_bank'], rep: 6 },
  { name: 'Student starter kit', region: 'Bukit Timah', items: ['rescue_bag', 'rescue_laptop'], rep: 10 },
  { name: 'Residents’ games room', region: 'Changi Coast', items: ['rescue_console', 'rescue_tv'], rep: 15 },
];

// One XP award for the pair, as with Foraging. Food comes from separate
// community sharing trays. Recycling and salvage sites only give materials.
// Tray anchors follow the closest counter in that district when available.
export const BASE_RECLAIM_SITES = spaceResources([
  { objId: 'surplus_tray', name: 'Surplus snack tray', label: 'Snacks', variant: 'tray',
    level: 1, xp: 55, gives: 'potato_curry_puff', fibre: 'kaya_toast', picks: 8, respawn: 10,
    sites: [[54, 62], [68, 49]],
    offers: offers({ rescue_bread: 0.08, rescue_bun: 0.12 }),
    examine: 'Neighbours share freshly cooked curry puffs and wrapped kaya toast here. A nearby bakery sometimes brings over its surplus.' },
  { objId: 'surplus_lunch', name: 'Shared lunch packs', label: 'Lunch', variant: 'tray',
    level: 15, xp: 110, gives: 'crispy_chicken_burger', fibre: 'golden_fries', picks: 8, respawn: 10,
    sites: [[90, 56], [61, 90]],
    offers: offers({ rescue_bun: 0.08, rescue_grapes: 0.06 }),
    examine: 'Volunteers hand out fresh, sealed lunch boxes, sometimes with a wrapped bun or a punnet of grapes.' },
  { objId: 'surplus_breakfast', name: 'Community breakfast tray', label: 'Breakfast', variant: 'tray',
    level: 30, xp: 220, gives: 'red_bean_pancake', fibre: 'fresh_soya_milk', picks: 8, respawn: 12,
    sites: [[438, 33], [184, 131]],
    offers: offers({ rescue_bread: 0.12, rescue_bun: 0.08 }),
    examine: 'Wrapped red bean pancakes and chilled, sealed bottles of soya milk. Ask about the bakery’s morning extras.' },
  { objId: 'void_deck_shelf', name: 'Void deck sharing shelf', label: 'Donations', variant: 'donation',
    level: 50, xp: 390, gives: 'wooden_stool', fibre: 'plank', picks: 8, respawn: 12,
    sites: [[83, 65], [89, 63]],
    offers: offers({ rescue_shirt: 0.08, rescue_bag: 0.05, rescue_shoes: 0.04 }),
    examine: 'Residents label stools, planks, clothes and bags for sharing. Take only what they have offered.' },
  { objId: 'estate_giveaway', name: 'Estate furniture giveaway', label: 'Furniture', variant: 'donation',
    level: 70, xp: 665, gives: 'mahogany_plank', fibre: 'mithril_nails', picks: 8, respawn: 14,
    sites: [[429, 39], [434, 44]],
    offers: offers({ rescue_shoes: 0.05, rescue_bag: 0.04, rescue_rice_cooker: 0.015, rescue_tv: 0.003 }),
    examine: 'Families moving out offer reusable cabinet boards and fittings. Volunteers sometimes have a tested appliance to rehome.' },
  { objId: 'blue_recycling_bin', name: 'Blue recycling station', label: 'Recycling', variant: 'recycling',
    level: 100, xp: 1250, gives: 'scrap_parts', fibre: 'iron_cogs', picks: 8, respawn: 14,
    sites: [[455, 38], [459, 40]],
    examine: 'A repair volunteer has set aside clean metal fittings for the tinker’s bench.' },
  { objId: 'repair_corner', name: 'Appliance repair corner', label: 'Appliances', variant: 'recycling',
    level: 160, xp: 2700, gives: 'fine_parts', fibre: 'mithril_cogs', picks: 8, respawn: 16,
    sites: [[194, 145], [199, 147]],
    offers: offers({ rescue_rice_cooker: 0.02, rescue_power_bank: 0.01, rescue_console: 0.004, rescue_laptop: 0.002, rescue_tv: 0.003 }),
    examine: 'Volunteers offer spare parts here. They set aside working donations for sharing after testing them.' },
  { objId: 'tuas_pallets', name: 'Tuas pallet stack', label: 'Pallets', variant: 'salvage',
    level: 200, xp: 3600, gives: 'chengal_plank', fibre: 'jade_nails', picks: 8, respawn: 16,
    sites: [[95, 313], [89, 314]],
    examine: 'The dock crew has sorted usable timber from retired cargo pallets.' },
  { objId: 'tuas_waste_depot', name: 'Tuas waste depot', label: 'Waste depot', variant: 'recycling',
    level: 250, xp: 5050, gives: 'orichalcum_cogs', fibre: 'fine_parts', picks: 8, respawn: 18,
    sites: [[106, 319], [111, 316]],
    examine: 'Recover gears and fine fittings from discarded machines in the depot’s sorted waste bay.' },
  { objId: 'tuas_shipyard', name: 'Shipyard salvage rack', label: 'Shipyard', variant: 'salvage',
    level: 300, xp: 6600, gives: 'celestial_cogs', fibre: 'moonwood_plank', picks: 8, respawn: 18,
    sites: [[114, 312], [120, 315]],
    examine: 'A shipwright shares spare winch gears and sound decking from retired vessels.' },
  { objId: 'semakau_reuse', name: 'Semakau reuse station', label: 'Reuse', variant: 'recycling',
    level: 400, xp: 9700, gives: 'heartwood_plank', fibre: 'eternal_nails', picks: 8, respawn: 20,
    sites: [[53, 258], [50, 261]],
    examine: 'Recover boards and nails from discarded furniture set aside for recycling at the landfill dock.' },
  { objId: 'semakau_salvage', name: 'Semakau salvage wharf', label: 'Salvage', variant: 'salvage',
    level: 1000, xp: 14550, gives: 'empyrean_plank', fibre: 'empyrean_nails', picks: 8, respawn: 20,
    sites: [[62, 258], [66, 261]],
    examine: 'Expert sorters recognise rare empyrean timber and fastenings in the dockside salvage.' },
]);

// These sites go in after the original neighbourhoods have settled. Keep
// their anchors separate so a new sharing shelf never moves an older rack.
export const ADDITIONAL_RECLAIM_SITES = spaceResources([
  { objId: 'surplus_fruit_crate', name: 'Surplus fruit crate', label: 'Fruit', variant: 'tray',
    level: 7, xp: 80, gives: 'surplus_pomelo', fibre: 'roasted_barley', picks: 8, respawn: 10,
    sites: [[65, 62], [452, 122]],
    offers: offers({ rescue_peppers: 0.08, rescue_corn: 0.07, rescue_grapes: 0.05, rescue_durian: 0.005 }),
    examine: 'Market volunteers sort fresh, oddly shaped produce alongside the usual pomelos and sealed barley. Very occasionally a durian seller contributes.' },
  { objId: 'noodle_pantry', name: 'Noodle pantry', label: 'Noodles', variant: 'tray',
    level: 12, xp: 100, gives: 'rice_vermicelli', fibre: 'dried_shrimp', picks: 8, respawn: 10,
    sites: [[77, 52], [62, 88]],
    offers: offers({ rescue_noodles: 0.10, rescue_beans: 0.07 }),
    examine: 'A hawker shares bee hoon and dried shrimp. Neighbours add spare noodles and tins after checking the packaging and dates.' },
  { objId: 'weavers_shelf', name: 'Weaver’s sharing shelf', label: 'Weaving', variant: 'donation',
    level: 23, xp: 165, gives: 'rattan_splint', fibre: 'silk_offcut', picks: 8, respawn: 12,
    sites: [[83, 49], [196, 44]],
    offers: offers({ rescue_shirt: 0.10, rescue_bag: 0.04 }),
    examine: 'The weaver shares rattan and silk. The mending group sometimes adds a washed shirt or a bag with a new zip.' },
  { objId: 'potters_reuse', name: 'Potter’s reuse bench', label: 'Pottery', variant: 'recycling',
    level: 36, xp: 270, gives: 'glaze_ash', fibre: 'rice_straw', picks: 8, respawn: 12,
    sites: [[198, 138], [441, 34]],
    examine: 'The studio saves sifted glaze ash in small jars and bundles the straw from its packing crates.' },
]);

export const RECLAIM_SITES = alignResourceXp([...BASE_RECLAIM_SITES, ...ADDITIONAL_RECLAIM_SITES,
  ...MONSOON_PATCHES.filter(p => p.skill === 'freeganism')]).sort((a, b) => a.level - b.level);
