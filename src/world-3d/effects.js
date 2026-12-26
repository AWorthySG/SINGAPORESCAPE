import { TILE } from '../config.js';
import { shotFlightProgress } from '../render/airdepth.js';
import { fxProgress } from '../render/fxdepth.js';
import { projectile, skillEffect, fleck } from '../preview-3d/combat-effects.js';
import { elevation } from './view.js';
import { pigment } from './groves.js';
import { position } from './characters.js';
import { shadowPoint } from '../preview-3d/models/company.js';

const tau=2*Math.PI;
// Legacy effects carry a screen-oriented offset and a terrain lift in y.
// Invert the lift here. New projectiles keep a specific target and follow
// its real centre. Never restart a flight when the player turns or moves.
function ground(scene,x,y,offset=0) {
  const X=x/TILE,z=(y+offset)/TILE;
  const Z=z+elevation(scene.game.world,X,z);
  return {x:X,z:Z,y:elevation(scene.game.world,X,Z)};
}
function shot(scene,e,t) {
  const {mesh,heroPos,locations}=scene;
  let a=scene.flights.get(e);
  if (!a||a.attackSerial!==e.attackSerial||a.started>e.maxLife-e.life) {
    const start=ground(scene,e.x,e.y,6);
    const caster=(e.fromCaster||e.type==='shadowVolley')&&Math.hypot(start.x-heroPos.x,start.z-heroPos.z)<2.8;
    const source=caster?{x:heroPos.x,z:heroPos.z,y:heroPos.y,yaw:heroPos.yaw,scale:heroPos.scale}:start;
    const cls=e.kind==='coin'?'merchant':e.kind==='shuriken'||e.type==='shadowVolley'?'ninja':
      e.gun==='rifle'?'sniper':e.gun==='pistol'?'pistoler':e.jobClass;
    a={source,attackSerial:e.attackSerial,cls,started:0,twin:caster&&e.shadowClone?shadowPoint(heroPos):null,
      id:e.ability||e.skillId||(caster&&e.skillFlight?heroPos.skillId:null),
      end:ground(scene,e.ex,e.ey,8),direct:!caster};
    scene.flights.set(e,a);
  }
  a.started=e.maxLife-e.life;
  const into=e.target?.alive&&locations.get(e.target);
  const to=into?(into.aim||{x:into.x,z:into.z,y:into.y+(into.h||1)*.54}): {...a.end,y:a.end.y+.55};
  if (!Number.isFinite(to.x+to.y+to.z)) return;
  const count=Math.min(e.burst||e.count||1,7);
  for (let i=0;i<count;i++) {
    const hitIndex=e.type==='shadowVolley'?i:e.shotHand==='off'?1+2*i:2*i;
    const u=(t*(e.maxLife-(e.contact||0))-i*32)/Math.max(1,e.maxLife-(e.contact||0)-(count-1)*32);
    const phase=scene.calm?t:u;
    if (phase>=1||phase<0) continue;
    const side=(e.targetOffsetY||0)/TILE;
    projectile(mesh,{from:a.source,to:{...to,z:to.z+side},t:phase,kind:e.kind,element:e.el,
      roundId:e.roundId,ammo:e.ammo,classId:a.cls||'wizard',skillId:a.id,critical:e.crit,hitIndex,
      direct:a.direct,color:e.color,offset:e.offset});
    if (a.twin) projectile(mesh,{from:a.twin,to,t:phase,kind:'shuriken',classId:'ninja',
      skillId:a.id,color:0xbda6ff,hitIndex});
  }
}
function cut(scene,e,pt,t,col) {
  const {mesh:m}=scene;
  const yaw=Number.isFinite(e.ang)?Math.PI/2-e.ang:scene.heroPos.yaw;
  const w=e.type==='cleave'?Math.min(4,(e.r||72)/TILE):.616;
  const f=Math.sin(Math.PI*t);
  m.group(pt.x,pt.y+.522,pt.z,yaw,()=>{
    for (let j=0;j<(e.type==='swipe'?3:1);j++) {
      const a=(t-.547)*2.72;
      if (e.thrust) {
        m.frustum(0,0,.036,.109*(1-t),.011,.344*f,0xfff4bb,5);
        continue;
      }
      for (let i=0;i<10;i++) {
        const b=a-i*.142,c=b-.142,r=(.184-.015*i)*f;
        const point=(q,y)=>[w*Math.sin(q),y+.117*j,w*Math.cos(q)];
        m.quad(point(b,0),point(b,r),point(c,.842*r),point(c,0),i<2?0xfff6cd:col);
      }
    }
  },1,.17,e.type==='swipe'?.705:-.329);
}
function blast(scene,pt,e,t,col) {
  const {mesh:m}=scene;
  const r=(e.r||24)/TILE;
  scene.ring(pt.x,pt.z,r*Math.sqrt(t),col,.193*(1-t)+.01);
  const n=scene.game.lowFx?5:11;
  for (let k=0;k<n;k++) {
    const a=tau*k/n,dist=r*(.31+.69*t);
    const x=pt.x+Math.sin(a)*dist,z=pt.z+Math.cos(a)*dist;
    if (e.safe&&Math.abs(x-e.safe.cx-.5)<=e.safe.r+.5&&Math.abs(z-e.safe.cy-.5)<=e.safe.r+.5) continue;
    fleck(m,x,pt.y+.1+3*t*(1-t),z,.113*(1-t),(.421+.18*(k%3))*(1-t),k%2?col:0xffcf72);
  }
}

export function effectLayer(scene) {
  const {game,now,heroPos:p,view,mesh:m}=scene;
  let cost=0;
  for (const e of game.effects) {
    if (e.life<=0||e._showAt>now||!e.maxLife||e.type==='hitsplat') continue;
    const t=fxProgress(e);
    if (e.type==='projectile'||e.type==='shadowVolley') {
      shot(scene,e,shotFlightProgress(e));
      continue;
    }
    const ent=e.entity&&position(e.entity);
    const pt=ent?{...ent,y:elevation(game.world,ent.x,ent.z)}:
      ground(scene,e.x,e.y,e.type==='classAttack'?9:e.type==='slash'?6:0);
    if (!Number.isFinite(pt.x+pt.z+pt.y)||!view.inFrame(view.project(pt.x,pt.z),6)) continue;
    const colour=pigment(e.color,0xff7c32);
    const f=Math.sin(Math.PI*t);
    switch (e.type) {
      case 'classAttack': {
        const hit=e.stage==='hit',x=hit?pt.x:p.x,z=hit?pt.z:p.z;
        m.group(0,hit?pt.y:p.y,0,0,()=>skillEffect(m,
          {x,z,yaw:e.angle!=null?Math.PI/2-e.angle:p.yaw,t,classId:e.jobClass||p.classId,
            skillId:e.skillId,phase:e.stage,motif:e.motif},p));
        break;
      }
      case 'lootfly': {
        const item=scene.art.loot(e.id),x=pt.x+t*(p.x-pt.x),z=pt.z+t*(p.z-pt.z);
        if (item&&!item.blank) scene.art.stand(item,x,pt.y+.611*t+4*t*(1-t),z,.46,.46);
        break;
      }
      case 'blast': blast(scene,pt,e,t,colour); break;
      case 'slash': case 'cleave': case 'swipe': cut(scene,e,pt,t,colour); break;
      case 'lash': {
        const target=ground(scene,e.ex,e.ey,8);
        m.rod(pt.x,pt.y+.7,pt.z,target.x,target.y+.62,target.z,.058*f,colour,6);
        break;
      }
      case 'awakening': case 'classfx': case 'ring': case 'trailFind':
        scene.ring(pt.x,pt.z,((e.r0||4)*(1-t)+(e.r1||46)*t)/TILE,colour,.063*f+.008);
        for (let i=0;i<6;i++) {
          const a=i*1.047+t;
          fleck(m,pt.x+.73*Math.cos(a),pt.y+.11+t*1.068,pt.z+.73*Math.sin(a),.074*f,.192*f,colour);
        }
        break;
      case 'roundImpact':
        for (let j=0;j<6;j++) {
          const a=j*1.047;
          fleck(m,pt.x+Math.cos(a)*t*.435,pt.y+.619+.368*f,pt.z+Math.sin(a)*t*.435,
            .047*(1-t),.125*(1-t),j%2?0xffefac:0xff772a);
        }
        break;
    }
    if (++cost>(game.lowFx?40:124)) break;
  }
  if (scene.calm||game.lowFx) return;
  for (const part of game.particles.slice(-108)) {
    const {x,y,z}=ground(scene,part.x,part.y,8);
    if (!Number.isFinite(x+z)||!view.inFrame(view.project(x,z))) continue;
    const r=Math.min(.095,(part.size||2)/TILE);
    fleck(m,x,y+.136+.414*Math.min(1,part.life/342),z,r*.67,r,pigment(part.color,0xffcc68));
  }
}
