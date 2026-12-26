// One family of glazes and reliefs from a market plant through its paper,
// ceramics, sweets and drinks. Resolve through the crafting collections so
// the same pair of ingredients consistently leads to the same design.
import {LANTERN_COLLECTIONS} from '../../data/lanternMarket.js';
import {MONSOON_COLLECTIONS} from '../../data/monsoonTrades.js';
import {tone,shade,ink,brass,gold,pine,grape,jade,red,sky,jute,silver,wood} from './materials.js';

const lantern={
  lantern:['lamp',0xd1382b,0xffc650],kingfisher:['bird',0x1569ac,0xec8729],
  kite:['kite',0x138e83,0xe44080],koi:['fish',0xee6421,0x204b72],
  orchid:['flower',0x9c318b,0xfcbe47],windmill:['spinner',0x22669f,0xf13257],
  bamboo:['reed',0x477c31,0xbad053],ferry:['sail',0x136191,0xdc422a],
  butterfly:['wings',0x5633a1,0x56cbba],pineapple:['fruit',0xeca123,0x40682c],
  shophouse:['house',0x148577,0xdb4a25],hornbill:['bill',0x203054,0xec7620],
  lotus:['lotus',0xc44170,0x358877],thunder:['bolt',0x3b4972,0xfed342],
  seashell:['shell',0x2196a3,0xd6674f],otter:['otter',0x864228,0x329aa1],
  compass:['compass',0x105382,0xd89333],fox:['fox',0xe35624,0x522439],
  rabbit:['rabbit',0x375d9b,0xeda457],sunbird:['song',0x9c304b,0xffb42c],
  firefly:['firefly',0x206960,0xf3d731],phoenix:['phoenix',0xbc243a,0xff951b],
  qilin:['qilin',0x13826b,0xf9be4f],eclipse:['moon',0x352853,0xf7b944],
};
const monsoon=[
  ['hopper',0x167050,0x93c64a],['flower',0xd54469,0xe9b537],['reed',0x8b8838,0x3e7a37],
  ['leaf',0x27834d,0xb4ce47],['wave',0x006f96,0xe25332],['cloud',0x786598,0xed92ab],
  ['lotus',0xae3273,0xd99439],['bird',0x0c97b4,0xde6f22],['shell',0x4598be,0xd79b64],
  ['wings',0x4253ac,0xe94a6c],['spots',0x95412a,0xf3a552],['comb',0xb9591c,0xeb9813],
  ['bud',0xe29b19,0x548749],['spines',0x784625,0xdd9835],['cloud',0x3587b0,0xc2ddff],
  ['fruit',0x659236,0xef8319],['seeds',0x7c352b,0xb97536],['gecko',0x167b66,0xa2c533],
  ['scales',0x813146,0xe57538],['vein',0xb39362,0x806748],['fish',0x367e81,0xb97036],
  ['firefly',0x294056,0xff8a29],['lotus',0x887096,0xdf8caf],['rain',0x3562b6,0x77d7ec],
  ['lamp',0xe1491d,0xe6bc23],['rabbit',0x6663a1,0xe7af4b],['phoenix',0xbf314c,0xfa9e1d],
  ['prism',0x248e9a,0xb252be],['moon',0x4d2c78,0xe68537],['dragon',0x14688f,0xf0993d],
];
const groups=new Map();
const add=(def,line,series,fields)=>{
  const [motif,c,accent]=line;
  for(const role of fields)groups.set(def[role],{motif,c,accent,series,role,def});
};
for(const row of LANTERN_COLLECTIONS)if(lantern[row.key])
  add(row,lantern[row.key],'lantern',['pick','fibre','paper','pottery','tea','kueh']);
for(const [index,row] of MONSOON_COLLECTIONS.entries())if(monsoon[index])
  add(row,monsoon[index],'monsoon',['herb','fibre','filling','spice','paper','pottery','tea','kueh','kopi']);
export const collection=id=>groups.get(id);
const workshop={
  pot:[wood,brass,'wave'],bowl:[0x995932,wood,'reed'],jug:[0xb76b49,jute,'bud'],
  pie_dish:[0xab6039,jute,'dots'],lotus_cup:[0xc5578b,jade,'lotus'],
  straw_glaze_bowl:[0xb47937,pine,'reed'],abalone_gaiwan:[0x299f98,grape,'shell'],
  sapphire_teapot:[0x224fcc,gold,'prism'],jasper_cup:[0x9a3032,gold,'spots'],
  azurite_flask:[0x0e5b9a,sky,'wave'],rhodonite_pot:[0xbd4572,ink,'vein'],
  fluorite_gaiwan:[0x884fa6,0x62cca9,'prism'],changi_salt_jar:[0x497383,silver,'sail'],
  terracotta_teacup:[0xba4a2a,jute,'bud'],red_clay_teapot:[0x9a381d,red,'flower'],
  porcelain_tea_cup:[0x164e9d,sky,'bird'],celadon_tea_jar:[0x338773,0xc2c26b,'reed'],
};
export const studioPot=id=>Object.hasOwn(workshop,id);
export function glazeFor(id){
  const order=groups.get(id);
  if(order)return order;
  const c=tone(id,0x2e8792);
  const [hue,accent,motif]=workshop[id]||[shade(c,.714),c,'flower'];
  return {c:hue,accent,motif};
}
