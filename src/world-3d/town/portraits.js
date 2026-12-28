// Match the named portraits in assets/creatures/townsfolk and overseas/watch.
// The caller supplies the civilian id even while that person is defending a
// settlement. Their appearance never changes when their interaction changes.
const shirts={
  olive:0x656629,pine:0x1d6a51,fern:0x64a449,jade:0x16947f,teal:0x0b7180,navy:0x263b6e,blue:0x3067b4,sky:0x5f9bde,
  plum:0x8c397d,orchid:0xa554bd,pink:0xe7809c,rose:0xb93355,ruby:0xbe3133,red:0xd84a39,
  amber:0xe27b24,sun:0xe5aa35,honey:0xf3c760,coffee:0x754432,sand:0xc48648,cream:0xffe4af,white:0xfff7de,
  steel:0x6f8097,charcoal:0x372f41,indigo:0x48498b,coral:0xef7a62,aqua:0x49c5ba,
};
const skins=[0xffcf9b,0xffaf75,0xd98048,0xa35231];
const people=new Map();
function add(key,cap,shirt,trim,trade,skin,extra='') {
  people.set(key,{id:key,cap,cloth:shirts[shirt],trim:shirts[trim],trade,skin:skins[skin],extra});
}
const places=['johor_bahru','melaka','george_town','batam','tanjung_pinang','pekanbaru'];
// Cloth, sash and complexion belong to the person in each port. The
// trades around the causeway share a cut, but not a single town uniform.
const trades=[
  ['blue jade 1','amber red 2','coffee blue 1'],
  ['coral pine 1','blue red 1','red blue 1'],
  ['rose blue 0','coffee red 2','pine red 2'],
  ['jade blue 1','jade pine 3','pine ruby 3'],
  ['red amber 1','coffee blue 1','red teal 1'],
  ['cream honey 2','pine sun 2','jade amber 2'],
];
for (const [i,port] of places.entries()) {
  for (const [j,line] of trades[i].entries()) {
    const [c,e,tone]=line.split(' ');
    add(port+['_carpenter','_porter','_smith'][j],['hardhat','band','goggles'][j],c,e,
      ['beam','parcel','ingot'][j],Number(tone),j===0?'pencil':j===1&&(i===4||i===1)?'specs':
      j===1&&(i===5||i===2)||j===2&&i!==2?'moustache':'');
  }
}
// Hosts, provisioners and food stalls are the people a visitor meets first.
add('johor_bahru_guide','grey','ruby','white','cakes',0,'checks');
add('johor_bahru_shop','curl','honey','cream','parcels',2,'beard');
add('johor_bahru_hawker','scarf','amber','jade','mee',1,'apron');
add('melaka_guide','straw','teal','white','bell',2,'moustache');
add('melaka_shop','bun','orchid','pink','vase',0,'brocade');
add('melaka_hawker','curl','white','pine','tarik',2,'apron');
add('george_town_guide','grey','indigo','white','palette',0,'specs');
add('george_town_shop','scarf','navy','pink','spices',0,'brocade');
add('george_town_hawker','cap','white','red','wok',1,'apron');
add('batam_guide','hardhat','blue','sun','cable',1,'belt');
add('batam_shop','grey','blue','sand','toolbox',1,'specs');
add('batam_hawker','curl','pine','charcoal','satay',1,'apron');
add('tanjung_pinang_guide','sunhat','pine','orchid','castnet',1,'scarf');
add('tanjung_pinang_shop','bun','ruby','honey','tea',0,'apron');
add('tanjung_pinang_hawker','scarf','rose','blue','buns',1,'apron');
add('pekanbaru_guide','cap','amber','navy','paddle',2,'moustache');
add('pekanbaru_shop','scarf','rose','sun','cloth',1,'brocade');
add('pekanbaru_hawker','kopiah','pine','cream','soup',1,'moustache');
const villages=[
  'grower pineapple conical 1 teal sun|sawyer timber band 1 cream sun|tapper latex conical 3 amber honey',
  'potter vase band 0 blue navy|clerk ledger band 2 pine blue|kilner bricks band 3 amber blue',
  'tea_picker leaves conical 0 pine red|spicer jars band 2 amber red|miller flour band 2 amber red',
  'mechanic wrench cap 3 blue navy|shipwright wheel band 2 teal pine|weaver batik band 3 rose pine',
  'angler fish conical 2 red blue|netmaker net band 0 jade red|salter salt conical 2 blue red',
  'basketmaker basket conical 0 navy sun|miller sago band 2 pine honey|roaster coffee band 2 amber sand',
];
for (const [i,row] of villages.entries()) {
  for (const entry of row.split('|')) {
    const [job,trade,cap,skin,c,trim]=entry.split(' ');
    add('village_'+places[i]+'_'+job,cap,c,trim,trade,Number(skin),
      job==='clerk'?'specs':['miller','spicer','roaster','angler','salter'].includes(job)?'moustache':'');
  }
}
// Watch colours follow each quayside and village standard. Their post is
// readable from the outline of the helmet and the weapon in the right hand.
const flags=['navy red','red navy','teal amber','navy amber','plum jade','pine red',
  'pine honey','navy red','coffee fern','teal coral','red fern','navy honey'];
for (let i=0;i<flags.length;i++) {
  const id='watch_'+(i>5?'village_':'')+places[i%6]+'_';
  const [cloth,trim]=flags[i].split(' ');
  add(id+'warden','plume',cloth,trim,'spear',[3,1,3,1,2,2,1,1,2,1,1,3][i],'medal');
  add(id+'boat',i>5?'fold':'post',cloth,trim,'hook',[3,2,1,3,3,2,2,3,1,1,2,3][i],[0,2,5,6,7,11].includes(i)?'moustache':'medal');
  add(id+'scout','braid',cloth,trim,'blade',[0,1,1,2,2,3,2,1,3,1,2,2][i],'bow');
}

// Singapore residents. Group rows by district to keep local details together.
const town=`
arena_rival tricorn indigo sky blade sash
life_pagoda_keeper songkok red honey lantern sash
moral_lost_child sports sky honey smallPurse pack
moral_hawker_change bun amber red notes apron
moral_beaten_bandit kerchief coffee charcoal bandage belt
moral_lost_wallet sun teal cream bag vest
moral_temple_box grey cream ruby collection sash
moral_smuggler beanie navy jade sealed belt
moral_rival_stall ribbon ruby white salt apron
moral_farmer_drought conical olive honey pail checks
moral_old_fisherman beanie coffee sky castnet moustache
moral_wounded_scout beret indigo sky aid pack
homecoming_life_auntie_kim curls coral cream pot apron
homecoming_villager songkok teal sun telescope sash
homecoming_town_kampong_salma hood orchid cream cakes apron
homecoming_rq_madam_tan grey red sun vase specs
town_guard helm navy red spear belt
banker bare coffee red key bow
event_merchant conical sky honey scroll pack
farmer conical sky white seeds vest
fletcher feather fern amber bow quiver
hawker curls red cream spatula checks
jade_merchant pillbox pine honey jade belt
life_ah_huat ribbon white red cakes apron
life_auntie_kim curls red ruby soup apron
life_faridah hood pink orchid tiffin brocade
life_hiker sun fern teal stick pack
life_ubin_dad songkok amber cream castnet sash
life_ubin_mum bun pink sun spices brocade
light_priestess halo white sun blessing veil
mage wizard plum sun staff sash
marina_high_roller sun ruby pink cards brocade
mercenary_bruiser bare red amber fists padded
mercenary_duellist tricorn rose honey blade sash
mercenary_sellsword bare pine cream sword belt
mercenary_spear_guard helm blue cream spear belt
museum_curator bun cream teal lens specs
pest_officer patrol olive honey spray belt
rq_ah_peng cap white red skewers moustache
rq_aisha patrol sand olive cub pack
rq_darren pilot red honey whistle sash
rq_diver_kai diver navy sky coral scuba
rq_goh site honey navy ledger specs
rq_hafiz beret pine fern salute belt
rq_kamal pilot coffee sand map pack
rq_keeper_hui sun honey coffee bird moustache
rq_kumar sun fern cream leaves apron
rq_lin hood indigo honey telescope star
rq_madam_tan grey red sun vase specs
rq_mei_ling sun olive honey binoculars pack
rq_monk bare amber honey beads sash
rq_nadia headscarf sand red tea pack
rq_osman beanie blue cream rod moustache
rq_priya bun pine rose flowers brocade
rq_rajoo wrap fern cream stick moustache
rq_ranger_boon sun fern sand calf pack
rq_ranger_siti sun olive sand binoculars belt
rq_rosnah hood pink cream rice brocade
rq_uncle_seng cap white amber bicycle moustache
rq_wei_jie pillbox navy white medal pass
rq_zainab hood orchid amber batik brocade
shadow_broker hood plum orchid greeting star
shopkeeper bare honey cream bag apron
skills_tutor songkok amber coffee scroll specs
slayer_master bare coffee cream sword sash
story_messenger kerchief blue white letter sash
transit_caretaker sun fern cream rake pack
transit_hawker bare sky white tarik moustache
transit_mapmaker hood jade cream map pack
villager bare pine coffee greeting checks
town_changi_adeline sun cream honey jars apron
town_changi_dev cap navy honey lamp pass
town_changi_jasmine sports cream jade bag pack
town_changi_noreen straw pine red castnet brocade
town_changi_suresh chef white red ladle moustache
town_chinatown_aifong bowtie pink honey abacus brocade
town_chinatown_beng kerchief sky amber box belt
town_chinatown_hock grey white rose letter specs
town_chinatown_jia_min bun red honey lantern sash
town_chinatown_xiu knots pine rose lantern brocade
town_kampong_faris comb pine honey trowel apron
town_kampong_hana bun teal honey tape brocade
town_kampong_rahim cap sand ruby broom belt
town_kampong_rani flower coral amber fan brocade
town_kampong_salma hood orchid cream cakes apron
town_kranji_hoon conical blue white apples apron
town_kranji_iman hood pink fern pots brocade
town_kranji_jit turban indigo cream tonic apron
town_kranji_muthu comb white plum chest moustache
town_kranji_nasreen bowtie honey fern shoots apron
town_marina_celia beretRed pine red board sash
town_marina_imran sun plum ruby violin bow
town_marina_jolene curls pink honey parcel bow
town_marina_maya bun navy rose ledger pass
town_marina_wei pilot sand coffee lights belt
town_punggol_elaine sun sky sand binoculars pack
town_punggol_fen netcap rose white spatula apron
town_punggol_han sports fern red seedling belt
town_punggol_meena flower sun teal plates checks
town_punggol_samir curls cream fern hammer vest
town_rift_esme hood teal honey lamp star
town_rift_halimah bun amber red letter sash
town_rift_idris ribbon sand coffee hammer belt
town_rift_linette beretStar plum honey telescope star
town_rift_yusuf pilot pine ruby torch pack
town_temasek_farah bowtie sand honey scroll specs
town_temasek_meiqi bowtie red cream timber checks
town_temasek_ming tuft coffee blue pots apron
town_temasek_prakash sun sand cream cakes belt
town_temasek_suraya beretPink cream orchid palette brocade
town_transit_arun part sky navy bag belt
town_transit_daniel baker indigo fern stool specs
town_transit_leena sports fern pink flowers apron
town_transit_mala flower orchid honey cards brocade
town_transit_suhana hood sun cream ledger sash
town_ubin_aminah hood pink red shoots brocade
town_ubin_hassan sun coffee white beam vest
town_ubin_kenny sports blue white pump sash
town_ubin_lina rainhat sun amber rope belt
town_ubin_mariam flower fern amber reeds sash
town_ubin_salleh songkok blue cream rope belt
town_ubin_siew curls orchid cream tonic apron`;
for (const line of town.trim().split('\n')) {
  const [id,cap,c,edge,prop,style]=line.split(' ');
  add(id,cap,c,edge,prop,null,style);
  if(id==='arena_rival'||id==='town_guard')people.get(id).guard=true;
}
export function portrait(id) { return people.get(id); }
