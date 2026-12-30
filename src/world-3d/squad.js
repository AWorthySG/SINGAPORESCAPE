import { retaliation,threat } from './social/attacks.js';
// All positions are the footprints of the existing formation. Project them
// to one ground plane so a warning keeps its target through a resize.
import { sharedKit } from './social/guests.js';
import { teamLink } from './social/bonds.js';
import { raidPair } from '../arena/islandRaid.js';
import { CLASS_BY_ID } from '../data/classRoster.js';
import { NPCS } from '../data/npcs.js';
import { hero } from '../preview-3d/actors.js';
import { fleck, projectile, skillEffect } from '../preview-3d/combat-effects.js';
import { SHORTBOW_ARROWS } from '../game/volleys.js';
import { contactPose } from './beats.js';
import { gearFor } from './kit.js';
import { bossModel } from './bosses/index.js';
import { creature, speciesFor } from './wildlife.js';

const sn=.399,cs=Math.sqrt(1-sn*sn),pi=Math.PI;
// Stay on the same lane after the player moves. A delayed last-second
// sidestep must show the threat landing on the original square.
function lanes(m,s,point,unit) {
  const {impact:t,width:w,height:h}=s;
  if(t< -265||!s.lanes||s.calm)return;
  const sea=/serpent|kraken|hydra|lobster|admiral/.test(s.foe.id);
  const shadow=/phantom|revenant|mirror|dharma|colossus/.test(s.foe.id);
  const paint=sea?0x64e1fa:shadow?0xc493ff:0xffb743;
  const k=Math.min(1,Math.max(0,1-t/(s.windup||900)));
  const rise=t>0?0:Math.sin(-pi*t/265);
  for(let i=0;i<3;i++) {
    if(!(s.lanes & (1<<i)))continue;
    const [x,z]=point(w*(i+.5)/3,h*.803);
    const r=Math.min(h*.124,w*.135)/unit;
    m.group(x,.03,z,0,()=>{
      for(let j=0;j<14;j++) {
        const a=j*pi/7+.4;
        const radius=1.12-.391*k;
        const px=radius*Math.sin(a),pz=radius*Math.cos(a);
        const c=j%2?paint:0xffebac;
        const high=.091+.121*k+rise*(j%3?.823:1.39);
        m.frustum(px,high*.5,pz,.057+.086*rise,.016,high,c,5);
        if(rise>0)fleck(m,px*(1+rise*.517),high+.27,pz*(1+rise*.517),.078*rise,.194*rise,c);
      }
    },r);
  }
}
function ward(m,t) {
  const a=.982+.051*Math.sin(4*t);
  for (let i=0;i<8;i++){
    const k=2*pi*i/8+.3;
    const x=a*Math.sin(k),z=a*Math.cos(k);
    const y=.482+.092*Math.cos(t*4+2*k);
    m.group(x,y,z,k,()=>{
      m.rod(-.37,.098,0,0,.252,.062,.027,0xc7ffff,5);
      m.rod(.37,.098,0,0,.252,.062,.027,0x6bcaff,5);
      fleck(m,0,.098,.084,.086,.15,0x3fa9fc);
      fleck(m,-.021,.14,.093,.039,.085,0xd9ffff);
    });
  }
}
function pose(game,p,time,calm,busy) {
  const {classId,u,skillId,hits,walk=0}=p;
  const cls=CLASS_BY_ID[classId];
  const island=game.sharedIsland;
  const guest=p.visitor&&!p.mine&&!island?.hiddenPeers?.has(p.visitor)?island?.peers?.get(p.visitor):null;
  const kit=p.kit??(p.mine?gearFor(game,classId):guest?.cls===classId?sharedKit(guest):null);
  // Formation sizes are in screen pixels. Trim distant stitching,
  // preserving the full face, gloves and weapon sockets through a hit.
  const lightCloth=!game.photoMode&&!p.mine&&(busy||game.lowFx||game.fxTrim||p.size<76);
  return {classId,skillId,walk,strike:p.attack,tool:cls?.weapon,kit,lightCloth,
    x:0,z:0,time,hurt:p.hurt||0,travel:time*2.63,...contactPose(calm||p.down?0:u||0,hits,skillId)};
}
function effects(m,p,rig,x,z,yaw,h) {
  const {u,volley,skillId,classId}=p;
  if(!u||u>=1||p.down)return;
  const source={x:0,z:0,yaw,skillId,classId,element:volley?.magic?.el};
  if(skillId)skillEffect(m,{...source,t:u,phase:'cast'},rig);
  if(!p.attack)return;
  const hits=p.hits?.length?p.hits:[.53];
  for (let i=0;i<hits.length;i++){
    const beat=hits[i],span=volley?Math.min(.289,(1-beat)*.663):0;
    const age=u-beat;
    if(volley&&age>=0&&age<span){
      const n=classId==='archer'?SHORTBOW_ARROWS:1;
      for(let j=0;j<n;j++){
        projectile(m,{from:source,to:{x,y:h+.171*(j-(n-1)/2),z},classId,skillId,t:age/span,
          hitIndex:i,kind:volley.kind,roundId:p.roundId,ammo:p.ammo,element:volley.magic?.el,form:volley.magic?.form,color:volley.magic?.color},rig);
      }
    }
    const hit=(age-span)/Math.max(.001,Math.min(.246,1-beat-span));
    if(skillId&&hit>0&&hit<1)skillEffect(m,{...source,x,z,t:hit,phase:'hit',hitIndex:i,hitCount:hits.length},rig);
  }
}

export function squad(game,m,s,time,width,height) {
  const {foe:f,team,calm}=s;
  const def=NPCS[f.id]||f.def||{};
  const n={def,npcId:f.id,hp:f.hp,maxHp:f.maxHp,windup:f.windup,enraged:f.phase>=2};
  const model=bossModel(f.id)||speciesFor(n);
  if(!model)return null;
  const unit=Math.max(13,s.height/9,s.width/31);
  const point=(x,y)=>[(x-s.width*.5)/unit,(y-s.height*.5)/(unit*sn)];
  let [bx,bz]=point(f.x,f.y);
  const scale=f.size/unit/Math.max(model.h,model.w*.782);
  const sway=calm?0:Math.sin(pi*f.attack)*.143;
  const facesLeft=f.x>s.width*.627;
  let yaw=facesLeft?(f.id==='merlion'?-.797:f.id==='mangrove_hydra'?-.513:
    f.id==='night_safari_tiger'?-.669:-1.086):-.135;
  let leap=0;
  if(!calm){
    const victim=team.find(p=>p.threat&&['pounce','leap'].includes(p.threat.key));
    if(victim){
      const {dt,key}=victim.threat;
      const [x,z]=point(victim.x,victim.y),distance=Math.hypot(x-bx,z-bz);
      const start=key==='leap'?254:354;
      const rise=Math.max(0,Math.min(1,(start+dt)/start));
      const back=Math.max(0,Math.min(1,(dt-41)/338));
      const sail=Math.sin(rise*pi*.5)**2*Math.cos(back*pi*.5)**2;
      const slide=sail*Math.max(0,1-scale*.674/(distance||1));
      const turn=Math.atan2(x-bx,z-bz)-yaw;
      yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*sail*.742;
      if(facesLeft)yaw=Math.max(-1.374,Math.min(-.147,yaw));
      leap=(Math.sin(rise*pi)+Math.sin(back*pi)*.44)*scale*.236;
      bx+=(x-bx)*slide;bz+=(z-bz)*slide;
      if(sail>0)m.ellipsoid(bx,.041,bz,.369*scale,.026,scale*.319,0x584b6c,12,4);
    }
  }
  lanes(m,s,point,unit);
  s.floor=m.count;
  const quality=m.coarse;
  if(s.mobileLevel>=2)m.coarse=1;
  m.group(bx+Math.sin(yaw)*sway,leap,bz+Math.cos(yaw)*sway,yaw,()=>{
    creature(m,model,n,time,0,calm?0:f.attack,f.hurt||0);
  },scale);
  m.coarse=quality;
  const busy=s.raidLayer&&(game.fxTrim||game.lowFx||game.deviceProfile?.detected==='phone'||
    team.length>=4&&game.graphicsProfile!=='ultra');
  for(const p of team) {
    const [x,z]=point(p.x,p.y);
    const cab=p.classId==='bus_captain'||p.classId==='grab_driver';
    const size=p.size/(unit*(cab?2.424:1.795));
    const rig=pose(game,p,time,calm,busy);
    const dir=Math.atan2(bx-x,bz-z);
    rig.reach=Math.max(.1,Math.hypot(bx-x,bz-z)/size);
    rig.trails=!calm;
    const fallen=p.down?1:0;
    // The vehicle's front and its swing follow the actual target, even
    // when players switch between a wide and vertical phone formation.
    // Change only the number of triangles. The hand sockets and every
    // wind-up stay on the same clock as the local player's attack.
    if(s.mobileLevel&&!p.mine)m.coarse=1;
    m.group(x,fallen*.296*size,z,p.facing??dir,()=>hero(m,rig),size,0,fallen*1.474);
    m.coarse=quality;
    p.rig=rig;
    p.dir=dir;
    p.xyz=[x,z,size];
  }
  s.actorsEnd=m.count;
  for(const p of team) {
    const [x,z,size]=p.xyz;
    const length=Math.hypot(bx-x,bz-z)/size;
    m.group(x,0,z,0,()=>{
      if(p.guard&&!p.down)m.group(0,0,0,p.dir,()=>ward(m,time));
      if(!calm) {
        effects(m,p,p.rig,(bx-x)/size,(bz-z)/size,p.dir,scale*model.h*.511/size);
        const danger=p.threat&&threat(p.threat.key,p.threat.dt,p.threat.blocked);
        if(danger)m.group(0,0,0,p.dir,()=>retaliation(m,danger,length,scale*model.h/size));
      }
    },size);
  }
  if(!calm&&s.combo){
    const {from,to,elapsed}=s.combo;
    const pair=[from,to].map(key=>team.find(p=>p.visitor===key));
    if(pair.every(Boolean)){
      const effect=raidPair(pair[0].classId,pair[1].classId);
      const point=p=>({x:p.xyz[0],z:p.xyz[1],h:p.xyz[2]*.773});
      const size=(pair[0].xyz[2]+pair[1].xyz[2])*.5;
      teamLink(m,effect,pair.map(point),{x:bx,z:bz,h:scale*model.h*.535},
        elapsed,size,team.filter(p=>!p.down).map(point));
    }
  }
  return {width,height,parallelView:true,focal:height*unit/s.height,
    right:[1,0,0],up:[0,cs,-sn],forward:[0,-sn,-cs],eye:[0,sn*10,cs*10]};
}
