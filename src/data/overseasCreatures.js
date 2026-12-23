// Overseas encounters have their own identities, even when a raid scales
// the same creature to the visitor's equipment. Levels here are combat levels.
const animal = (name, sprite, color, level, lore) => ({ name, sprite, color, level, lore });
const boss = (name, sprite, color, level, lore, move, hazards, fx, prize) => ({
  ...animal(name, sprite, color, level, lore), boss: true, prize,
  ability: { name: move, desc: lore, color, hazards, fx },
});
const strike = (mul, hits = 1) => ({ t: 'strike', mul, hits });
const dot = (kind, ticks = 3) => ({ t: 'dot', kind, per: .12, ticks });

function district(country, zone, residents) {
  return Object.fromEntries(Object.entries(residents).map(([id, def]) => [id, {
    ...def, country, zone, art: 'assets/creatures/overseas/' + id + '.webp',
  }]));
}

export const OVERSEAS_CREATURES = {
  ...district('Malaysia', 'Johor Bahru', {
    my_bakery_binturong: animal('Bakery Binturong', 'beast', '#856e62', 3,
      'Every whisker is dusted with flour. The last loaf is tucked under its tail.'),
    my_danga_skipper: animal('Danga Mudskipper', 'seacreature', '#48b3ab', 8,
      'It raises an orange sail before leaping across the mudflats of Danga Bay.'),
    my_gambier_sultan: boss('Gambier Sultan', 'beast', '#f8ad4d', 15,
      'The gold leaves on this tiger’s crown rustle before a double swipe. Step away from its paws.',
      'Gambier claws', ['nova', 'line'], [strike(.56, 2)], 'sapphire'),
    my_slipway_lobster: boss('Slipway Lobster', 'crab', '#ee7154', 78,
      'Two pincers snap shut on either side of the slipway. Stay between the rope marks.',
      'Slipway vice', ['twin', 'cross'], [strike(.71, 2)], 'emerald'),
    my_danga_jailer: boss('Danga Jailer', 'reptile', '#9bc366', 240,
      'The crocodile drags you in on a copper chain. Cut across its path before it bites.',
      'Causeway chains', ['line', 'ring', 'chase'], [{ t: 'pull' }, strike(1.3)], 'diamond'),
  }),
  ...district('Malaysia', 'Melaka', {
    my_bell_civet: animal('Bell Thief Civet', 'beast', '#d6a06c', 6,
      'You can hear it coming from the other end of Jonker Street. Three trishaw bells are still ringing.'),
    my_porcelain_myna: animal('Porcelain Myna', 'fowl', '#7ba9df', 13,
      'The blue flowers on its wings match a set of bowls in the night market.'),
    my_jonker_pangolin: boss('Jonker Pangolin', 'beast', '#ea7054', 32,
      'The pangolin rolls through the night market. Step out of its lane and watch for falling tiles.',
      'Lantern roll', ['line', 'rain'], [strike(1.28)], 'emerald'),
    my_bastion_bull: boss('Bastion Bull', 'beast', '#c98061', 120,
      'The bells rouse a stone gaur from the old walls. Move clear of its horns when the ground cracks.',
      'Fortress charge', ['line', 'quake'], [strike(1.62)], 'ruby'),
    my_tidal_admiral: boss('Tidal Admiral', 'crab', '#77bce8', 480,
      'The admiral fires cold shot from both cannon claws. Keep moving as the shells land.',
      'Tidal broadside', ['twin', 'meteors', 'blast'], [strike(.58, 2), dot('chill')], 'pearl'),
  }),
  ...district('Malaysia', 'George Town', {
    my_paint_langur: animal('Mural Langur', 'primate', '#697793', 9,
      'A pale ring around each eye and a green brush behind one ear. Its tiny handprints cover the jetty.'),
    my_nutmeg_glider: animal('Nutmeg Glider', 'rodent', '#c8754b', 22,
      'This flying squirrel hides nutmegs in the rafters above the five-foot way.'),
    my_jetty_serpent: boss('Jetty Serpent', 'serpent', '#85d48b', 52,
      'A green viper strikes from the jetty rail, leaving a short trail of venom. Sidestep the bite.',
      'Pier fang', ['line', 'blast'], [strike(.97), dot('poison')], 'ruby'),
    my_penumbral_moth: boss('Lantern Moth Matron', 'insect', '#ce86ec', 180,
      'Its wings shed hot dust from the lights along the Esplanade. Slip between the glowing marks.',
      'Lamp dust', ['rain', 'ring'], [strike(.52, 2), dot('burn')], 'diamond'),
    my_mural_kraken: boss('Mural Kraken', 'seacreature', '#748ff4', 810,
      'The cuttlefish paints a copy of your last step. Keep moving as each brushstroke follows you.',
      'Mirror mural', ['chase', 'cross', 'twin'], [strike(.53, 3)], 'celestial_crystal'),
  }),
  ...district('Indonesia', 'Batam', {
    id_spark_slug: animal('Spark Slug', 'slime', '#ffda5d', 4,
      'A tiny arc of electricity jumps between its wire feelers. It chews through signal cables at night.'),
    id_sekupang_ray: animal('Sekupang Ray', 'seacreature', '#67cfea', 10,
      'Blue spots ripple along its wings like the lights of passing ferries.'),
    id_barelang_kite: boss('Barelang Kite', 'fowl', '#e48a50', 18,
      'The kite dives from a suspension cable. Cross its flight path before the second pass.',
      'Cable dive', ['line', 'twin'], [strike(.61, 2)], 'sapphire'),
    id_furnace_rhino: boss('Furnace Rhino', 'beast', '#ff803c', 86,
      'The furnace on its back scatters hot slag. Step away when molten plates begin to glow.',
      'Slag stampede', ['nova', 'meteors'], [strike(1.12), dot('burn')], 'ruby'),
    id_iron_magnet: boss('Iron Maw', 'seacreature', '#86bef3', 275,
      'A shipyard magnet in this shark’s jaws draws you into a shower of bolts. Move as soon as you land.',
      'Magnetic downpour', ['rain', 'line', 'nova'], [{ t: 'pull' }, strike(.67, 2)], 'diamond'),
  }),
  ...district('Indonesia', 'Tanjung Pinang', {
    id_pier_fiddler: animal('Pier Fiddler', 'crab', '#eb6558', 7,
      'One enormous red claw waves above the landing, ordering fishing boats away.'),
    id_bintan_lory: animal('Bintan Lory', 'fowl', '#9ed55f', 15,
      'A scarlet parrot that has learnt the boatswain’s whistle a little too well.'),
    id_reef_dugong: boss('Reef Dugong', 'seacreature', '#75ccbd', 38,
      'A sweep of its tail churns the seagrass into a ring. Stay close until the water settles.',
      'Meadow wake', ['ring', 'twin'], [strike(1.33)], 'pearl'),
    id_ropecutter: boss('Rope Cutter', 'crab', '#76e2de', 135,
      'A mantis shrimp slices straight through mooring ropes. Move sideways and mind the bleeding cuts.',
      'Cable shears', ['cross', 'line'], [strike(.57, 2), dot('bleed')], 'diamond'),
    id_tide_oracle: boss('Tide Oracle', 'seacreature', '#c19bec', 525,
      'Its shell flashes three times before a barrage of pearls. Watch both sides of the reef.',
      'Three-shell shuffle', ['twin', 'ring', 'blast'], [strike(.52, 3)], 'pearl'),
  }),
  ...district('Indonesia', 'Pekanbaru', {
    id_sago_boar: animal('Sago Boar', 'beast', '#ad8258', 12,
      'This boar wears a fan of sago leaves. Its tusks leave furrows along the river road.'),
    id_siak_whiskers: animal('Siak Whiskers', 'seacreature', '#83adcc', 26,
      'A silver catfish with whiskers long enough to trip a ferryman.'),
    id_rattan_bear: boss('Rattan Bear', 'beast', '#e8a953', 58,
      'This sun bear lands a heavy paw on the riverbank. Run clear when the rattan armour rattles.',
      'Basket breaker', ['quake', 'nova'], [strike(1.48)], 'ruby'),
    id_ferry_drummer: boss('Ferry Drummer', 'primate', '#d5a578', 198,
      'A siamang pounds the ferry drum in quick triplets. Dodge the ripples between beats.',
      'False departure', ['cross', 'ring', 'rain'], [strike(.48, 3)], 'diamond'),
    id_songket_weaver: boss('Songket Weaver', 'drake', '#54d6a5', 930,
      'This river dragon draws threads of gold across the quay. Slip between the crossing strands.',
      'Songket undertow', ['cross', 'chase', 'ring'], [strike(.67, 2), dot('bleed')], 'celestial_crystal'),
  }),

  // The distant outposts keep their endgame difficulty. Their crests and
  // workshop materials are separate from the town raid reward pool.
  ...district('Malaysia', 'Perak Highlands', {
    my_perak_hornbill: boss('Perak Hornbill', 'fowl', '#ffb03f', 27000,
      'A ruby casque splits the cloud above Perak. Run across the dive and avoid the shower of quills.',
      'Casque tempest', ['line', 'rain', 'chase'], [strike(.45, 3), dot('bleed')], 'aurora_prism'),
  }),
  ...district('Malaysia', 'Titiwangsa Ridge', {
    my_cloud_leopard: boss('Cloud Leopard', 'beast', '#a8c9ec', 10000,
      'A spotted shadow vanishes into mist before pouncing. Step away as it reappears.',
      'Mist ambush', ['blast', 'twin', 'nova'], [{ t: 'blink' }, strike(.75, 2)], 'eclipse_shard'),
  }),
  ...district('Malaysia', 'Endau Forest', {
    my_endau_tapir: boss('Endau Tapir', 'beast', '#e798d5', 16000,
      'Orchids open along its mane. Dodge the clouds of pollen and their lingering poison.',
      'Orchid deluge', ['rain', 'ring', 'meteors'], [strike(1.1), dot('poison', 5)], 'verdant_resin'),
  }),
  ...district('Indonesia', 'Siak Wetlands', {
    id_swamp_gavial: boss('Swamp Gavial', 'reptile', '#89ce7a', 17500,
      'A long snout breaks the surface between lotus pads. Move sideways to avoid the rolling jaws.',
      'Lotus death roll', ['line', 'cross', 'quake'], [strike(.72, 2), dot('bleed')], 'tempest_pearl'),
  }),
  ...district('Indonesia', 'Bintan Highlands', {
    id_bauxite_guard: boss('Bauxite Guard', 'turtle', '#ed8456', 87000,
      'Crystals erupt from a shell of red ore. Watch for molten rock after the first impact.',
      'Bauxite eruption', ['quake', 'meteors', 'chase'], [strike(1.32), dot('burn', 4)], 'sunstone_heart'),
  }),
  ...district('Indonesia', 'Riau Lowlands', {
    id_rafflesia_matron: boss('Rafflesia Matron', 'plant', '#f27575', 13000,
      'The petals fold into a trap. Run across the creeping vines before the flower drains your life.',
      'Petal snare', ['cross', 'nova', 'chase'], [{ t: 'strike', mul: 1.45, steal: .24 }], 'verdant_resin'),
  }),
};
