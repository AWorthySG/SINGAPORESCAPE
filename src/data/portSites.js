// Regional site data shared by the map generator and the life skill guides.
// Each town has two low-level encounters and a stronger local pack.
// Raid foes also have permanent, independent open-world encounters.
export const DISTRICTS = {
  johor_bahru: {
    native: 'my_kaya_otter', grove: 'Danga', timber: 'rain_tree', ore: 'limestone_rock', crop: 'coconut_garden',
    mobs: ['my_bakery_binturong', 'my_danga_skipper'],
  },
  melaka: {
    native: 'my_tile_terrapin', grove: 'Bukit Cina', timber: 'teak', ore: 'silver_rock', crop: 'palm_garden',
    mobs: ['my_bell_civet', 'my_porcelain_myna'],
  },
  george_town: {
    native: 'my_jetty_roller', grove: 'Penang Hill', timber: 'mahogany', ore: 'granite_rock', crop: 'nutmeg_garden',
    mobs: ['my_paint_langur', 'my_nutmeg_glider'],
  },
  batam: {
    native: 'id_welder_gecko', grove: 'Sekupang', timber: 'sea_apple_tree', ore: 'coal_rock', crop: 'coffee_garden',
    mobs: ['id_spark_slug', 'id_sekupang_ray'],
  },
  tanjung_pinang: {
    native: 'id_reef_puffer', grove: 'Bintan', timber: 'mangrove', ore: 'laterite_rock', crop: 'coconut_garden',
    mobs: ['id_pier_fiddler', 'id_bintan_lory'],
  },
  pekanbaru: {
    native: 'id_durian_bat', grove: 'Siak', timber: 'meranti_tree', ore: 'gold_rock', crop: 'cacao_garden',
    mobs: ['id_sago_boar', 'id_siak_whiskers'],
  },
};

// Reuse the full water-site tables so lure, weather, gear and level rules
// match the fishing guide. All four banks of a pool share the same habitat.
export const TOWN_WATERS = {
  johor_bahru: ['ubin_coast', 'Danga Bay tidal channel'],
  melaka: ['kampong_pond', 'Melaka town pond'],
  george_town: ['changi_coast', 'Chew Jetty waters'],
  batam: ['ubin_quarry', 'Batam quarry lake'],
  tanjung_pinang: ['sentosa_coast', 'Penyengat reef'],
  pekanbaru: ['mandai_streams', 'Siak River tributary'],
};

export const COAST_WATERS = {
  Malaysia: {
    coney_coast: 'Penang sand flats',
    sungei_buloh: 'Johor mangroves',
    shadow_pools: 'South China Sea trench',
    southern_islands: 'East coast reef edge',
    marina_coast: 'Strait of Malacca',
  },
  Indonesia: {
    sungei_buloh: 'Riau mangroves',
    tuas_harbour: 'Batam harbour',
    shadow_pools: 'Riau deep channel',
    southern_islands: 'Riau reef edge',
    hantu_lagoon: 'Bintan reef lagoon',
  },
};
