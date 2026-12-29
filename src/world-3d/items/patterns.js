// A pattern belongs to the item. Both hands, the fitting room, and the
// loose model on the ground resolve it through the same entry.
import {ITEMS} from '../../data/items.js';
import {NPCS} from '../../data/npcs.js';
import {MONSOON_BOSSES} from '../../data/monsoonHunts.js';
import {MONSOON_COLLECTIONS} from '../../data/monsoonTrades.js';
import {LANTERN_COLLECTIONS} from '../../data/lanternMarket.js';
import {wardrobes} from '../../preview-3d/models/wardrobe.js';
import {finds,findColour,finishInlay} from './inlay.js';
import {collection,winterGlaze} from './collections.js';
import {tone,shade,pigment,seedOf,gold,silver} from './materials.js';

// Metal, ferrule, stone, wire pattern. A change in profile as well as
// surface finish makes consecutive tiers legible under warm evening light.
const metals={
  bronze:[0xc47340,0x88402a,0x2cd9ad,'bar'],
  iron:[0x69758d,0xc9dcdb,0xd64945,'rivets'],
  steel:[0xa4bed0,0x385986,0x27d6f0,'reed'],
  mithril:[0x396eca,0xd0dfef,0x95f5ec,'wave'],
  adamant:[0x409056,0x194b46,0xe2ef61,'leaf'],
  rune:[0x23bfcb,0x334c96,0xf4d156,'knot'],
  dragon:[0xc52234,0xf9a133,0x48ded3,'scales'],
  obsidian:[0x452957,0xbd709d,0xff528b,'fang'],
  orichalcum:[0xef7350,0x87385b,0x41e6eb,'wings'],
  jade:[0x43c88a,0xffd45d,0x146975,'reed'],
  starmetal:[0x5062c7,0x9edefe,0xef5eda,'stars'],
  celestial:[0xb779e7,0xf8d968,0x4e6acb,'moon'],
  eternal:[0xeaad36,0x9c4460,0x88ffe6,'knot'],
  empyrean:[0x98d7f9,0x4861a9,0xe559a2,'wings'],
  sunstone:[0xeb772b,0xffe560,0xa61b3f,'sun'],
  tempest:[0x336ad3,0x67e4fd,0xffeb64,'bolt'],
  verdant:[0x67bd55,0x126c57,0xffc133,'leaf'],
  eclipse:[0x702ccc,0xf1ae4e,0xff436c,'moon'],
  aurora:[0x47dce4,0x7256c7,0xff76bf,'wave'],
  aworthy:[0xffc335,0xaa2a39,0x36e7de,'stars'],
};
const grades=Object.keys(metals);
const wood={oak:'iron',willow:'adamant',maple:'orichalcum',yew:'bronze',magic:'starmetal',teak:'bronze',
  rattan:'bronze',serpent:'jade',coral:'orichalcum',orchid:'celestial',dark:'obsidian',twisted:'eclipse',crystal:'empyrean'};
const workshops={
  batik_cape:[0x146a79,0xfbbc54,0xff8678,'flower'],
  songket_cape:[0x8e1545,0xfbd059,0xeb9445,'knot'],
  warlord_cape:[0x643952,0xd1957b,0xfd4d43,'fang'],
  fire_cape:[0xce3229,0xff8e1b,0xffdf42,'sun'],
  garuda_wings:[0xb81f27,0xfecb52,0xf4f7ef,'wings'],
  revenant_cape:[0x3f6258,0x93dd96,0xd0f3e5,'fang'],
  trades_cape:[0x30559d,0x73cbaa,0xffe66f,'bar'],
  champions_cape:[0xaa1c31,0xfbcb3e,0x65f6ec,'stars'],
  shadow_cloak:[0x281a39,0x844ea7,0xe977be,'moon'],
  silk_sash:[0xef9cbd,0xf7e4d2,0xc52d50,'knot'],
  golden_sash:[0xf4a624,0xd34c2a,0x96ffe2,'knot'],
  pilgrim_cape:[0x72422d,0xf1bd61,0xfeebc8,'sun'],
  lantern_cape:[0xac1529,0xf6ba44,0x2fb69c,'lamp'],
  mosquito_net_cape:[0x89b8ac,0xf0eed5,0xb4ddff,'reed'],
  moonwake_mantle:[0x29367f,0x68bde5,0xffeba8,'moon'],
  ramie_mantle:[0xffebcc,0x2a8068,0x22cb89,'leaf'],
  raid_ember_mantle:[0x8f1630,0xffb539,0xff6437,'sun'],
  expedition_melaka:[0xb33624,0xfec072,0xffefd5,'bar'],
  expedition_macritchie:[0x215547,0x9bd33a,0x39d297,'leaf'],
  merdeka_medallion:[0xcc152d,0xffcd5b,0xfff7dd,'moon'],
  merlion_amulet:[0x62b9de,0xffcd5b,0xfff7dd,'wave'],
  djinn_lamp:[0xdf8c29,0xffdc53,0x359eef,'stars'],
  ring_of_kampong:[0x10685e,0xefbb42,0xf87840,'house'],
  slayer_ring:[0x452b55,0xe9bb4a,0xe2506c,'fang'],
  expedition_haw_par:[0xf5881b,0x543431,0x3adcbc,'fang'],
  expedition_fort:[0x32532c,0xf2c636,0xec4c3f,'stars'],
  expedition_buloh:[0x204768,0xfade5a,0x60dee9,'wings'],
  expedition_timah:[0xbb405b,0xa2e2a7,0xff857d,'flower'],
  expedition_johor_bahru:[0x0e6963,0xf8b94c,0xe24e53,'bar'],
  expedition_tanjung_pinang:[0x56bfa0,0xd5625d,0xffefb8,'wave'],
  raid_lantern_charm:[0xff6223,0x26a676,0xffde76,'sun'],
  raid_tidemark_ring:[0x1fb9a6,0x335d85,0xe0eee9,'wave'],
  raid_straits_crown:[0x243b8e,0xfbc549,0x60ecd0,'wave'],
  raid_tempest_treads:[0x25469a,0xd4edf7,0xffd23f,'bolt'],
  raid_forge_grips:[0x1d2c4c,0xca7133,0xf0bc45,'rivets'],
  jasper_swallow:[0x9e343f,0xd09247,0xbdddce,'bird'],
  honeyglass_pendant:[0xf1861b,0x823527,0xfdef86,'sun'],
  pearl_amulet:[0xead4cc,0x065670,0xd6fffd,'moon'],
  cowrie_current_ring:[0x2bb69a,0xabddfa,0xeec679,'wave'],
  wooden_shield:[0xb27b43,0x804733,0x89ceae,'bar'],
  treant_shield:[0x347d4c,0xaf5e35,0xbede43,'leaf'],
  island_aegis:[0x196395,0xf3b035,0x52e9f5,'wave'],
  granite_shield:[0x656c81,0xb5bbc4,0xdc8844,'rivets'],
  fluorite_aegis:[0x7060b8,0x86c9ba,0x5efdef,'stars'],
  pistol_shell_buckler:[0x3f5768,0xa5b7d2,0xff976e,'rivets'],
  azurite_codex:[0x145ea4,0xebae31,0x65dde9,'reed'],
  novice_tome:[0x953b1c,0xe99038,0x8fe4e6,'leaf'],
  arcane_tome:[0x653ca2,0xe9b548,0x67ceff,'stars'],
  merlion_tome:[0x217c90,0xffefbe,0x4eefe9,'wave'],
  abyssal_margin_tome:[0x242957,0xdc6682,0x70baff,'moon'],
  leather_whip:[0x813f27,0xa9632b,0xf3ce8f,'bar'],
  studded_whip:[0x654039,0x95704f,0xceced6,'rivets'],
  charcoal_wok:[0x363345,0xdc6426,0xffbe55,'sun'],
  ochre_tooth_dagger:[0xdb9147,0x73412e,0xfff7d6,'fang'],
  pontoon_spear:[0x437e86,0xdf8129,0x4bdce1,'reed'],
  saltline_longbow:[0x25798b,0xb3eef5,0xdf5329,'wave'],
  mangrove_orb:[0x27856e,0xa27135,0xb9ff66,'leaf'],
  monsoon_pistol:[0x245a83,0x61d7bb,0xffb95d,'rain'],
  kilnheart_censer:[0xb54b2b,0xeb9947,0x46d196,'sun'],
  peranakan_lattice_fan:[0x21767d,0xf7689e,0xf2d568,'flower'],
  rainridge_katana:[0x56689a,0x2dcccf,0xf1cb53,'rain'],
  starwell_staff:[0x493785,0xe6b353,0xa9eafa,'stars'],
  tarnline_casting_rod:[0x0e6e6b,0xf3bd58,0xf87978,'wave'],
  merlion_blade:[0xd7eef5,0xe5a83e,0x0d938a,'wave'],
  worthy_sigil:[0xbc1e4c,0xffc639,0x6fead4,'stars'],
  seraph_blade:[0xfbdf9d,0xd68b38,0x36c8e8,'wings'],
  void_blade:[0x49306c,0x1d224f,0xf054c5,'moon'],
  megalodon_jaw:[0x739bb5,0xf6c896,0xcc4d47,'fang'],
  tiger_kris:[0xe5ac59,0x75392a,0xe05025,'fang'],
  tiger_fang:[0xeda449,0x401d24,0x77dfad,'fang'],
  granite_maul:[0x838aa2,0x4a425a,0x83ffd7,'rivets'],
  kelong_claw_warhammer:[0xe45c3f,0x773453,0x3fd0d4,'scales'],
  rift_tyrant_longsword:[0x7444a5,0xa163e3,0x43f2da,'bolt'],
  leviathan_trident:[0x1486ab,0xf7ca5a,0x33ddc6,'wave'],
  cursed_cutlass:[0x7585b2,0x3d235b,0x57e6a9,'fang'],
  apprentice_wand:[0x98492b,0xffb52c,0x2bdfc7,'reed'],
  master_wand:[0x6d429a,0xe5b959,0xd76bcc,'stars'],
  staff:[0xb07447,0xeaad47,0x27bcb2,'bar'],
  mystic_staff:[0x365eb1,0xeac178,0x53d3d7,'stars'],
  ancient_staff:[0x9b8675,0x67403a,0xb333da,'fang'],
  mystic_wand:[0x6b3284,0xefb745,0xef4aab,'moon'],
  imperial_staff:[0xcf3b2d,0xffcf57,0x44e7cb,'sun'],
  lion_sun_wand:[0xd89026,0xdac457,0xf35531,'sun'],
  damar_resin_wand:[0xa54f28,0x60783a,0xffbc26,'leaf'],
  shortbow:[0x995631,0xc5814a,0xf2cb7c,'bar'],
  longbow:[0x62321c,0xd1a559,0x45b9a3,'reed'],
  rhu_shortbow:[0x9c653f,0x5e8f4f,0xfbcc5d,'leaf'],
  supertree_canopy_longbow:[0x993fa3,0x644c9b,0x87ebb8,'wings'],
  fire_staff:[0xcc3318,0xf58218,0xffce2b,'sun'],
  air_staff:[0xa7c6de,0x3e76a7,0xe7ffff,'wings'],
  water_staff:[0x2695c7,0x1d3e78,0x44f9fd,'wave'],
  earth_staff:[0x874f2a,0x508542,0xe5b146,'reed'],
  nature_staff:[0x338356,0x784123,0xb7f747,'leaf'],
  chaos_staff:[0xda5947,0x942750,0xfac436,'bolt'],
  death_staff:[0x343144,0xe2dbbe,0x8ef4b3,'fang'],
  blood_staff:[0xa81631,0x472347,0xff6452,'scales'],
};
const monsoon=new Map(MONSOON_BOSSES.map((b,i)=>[b.id,collection(MONSOON_COLLECTIONS[i]?.paper)]));
const lantern=new Map(LANTERN_COLLECTIONS.map(r=>[r.key,collection(r.paper)]));
// Cloth dyes are independent of the metal or weapon at the same tier.
// Match the painted item, then apply the owner's field finish below.
const fabrics=new Map();
function suit(ids,base,edge,gem,mark){
  const swatch=[base,edge,gem,mark];
  for(const id of ids.split(' '))fabrics.set(id,swatch);
}
suit('wizard_hat wizard_robe_top wizard_robe_bottom',0x203e93,0xffba37,0x9fdaff,'stars');
suit('mystic_hat mystic_top mystic_bottom',0x702587,0xe6a951,0xff8bd7,'moon');
suit('astral_hat astral_robe_top astral_robe_bottom starhide_coif starhide_body starhide_chaps',
  0x203575,0xffbd39,0xffdf81,'stars');
suit('eternal_hat eternal_robe_top eternal_robe_bottom eternalhide_coif eternalhide_body eternalhide_chaps',
  0xffefd6,0xe19420,0xffac22,'sun');
suit('moonvine_diadem',0x73895c,0xd8d5ec,0xc48fe8,'moon');
suit('lion_sun_robe',0xffdd9b,0xf69621,0xe67230,'sun');
suit('studded_body',0x974733,0xf1ad5d,0xb6d4e4,'rivets');
suit('coif',0x667895,0xd7e6ed,0xe6aa41,'rivets');
suit('leather_body leather_chaps',0x8a4027,0xd17837,0xe6ac47,'bar');
suit('dragonhide_coif dragonhide_body dragonhide_chaps',0x1b7240,0xffb532,0x9ee251,'scales');
suit('hydra_leather',0x639928,0xe49c3b,0x9bdd42,'scales');
suit('silk_headdress',0x173454,0xffc456,0xf46385,'flower');
suit('silk_dancer_top silk_dancer_skirt',0xff8b9d,0x286364,0xffca5c,'flower');
suit('golden_headdress golden_dancer_top golden_dancer_skirt',0xffdfbd,0xda922e,0xf36b86,'flower');
suit('jade_headdress jade_dancer_top jade_dancer_skirt',0x25955d,0xffbf45,0xff7084,'flower');
suit('eternal_headdress eternal_dancer_top eternal_dancer_skirt',0xffedce,0xe59623,0xffae3e,'sun');
for(const [tier,c,edge,gem] of [
  ['aworthy',0x1d3466,0xffbb41,0x37dae8],['sunstone',0xa21b39,0xffb934,0xf76a29],
  ['tempest',0x304886,0xcad9f3,0x6efbff],['verdant',0x15613e,0xffc44c,0x87dd37],
  ['eclipse',0x391d4b,0xc48960,0xc763ed],['aurora',0x56798b,0xffbb9f,0x70edeb],
]){
  for(const cut of ['full_helm','platebody','platelegs','plateskirt','chainbody','med_helm','scout_hood',
    'scout_jerkin','scout_breeches','hide_coif','hide_body','hide_chaps','hat','robe_top','robe_bottom',
    'headdress','dancer_top','dancer_skirt','gauntlets','boots']){
    const arcane=cut==='hat'||cut==='robe_top'||cut==='robe_bottom';
    const main=arcane&&tier==='aworthy'?0xffe6ce:arcane&&tier==='aurora'?0xab79bd:c;
    fabrics.set(tier+'_'+cut,[main,edge,gem,metals[tier][3]]);
  }
}
const family={plate:0x6684ab,robes:0x643ea4,leather:0xad643b,hide:0x297961,dancewear:0xcc365e};
const marks=['wave','bolt','knot','sun','leaf','scales','stars','fang','wings','moon'];
function hueColour(h){
  const channel=offset=>Math.round(48+178*Math.max(0,Math.min(1,Math.abs(((h/60+offset)%6)-3)-1)));
  return channel(0)<<16|channel(4)<<8|channel(2);
}
function jewel(key,defaultStone){
  if(/ruby|garnet|fire|blood/.test(key))return 0xea2646;
  if(/jade|emerald/.test(key))return 0x1bd790;
  if(/sapphire|sea|water/.test(key))return 0x258be7;
  if(/diamond|ice|frost/.test(key))return 0x92eeff;
  return defaultStone;
}
function design(id,item) {
  const base=item.fieldBase||id,raw=ITEMS[base]||item;
  const key=base.split('_')[0],eq=raw.equip,seed=seedOf(base);
  const sig=raw.signature,boss=sig?.boss||raw.bossReward;
  const job=eq?.classId&&wardrobes[eq.classId];
  const festival=raw.christmas ? winterGlaze(raw.christmas) : null;
  const order=monsoon.get(raw.monsoonBoss)||(key==='lantern'?lantern.get(base.split('_')[1]):null);
  const layer=grades.indexOf(key);
  let rank=layer<0?1:Math.floor(layer/4),kind='crafted',line=metals[key];
  if(boss){
    const hue=sig?.hue??(seedOf(boss)%360);
    const tint=pigment(NPCS[boss]?.color,hueColour(hue));
    const edge=sig?.ascended?0xffce5a:hueColour(hue+54);
    line=[tint,edge,hueColour(hue+175),marks[seedOf(boss)%marks.length]];
    rank=sig?.ascended?5:4;
    kind='trophy';
  } else if(festival){
    line=[festival[1],gold,festival[2],festival[0]];rank=3;kind='christmas';
  } else if(order){
    line=[order.c,gold,order.accent,order.motif];rank=3;kind=order.series;
  } else if(job&&base.includes('class_gear_')){
    const gilded=key==='gilded';
    line=[job[1],gilded?gold:job[0],job[2],marks[seedOf(eq.classId)%marks.length]];
    rank=gilded?4:2;kind='class';
  } else if(workshops[base]){
    line=workshops[base];rank=['staff','shortbow','longbow','apprentice_wand','leather_whip'].includes(base)?0:3;kind='workshop';
  } else if(line)kind='forge';
  else if(wood[key]){
    const tier=metals[wood[key]];
    line=[tone(key,tier[0]),...tier.slice(1)];rank=Math.floor(grades.indexOf(wood[key])/4);
  } else {
    const c=pigment(raw.color,tone(base,family[eq?.family]));
    line=[c,eq?.family==='robes'?silver:gold,jewel(base,hueColour(seed%360)),marks[seed%marks.length]];
    rank=raw.sidegrade?3:Math.min(4,Math.floor(Math.max(0,...Object.values(eq?.req||{}))/65));
  }
  const [metal,edge,stone,mark]=fabrics.get(base)||line;
  const find=finds.get(item.fieldMaterial);
  const gem=find?findColour(find):stone;
  const c=finishInlay(item,metal);
  return {id,base,seed,rank,kind,c,edge,gem,mark,shadow:shade(c,.54),shine:shade(c,1.42),
    field:!!item.fieldBase,boss,season:raw.christmas,theme:order?.def?.key,job:eq?.classId,type:eq?.weaponType,family:eq?.family,
    tome:eq?.tome||base.endsWith('_tome'),box:eq?.tackleBox,quiver:base.includes('quiver')};
}
const cache=new Map();
export function patternFor(id){
  if(!id||!ITEMS[id]?.equip)return null;
  if(!cache.has(id)){
    if(cache.size>=1024)cache.delete(cache.keys().next().value);
    cache.set(id,design(id,ITEMS[id]));
  }
  return cache.get(id);
}
export function overpaint(pattern,c){
  return pattern?{...pattern,c,shadow:shade(c,.54),shine:shade(c,1.42),id:pattern.id+'~'+c}:pattern;
}
