import { headlights } from './lanterns.js';
import { nightLantern } from './city/service.js';
import { condition } from './aura.js';
import { contactPose } from './beats.js';
import { rival } from './rival.js';
import { workingGear } from './items/working.js';
import { divePose } from '../render/diver.js';
import { obstaclePose } from '../preview-3d/models/activities.js';
import { gearFor } from './kit.js';
import { TILE } from '../config.js';
import { hero } from '../preview-3d/actors.js';
import { shadowPoint, shadowTwin, worthling } from '../preview-3d/models/company.js';
import { clamp } from '../preview-3d/camera.js';
import { HERO_CLIPS } from '../render/heroanim.js';
import { spawnFx } from '../render/combatfx.js';
import { HURT_MS, spawnPose, worldCreatureScale } from '../render/creatureanim.js';
import { labelMode, npcNameVisible, questNpcIds } from '../render/worldlabels.js';
import { speciesFor, creature } from './wildlife.js';
import { partFrame, projectParts } from './bossParts.js';
import { menuItem, serveDish } from './kitchen/menu.js';
import { elevation } from './view.js';

// renderCenter already includes the old isometric elevation. Recover true
// map coordinates before sampling the height in 3D, including moving targets.
export function position(actor) {
  const c=actor.renderCenter?.();
  if (c) return {x:c.x/TILE,z:(c.y+(c.lift||0))/TILE};
  return {x:(actor.fx??actor.x)+.5,z:(actor.fy??actor.y)+.5};
}
const yawOf=face=>Math.atan2(face?.dx||0,face?.dy||0);
const interpolate=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
const hurtOf=actor=>actor.strikeWait>0?0:clamp((actor.hurt||0)/HURT_MS,0,1);

export function prepareHero(scene,frame,dt) {
  const {game,clock}=scene,p=game.player;
  const {x,z}=position(p),y=elevation(game.world,x,z);
  const prev=scene.heroPos;
  const dist=prev?Math.hypot(prev.x-x,prev.z-z):0;
  const work=frame?.kind==='skill'?frame.id:null;
  const fighting=frame?.kind==='combat';
  const target=work?frame.workTarget||p.action?.obj:fighting?frame.rideTarget||p.swingAim?.target||p.target:p.isMoving?null:scene.speaker||p.target;
  let yaw=yawOf(frame?.look?.facing||p.facing),reach,bank;
  if (target) {
    const pos=position(target);
    reach=Math.hypot(pos.x-x,pos.z-z);
    if (work&&reach>0) bank=elevation(game.world,pos.x,pos.z)-y;
    if (reach>.001) yaw=Math.atan2(pos.x-x,pos.z-z);
  }
  if (p.quickStep) yaw=Math.atan2(p.quickStep.x,p.quickStep.y);
  const pose=contactPose(frame?.u||0,work?[HERO_CLIPS[work]?.beat??.63]:frame?.hits);
  if (!work&&!fighting) pose.swing=frame?.supportProgress||0;
  if (frame?.preparing) pose.swing=Math.min(.28,pose.swing);
  const finish=fighting?Math.min(1,dt/46):1-Math.exp(-dt/68);
  if (prev&&dist<2&&!scene.calm) yaw=interpolate(prev.yaw,yaw,finish);
  const travel=(prev?.travel||0)+(dist<2?dist:0);
  const step=p.quickStep;
  if (step!==prev?.step) scene.rollDist=step?.remaining||0;
  const dodge=step&&scene.rollDist&&!scene.calm?1-step.remaining/scene.rollDist:0;
  const skillId=fighting?frame.ability:frame?.supportId;
  const classId=frame?.jobClass||game.jobClass||'novice';
  const kit=gearFor(game,classId);
  const vehicle=!work&&['grab_driver','bus_captain','delivery_rider'].includes(classId);
  const scale=vehicle?.8:.853;
  const walk=p.animMove??(p.isMoving?1:0);
  const phase=clamp(frame?.u||0,0,1);
  const obstacle=work?.startsWith('agility_')?obstaclePose(work.slice(8),phase,scene.calm):null;
  const diving=scene.renderer._divePose=divePose(game,frame,scene.now,scene.renderer._divePose);
  const state={x,y,z,yaw,scale,step,phase,obstacle,diving,time:scene.calm&&!walk?0:clock,walk,travel,skillId,classId,kit,
    implement:workingGear(game,work,frame?.tool),prop:frame?.tool,serve:work==='serve'&&menuItem(frame.tool)?serveDish:null,gather:work,reach:work&&reach!=null?reach/scale:reach,bank:(bank||0)/scale,kite:p.action?.kite,
    wind:p.action?.type==='wau'&&p.action.obj?game.wau?.wind(p.action.obj):undefined,vehicle,dodge,caught:frame?.fish?.id,bend:frame?.ch?.bend,hurt:hurtOf(p),...pose};
  if(vehicle&&prev?.vehicle&&dist<2&&!scene.calm&&dt>0) {
    const turn=yaw-prev.yaw;
    const velocity=Math.atan2(Math.sin(turn),Math.cos(turn))*1000/dt;
    const aim=clamp(velocity*.093,-.56,.56)*walk;
    state.steer=aim+((prev.steer||0)-aim)*Math.exp(-dt/76);
    state.brakeTime=prev.walk-walk>.063?.19:Math.max(0,(prev.brakeTime||0)-dt*.001);
    state.braking=state.brakeTime>0;
  }
  state.life=obstacle?.h||0;
  if (diving) {
    state.x=diving.x/TILE;
    state.z=(diving.y+diving.lift)/TILE;
    state.y=elevation(game.world,state.x,state.z);
    state.life=diving.hop/TILE-.118-.173*diving.depth;
  }
  if(vehicle&&p.alive)headlights(scene,state);
  scene.heroPos=state;
  scene.locations.set(p,state);
}
export function drawHero(scene) {
  const {game,heroPos:p,figures,view,shadows,overlay}=scene;
  const {x,y,z,yaw,scale}=p;
  if (!game.player.alive) return;
  const riding=p.vehicle&&p.classId!=='delivery_rider';
  shadows.at(x,z,riding?.94:.488,riding?.78:.345,.45);
  const a=p.obstacle;
  if (a||p.diving) {
    const h=p.diving?.depth||0,pitch=a?.pitch??h*1.064;
    const offset=a?.z||0;
    figures.group(x+Math.sin(yaw)*offset,y+p.life+.681*scale,z+Math.cos(yaw)*offset,yaw,()=>{
      figures.group(0,-.681,0,0,()=>hero(figures,p));
    },scale,pitch,a?.roll||0);
    if (p.diving) {
      scene.ring(x,z,.481+.029*Math.sin(p.time*6),0xa4e4eb,.022);
      for (let i=0;i<4;i++) {
        const f=(p.time*1.136+i*.25)%1;
        figures.ellipsoid(x+.096*Math.sin(6*f)+.302,y+.298+f*.651,z-.164,.027,.031,.027,0xcefaff,6,4);
      }
    }
  } else figures.group(x,y+p.life,z,yaw,()=>hero(figures,p),scale);
  if (game.shadowCloneActive()&&!p.gather) {
    const a=shadowPoint(p);
    figures.group(a.x,y+p.life,a.z,a.yaw,()=>shadowTwin(figures,()=>hero(figures,p)),a.scale);
    shadows.at(a.x,a.z,.419,.305,.34);
  }
  if (game.photoMode) return;
  const status=game.playerStun>0?'Stunned':game.playerRoot>0?'Rooted':game.casting?'Casting':game.jobClass==='ninja'&&game.ninjaConcealed()?'Concealed':'';
  if (game.player.hp<game.maxHp()||status||game.player.target) {
    overlay.actor(view.onScreen(x,y+(riding?1.83:1.67)+p.life,z),game.player,
      {ratio:game.player.hp/game.maxHp(),priority:12,self:true,status});
  }
}

function locals(scene,n) {
  const {game,view,art,instances,figures,shadows,overlay,clock,heroPos,locations}=scene;
  if (n.siegeBuilding||!n.alive&&!(n.deathT>0)||!n.def) return;
  const {x,z}=position(n);
  const scale=worldCreatureScale(n.def)*(n.champion?1.1:1);
  const pt=view.project(x,z);
  if (!view.inFrame(pt,2.14*scale)) return;
  const d=Math.hypot(heroPos.x-x,heroPos.z-z);
  const isTarget=game.player.target===n||game.worldSelection?.ref===n||game.aim?.foe===n;
  const focused=isTarget||game.hover?.npc===n;
  const boss=!!(n.def.boss||n.worldBoss||n.def.worldBoss);
  const heroAlly=n.ally&&n.follower;
  const active=n.alive&&!n.stunTicks;
  const swing=active?clamp(n.swingProgress?.()||0,0,1):0;
  const walk=active&&n.isMoving?1:0;
  const hurt=clamp((scene.renderer._heldHurt(n,scene.now)||0)/HURT_MS,0,1);
  const dying=n.alive?0:clamp(1-n.deathT/420,0,1);
  const spawning=n.spawnT>0&&!scene.calm;
  if (spawning&&!(scene.now-n._puffT<400)) {
    n._puffT=scene.now;
    spawnFx(game,n);
  }
  const entry=spawning?spawnPose(1-n.spawnT/350,n._spawnPose??={}):null;
  const show=scale*Math.max(.03,1-dying*dying)*(entry?Math.sqrt(entry.sx*entry.sy):1);
  let yaw=yawOf(n.facing);
  const speaking=n===scene.speaker;
  const focus=speaking?game.player:n.allyTarget||n.target;
  if (focus&&!walk) {
    const p=position(focus);
    if (Math.abs(x-p.x)+Math.abs(z-p.z)>.02) yaw=Math.atan2(p.x-x,p.z-z);
  }
  const old=scene.facing.get(n);
  if (old!=null&&!scene.calm) yaw=interpolate(old,yaw,1-Math.exp(-scene.dt/73));
  scene.facing.set(n,yaw);
  const y=elevation(game.world,x,z);
  const t=scene.calm&&!walk?0:clock+(n.x*7+n.y*5)%13;
  const model=speciesFor(n);
  const parts=(boss||n.champion)?partFrame(scene,n):null;
  const calling=n.raidResident&&n.callUntil>game.tickCount;
  const moving=walk||swing||hurt||dying||calling||n.windup;
  const essential=speaking||focused||parts||n.arenaGhost||heroAlly&&swing;
  const detail=essential||(d<(moving||boss?11:6.6)&&scene.detail<scene.actorBudget&&figures.count<scene.vertexBudget);
  if(detail)scene.detail++;
  let w=show,h=show,box;
  if(n.heroLook?.jobClass&&n.heroLook.weapon&&n.arenaGhost) {
    const vehicle=n.arenaGhost.mounted;
    const size=show*(vehicle?.80:.853);
    w=(vehicle?1.96:1.18)*size; h=(vehicle?2.16:1.861)*size;
    rival(scene,n,{x,y,z,yaw,time:t,scale:size,walk,hurt,fall:dying});
  } else if (model||heroAlly) {
    const s=heroAlly?show*.762:show;
    w=(model?.w||1.04)*s; h=(model?.h||1.65)*s;
    const build=m=>{
      if (heroAlly) worthling(m,{time:t,walk,swing,hurt});
      else creature(m,model,n,t,walk,swing,hurt,calling,parts,speaking&&!scene.calm?'speak':null);
    };
    if (detail) {
      figures.coarse=essential?0:scene.small||game.lowFx||game.fxTrim||d>4.35?1:0;
      figures.group(x,y,z,yaw,()=>build(figures),s,-hurt*.135,dying*1.35);
      figures.coarse=0;
    } else {
      const family=heroAlly?'worthling':model?.name||model?.key||n.def.family||n.npcId;
      const key='npc/'+family+'/'+n.def.color+'/'+(n.def.fieldTint||'');
      const bob=scene.calm?0:walk?.043*Math.abs(Math.sin(t*11)):.013*Math.sin(t*3.6);
      const push=scene.calm?0:.156*Math.sin(swing*Math.PI)-.096*hurt;
      instances.put(key,m=>{
        if (heroAlly) worthling(m,{});
        else creature(m,model,n,0,0,0,0);
      },x+push*Math.sin(yaw),y+bob,z+push*Math.cos(yaw),yaw,s);
    }
  } else {
    const pic=art.npc(n,game);
    const bob=scene.calm?0:(walk?.065*Math.abs(Math.sin(t*11)):.018*Math.sin(t*4));
    const jump=.096*Math.sin(swing*Math.PI);
    if (pic&&!pic.blank) {
      const size=n.attackable?1.207:1.34;
      const fit=size*show/Math.max(pic.h,.96*pic.w);
      h=pic.h*fit; w=pic.w*fit;
      const lunge=.207*Math.sin(swing*Math.PI);
      const mx=x+Math.sin(yaw)*lunge,mz=z+Math.cos(yaw)*lunge;
      box=art.stand(pic,mx,y+bob+jump+.026,mz,w,h,{
        flip:Math.sin(yaw-view.angle)<-.04,
        tint:hurt>.35?0xffbbbb:n.stunTicks?0xc4e6ff:0xffffff,
      });
    } else {
      w=.78*show; h=show;
      figures.ellipsoid(x,y+h*.5,z,w*.5,h*.5,w*.51,0x64b9ad,9,6);
    }
  }
  const top=box?.top||view.onScreen(x,y+h,z);
  if (!top) return;
  const radius=clamp(Math.max(w,h*.59)*.494,.221,2.62);
  const loc={x,y,z,yaw,w,h,top,base:pt};
  if(!game.world.country)nightLantern(scene,n,loc);
  if(parts) projectParts(scene,n,parts,loc);
  locations.set(n,loc);
  shadows.at(x,z,radius*1.14,radius*.799,.419);
  if (!n.alive) return;
  const ground=box?.base||{...pt,y:pt.y+radius*.59*pt.scale};
  const height=Math.max(ground.y-top.y,pt.scale*radius);
  view.hit('npc',n,ground,box?.w||w*pt.scale,height);
  if (game.photoMode) return;
  if (focused) scene.ring(x,z,Math.max(.485,radius*1.23),n.attackable?0xf44438:0xffd053,.063);
  if (focused||d<7||boss) condition(scene.mesh,n,t,loc,game.tickCount);
  const enemy=n.attackable, quest=!enemy&&questNpcIds(game).has(n.npcId);
  const threat=enemy&&(n.target===game.player||n.windup);
  const damaged=enemy&&n.hp<n.maxHp;
  const label=focused||quest||boss||n.champion||npcNameVisible(game,n)
    ||labelMode(game)==='all'||(!enemy&&!heroAlly&&d<3.33&&labelMode(game)!=='off');
  if (label||damaged||threat||n.stunTicks||calling) {
    overlay.actor(top,n,{
      name:label?n.name||n.def.name:'',enemy,quest,champion:n.champion,boss,target:isTarget,
      ratio:enemy&&(focused||damaged||threat||boss)?n.hp/n.maxHp:null,
      status:n.stunTicks?'Stunned':calling?'Help!':n.windup?'Winding up':n.raidResident&&n.protectedBy?'Guarded':'',
      priority:focused?11:boss?9:quest?8:n.windup?6:threat?4:2,
    });
  }
}
export function characters(scene) {
  const {game,view,shadows,figures,overlay}=scene;
  const near=game.viewportNpcs?game.viewportNpcs(...scene.bounds):game.nearbyNpcs();
  scene.detail=0;
  scene.actorBudget=game.lowFx?3:game.fxTrim||scene.small?6:game.photoMode?21:13;
  scene.vertexBudget=game.lowFx?34000:game.fxTrim||scene.small?64000:152000;
  // Sort a separate list. The simulation's candidate order is also used
  // by auto-targeting, and must never depend on the camera or quality.
  const {x:px,z:pz}=scene.heroPos;
  const priority=n=>{
    const dx=n.x+.5-px,dz=n.y+.5-pz;
    return dx*dx+dz*dz-(n.target===game.player||n.allyTarget?38:0)
      -(n.windup||n.raidResident&&n.callUntil>game.tickCount?28:0)-(n.def?.boss?44:0);
  };
  const actors=scene.visibleActors??=[];
  actors.length=0;
  for(const n of near)actors.push(n);
  actors.sort((a,b)=>priority(a)-priority(b));
  for(const n of actors)locals(scene,n);
  const visitors=!game.world.country&&game.sharedIsland?.visible();
  if (!visitors?.length) return;
  for (const p of visitors) {
    const x=p.x+.5,z=p.y+.5;
    if (!Number.isFinite(x+z)) continue;
    const base=view.project(x,z);
    if (!view.inFrame(base,2)) continue;
    const y=elevation(game.world,x,z),t=scene.clock;
    const swing=p.activity==='fight'?t/.9%1:0;
    const work=({mine:'mine',chop:'woodcut',fish:'fish_rod',gather:'forage'})[p.activity];
    const s=.803,yaw=yawOf(p);
    shadows.at(x,z,.481,.314);
    const draw=m=>hero(m,{time:t,classId:p.cls,walk:p.activity==='walk'?1:0,
      swing:work?t/.63%1:swing,gather:work,travel:t*2});
    if (p.selected||scene.detail++<scene.actorBudget+2) figures.group(x,y,z,yaw,()=>draw(figures),s);
    else scene.instances.put('friend/'+p.cls,m=>hero(m,{classId:p.cls}),x,y,z,yaw,s);
    const top=view.onScreen(x,y+s*1.75,z);
    if (!top) continue;
    view.visitors.push({ref:p.id,x:base.x,y:(top.y+base.y)*.5,w:Math.max(35,base.scale*.86),h:Math.max(44,base.y-top.y)});
    if (!game.photoMode) overlay.tag(top,[p.name,p.emote].filter(Boolean).join(' · '),p.selected?10:3,'friend');
  }
}
