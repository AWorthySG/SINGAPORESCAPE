// Orchid Breeding: grow orchids in pots at an orchid house, cut their sprays
// when they bloom, and cross two blooming orchids to breed named hybrids for
// the Orchid Registry (the orchid is Singapore's national flower; the hybrids'
// names are made up, after places and things, never people).
//
//   Potting    put a seedling in an empty pot (a few ticks' work). It grows on
//              its own clock, as a farm patch does, and blooms.
//   Cutting    cut a blooming orchid's sprays (a few ticks' work): the flowers
//              for the shops, Textile Arts' dye bath and your home, and now
//              and then a keiki (a baby plant) to pot again.
//   Crossing   two orchids blooming in the same house whose kinds make a hybrid:
//              pollinate one with the other (a few ticks' work) for hybrid
//              seedlings. A hybrid's first cut registers it, once: the Orchid
//              Registry is a Collection log page, with its own title.
//
// Where: the Botanic orchid house in Bukit Timah, near the start (8 pots), and
// a shade-house beside your kampong home that you build with Construction (2
// to 8 pots). Species seedlings are sold at the farm shops; a registered
// hybrid's seedlings at the orchid house's nursery. The rules live in
// src/game/orchids.js; items.js, objects.js and the shops read the tables here.

// ---------------- The orchids ----------------
// [id, name, level, grow (ticks), xp (one pot's cycle, before the level's
//  multiple, ORCHID_XP_MULT in game/orchids.js), sprays [min, max], value (a
//  spray), petal colour, lip colour, parents (a hybrid), examine]
// Species first came from the forest and the gardens; the hybrids sit between
// them on the ladder, each bred from two kinds below it. Grow times lengthen
// slowly up the ladder; an hour at an orchid house is set by the XP multiple
// (fitted, tools/balance/orchidxp.mjs), not by these numbers alone.
const KINDS = [
  ['pigeon_orchid', 'Pigeon orchid', 1, 50, 40, [1, 2], 6, '#f6f2fa', '#f2d45c', null, 'Little white flowers that all open on the same morning, after a cool rainy night.'],
  ['bamboo_orchid', 'Bamboo orchid', 5, 52, 46, [1, 2], 9, '#e8a8d8', '#b04a8a', null, 'Tall, reed-like stems with lilac flowers. It loves the sun.'],
  ['kampong_sunrise', 'Kampong Sunrise', 10, 54, 54, [1, 2], 14, '#f8c8a0', '#e87a4a', ['pigeon_orchid', 'bamboo_orchid'], 'A hybrid the colour of the sky over the kampong at dawn.'],
  ['spider_orchid', 'Spider orchid', 15, 55, 62, [1, 2], 18, '#f2d06a', '#8a3a3a', null, 'Long, spidery petals, yellow with maroon spots.'],
  ['dancing_lady', 'Dancing lady', 22, 57, 72, [1, 3], 24, '#f8de4a', '#c88a1a', null, 'Sprays of small yellow flowers that seem to twirl in the breeze. They make a bright dye.'],
  ['kopi_blush', 'Kopi Blush', 28, 58, 82, [1, 3], 32, '#d8a070', '#8a4a2a', ['spider_orchid', 'dancing_lady'], 'A milky-brown hybrid, like a good cup of kopi.'],
  ['moth_orchid', 'Moth orchid', 35, 60, 94, [1, 3], 42, '#fbe8f2', '#d85a9a', null, 'Broad round petals that look like moths resting on a stem.'],
  ['pandan_dream', 'Pandan Dream', 42, 61, 106, [1, 3], 54, '#c8e8a0', '#5a9a4a', ['moth_orchid', 'bamboo_orchid'], 'A soft green hybrid that smells faintly sweet.'],
  ['tiger_orchid', 'Tiger orchid', 50, 63, 120, [2, 3], 68, '#f0c040', '#7a4a1a', null, 'The biggest orchid of all: golden petals striped like a tiger.'],
  ['blue_vanda', 'Blue vanda', 60, 65, 138, [2, 3], 86, '#8a9ae8', '#4a4aa8', null, 'A vanda of the deepest blue, with a chequered pattern on its petals.'],
  ['peranakan_jewel', 'Peranakan Jewel', 70, 66, 156, [2, 3], 108, '#e888b8', '#3aa0a0', ['blue_vanda', 'moth_orchid'], 'Pink and jade together, like a Peranakan tile.'],
  ['slipper_orchid', 'Slipper orchid', 80, 68, 176, [2, 3], 134, '#c8b07a', '#7a5a3a', null, 'Its lip is a little pouch, like a slipper. Slow, patient and lovely.'],
  ['monsoon_lace', 'Monsoon Lace', 90, 70, 196, [2, 3], 162, '#d0d8f0', '#6a7ab0', ['slipper_orchid', 'tiger_orchid'], 'Frilled grey-blue petals, like rain clouds over the sea.'],
  ['foxtail_orchid', 'Fox-tail orchid', 99, 72, 218, [2, 4], 196, '#f4b8d0', '#c04a7a', null, 'A long drooping spray of pink flowers, like a fox\'s tail.'],
  // ---- Endgame orchids (Orchid Breeding 110-700) ----
  ['straits_dawn', 'Straits Dawn', 110, 74, 246, [2, 4], 240, '#f8d8a8', '#e86a5a', ['foxtail_orchid', 'blue_vanda'], 'Peach petals with a coral lip: sunrise over the Straits.'],
  ['moonlit_vanda', 'Moonlit vanda', 125, 77, 280, [2, 4], 300, '#d8d8f8', '#8a8ad8', null, 'A pale vanda that seems to glow on a clear night.'],
  ['lantern_glow', 'Lantern Glow', 145, 80, 326, [2, 4], 380, '#f8a858', '#d84a3a', ['moonlit_vanda', 'peranakan_jewel'], 'Warm orange flowers, round as festival lanterns.'],
  ['starfall_orchid', 'Starfall orchid', 170, 84, 384, [2, 4], 480, '#f8f0c0', '#e8b84a', null, 'Tiny star-shaped flowers that open a few at a time, like falling stars.'],
  ['garden_city_star', 'Garden City Star', 200, 88, 456, [2, 4], 620, '#a8e8c8', '#f8e87a', ['starfall_orchid', 'moonlit_vanda'], 'A green-and-gold hybrid, as bright as the city in a garden.'],
  ['jade_orchid', 'Jade orchid', 230, 92, 530, [2, 4], 780, '#8ad0a8', '#2a8a6a', null, 'Cool green petals, smooth as polished jade.'],
  ['rain_tree_song', 'Rain Tree Song', 270, 97, 630, [2, 4], 1000, '#c8e0b0', '#7a9a5a', ['jade_orchid', 'monsoon_lace'], 'Soft green flowers that rustle like rain-tree leaves.'],
  ['rift_orchid', 'Rift orchid', 320, 103, 760, [3, 4], 1300, '#c8a0e8', '#6a3aa8', null, 'A violet orchid that grows where the Rift\'s light falls.'],
  ['harbour_lights', 'Harbour Lights', 380, 110, 920, [3, 4], 1700, '#a8c8f8', '#f8d84a', ['rift_orchid', 'straits_dawn'], 'Blue petals dotted with gold, like ships\' lights on the harbour.'],
  ['eternal_orchid', 'Eternal orchid', 450, 118, 1120, [3, 5], 2200, '#fff8e8', '#e8c860', null, 'An orchid that never seems to fade. The old growers say it blooms for luck.'],
  ['temasek_gold', 'Temasek Gold', 500, 124, 1260, [3, 5], 2600, '#f8d860', '#c87a1a', ['eternal_orchid', 'garden_city_star'], 'Rich gold petals, for the old name of the island.'],
  ['evergreen_isle', 'Evergreen Isle', 700, 140, 1800, [3, 5], 4000, '#d8f8c8', '#4aa86a', ['eternal_orchid', 'temasek_gold'], 'Every green of the island in one flower. The registry\'s crowning hybrid.'],
];

export const ORCHIDS = KINDS.map(([id, name, level, grow, xp, sprays, value, petal, lip, parents, examine]) => ({
  id, name, level, grow, xp, sprays, value, petal, lip, parents, hybrid: !!parents, examine,
  spray: `${id}_spray`, seedling: `${id}_seedling` }));
export const ORCHID_BY_ID = Object.fromEntries(ORCHIDS.map((o) => [o.id, o]));
export const HYBRIDS = ORCHIDS.filter((o) => o.hybrid);
export const SPECIES = ORCHIDS.filter((o) => !o.hybrid);
/** The orchid a spray or seedling item belongs to, or null. */
export const ORCHID_BY_ITEM = Object.fromEntries(ORCHIDS.flatMap((o) => [[o.spray, o], [o.seedling, o]]));
/** The hybrid two kinds make (either way round), or null. */
export function hybridOf(a, b) {
  return HYBRIDS.find((h) => (h.parents[0] === a && h.parents[1] === b) || (h.parents[0] === b && h.parents[1] === a)) || null;
}

// ---------------- The work ----------------
// Ticks each job takes (0.6s each): XP never comes faster than this, however
// fast you tap. A pot's cycle pays POT_SHARE of its XP for potting and the rest
// for cutting; a cross pays a cut of the hybrid's.
export const ORCHID_TICKS = { pot: 3, cut: 3, cross: 4 };
export const POT_SHARE = 0.25;
export const CROSS_SEEDLINGS = 2;   // hybrid seedlings a cross gives
export const KEIKI_CHANCE = 0.2;    // chance a cut gives a seedling of its kind back
// A hybrid's first cut, once: Orchid Breeding XP (this many of its cycles) and coins (this many sprays' value).
export const REGISTER_XP = 5, REGISTER_COINS = 20;
export const NURSERY_MARKUP = 3;    // a registered hybrid's seedling at the nursery: this many sprays' value
export const SHOP_SEEDLING_MARKUP = 1.5;   // a species seedling at the farm shops: this many sprays' value

// ---------------- Places ----------------
// The Botanic orchid house: the first free 9 x 5 patch of grass found from this
// tile (west of Bukit Timah MRT, on open grass in both world layouts: the house
// lands a step or two from it), pots on two benches and the house's board. The
// shade-house stands on a free 9 x 3 strip found beside your kampong home.
export const BOTANIC_ANCHOR = { x: 49, y: 22 };
export const BOTANIC_SIZE = [9, 5];
export const BOTANIC_POTS = [[1, 1], [3, 1], [5, 1], [7, 1], [1, 3], [3, 3], [5, 3], [7, 3]];
export const BOTANIC_BOARD = [4, 0];
export const SHADE_SIZE = [9, 3];
export const SHADE_POTS = [[1, 0], [3, 0], [5, 0], [7, 0], [1, 2], [3, 2], [5, 2], [7, 2]];
export const SHADE_BOARD = [0, 1];

// The shade-house, built with Construction from the orchid house window: each
// tier needs a Construction level and a hammer, costs planks, nails and coins
// (pack first, then the bank) and pays Construction XP (as listed, times the
// making multiple, as the home's builds do). `pots`: pots it holds; `grow`:
// its orchids grow this share faster.
export const SHADE_TIERS = [
  { name: 'No shade-house', desc: 'Grow orchids at the Botanic orchid house', pots: 0 },
  { name: 'Bamboo shade-house', desc: 'Two orchid pots beside your home', pots: 2, level: 10, xp: 300, cost: { coins: 2000, items: { plank: 20, bronze_nails: 20 } } },
  { name: 'Four-bench shade-house', desc: 'Four orchid pots', pots: 4, level: 30, xp: 900, cost: { coins: 8000, items: { oak_plank: 20, iron_nails: 30 } } },
  { name: 'Misted shade-house', desc: 'Six orchid pots, and a mister: orchids grow 5% faster', pots: 6, grow: 0.05, level: 60, xp: 2000, cost: { coins: 30000, items: { mahogany_plank: 20, mithril_nails: 30 } } },
  { name: 'Orchid conservatory', desc: 'Eight orchid pots; orchids grow 10% faster', pots: 8, grow: 0.10, level: 130, xp: 5300, cost: { coins: 120000, items: { meranti_plank: 30, orichalcum_nails: 40 } } },
];

// The Orchid Registry's page in the Collection log.
export const REGISTRY_PAGE = 'orchid_registry';
export const REGISTRY_TITLE = 'Orchidist';

/** The orchids' items: each kind's spray and seedling (they borrow the moon
 *  orchid's stickers, tinted, until their own arrive). */
export function orchidItems() {
  const out = {};
  for (const o of ORCHIDS) {
    const hue = tintFor(o.petal);
    out[o.spray] = { name: `${o.name} spray`, icon: '🌸', value: o.value, stackable: true, orchid: o.id,
      examine: `${o.examine} (Orchid Breeding ${o.level}${o.hybrid ? `: ${ORCHID_NAME(o.parents[0])} x ${ORCHID_NAME(o.parents[1])}` : ''})`, artFrom: ['moon_orchid', hue] };
    out[o.seedling] = { name: `${o.name} seedling`, icon: '🌱', value: Math.round(o.value * SHOP_SEEDLING_MARKUP), stackable: true, orchid: o.id,
      examine: `A young ${o.name.replace(/ orchid$/, '').toLowerCase()} in a little pot. Pot it at an orchid house (Orchid Breeding ${o.level}).`, artFrom: ['moon_orchid_seed', hue] };
  }
  return out;
}
const ORCHID_NAME = (id) => KINDS.find((k) => k[0] === id)?.[1] || id;
/** A CSS filter that colours the moon orchid's white sticker towards `hex`:
 *  sepia gives the white petals a colour to turn, then the hue is turned to the
 *  orchid's (sepia sits near 38 degrees) and saturated as much as its petals are. */
export function tintFor(hex) {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx ? (mx - mn) / mx : 0;
  return `sepia(0.85) saturate(${(1.4 + sat * 5).toFixed(1)}) hue-rotate(${Math.round(hueOf(hex) - 38)}deg) brightness(${(1.02 - sat * 0.1).toFixed(2)})`;
}
/** The hue of a #rrggbb colour, in degrees. */
export function hueOf(hex) {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  if (!d) return 0;
  const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return (h * 60 + 360) % 360;
}
