import { MONSOON_BOSSES } from './monsoonHunts.js';

// A relic is a guaranteed crafting ingredient, independent of equipment rolls.
// Use the boss ID rather than its position on the combat ladder.
const relics = {
  ubin_bellbird: ['Jetty chime', 'A little brass bell that rings twice for a passing bicycle.'],
  nipa_drummer: ['Nipa rain drum', 'The tiny drumskin tightens at the first hint of rain.'],
  pearl_pincer: ['Low-tide pearl', 'A rosy pearl held in a shell lined with sea glass.'],
  prism_keeper: ['Baylight prism', 'Light from the bay still splits into three colours inside it.'],
  sorghum_tusk: ['Amber grain sheaf', 'The golden stalks carry a faint scent of warm earth.'],
  laksa_leaf_oracle: ['Stormleaf sprig', 'Its curled leaves straighten when a shower is close.'],
  sunwheel_stag: ['Noonwheel', 'Each spoke traces the shadow of a different antler.'],
  ricecake_regent: ['Moon rabbit mould', 'A pastry stamp worn smooth by generations of rice growers.'],
  lotus_ferryman: ['Lotus passage token', 'A folded blossom that stays afloat even with a coin inside.'],
  orchid_veil: ['Orchid wing lace', 'Silken threads form an orchid pattern across the wings.'],
  reedlight_owl: ['Dusk reed lantern', 'A steady light shines through the woven reeds.'],
  glasshouse_basilisk: ['Hothouse scute', 'Glass-green armour still warm from the conservatory.'],
  iron_dune_jackal: ['Red dune lodestone', 'Fine iron sand ripples around its copper veins.'],
  pinecone_knight: ['Amethyst cone', 'Faceted scales lock together in a spiral.'],
  casuarina_coil: ['Whistling pine whorl', 'Air whistles through a loop of shed scales and needles.'],
  cinder_effigy: ['Kilnheart', 'Fired clay shelters a single ember that never cools.'],
  sunken_sapphire: ['Sapphire of the deep', 'A blue jewel with a dark slit that follows the tide.'],
  rattan_matron: ['Cradle knot', 'A nest of woven cane that tightens when pulled.'],
  mangosteen_marshal: ['Mangosteen coronet', 'A tiny purple crown with a green star at its centre.'],
  coral_outrigger: ['Reef sampan', 'A model boat with a branching coral mast.'],
  cable_devourer: ['Wharf coil', 'A knot of copper strands that hums at dusk.'],
  meranti_monarch: ['Meranti wingfruit', 'Five papery wings turn around a polished seed.'],
  typhoon_swallow: ['Thunder pinion', 'Blue barbs crackle with sparks from a passing storm.'],
  drydock_colossus: ['Shipwright’s pulley', 'A little bronze wheel from a long-retired crane.'],
  midnight_mirror: ['Midnight looking glass', 'A violet reflection lingers after the viewer turns away.'],
  cloister_sentinel: ['Owl roof tile', 'A terracotta owl keeps watch from a broken roof ridge.'],
  saffron_reliquary: ['Saffron seal', 'A square temple seal capped with a gilded shell.'],
  censer_wyrm: ['Verdigris incense cup', 'A thin tendril of sandalwood smoke curls over the lip.'],
  sundial_bloom: ['Daybreak dial', 'Copper petals catch the first light on the summit.'],
  zenith_long: ['Zenith starfall', 'A fallen star wrapped in the blue dragon’s last cloud.'],
};

export const MONSOON_RELICS = Object.fromEntries(MONSOON_BOSSES.map(({ id, name, level }) => {
  const [title, detail] = relics[id];
  return [`relic_${id}`, {
    name: title, icon: '💠', stackable: true, tags: ['ingredient'], value: 68 + 6 * level,
    examine: `${detail} Earned from ${name}. Use it at the crafting table to make Monsoon gear.`,
  }];
}));
