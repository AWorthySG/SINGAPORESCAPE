import { linked, partners } from '../arena/teamViews.js';
import { hero } from '../preview-3d/actors.js';
import { dummy } from '../preview-3d/dummy.js';
import { effects } from '../preview-3d/awakening/studio.js';
import { duration } from '../preview-3d/awakening/timeline.js';
import { wardrobes } from '../preview-3d/models/wardrobe.js';
import { rigid } from '../preview-3d/models/figure.js';
import { actionBeats,contactPose } from '../world-3d/beats.js';
import { displayModel } from '../world-3d/display.js';
import { HERO_CLIPS, weaponClipId, sampleActiveSkill } from '../render/heroanim.js';
import { arenaVolley } from '../render/skills/arenaFx.js';
import { burstSize } from '../data/rangedShots.js';
import { training, subjectOf } from './catalogue.js';
import { dress } from './outfits.js';

// A porcelain pedestal with an eight-point enamel border and a brass
// rolling edge. Its shadow stays underneath the figurine at every angle.
function displayBase(m,id,r){
  const [edge,primary,trim]=wardrobes[id];
  m.frustum(0,-.194,0,r*.849,r*.907,.058,edge,56);
  m.frustum(0,-.123,0,r*.92,r*.979,.089,primary,56);
  m.frustum(0,-.102,0,r*.98,r*.986,.025,0xffc454,56);
  m.frustum(0,-.059,0,r*.987,r,.056,edge,56);
  m.frustum(0,-.028,0,r,r*.975,.035,trim,56);
  m.frustum(0,-.011,0,r*.954,r*.95,.019,0xf9dfb0,56);
  m.frustum(0,.001,0,r*.815,r*.815,.005,primary,56);
  m.frustum(0,.006,0,r*.797,r*.793,.006,0xfff4da,56);
  const point=(a,r)=>[Math.sin(a)*r,.003,Math.cos(a)*r];
  const count=r>1.6?48:32;
  for(let i=0;i<count;i++) {
    const a=2*Math.PI*i/count,step=Math.PI/count;
    m.quad(point(a,r*.947),point(a+step*.85,r*.884),point(a,r*.822),point(a-step*.85,r*.884),i%2?primary:edge);
    m.quad(point(a,r*.922),point(a+step*.44,r*.884),point(a,r*.844),point(a-step*.44,r*.884),i%4?0xffe69f:trim);
  }
}
function pedestal(m,id,r){
  rigid(m,'gallery/base/'+id+'/'+r,b=>displayBase(b,id,r));
}
function space(width,height,yaw,tilt,focal,y,x,z){
  const a=Math.cos(yaw),b=Math.sin(yaw),s=Math.sin(tilt),c=Math.cos(tilt);
  const right=[a,0,b],up=[s*b,c,-s*a],forward=[b*c,-s,-a*c];
  const eye=[x-forward[0]*8,y-forward[1]*8,z-forward[2]*8];
  return {parallelView:true,width,height,focal,right,up,forward,eye};
}
function animation(row,s,elapsed){
  const id=row.id;
  const {kit}=s,weapon=kit.weaponType,dual=kit.dual;
  const move=row.job.skills.find(a=>a.id===s.action);
  const cast=move?.kind==='passive'?null:move;
  const attack=!!cast||s.action==='attack';
  const beat=attack?Math.min(1,elapsed*1.38):0;
  const plan=cast?sampleActiveSkill(cast.id,beat,{jobClass:id,weapon,dual,variant:s.variant}):null;
  const contacts=actionBeats(cast?.id,plan?.hits||HERO_CLIPS[weaponClipId(weapon,dual,s.variant)]?.hits,s.variant?({never_skip_leg_day:2,queue_marshal_b:3,karung_guni_b:5})[cast?.id]:undefined);
  if(plan?.kind==='combat'&&contacts!==plan.hits)plan.hits=contacts;
  const frame=plan||{kind:'combat',u:beat,hits:contacts};
  const shot=attack&&frame.kind==='combat'?arenaVolley(id,weapon,cast?.id,s.spell||null):null;
  const {kind,magic}=shot||{};
  const projectile=kind?{kind,color:magic?.color,form:magic?.form,element:magic?.el,roundId:s.roundId,ammo:s.ammo,
    burst:cast?burstSize(weapon,cast,dual,false):1}:null;
  return {beat,frame,contacts,projectile,attack,move,cast};
}
function stageHero(row,s,m,time,yaw,tilt,width,height){
  const id=row.id;
  const elapsed=(time%s.period)/s.period;
  const vehicle=['grab_driver','bus_captain','delivery_rider'].includes(id);
  const onFoot=s.action==='foot'||!!s.emote;
  const riding=vehicle&&!onFoot;
  const cab=riding&&id!=='delivery_rider';
  const walk=s.action==='walk'||s.action==='ride'||s.action==='foot'||s.move?.kind==='passive'?1:0;
  const dodge=s.action==='dodge'?Math.min(1,elapsed*1.454):0;
  const {beat,frame,contacts,projectile,attack,cast}=animation(row,s,elapsed);
  const angle=attack?1.056:0;
  const range=projectile?2.866:riding?2.15:cast?.id==='never_skip_leg_day'?.998:1.617;
  const target=s.target&&attack&&frame.kind==='combat';
  const pole=attack&&(id==='lancer'||id==='halberdier');
  const long=attack&&(pole||id==='gladiator'||id==='samurai'||id==='juggernaut');
  const split=target?.5:attack&&projectile?.239:pole?.451:long?.298:attack?.126:0;
  const dx=range*Math.sin(angle),dz=range*Math.cos(angle);
  const r=target?2.51:cab?1.754:riding?1.362:cast?.id==='shadow_clone'?1.468:pole?1.581:long?1.326:1.036;
  const pose={time,trails:s.effects,emote:s.emote,reaction:elapsed,classId:id,skillId:cast&&beat<1?cast.id:null,walk,dodge,
    yaw:angle,x:0,z:0,reach:range,travel:walk*time,steer:riding&&walk?.176*Math.sin(time*3):0,
    kit:onFoot?{...s.kit,armed:false}:s.kit,onFoot,vehicle:riding,
    ...(attack?contactPose(beat,contacts):{swing:0})};
  // The attack, impact and reaction use one timeline, including multi-hit
  // dual wielding. Rewinding the scrubber never advances a game clock.
  let reaction=0;
  if(target)for(const hit of contacts?.length?contacts:[.53]){
    const impact=hit+(projectile?Math.min(.263,(1-hit)*.674):0);
    if(beat>=impact)reaction=Math.max(reaction,1-(beat-impact)*6);
  }
  m.reset();
  m.group(target?dx*.5:0,0,target?dz*.5:0,0,()=>pedestal(m,id,r));
  m.ellipsoid(0,.015,0,cab?.756:riding?.551:.463,.008,cab?1.096:.379,0xccb795,20,4);
  if(target)m.ellipsoid(dx,.014,dz,.479,.01,.37,0xccb795,19,4);
  s.floor=m.count;
  // Cant the disc towards the viewer as well as the attack. Keep the painted
  // bullseye visible in the opening view of a skill.
  if(target)m.group(dx,.018,dz,-1.113,()=>dummy(m,{hurt:reaction}),.956);
  m.group(0,.02,0,angle,()=>hero(m,pose));
  s.actorsEnd=m.count;
  if(attack&&beat<1&&s.effects)effects(m,pose,frame,range,projectile);
  const w=target?5.682:cab?4.19:riding?3.554:attack&&projectile?4.733:pole?5.751:long?4.739:attack?3.911:2.984;
  const h=target?3.671:cab?3.267:pole?4.013:long?3.571:attack?3.151:2.641;
  // Leave headroom for falling stones, arrows, judgement and lightning.
  // Keep a fixed composition for the entire move, even when scrubbing.
  const overhead=attack&&s.effects&&['wizard_meteor','chaos_storm','judgement','arrow_rain'].includes(cast?.id);
  const lift=overhead?(cast.id==='arrow_rain'?.664:1.029):0;
  return space(width,height,yaw,tilt,Math.min(width/w,height/(h+2*lift)),.907+lift,dx*split,dz*split);
}
export function select(row,look) {
  if(row.job)return dress({classId:row.id,action:'idle',variant:0,effects:true,target:true,period:3.2},look);
  return {...subjectOf(row),period:row.section==='animal'||row.section==='boss'?2.4:5.5};
}
export function action(row,s,key,lookFor){
  s.duet=null;
  if(key.startsWith('team/')){
    const [,guest,map]=key.split('/');
    const options=partners(row.id);
    const other=options.find(o=>o.id===guest)||options[0];
    if(other){
      const b=dress({classId:other.id},lookFor?.(other.id));
      const figure=state=>({cls:state.classId,kit:state.kit,roundId:state.roundId,ammo:state.ammo});
      s.duet=linked(figure(s),figure(b),map);
      key='team/'+other.id+'/'+s.duet.boss.id;
    }else key='idle';
  }
  s.action=key;
  s.emote=key.startsWith('greet/')?key.slice(6):null;
  s.path=key.startsWith('path/')?row.paths[Number(key.slice(5))]:null;
  s.move=row.job.skills.find(a=>a.id===key);
  s.period=s.duet?s.duet.period:s.emote?2:s.path?duration:s.move&&s.move.kind!=='passive'?2.1:key==='attack'?1.55:key==='dodge'?1.3:Math.PI*18/13;
}
export function stage(m,row,s,time,yaw,tilt,width,height) {
  if(s.duet){
    s.duet.effects=s.effects;
    const cam=displayModel(training,m,s.duet,time,yaw,tilt,width,height);
    s.floor=s.duet.floor;s.actorsEnd=s.duet.actorsEnd;
    return cam;
  }
  if(row.job&&!s.path)return stageHero(row,s,m,time,yaw,tilt,width,height);
  if(s.path)s.type='awakening';
  if(row.def?.type==='fishing'&&s.mode!=='cast'){s.floor=0;s.actorsEnd=undefined;}
  const cam=displayModel(training,m,s,time%s.period,yaw,tilt,width,height);
  if(!cam||!m.count)return null;
  return cam;
}
