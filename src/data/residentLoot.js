// What each resident carries on a normal run. The raid handles tier scaling
// and the bonus roll. Their personal supplies are separate from shop stock.
const supplies = (first, second, bonus) => ({ goods: [first, second], bonus: [bonus, 1] });

export const RESIDENT_LOOT = {
  johor_bahru_guide: supplies(['flour', 2], ['bread', 2], 'kaya_toast'),
  johor_bahru_shop: supplies(['pandan_leaves', 2], ['rice', 2], 'nasi_lemak'),
  johor_bahru_hawker: supplies(['sweet_potato', 1], ['egg', 1], 'calamansi'),
  johor_bahru_smith: supplies(['iron_ore', 1], ['scrap_parts', 1], 'iron_bar'),
  johor_bahru_carpenter: supplies(['resak_logs', 1], ['bronze_nails', 3], 'plank'),
  johor_bahru_porter: supplies(['josapine_fibre', 1], ['reed_paper', 1], 'sugarcane'),

  melaka_guide: supplies(['jonker_cassiterite', 1], ['scrap_parts', 1], 'bronze_bar'),
  melaka_shop: supplies(['melaka_sherd', 1], ['reed_paper', 1], 'jasper_cup'),
  melaka_hawker: supplies(['tea_leaves', 2], ['condensed_milk', 1], 'teh_tarik'),
  melaka_smith: supplies(['tin_ore', 2], ['jonker_cassiterite', 1], 'bronze_bar'),
  melaka_carpenter: supplies(['teak_logs', 1], ['iron_nails', 2], 'teak_plank'),
  melaka_porter: supplies(['jug', 1], ['reed_paper', 1], 'melaka_sherd'),

  george_town_guide: supplies(['telang_petals', 2], ['clay', 1], 'indigo_paper'),
  george_town_shop: supplies(['penang_nutmeg', 1], ['lemongrass', 1], 'straits_spice'),
  george_town_hawker: supplies(['kway_teow', 1], ['anchovy', 1], 'char_kway_teow'),
  george_town_smith: supplies(['iron_ore', 1], ['bronze_nails', 2], 'barbed_hooks'),
  george_town_carpenter: supplies(['plank', 1], ['iron_nails', 3], 'mangrove_logs'),
  george_town_porter: supplies(['penang_nutmeg', 1], ['rattan_fibre', 1], 'nutmeg'),

  batam_guide: supplies(['batam_copper_wire', 1], ['scrap_parts', 1], 'molten_glass'),
  batam_shop: supplies(['scrap_parts', 1], ['bronze_nails', 2], 'steel_cogs'),
  batam_hawker: supplies(['raw_mackerel', 1], ['pandan_leaves', 1], 'chilli'),
  batam_smith: supplies(['barelang_malachite', 1], ['iron_nails', 3], 'iron_bar'),
  batam_carpenter: supplies(['plank', 1], ['bronze_nails', 2], 'kempas_logs'),
  batam_porter: supplies(['batam_copper_wire', 1], ['plank', 1], 'barelang_malachite'),

  tanjung_pinang_guide: supplies(['pandan_strips', 1], ['raw_anchovy', 2], 'feather_lure'),
  tanjung_pinang_shop: supplies(['seashell', 1], ['penyengat_sea_glass', 1], 'seed_pearl'),
  tanjung_pinang_hawker: supplies(['seashell', 1], ['chilli', 1], 'sea_salt_flakes'),
  tanjung_pinang_smith: supplies(['iron_ore', 1], ['barbed_hooks', 2], 'bronze_bar'),
  tanjung_pinang_carpenter: supplies(['kempas_logs', 1], ['iron_nails', 2], 'teak_plank'),
  tanjung_pinang_porter: supplies(['penyengat_sea_glass', 2], ['pandan_strips', 1], 'sea_glass'),

  pekanbaru_guide: supplies(['siak_plume', 1], ['bamboo', 1], 'stork_plume'),
  pekanbaru_shop: supplies(['rattan_fibre', 1], ['sailcloth_offcut', 1], 'indigo_paper'),
  pekanbaru_hawker: supplies(['raw_tilapia', 1], ['galangal', 1], 'chilli'),
  pekanbaru_smith: supplies(['iron_ore', 1], ['iron_nails', 2], 'steel_cogs'),
  pekanbaru_carpenter: supplies(['kempas_logs', 1], ['manau_cane', 1], 'plank'),
  pekanbaru_porter: supplies(['liberica_berries', 1], ['reed_paper', 1], 'coffee_cherries'),

  village_johor_bahru_grower: supplies(['josapine_fibre', 1], ['bamboo', 1], 'wildflower_honey'),
  village_johor_bahru_tapper: supplies(['jug', 1], ['resak_logs', 1], 'damar_resin'),
  village_johor_bahru_sawyer: supplies(['merbau_logs', 1], ['arrow_shaft', 5], 'plank'),

  village_melaka_potter: supplies(['melaka_sherd', 1], ['river_clay', 1], 'porcelain_tea_cup'),
  village_melaka_clerk: supplies(['reed_paper', 1], ['feather', 2], 'reef_squid_ink'),
  village_melaka_kilner: supplies(['brick', 2], ['clay', 1], 'ochre_clay'),

  village_george_town_spicer: supplies(['penang_nutmeg', 1], ['terracotta_teacup', 1], 'monsoon_cinnamon_curls'),
  village_george_town_tea_picker: supplies(['tea_leaves', 2], ['wild_mint', 1], 'telang_petals'),
  village_george_town_miller: supplies(['flour', 3], ['rice', 2], 'roti_prata'),

  village_batam_shipwright: supplies(['plank', 1], ['scrap_parts', 1], 'sailcloth_offcut'),
  village_batam_weaver: supplies(['sailcloth_offcut', 1], ['manau_cane', 1], 'rattan_fibre'),
  village_batam_mechanic: supplies(['batam_copper_wire', 1], ['iron_nails', 2], 'steel_cogs'),

  village_tanjung_pinang_angler: supplies(['barbed_hooks', 2], ['raw_sardine', 1], 'raw_red_snapper'),
  village_tanjung_pinang_netmaker: supplies(['pandan_strips', 1], ['rattan_fibre', 1], 'weathered_net_cord'),
  village_tanjung_pinang_salter: supplies(['sea_salt_flakes', 1], ['raw_sardine', 1], 'dried_shrimp'),

  village_pekanbaru_roaster: supplies(['liberica_berries', 1], ['coffee_cherries', 1], 'kopi_o_kosong'),
  village_pekanbaru_basketmaker: supplies(['manau_cane', 1], ['bamboo', 1], 'rattan_fibre'),
  village_pekanbaru_miller: supplies(['flour', 2], ['tapioca', 1], 'monsoon_sago_pearls'),
};
