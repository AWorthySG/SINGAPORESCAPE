// Authored coordinates shared by both map layouts. The squares identify the
// original hubs, and the lanes join their new courtyards to the older streets.
export const TOWN_DISTRICTS = {
  kampong_glam: {
    name: 'Kampong Glam', region: 'Kampong Glam', square: [46, 46, 70, 64],
    lanes: [[44, 49, 46, 56, 'STONE'], [45, 57, 46, 59, 'STONE'], [70, 55, 72, 62, 'STONE'],
      [67, 61, 72, 66, 'STONE'], [63, 44, 68, 47, 'STONE']],
    props: [['shophouse_row_mint', 65, 45], ['heritage_lamp', 44, 49], ['bicycle', 45, 57],
      ['kopitiam_table', 72, 63], ['lantern_post', 72, 65], ['tiled_planter', 71, 61]],
  },
  chinatown: {
    name: 'Chinatown', region: 'Chinatown', square: [75, 47, 92, 64],
    lanes: [[76, 63, 91, 69, 'STONE']],
    props: [['shophouse_row_butter', 76, 69], ['shophouse_row_lilac', 88, 69], ['lantern_post', 79, 65],
      ['dried_goods', 81, 67], ['dragon_jar', 87, 65], ['rattan_chair', 91, 68], ['lantern_post', 86, 69]],
  },
  pulau_ubin: {
    name: 'Pulau Ubin kampong', region: 'Pulau Ubin', square: [182, 40, 198, 49],
    lanes: [[196, 40, 201, 47, 'WOOD'], [196, 48, 200, 49, 'WOOD'], [197, 38, 201, 41, 'WOOD']],
    props: [['stilt_house', 199, 40], ['rattan_chair', 197, 41], ['laundry_pole', 200, 48],
      ['bicycle', 199, 42], ['kelong_net', 200, 47], ['heritage_lamp', 201, 41]],
  },
  marina_bay: {
    name: 'Marina Bay', region: 'Marina Bay', square: [178, 128, 206, 147],
    lanes: [[175, 132, 179, 141, 'STONE'], [176, 142, 179, 145, 'STONE']],
    props: [['shophouse_row_peach', 175, 137], ['orchid_planter', 175, 138], ['push_cart', 177, 139],
      ['bay_bench', 175, 141], ['fountain_small', 177, 143], ['promenade_rail_corner', 176, 144]],
  },
  changi: {
    name: 'Changi Village', region: 'Changi Coast', square: [257, 52, 259, 54],
    lanes: [[250, 51, 260, 56, 'STONE']],
    props: [['stilt_house', 250, 53], ['fish_stall', 255, 52], ['kelong_net', 253, 56], ['sign', 254, 55, 'Changi Village'],
      ['hawker_stall_noodle', 258, 55], ['bollard_light', 251, 54], ['buoy_pile', 256, 56]],
  },
  punggol: {
    name: 'Punggol Point', region: 'Punggol Waterway', square: [430, 30, 452, 46],
    lanes: [[435, 44, 443, 51, 'WOOD'], [449, 37, 453, 41, 'WOOD']],
    props: [['stilt_house', 440, 51], ['fish_stall', 442, 47], ['bay_bench', 436, 50],
      ['boardwalk_corner', 435, 51], ['bollard_light', 443, 49], ['buoy_pile', 452, 41]],
  },
  kranji: {
    name: 'Kranji Village', region: 'Kranji Farmlands', square: [440, 120, 462, 138],
    lanes: [[444, 136, 453, 143, 'STONE']],
    props: [['kranji_farmhouse', 445, 140], ['vegetable_crates', 444, 140], ['hay_bale', 450, 142],
      ['water_trough', 447, 141], ['durian_cart', 450, 139], ['bicycle', 452, 142]],
  },
  temasek: {
    name: 'Temasek Camp', region: 'Temasek Ruins', square: [250, 300, 272, 314],
    lanes: [[255, 295, 265, 302, 'STONE']],
    props: [['stilt_house', 256, 298], ['sandbag_wall', 255, 301], ['rusty_tank', 264, 299],
      ['offering_table', 262, 296], ['heritage_lamp', 261, 301], ['rice_sacks', 263, 300]],
  },
  rift_outpost: {
    name: 'Rift Outpost', region: 'The Shadow Rift', square: [250, 208, 274, 222],
    lanes: [[252, 204, 259, 211, 'STONE']],
    props: [['rift_obelisk', 257, 205], ['void_brazier', 259, 211], ['ghost_lantern', 253, 207],
      ['sandbag_wall', 258, 210], ['offering_table', 256, 208], ['bay_bench', 259, 209]],
  },
  transit_road: {
    name: 'Transit Road, Nee Soon Camp', region: 'Transit Road, Nee Soon Camp', square: [434, 149, 454, 157],
    lanes: [[445, 155, 453, 160, 'STONE'], [453, 153, 456, 154, 'STONE']],
    props: [['hdb_block', 449, 160], ['letterbox_bank', 447, 159], ['void_deck_bench', 452, 158],
      ['bicycle', 445, 157], ['planter_box', 449, 158], ['bollard_light', 453, 157]],
  },
};
