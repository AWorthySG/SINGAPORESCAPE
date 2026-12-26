// Match the named portraits in assets/creatures/townsfolk and overseas/watch.
// The caller supplies the civilian id even while that person is defending a
// settlement. Their appearance never changes when their interaction changes.
const shirts={
  pine:0x1d6a51,fern:0x64a449,jade:0x16947f,teal:0x0b7180,navy:0x263b6e,blue:0x3067b4,sky:0x5f9bde,
  plum:0x8c397d,orchid:0xa554bd,pink:0xe7809c,rose:0xb93355,ruby:0xbe3133,red:0xd84a39,
  amber:0xe27b24,sun:0xe5aa35,honey:0xf3c760,coffee:0x754432,sand:0xc48648,cream:0xffe4af,white:0xfff7de,
  steel:0x6f8097,charcoal:0x372f41,indigo:0x48498b,coral:0xef7a62,aqua:0x49c5ba,
};
const skins=[0xffd7ac,0xf2ae74,0xc67a4c,0x8e472f];
const people=new Map();
function add(key,cap,shirt,trim,trade,skin,extra='') {
  people.set(key,{id:key,cap,cloth:shirts[shirt],trim:shirts[trim],trade,skin:skins[skin],extra});
}
const places=['johor_bahru','melaka','george_town','batam','tanjung_pinang','pekanbaru'];
const palette=['blue','rose','amber','teal','ruby','sun'];
const stripe=['honey','blue','red','pine','rose','honey'];
for (const [i,port] of places.entries()) {
  const c=palette[i],e=stripe[i];
  add(port+'_carpenter','hardhat',c,'honey','beam',[1,2,0,2,3,1][i],'pencil');
  add(port+'_porter','band',c,e,'parcel',[3,3,2,2,2,0][i],i===1||i===4?'specs':i===5?'moustache':'');
  add(port+'_smith','goggles',e,c,'ingot',[2,0,1,3,2,2][i],'moustache');
}
// Hosts, provisioners and food stalls are the people a visitor meets first.
add('johor_bahru_guide','grey','ruby','white','cakes',0,'checks');
add('johor_bahru_shop','curl','honey','cream','parcels',2,'beard');
add('johor_bahru_hawker','scarf','blue','jade','mee',1,'apron');
add('melaka_guide','straw','teal','white','bell',2,'moustache');
add('melaka_shop','bun','orchid','pink','jar',0,'brocade');
add('melaka_hawker','curl','white','pine','tarik',2,'apron');
add('george_town_guide','grey','white','indigo','palette',0,'specs');
add('george_town_shop','scarf','navy','pink','spices',0,'brocade');
add('george_town_hawker','cap','white','red','wok',1,'apron');
add('batam_guide','hardhat','blue','sun','rope',1,'belt');
add('batam_shop','grey','blue','sand','toolbox',1,'specs');
add('batam_hawker','curl','pine','charcoal','satay',1,'apron');
add('tanjung_pinang_guide','sunhat','pine','orchid','net',1,'scarf');
add('tanjung_pinang_shop','bun','ruby','honey','tea',0,'apron');
add('tanjung_pinang_hawker','scarf','indigo','sky','buns',1,'apron');
add('pekanbaru_guide','cap','amber','navy','paddle',2,'moustache');
add('pekanbaru_shop','scarf','rose','sun','cloth',1,'brocade');
add('pekanbaru_hawker','kopiah','pine','cream','soup',1,'moustache');
const villages=[
  'grower pineapple conical 1|sawyer timber band 1|tapper latex conical 2',
  'potter vase band 0|clerk ledger band 2|kilner bricks band 2',
  'tea_picker leaves conical 0|spicer jars band 2|miller flour band 3',
  'mechanic wrench cap 2|shipwright wheel band 1|weaver batik band 2',
  'angler fish conical 2|netmaker net band 1|salter salt conical 0',
  'basketmaker basket conical 0|miller sago band 2|roaster coffee band 2',
];
for (const [i,row] of villages.entries()) {
  for (const entry of row.split('|')) {
    const [job,trade,cap,skin]=entry.split(' ');
    const trim=['honey','blue','red','teal','rose','sun'][i];
    const cloth=job==='mechanic'?'blue':['weaver','tea_picker','netmaker','grower'].includes(job)?'pine':palette[i];
    add('village_'+places[i]+'_'+job,cap,cloth,trim,trade,skin,
      job==='clerk'?'specs':job==='spicer'||job==='roaster'||job==='angler'?'moustache':'');
  }
}
// Watch colours follow each quayside and village standard. Their post is
// readable from the outline of the helmet and the weapon in the right hand.
const flags=['navy red','ruby navy','pine amber','navy amber','plum jade','pine ruby',
  'pine amber','navy gold','pine rose','teal coral','ruby fern','plum jade'];
for (let i=0;i<12;i++) {
  const id='watch_'+(i>5?'village_':'')+places[i%6]+'_';
  const [cloth,edge]=flags[i].split(' '),trim=edge==='gold'?'honey':edge;
  add(id+'warden','plume',cloth,trim,'spear',[3,1,0,1,3,2,1,2,0,1,1,3][i],i%2?'medal':'moustache');
  add(id+'boat',i>5?'fold':'post',cloth,trim,'hook',[3,0,0,2,3,1,2,3,2,1,3,0][i],i%3?'moustache':'medal');
  add(id+'scout','braid',cloth,trim,'blade',[1,2,1,2,1,2,1,3,2,0,2,2][i],'bow');
}

// Singapore residents. Group rows by district to keep local details together.
const town=`
banker bare coffee red key bow
event_merchant conical sky honey scroll pack
farmer conical sky white seeds sash
fletcher western fern amber bow quiver
hawker curls red cream spatula checks
jade_merchant fez pine honey jade belt
life_ah_huat ribbon white red cakes apron
life_auntie_kim curls red honey soup apron
life_faridah hood pink orchid tiffin brocade
life_hiker straw fern sky stick pack
life_ubin_dad fez amber cream net sash
life_ubin_mum bun pink sun spices brocade
light_priestess halo white sun blessing star
mage wizard plum sun staff sash
marina_high_roller straw ruby pink cards brocade
mercenary_bruiser bare red amber fists vest
mercenary_duellist tricorn rose honey blade sash
mercenary_sellsword bare pine cream sword belt
mercenary_spear_guard helm blue cream spear belt
museum_curator bun cream teal lens specs
pest_officer boonie pine amber spray belt
rq_ah_peng cap white red skewers moustache
rq_aisha boonie pine honey cub pack
rq_darren sunglasses ruby amber whistle sash
rq_diver_kai goggles navy sky coral scuba
rq_goh hardhat white sun ledger specs
rq_hafiz beret pine fern salute belt
rq_kamal sunglasses coffee sand map pack
rq_keeper_hui straw sand coffee bird moustache
rq_kumar straw fern cream leaves apron
rq_lin hood indigo honey telescope star
rq_madam_tan grey red sun vase specs
rq_mei_ling straw fern sun binoculars pack
rq_monk bare amber honey beads sash
rq_nadia hood sand red tea pack
rq_osman cap blue cream rod moustache
rq_priya bun pine rose flowers brocade
rq_rajoo turban fern red stick moustache
rq_ranger_boon boonie fern sand calf pack
rq_ranger_siti boonie pine fern binoculars belt
rq_rosnah hood pink cream parcels brocade
rq_uncle_seng cap white amber wheel moustache
rq_wei_jie fez navy white medal pass
rq_zainab hood orchid amber batik brocade
shadow_broker hood plum orchid orb star
shopkeeper bare sand cream bag apron
skills_tutor fez amber coffee scroll specs
slayer_master bare coffee cream sword sash
story_messenger ribbon blue white letter sash
transit_caretaker straw fern cream rake pack
transit_hawker bare sky white pot moustache
transit_mapmaker hood jade cream map pack
villager bare pine honey greeting checks
town_changi_adeline bun teal honey jars apron
town_changi_dev cap navy honey lamp pass
town_changi_jasmine visorCap cream jade bag pack
town_changi_noreen straw pine red net brocade
town_changi_suresh chef white red ladle moustache
town_chinatown_aifong ribbon pink honey abacus brocade
town_chinatown_beng ribbon sky amber box belt
town_chinatown_hock grey white rose letter specs
town_chinatown_jia_min bun red honey lantern sash
town_chinatown_xiu wreath pine rose lantern brocade
town_kampong_faris comb pine honey trowel apron
town_kampong_hana bun teal honey tape brocade
town_kampong_rahim cap sand ruby broom belt
town_kampong_rani flower coral amber fan brocade
town_kampong_salma hood orchid cream cakes apron
town_kranji_hoon conical blue white apples apron
town_kranji_iman hood fern pink pots brocade
town_kranji_jit turban cream indigo tonic apron
town_kranji_muthu comb white plum chest moustache
town_kranji_nasreen ribbon honey fern shoots apron
town_marina_celia wreath pine red board sash
town_marina_imran straw charcoal ruby violin bow
town_marina_jolene curls pink honey parcel bow
town_marina_maya bun navy rose ledger pass
town_marina_wei sunglasses sand coffee lights belt
town_punggol_elaine straw sky sand binoculars pack
town_punggol_fen turban white rose spatula apron
town_punggol_han visorCap fern red seedling belt
town_punggol_meena flower sun teal plates checks
town_punggol_samir curls cream fern hammer vest
town_rift_esme hood teal honey lamp star
town_rift_halimah bun amber red letter sash
town_rift_idris ribbon sand coffee hammer belt
town_rift_linette wizard plum honey telescope star
town_rift_yusuf sunglasses pine ruby torch pack
town_temasek_farah turban indigo honey scroll specs
town_temasek_meiqi ribbon red cream timber checks
town_temasek_ming tuft coffee blue pot apron
town_temasek_prakash conical sand cream pineapple belt
town_temasek_suraya beret cream orchid palette brocade
town_transit_arun part sky navy bag belt
town_transit_daniel cap teal red stool specs
town_transit_leena visorCap fern pink flowers apron
town_transit_mala flower orchid honey cards brocade
town_transit_suhana hood sun cream ledger sash
town_ubin_aminah hood pink red shoots brocade
town_ubin_hassan straw coffee white beam vest
town_ubin_kenny visorCap blue white pump sash
town_ubin_lina hood sun teal rope belt
town_ubin_mariam flower fern amber reeds sash
town_ubin_salleh fez blue cream rope belt
town_ubin_siew curls orchid cream tonic apron`;
for (const line of town.trim().split('\n')) {
  const [id,cap,c,edge,prop,style]=line.split(' ');
  add(id,cap,c,edge,prop,null,style);
}
export function portrait(id) { return people.get(id); }
