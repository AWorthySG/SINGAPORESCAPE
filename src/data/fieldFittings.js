// Each find splits ten points between two stats. The weights give every
// find a different effect, including finds from the same type of harvest.
// Keys are harvest IDs. The three-digit code is permanent in player saves.
// [code, first stat, points on first stat, second stat]
const patterns = {
  // bark
  logs: ['001', 'defence', 7, 'hp'],
  oak_logs: ['002', 'defence', 7, 'prayer'],
  simpoh_logs: ['003', 'defence', 7, 'critDmg'],
  mahogany_logs: ['004', 'hp', 7, 'lifesteal'],
  nyatoh_logs: ['005', 'prayer', 7, 'magPct'],
  meranti_logs: ['006', 'defence', 7, 'haste'],
  yew_logs: ['007', 'defence', 7, 'mobDmg'],
  moonwood_logs: ['008', 'defence', 7, 'crit'],
  eternal_heartwood: ['009', 'hp', 7, 'pierce'],
  // driftwood
  bamboo: ['010', 'haste', 7, 'pierce'],
  willow_logs: ['011', 'haste', 7, 'mobDmg'],
  mangrove_logs: ['012', 'haste', 7, 'atkPct'],
  teak_logs: ['013', 'pierce', 7, 'crit'],
  rhu_logs: ['014', 'mobDmg', 7, 'bossDmg'],
  chengal_logs: ['015', 'haste', 7, 'hp'],
  // resin
  gelam_logs: ['016', 'lifesteal', 7, 'critDmg'],
  jelutong_logs: ['017', 'lifesteal', 7, 'magPct'],
  keruing_logs: ['018', 'lifesteal', 7, 'hp'],
  damar_logs: ['019', 'critDmg', 7, 'mobDmg'],
  magic_logs: ['020', 'magPct', 7, 'prayer'],
  empyrean_logs: ['021', 'lifesteal', 7, 'pierce'],
  damar_resin: ['022', 'lifesteal', 7, 'defence'],
  // seed
  seraya_logs: ['023', 'hp', 7, 'haste'],
  angsana_logs: ['024', 'hp', 7, 'prayer'],
  maple_logs: ['025', 'hp', 7, 'crit'],
  sea_apple_logs: ['026', 'haste', 7, 'bossDmg'],
  tembusu_logs: ['027', 'prayer', 7, 'hp'],
  starwood_logs: ['028', 'hp', 7, 'magPct'],
  mulberry_log: ['029', 'hp', 7, 'bossDmg'],
  birds_nest: ['030', 'hp', 7, 'critDmg'],
  red_rice: ['031', 'haste', 7, 'prayer'],
  // leaf
  chilli: ['032', 'haste', 7, 'lifesteal'],
  pandan_leaves: ['033', 'haste', 7, 'crit'],
  lemongrass: ['034', 'haste', 7, 'defence'],
  wild_mint: ['035', 'lifesteal', 7, 'haste'],
  paper_reed: ['036', 'hp', 7, 'atkPct'],
  lemon_myrtle_leaf: ['037', 'haste', 7, 'magPct'],
  rattan_fibre: ['038', 'haste', 7, 'critDmg'],
  cloudleaf: ['039', 'haste', 6, 'hp'],
  beach_pandan: ['040', 'lifesteal', 7, 'bossDmg'],
  sea_purslane: ['041', 'hp', 7, 'mobDmg'],
  saltgrass_fibre: ['042', 'haste', 6, 'critDmg'],
  rush_fibre: ['043', 'haste', 6, 'mobDmg'],
  silverleaf: ['044', 'haste', 6, 'prayer'],
  silverreed: ['045', 'lifesteal', 7, 'atkPct'],
  star_sedge: ['046', 'hp', 7, 'defence'],
  dawnfern_frond: ['047', 'haste', 6, 'defence'],
  dawn_silk: ['048', 'haste', 6, 'atkPct'],
  kangkong: ['049', 'haste', 6, 'crit'],
  lemon_balm: ['050', 'lifesteal', 7, 'mobDmg'],
  misai_kucing: ['051', 'hp', 6, 'critDmg'],
  hempedu_bumi: ['052', 'haste', 6, 'lifesteal'],
  sireh_leaf: ['053', 'haste', 6, 'magPct'],
  golden_bark: ['054', 'haste', 6, 'pierce'],
  // pod
  calamansi: ['055', 'hp', 6, 'mobDmg'],
  rambutan: ['056', 'hp', 6, 'defence'],
  finger_lime: ['057', 'hp', 6, 'pierce'],
  mangosteen: ['058', 'mobDmg', 7, 'defence'],
  durian: ['059', 'defence', 7, 'lifesteal'],
  golden_durian: ['060', 'hp', 6, 'atkPct'],
  black_nutmeg: ['061', 'hp', 6, 'crit'],
  sunfruit: ['062', 'hp', 6, 'bossDmg'],
  peach_of_immortality: ['063', 'mobDmg', 7, 'hp'],
  eternal_lotus: ['064', 'defence', 7, 'magPct'],
  lingzhi: ['065', 'hp', 6, 'magPct'],
  raincap_mushroom: ['066', 'hp', 6, 'prayer'],
  // root
  galangal: ['067', 'lifesteal', 7, 'prayer'],
  turmeric: ['068', 'lifesteal', 7, 'crit'],
  blue_galangal: ['069', 'lifesteal', 6, 'pierce'],
  glade_ginger: ['070', 'hp', 6, 'haste'],
  cloud_ginger_root: ['071', 'bossDmg', 7, 'haste'],
  sweet_potato: ['072', 'lifesteal', 6, 'atkPct'],
  tongkat_ali: ['073', 'lifesteal', 6, 'crit'],
  ginseng: ['074', 'lifesteal', 6, 'bossDmg'],
  // flower
  roselle_calyx: ['075', 'prayer', 7, 'crit'],
  torch_lily_petal: ['076', 'prayer', 7, 'critDmg'],
  moon_jasmine: ['077', 'prayer', 7, 'lifesteal'],
  butterfly_pea: ['078', 'magPct', 7, 'critDmg'],
  torch_ginger: ['079', 'crit', 7, 'mobDmg'],
  snow_lotus: ['080', 'prayer', 7, 'haste'],
  starbloom: ['081', 'prayer', 7, 'pierce'],
  moon_orchid: ['082', 'prayer', 7, 'defence'],
  dawn_lily: ['083', 'magPct', 7, 'haste'],
  // ore
  copper_ore: ['084', 'pierce', 7, 'atkPct'],
  tin_ore: ['085', 'pierce', 7, 'bossDmg'],
  iron_ore: ['086', 'pierce', 7, 'mobDmg'],
  silver_ore: ['087', 'atkPct', 7, 'hp'],
  gold_ore: ['088', 'bossDmg', 7, 'lifesteal'],
  coal: ['089', 'pierce', 7, 'magPct'],
  mithril_ore: ['090', 'pierce', 7, 'critDmg'],
  adamantite_ore: ['091', 'pierce', 7, 'defence'],
  runite_ore: ['092', 'atkPct', 7, 'prayer'],
  orichalcum_ore: ['093', 'bossDmg', 7, 'pierce'],
  starmetal_ore: ['094', 'pierce', 7, 'haste'],
  eternal_ore: ['095', 'pierce', 7, 'hp'],
  empyrean_ore: ['096', 'pierce', 7, 'prayer'],
  // clay
  clay: ['097', 'defence', 7, 'pierce'],
  river_clay: ['098', 'defence', 7, 'bossDmg'],
  ochre_clay: ['099', 'defence', 7, 'atkPct'],
  kaolin: ['100', 'magPct', 7, 'lifesteal'],
  brine_clay: ['101', 'hp', 6, 'lifesteal'],
  celadon_clay: ['102', 'defence', 6, 'critDmg'],
  kiln_clay: ['103', 'defence', 6, 'mobDmg'],
  // slate
  limestone: ['104', 'atkPct', 7, 'defence'],
  shale: ['105', 'atkPct', 7, 'pierce'],
  sandstone: ['106', 'atkPct', 7, 'haste'],
  granite: ['107', 'defence', 6, 'haste'],
  quartzite: ['108', 'pierce', 7, 'lifesteal'],
  obsidian_shard: ['109', 'atkPct', 7, 'crit'],
  laterite: ['110', 'atkPct', 7, 'bossDmg'],
  // crystal
  quartz: ['111', 'crit', 7, 'magPct'],
  rune_essence: ['112', 'crit', 7, 'critDmg'],
  celestial_crystal: ['113', 'crit', 7, 'lifesteal'],
  sapphire: ['114', 'magPct', 7, 'hp'],
  ruby: ['115', 'critDmg', 7, 'bossDmg'],
  emerald: ['116', 'crit', 7, 'prayer'],
  diamond: ['117', 'crit', 7, 'pierce'],
  moonstone: ['118', 'crit', 7, 'defence'],
  rough_mandai_garnet: ['119', 'magPct', 7, 'defence'],
  raw_jade: ['120', 'critDmg', 7, 'atkPct'],
  // silverfish
  raw_anchovy: ['121', 'haste', 6, 'bossDmg'],
  raw_sardine: ['122', 'haste', 8, 'mobDmg'],
  raw_glass_perchlet: ['123', 'haste', 8, 'hp'],
  raw_mackerel: ['124', 'crit', 7, 'haste'],
  raw_trout: ['125', 'mobDmg', 7, 'magPct'],
  raw_striped_mullet: ['126', 'haste', 8, 'critDmg'],
  raw_milkfish: ['127', 'haste', 8, 'bossDmg'],
  raw_salmon: ['128', 'haste', 8, 'prayer'],
  raw_belida: ['129', 'crit', 7, 'atkPct'],
  raw_tuna: ['130', 'mobDmg', 7, 'haste'],
  raw_queenfish: ['131', 'haste', 8, 'defence'],
  raw_white_pomfret: ['132', 'haste', 8, 'atkPct'],
  raw_tenggiri: ['133', 'haste', 8, 'crit'],
  raw_longfin_trevally: ['134', 'crit', 7, 'bossDmg'],
  raw_swordfish: ['135', 'mobDmg', 7, 'critDmg'],
  raw_diamond_trevally: ['136', 'haste', 8, 'lifesteal'],
  raw_giant_trevally: ['137', 'haste', 8, 'magPct'],
  raw_dorado: ['138', 'haste', 8, 'pierce'],
  raw_bluefin_tuna: ['139', 'crit', 7, 'hp'],
  raw_sailfish: ['140', 'mobDmg', 7, 'prayer'],
  raw_moonfish: ['141', 'haste', 5, 'pierce'],
  // stripedfish
  raw_gourami: ['142', 'mobDmg', 7, 'atkPct'],
  raw_tilapia: ['143', 'mobDmg', 7, 'crit'],
  raw_tiger_barb: ['144', 'mobDmg', 7, 'pierce'],
  raw_pike: ['145', 'atkPct', 7, 'mobDmg'],
  raw_red_snapper: ['146', 'critDmg', 7, 'haste'],
  raw_peacock_bass: ['147', 'mobDmg', 7, 'lifesteal'],
  raw_mangrove_jack: ['148', 'mobDmg', 6, 'lifesteal'],
  raw_red_drum: ['149', 'mobDmg', 6, 'magPct'],
  raw_golden_snapper: ['150', 'atkPct', 7, 'critDmg'],
  raw_speckled_temensis: ['151', 'critDmg', 7, 'magPct'],
  raw_coral_trout: ['152', 'mobDmg', 6, 'prayer'],
  raw_grouper: ['153', 'mobDmg', 6, 'pierce'],
  raw_rabbitfish: ['154', 'mobDmg', 6, 'defence'],
  raw_hybrid_grouper: ['155', 'atkPct', 7, 'lifesteal'],
  raw_arowana: ['156', 'critDmg', 7, 'pierce'],
  raw_dragon_arowana: ['157', 'mobDmg', 6, 'crit'],
  // goby
  raw_climbing_perch: ['158', 'atkPct', 7, 'magPct'],
  raw_marble_goby: ['159', 'atkPct', 6, 'bossDmg'],
  raw_barramundi: ['160', 'atkPct', 6, 'lifesteal'],
  raw_threadfin: ['161', 'hp', 8, 'magPct'],
  raw_sand_whiting: ['162', 'bossDmg', 7, 'critDmg'],
  raw_crescent_grunter: ['163', 'atkPct', 6, 'mobDmg'],
  raw_cobia: ['164', 'atkPct', 6, 'prayer'],
  raw_stingray: ['165', 'atkPct', 6, 'pierce'],
  raw_manta_ray: ['166', 'hp', 8, 'defence'],
  // eel
  raw_ikan_keli: ['167', 'lifesteal', 6, 'magPct'],
  raw_eel: ['168', 'lifesteal', 6, 'hp'],
  raw_giant_snakehead: ['169', 'lifesteal', 6, 'prayer'],
  raw_arapaima: ['170', 'pierce', 6, 'bossDmg'],
  raw_shark: ['171', 'magPct', 7, 'pierce'],
  raw_rift_eel: ['172', 'lifesteal', 6, 'haste'],
  raw_empyrean_voidfin: ['173', 'lifesteal', 6, 'mobDmg'],
  // shrimp
  raw_lobster: ['174', 'critDmg', 7, 'defence'],
  raw_flower_crab: ['175', 'critDmg', 7, 'hp'],
  raw_longfin_squid: ['176', 'critDmg', 7, 'prayer'],
  // shell
  seashell: ['177', 'defence', 6, 'prayer'],
  oyster_shell: ['178', 'defence', 6, 'hp'],
  cowrie_shell: ['179', 'defence', 6, 'crit'],
  mother_of_pearl: ['180', 'critDmg', 7, 'crit'],
  abyssal_nacre: ['181', 'prayer', 7, 'bossDmg'],
  moon_shell: ['182', 'defence', 6, 'bossDmg'],
  eternal_conch: ['183', 'defence', 6, 'lifesteal'],
  empyrean_nacre: ['184', 'defence', 6, 'magPct'],
  abalone_shell: ['185', 'critDmg', 7, 'lifesteal'],
  koi: ['186', 'prayer', 7, 'mobDmg'],
  // seaglass
  sea_glass: ['187', 'magPct', 7, 'crit'],
  sunken_trinket: ['188', 'magPct', 7, 'bossDmg'],
  star_glass: ['189', 'magPct', 7, 'atkPct'],
  rift_amber: ['190', 'crit', 6, 'defence'],
  prism_glass: ['191', 'haste', 5, 'defence'],
  sea_sapphire: ['192', 'magPct', 7, 'mobDmg'],
  // sponge
  coral_fragment: ['193', 'hp', 8, 'lifesteal'],
  black_coral: ['194', 'hp', 8, 'prayer'],
  dragon_coral: ['195', 'hp', 8, 'critDmg'],
  star_coral: ['196', 'defence', 6, 'pierce'],
  rift_coral: ['197', 'lifesteal', 6, 'defence'],
  // seaweed
  sea_lettuce: ['198', 'prayer', 7, 'atkPct'],
  sea_grapes: ['199', 'prayer', 6, 'haste'],
  kombu_frond: ['200', 'prayer', 6, 'crit'],
  // pearl
  seed_pearl: ['201', 'critDmg', 6, 'magPct'],
  pearl: ['202', 'critDmg', 6, 'prayer'],
  lustrous_pearl: ['203', 'critDmg', 6, 'haste'],
  golden_pearl: ['204', 'magPct', 6, 'atkPct'],
  perfect_pearl: ['205', 'prayer', 6, 'critDmg'],
  // hide
  squirrel_pelt: ['206', 'defence', 6, 'atkPct'],
  lizard_skin: ['207', 'defence', 8, 'hp'],
  raw_venison: ['208', 'defence', 8, 'lifesteal'],
  raw_boar_meat: ['209', 'mobDmg', 6, 'hp'],
  python_skin: ['210', 'hp', 8, 'mobDmg'],
  civet_fur: ['211', 'defence', 8, 'mobDmg'],
  croc_hide: ['212', 'defence', 8, 'prayer'],
  pangolin_scales: ['213', 'defence', 8, 'pierce'],
  colugo_fur: ['214', 'mobDmg', 6, 'haste'],
  tiger_whisker: ['215', 'hp', 8, 'haste'],
  qilin_mane: ['216', 'defence', 8, 'atkPct'],
  naga_scale: ['217', 'defence', 8, 'crit'],
  // feather
  feather: ['218', 'crit', 6, 'haste'],
  raw_chicken: ['219', 'crit', 6, 'bossDmg'],
  raw_quail: ['220', 'crit', 6, 'lifesteal'],
  garuda_plume: ['221', 'haste', 5, 'magPct'],
  sunbird_feather: ['222', 'bossDmg', 7, 'hp'],
  phoenix_ember: ['223', 'crit', 6, 'mobDmg'],
  simurgh_pinions: ['224', 'crit', 6, 'prayer'],
  peacock_feather: ['225', 'crit', 6, 'pierce'],
  argus_plume: ['226', 'haste', 5, 'crit'],
  phoenix_down: ['227', 'bossDmg', 7, 'defence'],
  // tooth
  boar_tusk: ['228', 'pierce', 6, 'atkPct'],
  hornbill_casque: ['229', 'pierce', 6, 'hp'],
  // egg
  egg: ['230', 'hp', 8, 'crit'],
  duck_egg: ['231', 'hp', 8, 'pierce'],
  // wool
  wool: ['232', 'hp', 8, 'bossDmg'],
  angora_wool: ['233', 'hp', 8, 'atkPct'],
  cloud_fleece: ['234', 'hp', 5, 'critDmg'],
  // comb
  goat_milk: ['235', 'lifesteal', 6, 'critDmg'],
  fresh_milk: ['236', 'lifesteal', 8, 'hp'],
  buffalo_milk: ['237', 'lifesteal', 8, 'pierce'],
  beeswax: ['238', 'prayer', 6, 'defence'],
  royal_jelly: ['239', 'hp', 5, 'haste'],
  propolis: ['240', 'lifesteal', 8, 'atkPct'],
  wildflower_honey: ['241', 'lifesteal', 8, 'crit'],
  mangrove_honey: ['242', 'lifesteal', 8, 'bossDmg'],
  misai_kucing_honey: ['243', 'prayer', 6, 'hp'],
  coconut_blossom_honey: ['244', 'hp', 5, 'lifesteal'],
  butterfly_pea_honey: ['245', 'lifesteal', 8, 'magPct'],
  orchid_honey: ['246', 'lifesteal', 8, 'critDmg'],
  durian_blossom_honey: ['247', 'lifesteal', 8, 'mobDmg'],
  tualang_honey: ['248', 'prayer', 6, 'lifesteal'],
  torch_ginger_honey: ['249', 'hp', 5, 'pierce'],
  starbloom_honey: ['250', 'lifesteal', 8, 'defence'],
  moon_orchid_honey: ['251', 'lifesteal', 8, 'haste'],
  eternal_lotus_honey: ['252', 'lifesteal', 8, 'prayer'],
  // capsule
  pigeon_orchid_spray: ['253', 'magPct', 6, 'prayer'],
  bamboo_orchid_spray: ['254', 'magPct', 6, 'crit'],
  kampong_sunrise_spray: ['255', 'magPct', 6, 'hp'],
  spider_orchid_spray: ['256', 'prayer', 6, 'magPct'],
  dancing_lady_spray: ['257', 'crit', 6, 'magPct'],
  kopi_blush_spray: ['258', 'magPct', 6, 'critDmg'],
  moth_orchid_spray: ['259', 'magPct', 6, 'mobDmg'],
  pandan_dream_spray: ['260', 'magPct', 6, 'pierce'],
  tiger_orchid_spray: ['261', 'prayer', 6, 'pierce'],
  blue_vanda_spray: ['262', 'crit', 6, 'atkPct'],
  peranakan_jewel_spray: ['263', 'magPct', 6, 'haste'],
  slipper_orchid_spray: ['264', 'magPct', 6, 'defence'],
  monsoon_lace_spray: ['265', 'magPct', 6, 'lifesteal'],
  foxtail_orchid_spray: ['266', 'prayer', 6, 'bossDmg'],
  straits_dawn_spray: ['267', 'crit', 6, 'hp'],
  moonlit_vanda_spray: ['268', 'magPct', 6, 'bossDmg'],
  lantern_glow_spray: ['269', 'magPct', 8, 'lifesteal'],
  starfall_orchid_spray: ['270', 'magPct', 8, 'critDmg'],
  garden_city_star_spray: ['271', 'prayer', 6, 'mobDmg'],
  jade_orchid_spray: ['272', 'crit', 6, 'critDmg'],
  rain_tree_song_spray: ['273', 'magPct', 8, 'pierce'],
  rift_orchid_spray: ['274', 'magPct', 8, 'defence'],
  harbour_lights_spray: ['275', 'magPct', 8, 'haste'],
  eternal_orchid_spray: ['276', 'prayer', 6, 'atkPct'],
  temasek_gold_spray: ['277', 'crit', 8, 'prayer'],
  evergreen_isle_spray: ['278', 'magPct', 8, 'bossDmg'],
  // ceramic
  pottery_shard: ['279', 'critDmg', 6, 'defence'],
  celadon_shard: ['280', 'critDmg', 6, 'hp'],
  glazed_tile_fragment: ['281', 'critDmg', 6, 'lifesteal'],
  porcelain_shard: ['282', 'magPct', 8, 'hp'],
  jade_bead: ['283', 'defence', 8, 'bossDmg'],
  indigo_shard: ['284', 'critDmg', 6, 'crit'],
  kiln_sherd: ['285', 'critDmg', 6, 'pierce'],
  encrusted_indigo_moon_flask: ['286', 'critDmg', 6, 'bossDmg'],
  encrusted_swallow_sauce_dish: ['287', 'magPct', 8, 'mobDmg'],
  encrusted_lotus_spice_box: ['288', 'defence', 8, 'critDmg'],
  encrusted_dragon_handle_ewer: ['289', 'critDmg', 6, 'atkPct'],
  encrusted_kiln_rooster: ['290', 'critDmg', 6, 'mobDmg'],
  encrusted_ash_glaze_planter: ['291', 'critDmg', 8, 'hp'],
  // clasp
  old_coin: ['292', 'bossDmg', 7, 'prayer'],
  weathered_net_cord: ['293', 'critDmg', 8, 'pierce'],
  bronze_fragment: ['294', 'pierce', 6, 'critDmg'],
  ship_nail: ['295', 'atkPct', 6, 'critDmg'],
  gold_leaf: ['296', 'prayer', 8, 'crit'],
  encrusted_tiffin_carrier: ['297', 'magPct', 8, 'atkPct'],
  encrusted_belanga_pot: ['298', 'bossDmg', 7, 'mobDmg'],
  encrusted_coconut_scraper: ['299', 'critDmg', 8, 'haste'],
  encrusted_clay_net_weight: ['300', 'pierce', 6, 'mobDmg'],
  encrusted_shell_bead_necklace: ['301', 'atkPct', 6, 'crit'],
  encrusted_rattan_fish_trap: ['302', 'prayer', 8, 'bossDmg'],
  encrusted_brass_trade_weight: ['303', 'magPct', 8, 'prayer'],
  encrusted_spice_tin: ['304', 'bossDmg', 7, 'magPct'],
  encrusted_porcelain_teacup: ['305', 'critDmg', 8, 'magPct'],
  encrusted_batu_giling: ['306', 'pierce', 6, 'prayer'],
  encrusted_stonemason_chisel: ['307', 'atkPct', 6, 'haste'],
  encrusted_stone_lion: ['308', 'prayer', 8, 'pierce'],
  encrusted_carved_net_shuttle: ['309', 'magPct', 8, 'crit'],
  encrusted_celadon_mesh_gauge: ['310', 'bossDmg', 7, 'atkPct'],
  encrusted_slate_tide_board: ['311', 'critDmg', 8, 'defence'],
  encrusted_gold_armlet: ['312', 'pierce', 6, 'magPct'],
  encrusted_celadon_bowl: ['313', 'atkPct', 6, 'magPct'],
  encrusted_glass_bead_string: ['314', 'prayer', 8, 'mobDmg'],
  encrusted_changi_scale_pan: ['315', 'magPct', 5, 'hp'],
  encrusted_changi_enamel_cup: ['316', 'bossDmg', 7, 'crit'],
  encrusted_changi_stall_hook: ['317', 'critDmg', 8, 'lifesteal'],
  encrusted_kelong_lantern: ['318', 'pierce', 6, 'crit'],
  encrusted_carved_float: ['319', 'atkPct', 6, 'defence'],
  encrusted_brass_ship_bell: ['320', 'prayer', 8, 'critDmg'],
  encrusted_nutmeg_grater: ['321', 'magPct', 5, 'pierce'],
  encrusted_gambier_pot: ['322', 'bossDmg', 6, 'defence'],
  encrusted_tally_stick: ['323', 'critDmg', 8, 'bossDmg'],
  encrusted_mandai_kiln_peel: ['324', 'pierce', 6, 'defence'],
  encrusted_mandai_clay_vent: ['325', 'atkPct', 6, 'hp'],
  encrusted_mandai_charcoal_basket: ['326', 'prayer', 8, 'atkPct'],
  encrusted_herb_mortar: ['327', 'magPct', 5, 'critDmg'],
  encrusted_bamboo_flute: ['328', 'bossDmg', 6, 'lifesteal'],
  encrusted_carved_walking_stick: ['329', 'critDmg', 8, 'prayer'],
  encrusted_caulking_mallet: ['330', 'pierce', 6, 'haste'],
  encrusted_prow_figure: ['331', 'atkPct', 8, 'mobDmg'],
  encrusted_brass_compass: ['332', 'prayer', 8, 'haste'],
  encrusted_bronze_astrolabe: ['333', 'magPct', 5, 'atkPct'],
  encrusted_star_chart_tile: ['334', 'bossDmg', 6, 'haste'],
  encrusted_bronze_sky_mirror: ['335', 'critDmg', 8, 'mobDmg'],
  encrusted_jade_hairpin: ['336', 'pierce', 6, 'lifesteal'],
  encrusted_lacquer_box: ['337', 'atkPct', 8, 'crit'],
  encrusted_bronze_wind_chime: ['338', 'prayer', 8, 'magPct'],
  encrusted_palace_seal: ['339', 'magPct', 5, 'bossDmg'],
  encrusted_gold_hair_ornament: ['340', 'bossDmg', 6, 'magPct'],
  encrusted_temasek_coin_hoard: ['341', 'critDmg', 8, 'crit'],
  encrusted_surveyors_rain_gauge: ['342', 'pierce', 8, 'critDmg'],
  encrusted_etched_cloud_atlas: ['343', 'atkPct', 8, 'bossDmg'],
  encrusted_empyrean_survey_lens: ['344', 'prayer', 8, 'lifesteal'],
};

const unit = {
  defence: 1, hp: 3, prayer: 1, crit: .3, critDmg: 1, haste: .5,
  lifesteal: .1, pierce: .4, bossDmg: .8, mobDmg: .9, atkPct: .5, magPct: .5,
};
const names = {
  defence: 'Defence', hp: 'HP', prayer: 'Faith', crit: 'Crit chance', critDmg: 'Crit damage',
  haste: 'Attack speed', lifesteal: 'Lifesteal', pierce: 'Armour pierce', bossDmg: 'Boss damage',
  mobDmg: 'Monster damage', atkPct: 'Physical damage', magPct: 'Magic damage',
};
const byMaterial = new Map(), byCode = new Map();
for (const [source, [code, first, points, second]] of Object.entries(patterns)) {
  const material = 'field_find_' + source;
  const effect = { code, material, stats: [first, second], weights: [points, 10 - points],
    label: names[first] + ' + ' + names[second] };
  byMaterial.set(material, effect);
  byCode.set(code, effect);
}

export const fieldEffect = material => byMaterial.get(material);
export function materialGearId(base, material) {
  const effect = fieldEffect(material);
  return effect ? `fw_${effect.code}_${base}` : null;
}

// HP and defence grow with the piece's strength. Offensive percentage
// points and Faith stay bounded even at the highest signature tier.
export function fieldBonus(material, base) {
  const { stats, weights } = fieldEffect(material);
  const flat = Math.max(1, ...['attack', 'strength', 'ranged', 'magic', 'magicStr', 'dance', 'hp', 'defence']
    .map(k => base[k] || 0));
  const bonus = {};
  for (const [i, key] of stats.entries()) {
    const points = unit[key] * weights[i];
    bonus[key] = key === 'defence' || key === 'hp'
      ? Math.round(points * Math.max(1, flat / 100)) : Math.round(points * 10) / 10;
  }
  return bonus;
}

export function fittedStats(material, base) {
  const out = { ...base };
  for (const [key, value] of Object.entries(fieldBonus(material, base))) {
    out[key] = Math.round(((out[key] || 0) + value) * 10) / 10;
  }
  return out;
}

// A full gear × find catalogue would create hundreds of thousands of items
// at startup. Resolve just the requested designs, including first access by
// Object.hasOwn when loading a save. Keep them out of the normal loot lists.
export function withFieldFittings(items, fieldGearId) {
  // Browsing recommendations touches every find for each piece. Keep a
  // few sets hot without permanently expanding the catalogue as you browse.
  const cache = new Map();
  function resolve(id) {
    if (typeof id !== 'string' || !id.startsWith('fw_') || id.length > 90) return;
    if (cache.has(id)) return cache.get(id);
    const match = /^fw_(\d{3})_([a-z0-9_]+)$/.exec(id);
    if (!match) return;
    const effect = byCode.get(match[1]), base = match[2];
    if (!effect || !Object.hasOwn(items, base)) return;
    const template = items[fieldGearId(base)], find = items[effect.material];
    if (template?.fieldBase !== base || !find?.tags?.includes('field_find')) return;
    const item = Object.freeze({
      ...template, id, fieldMaterial: effect.material, fieldTemplate: fieldGearId(base),
      name: `${items[base].name} · ${find.name}`,
      examine: `${template.examine} ${find.name} adds ${effect.label}.`,
      equip: { ...template.equip, bonuses: fittedStats(effect.material, template.equip.bonuses) },
    });
    if (cache.size >= 1024) cache.delete(cache.keys().next().value);
    cache.set(id, item);
    return item;
  }
  return new Proxy(items, {
    get: (target, id) => target[id] ?? resolve(id),
    has: (target, id) => id in target || !!resolve(id),
    getOwnPropertyDescriptor(target, id) {
      const own = Object.getOwnPropertyDescriptor(target, id);
      if (own) return own;
      const item = resolve(id);
      if (item) return { value: item, enumerable: false, configurable: true };
    },
  });
}
