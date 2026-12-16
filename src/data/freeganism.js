import { alignResourceXp, spaceResources } from './resourcelevels.js';
import { MONSOON_PATCHES } from './monsoonTrades.js';

const ingredient = (name, icon, value, examine) => ({ name, icon, value, examine, stackable: true, tags: ['ingredient'] });
export const RECLAIM_ITEMS = {
  surplus_pomelo: ingredient('Surplus pomelo', '🍈', 18, 'The rind is a little scuffed, but the pink segments inside are juicy.'),
  roasted_barley: ingredient('Roasted barley', '🌾', 16, 'A sealed sachet of toasted grains with a nutty aroma.'),
  rice_vermicelli: ingredient('Rice vermicelli', '🍜', 22, 'A dry bundle of fine bee hoon, ready to soak before cooking.'),
  dried_shrimp: ingredient('Dried shrimp', '🦐', 24, 'A small packet of hae bee. A few pieces flavour a whole wok of noodles.'),
  rattan_splint: ingredient('Rattan splint', '🎋', 35, 'A slender strip of cane that flexes without snapping.'),
  silk_offcut: ingredient('Silk offcut', '🧵', 38, 'A bright scrap of lightweight silk from the end of a weaving roll.'),
  glaze_ash: ingredient('Glaze ash', '🏺', 60, 'A potter has sifted this fine wood ash for mixing into glaze.'),
  rice_straw: ingredient('Rice straw', '🌾', 54, 'Clean, dry stalks saved from the packing around a shipment of bowls.'),
};

// One XP award for the pair, as with Foraging. Food comes from separate
// community sharing trays. Recycling and salvage sites only give materials.
// Tray anchors follow the closest counter in that district when available.
export const BASE_RECLAIM_SITES = spaceResources([
  { objId: 'surplus_tray', name: 'Surplus snack tray', label: 'Snacks', variant: 'tray',
    level: 1, xp: 55, gives: 'potato_curry_puff', fibre: 'kaya_toast', picks: 8, respawn: 10,
    sites: [[54, 62], [68, 49]],
    examine: 'Neighbours share freshly cooked curry puffs and wrapped kaya toast here.' },
  { objId: 'surplus_lunch', name: 'Shared lunch packs', label: 'Lunch', variant: 'tray',
    level: 15, xp: 110, gives: 'crispy_chicken_burger', fibre: 'golden_fries', picks: 8, respawn: 10,
    sites: [[90, 56], [61, 90]],
    examine: 'Sealed lunch boxes set aside for anyone who needs a meal.' },
  { objId: 'surplus_breakfast', name: 'Community breakfast tray', label: 'Breakfast', variant: 'tray',
    level: 30, xp: 220, gives: 'red_bean_pancake', fibre: 'fresh_soya_milk', picks: 8, respawn: 12,
    sites: [[438, 33], [184, 131]],
    examine: 'Wrapped red bean pancakes and chilled, sealed bottles of soya milk.' },
  { objId: 'void_deck_shelf', name: 'Void deck sharing shelf', label: 'Donations', variant: 'donation',
    level: 50, xp: 390, gives: 'wooden_stool', fibre: 'plank', picks: 8, respawn: 12,
    sites: [[83, 65], [89, 63]],
    examine: 'Second-hand stools and spare planks. Use them at home to build rattan chairs or a sleeping mat.' },
  { objId: 'estate_giveaway', name: 'Estate furniture giveaway', label: 'Furniture', variant: 'donation',
    level: 70, xp: 665, gives: 'mahogany_plank', fibre: 'mithril_nails', picks: 8, respawn: 14,
    sites: [[429, 39], [434, 44]],
    examine: 'Residents have taken apart their old cabinets and labelled the reusable boards and fittings.' },
  { objId: 'blue_recycling_bin', name: 'Blue recycling station', label: 'Recycling', variant: 'recycling',
    level: 100, xp: 1250, gives: 'scrap_parts', fibre: 'iron_cogs', picks: 8, respawn: 14,
    sites: [[455, 38], [459, 40]],
    examine: 'A repair volunteer has set aside clean metal fittings for the tinker’s bench.' },
  { objId: 'repair_corner', name: 'Appliance repair corner', label: 'Appliances', variant: 'recycling',
    level: 160, xp: 2700, gives: 'fine_parts', fibre: 'mithril_cogs', picks: 8, respawn: 16,
    sites: [[194, 145], [199, 147]],
    examine: 'A repair group offers spare parts recovered from old appliances.' },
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
    examine: 'A fruit seller shares pomelos alongside sealed packets of roasted barley from the drinks stall.' },
  { objId: 'noodle_pantry', name: 'Noodle pantry', label: 'Noodles', variant: 'tray',
    level: 12, xp: 100, gives: 'rice_vermicelli', fibre: 'dried_shrimp', picks: 8, respawn: 10,
    sites: [[77, 52], [62, 88]],
    examine: 'A hawker has paired each sealed bundle of bee hoon with a packet of dried shrimp.' },
  { objId: 'weavers_shelf', name: 'Weaver’s sharing shelf', label: 'Weaving', variant: 'donation',
    level: 23, xp: 165, gives: 'rattan_splint', fibre: 'silk_offcut', picks: 8, respawn: 12,
    sites: [[83, 49], [196, 44]],
    examine: 'A basket maker and a weaver leave their spare strips of rattan and silk for other makers.' },
  { objId: 'potters_reuse', name: 'Potter’s reuse bench', label: 'Pottery', variant: 'recycling',
    level: 36, xp: 270, gives: 'glaze_ash', fibre: 'rice_straw', picks: 8, respawn: 12,
    sites: [[198, 138], [441, 34]],
    examine: 'The studio saves sifted glaze ash in small jars and bundles the straw from its packing crates.' },
]);

export const RECLAIM_SITES = alignResourceXp([...BASE_RECLAIM_SITES, ...ADDITIONAL_RECLAIM_SITES,
  ...MONSOON_PATCHES.filter(p => p.skill === 'freeganism')]).sort((a, b) => a.level - b.level);
