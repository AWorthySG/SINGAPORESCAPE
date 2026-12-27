import { ABILITY_BY_ID } from '../../data/abilities.js';
import { hero } from '../actors.js';
import { shadowTwin } from '../models/company.js';
import { dummy } from '../dummy.js';
import { projectile, skillEffect } from '../combat-effects.js';
import { CLASS_BY_ID } from '../../data/classRoster.js';
import { SHORTBOW_ARROWS } from '../../game/volleys.js';
import { beats, sequenceStep, sequenceSkills } from './timeline.js';
import { actionBeats,contactPose } from '../../world-3d/beats.js';
import { awaken } from './sequence.js';

// A paired weapon clip can start on either hand. Keep the original hand
// index while dividing odd-length bursts, e.g. two main rounds and one off.
// A practice replay can also provide one marker per actual strike.
function volleys(cls,id,shot,n,i){
  if(!shot?.burst||n>2)return 1;
  const skill=ABILITY_BY_ID[id];
  if(id==='arrow_rain')return n===1?6:3;
  if(cls!=='pistoler'&&cls!=='ninja')return shot.burst;
  const hits=skill?.hits||skill?.strike?.hits;
  if(!hits)return 1;
  if(n===1)return hits;
  if(id==='quickdraw')return i===0?2:1;
  return Math.max(1,i?Math.floor(hits/2):Math.ceil(hits/2));
}

export function effects(m,p,frame,range,shot) {
  const {yaw,classId,skillId}=p;
  const u=frame.u;
  const aim={x:Math.sin(yaw)*range,z:Math.cos(yaw)*range,y:.86};
  const e={x:0,z:0,yaw,classId,skillId,element:shot?.element,distance:range,t:u,phase:'cast'};
  if(skillId)skillEffect(m,e,p);
  if(skillId==='shadow_clone'&&u>.166&&u<.963){
    const scale=.941*Math.min(1,(u-.166)*4.14,(.963-u)*4.386);
    m.group(0,0,0,yaw,()=>{
      m.group(-.89,.023,-.21,0,()=>shadowTwin(m,()=>hero(m,{...p,time:p.time-.136,swing:p.swing*.815})),scale);
    });
  }
  if(frame.kind!=='combat')return;
  const contacts=frame.hits?.length?frame.hits:[.53];
  for(let i=0;i<contacts.length;i++) {
    const at=contacts[i],flight=shot?Math.min(.263,(1-at)*.674):0;
    const elapsed=u-at;
    if(shot&&elapsed>=0&&elapsed<flight) {
      const n=classId==='archer'?SHORTBOW_ARROWS:1;
      const burst=volleys(classId,skillId,shot,contacts.length,i);
      for(let j=0;j<n;j++)for(let b=0;b<burst;b++){
        const delta=(j-(n-1)/2)*.216;
        projectile(m,{...shot,classId,skillId,from:e,hitIndex:skillId==='arrow_rain'?i*burst+b:i,
          to:{...aim,y:aim.y+delta},t:(elapsed/flight)*(1+.1*(burst-1))-.1*b},p);
      }
    }
    const hit=(elapsed-flight)/Math.max(.001,Math.min(.25,1-at-flight));
    if(skillId&&hit>0&&hit<1)skillEffect(m,{...e,...aim,phase:'hit',t:hit,hitIndex:i,hitCount:contacts.length},p);
  }
}

// The standalone practice build has a small strike table. In the full game
// the exact hand markers and ammunition are supplied by displayModel.
function practice(skill,id,u) {
  const strike=skill.kind==='attack'||skill.strike;
  const n=skill.id==='quickdraw'?3:skill.hits||skill.strike?.hits||1;
  const hits=n===1?[.53]:Array.from({length:n},(_,i)=>.288+i*.516/(n-1));
  const {style}=CLASS_BY_ID[id];
  return {frame:{kind:strike?'combat':'pose',u,hits},shot:strike&&style!=='melee'?{}:null};
}

export function replay(m,s,time,yaw,tilt,width,height,read=practice) {
  const {path,kit}=s,id=path.cls,cls=CLASS_BY_ID[id];
  const vehicle=['grab_driver','delivery_rider','bus_captain'].includes(id);
  const step=sequenceStep(time),skill=sequenceSkills(path)[step];
  const phase=time-beats[step],u=Math.min(1,phase/1.047);
  const {frame:base,shot}=read(skill,id,u,step);
  const frame={...base,hits:actionBeats(skill.id,base.hits)};
  const accent=parseInt(path.colour.slice(1),16);
  const range=cls.style!=='melee'?2.768:vehicle?2.056:1.477;
  const angle=1.332;
  const x=range*Math.sin(angle)/2,z=range*Math.cos(angle)/2;
  const p={classId:id,trails:s.effects!==false,skillId:u<1?skill.id:null,time,yaw:angle,tool:cls.weapon,kit,
    x:-x,z:-z,y:0,reach:range,vehicle,...contactPose(u,frame.hits)};
  const aim={x,y:0,z};
  const at=frame.hits?.[0]??.53;
  const delta=u-at-(shot?Math.min(.263,(1-at)*.674):0);
  const hurt=frame.kind==='combat'&&delta>=0?Math.max(0,1-5.1*delta):0;
  const board=Math.max(2.441,x+1.471);
  m.group(0,0,0,yaw,()=>{
    m.frustum(0,-.173,0,board-.124,board,.171,0x245e63,42);
    m.frustum(0,-.073,0,board,board,.046,accent,42);
    m.frustum(0,-.033,0,board-.038,board-.121,.065,0xffe5b0,42);
    m.frustum(0,-.003,0,board-.231,board-.231,.006,0xfff4cf,42);
    m.ellipsoid(-x,.004,-z,vehicle?.936:.474,.016,.439,0xcebd97,19,4);
    m.ellipsoid(x,.004,z,.513,.017,.293,0xcebd97,19,4);
    s.floor=m.count;
    m.group(x,0,z,-.57,()=>dummy(m,{hurt}),.946);
    m.group(-x,0,-z,angle,()=>hero(m,p));
    s.actorsEnd=m.count;
    if(s.effects!==false&&u<1)m.group(-x,0,-z,0,()=>effects(m,p,frame,range,shot));
    if(s.effects!==false&&step>0){
      const start=Math.min(.402,at*.67),elapsed=(phase-start)/1.319;
      const onSelf=path.path===2||frame.kind!=='combat';
      awaken(m,{cls:id,path:path.path,ultimate:step===2},p,onSelf?p:aim,elapsed,accent,
        {angle:-yaw,tilt});
    }
  });
  const c=Math.cos(tilt),sn=Math.sin(tilt);
  return {parallelView:true,width,height,focal:Math.min(height*.284,width/(2*board+.854)),
    eye:[0,c*.934+sn*7,-sn*.934+c*7],right:[1,0,0],up:[0,c,-sn],forward:[0,-sn,-c]};
}
