import {wood,teak,cedar,slate,ink,silver,gold,terracotta,red,sides,loop} from './details.js';

import { surface,finish as F } from '../../preview-3d/surfaces.js';
import { courses } from '../../preview-3d/carpentry.js';
import { ovenTop,arch } from './hearth.js';

function oven(m,lod,clay){
  const col=clay?terracotta:0x8b695c,z=clay?.407:.36;
  if(clay)m.ellipsoid(0,.343,-.043,.477,.491,.448,0xb54129,14,7);
  ovenTop(m,clay,lod);
  for(let i=0;i<(clay?5:4);i++){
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
        if(Math.abs(j)===2||i===3&&Math.abs(j)===1)m.box(.187*j,h,.359,.178,.126,.056,j%2?wood:col);
      }
      for(const d of sides)for(let j=-1;j<=1;j++)m.box(.453*d,h,.232*j,.041,.126,.219,(i+j)%2?col:wood);
    }
  }
  m.block(0,.047,.086,1.096,.093,1.011,col);
  arch(m,z,.239,.284,lod,clay?0xdc5621:0x9d6241);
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
    const q=Math.sin(5.47*t+j);
    m.sweep([[j*.111,.132,z,.066,0xff921a],[j*.113,.172,z,.089,0xffb623],
      [j*.109+.031*q,.226,z+.011,.064,0xff7322],[j*.096-.039*q,.099+.82*h,z,.039,0xee5316],
      [j*.102+.037*Math.cos(t*7+j),.116+h,z,.002,0xf43718]],8,true);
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
  surface(m,F.timber,()=>{
    m.lathe([[.009,.402,.399,teak],[.046,.438,.435,wood],[.389,.409,.407,wood],
      [.427,.394,.394,cedar],[.435,0,0,0xffc775]],19,true,true);
    for(let j=0;j<15;j++){
      const a=j*Math.PI*2/15;
      m.group(0,0,0,a,()=>{
        m.rod(0,.044,.438,0,.393,.406,.008,teak,4);
        if(j%2===1)m.rod(.066,.106,.422,.067,.274,.411,.007,cedar,5);
      });
    }
  });
  surface(m,F.zinc,()=>{
    for(const h of [.106,.341]){
      const r=h<.2?.454:.433;
      m.frustum(0,h,0,r,r-.006,.054,slate,18);
      for(let j=0;j<10;j++)m.ellipsoid(r*Math.sin(j*.6283),h,r*Math.cos(j*.6283),.021,.019,.021,silver,6,3);
    }
    courses(m,0,0,[[.431,.594,.421,.056,ink],[.468,.623,.426,.051,slate],
      [.507,.589,.409,.036,0x3a384a],[.578,.361,.279,.038,0x43414e],[.651,.309,.244,.035,slate],
      [.726,.468,.339,.071,0x534f65],[.734,.603,.373,.045,slate],
      [.84,.604,.379,.04,silver],[.861,.572,.346,.033,0xb2b5ce]],3);
    m.sweep([[.232,.77,0,.113,ink],[.329,.77,0,.128,slate],[.439,.786,0,.081,0x666577],
      [.544,.817,0,.037,silver],[.609,.841,0,.005,silver]],11,true);
    m.block(-.368,.81,0,.23,.091,.296,slate,.022);
    m.block(-.375,.851,0,.228,.032,.309,silver,.008);
    m.box(-.368,.869,.052,.059,.006,.052,ink);
    for(const d of sides)m.rod(.183*d,.797,.177,.183*d,.797,.197,.021,silver,8);
  });
  m.rod(.275,.581,.29,.406,.054,.536,.043,wood);
  m.block(.276,.593,.291,.304,.136,.149,ink,.024);
  for(const d of sides)m.box(.278+d*.114,.593,.291,.047,.141,.154,silver);
}
