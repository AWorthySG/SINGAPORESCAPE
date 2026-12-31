// Project live world units onto the match's existing ground plane. The
// authoritative simulation, pointer conversion, prediction, HUD and sight
// stay in liveStage. This module owns only the meshes above that plane.

import { CLASS_BY_ID } from '../data/classRoster.js';
import { arenaVolley } from '../render/skills/arenaFx.js';
import { bindMesh } from '../preview-3d/paint.js';
import { hero } from '../preview-3d/actors.js';
import { skillEffect, projectile } from '../preview-3d/combat-effects.js';
import { contactPose } from './beats.js';
import { LITE_PIXELS } from './compact.js';
import { badge, gold, jute, red, slate, glass, ocean, pearl, teak, jade, sides } from './field/details.js';

const units=49;
const sat=v=>Math.min(1,Math.max(0,v));
function cover(m,r,w,d,fade) {
  const station=r.kind==='station',homes=r.kind==='hdb',pillar=r.kind==='pillar',stall=r.kind==='stall';
  const col=homes?0xf3b982:station?jade:pillar?slate:stall?red:ocean;
  m.block(0,.061,0,w,.123,d,slate,.027);
  if (fade) {
    // Leave the exact footprint so a player behind cover remains visible.
    for (const k of sides) {
      m.box(k*(w-.045)*.5,.154,0,.043,.065,d,col);
      m.box(0,.154,k*(d-.045)*.5,w,.065,.043,col);
    }
    return;
  }
  if (pillar) {
    const hawker=w<.77;
    const h=hawker?1.124:1.928;
    m.frustum(0,h*.5,0,w*.443,w*.379,h,hawker?0xce704a:0xbeb5a5,8);
    m.frustum(0,.336,0,w*.498,w*.47,.211,hawker?red:slate,8);
    m.block(0,h,0,w+.031,.173,d+.048,slate);
    m.box(0,h+.106,0,w,.074,d,hawker?gold:jade);
    return;
  }
  if (stall) {
    m.block(0,.304,0,w*.951,.51,d*.917,wooden);
    m.block(0,.6,0,w,.091,d,jute);
    for (let j=-2;j<=2;j++) m.frustum(.173*w*j,.726,0,.067,.079,.171,j%2?red:jade,8);
    return;
  }
  const h=homes?2.213:station?1.256:1.652;
  const n=station?1:Math.max(2,Math.round(w/(homes?.636:1.438)));
  const width=w/n;
  for (let j=0;j<n;j++) {
    const x=(j-(n-1)*.5)*width;
    const paint=homes?0xffe1af:station?pearl:[0xffba77,0xf3ab9e,0x7ec5b1,0xcaa2d1][j%4];
    m.box(x,h*.5,0,width-.013,h,d*.956,paint);
    if (homes) {
      for (let i=0;i<3;i++) {
        const y=.541+i*.574;
        m.box(x,y,d*.469,width*.765,.29,.086,ocean);
        m.box(x,y,d*.498,width*.65,.209,.047,glass);
        m.box(x,y-.171,d*.491,width,.043,.137,slate);
      }
      m.box(x,h+.043,0,width,.126,d,pearl);
      m.box(x,h+.124,0,width,.046,d,red);
    } else {
      const z=d*.472;
      m.box(x,h*.312,z,width*.772,h*.534,.048,teak);
      m.box(x,h*.323,z+.029,width*.661,h*.438,.038,ocean);
      m.box(x,h*.854,z+.026,width*.697,h*.204,.062,station?red:pearl);
      if (station) badge(m,x,h*.854,z+.081,.103,pearl);
      else for (const k of sides) m.box(x+k*.163*width,h*.854,z+.058,width*.238,.251,.034,ocean);
      m.group(x,h,.003,0,()=>{
        for (const k of sides) m.group(0,.129,d*.243*k,0,()=>{
          m.box(0,0,0,width+.014,.096,d*.566,station?jade:0xc65b3a);
        },1,.337*k);
      });
      m.box(x,h*.636,z+.033,width,.077,.221,j%2?ocean:gold);
    }
  }
}
const wooden=0x955137;

function actorPose(frame,i,at) {
  const {fighters,actors,now,sx,sy,calm}=frame;
  const a=actors[i],f=fighters[i],play=a.playback;
  const {x,z}=at(f.x,f.y);
  const heading=a.heading;
  const yaw=Math.atan2(Math.cos(heading)/sx,Math.sin(heading)/sy);
  const strike=play?contactPose(play.progress||0,play.hits,play.id):{swing:0,hitIndex:0,hitCount:1};
  const dodge=!calm&&f.dodgeUntil>now?sat(1-(f.dodgeUntil-now)/350):0;
  const time=(now%100000)/1000+i*.59;
  return {x,z,yaw,classId:f.cls,walk:f.hp?a.gait.move||0:0,travel:(a.travel3d||0),
    time,pace:(a.gait.phase||0)*Math.PI,hurt:f.hp?0:1,dodge,skillId:play?.id,strike:play?.strike,...strike};
}

export function launches(m,frame,at,poses) {
  const {actors,now,events,projectiles}=frame;
  function shot(seat,key,ox,oy,tx,ty,start,duration,hitIndex=0) {
    const actor=actors[seat],skillId=actor?.skills[key]?.id,age=now-start;
    if (!skillId||age<0||age>=duration||!(duration>0)) return;
    const from=at(ox,oy),to=at(tx,ty);
    from.yaw=Math.atan2(to.x-from.x,to.z-from.z);
    to.y=.831;
    const cls=actor.classId;
    const volley=actor.shot?.at===start&&actor.shot.volley||arenaVolley(cls,CLASS_BY_ID[cls]?.weapon,skillId,actor.spell);
    projectile(m,{from,to,skillId,classId:cls,hitIndex,t:age/duration,trackFlight:true,kind:volley.kind,ammo:actor.ammo,roundId:actor.roundId,
      element:volley.magic?.el,color:volley.magic?.color,form:volley.magic?.form},poses[seat]);
  }
  for (const p of projectiles) {
    const duration=p.end-p.start;
    const x=p.ox+p.vx*duration/1000,y=p.oy+p.vy*duration/1000;
    const first=actors[p.seat]?.shot?.first??0;
    shot(p.seat,p.key,p.ox,p.oy,x,y,p.start,duration,first);
  }
  for (let i=events.length-1;i>=0;i--) {
    const e=events[i],age=now-e.at;
    if (age<0||age>900) continue;
    const actor=actors[e.seat];
    if (!actor) continue;
    if (e.type==='hit'&&age<243&&e.key!=='Z'&&frame.detail&&!frame.calm&&(!e.blocked||e.damage)) {
      const pos=at(e.x,e.y),id=actor.skills[e.key]?.id;
      if (id!=null) skillEffect(m,{...pos,t:age/243,yaw:poses[e.seat].yaw,skillId:id,classId:actor.classId,phase:'hit'},poses[e.seat]);
    }
    if (e.type!=='launch') continue;
    const active=projectiles.some(p=>p.id===e.id);
    const release=actor.shot?.at===e.at?actor.shot:null;
    const first=release?.first??0;
    // A short shot can arrive between snapshots. Keep a small visible
    // follow-through, but never add another hit to the network simulation.
    const dx=e.tx-e.x,dy=e.ty-e.y;
    const reach=Math.min(.135*(e.speed||800),Math.hypot(dx,dy));
    const unit=reach/(Math.hypot(dx,dy)||1);
    const x=e.x+(dx||(!dy?actor.fx:0))*unit,y=e.y+dy*unit;
    if (!active&&age<135) shot(e.seat,e.key,e.x,e.y,x,y,e.at,135,first);
    if (release?.dual) shot(e.seat,e.key,e.x,e.y,x,y,e.at+release.delay,135,1-first);
  }
}

export function arenaLayer(scene,frame) {
  const {gl,canvas,painter,figures:m,mesh:effects,stream}=scene;
  const {sx,sy,ox,oy,w,h,actors,now,detail,calm,scene:rows}=frame;
  if (gl.isContextLost()||!w||!h) return null;
  // Use the sleeping overworld's context and pooled geometry. Keep a fixed
  // camera in battle so all aim guides share the server's horizontal axes.
  const density=Math.min(frame.resolution,scene.limit/Math.max(w,h),
    scene.compact?Math.sqrt(LITE_PIXELS/(w*h)):Infinity);
  const width=Math.round(w*density),height=Math.round(h*density);
  if (canvas.width!==width||canvas.height!==height) {
    if(canvas.width!==width)canvas.width=width;
    if(canvas.height!==height)canvas.height=height;
  }
  gl.viewport(0,0,width,height);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
  const u=sy/sx,v=Math.sqrt(1-u*u);
  const camera={width:w,height:h,parallelView:true,focal:units,eye:[0,0,0],right:[1,0,0],up:[0,v,-u],forward:[0,-u,-v]};
  const at=(x,y)=>({x:(sx*x+ox-w*.5)/units,z:(sy*y+oy-h*.5)/(units*u)});
  function paint(geometry,outline) {
    if (!geometry.count) return;
    bindMesh(gl,stream);
    gl.bufferData(gl.ARRAY_BUFFER,geometry.finishBuffer(),gl.STREAM_DRAW);
    painter.draw(camera,0,geometry.count,outline);
  }
  const elapsed=Math.max(0,Math.min(100,now-(scene.prevArenaDraw??now)));
  scene.prevArenaDraw=now;
  m.reset(elapsed);effects.reset(elapsed);
  const lean=scene.compact||frame.mobileLevel;
  m.coarse=lean?1:0;
  for (const row of rows) {
    if (!row.piece) continue;
    const r=row.piece.rect,{x,z}=at(r.x+r.w*.5,r.y+r.h*.5);
    m.group(x,0,z,0,()=>cover(m,r,r.w*sx/units,r.h*sx/units,row.fade));
  }
  paint(m,0);
  m.reset();
  m.coarse=0;
  const poses=actors.map((_,i)=>actorPose(frame,i,at));
  for (const [i,p] of poses.entries()) {
    const {x,z,classId,yaw}=p;
    if (Math.abs(x)>w/units*.5+3.3||Math.abs(z)>h/(2*units*u)+3.3) continue;
    const f=frame.fighters[i],down=!f.hp||f.outAt;
    const fallen=down?calm?1:sat((now-(f.outAt||now))/300):0;
    const scale=classId==='bus_captain'||classId==='grab_driver'?.778:1;
    if(lean&&!actors[i].mine){
      p.lightCloth=true;
      m.coarse=1;
    }
    m.group(x,.319*fallen,z,yaw,()=>hero(m,p),scale,0,fallen*1.39);
    m.coarse=0;
    const play=actors[i].playback;
    if (play&&detail&&!calm&&play.key!=='Z'&&play.key!=='G') {
      skillEffect(effects,{x,z,yaw,classId,skillId:p.skillId,phase:'cast',t:play.progress},p);
    }
  }
  paint(m,detail?1.23:0);
  launches(effects,frame,at,poses);
  paint(effects,0);
  return canvas;
}
