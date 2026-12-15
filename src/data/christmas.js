// Permanent Christmas workshop designs. Saved inventory and art paths use
// the theme and slot, independently of the names on the gift tags.
import { resourceLevel, workshopLevel } from './resourcelevels.js';
import { tradeRewards } from './tradeRewards.js';
import { armour, icons, workshopMetal, workshopStats } from './workshopGear.js';

export const CHRISTMAS_PAGE = 'christmas';
export const CHRISTMAS_TITLE = 'Star of Orchard Road';

// Each parcel holds three ornaments, so one unwrapping supplies every
// pattern in its collection. Trade tier and wear level are independent.
// Rows give the gift and ornament, paper craft and ceramic, then the
// drink and treat, their flavouring, and the harvest fibre for the design.
const parcels = [
  ['santa', 1, 'Santa’s Velvet Sack', 'Santa Hat', 'Santa pop-up card', 'Santa boot mug',
    'Christmas cocoa', 'Santa’s butter cookies', 'condensed_milk', 'coconut', 'wild_mint'],
  ['reindeer', 1, 'Antler Parcel', 'Red-Nosed Reindeer', 'Reindeer origami', 'Reindeer gravy boat',
    'Caramel kopi', 'Reindeer praline', 'sugarcane', 'sugarcane', 'sugarcane'],
  ['elf', 14, 'Elf Stocking', 'Elf Slipper', 'Elf paper hat', 'Elf teapot',
    'Pandan milkshake', 'Elf hat cupcake', 'pandan_leaves', 'condensed_milk', 'monsoon_lalang_straw'],
  ['snowman', 14, 'Snowman Stack', 'Frosty Friend', 'Snowman concertina', 'Snowman sugar bowl',
    'Snowball teh tarik', 'Coconut snowman', 'condensed_milk', 'coconut', 'lantern_lantern_fibre'],
  ['gingerbread', 22, 'Gingerbread Cottage', 'Gingerbread Man', 'Gingerbread paper cottage', 'Gingerbread baking dish',
    'Gingerbread latte', 'Gingerbread man', 'monsoon_ginger_lily_root', 'monsoon_ginger_lily_root', 'cloudleaf'],
  ['peppermint', 22, 'Peppermint Twist', 'Candy Cane', 'Peppermint pinwheel', 'Peppermint saucer',
    'Peppermint mocha', 'Candy canes', 'monsoon_spearmint_tips', 'wild_mint', 'monsoon_spearmint_tips'],
  ['nutcracker', 27, 'Guard’s Drum Box', 'Nutcracker Prince', 'Nutcracker paper puppet', 'Nutcracker stein',
    'Hazelnut kopi', 'Nutcracker biscuit', 'condensed_milk', 'monsoon_red_peanut', 'monsoon_sugar_palm_fibre'],
  ['holly', 27, 'Holly Hamper', 'Holly Sprig', 'Holly place card', 'Holly cream jug',
    'Cranberry punch', 'Cranberry wreath cookie', 'roselle_calyx', 'roselle_calyx', 'lantern_kingfisher_fibre'],
  ['bauble', 42, 'Bauble Bonbon', 'Painted Bauble', 'Bauble paper fan', 'Bauble vase',
    'Lychee bubble tea', 'Lychee bauble mousse', 'condensed_milk', 'monsoon_pink_guava', 'monsoon_bamboo_shavings'],
  ['sleigh', 42, 'Sleigh Delivery', 'Flying Sleigh', 'Sleigh paper sculpture', 'Sleigh serving tray',
    'Sleigh ride cider', 'Chocolate Yule log', 'monsoon_cinnamon_curls', 'sugarcane', 'lantern_kite_fibre'],
  ['robin', 55, 'Robin’s Nest', 'Winter Robin', 'Robin quilling', 'Robin egg cup',
    'Red date tea', 'Robin’s nest tart', 'palm_sap', 'monsoon_red_peanut', 'beach_pandan'],
  ['snowflake', 55, 'Snowflake Hex Box', 'Ice Crystal', 'Snowflake paper lace', 'Snowflake tea bowl',
    'Iced vanilla milk', 'Snowflake shortbread', 'condensed_milk', 'coconut', 'blue_galangal'],
  ['pudding', 58, 'Pudding Parcel', 'Christmas Pudding', 'Pudding recipe card', 'Pudding ramekin',
    'Cinnamon custard nog', 'Christmas pudding', 'monsoon_cinnamon_curls', 'monsoon_black_cardamom', 'monsoon_banana_bast'],
  ['cracker', 58, 'Christmas Cracker', 'Cracker Crown', 'Christmas paper cracker', 'Cracker butter dish',
    'Fizzy calamansi', 'Christmas cracker bonbon', 'calamansi', 'cacao_pod', 'lantern_koi_fibre'],
  ['poinsettia', 68, 'Poinsettia Pot', 'Velvet Poinsettia', 'Poinsettia paper bloom', 'Poinsettia platter',
    'Roselle Christmas tea', 'Strawberry flower tart', 'roselle_calyx', 'roselle_calyx', 'monsoon_pandanus_strips'],
  ['carousel', 68, 'Carousel Pavilion', 'Carousel Horse', 'Carousel paper theatre', 'Carousel cake stand',
    'Toffee milk tea', 'Carousel horse cookie', 'monsoon_toffee_chips', 'lantern_orchid_pick', 'lantern_orchid_fibre'],
  ['penguin', 80, 'Penguin Pouch', 'Skating Penguin', 'Penguin bookmark', 'Penguin milk jug',
    'Dark chocolate float', 'Penguin macaron', 'cacao_pod', 'cacao_pod', 'monsoon_kapas_cotton'],
  ['post', 80, 'North Pole Mailbox', 'Letter to Santa', 'Christmas envelope', 'Postbox biscuit jar',
    'Cherry soda', 'Cherry jam letter', 'monsoon_sweet_jambu', 'monsoon_sweet_jambu', 'lantern_windmill_fibre'],
  ['choir', 89, 'Choir Songbook', 'Carol Singer', 'Carol sheet music', 'Choir chalice',
    'Honey lemon Christmas tea', 'Caroller’s song cake', 'wildflower_honey', 'monsoon_cane_cinnamon', 'monsoon_lotus_stem_silk'],
  ['evergreen', 89, 'Fir Tree Parcel', 'Tinsel Tree', 'Evergreen paper tree', 'Evergreen tagine',
    'Lime mint cooler', 'Pandan Christmas tree', 'wild_mint', 'garden_pandan', 'lantern_bamboo_fibre'],
  ['polar', 95, 'Polar Bear Backpack', 'Polar Bear Cub', 'Polar bear mask', 'Polar bear soup bowl',
    'White chocolate kopi', 'Polar bear bun', 'fresh_milk', 'coconut', 'golden_bark'],
  ['globe', 95, 'Snow Globe Surprise', 'Village Snow Globe', 'Snow globe shaker card', 'Snow globe cloche',
    'Blue pea snow tea', 'Snow globe jelly', 'butterfly_pea', 'monsoon_sago_pearls', 'moon_jasmine'],
  ['bells', 102, 'Bell Satchel', 'Sleigh Bells', 'Bells paper crown', 'Bells salt cellars',
    'Spiced orange tea', 'Gula melaka bells', 'lantern_koi_pick', 'palm_sap', 'lantern_ferry_fibre'],
  ['star', 102, 'Starlight Parcel', 'Bethlehem Star', 'Star paper lantern', 'Star canapé dish',
    'Star anise Christmas chai', 'Pineapple star tart', 'monsoon_black_cardamom', 'sugarcane', 'monsoon_cattail_down'],
];

// Wear level, family, second slot, jewellery slot, bonus and three pieces.
// The Santa outfit is a low-stat costume wearable by every class.
const designs = {
  santa: [1, null, 'body', 'ring', 'mobDmg', 'Santa hat', 'Santa’s red coat', 'Santa’s Hat ring',
    'A dusting of coconut snow clings to the red velvet.'],
  reindeer: [15, 'hide', 'feet', 'amulet', 'critDmg', 'Reindeer antlers', 'Reindeer hoof boots', 'Red Nose amulet',
    'Tiny hoofprints wind through a row of rooftop lights.'],
  elf: [22, 'leather', 'legs', 'ring', 'bossDmg', 'Elf cap', 'Elf’s striped breeches', 'Elf Boot ring',
    'A toy maker has stitched a tiny measuring tape into the trim.'],
  snowman: [29, 'robes', 'hands', 'amulet', 'mobDmg', 'Snowman top hat', 'Snowman mittens', 'Snowman amulet',
    'A snowman in the tropics needs a little magic.'],
  gingerbread: [40, 'plate', 'shield', 'ring', 'bossDmg', 'Gingerbread bonnet', 'Gingerbread shield', 'Gingerbread Star ring',
    'A line of royal icing holds the gingerbread together.'],
  peppermint: [53, 'dancewear', 'cape', 'amulet', 'critDmg', 'Candy cane crown', 'Peppermint swirl cape', 'Peppermint Swirl amulet',
    'The red and white stripes spin into a spiral when you dance.'],
  nutcracker: [68, 'plate', 'body', 'ring', 'mobDmg', 'Nutcracker shako', 'Nutcracker tunic', 'Nutcracker ring',
    'The toy guard stands to attention at the first roll of the drum.'],
  holly: [82, 'hide', 'legs', 'amulet', 'bossDmg', 'Holly wreath', 'Holly berry tassets', 'Holly Sprig amulet',
    'The berries are little drops of scarlet enamel.'],
  bauble: [98, 'robes', 'hands', 'ring', 'critDmg', 'Bauble turban', 'Bauble gauntlets', 'Ruby Bauble ring',
    'A whole row of shop windows shines in the polished glass.'],
  sleigh: [117, 'leather', 'feet', 'amulet', 'mobDmg', 'Sleigh helm', 'Sleigh runner boots', 'Midnight Sleigh amulet',
    'A pair of fine silver lines traces the sleigh’s path across the sky.'],
  robin: [138, 'hide', 'cape', 'ring', 'bossDmg', 'Robin beanie', 'Robin redbreast mantle', 'Winter Robin ring',
    'A little robin accompanies each step with a bright whistle.'],
  snowflake: [157, 'robes', 'shield', 'amulet', 'critDmg', 'Snowflake tiara', 'Snowflake aegis', 'Frost Crystal amulet',
    'Six arms of ice glint in the glow of the Orchard Road lights.'],
  pudding: [182, 'dancewear', 'legs', 'ring', 'mobDmg', 'Christmas pudding cap', 'Christmas pudding breeches', 'Plum Pudding ring',
    'A silver sixpence rattles somewhere deep inside.'],
  cracker: [205, 'leather', 'hands', 'amulet', 'bossDmg', 'Cracker crown', 'Party cracker gloves', 'Christmas Cracker amulet',
    'The paper folds hide a tiny joke from a Christmas cracker.'],
  poinsettia: [235, 'plate', 'body', 'ring', 'critDmg', 'Poinsettia fascinator', 'Poinsettia cuirass', 'Poinsettia ring',
    'The crimson leaves turn outwards to catch the evening light.'],
  carousel: [267, 'dancewear', 'feet', 'amulet', 'mobDmg', 'Carousel headdress', 'Carousel pony boots', 'Carousel Horse amulet',
    'A painted pony canters to a music box tune.'],
  penguin: [302, 'leather', 'cape', 'ring', 'bossDmg', 'Penguin hood', 'Penguin tailcoat cape', 'Skating Penguin ring',
    'A trail of skate marks crosses a field of white.'],
  post: [345, 'hide', 'shield', 'amulet', 'critDmg', 'Christmas post cap', 'North Pole postbox shield', 'North Pole Post amulet',
    'A tiny postmark reads Singapore to the North Pole.'],
  choir: [393, 'robes', 'body', 'ring', 'mobDmg', 'Carol singer’s bonnet', 'Carol choir robe', 'Choir Carol ring',
    'A ribbon marks the choir’s favourite verse.'],
  evergreen: [462, 'plate', 'legs', 'amulet', 'bossDmg', 'Fir tree hat', 'Evergreen greaves', 'Evergreen amulet',
    'Every pine needle gleams with a little gold at the tip.'],
  polar: [542, 'hide', 'hands', 'ring', 'critDmg', 'Polar bear hood', 'Polar bear paws', 'Polar Bear ring',
    'A tiny paw print appears in the frost each morning.'],
  globe: [645, 'robes', 'shield', 'amulet', 'mobDmg', 'Snow globe crown', 'Snow globe buckler', 'Snow Globe amulet',
    'One shake brings a snowstorm to a tiny village.'],
  bells: [769, 'dancewear', 'feet', 'ring', 'bossDmg', 'Sleigh bell cap', 'Jingle bell boots', 'Sleigh Bells ring',
    'The chime changes pitch as you pick up speed.'],
  star: [912, 'plate', 'cape', 'amulet', 'critDmg', 'Christmas star halo', 'Star of Orchard cape', 'Bethlehem Star amulet',
    'Its light is the last to fade when the Christmas lights go out.'],
};

export const CHRISTMAS_GOODS = {};
export const CHRISTMAS_GEAR = {};
export const CHRISTMAS_RECIPES = { papermaking: [], pottery: [], tea_blending: [], kopi_brewing: [], kueh_making: [] };
const coffee = new Set(['reindeer', 'gingerbread', 'peppermint', 'nutcracker', 'polar']);

function makeGear(key, ornament) {
  const [wear, family, second, jewel, perk, hat, outfit, jewellery, detail] = designs[key];
  return ['head', second, jewel].map((slot, i) => {
    const id = `christmas_${key}_${slot}`;
    const fitted = family && armour[family][slot];
    const skill = fitted ? armour[family].skill : 'defence';
    const bonuses = family ? workshopStats(family, slot, wear)
      : [{ defence: 1 }, { defence: 3 }, { hp: 1 }][i];
    // A light wreath keeps the boss perk without overtaking the level 120 Starhide coif.
    if (key === 'holly' && slot === 'head') bonuses.defence = 25;
    if (family) bonuses[perk] = 1 + Math.floor(wear / 125) + (perk === 'critDmg' ? 1 : 0);
    CHRISTMAS_GEAR[id] = {
      name: [hat, outfit, jewellery][i], icon: icons[slot], sidegrade: true, christmas: key,
      value: Math.max(12, 2 * wear * wear),
      examine: `${detail} Set with the ${CHRISTMAS_GOODS[ornament].name}.`,
      equip: { slot, bonuses, combatLevel: wear, req: { [skill]: wear }, ...(fitted ? { family } : {}) },
    };
    return id;
  });
}

export const CHRISTMAS_COLLECTIONS = parcels.map(([key, tier, pack, charm, card, dish, cup, sweet, flavour, filling, fibre]) => {
  const level = resourceLevel(tier);
  const { value, xp, batch, heal, healPct, clay, glaze } = tradeRewards(tier);
  const base = 'christmas_' + key + '_';
  const gift = base + 'gift', ornament = base + 'ornament', paper = base + 'paper';
  const ceramic = base + 'ceramic', drink = base + 'drink', treat = base + 'treat';
  const item = (name, icon, mult, examine) => ({ name, icon, christmas: key, stackable: true, value: Math.round(value * mult), examine });
  const ingredient = (...args) => ({ ...item(...args), tags: ['ingredient'] });
  const snack = (...args) => ({ ...item(...args), heal, ...(healPct ? { healPct } : {}), fromGift: gift });
  CHRISTMAS_GOODS[ornament] = {
    ...ingredient(charm + ' ornament', '🎄', .45, `Open ${pack} to add this decoration to your Christmas collection. Spend one per piece of matching gear.`),
    fromGift: gift,
  };
  const gear = makeGear(key, ornament);
  CHRISTMAS_GOODS[paper] = ingredient(card, '💌', 1.08, `A folded design for ${pack}. Save two copies for the headwear and clothing patterns.`);
  CHRISTMAS_GOODS[ceramic] = ingredient(dish, '🏺', 1.26, `Glazed for ${pack}. A spare makes a setting for the ${CHRISTMAS_GEAR[gear[2]].name}.`);
  CHRISTMAS_GOODS[drink] = { ...snack(cup, '☕', 1.5, `A festive drink served with ${sweet.toLowerCase()} under the Orchard Road lights.`), drink: true };
  CHRISTMAS_GOODS[treat] = snack(sweet, '🍪', 1.35, `A Christmas speciality from the kueh steamer. Try it with ${cup.toLowerCase()}.`);
  const rewards = [[ornament, 3], [drink, 1], [treat, 1]];
  CHRISTMAS_GOODS[gift] = {
    ...item(pack, '🎁', 4, `Unwrap for three ${charm} ornaments, ${cup.toLowerCase()} and ${sweet.toLowerCase()}.`),
    christmasGift: true,
  };
  const trade = (skill, result, qty, inputs, award = xp * 2) => {
    CHRISTMAS_RECIPES[skill].push({ result, level, qty, inputs, xp: award, christmas: true, choice: true });
  };
  trade('papermaking', paper, 3, [['paper_reed', 1], [fibre, 1]]);
  trade('pottery', ceramic, batch, [[clay, 2], [fibre, 1], ...(glaze ? [[glaze, 1]] : [])], Math.round(xp * .88));
  const kopi = coffee.has(key);
  trade(kopi ? 'kopi_brewing' : 'tea_blending', drink, batch,
    [[ceramic, 1], [flavour, 1], ...(kopi ? [['coffee_cherries', 2]] : [])]);
  trade('kueh_making', treat, batch, [[paper, 1], ['glutinous_rice', 2], [filling, 1]]);
  return { key, level, gift, ornament, paper, ceramic, drink, treat, gear, rewards };
});

export const CHRISTMAS_GIFTS = new Map(CHRISTMAS_COLLECTIONS.map(c => [c.gift, c]));

// Keep gift wrapping separate from the Combat and metal requirements of
// the wearables. Take an existing Crafting unlock to preserve its XP curve.
export function christmasCrafts(craft) {
  const tiers = [...craft].filter(r => r.xp > 0).sort((a, b) => a.level - b.level);
  function recipe(result, min, materials, chisel = false) {
    const { level, xp } = tiers.find(row => row.level >= min);
    const inputs = materials.map(([id, qty]) => ({ id, qty }));
    return { result, level, xp, inputs, upgrade: true, ...(chisel ? { tool: 'chisel' } : {}) };
  }
  return CHRISTMAS_COLLECTIONS.flatMap(({ level, gift, paper, ceramic, ornament, gear }) => {
    const wrap = recipe(gift, level, [[paper, 1], [ceramic, 1], ['sugarcane', 1]]);
    const wear = CHRISTMAS_GEAR[gear[0]].equip.combatLevel;
    const bar = wear === 1 ? 'bronze_bar' : workshopMetal(wear) + '_bar';
    return [wrap, ...gear.map((id, i) => {
      const slot = CHRISTMAS_GEAR[id].equip.slot;
      const bars = slot === 'body' || slot === 'shield' ? 3 : slot === 'legs' ? 2 : 1;
      return recipe(id, Math.max(level, workshopLevel(wear)), [[ornament, 1], [i === 2 ? ceramic : paper, 1], [bar, bars]], true);
    })];
  });
}
