// Local ghost duels play back the opponent's saved class. The ghost's
// existing cue owns the wind-up, interrupts, release and recovery.
import { TILE } from '../config.js';
import { CLASS_BY_ID } from '../data/classRoster.js';
import { canDualPair } from '../game/equipment.js';
import { ghostSkillFrame } from '../render/skills/ghost.js';
import { arenaShot, arenaVolley } from '../render/skills/arenaFx.js';
import { strikeLead } from '../render/motionkit.js';
import { hero } from '../preview-3d/actors.js';
import { projectile, skillEffect } from '../preview-3d/combat-effects.js';
import { contactPose } from './beats.js';
import { materialKit } from './kit.js';

const exchanges=new WeakMap();
const costumes=new WeakMap();

function outfit(n) {
  const look=n.heroLook;
  if(!costumes.has(look)){
    const {weaponId,offhandWeaponId}=look.weapon||{};
    const dualWield=canDualPair(weaponId,offhandWeaponId,look.jobClass);
    costumes.set(look,materialKit({...look.weapon,dualWield},look.jobClass));
  }
  return costumes.get(look);
}

function release(scene,n,state,frame,src) {
  const {mesh,heroPos:v,game}=scene;
  const cue=n.arenaGhost?.motion;
  if(!cue||!n.alive||n.stunTicks)return;
  const cls=src.classId,skillId=cue.id;
  if(cue.release==null)return;
  const age=game.playMs-cue.release-strikeLead(n.swingDur);
  if(age<0||age>914)return;
  const caster={x:src.x,z:src.z,y:src.y,yaw:src.yaw,scale:src.scale};
  const weapon=frame?.weapon||CLASS_BY_ID[cls]?.weapon;
  const volley=cue.strike&&arenaVolley(cls,weapon,skillId);
  if(volley?.kind) {
    const times=frame?.hits?.length?frame.hits:[.5];
    const earliest=Math.min(...times);
    for(let i=0;i<times.length;i++){
      const elapsed=age-(times[i]-earliest)*320/Math.max(.06,1-earliest);
      if(elapsed<0)continue;
      if(!state[i]) {
        const dx=(v.x-src.x)*TILE,dz=(v.z-src.z)*TILE;
        const flight=arenaShot(weapon,volley.kind,0,0,dx,dz,dx,dz,skillId,null,
          {dual:times.length>1,off:i>0,magic:volley.magic});
        const to={x:src.x+flight.ex/TILE,z:src.z+flight.ey/TILE,y:v.y+.746+v.life};
        state[i]={caster,to,flight};
      }
      const {caster:from,to,flight}=state[i];
      const count=flight.burst||1,ms=flight.maxLife-(flight.contact||0);
      for(let j=0;j<count;j++){
        const u=(elapsed-32*j)/Math.max(1,ms-32*(count-1));
        if(u<0||u>=1)continue;
        projectile(mesh,{classId:cls,skillId,from,to,t:u,hitIndex:i+2*j,
          element:flight.el,form:flight.form,kind:flight.kind,color:flight.color},src);
      }
      if(!state.mark&&elapsed>=(flight.hitAt??ms))state.mark={...to,y:v.y,start:age-(elapsed-(flight.hitAt??ms))};
    }
  } else state.mark??={...(cue.strike?v:caster),start:0};
  const mark=state.mark;
  if(!mark||scene.calm)return;
  const t=(age-mark.start)/284;
  const at=cue.strike?mark:src;
  if(t>=0&&t<=1)mesh.group(0,at.y,0,0,()=>skillEffect(mesh,{
    x:at.x,z:at.z,yaw:src.yaw,classId:cls,skillId,t,phase:cue.strike?'hit':'support'
  },src));
}

export function rival(scene,n,src) {
  const {figures,game}=scene;
  const motion=n.arenaGhost?.motion;
  const frame=ghostSkillFrame(n,game.playMs,scene.calm,game.lowFx);
  const skillId=frame?.ability||frame?.supportId||(frame?motion?.id:null);
  const pose=frame?contactPose(frame.u,frame.hits,skillId):{swing:0,hitIndex:0,hitCount:1};
  const p={...src,...pose,classId:n.heroLook.jobClass,skillId,strike:motion?.strike,kit:outfit(n),
    travel:scene.clock*src.walk*2.1};
  figures.group(p.x,p.y,p.z,p.yaw,()=>hero(figures,p),p.scale,0,p.fall*1.35);
  if(motion){
    let state=exchanges.get(motion);
    if(!state)exchanges.set(motion,state=[]);
    release(scene,n,state,frame,p);
  }
}
