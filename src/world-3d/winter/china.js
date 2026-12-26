// The shared clay profiles cover most tea and coffee pieces. Here the
// holiday workshop adds sculpted handles, pedestals and fitted covers.
import {bead,loop,hoop,sides,tau,gold,brass,teak,pearl,ink,badge} from '../items/materials.js';
import {cap,holly,bell,cream,honey,cranberry,spruce,bow,tree,cabin,snowCrystal,eyes} from './figures.js';
import {poinsettia} from './ornaments.js';
const forms={
  santa:'mug',reindeer:'bowl',elf:'teapot',snowman:'pot',gingerbread:'saucer',
  peppermint:'saucer',nutcracker:'mug',holly:'jug',bauble:'ewer',sleigh:'saucer',
  robin:'cup',snowflake:'bowl',pudding:'mug',cracker:'saucer',poinsettia:'saucer',
  carousel:'saucer',penguin:'pitcher',post:'jar',choir:'cup',evergreen:'tureen',
  polar:'bowl',globe:'saucer',bells:'cup',star:'saucer',
};
export const chinaForm=line=>forms[line.def.key];
export const extraLids=new Set(['cracker','globe']);

function pedestal(m,y,r,c,a){
  m.lathe([[0,0,0,c],[.018,r,r,c],[.044,r,r,a],[.057,r*.84,r*.84,c],
    [.091,.092,.092,pearl],[y*.813,.064,.064,pearl],[y+.057,r*.715,r*.715,c]],16,true);
  bead(m,0,y*.495,0,.092,a);
}
function runner(m,c){
  for(const d of sides){
    m.curve([[-.433,.019,.213*d,.012,gold],[-.322,0,.208*d,.018],
      [.309,.041,.207*d,.022],[.467,.176,.207*d,.024],[.397,.247,.207*d,.019]],7);
    for(const s of sides)m.rod(.213*s,.013,.209*d,.213*s,.16,.21*d,.019,c);
  }
}
function decorate(m,line,h,open){
  const {c,accent:a,def:{key}}=line;
  switch(key){
    case 'santa':
      m.ellipsoid(.178,.106,0,.337,.107,.223,c,13,6);
      m.block(.116,.034,0,.669,.044,.412,ink,.022);
      m.box(0,.148,.222,.149,.113,.02,gold);
      m.box(0,.148,.232,.087,.052,.021,ink);
      holly(m,-.027,.299,.227,.359);
      for(let j=0;j<16;j++)bead(m,.249*Math.sin(tau*j/16),h,.249*Math.cos(tau*j/16),.032,pearl);
      break;
    case 'reindeer':
      for(const d of sides){
        m.curve([[-.302,.161,0,.037,c],[-.472,.195,.123*d,.03],[-.506,.41,.134*d,.026],
          [-.377,.295,.02*d,.023]],6);
        m.rod(-.481,.31,.144*d,-.578,.418,.17*d,.024,gold);
      }
      m.sweep([[.355,.247,0,.089,c],[.456,.319,0,.083],[.538,.359,0,.037]],8);
      bead(m,.547,.356,0,.037,cranberry);
      break;
    case 'elf':
      for(let i=0;i<6;i++)m.group(0,0,0,tau*i/6,()=>m.tri([-.121,h-.024,.181],[.128,h-.024,.181],[0,h-.128,.29],a));
      break;
    case 'snowman':
      eyes(m,h*.514,.279,.023,.076);
      m.sweep([[0,h*.441,.282,.04,honey],[.029,h*.414,.414,.002]],7);
      hoop(m,0,h*.236,0,.236,.022,a,15);
      break;
    case 'gingerbread':
      for(const d of sides)loop(m,d*.412,.111,0,.087,.044,.018,c,9);
      for(let i=0;i<21;i++)bead(m,.389*Math.cos(i*tau/21),h,.389*Math.sin(i*tau/21),.019,cream);
      break;
    case 'peppermint':
      for(let i=0;i<10;i++)m.group(0,0,0,i*tau/10,()=>{
        m.quad([-.073,.111,.246],[.013,.111,.246],[.122,h+.01,.381],[.031,h+.011,.4],i%2?spruce:c);
      });
      break;
    case 'nutcracker':
      hoop(m,0,h-.029,0,.253,.024,ink,18);
      for(let i=0;i<6;i++)m.group(0,0,0,tau*i/6,()=>{
        m.rod(0,.059,.211,0,h-.054,.242,.009,gold);
        bead(m,0,h-.062,.244,.022,gold);
      });
      break;
    case 'holly':holly(m,-.274,.444,.107,.363);break;
    case 'bauble':
      for(const d of sides)hoop(m,0,.233+d*.047,0,.246,.009,gold,20);
      for(let i=0;i<10;i++)m.group(0,.233,0,i*tau/10,()=>badge(m,0,0,.25,.041,a,5));
      break;
    case 'sleigh':bow(m,-.334,h+.033,.115,.293,a);break;
    case 'snowflake':snowCrystal(m,0,h*.518,.364,.239,a);break;
    case 'pudding':
      for(let i=0;i<13;i++)m.group(0,0,0,tau*i/13,()=>m.rod(0,.063,.211,0,h-.04,.247,.018,c));
      break;
    case 'cracker':
      m.group(open?.414:0,open?.31:.128,0,0,()=>{
        m.block(0,.127,0,.536,.251,.323,c,.069);
        m.block(0,.014,0,.582,.049,.374,a,.016);
        bow(m,0,.291,0,.417,a);
      },1,.021,open?-.641:0);
      break;
    case 'poinsettia':
      m.group(0,.1,0,0,()=>poinsettia(m,.446,c));
      for(let i=0;i<10;i++)m.group(0,0,0,i*tau/10,()=>{
        m.ellipsoid(0,h,.384,.113,.019,.097,c,9,4);
        bead(m,0,h+.008,.402,.026,gold);
      });break;
    case 'carousel':
      for(let i=0;i<10;i++)m.group(0,0,0,i*tau/10,()=>m.ellipsoid(0,h-.021,.385,.119,.069,.053,i%2?a:c,8,4));
      break;
    case 'penguin':
      eyes(m,h*.702,.207,.027,.08);
      m.sweep([[0,h*.614,.233,.059,honey],[0,h*.561,.355,.003]],6);
      break;
    case 'post':
      m.box(0,.271,.257,.313,.064,.027,ink);
      m.box(0,.314,.263,.342,.033,.043,gold);
      m.box(0,.17,.255,.177,.092,.023,cream);
      badge(m,0,.17,.269,.037,c,5);
      break;
    case 'evergreen':case 'choir':case 'robin':break;
    case 'polar':
      for(const d of sides)loop(m,.366*d,.221,0,.126,.078,.034,pearl,10);
      eyes(m,h*.613,.365,.027,.113);
      m.ellipsoid(0,h*.391,.344,.114,.069,.054,pearl,10,6);
      m.ellipsoid(0,h*.445,.393,.046,.029,.028,ink,9,4);
      break;
    case 'globe':
      m.group(open?.447:0,open?.334:.134,0,0,()=>{
        m.lathe([[0,.37,.37,c],[.027,.381,.381,a],[.079,.343,.343,cream],
          [.217,.269,.269,cream],[.32,.156,.156,c],[.34,0,0,c]],18,true);
        bead(m,0,.368,0,.064,gold);
        snowCrystal(m,0,.13,.327,.227,c);
      },1,.097,open?-.451:0);
      break;
    case 'star':
      for(let i=0;i<5;i++)m.group(0,0,0,i*tau/5,()=>{
        m.tri([-.151,h,.357],[.151,h,.357],[0,h+.053,.61],cream);
        for(const d of sides)m.rod(.15*d,h+.008,.359,0,h+.057,.603,.012,gold);
      });
  }
}
// Supply a draw callback to keep the clay module independent of the
// generic replica dispatcher, including when a cover is lifted.
export function holidayPot(m,line,h,open,draw){
  const {def:{key},c,accent:a}=line;
  if(key==='bells'){
    for(const d of sides){
      m.group(.225*d,0,.067*d,0,()=>draw(),.693);
      bead(m,.225*d,.177,.257+.067*d,.033,gold);
    }
    return;
  }
  const y=key==='sleigh'?.119:key==='carousel'?.259:key==='choir'?.208:key==='robin'?.125:0;
  if(key==='sleigh')runner(m,c);
  else if(y)pedestal(m,y,.231,c,a);
  m.group(0,y,0,0,()=>{
    draw();
    decorate(m,line,h,open);
  });
}
export function holidayLid(m,line,r){
  const {c,accent:a,def:{key}}=line;
  if(key==='evergreen'){
    m.frustum(0,.046,0,r*1.028,r*.86,.094,c,15);
    m.frustum(0,.208,0,r*.864,.096,.271,c,15);
    m.frustum(0,.349,0,.091,.106,.063,gold,11);
    tree(m,0,.362,0,.174);
  }else if(key==='snowman'){
    m.ellipsoid(0,.011,0,r,.041,r,pearl,17,5);
    m.frustum(0,.068,0,r*.734,r*.754,.043,ink,14);
    m.frustum(0,.132,0,r*.44,r*.497,.132,ink,14);
    m.frustum(0,.103,0,r*.483,r*.495,.041,a,14);
  }else if(key==='elf'){
    m.frustum(0,.067,0,r*1.091,.111,.119,c,12);
    m.frustum(0,.166,0,.114,.027,.095,a,12);
    bead(m,0,.215,0,.039,gold);
  }else{
    m.ellipsoid(0,.023,0,r*1.116,.067,r*1.116,c,15,5);
    bow(m,0,.106,0,.284,a);
  }
}
