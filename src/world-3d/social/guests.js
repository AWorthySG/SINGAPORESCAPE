import { sharedAppearance, sharedMove as currentMove } from '../../game/islandOutfit.js';
import { jobById } from '../../preview-3d/classes.js';
import { HERO_CLIPS, weaponClipId, sampleActiveSkill } from '../../render/heroanim.js';
import { EMOTE_MS } from '../../arena/islandProtocol.js';
import { materialKit, finishKit } from '../kit.js';
import { contactPose } from '../beats.js';

export function sharedKit(peer){
  if(!peer?.wear)return;
  if(peer.outfit3d)return peer.outfit3d;
  const look=sharedAppearance(peer);
  if(!look)return;
  peer.outfit3d=finishKit(look.gear,materialKit(look.gear,peer.cls,look.equipment),look.outfit,look.finish,look.scarf);
  return peer.outfit3d;
}
export function myReaction(island,calm){
  if(!island||island.state!=='online'||!island.myEmote)return;
  return {emote:island.reaction,reaction:calm?.41:Math.max(0,1-(island.emoteUntil-Date.now())/EMOTE_MS)};
}
const workByAction={mine:'mine',chop:'woodcut',fish:'fish_rod',gather:'forage'};
const riders=new Set(['bus_captain','grab_driver','delivery_rider']);
const hands=new Set(['pistoler','rogue','monk','corsair','ninja']);
export { currentMove };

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
  const intended=activity==='walk'&&step>.001&&!p.cue?Math.atan2(dx,dz):
    p.dx||p.dy?Math.atan2(p.dx,p.dy):last?.yaw||0;
  const weight=snap||calm?1:1-Math.exp(-dt/74);
  const change=snap?0:wrap(intended-last.yaw)*weight;
  const yaw=snap?intended:last.yaw+change;
  const walkGoal=step>.003||activity==='walk'&&p.age<.26?1:0;
  const walk=snap?walkGoal:last.walk+(walkGoal-last.walk)*weight;
  const travel=(last?.travel||0)+step;
  const work=workByAction[activity];
  const vehicle=riders.has(p.cls)&&!work;
  const pace=(last?.pace||0)+Math.min(step*3.35,Math.max(dt,0)*.025);
  const corner=calm||snap||vehicle||p.cue||activity!=='walk'?0:
    Math.max(-.132,Math.min(.132,change*15/Math.max(dt,1)))*walk;
  const pose={time:calm&&!walk?0:t,classId:p.cls,kit:sharedKit(p),
    yaw,travel,pace,walk,corner,vehicle,gather:work,emote:p.emote,reaction:calm?.41:p.reaction};
  if(vehicle){
    const turn=walk*Math.max(-.56,Math.min(.56,change*88/Math.max(dt,1)));
    pose.steer=turn+((last?.steer||0)-turn)*(1-weight);
    pose.braking=!snap&&last.walk-walk>.059;
  }
  if(work){
    pose.phase=(p.age/(work==='fish_rod'?2.8:1.13))%1;
    pose.swing=contactPose(pose.phase,[HERO_CLIPS[work]?.beat??.63]).swing;
  }else if(p.activity==='fight'||p.cue)fight(p,pose.kit,pose);
  motions.set(p,{time:t,x:p.x,z:p.y,yaw,steer:pose.steer,walk,travel,pace});
  return pose;
}
