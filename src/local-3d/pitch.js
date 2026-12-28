import { hero } from '../preview-3d/actors.js';
import { unit,ripple,gold,pearl } from '../preview-3d/actions/shapes.js';
import { skillEffect } from '../preview-3d/combat-effects.js';
import { contactPose } from '../world-3d/beats.js';
import { launches } from '../world-3d/arena.js';
import { sampleActiveSkill } from '../render/heroanim.js';
import { arenaVolley } from '../render/skills/arenaFx.js';
import { getLiveMap } from '../arena/liveMap.js';
import { court,courts,marker } from './courts.js';
import { teamDye } from './duel.js';

// Turn a tall court ninety degrees on portrait screens. Keep left, right
// and projectile velocity in the same field space at every display size.
const per=49;
const sn=.512,cs=Math.sqrt(1-sn*sn);
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
export function axes(tall,x,y){
  return tall?{x:-y,y:x}:{x,y};
}
export function viewFor(width,height,state,calm){
  const tall=height>width*1.08;
  const W=tall?400:1000,H=tall?1000:400;
  const turn=(dx,dy)=>tall?{x:dy,z:-dx}:{x:dx,z:dy};
  const at=(x,y)=>turn((x-500)/per,(y-200)/per);
  const yaw=(ax,ay)=>tall?Math.atan2(ay,-ax):Math.atan2(ax,ay);
  const live=state.fighters.filter(f=>f.hp||state.now-f.outAt<1250);
  const crowd=live.length>1?live:state.fighters;
  const margin=calm?0:.33;
  const field=Math.min(width/(W+204),height/(sn*H+284));
  const points=crowd.map(f=>turn(f.x-500,f.y-200));
  const xs=points.map(p=>p.x),zs=points.map(p=>p.z);
  const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...zs),b=Math.max(...zs);
  const sx=Math.min(field*(1+margin),width/(r-l+212),height/((b-t)*sn+284));
  const offset=(span,centre,radius)=>clamp(centre,-Math.max(0,span/2-radius),Math.max(0,span/2-radius));
  const x=offset(W,(l+r)*.5,width/sx/2-106)/per;
  const z=offset(H,(t+b)*.5,(height/sx-284)*.5/sn)/per;
  const focal=per*sx,centre=1.54*sn/cs;
  const screen=(xx,yy,h=0)=>{
    const v=at(xx,yy);
    return {x:width/2+(v.x-x)*focal,y:height/2+((v.z-z)*sn+(centre-h)*cs)*focal};
  };
  return {at,turn,yaw,screen,tall,W,H,width,height,focal,
    parallelView:true,right:[1,0,0],up:[0,cs,-sn],forward:[0,-sn,-cs],
    eye:[x,centre+15*sn,z+15*cs]};
}

function field(m,cam,id,s,clock,calm){
  const {at,W,H}=cam,p=courts[id];
  const w=W/per,d=H/per;
  const depth=d/.634+5.2;
  m.group(0,0,-depth*.106,0,()=>court(m,id,w+3.7,depth,clock,calm));
  for(const sign of [-1,1]){
    m.box(0,.039,sign*d/2,w+.085,.012,.065,pearl);
    m.box(sign*w/2,.039,0,.065,.012,d+.085,pearl);
  }
  const point=getLiveMap('court').objective;
  const tint=teamDye[s.holder]||gold;
  ripple(m,point.r/per,.052,.087,tint,0,Math.PI*2,50);
  ripple(m,(point.r-9)/per,.053,.035,p.frame,0,Math.PI*2,48);
  for(let i=0;i<4;i++)ripple(m,(point.r+6)/per,.051,.104,tint,
    Math.PI*.5*i+(calm?0:clock*.337),.643,8);
  if(!s.ring)return;
  const {x,z}=at(s.ring.x,s.ring.y),r=s.ring.r/per;
  m.group(x,.064,z,0,()=>{
    ripple(m,r,0,.113,0xff4c44,0,2*Math.PI,96);
    ripple(m,r+.085,.021,.047,0xffdd89,0,2*Math.PI,96);
    for(let j=0;j<24;j++){
      const a=j/24*2*Math.PI;
      const x=r*Math.sin(a),z=r*Math.cos(a);
      const h=calm?.135:.149+.049*Math.sin(clock*5+j*1.77);
      m.frustum(x,h/2,z,.052,.021,h,0xff6947,5);
    }
  });
}

function trace(m,cam,f,shape,held,color){
  if(!shape)return;
  const {x,z}=cam.at(f.x,f.y),a=cam.yaw(shape.ax,shape.ay);
  const r=shape.reach/per;
  const y=held?.113:.075;
  const tick=(a,b,u,v,c,thick=.056)=>{
    m.rod(a,-.044,b,u,-.044,v,thick+.032,0x213b54,5);
    m.rod(a,0,b,u,0,v,thick,c,6);
  };
  m.group(x,y,z,a,()=>{
    if(!shape.attack){ripple(m,1.169,-.012,.217,0x22435c);ripple(m,1.126,0,.113,color);}
    else if(shape.projectile){
      const width=shape.radius/per;
      tick(0,.325,0,r,color,.043);
      for(const d of [-1,1]){
        tick(width*d,.269,width*d,r,color,.029);
        tick(0,r,.231*d,r-.374,color);
      }
      m.group(0,0,r,0,()=>ripple(m,width,.012,.059,color,-Math.PI/2,Math.PI,16));
    }else{
      const b=shape.arc*.5;
      for(const d of [-1,1])tick(0,0,Math.sin(b)*r*d,Math.cos(b)*r,color,.046);
      ripple(m,r+.059,.002,.256,0x234c62,-b,shape.arc,26);
      ripple(m,r,.013,.117,color,-b,shape.arc,26);
      ripple(m,r-.152,.013,.033,pearl,-b,shape.arc,26);
    }
    if(held&&r>0)for(let j=0;j<18;j++)ripple(m,r,.006,.033,pearl,j*Math.PI/9,.179,4);
  });
  if(shape.dash){
    const p=cam.at(shape.dash.x,shape.dash.y);
    m.rod(x,y,z,p.x,y,p.z,.061,pearl,6);
    m.group(p.x,y+.044,p.z,0,()=>ripple(m,.436,0,.086,color));
  }
}

function playback(seat,cast,swings,now){
  if(!cast)return null;
  const cls=seat.cls,weapon=seat.kit?.weaponType;
  const skill=seat.skills[cast.key];
  if(!skill)return null;
  const info={weapon,jobClass:cls,variant:swings,strike:cast.attack,dual:!!seat.kit?.dual};
  const {hits}=sampleActiveSkill(skill.id,0,info),contact=hits?.length?Math.min(...hits):.53;
  const elapsed=now-cast.start,until=cast.hit-cast.start;
  const t=elapsed<until?contact*unit(elapsed/until):
    contact+(1-contact)*unit((now-cast.hit)/(cast.end-cast.hit||1));
  const clip={id:skill.id,progress:t,strike:cast.attack,...contactPose(t,hits,skill.id)};
  if(cast.projectile)clip.shot={
    at:cast.hit,volley:arenaVolley(cls,weapon,skill.id,seat.spell),dual:hits?.length>1,
    first:hits?.indexOf(contact)>0?1:0,
    delay:hits?.length>1?Math.round((Math.max(...hits)-contact)*(cast.end-cast.hit)/Math.max(.001,1-contact)):0,
  };
  return clip;
}
function movement(cam,f,seat,s,calm){
  const {now}=s;
  const cast=f.cast;
  const play=playback(seat,cast,f.swing,now);
  const old=f.shot;
  const shot=play?.shot||old&&now-old.cast.hit<1400&&playback(seat,old.cast,old.swing,now)?.shot;
  const aim=cast?.attack?cast:f.guide||f;
  const yaw=cam.yaw(aim.ax,aim.ay);
  let hit=0;
  if(!calm)for(const e of s.events){
    if(e.target===f.seat&&e.damage&&e.at<=now)hit=Math.max(hit,1-(now-e.at)/225);
  }
  const d=Math.hypot(f.vx,f.vy),walk=unit(d/151);
  const time=calm?0:now/1000+f.seat*.645;
  const dodge=!calm&&f.dodgeUntil>now?unit(1-(f.dodgeUntil-now)/350):0;
  return {...cam.at(f.x,f.y),yaw,time,classId:f.cls,kit:seat.kit,
    walk,pace:f.travel/14.8,travel:f.travel/per,skillId:play?.id,hurt:hit,
    dodge,trails:!calm,fx:f.ax,shot,playback:play,...play};
}

export function stageMatch(m,cam,state,seats,id,calm){
  const {fighters,now}=state;
  const poses=fighters.map((f,i)=>movement(cam,f,seats[i],state,calm));
  field(m,cam,id,state,now/1000,calm);
  for(const f of fighters){
    if(!f.hp)continue;
    const {x,z}=poses[f.seat],tint=teamDye[f.team];
    marker(m,courts[id],x,z,.778,tint,null,f.block>0);
    if(f.cast?.attack&&now<f.cast.hit)trace(m,cam,f,f.cast,false,tint);
    if(f.guide)trace(m,cam,f,f.guide,true,id==='merlion'?0x28cad3:0xfff299);
    if(f.lock!=null&&fighters[f.lock]?.hp){
      const t=poses[f.lock];
      m.group(t.x,.098,t.z,Math.atan2(x-t.x,z-t.z),()=>{
        ripple(m,.982,0,.078,tint,-.59,1.18,12);
        m.tri([0,.013,.872],[.117,.013,1.136],[-.117,.013,1.136],tint);
      });
    }
  }
  const floor=m.count;
  for(const [i,p] of poses.entries()){
    const f=fighters[i];
    const fall=f.hp?0:calm?1:unit((now-f.outAt)/293);
    const size=p.classId==='bus_captain'||p.classId==='grab_driver'?.784:1;
    m.group(p.x,.081+.315*fall,p.z,p.yaw,()=>hero(m,p),size,0,fall*1.491);
  }
  const actorsEnd=m.count;
  const actors=poses.map((p,i)=>({...seats[i],classId:p.classId,shot:p.shot,fx:p.fx}));
  if(!calm)for(const [i,p] of poses.entries()){
    const f=fighters[i],c=f.cast;
    if(c&&p.playback&&c.key!=='Z'&&c.key!=='G'){
      skillEffect(m,{x:p.x,z:p.z,yaw:p.yaw,classId:f.cls,skillId:p.skillId,
        phase:'cast',t:p.playback.progress},p);
    }
  }
  launches(m,{...state,actors,detail:true,calm},cam.at,poses);
  return {floor,actorsEnd,edge:clamp(cam.focal*.033,1.14,3.1)};
}
