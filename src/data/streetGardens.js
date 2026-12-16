// Rail landmark paintings with trees or palms in the directory. On the map
// these get low flower beds and nearby, independently harvestable trees.
// Keep this list independent of the renderer so world generation can use it.
export const RAIL_GARDENS = new Set([
  // Circle and Downtown
  'bras_basah', 'promenade', 'nicoll_highway', 'mountbatten', 'dakota',
  'macpherson', 'bartley', 'caldecott', 'bukit_brown', 'botanic_gardens',
  'farrer_road', 'holland_village', 'haw_par_villa', 'labrador_park',
  'telok_blangah', 'stevens', 'downtown', 'telok_ayer', 'fort_canning', 'bendemeer',
  'geylang_bahru', 'mattar', 'ubi', 'bedok_reservoir', 'tampines_west',
  'tampines_east', 'upper_changi', 'xilin', 'sungei_bedok',

  // Thomson–East Coast and upper Downtown
  'cashew', 'hillview', 'hume', 'beauty_world', 'king_albert_park',
  'sixth_avenue', 'springleaf', 'mayflower', 'bright_hill', 'upper_thomson',
  'mount_pleasant', 'napier', 'orchard_boulevard', 'havelock', 'maxwell',
  'founders_memorial', 'katong_park', 'marine_parade', 'marine_terrace', 'siglap',

  // East West and the Pang Sua Park Connector
  'pasir_ris', 'kembangan', 'kallang', 'lavender', 'bugis', 'outram_park', 'redhill',
  'queenstown', 'commonwealth', 'dover', 'pioneer', 'tuas_west_road', 'expo',
  'changi_airport', 'yew_tee_village',

  // North South and North East
  'bukit_batok', 'brickland', 'choa_chu_kang', 'yew_tee', 'kranji_mrt',
  'marsiling', 'sembawang', 'ang_mo_kio', 'bishan', 'toa_payoh', 'newton',
  'orchard', 'dhoby_ghaut', 'potong_pasir', 'woodleigh', 'hougang',
  'buangkok', 'punggol_coast',

  // Jurong Region and Cross Island
  'choa_chu_kang_west', 'forest_hill', 'tengah', 'hong_kah', 'corporation',
  'bahar_junction', 'jurong_hill', 'tengah_plantation', 'tengah_park',
  'bukit_batok_west', 'jurong_town_hall', 'pandan_reservoir', 'tawas',
  'peng_kang_hill', 'pasir_ris_east', 'tampines_north', 'tavistock',
  'turf_city', 'maju', 'jurong_lake_district', 'elias', 'riviera',
]);

// These illustrations feature coconut palms as well as broad-leaf trees.
export const RAIL_PALMS = new Set([
  'botanic_gardens', 'kallang', 'lavender', 'dover', 'expo', 'changi_airport',
  'choa_chu_kang_west', 'tengah', 'jurong_hill', 'jurong_town_hall',
  'pandan_reservoir', 'pasir_ris_east', 'jurong_lake_district', 'elias', 'riviera',
]);
