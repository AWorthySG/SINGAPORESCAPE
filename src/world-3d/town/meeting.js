import {badge,bead,brass,gold,gleam,ink,leather,loop,pearl,sides,silver,steel} from '../../preview-3d/models/figure.js';
import {flower} from '../../preview-3d/models/headwear.js';
import {piping} from '../../preview-3d/modelling.js';

const red=0xbe273e,navy=0x304680;
export function meetingDress(m,s) {
  const {id}=s;
  if(id.startsWith('homecoming_')){
    // The same neighbours on a different evening. Carry the flower and
    // commemorative ribbon at the shoulder, clear of their normal tools.
    m.group(-.29,.741,.364,-.563,()=>{
      for(const d of sides)m.rod(0,0,0,.064*d,-.177,.059,.024,d===1?red:pearl,6);
      flower(m,0,0,.017,.112,0xf53549);
      bead(m,0,0,.061,.041,gleam);
    });
    if(id==='homecoming_villager'){
      for(let j=-2;j<=2;j++)badge(m,j*.112,.33,.421-.015*j*j,.036,gleam,5);
    }
  }
  if(id==='life_pagoda_keeper')for(const y of [.394,.511,.614]){
    m.rod(-.123,y,.426,.119,y,.426,.013,gold,6);
    for(const d of sides)bead(m,d*.096,y,.432,.023,gleam);
  }
  if(id==='moral_wounded_scout'||id==='moral_beaten_bandit'){
    for(let j=0;j<3;j++){
      const line=t=>{
        const u=t*6.2832;
        return [.486*Math.sin(u),.556+.176*Math.sin(u)+j*.026,.44*Math.cos(u)];
      };
      piping(m,line,30,.027,j===1?pearl:0xe7c29b,7);
    }
    m.curve([[.092,.899,.388,.013,0x8a3829],[.183,.941,.345,.014],[.238,.997,.309,.013]],5);
    m.rod(.137,.974,.378,.183,.901,.361,.009,leather,5);
    m.rod(.184,1,.343,.223,.931,.32,.009,leather,5);
  }
  if(id==='moral_lost_child'){
    for(const d of sides){
      m.ellipsoid(.202*d,.938,.323,.026,.044,.014,0x4db2d5,10,6);
      bead(m,d*.198,.921,.337,.011,pearl);
    }
    badge(m,0,.621,.447,.07,gleam);
  }
  if(id==='moral_lost_wallet'){
    for(let j=-3;j<=3;j++){
      const a=j*.292;
      m.group(.466*Math.sin(a),.543+.119*Math.cos(a*3),.431*Math.cos(a),a,()=>flower(m,0,0,0,.055,pearl));
    }
  }
  if(id==='moral_temple_box'){
    m.curve([[-.334,.748,.291,.019,leather],[0,.552,.453,.024],[.334,.748,.291,.019]],6);
    for(let j=-4;j<=4;j++){
      const a=j*.183;
      bead(m,.47*Math.sin(a),.584+.214*Math.abs(a),.45*Math.cos(a),.034,j%2?brass:gold);
    }
  }
}

export function encounterProp(m,s) {
  const k=s.trade;
  if(k==='smallPurse'||k==='aid'){
    const c=k==='aid'?navy:0xa74836;
    m.lathe([[-.126,.087,.069,leather],[-.107,.172,.133,c],[-.041,.221,.164,c],
      [.034,.214,.158,c],[.117,.132,.103,c],[.128,.085,.073,brass],
      [.143,.087,.074,gold],[.17,.141,.113,c],[.187,.125,.093,leather]],17,true);
    loop(m,.063,.132,.103,.067,.061,.01,gold,11);
    badge(m,0,-.011,.172,.086,gold,k==='aid'?4:6);
    if(k==='aid')bead(m,0,-.011,.183,.042,0x4ddccc);
  }else if(k==='notes'){
    for(let j=-2;j<=2;j++)m.group(0,-.05,j*.013,0,()=>{
      m.block(0,.032,0,.224,.296,.016,0x4d8f94,.006);
      m.block(0,.036,.008,.193,.253,.009,0x93d2c3,.004);
      m.ellipsoid(0,.064,.015,.052,.066,.009,0x508772,9,5);
      m.box(-.046,.126,.016,.063,.018,.009,pearl);
    },1,0,.379*j);
    for(const d of sides)bead(m,.139*d,-.012,.042,.052,gold);
  }else if(k==='sealed'||k==='collection'){
    const box=k==='collection';
    m.block(0,0,0,.471,.301,.246,leather,.029);
    for(let j=-1;j<=1;j++)m.block(0,j*.089,.124,.409,.079,.021,0xb25b2f,.008);
    for(const d of sides)m.block(d*.176,0,0,.045,.309,.289,box?brass:steel,.011);
    m.block(0,.15,0,.485,.039,.277,brass,.009);
    if(box){
      m.block(0,.172,0,.219,.013,.039,ink,.003);
      m.block(0,.029,.142,.136,.123,.036,gold,.012);
      m.block(0,.029,.167,.019,.065,.017,leather,.007);
    }else{
      m.rod(-.14,-.112,.142,.14,.112,.142,.028,0xd38941,6);
      badge(m,0,0,.177,.069,red,8);
    }
  }else if(k==='bandage'){
    m.frustum(0,0,0,.183,.18,.198,pearl,15);
    for(let j=-2;j<=2;j++)m.frustum(0,.043*j,0,.193,.196,.018,0xf1d5b2,14);
    m.frustum(0,.101,0,.091,.093,.009,leather,14);
  }else if(k==='pail'){
    loop(m,0,-.171,0,.207,.187,.017,steel,14);
    m.lathe([[-.433,.139,.139,ink],[-.407,.169,.169,brass],[-.386,.168,.168,0xa35d3b],
      [-.25,.196,.196,brass],[-.211,.213,.213,steel],[-.179,.214,.214,silver],[-.173,.192,.192,leather],
      [-.325,.144,.144,0x573321]],15,true);
  }else return false;
  return true;
}
