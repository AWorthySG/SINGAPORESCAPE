// Rehearsals read the same roles, techniques, contacts and team effects as
// the raid. A synthetic clock drives just the figures. No game input or
// party command is sent when someone changes partners or scrubs the replay.
import { CLASS_TECHNIQUES } from '../../data/abilities.js';
import { CLASS_BY_ID, CLASSES } from '../../data/classRoster.js';
import { NPCS } from '../../data/npcs.js';
import { burstSize } from '../../data/rangedShots.js';
import { hero } from '../../preview-3d/actors.js';
import { effects } from '../../preview-3d/awakening/studio.js';
import { ease } from '../../preview-3d/models/joints.js';
import { rigid } from '../../preview-3d/models/figure.js';
import { arenaVolley } from '../../render/skills/arenaFx.js';
import { sampleActiveSkill } from '../../render/heroanim.js';
import { raidKit, raidPair, RAID_BOSSES } from '../../arena/islandRaid.js';
import { gearFor } from '../kit.js';
import { contactPose } from '../beats.js';
import { bossModel } from '../bosses/index.js';
import { creature } from '../wildlife.js';
import { gold, shade, pearl, glass, tau, hoop } from '../items/materials.js';
import { teamLink } from './bonds.js';
import { sharedKit } from './guests.js';

export const duoDuration=4.75;
export const duoSteps=[.482,1.753,2.596];
const regular=new Set(['Second wind','Hold the line','Quick change','Open flank','Guard crusher','Double strike']);
const duos=new Map();
export function partners(cls){
  if(!duos.has(cls)){
    const choices=[];
    for(const {id,name} of CLASSES){
      const skill=raidPair(cls,id);
      if(skill)choices.push({id,name,skill,special:!regular.has(skill.name)});
    }
    choices.sort((a,b)=>Number(b.special)-Number(a.special)||a.name.localeCompare(b.name));
    duos.set(cls,choices);
  }
  return duos.get(cls);
}
export function linked(a,b,bossId='merlion'){
  const pair=raidPair(a?.cls,b?.cls);
  if(!pair)return null;
  const members=[a,b];
  const boss=Object.hasOwn(RAID_BOSSES,bossId)?RAID_BOSSES[bossId]:RAID_BOSSES.merlion;
  return {type:'duet',pair,boss,members,period:duoDuration,
    steps:[raidKit(a.cls),raidKit(b.cls),pair],name:pair.name};
}
export function duoLabel(s,t){
  const v=t%duoDuration;
  if(v<duoSteps[0])return s.boss.name;
  if(v<duoSteps[1])return s.steps[0].name;
  if(v<duoSteps[2])return s.steps[1].name;
  return s.pair.name;
}

const colors={
  merlion:[0x24536a,0x4099a8,0xf4d396,0xb88f60],
  night_safari_tiger:[0x262443,0x515785,0x849774,0x556352],
  mangrove_hydra:[0x0f4a4b,0x419876,0x9dc299,0x568366],
};

function board(m,id){
  const [deep,enamel,floor,shadow]=colors[id];
  m.group(0,0,0,0,()=>{
    m.frustum(0,-.208,0,2.63,2.838,.14,deep,44);
    m.frustum(0,-.141,0,2.855,2.872,.075,gold,44);
    m.frustum(0,-.073,0,2.904,2.876,.103,enamel,44);
    m.frustum(0,-.028,0,2.812,2.783,.025,deep,44);
    m.frustum(0,-.012,0,2.612,2.618,.018,floor,44);
    for(let i=0;i<44;i++){
      const a=i*tau/44;
      m.group(Math.sin(a)*2.702,0,Math.cos(a)*2.702,a,()=>{
        m.box(0,-.005,0,.227,.014,.061,i%2?enamel:gold);
        if(i%2===0)m.frustum(0,.012,0,.041,.029,.035,pearl,6);
      });
      if(i%2===0){
        const q=i*.95,r=.32+(i*.123)%1.93;
        m.ellipsoid(Math.sin(q)*r,.002,Math.cos(q)*r,.104,.004,.035,i%4?shadow:shade(floor,1.157),7,3);
      }
    }
    hoop(m,0,.008,0,2.59,.018,pearl,42);
  });
}
function pose(game,member,index,t,aim){
  const id=member.cls,{style,weapon}=CLASS_BY_ID[id],skill=CLASS_TECHNIQUES[id];
  const visitor=member.id&&!game?.sharedIsland?.hiddenPeers?.has(member.id)?game?.sharedIsland?.peers?.get(member.id):null;
  const kit=member.kit||(member.self&&id===game?.jobClass?gearFor(game,id):visitor?.cls===id?sharedKit(visitor):null);
  const ride=['bus_captain','delivery_rider','grab_driver'].includes(id);
  const close=style==='melee'||style==='dance';
  const u=Math.max(0,Math.min(1,(t-duoSteps[index])/1.206));
  const dual=kit?.dual??['rogue','corsair','pistoler','monk','ninja'].includes(id);
  const variant=0,info={jobClass:id,weapon,dual,variant,strike:true};
  const frame=sampleActiveSkill(skill.id,u,info);
  const volley=close?null:arenaVolley(id,weapon,skill.id);
  const shot=volley?.kind?{kind:volley.kind,color:volley.magic?.color,form:volley.magic?.form,element:volley.magic?.el,
    ammo:member.ammo,roundId:member.roundId,burst:burstSize(weapon,skill,dual,false)}:null;
  const size=ride?.734:.899;
  // Stagger the rows diagonally. The back actor clears the roof of the
  // front bus even during a ram, and both melee actors keep their own lane.
  const startX=index?-1.72:-.456,startZ=index?1.139:-1.419;
  const dx=aim.x-startX,dz=aim.z-startZ,d=Math.hypot(dx,dz);
  const move=ease(u,.016,.387)-ease(u,.684,.997);
  const reach=ride?1.97:1.494;
  const rush=close?move*Math.max(.03,d-reach):0;
  const x=startX+dx*rush/d,z=startZ+dz*rush/d+(index?1:-1)*move*(ride?.474:.261);
  const angle=Math.atan2(aim.x-x,aim.z-z);
  const yaw=angle*(.56+.44*(ease(u,0,.226)-ease(u,.866,1)));
  const stride=close?Math.sin(Math.PI*move):0;
  const active=u>0&&u<1;
  const p={time:t,x:0,z:0,yaw,kit,classId:id,skillId:active?skill.id:null,vehicle:ride,
    walk:stride,pace:rush*6,travel:rush,tool:weapon,...contactPose(u,frame.hits)};
  let hurt=0;
  if(active)for(const at of frame.hits?.length?frame.hits:[.53]){
    const f=u-at-(shot?Math.min(.263,(1-at)*.674):0);
    if(f>=0)hurt=Math.max(hurt,1-f*7);
  }
  return {x,z,h:.81*size,size,p,active,frame,shot,hurt,range:Math.hypot(aim.x-x,aim.z-z)/size};
}

export function duet(game,m,s,clock,yaw,tilt,width,height){
  const t=clock%duoDuration,id=s.boss.id;
  const model=bossModel(id);
  if(!model)return null;
  const size=2.093/Math.max(model.h,model.w*.763);
  const aim={x:1.298,z:.162,h:size*model.h*.518};
  const pair=s.members.map((member,i)=>pose(game,member,i,t,aim));
  const ground=colors[id][3];
  const hit=(t-duoSteps[2])/1.42;
  const accent=hit>0&&hit<1?Math.sin(hit*Math.PI):0;
  const motion=Math.max(...pair.map(a=>a.hurt),.33*accent);
  rigid(m,'duet/floor/'+id,r=>board(r,id));
  m.ellipsoid(aim.x,.013,aim.z,.936,.011,.656,ground,19,3);
  for(const {x,z,size,p} of pair){
    m.ellipsoid(x,.019,z,p.vehicle?.656:.416,.014,p.vehicle?.517:.326,ground,16,4);
    if(p.skillId)hoop(m,x,.041,z,.672*size,.032,glass,22);
  }
  s.floor=m.count;
  const n={npcId:id,def:NPCS[id],hp:100,maxHp:100,windup:false};
  m.group(aim.x,.024,aim.z,-1.068,()=>creature(m,model,n,t,0,0,motion),size);
  for(const a of pair)m.group(a.x,.024,a.z,a.p.yaw,()=>hero(m,a.p),a.size);
  s.actorsEnd=m.count;
  if(s.effects!==false){
    for(const a of pair)if(a.active)m.group(a.x,.024,a.z,0,()=>effects(m,a.p,a.frame,a.range,a.shot),a.size);
    teamLink(m,s.pair,pair,aim,hit,.964);
  }
  const x=Math.cos(yaw),z=Math.sin(yaw),sn=Math.sin(tilt),cs=Math.cos(tilt);
  const right=[x,0,z],up=[sn*z,cs,-sn*x],forward=[cs*z,-sn,-cs*x];
  const mid=.806*cs,eye=up.map((v,i)=>v*mid-forward[i]*11);
  const focal=Math.min(width/6.36,height/Math.max(3.97,2.35+5.1*Math.abs(sn)));
  return {parallelView:true,width,height,right,up,forward,eye,focal};
}
