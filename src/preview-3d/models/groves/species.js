// Crown habits and pigments are chosen from the woodcutting portraits.
// A shape identifier carries the same stature and reach to the field,
// picking, the guide, the cutaway pass and the street in the practice game.
const leaves={
  lime:[0x153f45,0x17603d,0x509535,0xa6cd31,0xe3ec68],
  mint:[0x143949,0x16634f,0x2c9b56,0x77c346,0xc4ed68],
  amber:[0x323d27,0x37692b,0x87a629,0xd5d832,0xffed75],
  olive:[0x192c3f,0x22584c,0x569143,0x95bf45,0xf3e849],
  jewel:[0x1f243d,0x13504b,0x267b48,0x75c439,0xd3e951],
  blue:[0x18375e,0x253d98,0x258dda,0x49dcec,0xe0faff],
  flame:[0x321633,0x851a28,0xd32b16,0xfd7226,0xffdf63],
  orchid:[0x3c1a58,0x6d378a,0xb84aca,0xff80b6,0xffdfbf],
  rose:[0x412248,0x9a3056,0xd94a77,0xfa8fa2,0xffcdbb],
  snow:[0x1d366d,0x4b448c,0x8765b2,0xf3b3b6,0xffedd4],
  indigo:[0x202144,0x423066,0x7654b6,0xbb87db,0xffcfbf],
  fern:[0x223840,0x41632d,0x82963c,0xd6c743,0xffde6c],
  ochre:[0x39273d,0x40512d,0x93982b,0xe18c32,0xffd265],
  willow:[0x154941,0x468328,0x8ec12b,0xccea36,0xfff984],
  teal:[0x122f4a,0x16614c,0x1c9381,0x6eca71,0xf8e563],
};
const wood={
  red:[0x3d2031,0x733426,0xb75630,0xf69546],
  gold:[0x472233,0x904027,0xc87433,0xf6be58],
  umber:[0x351f30,0x603426,0x94522f,0xdb9557],
  pale:[0x582735,0xa75d37,0xe4a459,0xffdda0],
  white:[0x583549,0xa17064,0xebbd8d,0xffecd0],
  purple:[0x272158,0x483599,0x9369d0,0xffacda],
  damson:[0x3c1842,0x82337a,0xcb5981,0xffad63],
  ebony:[0x251933,0x4b293b,0x763841,0xca7354],
};
// Height, half spread, growth form, foliage, bark, blossom/fruit, pigment, trunk curve.
const forms={
  tree:[1.964,.767,'vase','jewel','red','daisy',0xffdb29,.037],
  leaning_palm:[2.174,.908,'palm','lime','pale','nuts',0xa7cb27,.565],
  port_Malaysia_bamboo:[2.527,.79,'culms','ochre','gold','',0,.118],
  port_Indonesia_bamboo:[2.446,.87,'culms','jewel','umber','',0,.191],
  port_rain_tree:[1.934,1.244,'umbrella','olive','umber','fans',0xe4a9b7,.275],
  port_meranti_tree:[2.756,1.063,'tiers','jewel','umber','',0,.081],
  port_sea_apple_tree:[2.116,.946,'fork','olive','white','cotton',0xffeed9,.198],
  port_tree:[1.988,.916,'fork','jewel','umber','',0,.198],
  port_mangrove:[2.132,1.019,'stilts','jewel','red','',0,.102],
  port_teak:[2.35,.803,'rosette','olive','umber','cotton',0xfefaee,.047],
  port_mahogany:[2.457,.91,'tiers','ochre','umber','russet',0xea6b36,.037],
  oak:[2.13,.93,'old','olive','umber','acorns',0xc66638,.121],
  willow:[2.45,1.013,'veil','willow','gold','',0,.161],
  rain_tree:[2.2,1.18,'umbrella','lime','umber','',0xc7d626,.091],
  yew_tree:[2.35,.79,'spire','jewel','umber','berries',0xd31832,.059],
  magic_tree:[2.46,.87,'spiral','blue','purple','pearls',0x78fffa,.173],
  ancient:[2.21,1.12,'spiral','amber','gold','pearls',0xffb338,.184],
  bamboo:[2.23,.69,'culms','lime','gold','',0,.152],
  angsana:[2.12,.91,'round','lime','gold','daisy',0xffc42a,.067],
  teak:[2.43,.82,'rosette','jewel','gold','',0xf6e354,.022],
  mangrove:[1.79,.84,'stilts','mint','umber','',0,.099],
  mahogany:[2.29,.83,'rosette','jewel','umber','russet',0xd1662c,.081],
  tembusu:[1.84,1.079,'fork','olive','gold','daisy',0xfff5cd,.241],
  gelam_tree:[2.14,.872,'paper','lime','white','cotton',0xffe7b1,.153],
  sea_apple_tree:[2.04,.864,'bowl','jewel','umber','cotton',0xffefef,.111],
  simpoh_tree:[1.65,.761,'rosette','fern','red','daisy',0xffc72a,.099],
  nyatoh_tree:[2.18,.878,'tiers','ochre','umber','russet',0xffac35,.048],
  jelutong_tree:[2.53,.793,'vase','amber','pale','',0,.071],
  keruing_tree:[2.26,.89,'vase','jewel','gold','wings',0xbb5627,.061],
  seraya_tree:[2.39,.912,'rosette','mint','red','daisy',0xffdf80,.04],
  meranti_tree:[2.56,.952,'umbrella','lime','umber','',0xdf664a,.085],
  chengal_tree:[2.545,1.174,'buttress','olive','umber','',0,.054],
  starfall_banyan:[2.53,1.015,'banyan','teal','gold','stars',0xffda49,.085],
  moonlit_kapok:[2.77,.964,'fork','snow','white','daisy',0xfff8e9,.138],
  keramat_tree:[2.26,.95,'sacred','indigo','umber','stars',0xffce69,.161],
  empyrean_fig:[2.61,1.063,'banyan','orchid','damson','stars',0xffb7f1,.182],
  balau_tree:[2.575,.946,'column','jewel','gold','pods',0xf29926,.024],
  damar_tree:[2.481,.993,'tiers','amber','gold','resin',0xffb32d,.04],
  danga_resak:[2.06,1.002,'old','mint','gold','resin',0xf8b824,.073],
  endau_merbau:[2.51,1.071,'umbrella','jewel','ebony','flecks',0xf1cc48,.103],
  flame_tree:[1.895,.973,'bowl','flame','gold','daisy',0xff6919,.127],
  golden_penda_tree:[2.114,.911,'round','jewel','umber','cotton',0xfcc200,.092],
  kempas_tree:[2.42,.869,'column','ochre','red','',0,.039],
  merbau_tree:[2.314,.846,'fork','olive','red','daisy',0xfffeed,.152],
  paper_mulberry:[1.946,.839,'rosette','jewel','white','berries',0xf62e2f,.059],
  pulai_tree:[2.293,.949,'round','lime','pale','',0,.052],
  rhu_tree:[2.46,.812,'sprays','mint','red','',0,.025],
  riau_kempas:[2.674,1.036,'buttress','teal','red','',0,.042],
  saga_tree:[1.924,.901,'bowl','jewel','red','berries',0xf1261e,.114],
  sea_almond_tree:[2.21,1.067,'tiers','olive','pale','russet',0xeca24a,.018],
  tanjong_tree:[1.774,.825,'old','lime','umber','acorns',0xee8227,.077],
  trumpet_tree:[2.18,.922,'bowl','rose','gold','trumpet',0xffbad6,.176],
  palm:[2.35,.921,'palm','lime','gold','nuts',0xd88e33,.089],
  coconut_palm:[2.353,.986,'palm','jewel','pale','nuts',0xa6972f,.241],
  nipa_palm:[1.656,.964,'fan','mint','umber','nuts',0x99542e,.089],
  pine:[2.41,.741,'spire','teal','umber','cones',0x994519,.034],
};
export const originalSpecies=id=>Object.hasOwn(forms,id);
export function habit(id) {
  if(originalSpecies(id))return forms[id];
  if(/bamboo|buluh/.test(id))return forms.bamboo;
  if(/nipa/.test(id))return forms.nipa_palm;
  if(/coco|palm/.test(id))return forms.coconut_palm;
  if(/trumpet|pink|sakura/.test(id))return forms.trumpet_tree;
  if(/pine|fir_|spruce|christmas/.test(id))return forms.pine;
  return forms.tree;
}
export function specimen(id){
  const [h,r,shape,canopy,bark,ornament,colour,sway]=habit(id);
  let seed=73;
  for(const c of id)seed=Math.imul(seed,31)+c.charCodeAt(0)>>>0;
  return {id,h,r,shape,p:leaves[canopy],w:wood[bark],ornament,colour,sway,spin:seed%628*.01};
}
