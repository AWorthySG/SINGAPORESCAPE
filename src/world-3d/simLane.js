// Render a recording from attackForecast. There is no world target, buff
// tick, ammo payment or second call to simulateCombat during playback.
import { gearFor } from './kit.js';
import { hero } from '../preview-3d/actors.js';
import { dummy } from '../preview-3d/dummy.js';
import { effects } from '../preview-3d/awakening/studio.js';
import { sampleActiveSkill } from '../render/heroanim.js';
import { arenaVolley } from '../render/skills/arenaFx.js';
import { actionBeats,contactPose } from './beats.js';
import { CLASS_BY_ID } from '../data/classRoster.js';
import { ABILITY_BY_ID } from '../data/abilities.js';
import { loadedRound, isArrow } from '../game/rounds.js';
import { burstSize } from '../data/rangedShots.js';
import { badge, gold } from '../preview-3d/models/figure.js';

function prepare(s) {
  const {view,attacks}=s.trace;
  const cls=view.jobClass||'novice',kit=gearFor(view,cls);
  const weapon=kit.weaponType||view.weaponType?.()||CLASS_BY_ID[cls]?.weapon;
  const ammo=view.equipment.ammo;
  let total=0;
  const clips=new Map();
  const track=attacks.map((e,i)=>{
    const variant=i%4,key=(e.id||'basic')+'/'+variant;
    if(!clips.has(key)){
      const opts={jobClass:cls,weapon,dual:kit.dual,variant,strike:true};
      const hits=actionBeats(e.id,sampleActiveSkill(e.id,.5,opts)?.hits);
      const {kind,magic}=arenaVolley(cls,weapon,e.id,view.player.spell);
      const shot=kind&&{kind,color:magic?.color,form:magic?.form,element:magic?.el,
        ammo:kind==='arrow'&&ammo?.qty>0&&isArrow(ammo.id)?ammo.id:null,
        roundId:kind==='bullet'?loadedRound(view.equipment,weapon):null,
        burst:burstSize(weapon,ABILITY_BY_ID[e.id],kit.dual,false)};
      const contacts=(hits?.length?hits:[.53]).map(u=>u+(shot?Math.min(.263,(1-u)*.674):0)).sort((a,b)=>a-b);
      clips.set(key,{hits,contacts,shot,first:Math.min(...(hits?.length?hits:[.53]))});
    }
    const cue=clips.get(key);
    const before=total,span=Math.max(.001,e.end-e.release);
    total+=e.damage;
    const lead=e.release>e.start?cue.first*.643:0;
    const impacts=cue.contacts.map(u=>e.release+(u-lead)/(1-lead)*span);
    return {...e,before,span,...cue,lead,impacts};
  });
  s.track=track;
  s.kit=kit;
  s.cls=cls;
  s.weapon=weapon;
  s.vehicle=['grab_driver','bus_captain','delivery_rider'].includes(cls);
  s.reach=s.vehicle?2.065:track.some(e=>e.shot)?2.975:1.464;
}
function moment(s,ms) {
  let lo=0,hi=s.track.length;
  while(lo+1<hi){
    const i=(lo+hi)>>1;
    if(s.track[i].start<=ms)lo=i;
    else hi=i;
  }
  const e=s.track[lo],casting=ms<e.release,rest=ms>=e.end;
  const load=e.lead;
  const u=casting?load*(ms-e.start)/Math.max(.001,e.release-e.start):
    load+(1-load)*Math.min(1,(ms-e.release)/e.span);
  let n=0,hurt=0;
  for(const hit of e.contacts)if(u+.000001>=hit){
    n++;
    hurt=Math.max(hurt,1-5.08*(u-hit));
  }
  // Expected damage is the complete simulated strike, including fractional
  // echoes. Distribute the display total over visible contacts only.
  const sum=e.before+e.damage*(rest?1:n/e.contacts.length);
  s.frame={e,casting,rest,n,sum,number:lo};
  return {e,casting,rest,u,hurt};
}

export function simLane(m,s,t,yaw,tilt,width,height) {
  if(!s.track)prepare(s);
  if(!s.track.length)return;
  const {cls,kit,weapon,reach,vehicle}=s;
  const {e,casting,rest,u,hurt}=moment(s,t*1000);
  const boss=s.trace.target.boss;
  const a=1.247+yaw,x=reach*.5*Math.sin(a),z=reach*.5*Math.cos(a);
  const p={classId:cls,kit,strike:!rest,skillId:rest?null:e.id,tool:weapon,time:t,yaw:a,vehicle,
    ...contactPose(rest?0:u,e.hits),x:-x,z:-z,y:0};
  const r=reach*.5+(vehicle?1.708:1.323);
  m.frustum(0,-.138,0,r-.089,r,.146,0x244147,34);
  m.frustum(0,-.065,0,r,r,.065,s.accent,34);
  m.frustum(0,-.018,0,r-.071,r-.094,.04,0xffecc2,38);
  m.ellipsoid(-x,.006,-z,vehicle?.831:.463,.012,.402,0xc2b88f,13,4);
  m.ellipsoid(x,.006,z,.506,.012,.298,0xc2b88f,14,4);
  s.floor=m.count;
  m.group(-x,0,-z,a,()=>hero(m,p));
  m.group(x,0,z,a-Math.PI+.525,()=>{
    dummy(m,{hurt});
    if(boss){
      for(const d of [-1,1])m.rod(d*.392,1.14,.161,d*.676,1.601,.046,.042,0xa0593c,6);
      badge(m,0,1.793,.17,.214,gold,6);
    }
  },boss?1.041:.962);
  s.actorsEnd=m.count;
  if(!rest&&!casting)m.group(-x,0,-z,0,()=>effects(m,p,{kind:'combat',u,hits:e.hits},reach,e.shot));
  if(hurt>.14){
    for(let i=0;i<6;i++){
      const d=1.047*i,w=.407+.33*(1-hurt);
      badge(m,x+Math.sin(d)*w,.965+Math.cos(d)*w,z+.31,.083*hurt+.014,0xff9237,4);
    }
  }
  const c=Math.cos(tilt),v=Math.sin(tilt);
  const focal=Math.min(width/(2*r+.034),height/(2.677+.396*r));
  s.edge=Math.max(1.08,height*.005);
  return {parallelView:true,width,height,focal,eye:[0,.984+v*10,c*10],
    right:[1,0,0],up:[0,c,-v],forward:[0,-v,-c]};
}
