import { pickupFx } from '../render/combatfx.js';
import { casket } from './items/treasure.js';
import { canDisplayItem, replica } from './replica.js';
import { catchModel, hasCatchModel } from '../preview-3d/models/catches.js';
import { pulse } from './items/pulse.js';
import { bossSignals } from './combatCues.js';
import { toolContact } from '../preview-3d/skill-art.js';
import { shaft, contactSpark } from '../preview-3d/munitions.js';
import { awakening, classBurst, finish, playerAuras } from './aura.js';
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
    const cls=e.kind==='coin'?(e.jobClass==='financial_advisor'?'financial_advisor':'merchant'):e.kind==='shuriken'||e.type==='shadowVolley'?'ninja':
      e.gun==='rifle'?(e.jobClass==='ns_regular'?'ns_regular':'sniper'):e.gun==='pistol'?'pistoler':e.kind==='arrow'&&e.jobClass!=='ranger'?'archer':e.jobClass;
    a={source,attackSerial:e.attackSerial,cls,started:0,twin:caster&&e.shadowClone?shadowPoint(heroPos):null,
      id:e.ability||e.skillId||e.skill||(caster&&e.skillFlight?heroPos.skillId:null),
      end:ground(scene,e.ex,e.ey,8),direct:!caster};
    scene.flights.set(e,a);
  }
  a.started=e.maxLife-e.life;
  const target=e.target||e.anchor,into=target?.alive&&locations.get(target);
  const side=(e.targetOffsetY||0)/TILE;
  const point=into?(into.aim||{x:into.x,z:into.z+side,y:into.y+(into.h||1)*.54}):{...a.end,y:a.end.y+.55};
  const to={...point,floor:into?into.y:a.end.y};
  if (!Number.isFinite(to.x+to.y+to.z)) return;
  if(t>=1&&e.contact>0) {
    const u=1-e.life/e.contact;
    if(e.kind==='arrow') {
      const dx=to.x-a.source.x,dz=to.z-a.source.z,d=Math.hypot(dx,dz);
      const drop=a.source.y+1-to.y+(a.id==='arrow_rain'?10.8:Math.min(2.1,d*.268));
      mesh.group(to.x,to.y,to.z,Math.atan2(dx,dz),()=>{
        shaft(mesh,{ammo:e.ammo,classId:a.cls},{ink:0xffffff},false);
      },Math.min(1,(1-u)*4),Math.atan2(drop,d));
    } else mesh.group(to.x,to.y,to.z,scene.view.angle,()=>toolContact(mesh,e,u));
    return;
  }
  const count=Math.min(e.burst||e.count||1,8);
  for (let i=0;i<count;i++) {
    const hitIndex=e.type==='shadowVolley'?i:e.shotHand==='off'?1+2*i:2*i;
    const flight=e.maxLife-(e.contact||0);
    const gap=Math.min(32,flight*.61/Math.max(1,count-1));
    const u=(t*flight-i*gap)/Math.max(1,flight-(count-1)*gap);
    const phase=scene.calm?t:u;
    if (phase>=1||phase<0) continue;
    projectile(mesh,{from:a.source,to,t:phase,kind:e.kind,element:e.el,form:e.form,
      roundId:e.roundId,ammo:e.ammo,classId:a.cls||'wizard',skillId:a.id,critical:e.crit,hitIndex,
      direct:a.direct,color:e.color,offset:e.offset,lamps:!i&&!scene.calm?scene.lamps:null},heroPos);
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
  // One short, non-blocking cue. Meals and brews can be used in the same
  // frame as a release and never take ownership of the weapon animation.
  if(scene.served){
    const {id,at}=scene.served,t=(now-at)/631;
    if(t>=1||t<0)scene.served=null;
    else if(!game.photoMode&&!game.lowFx&&canDisplayItem(id)){
      const [dx,,dz]=view.right,k=scene.calm?1:Math.sin(t*Math.PI)**.442;
      const h=p.y+1.23+(scene.calm?0:t*.42);
      scene.instances.put('drop/'+id,part=>replica(part,id),p.x-.462*dx,h,p.z-.462*dz,view.angle,.437*k);
    }
  }
  if(scene.treasure){
    const {at,casket:id,prizes,world}=scene.treasure,t=(now-at)/1757;
    if(t<0||t>=1||game.world!==world)scene.treasure=null;
    else if(!game.photoMode&&!game.lowFx){
      const [dx,,dz]=view.right;
      const k=scene.calm?1:Math.min(1,t*8,(1-t)*5);
      const x=p.x+.874*dx,z=p.z+.874*dz;
      m.group(x,p.y+.081,z,view.angle-.247,()=>casket(m,id,scene.calm?1:Math.min(1,t*3.5)),k*.877);
      if(scene.calm||t>.23)for(const [i,key] of prizes.entries()){
        const d=(i-(prizes.length-1)/2)*.461;
        const u=scene.calm?1:Math.min(1,Math.max(0,(t-.23-i*.04)*4.2));
        if(!u)continue;
        scene.instances.put('drop/'+key,part=>replica(part,key),x+d*dx*u,p.y+.334+u*.571+
          (scene.calm?0:.336*Math.sin(Math.PI*u)),z+d*dz*u,view.angle-.416+.272*u,.421*k*u);
      }
    }
  }
  playerAuras(scene);
  bossSignals(scene);
  let cost=0;
  const limit=Math.min(game.lowFx?30:84,scene.crowd>1?20:scene.crowd?42:84);
  for (const e of game.effects) {
    if (e.life<=0||e._showAt>now||!e.maxLife||e.type==='hitsplat') continue;
    const t=fxProgress(e);
    if (e.type==='projectile'||e.type==='shadowVolley') {
      shot(scene,e,shotFlightProgress(e));
      continue;
    }
    // Never starve a late release or its contact behind particle clutter.
    const primary=e.type==='classAttack'||e.type==='roundImpact'||e.type==='awakening'||e.type==='classfx'||
      e.type==='lootfly'||e.entity===game.player||e.entity&&e.entity===game.player.target;
    if(!primary&&cost>=limit)continue;
    const anchor=e.type==='roundImpact'||e.stage==='hit'?e.shot?.target||e.anchor:null;
    const mark=anchor?.alive&&scene.locations.get(anchor);
    const ent=mark||e.entity&&position(e.entity);
    // Loot spawns from true map pixels. A projectile starts at a lifted actor.
    const pt=e.type==='lootfly'?{x:e.x/TILE,z:e.y/TILE,y:elevation(game.world,e.x/TILE,e.y/TILE)}:
      ent?{...ent,y:elevation(game.world,ent.x,ent.z)}:
      ground(scene,e.x,e.y,e.type==='classAttack'?9:e.type==='slash'?6:0);
    if (!Number.isFinite(pt.x+pt.z+pt.y)||!view.inFrame(view.project(pt.x,pt.z),6)) continue;
    if(!primary)cost++;
    const colour=pigment(e.color||e.colour,0xff7c32);
    const f=Math.sin(Math.PI*t);
    switch (e.type) {
      case 'glyphNote':pulse(scene,pt,e,t);break;
      case 'classAttack': {
        const hit=e.stage==='hit',x=hit?pt.x:p.x,z=hit?pt.z:p.z;
        if(!scene.calm)scene.lamps.add(x,(hit?pt.y:p.y)+.624,z,e.comboFinish?2.61:1.738,colour,f*(e.comboFinish?.342:.227),false);
        m.group(0,hit?pt.y:p.y,0,0,()=>skillEffect(m,
          {x,z,yaw:e.angle!=null?Math.PI/2-e.angle:p.yaw,t,classId:e.jobClass||p.classId,
            skillId:e.skillId,phase:e.stage,element:e.shot?.el||e.spellElement,motif:e.motif,distance:e.signalDistance,field:scene.game.classField?.kind},p));
        if(e.comboFinish&&(hit||e.stage==='support'))m.group(x,hit?pt.y:p.y,z,p.yaw,()=>{
          finish(m,t,colour,e.comboFinish==='boosted');
        });
        break;
      }
      case 'lootfly': {
        if(!e._fx){
          e._fx=true;
          pickupFx(game,pt.y?{x:e.x,y:e.y-pt.y*TILE,rarity:e.rarity}:e);
        }
        const x=pt.x+t*(p.x-pt.x),z=pt.z+t*(p.z-pt.z);
        const y=pt.y*(1-t)+p.y*t+.285+t*.456+(scene.calm?0:4*t*(1-t));
        const size=.501*(1-t*t*t*.731);
        if(canDisplayItem(e.id)&&scene.instances.put('drop/'+e.id,part=>replica(part,e.id),x,y,z,view.angle-.483+(scene.calm?0:t*1.314),size))break;
        if(hasCatchModel(e.id)){
          scene.instances.put('catch/'+e.id,part=>catchModel(part,e.id,.16,true),x,y,z,view.angle-1.196,size*.79);
          break;
        }
        const item=scene.art.loot(e.id);
        if (item&&!item.blank) scene.art.stand(item,x,y,z,size,size);
        break;
      }
      case 'blast': blast(scene,pt,e,t,colour); break;
      case 'slash': case 'cleave': case 'swipe': cut(scene,e,pt,t,colour); break;
      case 'lash': {
        const target=ground(scene,e.ex,e.ey,8);
        m.rod(pt.x,pt.y+.7,pt.z,target.x,target.y+.62,target.z,.058*f,colour,6);
        break;
      }
      case 'awakening': awakening(scene,e,t,colour,ground(scene,e.ex,e.ey)); break;
      case 'classfx': {
        const local=e.kind==='ward'||e.kind==='bloodprice';
        const a=local?p:ground(scene,e.x,e.y,6);
        m.group(a.x,a.y,a.z,p.yaw,()=>classBurst(m,e.kind,t));
        break;
      }
      case 'ring': case 'trailFind':
        scene.ring(pt.x,pt.z,((e.r0||4)*(1-t)+(e.r1||46)*t)/TILE,colour,.063*f+.008);
        for (let i=0;i<6;i++) {
          const a=i*1.047+t;
          fleck(m,pt.x+.73*Math.cos(a),pt.y+.11+t*1.068,pt.z+.73*Math.sin(a),.074*f,.192*f,colour);
        }
        break;
      case 'roundImpact': {
        const a=mark?.aim||{x:pt.x,y:pt.y+(mark?.h||1)*.54,
          z:pt.z+(mark?(e.targetOffsetY||0):8)/TILE};
        m.group(a.x,a.y,a.z,view.angle,()=>contactSpark(m,e.roundId,e.gun,t));
        break;
      }
    }
  }
  if (scene.calm||game.lowFx) return;
  const particles=game.particles, flecks=scene.crowd>1?26:scene.crowd?52:108;
  for(let i=Math.max(0,particles.length-flecks);i<particles.length;i++){
    const part=particles[i];
    if(part._showAt>now||part.life<=0)continue;
    const {x,y,z}=ground(scene,part.x,part.y,8);
    if (!Number.isFinite(x+z)||!view.inFrame(view.project(x,z))) continue;
    const r=Math.min(.095,(part.size||2)/TILE);
    fleck(m,x,y+.136+.414*Math.min(1,part.life/342),z,r*.67,r,pigment(part.color,0xffcc68));
  }
}
