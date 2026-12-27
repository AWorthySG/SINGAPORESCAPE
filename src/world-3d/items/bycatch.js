import {swimmers} from '../../preview-3d/models/catches.js';
import {red,pearl,ink,silver,gold,sky,teak,brass,glass,jade,grape,amber} from './materials.js';

// Index by the primary harvest. These are the bycatch species, with their
// own body plan and markings. Scales, cases and teeth are made separately.
const shoal={
  anchovy:['minnow',0xb5e6f4,0x338eae,0xbcccd7,'lateral',pearl],
  sardine:['minnow',0x8cb9b5,0x245d73,0xb6b1a1,'lateral',gold],
  glass_perchlet:['bream',0xc6e8ee,0x779192,0xd3adb3,'gills',silver],
  mackerel:['torpedo',0x8bc49a,0x286675,0x44636a,'bars',0x284e49],
  trout:['minnow',0xc2d8f8,0x5b8c7f,0x916c51,'lateral',sky],
  striped_mullet:['carp',0x9dbaab,0x50685d,0x476262,'pinstripes',0x334d59],
  milkfish:['bream',0xe2e9be,0x658380,0xe8d538,'tail',brass],
  salmon:['fusiform',0xe98149,0x535f54,0xb95427,'spots',pearl],
  belida:['knife',0xbd925b,0x674a3a,brass,'pepper',teak],
  tuna:['torpedo',0xc3d8dc,0x275476,0x5d7890,'pinstripes',0x275173],
  queenfish:['trevally',0x8edbcd,0x377886,0x687863,'freckles',ink],
  white_pomfret:['disk',0x607987,ink,0x373a52,'gills',0x9eacb4],
  tenggiri:['torpedo',silver,0x365a71,jade,'lateral',gold],
  longfin_trevally:['trevally',0xd7cdc4,0x3e7c80,0x346d73,'tail',teak],
  swordfish:['bill',silver,0x353f8f,0x23567a,'bars',0x4583aa],
  diamond_trevally:['trevally',0xfacf52,0xab7836,amber,'bars',ink],
  giant_trevally:['trevally',0x9ebec1,0x408682,0x204ee4,'pepper',0x2254c6],
  dorado:['trevally',0xe8d546,0x26a9a2,0x4382a8,'spots',0x3673c5],
  bluefin_tuna:['torpedo',silver,0x222f4d,0x758db5,'tail',gold],
  sailfish:['bill',0x92d7ef,0x234d7c,0x446dbe,'bars',glass],
  moonfish:['disk',0xc0d4e9,0x49848e,0xf9b676,'gills',pearl],
  gourami:['bream',0xc3b580,0x47633e,0x685a36,'rosettes',teak],
  tilapia:['bream',0xa7a489,0x3a5144,0xb03d31,'bars',0x464435],
  tiger_barb:['carp',silver,0x76858b,red,'tail',ink],
  pike:['pike',0xbdbe75,0x315439,0xa57736,'scales',0x6e741d],
  red_snapper:['snapper',0xb37258,0x63322e,0xc25230,'bars',0xf8d1bf],
  peacock_bass:['bass',0xe8ce4d,0x73882e,0xdf6023,'bands',0x29412a],
  mangrove_jack:['snapper',0xea9ca2,0x995552,0xf47854,'tail',0x281f26],
  red_drum:['bream',0x929c92,0x4f5763,0x424351,'bars',ink],
  golden_snapper:['snapper',0xe59759,0xa0553d,red,'lateral',gold],
  speckled_temensis:['bass',gold,0x568e45,red,'ocelli',ink],
  coral_trout:['bass',0xe7714c,0xc6352d,0x9c3237,'spots',0x2667c8],
  grouper:['bass',0xcdba81,0x635c45,0x846434,'spots',0xee7024],
  rabbitfish:['bream',0x8ac6ab,0x546740,0x93cb31,'pinstripes',gold],
  hybrid_grouper:['bass',0xbd9264,teak,0x93734f,'rosettes',0x5b3c25],
  climbing_perch:['goby',0xceb179,0x755034,0x966935,'freckles',0x212026],
  marble_goby:['goby',0xba7953,0x574338,brass,'bands',teak],
  barramundi:['bass',0x9fa28b,0x383d41,0x354540,'gills',0x686352],
  threadfin:['bony',silver,0x4091a2,0xd1c754,'lateral',pearl],
  sand_whiting:['minnow',0xe0d598,0x556d6a,0xb5c98c,'bars',0x9d9968],
  crescent_grunter:['bream',0x819371,0x3a4345,0x789058,'pepper',ink],
  cobia:['pike',0x777991,0x48475c,ink,'lateral',silver],
  ikan_keli:['cat',0x756b57,0x383339,0x615041,'pepper',pearl],
  eel:['eel',0xab873f,0x493824,0xd9a63a,'pepper',0x5f4a39],
  giant_snakehead:['pike',0x9e8e66,0x493c37,ink,'lateral',0x372624],
  empyrean_voidfin:['eel',0xb68ea8,0x3d3b60,grape,'spots',sky],
};
export function hasRelative(id){
  return typeof id==='string'&&id.startsWith('field_find_raw_')&&Object.hasOwn(shoal,id.slice(15));
}
export function catchRelative(m,source,t=0) {
  const key=source.slice(4),profile=shoal[key];
  if(!profile)return false;
  m.group(0,.469,0,1.718,()=>swimmers(m,key,t,false,profile),.812);
  return true;
}
