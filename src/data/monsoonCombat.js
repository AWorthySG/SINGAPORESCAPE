import { MONSOON_BOSSES } from './monsoonHunts.js';

// Each family has a recognisable dodge cue and carries ingredients from one
// workshop stream. The live encounter level sets which collection can drop.
function move(name, pattern, delay, material) {
  return { name, pattern, delay, material };
}
export const MONSOON_MOVES = {
  bird: move('Needle Beak', 'single', 3, 'herb'),
  owl: move('Silent Swoop', 'tracking', 5, 'fibre'),
  frog: move('Tongue Flick', 'single', 3, 'spice'),
  crab: move('Double Snap', 'blast', 4, 'filling'),
  beetle: move('Horn Toss', 'nova', 4, 'fibre'),
  moth: move('Powder Veil', 'nova', 4, 'herb'),
  snake: move('Coiled Spring', 'tracking', 5, 'spice'),
  dragon: move('Smoking Crater', 'blast', 4, 'spice'),
  golem: move('Fault Line', 'blast', 4, 'fibre'),
  flower: move('Pollen Burst', 'nova', 4, 'herb'),
  cat: move('Quiet Ambush', 'tracking', 5, 'filling'),
  boar: move('Tusk Charge', 'blast', 4, 'filling'),
  hare: move('Back Foot Kick', 'single', 3, 'herb'),
  bat: move('Echo Dive', 'tracking', 5, 'filling'),
  tortoise: move('Shell Spin', 'nova', 4, 'fibre'),
  wisp: move('Floating Spark', 'tracking', 5, 'spice'),
  fox: move('Running Pounce', 'blast', 4, 'spice'),
  deer: move('Hoof Tap', 'single', 3, 'filling'),
  lizard: move('Tail Flick', 'nova', 4, 'fibre'),
  fish: move('Water Jet', 'single', 3, 'herb'),
};

const strike = (mul, hits = 1, steal = 0) => ({ t: 'strike', mul, hits, steal });
const dot = (kind, per, ticks) => ({ t: 'dot', kind, per, ticks });
const opening = (ticks, damage) => ({ ticks, damage });
const cast = (name, castTicks, finalCastTicks) => ({
  name, type: 'cast', castTicks, finalCastTicks, opening: opening(9, 1.35),
});
const circle = (name, waves) => ({
  name, type: 'circle', waves, finalWaves: waves + 1, opening: opening(10, 1.4),
});
const adds = (name, id, n) => ({
  name, type: 'adds', id, n, addScale: n === 2 ? .32 : .25, opening: opening(8, 1.3),
});
const special = (name, desc, hazards, fx, mechanic) => ({ name, desc, hazards, fx, mechanic });

// The signature attack, its ground patterns and its counterplay stay together.
// The two registries below feed both combat and the Codex.
const SPECIALS = {
  ubin_bellbird: special('Bicycle Chorus', 'Two sharp notes strike in quick succession. Step across the path of the sound and leave the marked square.',
    ['line', 'blast'], [strike(.6, 2)], cast('Last Ferry Bell', 10, 8)),
  nipa_drummer: special('Boardwalk Beat', 'A low beat chills your feet. Stand close for the outer ripple, then move away from the drum.',
    ['ring', 'nova'], [strike(.9), dot('chill', .09, 3)], adds('Pond Chorus', 'lemon_tree_frog', 2)),
  pearl_pincer: special('Broken Necklace', 'A pinch draws blood. Watch for loose pearls landing around you and a claw on each side.',
    ['rain', 'twin'], [strike(1), dot('bleed', .1, 3)], circle('Pearl Shoals', 1)),
  prism_keeper: special('Split Spectrum', 'Three reflected beams draw a little life from each hit. Step diagonally out of the bright cross.',
    ['cross', 'line'], [strike(.46, 3, .15)], cast('Harbour Lights', 9, 7)),
  sorghum_tusk: special('Furrow Rush', 'A heavy charge scatters grain. Leave the marked furrow and weave between the falling seeds.',
    ['line', 'rain'], [strike(1.35)], adds('Grain Gatherers', 'sugarcane_chafer', 3)),
  laksa_leaf_oracle: special('Bitter Forecast', 'A cloud of fragrant leaves carries poison. Keep moving until the last rain cloud passes.',
    ['rain', 'chase'], [strike(.7), dot('poison', .12, 5)], circle('Rain Garden', 2)),
  sunwheel_stag: special('Turning Spokes', 'The blazing tips of the antlers strike twice. Move off the spokes and close in when the rim lights up.',
    ['cross', 'ring'], [strike(.54, 2), dot('burn', .1, 3)], cast('Solar Meridian', 9, 6)),
  ricecake_regent: special('Mortar Dance', 'Three stamps pound the rice. Back away from the rabbit and avoid the falling rice cakes.',
    ['nova', 'meteors'], [strike(.48, 3)], adds('Moonlit Bakers', 'radish_raider', 2)),
  lotus_ferryman: special('Canal Wake', 'The cold wake spreads along both banks. Walk between the waves and move away from the shell.',
    ['twin', 'nova'], [strike(.96), dot('chill', .12, 4)], circle('Floating Lotus Pads', 2)),
  orchid_veil: special('False Nectar', 'Two sips steal life. Wait out the falling petals beside the moth when the outer ring appears.',
    ['rain', 'ring'], [strike(.68, 2, .28)], adds('Silken Gardeners', 'blueglass_weevil', 3)),
  reedlight_owl: special('Dusk Fishing', 'A low sweep cuts through the reeds and leaves a bleeding wound. Dodge the moving lights before they meet.',
    ['chase', 'twin', 'line'], [strike(1.11), dot('bleed', .1, 4)], cast('Marsh Light', 8, 6)),
  glasshouse_basilisk: special('Greenhouse Glare', 'The lizard releases stored heat in a burning flash. Step off the marked panes and clear the hot glass around it.',
    ['cross', 'blast', 'nova'], [strike(.97), dot('burn', .13, 4)], circle('Coolhouse Mist', 2)),
  iron_dune_jackal: special('Rustwind Call', 'A pair of bites tears into your guard. Leave the ridge line before the dust settles and the ground gives way.',
    ['line', 'quake'], [strike(.59, 2), dot('bleed', .08, 4)], adds('Ridge Scouts', 'sunstone_agama', 2)),
  pinecone_knight: special('Cone Roller', 'A single crushing blow sends cones rolling down the path. Dodge across the path and watch the space on either side.',
    ['line', 'twin', 'chase'], [strike(1.58)], cast('Needle Salute', 8, 5)),
  casuarina_coil: special('Whistling Needles', 'Two fangs deliver a lasting poison. Stay inside the outer coil and dodge the needles that fall through the trees.',
    ['ring', 'rain', 'cross'], [strike(.49, 2), dot('poison', .11, 5)], adds('Pine Wardens', 'needle_roost_bat', 3)),
  cinder_effigy: special('Kiln Stamp', 'A burning footprint ignites the ground. Back out of the quake and keep clear of falling cinders.',
    ['quake', 'meteors', 'blast'], [strike(1.18), dot('burn', .1, 4)], circle('Unfired Clay', 2)),
  sunken_sapphire: special('Deepwater Glint', 'A beam from the deep chills you in two pulses. Step across the ray and watch for surf on both sides.',
    ['line', 'rain', 'twin'], [strike(.57, 2), dot('chill', .12, 4)], cast('Reef Eclipse', 8, 5)),
  rattan_matron: special('Briar Cradle', 'Three swipes draw blood. Leave the tangle of canes and keep walking while the knots close in.',
    ['cross', 'chase', 'nova'], [strike(.38, 3), dot('bleed', .12, 4)], circle('Woven Shelter', 2)),
  mangosteen_marshal: special('Orchard Parade', 'A volley of four bites steals life. Watch for the march down the centre, then step between the seeds.',
    ['line', 'meteors', 'rain'], [strike(.39, 4, .22)], adds('Fruit Patrol', 'lychee_glider', 3)),
  coral_outrigger: special('Twin Hulls', 'Two enormous pincers strike together. Break away from the hull and leave the marked ground before the next wave.',
    ['twin', 'quake', 'blast'], [strike(.82, 2)], cast('Reef Crossing', 7, 5)),
  cable_devourer: special('Live Current', 'Sparks jump twice along the wharf and leave a burn. Cut diagonally off the cable junction and keep ahead of the arc.',
    ['cross', 'chase', 'line'], [strike(.65, 2), dot('burn', .11, 3)], circle('Insulated Platforms', 2)),
  meranti_monarch: special('Turning Canopy', 'Sharp leaves open a lasting cut. Stand under the crown for the outer spiral and back away when the trunk shakes.',
    ['ring', 'rain', 'quake'], [strike(1.14), dot('bleed', .1, 6)], adds('Timber Menders', 'ironwood_borer', 3)),
  typhoon_swallow: special('Storm Passage', 'Three cold gusts sweep the Rift. Keep moving across the wind lane and between the showers.',
    ['line', 'rain', 'chase'], [strike(.42, 3), dot('chill', .12, 4)], cast('Rolling Thunder', 7, 5)),
  drydock_colossus: special('Gantry Fall', 'A heavy hook crashes down. Watch for swinging cranes on either side of you and step outside the landing zone.',
    ['twin', 'meteors', 'quake'], [strike(1.78)], adds('Dock Fitters', 'saltbolt_golem', 2)),
  midnight_mirror: special('Borrowed Faces', 'Four reflections feed on your life. Pass between the paired images and outrun the following shards.',
    ['twin', 'cross', 'chase'], [strike(.42, 4, .25)], circle('Unbroken Panes', 3)),
  cloister_sentinel: special('Empty Perches', 'A swoop from each end of the roof opens a wound. Dodge the crossed shadows and tiles falling from the eaves.',
    ['cross', 'meteors', 'line'], [strike(.7, 2), dot('bleed', .1, 4)], cast('Evening Roll Call', 7, 5)),
  saffron_reliquary: special('Unsealed Vault', 'Bitter fumes pour from the shell. Move away from the first cloud and step inside the outer seal.',
    ['nova', 'ring', 'cross', 'rain'], [strike(.99), dot('poison', .13, 6)], adds('Courtyard Custodians', 'tessera_gecko', 3)),
  censer_wyrm: special('Sandalwood Spiral', 'Three bronze coils tighten in a burst of flame. Stay ahead of the moving smoke and step between the falling embers.',
    ['chase', 'ring', 'meteors', 'line'], [strike(.44, 3), dot('burn', .1, 5)], circle('Bronze Incense Bowls', 3)),
  sundial_bloom: special('Last Light', 'A searing beam burns long after sunset. Leave the shadow line and the ground around the flower.',
    ['line', 'cross', 'nova', 'quake'], [strike(1.28), dot('burn', .11, 5)], cast('Twelfth Hour', 7, 4)),
  zenith_long: special('Monsoon of Stars', 'Four icy streaks cross the summit. Step between falling stars and follow the clear ground inward as the sky closes.',
    ['meteors', 'rain', 'chase', 'ring'], [strike(.35, 4), dot('chill', .12, 5)], circle('Eye of the Zenith', 3)),
};

export const MONSOON_ABILITIES = {};
export const MONSOON_MECHANICS = {};
for (const { id, color } of MONSOON_BOSSES) {
  const { mechanic, ...ability } = SPECIALS[id];
  MONSOON_ABILITIES[id] = { ...ability, color };
  MONSOON_MECHANICS[id] = mechanic;
}
