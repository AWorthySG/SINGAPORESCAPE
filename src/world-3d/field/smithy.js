import {wood,teak,cedar,slate,ink,silver,gold,terracotta,red,sides,loop} from './details.js';

function arch(m,z,h,r,lod){
  m.ellipsoid(0,h,z,r*.943,r*.98,.036,ink,13,6);
  m.box(0,h*.619,z,r*1.891,.66*h,.067,ink);
  for(let i=0;i<9;i++){
    const a=i*.393;
    m.group(r*Math.cos(a),h+r*Math.sin(a),z+.026,0,()=>{
      m.block(0,0,0,.092,.107,.093,i%2?wood:cedar,.017);
    },1,0,a);
  }
  if(!lod)for(const d of sides)m.rod(-.161,.094,z+.053*d,.143,.104,z+.049*d,.04,teak,6);
}
function oven(m,lod,clay){
  const col=clay?terracotta:0x8b695c,z=clay?.407:.36;
  if(clay){
    m.ellipsoid(0,.343,-.043,.477,.491,.448,0xb54129,14,7);
    m.frustum(0,.821,-.043,.149,.128,.221,wood,10);
    m.frustum(0,.943,-.043,.171,.161,.071,terracotta,10);
    m.frustum(0,.981,-.043,.113,.113,.018,teak,10);
  }else{
    m.block(0,.407,0,.921,.717,.718,0x56414b,.096);
    for(let j=0;j<4;j++)m.block(-.177,.811+.099*j,-.092,.291,.099,.279,j%2?0x805742:wood,.013);
    m.block(-.177,1.178,-.092,.362,.117,.339,col);
    m.box(-.177,1.24,-.092,.238,.021,.217,ink);
  }
  for(let i=0;i<5;i++){
    const h=.114+i*.138;
    if(clay){
      const r=.482*Math.sqrt(1-((h-.343)/.517)**2);
      for(let j=0;j<14;j++){
        const a=(j+.5*(i%2))*.449;
        if(Math.cos(a)>.76&&i<4)continue;
        m.group(r*Math.sin(a),h,r*.94*Math.cos(a)-.043,a,()=>m.block(0,0,0,.421*r,.131,.061,(i+j)%3?col:0xbb4228,.011));
      }
    }else{
      for(let j=-2;j<=2;j++){
        m.box(.187*j,h,-.359,.179,.126,.056,j%2?wood:col);
        if(Math.abs(j)===2||i===4)m.box(.187*j,h,.359,.178,.126,.056,j%2?wood:col);
      }
      for(const d of sides)for(let j=-1;j<=1;j++)m.box(.453*d,h,.232*j,.041,.126,.219,(i+j)%2?col:wood);
    }
  }
  m.block(0,.047,.086,1.096,.093,1.011,col);
  arch(m,z,.233,.29,lod);
  if(clay)for(let i=0;i<4;i++)m.block(.447,.141+i*.081,.283,.199,.078,.249,i%2?col:red,.011);
  else{
    m.frustum(.496,.127,.188,.103,.119,.193,slate,8);
    for(let i=0;i<3;i++)m.rod(.495,.168,.214,.479+i*.047,.503+i*.047,.113,.017,silver,6);
    loop(m,.5,.256,.173,.111,.117,.014,ink,8);
  }
}
function heat(m,t,clay){
  const z=clay?.461:.413;
  for(let j=-1;j<=1;j++){
    const h=(j?.244:.329)+.054*Math.sin(t*8+j);
    m.sweep([[j*.111,.132,z,.091,0xf25418],[j*.114,.227,z,.086,0xff9121],
      [j*.102+.037*Math.cos(t*7+j),.116+h,z,.004,gold]],7);
    m.ellipsoid(j*.09,.167,z+.072,.051,.084,.029,0xffcd38,7,4);
  }
  if(clay)for(let j=0;j<3;j++){
    const u=(t*.56+j/3)%1;
    m.ellipsoid(.077*Math.sin(3*u),1.038+.303*u,-.034,.067-.03*u,.059,.053,0xf3dfc7,6,4);
  }
}
export function smithy(o,lod){
  const clay=o.def.type==='kiln';
  const move=(m,t)=>heat(m,t,clay);
  return [m=>{oven(m,lod,clay);if(lod)move(m,0);},1.279,clay?1.271:1.245,1,o.objId+'/'+Number(lod),lod?null:move];
}
export function anvil(m){
  m.frustum(0,.214,0,.44,.406,.428,wood,12);
  for(let j=0;j<12;j++){
    const a=j*.5236;
    m.group(.42*Math.sin(a),.214,.42*Math.cos(a),a,()=>{
      m.box(0,0,0,.204,.415,.034,j%3?wood:cedar);
      if(j%2)m.ellipsoid(0,.112,.039,.015,.016,.031,gold,6,3);
    });
  }
  for(const h of [.087,.334])m.frustum(0,h,0,.459,.456,.046,slate,12);
  m.block(0,.466,0,.613,.107,.434,ink,.028);
  m.block(0,.609,0,.331,.239,.279,slate,.041);
  m.block(0,.758,0,.593,.179,.362,0x56546a,.029);
  m.block(0,.852,0,.612,.048,.384,silver,.017);
  for(const d of sides)m.group(.434*d,.762,0,0,()=>m.frustum(0,0,0,.132,.017,.316,slate,7),1,0,-d*1.57);
  m.rod(.275,.581,.29,.406,.054,.536,.043,wood);
  m.block(.276,.593,.291,.304,.136,.149,ink,.024);
  for(const d of sides)m.box(.278+d*.114,.593,.291,.047,.141,.154,silver);
}
