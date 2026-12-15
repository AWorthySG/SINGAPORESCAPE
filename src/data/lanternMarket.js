// Each maker works from a paired harvest. The key is permanent so renaming
// a dish or a piece of jewellery never changes saved items or art paths.
import { resourceLevel, workshopLevel } from './resourcelevels.js';
import { tradeRewards } from './tradeRewards.js';
import { armour, icons, workshopMetal, workshopStats } from './workshopGear.js';

// Key, resource tier, patch and anchor, harvest pair, two crafts, drink,
// sweet, optional second flavour. Share existing trade unlocks and XP.
const stalls = [
  ['lantern', 14, 'Cape gooseberry hedge', 46, 55, 'Cape gooseberry', 'Lantern husk',
    'Pleated paper lantern', 'Lantern caddy', 'Cape gooseberry teh', 'Gooseberry ang ku kueh'],
  ['kingfisher', 27, 'Cornflower bank', 32, 27, 'Blue cornflower', 'Cornflower paper',
    'Kingfisher fold', 'Kingfisher ewer', 'Cornflower iced tea', 'Cornflower seri muka'],
  ['kite', 42, 'Star gooseberry tree', 218, 32, 'Star gooseberry', 'Starleaf twine',
    'Festival kite', 'Kite cup', 'Star gooseberry tisane', 'Star gooseberry lapis', 'sugarcane'],
  ['koi', 58, 'Coral kumquat grove', 454, 134, 'Coral kumquat', 'Kumquat peel ribbon',
    'Koi streamer', 'Koi pitcher', 'Kumquat pearl tea', 'Kumquat fish kueh', 'monsoon_sago_pearls'],
  ['orchid', 68, 'Vanilla orchid trellis', 44, 143, 'Golden vanilla pod', 'Vanilla vine',
    'Orchid corsage', 'Orchid bowl', 'Vanilla teh tarik', 'Vanilla putu kueh', 'condensed_milk'],
  ['windmill', 80, 'Roselle hedge', 181, 47, 'Rosy hibiscus', 'Hibiscus bast',
    'Windmill spinner', 'Windmill teapot', 'Roselle spritz', 'Roselle pinwheel kueh', 'sugarcane'],
  ['bamboo', 89, 'Sweet bamboo clump', 119, 149, 'Tender bamboo shoot', 'Bamboo strips',
    'Bamboo scroll', 'Bamboo beaker', 'Bamboo shoot tea', 'Bamboo chwee kueh'],
  ['ferry', 102, 'Sailor’s lime tree', 443, 46, 'Sailor’s lime', 'Lime leaf sailcloth',
    'Paper harbour ferry', 'Ferry tray', 'Sailor’s lime teh O', 'Lime boat kueh', 'tea_leaves'],
  ['butterfly', 121, 'Butterfly ginger bed', 346, 47, 'Butterfly ginger', 'Ginger silk',
    'Butterfly fan', 'Butterfly gaiwan', 'Butterfly ginger latte', 'Ginger butterfly kueh', 'fresh_milk'],
  ['pineapple', 144, 'Honey pineapple rows', 110, 168, 'Honey pineapple slice', 'Pineapple thread',
    'Paper honeycomb pineapple', 'Pineapple caddy', 'Honey pineapple cooler', 'Pineapple kueh tart', 'wildflower_honey'],
  ['shophouse', 156, 'Heritage rose bower', 342, 134, 'Heritage rose', 'Rose petal vellum',
    'Shophouse pop-up', 'Shophouse tea chest', 'Heritage rose bandung', 'Rose kueh salat', 'fresh_milk'],
  ['hornbill', 179, 'Wild nutmeg tree', 330, 73, 'Nutmeg aril', 'Nutmeg bark',
    'Paper hornbill mask', 'Hornbill kettle', 'Nutmeg aril chai', 'Nutmeg kueh bahulu', 'monsoon_black_cardamom'],
  ['lotus', 199, 'Pink lotus bank', 40, 167, 'Pink lotus heart', 'Lotus floss',
    'Lotus float', 'Lotus cup', 'Pink lotus heart tea', 'Lotus blossom kueh'],
  ['thunder', 221, 'Stormberry thicket', 469, 214, 'Stormberry', 'Stormberry ink paper',
    'Paper thunder drum', 'Thunder flask', 'Stormberry bubble tea', 'Stormberry kueh lapis', 'monsoon_sago_pearls'],
  ['seashell', 244, 'Sea grape bed', 488, 236, 'Sea grape', 'Sea grape lace',
    'Shell rosette', 'Shell jug', 'Sea grape fizz', 'Sea grape shell kueh', 'calamansi'],
  ['otter', 265, 'River apple copse', 431, 218, 'River apple', 'River apple wicker',
    'Otter puppet', 'Otter mug', 'River apple teh', 'River apple ondeh', 'tea_leaves'],
  ['compass', 285, 'Flowering anise tree', 360, 152, 'Star anise bloom', 'Anise wood shavings',
    'Paper compass rose', 'Compass platter', 'Star anise masala tea', 'Star anise kueh bakar', 'monsoon_cinnamon_curls'],
  ['fox', 314, 'Persimmon orchard', 476, 247, 'Persimmon', 'Persimmon paper',
    'Fox fold', 'Fox teapot', 'Persimmon oolong', 'Persimmon fox kueh', 'tea_leaves'],
  ['rabbit', 368, 'Moon melon vine', 275, 322, 'Moon melon', 'Melon netting',
    'Moon rabbit theatre', 'Moon rabbit bowl', 'Moon melon milk tea', 'Moon melon snow kueh', 'fresh_milk'],
  ['sunbird', 427, 'Sunburst nectarine tree', 230, 321, 'Sunburst nectarine', 'Nectarine blossom gauze',
    'Sunbird mobile', 'Sunbird cruet', 'Nectarine sun tea', 'Nectarine kueh dadar', 'wildflower_honey'],
  ['firefly', 524, 'Glow currant bush', 416, 331, 'Glow currant', 'Glow currant braid',
    'Paper firefly jar', 'Firefly censer', 'Glow currant tea', 'Glow currant sago', 'monsoon_spearmint_tips'],
  ['phoenix', 650, 'Flame dragonfruit cactus', 289, 307, 'Flame dragonfruit', 'Dragonfruit rind',
    'Phoenix screen', 'Phoenix ewer', 'Flame dragonfruit tea', 'Dragonfruit kueh kosui', 'lantern_butterfly_pick'],
  ['qilin', 755, 'Jade citron grove', 458, 325, 'Jade Buddha’s hand', 'Citron leaf foil',
    'Qilin parade puppet', 'Qilin tripod', 'Jade citron tea', 'Buddha’s hand kueh talam', 'wildflower_honey'],
  ['eclipse', 889, 'Eclipse fig tree', 411, 305, 'Eclipse fig', 'Fig bark felt',
    'Eclipse wheel', 'Eclipse pot', 'Eclipse fig black tea', 'Eclipse fig kueh bangkit', 'tea_leaves'],
];

// Combat level, armour family, second slot, jewel slot, speciality, three designs and maker’s mark.
const designs = {
  lantern: [15, 'dancewear', 'cape', 'ring', 'mobDmg', 'Lantern Festival hat', 'Red Lantern mantle', 'Lantern Star ring',
    'The ribs of a red lantern cast long shadows across the market.'],
  kingfisher: [25, 'hide', 'feet', 'amulet', 'critDmg', 'Kingfisher crest', 'Riverflash boots', 'Riverflash pendant',
    'A flash of blue marks the instant a kingfisher breaks the water.'],
  kite: [38, 'leather', 'hands', 'ring', 'bossDmg', 'Swallowtail Kite hood', 'Wau Kite gauntlets', 'Ribbon Kite band',
    'Twin ribbons twist like kite tails in a sea breeze.'],
  koi: [56, 'plate', 'body', 'amulet', 'mobDmg', 'Koi helm', 'Golden Koi cuirass', 'Koi Wave necklace',
    'Scales catch the light like a koi turning just below the surface.'],
  orchid: [65, 'robes', 'legs', 'ring', 'critDmg', 'Orchid fascinator', 'Vanda greaves', 'Vanda Bloom ring',
    'The Vanda petals hold a single drop of dew all day.'],
  windmill: [78, 'dancewear', 'shield', 'amulet', 'bossDmg', 'Windmill cap', 'Pinwheel shield', 'Four Sails amulet',
    'Four bright sails turn at the slightest breath.'],
  bamboo: [87, 'leather', 'feet', 'ring', 'mobDmg', 'Bamboo kasa', 'Bamboo Grove boots', 'Bamboo Knot ring',
    'Every joint bends just enough to spring back into shape.'],
  ferry: [98, 'plate', 'cape', 'amulet', 'critDmg', 'Ferry skipper cap', 'Strait Ferry cloak', 'Harbour Crossing pendant',
    'The harbour lights line up when the ferry is homeward bound.'],
  butterfly: [115, 'robes', 'body', 'ring', 'bossDmg', 'Butterfly veil', 'Glasswing vest', 'Glasswing ring',
    'Windowpane wings scatter rainbows across the tea counter.'],
  pineapple: [140, 'hide', 'hands', 'amulet', 'mobDmg', 'Pineapple crown', 'Pineapple mitts', 'Golden Pineapple pendant',
    'A hidden spiral follows the diamonds up to the crown.'],
  shophouse: [155, 'plate', 'shield', 'ring', 'critDmg', 'Shophouse headdress', 'Peranakan Shutter shield', 'Painted Shutters ring',
    'The shutters match the upstairs windows over the old bakery.'],
  hornbill: [175, 'hide', 'legs', 'amulet', 'bossDmg', 'Great Hornbill helm', 'Hornbill tassets', 'Hornbill amulet',
    'A hornbill calls twice from the canopy when the casque shines.'],
  lotus: [195, 'dancewear', 'cape', 'ring', 'critDmg', 'Lotus tiara', 'Lotus Petal cape', 'Lotus Pool ring',
    'The petals unfold at sunrise and shed every bead of rain.'],
  thunder: [215, 'plate', 'feet', 'amulet', 'bossDmg', 'Thunder helm', 'Stormstep sabatons', 'Thunderhead amulet',
    'A roll of thunder follows each spark in the metal.'],
  seashell: [238, 'robes', 'hands', 'ring', 'mobDmg', 'Seashell comb', 'Scallop gloves', 'Pearl Scallop ring',
    'The ridges carry the sound of a receding wave.'],
  otter: [260, 'leather', 'body', 'amulet', 'bossDmg', 'Otter hood', 'Raft Otter jerkin', 'Otter Pearl pendant',
    'A trail of little wet paw prints leads to a missing pearl.'],
  compass: [280, 'hide', 'legs', 'ring', 'critDmg', 'Compass circlet', 'Wayfinder greaves', 'North Star band',
    'One point always glints brighter towards the north.'],
  fox: [310, 'leather', 'shield', 'amulet', 'mobDmg', 'Fox mask', 'Fox Mask shield', 'Red Fox amulet',
    'A russet tail vanishes around the corner of the last stall.'],
  rabbit: [355, 'dancewear', 'feet', 'ring', 'critDmg', 'Moon Rabbit cap', 'Moon Rabbit slippers', 'Crescent Hare ring',
    'Long ears tilt towards the sound of a mortar pounding rice.'],
  sunbird: [410, 'hide', 'cape', 'amulet', 'mobDmg', 'Sunbird coronet', 'Sunbird train', 'Sunbird pendant',
    'The feathers change colour as a sunbird darts between blossoms.'],
  firefly: [510, 'leather', 'body', 'ring', 'bossDmg', 'Firefly hood', 'Firefly harness', 'Glowbug ring',
    'Tiny lights blink in time with the fireflies along the river.'],
  phoenix: [640, 'dancewear', 'hands', 'amulet', 'critDmg', 'Phoenix plume', 'Phoenix talons', 'Firebird necklace',
    'At dusk a single hot ember opens into a fan of feathers.'],
  qilin: [740, 'plate', 'shield', 'ring', 'bossDmg', 'Qilin antlers', 'Qilin aegis', 'Qilin signet',
    'The parade stops for a qilin stepping carefully over the grass.'],
  eclipse: [880, 'robes', 'legs', 'amulet', 'mobDmg', 'Eclipse halo', 'Eclipse legguards', 'Solar Corona amulet',
    'A ring of light hangs in the sky long after the moon has passed.'],
};

export const LANTERN_GOODS = {};
export const LANTERN_GEAR = {};
export const LANTERN_PATCHES = [];
export const LANTERN_RECIPES = { papermaking: [], pottery: [], tea_blending: [], kueh_making: [] };

function makeDesigns(key) {
  const [level, family, second, jewel, perk, headName, secondName, jewelName, detail] = designs[key];
  const names = [headName, secondName, jewelName];
  return ['head', second, jewel].map((slot, i) => {
    const id = `lantern_${key}_${slot}`;
    const kit = armour[family];
    const skill = kit[slot] ? kit.skill : 'defence';
    const bonuses = workshopStats(family, slot, level);
    bonuses[perk] = 1 + Math.floor(level / 125) + (perk === 'critDmg' ? 1 : 0);
    const equip = { slot, bonuses, req: { [skill]: level }, combatLevel: level };
    if (kit[slot]) equip.family = family;
    LANTERN_GEAR[id] = {
      name: names[i], icon: icons[slot], value: 2 * level * level, sidegrade: true, lanternMarket: key,
      examine: `${detail} Made at the crafting table from Lantern Market goods.`, equip,
    };
    return id;
  });
}

export const LANTERN_COLLECTIONS = stalls.map(([key, tier, name, x, y, fruit, thread, fold, vessel, brew, sweet, flavour], index) => {
  const level = resourceLevel(tier);
  const { xp, value, heal, healPct, clay, batch, glaze } = tradeRewards(tier);
  const base = 'lantern_' + key + '_';
  const gear = makeDesigns(key);
  const ingredient = (name, icon, price, examine) => ({
    name, icon, value: Math.round(value * price), stackable: true, tags: ['ingredient'], examine,
  });
  const serving = (name, icon, price, examine) => ({
    name, icon, value: Math.round(value * price), stackable: true, heal, ...(healPct ? { healPct } : {}), examine,
  });
  const pick = base + 'pick', fibre = base + 'fibre', paper = base + 'paper', pottery = base + 'pottery';
  const tea = base + 'tea', kueh = base + 'kueh';
  LANTERN_GOODS[pick] = ingredient(fruit, '🌿', 1, `The main flavour in ${brew.toLowerCase()} and ${sweet.toLowerCase()}.`);
  LANTERN_GOODS[fibre] = ingredient(thread, '🧵', .88, `Take this to the paper press or pottery wheel. Save some for the ${LANTERN_GEAR[gear[0]].name.toLowerCase()}.`);
  LANTERN_GOODS[paper] = ingredient(fold, '📜', 1.08, `Pressed from ${thread.toLowerCase()}. A pattern for the ${LANTERN_GEAR[gear[1]].name.toLowerCase()} or a wrapper for ${sweet.toLowerCase()}.`);
  LANTERN_GOODS[pottery] = ingredient(vessel, '🏺', 1.26, `Use at the tea counter or cut the glazed clay into a setting for the ${LANTERN_GEAR[gear[2]].name.toLowerCase()}.`);
  LANTERN_GOODS[tea] = { ...serving(brew, '🍵', 1.8, `The ${vessel.toLowerCase()} brings out the aroma of ${fruit.toLowerCase()}.`), drink: true };
  LANTERN_GOODS[kueh] = serving(sweet, '🍥', 1.47, `Rice, coconut and ${fruit.toLowerCase()} in a little paper parcel.`);

  const patch = {
    objId: base + 'patch', name, label: name.split(' ').slice(0, -1).join(' '),
    skill: 'foraging', level, xp, picks: 8, respawn: 10 + Math.floor(index / 2),
    gives: pick, fibre, sites: [[x, y], [x + 5, y + 4]],
    examine: `Pick ${fruit.toLowerCase()} and ${thread.toLowerCase()} together for Lantern Market.`,
  };
  LANTERN_PATCHES.push(patch);
  const recipe = (result, qty, inputs, award = 2 * xp) => ({ result, level, xp: award, qty, inputs });
  const extra = id => id ? [[id, 1]] : [];
  LANTERN_RECIPES.papermaking.push(recipe(paper, 3, [[fibre, 2], ['paper_reed', 1]]));
  LANTERN_RECIPES.pottery.push(recipe(pottery, batch, [[clay, 2], [fibre, 1], ...extra(glaze)], Math.round(xp * .88)));
  LANTERN_RECIPES.tea_blending.push(recipe(tea, batch, [[pick, 2], ...extra(flavour), [pottery, 1]]));
  LANTERN_RECIPES.kueh_making.push(recipe(kueh, batch, [[pick, 2], ['glutinous_rice', 1], ['coconut', 1], [paper, 1]]));
  return { key, level, patch, pick, fibre, paper, pottery, tea, kueh, gear };
});

// One paper batch supplies the two wearable patterns. One pottery batch
// supplies a jeweller's setting and leaves at least one piece for tea.
export function lanternGearRecipes(craft) {
  const tiers = [...craft].sort((a, b) => a.level - b.level);
  return LANTERN_COLLECTIONS.flatMap(({ level: harvest, gear, paper, pottery, fibre }) => {
    const wear = LANTERN_GEAR[gear[0]].equip.combatLevel;
    const min = Math.max(harvest, workshopLevel(wear));
    const { level, xp } = tiers.find(r => r.level >= min && r.xp > 0);
    const bar = workshopMetal(wear) + '_bar';
    return gear.map((result, i) => {
      const { slot } = LANTERN_GEAR[result].equip;
      const bars = slot === 'body' || slot === 'shield' ? 3 : slot === 'legs' ? 2 : 1;
      const inputs = [
        { id: bar, qty: bars }, { id: fibre, qty: [2, 3, 1][i] },
        { id: i === 2 ? pottery : paper, qty: i === 1 ? 2 : 1 },
      ];
      return { result, level, xp, inputs, tool: 'chisel', upgrade: true };
    });
  });
}
