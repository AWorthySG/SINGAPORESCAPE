import {isArrow,loadedRound} from '../game/rounds.js';
import {contactPose} from './beats.js';
import {animation} from './moveStage.js';
import {effects} from '../preview-3d/awakening/studio.js';

// Only replace the figure in the picture. Never drive the actor, network
// state, supplies, skill timers, photo walk or the world's combat clock.
export function posedHero(scene,p){
  const {view,game}=scene;
  const set=view.still;
  if(!game.photoMode||!set?.pose||game.photoCamera?.capture)return p;
  if(game.player.isMoving||game.player.target?.alive||game.casting||game.playerStun||
     p.gather||p.skillId||p.obstacle||p.diving||p.hurt||p.swing||p.dodge)return p;
  const {pose,phase,angle}=set;
  const model={...p,yaw:angle,time:phase*1.55,walk:0,travel:0,emote:null,busy:false,steer:0,braking:false};
  if(pose==='ready')return model;
  if(pose==='gesture'){
    model.emote=set.gesture;
    model.reaction=phase;
    model.vehicle=false;
    model.onFoot=true;
    return model;
  }
  const skill=set.skill;
  if(skill&&set.cls!==p.classId)return p;
  const quiver=game.equipment.ammo;
  const ammo=quiver?.qty>0&&isArrow(quiver.id)?quiver.id:null;
  const roundId=loadedRound(game.equipment,p.kit.weaponType);
  const {frame,contacts,projectile}=animation({classId:p.classId,kit:p.kit,
    action:skill?.id||'attack',move:skill,variant:0,phase,spell:game.player.spell,roundId,ammo},phase);
  model.reach=projectile?2.87:p.vehicle?2.15:skill?.id==='never_skip_leg_day'?.998:1.617;
  Object.assign(model,contactPose(phase,contacts));
  model.skillId=skill?.id;
  model.trails=set.trails;
  if(set.trails&&phase<1)model.photoFx={frame,projectile};
  return model;
}
export function poseDetails(scene,p){
  const {mesh}=scene;
  if(!p.photoFx)return;
  const {frame,projectile}=p.photoFx;
  mesh.group(p.x,p.y,p.z,0,()=>effects(mesh,{...p,x:0,y:0,z:0,scale:1},frame,p.reach,projectile),p.scale);
}
