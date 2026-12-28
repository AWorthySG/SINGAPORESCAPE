import { base, sides, cream, white, wood, teak, sand, plaster, glass, brick, gold, brass, ink, sea,
  navy, red, jade, slate, steel, clay, archWindow, panes, shade, roof, plantPot, rosette, badge, bead,
  pillar, lantern, loop, plank } from '../ports/masonry.js';
import { canvasShade, courses, facing, windowLight } from '../../preview-3d/carpentry.js';
import { basket } from '../ports/trade.js';
import { SUPERMARKETS } from '../../data/supermarkets.js';
import { letters } from './letters.js';
import {surface,finish,illuminated} from '../../preview-3d/surfaces.js';
import {landscape} from '../../preview-3d/landscape.js';

const teal=0x258681,sky=0x95d6df;
const shops={
  // sign, text, walls, border, roof height
  mcdonalds:[red,white,plaster,teak,2.483],
  kfc:[0x303344,white,slate,red,2.061],
  yakun:[0xb32228,white,teak,brick,2.165],
  oldchangkee:[0xffbc22,ink,0xb96234,sea,2.076],
  toastbox:[cream,teak,0xf2d7a5,sea,2.168],
  mrbean:[0xa6cf3e,ink,wood,0x51853a,2.115],
  shengsiong:[0xe63f2a,white,cream,red,2.289],
  fairprice:[0x125cb7,white,white,red,2.177],
  giant:[0x128750,white,jade,gold,2.256],
  coldstorage:[0x13553c,white,teak,gold,2.08]
};
export function cup(m,x,y,z,colour=white,handle=true) {
  m.frustum(x,y+.112,z,.096,.112,.218,colour,8);
  m.frustum(x,y+.217,z,.094,.094,.015,teak,10);
  if(handle)loop(m,x+.115,y+.123,z,.052,.061,.017,colour,9);
}
function groceries(m,x,y,z,j,lod) {
  m.box(x,y+.325,z,.731,.684,.25,teak);
  for(let k=0;k<3;k++){
    const ty=y+.235*k;
    m.box(x,ty,z+.061,.765,.05,.334,cream);
    if(!lod){
      m.box(x,ty-.012,z+.239,.737,.031,.011,0x574331);
      for(const d of [-1,0,1])facing(m,x+.204*d,ty-.01,z+.249,.082,.023,0xffe16e);
    }
    for(let i=-1;i<=1;i++){
      const c=[red,gold,0x9bcc51,0x3697bf,white][(j+k*8+1+i)%5];
      if(lod)m.box(x+i*.222,ty+.117,z+.128,.173,.14,.144,c);
      else if(k===2)surface(m,finish.glaze,()=>m.group(x+i*.198,ty,z+.168,0,()=>{
        m.lathe([[.026,0,0,c],[.03,.059,.059,c],[.083,.068,.068,c],
          [.092,.067,.067,cream],[.121,.066,.066,cream],[.128,.066,.066,c],
          [.162,.051,.051,c],[.173,.027,.027,c],[.18,.03,.03,white],[.205,.031,.031,white],
          [.207,0,0,white]],8,true);
      }));
      else{
        m.block(x+i*.222,ty+.117,z+.148,.163,.154,.142,c,.013);
        facing(m,x+i*.222,ty+.124,z+.222,.12,.044,k?cream:0xffbf47);
        facing(m,x+i*.222,ty+.124,z+.224,.072,.012,k?navy:teak);
      }
    }
  }
}
function grocer(m,chain,lod) {
  for(const s of sides) {
    m.box(.322*s,.729,.552,.071,1.126,.123,steel);
    windowLight(m,.142*s,.693,.635,.261,.894,0x408595,true,true);
    if(!lod){
      facing(m,.142*s,.655,.64,.261,.031,cream);
      m.box(.142*s,1.106,.661,.265,.061,.082,navy);
      surface(m,illuminated.lamp,()=>m.box(.142*s,1.081,.703,.183,.013,.013,0xffe5a5));
      m.rod(.302*s,.201,.689,.302*s,1.138,.689,.012,steel,6);
    }
    m.rod(.065*s,.542,.653,.065*s,.86,.653,.019,white,6);
    groceries(m,.802*s,.329,.557,s+1,lod);
    const crate=chain==='coldstorage'?0xa14059:chain==='giant'?0xa8c436:chain==='shengsiong'?0xff8131:0xe74226;
    basket(m,.921*s,.169,.916,.249,s===-1?crate:jade,lod);
    if(!lod)basket(m,.569*s,.167,.909,.151,s===1?gold:brick,lod);
  }
  if(chain==='giant') {
    roof(m,1.834,2.962,1.536,.366,jade,0x2c6f3b,.32,lod);
    for(let j=-8;j<=8;j++)m.box(j*.166,1.677,.611,.039,.302,.073,0x60c16c);
    m.box(0,1.261,.827,3.034,.127,.354,gold);
  } else if(chain==='coldstorage'){
    m.ellipsoid(0,1.82,.084,1.516,.414,.812,0x638657,13,7);
    if(!lod)for(let j=-3;j<=3;j++){
      const x=.36*j,y=1.82+.416*Math.sqrt(1-(x/1.524)**2);
      m.rod(x,1.822,.714,x,y,.104,.031,brass,7);
    }
    for(const d of sides){
      for(const x of [.414,1.291])pillar(m,x*d,.678,.218,1.246,.059,wood,brass,false);
      m.box(.885*d,1.902,.729,.314,.231,.087,gold);
    }
  } else {
    const market=chain==='shengsiong';
    m.box(0,1.946,-.023,2.779,.396,1.299,cream);
    for(const s of sides)m.group(0,1.989,.67*s,s<0?Math.PI:0,()=>{
      for(let k=-4;k<=4;k++)windowLight(m,.289*k,0,.009,market?.21:.28,market?.251:.187,market?glass:sky,!lod);
    });
    courses(m,0,0,[[2.116,2.939,1.461,.121,market?0xf29e33:sky],[2.189,2.98,1.47,.14,white],
      [2.234,2.956,1.477,.14,steel]]);
    if(!lod)for(const k of sides){
      m.box(1.356*k,2.257,0,.035,.061,1.309,cream);
      m.box(0,2.253,.655*k,2.741,.053,.041,white);
      m.box(1.296*k,1.991,.649,.037,.371,.078,market?red:sky);
      m.block(.83*k,2.283,-.301,.488,.112,.442,cream,.037);
      m.frustum(.83*k,2.346,-.301,.153,.153,.03,slate,12);
      for(let j=-3;j<=3;j++)m.box(.83*k+.032*j,2.363,-.301,.011,.015,.281,steel);
    }
    if(!lod){
      m.box(.819,.165,.98,.942,.019,.133,steel);
      for(let i=-4;i<=4;i++)m.box(.819+i*.094,.176,.98,.018,.006,.119,navy);
    }
  }
}

function cafe(m,chain,lod) {
  const toast=chain==='toastbox',ya=chain==='yakun',bean=chain==='mrbean',puff=chain==='oldchangkee';
  const fast=chain==='mcdonalds',fried=chain==='kfc';
  if(fast){
    m.box(0,1.992,-.031,2.778,.751,1.219,plaster);
    for(let i=-2;i<=2;i++) {
      const x=.497*i;
      archWindow(m,x,1.81,.586,.391,.516,0x215651,cream,false,lod);
      if(!lod)for(let j=0;j<4;j++)m.box(x,1.899+.064*j,.649,.292,.038,.051,teal);
    }
    m.box(0,2.414,0,2.951,.141,1.448,cream);
    m.box(0,2.336,0,2.921,.058,1.436,teak);
  } else if(fried) {
    roof(m,1.681,3.056,1.687,.369,0x2e3645,slate,.257,lod);
    for(const s of sides)for(let i=0;i<5;i++)m.box(s*(.714+.144*i),1.536,.96,.147,.402,.047,i%2?white:red);
  } else if(ya) {
    roof(m,1.742,2.889,1.547,.424,clay,brick,.21,lod);
    for(const s of sides)lantern(m,1.162*s,1.201,.902,.139,red);
  } else if(puff){
    m.group(0,1.524,0,0,()=>m.lathe([[-.043,1.527,.917,teal],[.116,1.479,.88,sea],
      [.402,.941,.539,teal],[.495,.479,.203,sky],[.543,0,0]],18,true));
    m.box(0,1.699,.699,2.143,.379,.162,white);
  } else if(toast){
    m.box(0,1.834,-.072,2.782,.447,1.095,cream);
    m.box(0,2.027,-.046,2.924,.101,1.302,teal);
    for(const s of sides)m.box(s*1.337,1.607,.975,.083,.341,.055,brass);
  } else if(bean){
    for(let j=0;j<4;j++)m.box(0,1.797+j*.056,0,2.727,.049,1.181,j%2?wood:cedarBrown);
    m.block(0,2.037,0,2.887,.156,1.388,0x85af3e,.075);
    if(!lod)rosette(m,.911,2.033,-.11,.272,jade);
  }
  const trim=ya?brick:toast?sea:bean?0x82a53d:fast?red:fried?slate:wood;
  m.box(0,.456,.684,2.281,.639,.333,trim);
  m.box(0,.783,.68,2.347,.099,.574,cream);
  m.box(0,.636,.859,2.278,.046,.057,gold);
  for(let i=-2;i<=2;i++){
    m.box(i*.413,.504,.862,.033,.247,.034,cream);
    m.box(i*.41,1.085,.611,.364,.386,.046,navy);
    if(!lod){
      m.box(i*.41,1.148,.649,.231,.041,.035,white);
      m.box(i*.41,1.058,.649,.131,.028,.034,gold);
    }
  }
  if(toast||ya||bean){
    for(const s of sides)cup(m,.739*s,.837,.793,bean?0xbad774:white,!bean);
    for(let j=0;j<3;j++)m.block(0,.872+j*.064,.827,.361,.064,.263,j%2?brass:sand,.011);
  } else if(puff) {
    for(let i=-3;i<=3;i++)m.ellipsoid(i*.275,.921,.823,.124,.093,.12,i%2?0xea9a34:gold,8,5);
  } else {
    m.frustum(.536,.98,.824,.136,.163,.274,red,8);
    for(let i=-2;i<=2;i++)
      m.rod(.541+i*.041,1.031,.82,.549+i*.065,1.253+Math.sin(i)*.046,.842,.04,gold,5);
    if(fast){
      for(let j=0;j<4;j++)m.frustum(-.496,.882+j*.057,.82,.162,.164,.056,[brass,jade,teak,gold][j],10);
      m.ellipsoid(-.496,1.106,.817,.169,.078,.165,0xffa827,10,5);
    } else m.frustum(-.506,.999,.831,.12,.203,.327,white,10);
  }
}
const cedarBrown=0xce8051;

export function shopModel(o,lod) {
  const {chain,name}=o.def;
  if(!shops[chain])return;
  const [c,txt,body,frame,h]=shops[chain];
  const grocery=!!SUPERMARKETS[chain];
  const scale=o.compact?.742:grocery?1:.933;
  const build=m=>{
    base(m,3.105,2.264);
    m.block(0,.97,-.082,2.739,1.626,1.354,body,.062);
    m.box(0,.78,.588,2.496,1.135,.087,navy);
    for(const s of sides){
      pillar(m,1.296*s,.617,.126,1.403,.089,frame,cream,false);
      m.group(1.368*s,.87,-.02,s*1.571,()=>panes(m,0,0,.014,.9,.831,glass,frame,lod));
      if(!lod)m.group(s*.684,1.002,-.775,Math.PI,()=>panes(m,0,0,.024,1.066,.709,glass,frame,false));
    }
    if(grocery)grocer(m,chain,lod);
    else cafe(m,chain,lod);
    m.block(0,1.544,.77,2.946,.493,.369,frame,.076);
    // Project the enamel beyond the frame. The old front face was
    // one millimetre behind the trim, covering the chain's own colour.
    m.block(0,1.544,.898,2.846,.387,.166,c,.044);
    if(!lod){
      canvasShade(m,0,1.333,.642,2.8,.409,.136,13,c,cream,lod);
      if(chain==='shengsiong'){
        m.block(1.011,2.049,.651,.663,.286,.127,red,.068);
        surface(m,illuminated.sign,()=>letters(m,1.011,2.051,.72,.507,.151,'24H',white));
      }
      if(chain==='mrbean')for(const s of sides)m.ellipsoid(.992+.068*s,1.866,.814,.086,.121,.041,jade,7,5);
      if(chain==='oldchangkee')m.ellipsoid(0,1.899,.706,.444,.14,.13,gold,11,6);
    }
    m.box(0,1.322,.788,2.904,.045,.346,frame);
    const label=chain==='yakun'?'YA KUN':name.toUpperCase().replace('’',"'");
    if(!lod)surface(m,illuminated.sign,()=>letters(m,0,1.555,.992,2.494,.264,label,txt));
    else m.box(0,1.55,.993,1.434,.068,.021,txt);
    if(!lod)for(const s of sides){
      plantPot(m,s*1.294,.148,.955,.148,wood);
      rosette(m,1.294*s,.346,.954,.172,jade,7,.986);
    }
  };
  return [m=>landscape(m,'town',()=>build(m)),3.105*scale,h*scale,scale,o.objId+'/'+Number(lod)];
}
