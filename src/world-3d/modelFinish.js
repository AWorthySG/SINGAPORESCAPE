import {finish as f, gel, tailoring} from '../preview-3d/surfaces.js';

// The underlying animal decides how light falls on it. A new tint or a lair
// variation inherits the same finish. In particular the Meranti Monarch is a
// stag, the Orchid Duchess is a bird and the Brass Belfry Bat has fur.
const layers=new Map();
function layer(kind,ids){
  for(const id of ids.trim().split(/\s+/))layers.set(id,kind);
}
layer(f.cloth,`
  bajang bandit bandit_kingpin bedok_bandit_lord blackwater_ghoul bronze_oath bronze_warrior
  bunian bunian_queen changi_phantom cursed_pirate demon_lord drowned_admiral drowned_sailor
  duyung duyung_queen eclipse_archivist goblin goblin_warchief guide hantu_kum_kum hantu_tinggi
  hungry_ghost_king id_tide_oracle imp jembalang jembalang_lord jenglot jenglot_sovereign jinn
  keeper_of_midnight lair_eclipse_archivist langsuir langsuir_matriarch last_astrologer
  majapahit_revenant mambang_kuning moonlit_siren mortar_scribe orang_minyak outlaw parade_bauble
  parade_choir parade_cocoa parade_comet parade_crumb parade_dancer parade_drum parade_globe
  parade_holly parade_jelly parade_kite parade_lantern parade_marzipan parade_mint parade_pandan
  parade_parcel parade_post parade_puff parade_rocker parade_sleigh parade_tinsel parade_train
  parade_truffle parade_waffle parade_wreath pearl_diviner pelesit pocong polong pontianak
  pulau_hantu_djinn punggol_lantern_spirit rift_toyol ruin_wraith scarecrow shadow_sovereign
  skeleton smuggler sunken_crown temasek_guardian thousand_lamps toyol toyol_kingpin
  violet_whisper wilderness_warlord wildform_goblin
`);
layer(f.crystal,`
  midnight_mirror prism_keeper
`);
layer(f.feather,`
  asian_koel atlas_moth atlas_moth_empress batik_sunbird celadon_screech celestial_garuda chicken
  chinaberry_finch cloister_sentinel cloudspinner common_birdwing copper_kite crimson_sunbird
  dawncarver domelight_moth emberdust_moth emberwing_darter fenghuang foampath_plover
  gagak_hawker_boss galecrest_tern garuda_fledgling great_argus great_argus_monarch grey_heron
  hornbill house_crow id_barelang_kite id_bintan_lory id_ore_butterfly jago_rooster_king
  javan_myna kaya_moth kenyalang_ubin kingcup_sunbird kingfisher lantern_moth mangosteen_marshal
  milky_stork monsoon_herald monsoon_kite my_jetty_roller my_penumbral_moth my_perak_hornbill
  my_porcelain_myna needlewing_matriarch needlewing_moth nightferry_petrel orchid_duchess
  orchid_mirage orchid_veil ore_butterfly phoenix_chick pineveil_moth prism_owl rainbarrel_owlet
  red_junglefowl reedlight_owl reedpipe_owl ribbon_silk_moth rock_pigeon ruby_garuda
  runaway_cassowary saltglass_tern scarlet_darter sea_eagle_sovereign sentosa_peafowl seven_suns
  silverscript_moth spotted_wood_owl strawcap_owl sultan_of_figs sunrise_pitta the_garuda
  transit_lantern_moth typhoon_swallow ubin_bellbird watchtower_owl white_bellied_sea_eagle
  wild_hornet zenith_firebird
`);
layer(f.horn,`
  bakau_mud_lobster bluecoat_mantis blueglass_weevil bone_colossus brassclaw breakwater_shellback
  bronze_pistol_shrimp canopy_lantern canopy_lantern_beetle chainbreaker chilli_crab coconut_crab
  copperback_horseshoe coral_outrigger excavator_crab fiddler_crab forest_scorpion ghost_crab
  giant_clam giant_crab goldshell_lantern_beetle gong_shell_beetle hermit_crab horseshoe_crab
  id_pier_fiddler id_ropecutter ironroot_pangolin ironwood_borer jade_leaf_insect jungle_spider
  kelong_crab kelong_king_crab kelp_cavalier kilnback_beetle knobclaw_pistol_shrimp kopi_grinder
  kopitiam_cockroach kopitiam_roach_queen lair_canopy_lantern lantern_snail
  mangrove_fiddler_shrimp mosaic_shield_bug mosquito mud_crab mud_lobster my_slipway_lobster
  my_tidal_admiral orchard_stinkguard orchid_mantis paddy_locust pearl_pincer pinecone_knight
  porcelain_tide_queen praying_mantis reef_plateback rivet_claw sampan_fiddler sand_scorpion
  sand_scorpion_king seafoam_box_crab sergeant_ketam spider_queen sugarcane_chafer sunbutton_crab
  tarantula tilechip_crab tunnel_centipede violet_snapper_shrimp weaver_ant
`);
layer(f.leaf,`
  carnivorous_plant dancing_ixora dewdrop_paddler durian_behemoth ghost_gardenia hyacinth_tangle
  id_pitcher_maw id_rafflesia_matron laksa_leaf_oracle perfume_pitcher pitcher_plant radish_raider
  sky_lotus strangler_fig sundial_bloom supertree_vine wild_torch_ginger
`);
layer(f.metal,`
  beacon_keeper brass_widow cable_devourer drydock_colossus id_iron_magnet iron_rain railstorm
  titan_of_the_strait tuas_crane_colossus
`);
layer(f.scale,`
  abyssal_oarfish anchorback ancient_naga archerfish arowana_emperor banded_krait biawak_besar
  blacktea_terrapin breakwater_terrapin buaya_putih casuarina_coil censer_wyrm changeable_lizard
  chimney_wyrm cinnabar_kiln cinnamon_kukri cloud_koi cloudscale_viper cloudstep_tortoise
  comet_mane_drake coral_bannerfish crown_of_currents dragon_kiln_wyrm
  dragon_of_first_light drumroot_pangolin eclipse_hydra ember_thread eternal_wyrm
  fern_sail_lizard forest_drake glass_tide glasshouse_basilisk harbour_scat hawksbill_turtle
  id_reef_puffer id_siak_whiskers id_songket_weaver id_swamp_gavial id_welder_gecko inkpool_dragon
  jade_dragon kiln_dragonet king_cobra komodo_dragon krait_matriarch kusu_tortoise
  lair_jade_dragon lantern_maw lotus_ferryman mangrove_hydra mangrove_terrapin merlion_whelp
  monitor_lizard monsoon_weaver moonvine_empress moonwake_drake mossback mudskipper
  my_danga_jailer my_danga_skipper my_jetty_serpent my_jonker_pangolin my_tile_terrapin oarfish
  oriental_whip_snake pandan_gourami pangolin parade_midnight paradise_tree_snake
  pepper_vine_snake pepper_viper plankwalk_skink porcelain_krait reservoir_serpent
  reticulated_python rift_tyrant rift_wyvern rose_reef_turtle saffron_reliquary sailcloth_turtle
  saltwater_crocodile sea_snake sea_turtle shard_lancer shelter_gecko
  shipwake_trevally shore_pit_viper silk_of_night solstice_koi spitting_cobra spotted_seahorse
  squall_drake storm_drake sunken_sapphire sunlit_bronzeback sunstone_agama sunstripe_halfbeak
  tessera_gecko tideline_terrapin timah_drake todak todak_king toman_snakehead toman_tyrant
  ubin_quarry_python void_eel void_eel_leviathan void_jaws water_monitor watercress_terrapin
  wild_arowana zenith_long
`);
layer(f.skin,`
  bukit_brown_revenant id_furnace_rhino id_peat_elephant quarry_king spirit_of_badang
`);
layer(f.stone,`
  brickclay_golem cinder_effigy concrete_golem gravel_greeter id_bauxite_guard kiln_sentinel
  molten_golem mud_golem obsidian_smith rebar_golem rune_golem rust_golem saltbolt_golem
  sandcastle_golem slag_titan stone_golem summit_cairn ubin_stone_frog
`);
layer(f.wet,`
  bullfrog cauldron_toad coral_leviathan drainpipe_croaker dugong dusky_reef_squid estuarine_stingray
  hantu_air hantu_laut hungry_typhoon id_reef_dugong id_sekupang_ray id_spark_slug
  ink_emperor jade_bellkeeper kranji_bullfrog_emperor
  lemon_tree_frog longfin_reef_squid malayan_flying_frog
  mist_nozzle_sprite moss_cape_frog my_gold_frog my_mural_kraken nipa_drummer
  pinepool_toad pink_dolphin puddle_wisp
  reef_shark sentosa_megalodon sentosa_kraken stormglass_ray
  tideweaver transit_puddle_wisp typhoon_mother
`);
layer(gel,'swamp_slime slag_slime laksa_slime lumpur_slime moon_jellyfish box_jellyfish');
layer(f.paper,'paper_lantern_wisp');
layer(f.horn,'kunang_kunang');
layer(f.cloth,'wraith jungle_wraith');
// Self-coloured vapour has soft edges even in wet weather. Jewellery,
// eyes and individual sparks still carry their own material.
layer(f.matte,`
  hantu_raya keris_spirit minyak_shade penanggal rainwindow_spirit
  signal_box_ghost star_syrup_wisp thunderwindow_spirit typhoon_wisp will_o_wisp
`);
layer(f.wood,`
  ancient_tembusu banyan_matriarch banyan_wraith bellroot_warden casuarina_dryad nectar_shade
  strangler_fig_mother supertree_guardian tualang_treant twelve_oaks
`);
export function animalFinish(model,key) {
  return model.material||layers.get(model.form?.stock)||layers.get(key)||f.fur;
}
export const animalTrim=new Map([[0xffbb43,f.metal],[0xffbd32,f.metal],[0xffed95,f.metal],
  [0x985849,f.wet],[0xfffef0,f.wet],[0xfc9289,f.skin],[0xffebca,f.horn]]);

const supplies={
  metal:'coins bar nails gadget parts tool seal camp pinnacle ornament',
  wood:'log board furniture carved decoy bark',
  paper:'card fold kite sheet scroll',
  leather:'repair casket',
  leaf:'weed orchid durian bait wild seed pantry harvest joint catchmeal dish sweet dessert',
  wet:'dive lure resin brew',
  cloth:'thread gift',
  stone:'ore ash relic tile antique find bossrelic reclaimed',
  crystal:'bulb bottle glass beads cut crystal',
  horn:'pearl shell pottery coral',
};
const kinds=new Map(Object.entries(supplies).flatMap(([name,ids])=>ids.split(' ').map(id=>[id,f[name]])));
export function kitFinish(eq,p){
  if(p?.tome||p?.quiver||p?.box)return f.leather;
  if(eq.slot==='ring'||eq.slot==='amulet')return f.metal;
  if(eq.slot==='cape'||eq.family==='robes'||eq.family==='dancewear')return f.cloth;
  if(eq.slot==='weapon'){
    if(/bow|staff|wand|rod|pole|stick|club/.test(eq.weaponType))return f.wood;
    if(/whip|gloves|bag|book/.test(eq.weaponType))return f.leather;
    if(/fan|umbrella/.test(eq.weaponType))return f.cloth;
    return f.metal;
  }
  if(eq.family==='leather'||eq.family==='hide'||/leather|boots|hood|gloves|hide/.test(p?.base))return f.leather;
  return eq.family==='plate'||/helm|plate|armour|guard|leg|chain|shield|sallet|mail|boots/.test(p?.base)?f.metal:f.cloth;
}
export function finishItem(m,item,id,p,kind){
  m.material=item.equip?kitFinish(item.equip,p):item.roundKind?f.metal:kinds.get(kind)||f.matte;
  const palette=m.swatches=new Map(tailoring);
  if(p){
    palette.set(p.c,m.material);palette.set(p.edge,f.metal);palette.set(p.gem,f.crystal);
  }
}
