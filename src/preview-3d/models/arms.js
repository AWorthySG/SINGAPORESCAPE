import {socket} from './contact.js';
import {scabbard,supportGrip} from './iaido.js';
import {wieldShield} from './oaths.js';
import {shieldArm} from './balance.js';
import {edge} from './edge.js';
import {carryGuard,starterShield} from './shields.js';
import {blade,heavyWeapon} from './blades.js';
import {shuriken,gauntlet} from './handwear.js';
export {shuriken};
import { arm, ease } from './joints.js';
import { gold, ink, leather, pearl, sides } from './figure.js';

import { weaponMotion as motion,moveSet as swings } from './leverage.js';
function hew(m,p){
  const {id,trim,release:k}=p;
  const pose=motion(p);
  const {hand:[x,y,z],yaw,pitch,roll,two,action,active,restore,swing,drive,shift}=pose;
  if(drive||swing)edge(m,p,motion);
  const draw=id==='samurai'&&action==='draw'&&!p.support;
  const check=draw?ease(p.t,.034,.233)-ease(p.t,.552,.759):0;
  arm(m,two?1:-1,draw?supportGrip(x,y,z,check):[x,y,z],trim);
  if (two) {
    const grip=pose.grip??.242, h=Math.cos(roll)*grip, l=-Math.sin(roll)*grip;
    arm(m,-1,[x+Math.cos(yaw)*l+Math.sin(yaw)*Math.sin(pitch)*h,
      y+Math.cos(pitch)*h,z-Math.sin(yaw)*l+Math.cos(yaw)*Math.sin(pitch)*h],trim);
  } else {
    const wall=action==='wall'?k:0;
    const guard=shieldArm(p,pose,[.52-.366*active-.337*(restore?k:0),
      .591+.199*active+.191*wall,.238+.374*active+.169*(restore?k:0),.441*(1-active),-.11*wall]);
    const free=wieldShield(m,p,guard);
    const [a,b,c,angle,tilt]=guard,hand=[a,b,c];
    arm(m,1,free||hand,trim);
    if (p.kit?.shield!==false&&!carryGuard(m,p.kit,hand,angle,tilt)) m.group(...hand,angle,()=>{
      starterShield(m,id,p.kit?.guard);
    },1,tilt);
  }
  // Move the guard up the handle so the forward hand remains on the grip.
  m.group(x,y,z,yaw,()=>m.group(0,shift,0,pose.axial||0,()=>heavyWeapon(m,id,p.kit?.pattern)),1,pitch,roll);
  if(id==='samurai'&&!m.rack)scabbard(m,check);
}

import {boxingMitt} from './handwear.js';
import {pairedMotion} from './handToHand.js';
function paired(m,p) {
  const {id,t,slot:key,trim}=p;
  for(const d of sides){
    const {hand,yaw,pitch,roll,scale,cut}=pairedMotion(p,d);
    arm(m,d,hand,trim);
    if (d===1 && p.kit?.dual===false) {
      if(!p.kit.shield&&!p.kit.guardPattern&&id==='brawler'){
        m.group(...hand,yaw,()=>boxingMitt(m,d),1,pitch,roll);
      }else carryGuard(m,p.kit,hand,.553-(key==='T'?.453*p.active:0));
      continue;
    }
    const pat=d===1?p.kit?.otherPattern:p.kit?.pattern;
    if (id==='ninja') {
      socket(m,id,...hand,d);
      if(scale>.01)m.group(...hand,yaw,()=>shuriken(m,.226,pat),scale,pitch,roll);
    } else if (id==='corsair') {
      if(cut)edge(m,p,pairedMotion,d,pat);
      const swig=p.skill==='grog'&&d===1?ease(t,0,.102)-ease(t,.712,.863):0;
      if(swig<.998)m.group(...hand,yaw,()=>blade(m,id,d,pat),scale*(1-swig),pitch,roll);
      if(swig>.001)m.group(...hand,yaw,()=>{
        m.frustum(0,.021,0,.098,.117,.22,leather,10);
        m.frustum(0,.114,0,.126,.127,.037,gold,10);
        m.ellipsoid(0,.151,0,.124,.052,.117,pearl);
        m.curve([[.091,.09,0,.022,gold],[.17,.077,0,.021],[.17,-.028,0,.021],[.086,-.06,0,.024]],7);
      },swig,pitch,roll);
    } else {
      m.group(...hand,yaw,()=>{
        const type=(d===1?p.kit?.offType:p.kit?.weaponType)||(id==='brawler'?'claws':'knuckles');
        gauntlet(m,d,type,id==='monk'&&(key==='C'||!!p.recovery),pat);
      },1,pitch,roll);
    }
  }
}
import {ribbon} from './silkStep.js';
export function martial(m,p) {
  if (swings[p.id]) hew(m,p);
  else if (p.id==='dancer') ribbon(m,p);
  else paired(m,p);
}
