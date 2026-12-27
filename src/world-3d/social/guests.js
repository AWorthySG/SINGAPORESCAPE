import { cueOf, readOutfit } from '../../game/islandOutfit.js';
import { equippedWeaponAppearance } from '../../game/appearance.js';
import { canDualPair, offhandBlocked } from '../../game/equipment.js';
import { ITEMS } from '../../data/items.js';
import { jobById } from '../../preview-3d/classes.js';
import { HERO_CLIPS, weaponClipId, sampleActiveSkill } from '../../render/heroanim.js';
import { EMOTE_MS } from '../../arena/islandProtocol.js';
import { materialKit, finishKit } from '../kit.js';
import { contactPose } from '../beats.js';

export function sharedKit(peer){
  if(!peer?.wear)return;
  if(peer.outfit3d)return peer.outfit3d;
  const look=readOutfit(peer.wear);
  if(!look)return;
  const cls=peer.cls,eq=look.equipment;
  const a=eq.get('weapon'),b=eq.get('shield');
  if(b&&(ITEMS[b]?.equip?.weaponType?!canDualPair(a,b,cls):offhandBlocked(a,b,cls)))eq.delete('shield');
  const gear=equippedWeaponAppearance(eq,cls);
  gear.dualWield=!!gear.offhandWeaponId;
  peer.outfit3d=finishKit(gear,materialKit(gear,cls,eq),look.outfit,look.finish,look.scarf);
  return peer.outfit3d;
}
export function myReaction(island,calm){
  if(!island||island.state!=='online'||!island.myEmote)return;
  return {emote:island.reaction,reaction:calm?.41:Math.max(0,1-(island.emoteUntil-Date.now())/EMOTE_MS)};
}
const workByAction={mine:'mine',chop:'woodcut',fish:'fish_rod',gather:'forage'};
const riders=new Set(['bus_captain','grab_driver','delivery_rider']);
const hands=new Set(['pistoler','rogue','monk','corsair','ninja']);
export function currentMove(p){
  if(!p.cue||p.cueAge>.55)return;
  const cue=cueOf(p.cue),job=jobById(p.cls);
  const skill=job?.skills.find(x=>x.code===cue.key&&x.kind!=='passive');
  if(!skill)return;
  return {skill,u:Math.min(.999,cue.progress+Math.min(.124,p.cueAge*1.12))};
}

function fight(p,kit,pose){
  const job=jobById(p.cls);
  if(!job)return;
  const weapon=kit?.weaponType||job.weapon,dual=kit?.dual??hands.has(p.cls);
  const move=currentMove(p);
  if(move){
    const {skill,u}=move;
    const f=sampleActiveSkill(skill.id,u,{jobClass:p.cls,weapon,dual,variant:0});
    pose.skillId=skill.id;
    pose.moveName=skill.name;
    Object.assign(pose,f.kind==='combat'?contactPose(u,f.hits,skill.id):{swing:u});
  }else if(p.activity==='fight'){
    // Older senders and people who prefer a private wardrobe still have
    // class-appropriate timing. Don't infer any attack target or damage.
    const cycle=p.age/Math.max(.48,job.seconds);
    const clip=weaponClipId(weapon,dual,Math.floor(cycle)%2);
    Object.assign(pose,contactPose(cycle%1,HERO_CLIPS[clip]?.hits));
  }
}
const motions=new WeakMap();
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));

export function visitorPose(p,t,dt,calm){
  const last=motions.get(p);
  const dx=last?p.x-last.x:0,dz=last?p.y-last.z:0;
  const length=Math.hypot(dx,dz);
  const snap=!last||length>2.95||t-last.time>.42;
  const step=snap?0:length;
  const activity=p.activity;
  const intended=p.dx||p.dy?Math.atan2(p.dx,p.dy):step>.001?Math.atan2(dx,dz):last?.yaw||0;
  const weight=snap||calm?1:1-Math.exp(-dt/74);
  const change=snap?0:wrap(intended-last.yaw)*weight;
  const yaw=snap?intended:last.yaw+change;
  const walkGoal=step>.003||activity==='walk'&&p.age<.26?1:0;
  const walk=snap?walkGoal:last.walk+(walkGoal-last.walk)*weight;
  const travel=(last?.travel||0)+step;
  const work=workByAction[activity];
  const vehicle=riders.has(p.cls)&&!work;
  const pose={time:calm&&!walk?0:t,classId:p.cls,kit:sharedKit(p),
    yaw,travel,pace:travel*4.38,walk,vehicle,gather:work,emote:p.emote,reaction:calm?.41:p.reaction};
  if(vehicle){
    const turn=walk*Math.max(-.56,Math.min(.56,change*88/Math.max(dt,1)));
    pose.steer=turn+((last?.steer||0)-turn)*(1-weight);
    pose.braking=!snap&&last.walk-walk>.059;
  }
  if(work){
    pose.phase=(p.age/(work==='fish_rod'?2.8:1.13))%1;
    pose.swing=contactPose(pose.phase,[HERO_CLIPS[work]?.beat??.63]).swing;
  }else if(p.activity==='fight'||p.cue)fight(p,pose.kit,pose);
  motions.set(p,{time:t,x:p.x,z:p.y,yaw,steer:pose.steer,walk,travel});
  return pose;
}
