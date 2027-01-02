// These bonuses belong to a particular opponent. Nothing carries over to a
// fresh spawn or another enemy. HP conditions use the boss's HP before a hit.
const high = npc => npc.hp > npc.maxHp * .5;
const low = npc => npc.hp <= npc.maxHp * .4;
const near = (npc, player) => Math.max(Math.abs(npc.x - player.x), Math.abs(npc.y - player.y)) <= 1;
const power = { damage: 4, text: '+4% direct damage' };
const rush = { damage: 7, condition: 'hp', when: high, text: '+7% direct damage above 50% boss HP' };
const finish = { damage: 9, condition: 'hp', when: low, text: '+9% direct damage at 40% boss HP or less' };
const inside = { damage: 6, condition: 'distance', when: near, text: '+6% direct damage within 1 tile' };
const range = { damage: 8, condition: 'distance', when: (npc, player) => !near(npc, player), text: '+8% direct damage from 2+ tiles' };
const stun = { damage: 12, condition: 'stagger', when: npc => npc.stunTicks > 0, text: '+12% direct damage while the boss is staggered' };
const pierce = { pierce: 5, text: '+5% armour pierce' };
const guard = { reduction: 7, text: '−7% damage from blows' };
const tire = { reduction: 12, condition: 'hp', when: high, text: '−12% damage from blows above 50% boss HP' };
const fade = { reduction: 14, condition: 'hp', when: low, text: '−14% damage from blows at 40% boss HP or less' };
const shield = { reduction: 24, charges: 2, text: '−24% damage from the next 2 blows' };

// Summit breaks reward timing around the middle and closing phases,
// or staying within reach of the boss after damaging its weapon.
const fracture = { pierce: 8, condition: 'hp', when: high, text: '+8% armour pierce above 50% boss HP' };
const pressure = { damage: 10, condition: 'hp', when: npc => npc.hp > npc.maxHp * .25 && npc.hp <= npc.maxHp * .75,
  text: '+10% direct damage above 25% and up to 75% boss HP' };
const clinch = { reduction: 11, condition: 'distance', when: near, text: '−11% damage from blows within 1 tile' };
const finale = { damage: 14, condition: 'hp', when: npc => npc.hp <= npc.maxHp * .2, text: '+14% direct damage at 20% boss HP or less' };

// Armour, weapon, special source, then the alternate source at the field
// lair. The choice of first break matters. A rush rewards an early break,
// a shield softens two blows, and a stagger bonus pairs with Off balance.
const bonuses = {
  // Heavy shells, plating and mineral hides
  chilli_crab: [pierce, shield, rush, range],
  porcelain_tide_queen: [pierce, shield, finish, stun],
  drydock_colossus: [pierce, shield, inside],
  timah_drake: [pierce, stun, inside, range],
  bone_colossus: [pierce, stun, fade, finish],
  molten_golem: [pierce, stun, power, shield],
  cinder_effigy: [pierce, stun, rush],
  rune_golem: [pierce, guard, rush, shield],
  kelong_king_crab: [pierce, guard, range, fade],
  sergeant_ketam: [pierce, guard, stun, power],
  sand_scorpion_king: [pierce, inside, finish, guard],
  bakau_mud_lobster: [pierce, inside, rush, shield],
  tuas_crane_colossus: [pierce, range, stun, tire],
  slag_titan: [pierce, range, finish, inside],
  coral_leviathan: [pierce, fade, range, power],
  spirit_of_badang: [pierce, fade, stun, shield],
  kusu_tortoise: [pierce, tire, power, stun],
  breakwater_terrapin: [pierce, tire, guard, range],
  iron_dune_jackal: [pierce, tire, finish],
  bandit_kingpin: [pierce, power, guard, shield],
  wilderness_warlord: [pierce, power, inside, range],
  jasper_dharma: [pierce, finish, shield, guard],
  cloister_sentinel: [pierce, finish, range],
  coral_outrigger: [pierce, rush, guard],
  censer_wyrm: [pierce, rush, power],
  // Pelt, leather and flexible scales
  boar_king: [finish, stun, fade, inside],
  kranji_buffalo_king: [finish, stun, shield, guard],
  coney_behemoth: [finish, guard, inside, stun],
  sorghum_tusk: [finish, guard, tire],
  demon_lord: [finish, fade, power, rush],
  rift_tyrant: [finish, fade, pierce, guard],
  shadow_panther: [finish, inside, range, fade],
  night_safari_tiger: [finish, inside, shield, power],
  jenglot_sovereign: [finish, tire, fade, stun],
  sentosa_megalodon: [finish, range, inside, shield],
  ubin_quarry_python: [finish, shield, pierce, stun],
  krait_matriarch: [finish, shield, fade, inside],
  casuarina_coil: [finish, shield, range],
  glasshouse_basilisk: [finish, range, rush],
  mangosteen_marshal: [finish, inside, stun],
  harimau_jadian: [inside, guard, finish, rush],
  buaya_putih: [inside, guard, shield, range],
  biawak_besar: [inside, shield, stun, range],
  macaque_alpha: [inside, stun, rush, finish],
  jago_rooster_king: [inside, tire, guard, shield],
  datin_berang: [inside, tire, range, rush],
  kranji_bullfrog_emperor: [inside, range, guard, fade],
  ubin_stone_frog: [inside, range, stun, pierce],
  toman_tyrant: [inside, finish, shield, fade],
  sultan_of_figs: [inside, fade, power, rush],
  jade_moon_hare: [inside, stun, shield, guard],
  ricecake_regent: [inside, stun, pierce],
  rattan_matron: [inside, fade, finish],
  parade_aurora: [inside, shield, power],
  // Water, sky and winged hunters
  reservoir_serpent: [range, shield, finish, inside],
  mangrove_hydra: [range, shield, stun, fade],
  sentosa_kraken: [range, guard, inside, power],
  abyssal_oarfish: [range, guard, rush, finish],
  void_eel_leviathan: [range, fade, power, stun],
  arowana_emperor: [range, tire, rush, inside],
  todak_king: [range, rush, finish, guard],
  merlion: [range, inside, guard, stun],
  the_garuda: [range, inside, power, rush],
  sea_eagle_sovereign: [range, stun, shield, tire],
  great_argus_monarch: [range, stun, power, finish],
  kenyalang_ubin: [range, tire, shield, power],
  atlas_moth_empress: [range, power, guard, tire],
  monsoon_weaver: [range, fade, shield, rush],
  monsoon_kite: [range, finish, pierce, fade],
  typhoon_swallow: [range, rush, shield],
  ubin_bellbird: [range, tire, stun],
  reedlight_owl: [range, finish, inside],
  sunken_sapphire: [range, guard, pierce],
  orchid_veil: [range, power, inside],
  zenith_long: [range, finish, power],
  // Fragile coverings, shields and spectral forms
  changi_phantom: [rush, shield, guard, range],
  pulau_hantu_djinn: [rush, shield, finish, fade],
  hungry_ghost_king: [rush, fade, finish, shield],
  hantu_tinggi: [rush, range, guard, stun],
  langsuir_matriarch: [rush, range, finish, inside],
  bunian_queen: [rush, tire, power, fade],
  punggol_lantern_spirit: [rush, stun, power, shield],
  toyol_kingpin: [rush, guard, inside, finish],
  orang_minyak: [rush, inside, range, tire],
  shadow_sovereign: [rush, inside, fade, pierce],
  gagak_hawker_boss: [rush, power, guard, shield],
  duyung_queen: [rush, guard, range, tire],
  typhoon_mother: [rush, fade, power, range],
  midnight_mirror: [rush, shield, stun],
  prism_keeper: [rush, stun, range],
  parade_marzipan: [rush, guard, power],
  // Bark, fruit, nest and hive defences
  durian_behemoth: [guard, inside, finish, power],
  ancient_tembusu: [guard, stun, fade, pierce],
  tualang_treant: [guard, stun, rush, shield],
  supertree_guardian: [guard, range, power, fade],
  strangler_fig_mother: [guard, range, stun, finish],
  bellroot_warden: [guard, tire, pierce, shield],
  spider_queen: [guard, shield, range, fade],
  kopitiam_roach_queen: [guard, shield, rush, finish],
  needlewing_matriarch: [guard, fade, range, power],
  canopy_lantern: [guard, inside, rush, range],
  nipa_drummer: [guard, range, rush],
  laksa_leaf_oracle: [guard, tire, power],
  pinecone_knight: [guard, shield, stun],
  meranti_monarch: [guard, stun, power],
  sundial_bloom: [guard, tire, rush],
  lotus_ferryman: [guard, fade, inside],
  // Royal regalia, charms and weapons
  goblin_warchief: [shield, inside, rush, power],
  bedok_bandit_lord: [shield, inside, guard, range],
  bukit_brown_revenant: [shield, fade, pierce, finish],
  drowned_admiral: [shield, guard, range, tire],
  jembalang_lord: [shield, stun, fade, pierce],
  pearl_pincer: [shield, inside, finish],
  saffron_reliquary: [shield, guard, power],
  parade_clockwork: [shield, stun, rush],
  celestial_garuda: [power, inside, guard, range],
  dragon_kiln_wyrm: [power, shield, rush, range],
  eternal_wyrm: [power, stun, finish, shield],
  lion_of_light: [power, guard, inside, fade],
  singa_of_temasek: [power, inside, stun, rush],
  jade_dragon: [power, fade, shield, range],
  nian_beast: [power, tire, rush, guard],
  fenghuang: [power, fade, finish, stun],
  eclipse_archivist: [power, range, guard, finish],
  moonvine_empress: [power, guard, range, finish],
  sunwheel_stag: [power, stun, rush],
  cable_devourer: [power, shield, stun],
  parade_midnight: [power, stun, guard],

  // Summit hunts, in ladder order. These have no alternate lairs.
  granite_tusker: [fracture, clinch, stun],
  kelp_cavalier: [guard, pressure, inside],
  orchid_mirage: [range, shield, pressure],
  monsoon_herald: [rush, tire, finale],
  banyan_matriarch: [pressure, stun, fade],
  pepper_viper: [inside, clinch, finish],
  harvest_moon: [shield, stun, pressure],
  glass_tide: [fracture, guard, range],
  ashen_huntsman: [finish, stun, clinch],
  railstorm: [pierce, pressure, tire],
  rain_tree_stag: [pressure, inside, shield],
  moonlit_siren: [range, fade, finale],
  obsidian_smith: [fracture, stun, pressure],
  brass_widow: [pierce, clinch, rush],
  hungry_typhoon: [rush, range, pressure],
  beacon_keeper: [guard, tire, finale],
  quarry_king: [shield, pressure, stun],
  ink_emperor: [pressure, clinch, range],
  twelve_oaks: [fracture, shield, finish],
  titan_of_the_strait: [pierce, stun, finale],
  eclipse_hydra: [pressure, range, fade],
  sunken_crown: [guard, clinch, finish],
  ruby_garuda: [range, pressure, stun],
  last_astrologer: [fracture, range, finale],
  void_jaws: [finish, clinch, pressure],
  thousand_lamps: [rush, shield, finale],
  seven_suns: [pressure, stun, finale],
  starfall_lion: [power, clinch, stun],
  keeper_of_midnight: [shield, range, finale],
  dragon_of_first_light: [fracture, pressure, finale],
};

export function bossPartBonuses(id, def) {
  if (!def?.boss || def.champion) return null;
  const row = bonuses[def.fieldParent || id];
  if (!row) return null;
  return [row[0], row[1], def.fieldParent ? row[3] ?? row[2] : row[2]];
}
