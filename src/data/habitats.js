import { NPCS } from './npcs.js';

// A rank can change a monster's zone and a wildform can change its painting.
// Keep the habitat with its family so both still find the right terrain.
function byHabitat(groups) {
  const habitats = new Map();
  for (const [habitat, ids] of Object.entries(groups)) {
    for (const id of ids) habitats.set(id, habitat);
  }
  return habitats;
}

const FAMILIES = byHabitat({
  // The reef clam has a crab sprite but lives under water. Todak leap from the sea even at the ruins.
  marine: [
    'box_jellyfish', 'dugong', 'duyung', 'estuarine_stingray', 'giant_clam', 'longfin_reef_squid',
    'merlion_whelp', 'moon_jellyfish', 'oarfish', 'pink_dolphin', 'reef_shark', 'sea_snake',
    'spotted_seahorse', 'todak',
  ],
  // The floating hyacinth and the mangrove archerfish share the inland waterways with the lake fish.
  freshwater: [
    'archerfish', 'hyacinth_tangle', 'toman_snakehead', 'wild_arowana',
  ],
  // Island coconut crabs walk on land. Keep them on the coastal side of the beach with the other crabs.
  shore: [
    'bronze_pistol_shrimp', 'coconut_crab', 'copperback_horseshoe', 'fiddler_crab', 'ghost_crab',
    'giant_crab', 'hantu_laut', 'hawksbill_turtle', 'hermit_crab', 'horseshoe_crab', 'kelong_crab',
    'mangrove_fiddler_shrimp', 'mud_crab', 'mud_lobster', 'saltglass_tern', 'sea_turtle',
    'tideline_terrapin', 'white_bellied_sea_eagle',
  ],
  // Mudskippers rest on exposed mud. The bullfrog uses a slime sprite but belongs by the pond.
  wetland: [
    'blackwater_ghoul', 'bullfrog', 'grey_heron', 'hantu_air', 'kingfisher', 'lantern_snail', 'lumpur_slime',
    'mangrove_terrapin', 'milky_stork', 'monitor_lizard', 'mosquito', 'mudskipper',
    'river_otter', 'saltwater_crocodile', 'scarlet_darter', 'shore_pit_viper', 'smooth_otter',
    'swamp_slime', 'water_monitor', 'will_o_wisp',
  ],
  // The Malayan flying frog glides between trees in Mandai.
  forest: [
    'batik_sunbird', 'rainveil_colugo', 'jade_leaf_insect', 'ginger_mouse_deer', 'thunder_tapir', 'nebula_sunda_cat',
    'atlas_moth', 'banded_krait', 'banded_leaf_monkey', 'banded_palm_civet', 'binturong', 'black_panther',
    'bunian', 'canopy_lantern_beetle', 'carnivorous_plant', 'casuarina_dryad', 'changeable_lizard',
    'civet', 'clouded_leopard', 'colugo', 'common_birdwing', 'crimson_sunbird', 'drumroot_pangolin',
    'flying_fox', 'forest_drake', 'forest_scorpion', 'fruit_bat', 'great_argus', 'hornbill',
    'jungle_spider', 'jungle_wraith', 'kancil', 'king_cobra', 'kunang_kunang', 'macaque',
    'malayan_flying_frog', 'malayan_porcupine', 'malayan_tapir', 'mambang_kuning', 'needlewing_moth',
    'orangutan', 'orchid_mantis', 'oriental_whip_snake', 'pangolin', 'paradise_tree_snake',
    'pitcher_plant', 'plantain_squirrel', 'praying_mantis', 'red_junglefowl', 'reticulated_python',
    'runaway_cassowary', 'sambar_deer', 'slow_loris', 'spotted_wood_owl', 'strangler_fig', 'sun_bear',
    'supertree_vine', 'tarantula', 'tiger_cub', 'vampire_bat', 'verge_boar', 'weaver_ant', 'wild_boar',
    'wild_hornet',
  ],
  meadow: [
    'nutmeg_treeshrew',
    'asian_koel', 'celestial_qilin', 'chicken', 'coney_island_cow', 'dairy_goat', 'field_rat', 'goblin',
    'house_crow', 'jade_hare', 'komodo_dragon', 'mosaic_shield_bug', 'paddy_locust', 'rat', 'scarecrow',
    'sentosa_peafowl', 'spitting_cobra', 'stray_dog', 'water_buffalo', 'wild_dog',
  ],
  sand: [
    'sand_scorpion', 'sandcastle_golem',
  ],
  stone: [
    'ancient_naga', 'bronze_warrior', 'bunker_bat', 'keris_spirit', 'majapahit_revenant', 'mud_golem',
    'ruin_wraith', 'slag_slime', 'stone_golem', 'temasek_guardian',
  ],
  // The excavator crab is dock machinery. Transit Road's moth and wisp live by
  // streetlamps and rain puddles on the verge, away from open rivers.
  settlement: [
    'bandit', 'concrete_golem', 'dock_rat', 'drowned_sailor', 'excavator_crab', 'javan_myna',
    'kopitiam_cockroach', 'laksa_slime', 'lantern_moth', 'outlaw', 'rebar_golem', 'rock_pigeon',
    'puddle_wisp', 'rust_golem', 'smuggler', 'tunnel_centipede',
  ],
  wilds: [
    'bajang', 'cursed_pirate', 'hantu_kum_kum', 'hantu_raya', 'imp', 'jembalang', 'jenglot', 'jinn',
    'langsuir', 'minyak_shade', 'pelesit', 'penanggal', 'pocong', 'polong', 'pontianak', 'rift_toyol',
    'skeleton', 'toyol', 'wraith',
  ],
  // Cloud koi swim in the clouds and void eels swim through the air of the Rift.
  sky: [
    'cloud_koi', 'garuda_fledgling', 'phoenix_chick', 'rainwindow_spirit', 'rift_wyvern', 'starlit_quill',
    'storm_drake', 'typhoon_wisp', 'void_eel',
  ],
});

// Starter bosses can borrow a family for their artwork. Give each boss its own
// home, including the hawker crow in town and the stone frog in the quarry.
const BOSSES = byHabitat({
  marine: [
    'abyssal_oarfish', 'coral_leviathan', 'duyung_queen', 'merlion', 'sentosa_kraken', 'sentosa_megalodon',
    'todak_king',
  ],
  freshwater: [
    'arowana_emperor', 'mangrove_hydra', 'reservoir_serpent', 'toman_tyrant',
  ],
  shore: [
    'bakau_mud_lobster', 'breakwater_terrapin', 'chilli_crab', 'kelong_king_crab', 'kusu_tortoise',
    'monsoon_kite', 'porcelain_tide_queen', 'sea_eagle_sovereign', 'sergeant_ketam',
  ],
  wetland: [
    'bellroot_warden', 'biawak_besar', 'buaya_putih', 'datin_berang', 'kranji_bullfrog_emperor',
    'punggol_lantern_spirit',
  ],
  forest: [
    'ancient_tembusu', 'atlas_moth_empress', 'boar_king', 'bunian_queen', 'canopy_lantern',
    'durian_behemoth', 'great_argus_monarch', 'hantu_tinggi', 'harimau_jadian', 'kenyalang_ubin',
    'krait_matriarch', 'macaque_alpha', 'needlewing_matriarch', 'night_safari_tiger', 'shadow_panther',
    'spider_queen', 'strangler_fig_mother', 'sultan_of_figs', 'supertree_guardian', 'timah_drake', 'tualang_treant',
  ],
  meadow: [
    'coney_behemoth', 'goblin_warchief', 'jade_moon_hare', 'jago_rooster_king', 'kranji_buffalo_king',
  ],
  sand: [
    'sand_scorpion_king',
  ],
  // The Ubin stone frog is a quarry golem.
  stone: [
    'dragon_kiln_wyrm', 'jasper_dharma', 'molten_golem', 'rune_golem', 'singa_of_temasek', 'slag_titan', 'spirit_of_badang',
    'ubin_quarry_python', 'ubin_stone_frog',
  ],
  settlement: [
    'bandit_kingpin', 'bedok_bandit_lord', 'drowned_admiral', 'gagak_hawker_boss', 'kopitiam_roach_queen',
    'lion_of_light', 'nian_beast', 'tuas_crane_colossus', 'wilderness_warlord',
  ],
  wilds: [
    'bone_colossus', 'bukit_brown_revenant', 'changi_phantom', 'demon_lord', 'eternal_wyrm',
    'hungry_ghost_king', 'jembalang_lord', 'jenglot_sovereign', 'langsuir_matriarch', 'orang_minyak',
    'pulau_hantu_djinn', 'rift_tyrant', 'shadow_sovereign', 'toyol_kingpin',
  ],
  // Monsoon Weaver is a storm with manta wings.
  sky: [
    'celestial_garuda', 'eclipse_archivist', 'fenghuang', 'jade_dragon', 'monsoon_weaver', 'the_garuda',
    'moonvine_empress', 'typhoon_mother', 'void_eel_leviathan',
  ],
});

export function habitatOf(id) {
  const def = NPCS[id];
  if (!def) return null;
  if (def.habitat) return def.habitat;
  if (def.boss) return BOSSES.get(def.fieldParent || id) ?? null;
  return FAMILIES.get(def.family) ?? null;
}
