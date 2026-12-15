// Each bulb has one home. Keep the exchange keyed by species so the route
// can change order without moving any earned lights or changing a trade.
import { PARADE_BOSSES, PARADE_MONSTERS } from './paradeHunts.js';
import { CHRISTMAS_GOODS } from './christmas.js';

export const PARADE_PAGE = 'orchard-night-parade';
export const PARADE_TITLE = 'Keeper of the Christmas Lights';

// Each pair is wearable by all classes and fits the boss's reward tier.
export const PARADE_OUTFITS = {
  parade_marzipan: ['christmas_santa_body', 'christmas_santa_ring'],
  parade_clockwork: ['christmas_gingerbread_ring', 'christmas_peppermint_cape'],
  parade_aurora: ['christmas_reindeer_amulet', 'christmas_robin_cape'],
  parade_midnight: ['christmas_star_amulet', 'christmas_star_cape'],
};

const patterns = {
  crumb: ['Biscuit whiskers', 'santa'],
  puff: ['Snowy nest', 'snowman'],
  mint: ['Spiral shell', 'peppermint'],
  cocoa: ['Toasty paws', 'reindeer'],
  parcel: ['Jumping jack', 'elf'],
  waffle: ['Waffle wings', 'gingerbread'],
  pandan: ['Pandan candle', 'evergreen'],
  bauble: ['Coral bauble', 'bauble'],
  post: ['Special delivery', 'post'],
  truffle: ['Chocolate tusk', 'pudding'],
  jelly: ['Jelly fawn', 'penguin'],
  holly: ['Berry tail', 'holly'],
  drum: ['Little drummer', 'nutcracker'],
  globe: ['Village shell', 'globe'],
  dancer: ['Sugar plum', 'poinsettia'],
  rocker: ['Pony ride', 'carousel'],
  tinsel: ['Tinsel curl', 'cracker'],
  wreath: ['Winter roost', 'robin'],
  lantern: ['Seabed shimmer', 'bells'],
  choir: ['Christmas carol', 'choir'],
  train: ['Winter railway', 'polar'],
  kite: ['Paper frost', 'snowflake'],
  sleigh: ['Flying runner', 'sleigh'],
  comet: ['Comet trail', 'star'],
  marzipan: ['Sugared crown', 'gingerbread', 'santa'],
  clockwork: ['Lion dance', 'nutcracker', 'carousel'],
  aurora: ['Northern sky', 'reindeer', 'snowflake'],
  midnight: ['Midnight wish', 'star', 'bells'],
};

export const PARADE_LIGHTS = {};
export const PARADE_ROUTE = [...PARADE_MONSTERS, ...PARADE_BOSSES].map(hunt => {
  const key = hunt.id.slice('parade_'.length);
  const [label, ...themes] = patterns[key];
  const gifts = themes.map(t => 'christmas_' + t + '_gift');
  const boss = PARADE_BOSSES.includes(hunt);
  const cost = boss ? 1 : 3;
  const light = 'parade_light_' + key;
  const rewards = gifts.map(g => CHRISTMAS_GOODS[g].name).join(' and ');
  PARADE_LIGHTS[light] = {
    name: label + ' light', icon: '🏮', stackable: true, value: boss ? 60 : 2,
    parade: { cost, gifts, rewards },
    examine: `From ${hunt.name} in ${hunt.zone}. Trade ${cost} for ${rewards} in your backpack. Your tree stays lit.`,
  };
  return { ...hunt, light, boss };
});

export const PARADE_BY_NPC = new Map(PARADE_ROUTE.map(h => [h.id, h]));
