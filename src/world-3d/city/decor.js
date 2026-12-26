import { CON_TIERS, CON_WOOD } from '../../data/construction.js';
import { ITEMS } from '../../data/items.js';
import { catchModel, hasCatchModel } from '../../preview-3d/models/catches.js';
import { replica } from '../replica.js';
import { pigment } from '../groves.js';

import { white, cream, jade, sea, navy, ink, brick, red, teak, glass, indigo, steel, gold, brass,
  sides, tau, bead, blossom, loop, badge, bench, shade, leaf } from '../ports/masonry.js';

const sets=Object.fromEntries(CON_TIERS.map((row,i)=>[row.furniture,[i,...CON_WOOD[row.plank].map(c=>pigment(c))]]));
export const furnishing=id=>Object.hasOwn(sets,id);
function seat(m,j,c,b,time) {
  if(!j) {
    for(let i=0;i<3;i++)m.group(0,0,0,i*tau/3,()=>{
      m.rod(0,.037,.261,0,.442,.157,.046,c,7);
      m.rod(0,.134,.235,.192,.134,-.115,.027,teak,6);
      m.frustum(0,.042,.26,.056,.051,.061,teak,7);
    });
    m.frustum(0,.398,0,.287,.281,.061,c,18);
    m.frustum(0,.452,0,.327,.327,.066,b,18);
    m.frustum(0,.487,0,.286,.281,.012,c,18);
    return;
  }
  const rock=j===11,sway=rock?.093*Math.sin(time*2.05):0;
  m.group(0,rock?.09:0,0,0,()=>{
    for(const s of sides) {
      for(const k of sides) {
        m.frustum(.25*s,.241,.216*k,.042,.053,.487,c,8);
        bead(m,s*.258,.407,.239*k,.039,gold);
      }
      if(rock) {
        const x=.256*s;
        m.curve([[x,.114,-.51,.039,c],[x,-.071,-.237,.044,c],[x,-.081,.201,.044,c],[x,.089,.533,.042,c]],7);
        m.rod(x,.526,.203,x,.672,.212,.026,c,6);
        m.rod(x,.692,-.267,x,.692,.281,.047,b,7);
      }
      m.rod(.251*s,.421,-.22,.26*s,1.104,-.31,.041,c,8);
      bead(m,s*.26,1.116,-.319,.054,b);
    }
    m.block(0,.448,0,.632,.099,.623,c,.03);
    m.block(0,.519,.019,.551,.098,.512,rock?red:b,.048);
    for(let i=-2;i<=2;i++)m.rod(.092*i,.543,-.23,.092*i,1.061,-.302,.023,b,6);
    m.block(0,1.032,-.304,.583,.143,.078,c,.022);
    if(rock)badge(m,0,1.05,-.232,.076,cream);
  },1,sway);
}
function table(m,j,c,b) {
  const feast=j===8,w=feast?2.04:1.39;
  for(const u of sides)for(const d of sides){
    const x=u*(w*.5-.124),z=d*.287;
    m.frustum(x,.314,z,.061,.082,.697,c,7);
    m.frustum(x,.084,z,.079,.076,.144,feast?gold:brick,7);
    m.frustum(x,.436,z,.084,.092,.084,b,8);
  }
  m.block(0,.581,0,w-.077,.144,.711,c,.028);
  m.block(0,.674,0,w,.098,.843,b,.028);
  m.box(0,.731,0,w-.051,.025,.789,c);
  if(feast){
    m.box(0,.756,0,w+.014,.027,.287,red);
    for(let i=-6;i<=6;i++)m.group(.145*i,.772,0,0,()=>m.box(0,0,0,.066,.012,.068,gold),1,0,0);
    for(let i=-1;i<=1;i++)for(const d of sides) {
      const x=i*.52,z=d*.263;
      m.frustum(x,.779,z,.096,.134,.075,white,12);
      m.frustum(x,.821,z,.104,.113,.016,indigo,12);
      m.ellipsoid(x,.844,z,.089,.047,.091,cream,9,5);
      for(const k of sides)m.rod(x+.16+k*.022,.762,z-.111,x+.181+k*.022,.762,z+.098,.012,ink,5);
    }
    m.ellipsoid(0,.841,0,.136,.083,.128,jade,10,5);
    bead(m,0,.938,0,.041,gold);
    m.rod(.091,.866,0,.19,.926,0,.029,jade,6);
  } else {
    m.frustum(0,.821,0,.082,.073,.155,sea,8);
    for(let i=-1;i<=1;i++){
      m.rod(0,.897,0,.104*i,1.094-.057*Math.abs(i),0,.012,jade,4);
      blossom(m,.104*i,1.094-.057*Math.abs(i),0,.079,i===0?gold:0xf86d8a);
    }
  }
}
function cabinet(m,j,c,b) {
  const shelf=j===4,ward=j===5,h=ward?1.683:1.355;
  m.block(0,h*.5,0,1.079,h,.46,c,.032);
  for(const d of sides){
    m.box(d*.514,h*.5,0,.073,h,.511,b);
    m.box(0,h*.5+d*(h*.5-.065),0,1.166,.112,.581,b);
  }
  m.box(0,h*.5,.231,.947,h-.191,.03,shade(c,.46));
  if(ward) {
    for(const d of sides){
      m.block(.236*d,.834,.253,.452,1.422,.078,b,.022);
      m.block(.235*d,.833,.294,.358,1.268,.033,c,.025);
      m.group(.231*d,.94,.323,0,()=>badge(m,0,0,0,.132,cream,6));
      m.frustum(.091*d,.696,.351,.034,.034,.181,gold,6);
    }
    m.ellipsoid(0,h,0,.468,.124,.177,b,14,5);
    bead(m,0,h+.109,0,.059,gold);
    return;
  }
  for(let i=0;i<3;i++){
    const y=.165+i*.362;
    m.box(0,y,.284,1.049,.056,.189,b);
    if(shelf){
      for(let k=0;k<7;k++){
        const hh=.193+.036*((i*7+k*3)%4), x=(k-3)*.123;
        m.box(x,y+.031+hh/2,.274,.113,hh,.14,[sea,red,b,steel,indigo,jade][(3*i+k)%6]);
        m.box(x,y+.066,.352,.094,.02,.018,gold);
        m.box(x,y+hh,.352,.094,.016,.018,cream);
      }
    }else if(i===0){
      for(const d of sides){
        m.block(d*.237,.343,.303,.453,.25,.086,c,.017);
        bead(m,d*.237,.337,.368,.037,gold);
      }
    }else{
      for(let k=-1;k<=1;k++) {
        m.ellipsoid(.286*k,y+.164,.274,.127,.126,.041,cream,12,5);
        loop(m,.286*k,y+.166,.316,.083,.084,.013,indigo,11);
        badge(m,.286*k,y+.166,.324,.039,sea);
      }
    }
  }
}
function daybed(m,c,b) {
  bench(m,0,.312,0,1.671,.867,c);
  m.block(0,.407,0,1.503,.218,.839,cream,.083);
  for(const s of sides) {
    m.block(s*.77,.507,0,.119,.311,.894,b,.051);
    m.rod(s*.619,.632,-.313,s*.619,.632,.313,.115,s===1?jade:0xefa635,10);
    for(const t of sides)bead(m,s*.617,.631,t*.322,.047,cream);
  }
  m.block(0,.557,-.032,.673,.085,.81,sea,.033);
  for(const d of sides)m.box(.222*d,.603,-.039,.042,.027,.752,gold);
}
function divider(m,c,b) {
  for(const j of [-1,0,1])m.group(j*.443,0,j?.111:0,-.514*j,()=>{
    m.box(0,.681,0,.48,1.27,.062,c);
    m.box(0,.721,0,.381,1.084,.082,cream);
    for(const i of sides) {
      m.box(.212*i,.66,0,.064,1.321,.079,b);
      m.box(0,.718+i*.486,.057,.412,.032,.027,brass);
    }
    m.rod(-.11,.259,.056,.068,1.074,.058,.013,jade,5);
    for(let i=0;i<4;i++)leaf(m,.049*i-.071,.424+i*.144,.061,i%2?-1.264:1.261,.154,jade,.713);
    blossom(m,.068,1.062,.076,.092,j?red:0xf87490);
  });
}
function theatre(m,c,b,time) {
  m.block(0,.267,0,1.445,.521,.676,c,.043);
  m.block(0,.493,0,1.533,.131,.696,b,.031);
  m.box(0,.937,-.155,1.372,.906,.119,ink);
  m.box(0,.971,-.083,1.18,.703,.051,0xffe9a5);
  for(const d of sides) {
    m.frustum(.702*d,.948,.191,.068,.066,.927,gold,8);
    m.block(.602*d,.983,.092,.187,.756,.111,red,.034);
    m.group(d*.209,.819,.018,.293*d,()=>{
      m.frustum(0,.063,0,.11,.052,.258,ink,6);
      bead(m,0,.243,0,.089,ink);
      m.rod(.032,.24,0,.121,.244,0,.018,ink,5);
      m.frustum(0,.343,0,.072,0,.162,ink,5);
      const y=.127+.092*Math.sin(time*2.156+d);
      m.rod(0,.132,0,-.158*d,y,0,.023,ink,5);
      m.rod(.042*d,.12,0,.113*d,.047,0,.022,ink,5);
      m.rod(0,.041,0,0,-.271,0,.013,ink,5);
    },1,0,.11*Math.sin(time*2.13+d));
    bead(m,.675*d,1.501,.123,.091,gold);
  }
  m.block(0,1.406,0,1.551,.126,.628,navy,.046);
  m.block(0,1.509,0,1.336,.119,.489,c,.033);
  for(let i=-4;i<=4;i++)bead(m,i*.164,1.358,.313,.051,0xf4b232);
}
function lamp(m,j,c,b) {
  const purple=j===12;
  m.frustum(0,.065,0,.272,.216,.128,c,9);
  m.frustum(0,.667,0,.052,.048,1.172,c,8);
  for(const y of [.206,.462,1.182])m.frustum(0,y,0,.084,.079,.044,gold,9);
  m.frustum(0,1.316,0,.218,.209,.355,purple?0xffc7fe:0xffda6c,9);
  for (const d of sides)for(const s of sides){
    m.rod(.144*d,1.115,.143*s,.144*d,1.52,.143*s,.022,c,5);
    if(purple)m.rod(.145*d,1.122,.141*s,.147*d,1.503,-.141*s,.018,b,5);
  }
  for(const s of sides)m.frustum(0,1.316+s*.196,0,.242,.219,.076,c,9);
  m.frustum(0,1.576,0,.201,0,.163,b,9);
  bead(m,0,1.653,0,.049,gold);
}

export function furniturePiece(m,id,time=0) {
  const item=sets[id];
  if(!item)return;
  const [j,c,b]=item;
  if(j===0||j===1||j===11)seat(m,j,c,b,time);
  else if(j===2||j===8)table(m,j,c,b);
  else if(j===3||j===4||j===5)cabinet(m,j,c,b);
  else if(j===6)daybed(m,c,b);
  else if(j===7)divider(m,c,b);
  else if(j===10)theatre(m,c,b,time);
  else lamp(m,j,c,b);
}

// Open glass corners are narrow solid highlights. Both sides remain readable
// in the depth-only pass, even where several tanks overlap in a small room.
function aquarium(m,id,time) {
  m.block(0,.141,0,1.068,.288,.616,navy,.042);
  m.box(0,.279,0,1.089,.043,.635,gold);
  m.box(0,.31,0,1.082,.043,.636,glass);
  for(const d of sides) {
    m.block(.237*d,.139,.291,.433,.168,.061,sea,.022);
    bead(m,.082*d,.148,.346,.029,gold);
    for(const a of sides)m.rod(.526*a,.307,.296*d,.526*a,.937,.296*d,.024,0xa3ede8,6);
  }
  m.block(0,.936,0,1.101,.086,.671,navy,.029);
  m.box(0,.889,0,1.046,.023,.616,0x7ef9fc);
  m.box(0,.964,0,.733,.059,.31,sea);
  const fade=Math.sin(time*2.5);
  m.group(.107*fade,.618+.025*Math.sin(3*time),0,-1.47+.137*Math.cos(time*2.5),()=>{
    catchModel(m,id,time,true);
  },/manta_ray|swordfish|sailfish/.test(id)?.391:.498);
  for(let i=-4;i<=4;i++){
    const x=.1*i;
    m.ellipsoid(x,.343,.055*Math.cos(i*1.341),.069,.041,.077,i%2?0xe9ac63:cream,6,3);
    if(Math.abs(i)>2)leaf(m,x,.333,-.14,-i*.146,.223,jade,.784);
  }
  for(let i=0;i<5;i++){
    const a=(time*.56+i*.21)%1;
    bead(m,.384+.032*Math.sin(a*14),.368+.466*a,-.193,.028-.021*a,white);
  }
}
export function roomPiece(m,id,time=0) {
  if(furnishing(id))return furniturePiece(m,id,time);
  if(hasCatchModel(id))return aquarium(m,id,time);
  const gear=ITEMS[id]?.equip;
  if(!gear)return;
  m.frustum(0,.062,0,.355,.342,.117,navy,12);
  m.frustum(0,.133,0,.334,.333,.031,gold,12);
  m.frustum(0,.214,0,.232,.214,.166,teak,11);
  m.frustum(0,.327,0,.332,.363,.091,navy,12);
  m.frustum(0,.381,0,.353,.343,.036,cream,12);
  m.rod(0,.387,-.064,0,.795,-.073,.044,brass,7);
  m.group(0,.814,0,gear.slot==='weapon'?-1.057:-.227,()=>replica(m,id),.81);
}
