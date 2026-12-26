import {fromOrchard,orchardFruit} from './orchard.js';
import {flowers,roots,stems,seeds,green} from './botany.js';
import {tone,bead,rosette,shade,leaf,stroke,tau,pine,jade,wood,teak,sides,pearl,jute,lime,red,gold} from './materials.js';

const market={
  lantern:'cape_gooseberry',kingfisher:'cornflower',kite:'star_gooseberry',koi:'coral_kumquat',
  orchid:'golden_vanilla',windmill:'rosy_hibiscus',bamboo:'tender_bamboo_shoot',ferry:'sailor_lime',
  butterfly:'butterfly_ginger',pineapple:'honey_pineapple_slice',shophouse:'heritage_rose',hornbill:'nutmeg_aril',
  lotus:'pink_lotus_heart',thunder:'stormberry',seashell:'sea_grape',otter:'river_apple',
  compass:'anise_bloom',fox:'persimmon',rabbit:'moon_melon',sunbird:'sunburst_nectarine',
  firefly:'glow_currant',phoenix:'flame_dragonfruit',qilin:'buddha_hand',eclipse:'eclipse_fig',
};
const bunches={
  misai_kucing:0xe9ddff,butterfly_pea:0x4844d3,torch_ginger:0xff4658,snow_lotus:0xe8f7ff,
  starbloom:0xff8733,moon_orchid:0x9690ee,eternal_lotus:0xb693ff,dawn_lily:0xffbb4d,
  cornflower:0x5173e4,rosy_hibiscus:0xe42648,heritage_rose:0xdd1943,pink_lotus_heart:0xff9fbb,
  senduduk_bloom:0xcf52c0,roselle_calyx:0xba1a32,moon_jasmine:0xf7edec,torch_lily_petal:0xf73d19,
  telang_petals:0x433bcd,blue_pea_vine_bloom:0x603cbc,white_champaca:0xffe695,pandan_blossom:0xf9f1ce,
};
const stalks=new Set(('kangkong pandan_leaves lemongrass lemon_balm sireh_leaf hempedu_bumi tea_leaves sugarcane '+
  'garden_pandan sea_purslane wild_mint beach_pandan cloudleaf lemon_myrtle_leaf silverleaf dawnfern_frond '+
  'spearmint_tips makrut_lime_leaf fragrant_screw_pine cassia_buds').split(' '));
const rhizomes={
  galangal:0xe3ac82,turmeric:0xeb801b,sweet_potato:0xa43c63,tongkat_ali:0x995225,
  ginseng:0xf2bf7d,tapioca:0x844329,violet_taro:0x9e6682,jade_yam:0x7f993c,
  glade_ginger:0xb97443,blue_galangal:0xa1abc7,cloud_ginger_root:0xecc249,ridge_ginger:0xb46541,
  ginger_lily_root:0xd77550,mango_ginger:0xed9438,butterfly_ginger:0xf4d6a4,ube_fingers:0x6a3473,
  pink_yam:0xe05d86,red_ginger:0xbf4a3b,molten_yam:0xfa6527,pearl_taro:0xe6bcd8,
};
const seasoning=new Set(('black_nutmeg nutmeg nutmeg_aril penang_nutmeg vanilla_pod golden_vanilla star_anise '+
  'star_anise_pod anise_bloom straits_spice roasted_barley red_rice glutinous_rice rice sunrise_rice frost_rice '+
  'pulut_hitam flour cloud_cardamom black_cardamom white_sesame red_peanut volcanic_pepper lotus_seeds '+
  'sea_almond macadamia_nuts pistachio_kernels mountain_almond blue_hazel dawn_pistachio dwarf_cocoa_nibs '+
  'dried_wolfberries roasted_chicory clove_buds constellation_cloves sea_salt_flakes').split(' '));
const large=new Set(['chilli','lingzhi','raincap_mushroom','rescue_corn','purple_corn','rescue_peppers',
  'buddha_hand','tender_bamboo_shoot','night_lotus_root','honey_pineapple_slice','rescue_grapes']);
function key(id){
  if(id.startsWith('lantern_')&&id.endsWith('_pick'))return market[id.slice(8,-5)]||id;
  if(id.startsWith('monsoon_'))return id.slice(8);
  return id;
}
export function harvested(id) {
  const k=key(id);
  return orchardFruit(k)||stalks.has(k)||Object.hasOwn(bunches,k)||Object.hasOwn(rhizomes,k)||seasoning.has(k)||large.has(k);
}
function peppers(m,bell) {
  for(let i=-1;i<2;i++){
    const c=bell?[0xe2b523,0xb53828,0x639a33][i+1]:i===1?0x6c9e35:i===0?red:0xf75222;
    m.group(i*.191,.364,i===0?.144:-.048,.632*i,()=>{
      if(bell){
        for(let j=0;j<4;j++)m.group(0,0,0,j*tau/4,
          ()=>m.ellipsoid(0,-.007,.084,.116,.174+.022*Math.cos(j*2),.103,shade(c,.914+.061*j),9,6));
        rosette(m,0,.146,0,.145,jade,5,.028,.3);
      }else{
        m.curve([[0,.197,0,.047,c],[.021,.138,.014,.084],
          [.016,-.021,0,.067],[-.041,-.199,.026,.044],[-.135,-.298,.109,.008]],8);
        rosette(m,0,.198,0,.082,jade,4,-.511,.27);
      }
      m.curve([[0,.166,0,.034,pine],[.027,.272,-.003,.026,jade],[.088,.307,0,.014]],6);
    },1+.086*i,-.086*i,-.551*i);
  }
}
function maize(m,purple) {
  const c=purple?0x713685:0xfbb416;
  m.group(0,.385,0,0,()=>{
    m.ellipsoid(0,0,0,.138,.307,.131,jute,12,8);
    for(let j=0;j<10;j++){
      const y=j*.056-.238,r=.138*(1-Math.pow(y/.359,2)*.808);
      for(let i=0;i<12;i++){
        const a=tau*i/12;
        m.ellipsoid(r*Math.sin(a),y,r*Math.cos(a),.039,.031,.039,shade(c,.923+(i*5+j)%4*.093),6,4);
      }
    }
    for(let j=0;j<6;j++){
      const a=j*tau/6+.368;
      leaf(m,0,-.312,0,a,.379,j%2?jade:0x7aa640,.888-.592*Math.cos(a),.21);
    }
    m.frustum(0,-.298,0,.067,.141,.131,0x618a25,9);
    for(let i=-2;i<=2;i++)stroke(m,[[i*.01,.221,.013],[i*.017,.333,-.042],[i*.029,.347+.021*i,-.082]],.011,jute,4);
  },1,0,-.462);
}
function fungus(m,redCap){
  for(const d of sides)m.group(.153*d,0,d*.053,0,()=>{
    m.curve([[0,.017,0,.089,redCap?0xe2c589:teak],[0,.197,.046,.069],
      [-.056,.387,.023,.046],[-.024,.508,0,.031]]);
    if(redCap){
      m.lathe([[.369,0,0,jute],[.381,.271,.271,pearl],[.412,.298,.298,0xd44138],
        [.562,.216,.216,0xe26042],[.609,.121,.121,0xe57853],[.639,0,0,0xf4955a]],13,true);
      for(let j=0;j<9;j++)m.group(0,.496,0,j*tau/9,()=>{
        m.ellipsoid(0,0,.244,.031,.041,.029,pearl,7,4);
      });
    }else for(let j=0;j<3;j++)m.group(-.039,.263+.104*j,0,1.381*(j-1),()=>{
      for(let i=0;i<5;i++)m.ellipsoid(0,.024*i,.13,.279-i*.041,.031,.164-.021*i,
        [jute,0xea8927,0xb64116,0x8f2816,teak][i],12,4);
    },1,0,.187*j);
  },d===1?.712:1,0,-.45*d);
}
function spice(m,k) {
  if(/anise/.test(k)){
    const c=k==='anise_bloom'?0xd5614a:0x9e4b2e;
    for(let d=0;d<2;d++)m.group(d?.146:-.149,.271,d?.121:-.148,0,()=>{
      for(let i=0;i<8;i++)m.group(0,0,0,0,()=>{
        m.sweep([[0,.026,0,.029,c],[0,.147,0,.069,c],[0,.273,0,.009]],6);
        m.ellipsoid(0,.132,.041,.041,.061,.036,teak,8,5);
        bead(m,-.016,.158,.077,.016,0xcc8743);
      },1,0,tau*i/8);
      bead(m,0,0,.015,.067,k==='anise_bloom'?gold:wood);
    },d?.831:1,d?-.848:-.281,d*.537);
  }else if(/nutmeg/.test(k)){
    for(let d=0;d<2;d++)m.group(d?.131:-.177,.262,d?.11:-.036,0,()=>{
      m.ellipsoid(0,0,0,.181,.249,.163,k==='black_nutmeg'?0x48322b:teak,11,7);
      for(let j=0;j<11;j++){
        const a=tau*j/11;
        m.group(0,0,0,a,()=>m.curve([[0,-.248,.021,.029,red],[.033,-.133,.138,.021],
          [-.018,.011,.168,.024],[.028,.121,.147,.017],[.011,.214,.099,.008]],5));
      }
    },d?.83:1,0,d?-.651:.251);
  }else if(/vanilla|clove/.test(k)){
    const vanilla=k.includes('vanilla');
    for(let i=0;i<6;i++)m.group((i-2.5)*.061,.359,.068*(i%2),.881*i,()=>{
      m.curve([[0,-.301,.074,.017,teak],[0,-.264,.024,.031],
        [0,.022,.006,.03,k==='golden_vanilla'?0xbd6e24:0x4b2321],[0,.246,.042,.024],[0,.333,.093,.019]],6);
      if(!vanilla)bead(m,0,.291,.074,.058,k==='constellation_cloves'?gold:0x783330);
    },1-.031*i,0,(2.5-i)*.21);
  }else{
    const bag=/rice|flour|barley|pulut|sesame|salt/.test(k);
    const c=/glutinous|flour|salt/.test(k)?pearl:/frost/.test(k)?0x9dcaf1:
      /hitam/.test(k)?0x352439:/sunrise/.test(k)?0xffab38:/pistachio/.test(k)?lime:
      /pepper|chicory|cocoa/.test(k)?teak:/red|wolf/.test(k)?0xa12f27:
      /rice|sesame|macadamia/.test(k)?jute:tone(k,0xc87747);
    seeds(m,k,c,bag);
  }
}
function oddities(m,k){
  if(k==='honey_pineapple_slice'||k==='night_lotus_root'){
    const lotus=k==='night_lotus_root';
    for(let n=0;n<3;n++)m.group((n-1)*.116,.122+.109*n,.131*n-.133,n*.413,()=>{
      const r=lotus?.246:.277;
      m.frustum(0,0,0,r,r,.078,lotus?jute:gold,14);
      m.frustum(0,.041,0,r*.922,r*.922,.012,lotus?0xffe5cc:0xffcd37,14);
      m.frustum(0,.048,0,.051,.051,.007,lotus?wood:jute,10);
      for(let j=0;j<9;j++)m.group(0,0,0,tau*j/9,()=>{
        if(lotus)m.ellipsoid(0,.048,.141,.033,.007,.058,wood,8,3);
        else m.rod(0,.053,.061,0,.053,.237,.008,0xe89a16,4);
      });
    },1,.816,-.191*n);
  }else if(k==='buddha_hand'){
    m.ellipsoid(0,.48,0,.196,.153,.177,0xb9ce35,12,7);
    for(let i=0;i<9;i++)m.group(0,.497,0,tau*i/9,()=>{
      m.curve([[0,0,.092,.087,0x9bba31],[.024,-.16,.16,.064,0xb8cc36],
        [.034,-.321,.225,.047],[.04,-.351,.327,.029],[.028,-.254,.377,.011]],7);
    },1-(i%3)*.12);
    rosette(m,0,.588,0,.247,pine);
    m.rod(0,.556,0,.047,.742,-.033,.029,wood);
  }else{
    for(let j=0;j<3;j++)m.group(0,.169*j,0,j*.251,()=>{
      const r=.258-.062*j;
      m.frustum(0,.156,0,r,.052,.296,j===0?0xa1863a:j===1?0xc5b547:0xd9d371,8);
      for(let i=0;i<5;i++)leaf(m,0,.014,0,i*tau/5,r*1.151,i%2?0x779234:0x97a724,1.471,.296);
    });
  }
}
export function harvest(m,id){
  const k=key(id);
  if(orchardFruit(k))return fromOrchard(m,k);
  if(k==='rescue_grapes')return fromOrchard(m,'grapes');
  if(bunches[k])return flowers(m,k,bunches[k],/ginger|calyx|lily|lotus/.test(k));
  if(stalks.has(k))return stems(m,k,false,green(k));
  if(rhizomes[k])return roots(m,k,rhizomes[k]);
  if(seasoning.has(k))return spice(m,k);
  if(k==='chilli'||k==='rescue_peppers')return peppers(m,k==='rescue_peppers');
  if(k==='rescue_corn'||k==='purple_corn')return maize(m,k==='purple_corn');
  if(k==='lingzhi'||k==='raincap_mushroom')return fungus(m,k==='raincap_mushroom');
  return oddities(m,k);
}
