// Normal raid quantities. Each pair is [item id, quantity]. The raid handles
// difficulty and the bonus roll so previews and actual drops use the same stock.
const stock = (first, second, bonus) => ({ goods: [first, second], bonus });

// Keys match the street, hall and feature in PORT_SIGHTS and RAID_VILLAGES.
export const BUILDING_LOOT = {
  johor_bahru: {
    street: stock(['flour', 8], ['coffee_cherries', 4], ['kueh_lapis', 2]),
    hall: stock(['limestone', 6], ['reed_paper', 4], ['argus_plume', 5]),
    feature: stock(['resak_logs', 3], ['straits_spice', 2], ['brick', 8]),
  },
  melaka: {
    street: stock(['melaka_sherd', 2], ['palm_sap', 1], ['kopi_gula_melaka', 2]),
    hall: stock(['laterite', 4], ['sandstone', 3], ['iron_bar', 2]),
    feature: stock(['telang_petals', 4], ['scrap_parts', 3], ['torch_lily_petal', 1]),
  },
  george_town: {
    street: stock(['reed_paper', 3], ['telang_petals', 4], ['indigo_paper', 1]),
    hall: stock(['limestone', 5], ['perak_kaolin', 2], ['granite', 2]),
    feature: stock(['plank', 6], ['raw_sardine', 6], ['weathered_net_cord', 1]),
  },
  batam: {
    street: stock(['batam_copper_wire', 3], ['coffee_cherries', 4], ['kopi_cacao', 1]),
    hall: stock(['barelang_malachite', 6], ['quartz', 4], ['molten_glass', 5]),
    feature: stock(['iron_ore', 4], ['batam_copper_wire', 3], ['steel_bar', 1]),
  },
  tanjung_pinang: {
    street: stock(['pandan_strips', 4], ['sea_salt_flakes', 3], ['sailcloth_offcut', 4]),
    hall: stock(['bintan_clay', 4], ['penyengat_sea_glass', 6], ['jasper_nodule', 2]),
    feature: stock(['kempas_logs', 4], ['bamboo', 4], ['raw_tenggiri', 1]),
  },
  pekanbaru: {
    street: stock(['kempas_logs', 3], ['manau_cane', 2], ['iron_nails', 12]),
    hall: stock(['granite', 2], ['molten_glass', 2], ['seed_pearl', 1]),
    feature: stock(['teak_logs', 2], ['siak_plume', 3], ['stork_plume', 3]),
  },
  village_johor_bahru: {
    street: stock(['josapine_fibre', 4], ['sugarcane', 3], ['wildflower_honey', 2]),
    hall: stock(['resak_logs', 3], ['reed_paper', 3], ['damar_resin', 1]),
    feature: stock(['merbau_logs', 2], ['plank', 6], ['teak_plank', 3]),
  },
  village_melaka: {
    street: stock(['melaka_sherd', 3], ['perak_kaolin', 1], ['porcelain_tea_cup', 1]),
    hall: stock(['jonker_cassiterite', 4], ['mulberry_paper', 2], ['jasper_cup', 1]),
    feature: stock(['brick', 6], ['ochre_clay', 4], ['kaolin', 1]),
  },
  village_george_town: {
    street: stock(['penang_nutmeg', 2], ['sugarcane', 2], ['nutmeg', 1]),
    hall: stock(['straits_spice', 2], ['penang_nutmeg', 2], ['ridge_ginger', 2]),
    feature: stock(['monsoon_cinnamon_curls', 2], ['tea_leaves', 5], ['palm_sap', 3]),
  },
  village_batam: {
    street: stock(['plank', 6], ['rattan_fibre', 2], ['kempas_logs', 5]),
    hall: stock(['sailcloth_offcut', 4], ['manau_cane', 2], ['saltgrass_fibre', 1]),
    feature: stock(['batam_copper_wire', 3], ['bronze_bar', 2], ['steel_cogs', 1]),
  },
  village_tanjung_pinang: {
    street: stock(['raw_red_snapper', 1], ['raw_mackerel', 2], ['raw_grouper', 1]),
    hall: stock(['pandan_strips', 4], ['reed_paper', 4], ['reef_squid_ink', 1]),
    feature: stock(['sea_salt_flakes', 4], ['raw_anchovy', 8], ['dried_shrimp', 4]),
  },
  village_pekanbaru: {
    street: stock(['liberica_berries', 3], ['condensed_milk', 4], ['kopi', 3]),
    hall: stock(['manau_cane', 3], ['siak_plume', 3], ['gilt_paper', 1]),
    feature: stock(['monsoon_sago_pearls', 1], ['flour', 5], ['coconut', 6]),
  },
};
