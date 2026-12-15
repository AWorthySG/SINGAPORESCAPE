// Each row is a workshop collection. Fields are tier, forage pick, fibre,
// garden or shared pantry filling, kopi flavouring, pressed paper, pottery,
// tea, kueh and kopi. Names also give stable inventory and artwork IDs.
import { resourceLevel } from './resourcelevels.js';

const COLLECTIONS = [
  [14, 'Spearmint tips', 'Lalang straw', 'Red peanut', 'Ginger lily root', 'Lalang fleck paper', 'Grasshopper cup', 'Orchard mint infusion', 'Peanut coconut bites', 'Ginger lily kopi'],
  [27, 'Pink guava', 'Sugar palm fibre', 'White sesame', 'Cinnamon curls', 'Palm lace paper', 'Guava blossom mug', 'Guava iced tea', 'Sesame mochi buns', 'Cinnamon kopi C'],
  [42, 'Golden kedondong', 'Bamboo shavings', 'Bean paste pearls', 'Toffee chips', 'Bamboo vellum', 'Bamboo joint beaker', 'Kedondong sour tea', 'Red bean pillow kueh', 'Toffee crunch kopi'],
  [58, 'Wild soursop', 'Banana bast', 'Sago pearls', 'Black cardamom', 'Banana leaf paper', 'Leaf vein flask', 'Soursop nectar tea', 'Sago rose kueh', 'Cardamom sock coffee'],
  [68, 'Mango ginger', 'Pandanus strips', 'Pulut hitam', 'Pandan blossom', 'Pandanus weave paper', 'Straits stripe pot', 'Mango ginger tisane', 'Black rice kueh talam', 'Pandan blossom kopi'],
  [80, 'Sweet jambu', 'Kapas cotton', 'Peanut brittle', 'Malted barley powder', 'Cotton letterpress sheet', 'Cotton boll tumbler', 'Jambu pearl tea', 'Brittle peanut roll', 'Barley malt kopi'],
  [89, 'Wild longan', 'Lotus stem silk', 'Lotus seeds', 'Cane cinnamon', 'Lotus silk sheet', 'Lotus footed bowl', 'Longan honey brew', 'Lotus paste dumpling', 'Kopi kayu manis'],
  [102, 'Makrut lime leaf', 'Cattail down', 'Ube fingers', 'Dwarf cocoa nibs', 'Cattail calligraphy paper', 'Kingfisher gaiwan', 'Lime leaf cooler', 'Ube coconut parcel', 'Dark nib kopi'],
  [110, 'Sea almond', 'Rope vine', 'Coconut flakes', 'Caramel drops', 'Rope vine parchment', 'Seashell tea bowl', 'Sea almond milk tea', 'Snow coconut cloud', 'Caramel salt kopi'],
  [121, 'Blue pea vine bloom', 'Woven fern rachis', 'Harum manis mango', 'Fragrant screw pine', 'Fern imprint paper', 'Swallowtail pitcher', 'Butterfly blue punch', 'Mango sticky squares', 'Screw pine kopi'],
  [133, 'Ripe chiku', 'Raffia straw', 'Pink yam', 'Red ginger', 'Raffia fibre paper', 'Chiku speckle jar', 'Chiku milk tea', 'Rose yam ang ku', 'Red ginger kopi'],
  [144, 'Wild cempedak', 'Sisal leaves', 'Salted bean praline', 'Palm caramel pearls', 'Sisal deckle sheet', 'Honeycomb teapot', 'Cempedak cream tea', 'Salted bean cake', 'Palm caramel kopi'],
  [156, 'White champaca', 'Breadfruit bast', 'Breadfruit wedges', 'Cassia buds', 'Breadfruit bark paper', 'Champaca saucer', 'Champaca amber tea', 'Breadfruit steam cake', 'Cassia bud kopi'],
  [179, 'Sand pear', 'Wild pineapple fibre', 'Honey pineapple', 'Macadamia nuts', 'Pineapple tissue', 'Porcupine sugar pot', 'Chilled sand pear tea', 'Golden pineapple parcels', 'Macadamia kopi'],
  [199, 'Water chestnut', 'Mat rush', 'Candied melon', 'Roasted chicory', 'Rush folding paper', 'Cloud ripple cup', 'Water chestnut brew', 'Melon crystal kueh', 'Chicory kopi O'],
  [221, 'Wild mangga', 'Sea hibiscus bast', 'Pandan jackfruit', 'Clove buds', 'Hibiscus petal paper', 'Mangga glaze flask', 'Green mango slush', 'Jackfruit rice rolls', 'Clove flower kopi'],
  [244, 'Velvet tamarind', 'Kapok floss', 'Snow pumpkin', 'Mace blades', 'Kapok soft paper', 'Tamarind seed pot', 'Tamarind sunset tea', 'Snow pumpkin dumplings', 'Mace spice kopi'],
  [265, 'Forest langsat', 'Fig bark strips', 'Dried wolfberries', 'Hazelnut cream', 'Fig bark wrapping', 'Gecko lidded jar', 'Langsat blossom tea', 'Wolfberry rice jewels', 'Hazelnut silk kopi'],
  [285, 'Scarlet salak', 'Sago palm pith', 'Purple corn', 'Pistachio kernels', 'Sago pulp paper', 'Scale pattern cup', 'Salak spice tea', 'Purple corn talam', 'Pistachio kopi'],
  [314, 'Ivory rambai', 'Forest flax', 'Crystal gourd', 'Mountain almond', 'Flax writing paper', 'Ivory crackle jug', 'Rambai white tea', 'Gourd jelly stars', 'Mountain almond kopi'],
  [340, 'Lantern fig cluster', 'Mangrove ribbon', 'Sesame butter', 'Burnt sugar shards', 'Mangrove scroll paper', 'Mudskipper tea caddy', 'Lantern fig tea', 'Sesame butter spiral', 'Kopi brulee'],
  [368, 'Ember mangosteen', 'Flame grass', 'Molten yam', 'Volcanic pepper', 'Firefly paper', 'Firefly lantern pot', 'Ember rind punch', 'Lava yam bun', 'Pepper spark kopi'],
  [394, 'Pearl kedondong', 'Silver fig floss', 'Pearl taro', 'Sugar crystal pods', 'Silver fig foil', 'Pearl lotus tureen', 'Pearl kedondong tea', 'Pearl taro moon', 'Sugar crystal kopi'],
  [427, 'Mistberries', 'Misty bamboo pulp', 'Honeycomb brittle', 'Coconut cream cubes', 'Mist bamboo paper', 'Rain bell flask', 'Misty berry infusion', 'Honeycomb rice slab', 'Cream cloud kopi'],
  [473, 'Lantern plum', 'Starlight reed', 'Lantern melon', 'Comet cacao', 'Star reed chart', 'Lantern pouring pot', 'Lantern plum brew', 'Melon lantern dumpling', 'Comet mocha kopi'],
  [524, 'Moon pomelo', 'Cloud nettle fibre', 'Frost rice', 'Blue hazel', 'Cloud nettle paper', 'Moon rabbit cup', 'Moon pomelo tea', 'Frost rice layer cake', 'Blue hazel kopi'],
  [650, 'Crimson nutmeg apple', 'Phoenix fern fibre', 'Praline flakes', 'Rosewater crystals', 'Phoenix fern fan paper', 'Phoenix tail ewer', 'Crimson apple chai', 'Phoenix praline kueh', 'Rose crystal kopi'],
  [755, 'Aurora lychee', 'Sunray hemp', 'Prism pumpkin', 'Dawn pistachio', 'Sunray foil paper', 'Prism scallop bowl', 'Aurora lychee tea', 'Prism pumpkin ribbons', 'Dawn pistachio kopi'],
  [889, 'Eclipse tamarillo', 'Twilight silkgrass', 'Night lotus root', 'Constellation cloves', 'Twilight inlay paper', 'Eclipse ring flask', 'Eclipse fruit tea', 'Night lotus kueh', 'Constellation kopi'],
  [996, 'Monsoon peach', 'Sky orchid silk', 'Starfruit preserves', 'Golden sugar pearls', 'Sky orchid vellum', 'Monsoon dragon teapot', 'Monsoon peach oolong', 'Starfruit crown kueh', 'Golden pearl kopi'],
];

// Legacy coordinates are translated by the world before the safe-site search.
// Each collection has a wild patch and either a garden or a sharing pantry.
const ANCHORS = [
  ['Spearmint verge', 39, 57, 'Peanut bed', 47, 37],
  ['Pink guava copse', 25, 23, 'Sesame rows', 462, 153],
  ['Kedondong grove', 212, 35, 'Bean paste pantry', 83, 53],
  ['Soursop stand', 447, 131, 'Sago palm garden', 467, 135],
  ['Mango ginger bank', 39, 140, 'Black rice paddy', 449, 142],
  ['Jambu grove', 183, 53, 'Malt pantry', 63, 91],
  ['Longan orchard', 113, 144, 'Lotus garden', 448, 39],
  ['Makrut lime bank', 441, 51, 'Ube beds', 481, 123],
  ['Sea almond stand', 270, 69, 'Caramel pantry', 258, 52],
  ['Blue pea trellis', 348, 53, 'Mango garden', 339, 43],
  ['Chiku grove', 207, 59, 'Pink yam patch', 436, 128],
  ['Cempedak copse', 105, 171, 'Praline pantry', 187, 135],
  ['Champaca bower', 335, 132, 'Breadfruit plot', 465, 164],
  ['Sand pear terrace', 325, 68, 'Honey pineapple bed', 479, 151],
  ['Water chestnut bank', 34, 169, 'Chicory pantry', 442, 34],
  ['Mangga grove', 474, 211, 'Jackfruit garden', 453, 214],
  ['Velvet tamarind copse', 493, 239, 'Snow pumpkin beds', 349, 40],
  ['Langsat grove', 425, 221, 'Wolfberry pantry', 83, 61],
  ['Salak stand', 366, 155, 'Purple corn terraces', 492, 169],
  ['Rambai grove', 480, 253, 'Crystal gourd garden', 445, 42],
  ['Lantern fig bank', 53, 142, 'Sesame pantry', 192, 148],
  ['Ember mangosteen grove', 270, 326, 'Molten yam terrace', 281, 317],
  ['Pearl kedondong bower', 451, 194, 'Pearl taro beds', 352, 60],
  ['Mistberry bank', 234, 324, 'Honeycomb pantry', 108, 310],
  ['Lantern plum copse', 316, 352, 'Lantern melon patch', 319, 333],
  ['Moon pomelo terrace', 422, 335, 'Frost rice paddy', 414, 339],
  ['Crimson nutmeg grove', 285, 303, 'Rosewater pantry', 461, 43],
  ['Aurora lychee terrace', 462, 331, 'Prism pumpkin beds', 473, 314],
  ['Tamarillo hollow', 405, 302, 'Night lotus garden', 427, 307],
  ['Monsoon peach bower', 486, 349, 'Starfruit pantry', 93, 316],
];

export const MONSOON_ITEMS = {};
export const MONSOON_PATCHES = [];
export const MONSOON_RECIPES = { papermaking: [], pottery: [], tea_blending: [], kueh_making: [], kopi_brewing: [] };

const idFor = (name) => 'monsoon_' + name.toLowerCase().replaceAll(' ', '_');

// Blend notes and an optional second flavour, always available by the
// time the wild ingredient unlocks. Some carry earlier harvests forward.
const blends = {
  monsoon_orchard_mint_infusion: ['The crushed tips smell like a whole mint bed after rain.'],
  monsoon_guava_iced_tea: ['Cloudy pink guava juice settles under a cap of crushed ice. Stir before sipping.'],
  monsoon_kedondong_sour_tea: ['A spoon of cane syrup takes the edge off this sour green fruit.', 'sugarcane'],
  monsoon_soursop_nectar_tea: ['A swirl of soursop pulp gives the chilled tea a silky finish.'],
  monsoon_mango_ginger_tisane: ['The first sip tastes of green mango. The ginger warmth comes a moment later.'],
  monsoon_jambu_pearl_tea: ['Slivers of crisp jambu float above a layer of chewy sago.', 'monsoon_sago_pearls'],
  monsoon_longan_honey_brew: ['A spoon of wildflower honey gathers in the hollow of each longan.', 'wildflower_honey'],
  monsoon_lime_leaf_cooler: ['Bruised makrut leaves scent the ice. A squeeze of calamansi gives it bite.', 'calamansi'],
  monsoon_sea_almond_milk_tea: ['A milky brew with a fine dusting of toasted sea almond.', 'fresh_milk'],
  monsoon_butterfly_blue_punch: ['A dash of calamansi sends purple ribbons through the blue pea infusion.', 'calamansi'],
  monsoon_chiku_milk_tea: ['Ripe chiku lends the milk a malty sweetness.', 'fresh_milk'],
  monsoon_cempedak_cream_tea: ['A thick cap of cream holds the unmistakable scent of cempedak.', 'fresh_milk'],
  monsoon_champaca_amber_tea: ['One ivory blossom perfumes a whole pot. The golden petals sink as it cools.'],
  monsoon_chilled_sand_pear_tea: ['Cold pear juice with a few grains of the crunchy flesh at the bottom.'],
  monsoon_water_chestnut_brew: ['Small cubes of water chestnut bob against the rim of the ripple cup.'],
  monsoon_green_mango_slush: ['Shavings of tangy green mango turn the ice pale gold.'],
  monsoon_tamarind_sunset_tea: ['Tart tamarind and dark palm syrup settle into layers of orange and red.', 'palm_sap'],
  monsoon_langsat_blossom_tea: ['Langsat segments open like pale flowers at the bottom of the pot.'],
  monsoon_salak_spice_tea: ['Shaved cinnamon curls up between slices of snake fruit.', 'monsoon_cinnamon_curls'],
  monsoon_rambai_white_tea: ['A very light steep lets the tart rambai shine through.', 'tea_leaves'],
  monsoon_lantern_fig_tea: ['Little fig seeds catch the light like lanterns on a dark canal.'],
  monsoon_ember_rind_punch: ['The purple rind turns the water ruby red, even over ice.'],
  monsoon_pearl_kedondong_tea: ['Shimmering slices of kedondong drift in a bright, sour brew.'],
  monsoon_misty_berry_infusion: ['A haze of tiny violet bubbles clings to the neck of the flask.'],
  monsoon_lantern_plum_brew: ['A slow simmer coaxes a warm glow from the plum skin.'],
  monsoon_moon_pomelo_tea: ['The pale pomelo beads pop with a sharp citrus tang.'],
  monsoon_crimson_apple_chai: ['Fresh nutmeg fruit and crushed cardamom make a warming brew.', 'monsoon_black_cardamom'],
  monsoon_aurora_lychee_tea: ['The lychee syrup glints green and pink as it swirls.'],
  monsoon_eclipse_fruit_tea: ['A ring of gold appears where the dark tamarillo juice meets the glass.'],
  monsoon_monsoon_peach_oolong: ['Roasted tea leaves open slowly beneath slices of rain-sweet peach.', 'tea_leaves'],
};

// Keep rewards close to the adjoining island trades up to Empyrean,
// then taper their growth on the way to the life skill cap.
// Columns are tier, XP per pick, base sale value, flat heal and HP fraction.
const rates = [
  [1, 55, 10, 12, 0], [22, 155, 34, 20, 0], [55, 420, 90, 32, .16],
  [95, 1120, 240, 60, .25], [150, 2450, 720, 100, .31], [240, 4750, 1600, 135, .40],
  [310, 6820, 2950, 155, .46], [400, 9700, 4300, 180, .52], [1000, 14800, 6100, 235, .58],
];
function reward(tier) {
  const i = rates.findIndex(([t]) => t >= tier);
  const a = rates[i - 1], b = rates[i];
  const mix = (tier - a[0]) / (b[0] - a[0]);
  const [, xp, value, heal, fraction] = b.map((v, k) => a[k] + (v - a[k]) * mix);
  return { xp: Math.round(xp), value: Math.round(value), heal: Math.round(heal), healPct: Math.round(fraction * 100) / 100 };
}

export const MONSOON_COLLECTIONS = COLLECTIONS.map(([tier, ...names], index) => {
  const [herb, fibre, filling, spice, paper, pottery, tea, kueh, kopi] = names.map(idFor);
  const [wild, wx, wy, bed, bx, by] = ANCHORS[index];
  const pantry = index % 3 === 2;
  const level = resourceLevel(tier);
  const { xp, value, heal, healPct } = reward(tier);
  const [note, flavour] = blends[tea];
  const picks = 8, respawn = 10 + Math.min(14, Math.floor(index / 2));
  const details = [
    `Steep at a tea counter for ${names[6].toLowerCase()}.`,
    `Press into ${names[4].toLowerCase()} or use as a decorative imprint at the pottery wheel.`,
    `Take to a kueh steamer to make ${names[7].toLowerCase()}.`,
    `Brew with roasted coffee at a kopi counter for ${names[8].toLowerCase()}.`,
    `Pressed from ${names[1].toLowerCase()}. Fold it into tea sachets or wrap a batch of kueh.`,
    `Imprinted with ${names[1].toLowerCase()}. Use at the tea or kopi counter.`,
    note,
    `Steamed with ${names[2].toLowerCase()} and coconut, then wrapped in ${names[4].toLowerCase()}.`,
    `Sock-filtered coffee flavoured with ${names[3].toLowerCase()}.`,
  ];
  const icons = ['🌿', '🌾', '🌱', '🌰', '📜', '🏺', '🍵', '🍥', '☕'];
  names.forEach((name, j) => {
    const food = j >= 6;
    MONSOON_ITEMS[idFor(name)] = {
      name, icon: icons[j], value: Math.round(value * [1, .88, .98, .93, 1.08, 1.26, 1.8, 1.47, 1.65][j]),
      stackable: true, examine: details[j],
      ...(food ? { heal, ...(healPct ? { healPct } : {}), ...(j !== 7 ? { drink: true } : {}) } : { tags: ['ingredient'] }),
    };
  });
  MONSOON_PATCHES.push(
    { objId: idFor(wild), name: wild, label: wild.split(' ').slice(0, -1).join(' '), skill: 'foraging', level, xp, picks, respawn,
      gives: herb, fibre, sites: [[wx, wy], [wx + 5, wy + 4]],
      examine: `Gather ${names[0].toLowerCase()} and ${names[1].toLowerCase()} in one pick.` },
    { objId: idFor(bed), name: bed, label: bed.split(' ').slice(0, -1).join(' '), skill: pantry ? 'freeganism' : 'farming',
      level, xp, picks, respawn, gives: filling, fibre: spice, sites: [[bx, by], [bx - 4, by + 4]],
      ...(pantry ? { variant: 'tray' } : {}),
      examine: pantry
        ? `A neighbourhood pantry shares sealed packets of ${names[2].toLowerCase()} and ${names[3].toLowerCase()} from local bakers.`
        : `Share the harvest of ${names[2].toLowerCase()} and ${names[3].toLowerCase()} from this community garden.` },
  );

  const clay = tier >= 95 ? 'celadon_clay' : tier >= 55 ? 'kaolin' : tier >= 22 ? 'river_clay' : 'clay';
  const batch = tier < 22 ? 2 : tier < 95 ? 3 : 4;
  const recipe = (result, qty, inputs, award = xp * 2) => ({ result, level, xp: award, qty, inputs });
  const glaze = tier >= 310 ? 'fluorite_prism' : tier >= 180 ? 'rhodonite_chunk'
    : tier >= 78 ? 'azurite_cluster' : tier >= 32 ? 'jasper_nodule' : null;
  const optional = id => id ? [[id, 1]] : [];
  MONSOON_RECIPES.papermaking.push(recipe(paper, 3, [[fibre, 2], ['paper_reed', 1]]));
  MONSOON_RECIPES.pottery.push(recipe(pottery, batch, [[clay, 2], [fibre, 1], ...optional(glaze)], Math.round(xp * .88)));
  MONSOON_RECIPES.tea_blending.push(recipe(tea, batch, [[herb, 2], ...optional(flavour), [pottery, 1], [paper, 1]]));
  MONSOON_RECIPES.kueh_making.push(recipe(kueh, batch, [[filling, 2], ['glutinous_rice', 1], ['coconut', 1], [paper, 1]]));
  MONSOON_RECIPES.kopi_brewing.push(recipe(kopi, batch, [['coffee_cherries', 2], [spice, 2], [pottery, 1]]));
  return { tier, level, herb, fibre, filling, spice, paper, pottery, tea, kueh, kopi };
});

