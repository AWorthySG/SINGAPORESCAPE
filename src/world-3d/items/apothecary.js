import {surface,finish} from '../../preview-3d/surfaces.js';
import {POTIONS} from '../../data/trades.js';
import {APIARY_BY_HONEY} from '../../data/beekeeping.js';
import {shade,pigment,seedOf,tau,bead,hoop,loop,leaf,blossom,sides,jute,
  brass,gold,pearl,sky,glass,wood,teak,ink,jade,red,slate} from './materials.js';
import {imprint} from './imprints.js';
import {honeycomb} from './finds.js';

const flasks={
  attack:['bolt',6,.212,.402],strength:['compass',8,.229,.467],
  defence:['scales',10,.251,.411],magic:['prism',7,.209,.486],
  ranging:['kite',12,.221,.494],healing:['heart',14,.217,.438],
  elixir:['sail',12,.241,.489],phoenix:['phoenix',14,.258,.525],
  might:['bolt',8,.254,.528],focus:['fox',10,.222,.473],
  naga:['dragon',11,.251,.551],garuda:['bill',10,.223,.519],
  haste:['wings',8,.186,.561],forager:['bud',10,.221,.466],
  angler:['fish',12,.219,.487],tracker:['otter',9,.237,.423],
  prospector:['prism',6,.227,.459],jelly:['comb',6,.237,.41],
};
const others={
  tigers_focus:'fox',immortal_elixir:'qilin',sunbird_draught:'song',empyrean_elixir:'moon',
  mandai_prospectors_infusion:'cloud',civet_trail_tonic:'otter',propolis_salve:'comb',
};
const pantry=new Set(['vial','reef_squid_ink','propolis','royal_jelly','hive_frame','beeswax','beeswax_candle',
  'goat_milk','condensed_milk','buffalo_milk','fresh_milk','palm_sap']);
export function bottled(id,item){
  return item.potion||APIARY_BY_HONEY[id]||pantry.has(id);
}
function cork(m,y,r,c,stopper=false) {
  m.frustum(0,y,0,r*1.262,r*1.262,.041,c,12);
  m.frustum(0,y+.034,0,r*.877,r*.971,.067,wood,10);
  m.frustum(0,y+.076,0,r,r,.026,teak,10);
  m.frustum(0,y+.093,0,r*.878,r*.932,.015,jute,10);
  if(stopper){
    m.frustum(0,y+.131,0,r*.621,r*.971,.063,c,7);
    m.frustum(0,y+.181,0,r*.986,r*.471,.051,gold,7);
  }
}
function elixir(m,id,p){
  const s=seedOf(id),c=pigment(p.color,0x7e449e);
  const [mark,n,w,h]=flasks[p.group]||flasks.healing;
  const rich=!!p.revive||p.group==='elixir'||p.group==='garuda'||p.group==='naga';
  const rare=rich||id.startsWith('super_')||/focus|infusion|civet/.test(id);
  const motif=others[id]||mark,neck=w*(.331+.037*(s%4)),rim=rare?gold:0xa6d5d9;
  const belly=.13+.041*(s%3),top=h+.146;
  m.lathe([[.021,0,0,ink],[.024,w*.622,w*.622,shade(c,.561)],[.061,w*.884,w*.884,c],
    [belly,w,w,c],[h*.73,w*.959,w*.959,shade(c,1.139)],[h*.861,w*.749,w*.749,0xc6eee7],
    [h*.986,neck,neck,glass],[h+.091,neck,neck,rim],[top,neck*1.174,neck*1.174,sky],[top,0,0,rim]],n,n>9);
  m.frustum(0,h*.847,0,w*.804,w*.753,.019,shade(c,1.335),n);
  cork(m,top,neck,rim,rich);
  hoop(m,0,.066,0,.873*w,.012,rim,n);
  hoop(m,0,h+.039,0,neck*1.049,.016,rare?brass:teak,n);
  for(let j=0;j<5;j++){
    const x=-w*(.562+.04*j),y=h*(.52+.064*j),z=w*(.806-.061*j);
    bead(m,x,y,z,.016-.001*j,pearl);
  }
  m.ellipsoid(0,h*.474,w*.961,.139,.151,.039,rare?brass:shade(c,.49),13,5);
  m.ellipsoid(0,h*.474,w+.009,.124,.132,.043,pearl,13,5);
  if(motif==='heart'){
    for(const d of sides)bead(m,d*.034,h*.528,w+.04,.046,red);
    m.tri([-.078,h*.531,w+.071],[0,h*.329,w+.073],[.078,h*.531,w+.071],red);
  }else imprint(m,{c:shade(c,.762),accent:rare?gold:c,motif},0,h*.471,w+.053,.117);
  if(rare){
    for(const d of sides){
      m.sweep([[d*.111,h+.054,0,.022,brass],[d*.189,h*.917,.021,.029],
        [d*.23,h*.857,.071,.042,gold],[d*.246,h*.753,.037,.013]],6);
      if(rich)for(let j=0;j<3;j++){
        const x=w*(.851+.041*j),y=h*(.389+.164*j);
        m.sweep([[d*x,y,0,.033,brass],[d*(x+.073),y+.079,0,.037,gold],
          [d*(x+.142-.019*j),y+.217-.017*j,-.02,.003,pearl]],6);
      }
    }
    for(let i=0;i<6;i++)m.group(0,.123,0,tau*(i+.5)/6,()=>{
      m.tri([-.058,-.049,w*.873],[.058,-.049,w*.873],[0,.054,w*1.016],brass);
    });
  }
}
function milk(m,id) {
  const c=id==='goat_milk'?jade:id==='fresh_milk'?0x287ebe:slate;
  m.lathe([[0,0,0,c],[.048,.198,.198,pearl],[.487,.198,.198,pearl],[.623,.097,.097,pearl],
    [.709,.093,.093,sky],[.724,.119,.119,c],[.763,.123,.123,c],[.77,0,0,c]],14,true);
  for(const y of [.117,.455])m.frustum(0,y,0,.199,.199,.035,c,14);
  m.ellipsoid(0,.283,.192,.151,.149,.023,c,14,5);
  if(id==='buffalo_milk'){
    for(const d of sides)m.curve([[d*.025,.271,.219,.029,pearl],[d*.087,.309,.223,.027],[d*.103,.373,.218,.004]],6);
    bead(m,0,.259,.224,.053,jute);
  }else imprint(m,{c:pearl,accent:gold,motif:id==='goat_milk'?'qilin':'reed'},0,.281,.218,.128);
}
function jar(m,id) {
  const hive=APIARY_BY_HONEY[id],s=seedOf(id);
  const white=id==='royal_jelly'||id==='condensed_milk';
  const jam=id==='propolis'||id==='propolis_salve',inkpot=id==='reef_squid_ink';
  const syrup=inkpot?ink:white?0xffe7ad:jam?0x964615:shade(0xe38617,.846+.051*(s%9));
  const c=pigment(hive?.color,inkpot?0x67718b:white?0xf1b638:jam?0xb1571e:jade);
  const h=inkpot?.336:jam?.29:.393+.023*(s%6);
  const r=.227+.016*(s%3),n=hive&&s%2?8:16;
  surface(m,finish.crystal,()=>{
    m.lathe([[.01,0,0,teak],[.013,r*.861,r*.861,0xadccd2],[.029,r*.969,r*.969,0x7592aa],
      [.057,r,r,syrup],[h*.737,r,r,syrup],[h*.818,r*.983,r*.983,shade(syrup,1.172)],
      [h*.884,r*.956,r*.956,shade(syrup,1.117)],[h*.962,r*.852,r*.852,syrup],
      [h,r*.794,r*.794,jute],[h+.042,r*.794,r*.794,c],[h+.061,0,0,c]],n,true,true);
    for(const d of sides)m.group(0,0,0,d*1.127,()=>{
      m.curve([[0,.041,r*.961,.001,glass],[0,h*.306,r,.006,glass],
        [0,h*.739,r,.009,pearl],[0,h*.863,r*.966,.001,pearl]],6);
      m.ellipsoid(-.018,h*.762,r*.986,.004,.021,.009,pearl,6,4);
    });
  });
  surface(m,finish.metal,()=>{
    m.frustum(0,h+.069,0,r*.873,r*.832,.061,c,22);
    m.frustum(0,h+.103,0,r*.825,r*.764,.012,gold,21);
    for(let j=0;j<23;j++)m.group(0,0,0,j*tau/23,()=>m.rod(0,h+.047,r*.864,0,h+.094,r*.844,.005,brass,5));
  });
  if(inkpot)surface(m,finish.wood,()=>{
    m.frustum(0,h+.109,0,.127,.142,.073,wood,18);
    m.frustum(0,h+.145,0,.142,.126,.012,teak,18);
    for(let j=0;j<8;j++)m.group(0,0,0,1.27*j,()=>m.ellipsoid(.009*j,h+.152,.013*j,.018,.003,.007,wood,6,4));
  });
  hoop(m,0,h+.029,0,r*.821,.017,teak,n);
  m.ellipsoid(0,h*.511,r-.019,.167,.141,.049,pearl,12,6);
  if(hive){
    blossom(m,0,h*.52,r+.033,.102,c,gold,4+s%5);
    for(const d of sides)leaf(m,d*.024,h*.34,r+.042,d*1.519,.083,jade,.738,.251);
    m.group(-.127,h+.069,.161,-.177,()=>{
      m.rod(-.197,-.077,0,.211,.114,0,.012,teak,6);
      for(let j=0;j<4;j++)bead(m,.118+.028*j,.074+.013*j,0,.043,jute);
    },1,0,.446);
  }else imprint(m,{motif:inkpot?'rain':white?'cloud':jam?'comb':'bud',c,accent:brass},0,h*.519,r+.037,h*.229);
}
export function bottle(m,id,item){
  if(item.potion&&id!=='propolis_salve')return elixir(m,id,POTIONS[id]);
  if(id==='vial'){
    m.lathe([[0,0,0,glass],[.024,.121,.121,sky],[.168,.156,.156,0xb8e3f0],[.436,.156,.156,0x8ed5e6],
      [.512,.09,.09,pearl],[.61,.09,.09,glass],[.63,.123,.123,sky],[.67,.118,.118,pearl],
      [.674,.069,.069,slate],[.578,.069,.069,sky],[.558,0,0,sky]],14,true);
    m.rod(-.077,.168,.131,-.076,.416,.137,.012,pearl);
  }else if(id==='hive_frame'){
    for(const d of sides){
      m.box(0,.36+.273*d,0,.719,.071,.092,wood);
      m.box(d*.336,.359,0,.059,.591,.073,jute);
      m.rod(.312*d,.589,-.034,.298*d,.126,-.034,.017,brass);
    }
    m.group(0,.094,0,0,()=>honeycomb(m,id,0xe6931f),.671);
  }else if(id==='beeswax'||id==='beeswax_candle'){
    if(id==='beeswax'){
      for(let i=-2;i<=2;i++)m.group(.126*i,.132-.045*(i%2),0,i*.229,
        ()=>m.frustum(0,.089,0,.139,.129,.174,i%2?0xffd563:gold,6));
    }else{
      m.frustum(0,.077,0,.233,.274,.083,brass,12);
      m.frustum(0,.338,0,.129,.127,.489,0xffd272,14);
      for(let j=0;j<6;j++)m.group(0,.579,0,j*tau/6,
        ()=>m.ellipsoid(0,-.056, .117,.034,.059+.027*j,.043,0xffedbf,7,4));
      m.rod(0,.529,0,.016,.686,0,.011,ink,5);
      m.sweep([[.016,.621,0,.016,gold],[0,.684,0,.057],[.031,.816,0,.003,0xff7a2a]],8);
      loop(m,.287,.141,0,.104,.101,.024,brass,10);
    }
  }else if(id.endsWith('_milk')&&id!=='condensed_milk')milk(m,id);
  else jar(m,id);
}
