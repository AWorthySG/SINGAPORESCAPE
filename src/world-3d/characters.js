import { posedHero,poseDetails } from './photoPose.js';
import { visiting, callout } from './social/island.js';
import { myReaction } from './social/guests.js';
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
import { firstDayContract, compactBystander, labelMode, npcNameVisible, questNpcIds } from '../render/worldlabels.js';
import { speciesFor, creature, creaturePhase } from './wildlife.js';
import { creatureLabel, rememberCrest } from './creatureLabels.js';
import { partFrame, projectParts } from './bossParts.js';
import { menuItem, serveDish } from './kitchen/menu.js';
import { elevation } from './view.js';
import { crowdBudget } from './crowd.js';
import { storyBystander } from './sightline.js';

// renderCenter already includes the old isometric elevation. Recover true
// map coordinates before sampling the height in 3D, including moving targets.
function locate(actor,out){
  const c=actor.renderCenter?.(out);
  out.x=c?c.x/TILE:(actor.fx??actor.x)+.5;
  out.z=c?(c.y+(c.lift||0))/TILE:(actor.fy??actor.y)+.5;
  return out;
}
export function position(actor){return locate(actor,{});}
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
  const step=p.quickStep;
  const classId=frame?.jobClass||game.jobClass||'novice';
  const vehicle=!work&&['grab_driver','bus_captain','delivery_rider'].includes(classId);
  // The rig and the conversions from tile reach to local tool/hand space
  // need the same scale, including on the very first idle frame.
  const scale=vehicle ? .8 : .853;
  const target=work?frame.workTarget||p.action?.obj:fighting?frame.rideTarget||p.swingAim?.target||p.target:step&&p.target?.alive?p.target:p.isMoving?null:scene.speaker||p.target;
  let yaw=yawOf(frame?.look?.facing||p.facing),reach,bank;
  if (!target && !work && !fighting && !frame?.look && !game.aim && !game.casting &&
      p.travelFace === p.facing && Number.isFinite(p.travelYaw)) yaw=p.travelYaw;
  if (target) {
    const pos=position(target);
    reach=Math.hypot(pos.x-x,pos.z-z);
    if (work&&reach>0) bank=elevation(game.world,pos.x,pos.z)-y;
    if (reach>.001) yaw=Math.atan2(pos.x-x,pos.z-z);
  }
  // An evasive step can go away from a target without turning the
  // character's back on it. Keep the wheelbase along the road for rides.
  if (step&&(!target||vehicle)) yaw=Math.atan2(step.x,step.y);
  const pose=contactPose(frame?.u||0,work?[HERO_CLIPS[work]?.beat??.63]:frame?.hits,frame?.ability,frame?.skillContacts);
  if (!work&&!fighting) pose.swing=frame?.supportProgress||0;
  if (frame?.preparing) pose.swing=Math.min(.28,pose.swing);
  const finish=fighting?Math.min(1,dt/46):1-Math.exp(-dt/68);
  if (prev&&dist<2&&!scene.calm) yaw=interpolate(prev.yaw,yaw,finish);
  const travel=(prev?.travel||0)+(dist<2?dist:0);
  // Foot phase follows actual distance, even when the stick is feathered
  // or collision slows the player down. Warps never wind the legs forward.
  const gait = prev && dist < 2 && !p.quickStep && p.isMoving ? dist : 0;
  const pace = (prev?.pace||0)+Math.min(gait*3.35,Math.max(dt,0)*.025);
  if (step!==prev?.step) scene.rollDist=step?.remaining||0;
  // Leave a short landing after the displacement ends. Sampling a very
  // short dash at low FPS can otherwise omit its final footfall entirely.
  let dodge=0,evasion=null;
  if(!scene.calm){
    if(step&&scene.rollDist){
      dodge=.705*clamp(1-step.remaining/scene.rollDist,0,1);
      const turn=Math.atan2(step.x,step.y)-yaw;
      evasion={across:Math.sin(turn),along:Math.cos(turn)};
    }else if(prev?.evasion&&dist<2){
      const phase=prev.step ? .705 : prev.dodge+Math.max(0,dt)*.00369;
      if(phase<1){dodge=phase;evasion=prev.evasion;}
    }
  }
  const skillId=fighting?frame.ability:frame?.supportId;
  const kit=gearFor(game,classId);
  const walk=p.animMove??(p.isMoving?1:0);
  const phase=clamp(frame?.u||0,0,1);
  const obstacle=work?.startsWith('agility_')?obstaclePose(work.slice(8),phase,scene.calm):null;
  const diving=scene.renderer._divePose=divePose(game,frame,scene.now,scene.renderer._divePose);
  const state={x,y,z,yaw,scale,step,evasion,phase,obstacle,diving,trails:!scene.calm,time:scene.calm&&!walk?0:clock,walk,travel,pace,skillId,classId,kit,
    // A buff can prime an attack while the player has no target. Keep
    // the support gesture quiet until the simulation sends the weapon clip.
    strike:skillId&&!work?fighting:undefined,
    lightCloth:!game.photoMode&&(game.lowFx||game.fxTrim),
    implement:workingGear(game,work,frame?.tool),prop:frame?.tool,serve:work==='serve'&&menuItem(frame.tool)?serveDish:null,gather:work,reach:(work||classId==='dancer')&&reach!=null?reach/scale:reach,bank:(bank||0)/scale,kite:p.action?.kite,
    wind:p.action?.type==='wau'&&p.action.obj?game.wau?.wind(p.action.obj):undefined,vehicle,dodge,fishing:frame?.fish,channels:work?frame?.ch:null,caught:frame?.fish?.id,bend:frame?.ch?.bend,hurt:hurtOf(p),...pose};
  if(game.sharedIsland?.myEmote){
    Object.assign(state,myReaction(game.sharedIsland,scene.calm));
    state.busy=!!(game.casting||fighting||game.playerStun);
  }
  if (!vehicle && prev && gait && !scene.calm && dt>0 && !fighting && !work) {
    const delta=yaw-prev.yaw;
    const bias=clamp(Math.atan2(Math.sin(delta),Math.cos(delta))*15/dt,-.132,.132);
    state.corner=interpolate(prev.corner||0,bias*walk,1-Math.exp(-dt/68));
  }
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
  if(vehicle&&p.alive&&!game.photoMode)headlights(scene,state);
  scene.heroPos=state;
  scene.locations.set(p,state);
}
export function drawHero(scene) {
  const {game,heroPos,figures,view,shadows,overlay}=scene;
  const p=game.photoMode?posedHero(scene,heroPos):heroPos;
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
  if(p.photoFx)poseDetails(scene,p);
  if(p===heroPos)callout(scene,x,z,p);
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

function locals(scene,row) {
  const {game,view,art,instances,figures,shadows,overlay,clock,locations}=scene;
  const {n,x,y,z,scale,pt}=row;
  const d=Math.sqrt(row.range2);
  const isTarget=game.player.target===n||game.worldSelection?.ref===n||game.aim?.foe===n;
  const speaking=n===scene.speaker;
  const focused=scene.conversation?speaking:isTarget||game.hover?.npc===n;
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
  const focus=speaking?game.player:n.allyTarget||n.target;
  if (focus&&!walk) {
    const p=locate(focus,scene.focusPoint??={});
    if (Math.abs(x-p.x)+Math.abs(z-p.z)>.02) yaw=Math.atan2(p.x-x,p.z-z);
  }
  const old=scene.facing.get(n);
  if (old!=null&&!scene.calm) yaw=interpolate(old,yaw,1-Math.exp(-scene.dt/73));
  scene.facing.set(n,yaw);
  // Keep a single gait phase for the actor. Deriving the offset from its
  // current tile restarts the leg, wing and breathing cycles at every step.
  const t=scene.calm&&!walk?0:clock+row.offset;
  const model=speciesFor(n);
  const parts=(boss||n.champion)?partFrame(scene,n):null;
  const calling=n.raidResident&&n.callUntil>game.tickCount;
  const telegraph=!!(n.windup||n.castT>0||n.mech?.type==='cast');
  const moving=walk||swing||hurt||dying||calling||telegraph;
  const essential=speaking||focused||parts||n.arenaGhost||heroAlly&&swing;
  // During a rush the closest attacks go first. The rest still animate
  // using separate ready, call and walking poses in the instance buffer.
  const room=scene.detail<scene.actorBudget&&figures.count<scene.vertexBudget;
  const acting=(telegraph||calling||swing||dying)&&d<13&&(scene.crowd?room:scene.acting<scene.actorBudget);
  if(acting)scene.acting++;
  const detail=essential||acting||(d<(moving||boss?11:6.6)&&room&&
    (boss||hurt||row.attacking||scene.detail<scene.idleBudget));
  if(detail)scene.detail++;
  row.detail=!!detail;
  let w=show,h=show,box,first=-1;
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
      const allyAtRange=heroAlly&&!focused&&!speaking&&scene.renderer.mobileLevel&&d>2.5;
      figures.coarse=essential&&!allyAtRange?0:scene.crowd>1||scene.small||game.lowFx||game.fxTrim||d>4.35?1:0;
      if(!heroAlly)first=figures.count;
      figures.group(x,y,z,yaw,()=>build(figures),s,-hurt*.135,dying*1.35);
      figures.coarse=0;
    } else {
      const family=heroAlly?'worthling':model?.name||model?.key||n.def.family||n.npcId;
      const gait=model?.family||family;
      // Never bake a wind-up, alarm or phase into the resting pose shared
      // by the next member of a flock. Combat states have separate models.
      const key='npc/'+family+'/'+n.def.color+'/'+(n.def.fieldTint||'')+
        (telegraph?'/ready':'')+(calling?'/call':'')+'/'+creaturePhase(n);
      const rate=heroAlly||gait==='wild_boar'?13:gait==='chicken'?18:gait==='guide'?10:14;
      const stride=t*rate*2/Math.PI;
      const phase=stride-Math.floor(stride/4)*4;
      const bob=scene.calm?0:walk?.027*Math.abs(Math.sin(t*rate)):.013*Math.sin(t*3.6);
      const push=scene.calm?0:.156*Math.sin(swing*Math.PI)-.096*hurt;
      const render=(m,time=0,pace=0)=>{
        if(heroAlly)worthling(m,{time,walk:pace});
        else {
          creature(m,model,n,time,pace,0,0,calling);
          if(!pace)rememberCrest(model,m);
        }
      };
      const sample=walk&&!scene.calm&&!telegraph&&!calling&&d<20?(m,a)=>render(m,a/rate,1):null;
      instances.put(key,render,x+push*Math.sin(yaw),y+bob,z+push*Math.cos(yaw),yaw,s,0,0,phase,sample);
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
  const top=box?.top||view.onScreen(x,y+h,z,row.top??={});
  if (!top) return;
  const radius=clamp(Math.max(w,h*.59)*.494,.221,2.62);
  // The actor's weakly held row already owns the foot projection. Reuse
  // the other points too, clearing a boss part selected on the last frame.
  const loc=row.location??={};
  loc.x=x;loc.y=y;loc.z=z;loc.yaw=yaw;loc.w=w;loc.h=h;
  loc.top=top;loc.base=pt;loc.aim=null;
  if(!game.world.country)nightLantern(scene,n,loc);
  if(parts) projectParts(scene,n,parts,loc);
  locations.set(n,loc);
  shadows.at(x,z,radius*1.14,radius*.799,.419);
  if (!n.alive) return;
  const ground=box?.base||pt;
  const drop=box?.base?0:radius*.59*pt.scale;
  const height=Math.max(ground.y+drop-top.y,pt.scale*radius);
  view.hit('npc',n,ground,box?.w||w*pt.scale,height,-drop,row.hit??={});
  if (game.photoMode) return;
  if (focused) scene.ring(x,z,Math.max(.485,radius*1.23),n.attackable?0xf44438:0xffd053,.063);
  else if (firstDayContract(game,n)) scene.ring(x,z,.39,0x75c9b6,.037);
  if (focused||d<7||boss) condition(scene.mesh,n,t,loc,game.tickCount);
  const enemy=n.attackable, quest=!enemy&&questNpcIds(game).has(n.npcId);
  const threat=enemy&&(n.target===game.player||n.windup);
  const damaged=enemy&&n.hp<n.maxHp;
  // A row of distant champions in the mist used to draw across the top of
  // the screen. Keep urgent labels and the player's explicit All setting.
  const mode=labelMode(game);
  const prominent=mode!=='off'&&(boss||n.champion)&&(d<(boss?16:9)||threat||damaged);
  // Smart labels follow the same rules as the painted world. During a
  // conversation, leave combat warnings visible and quiet the market.
  const label=scene.conversation?speaking&&mode!=='off':
    focused||quest||prominent||npcNameVisible(game,n,mode)||mode==='all';
  const background=!speaking&&(compactBystander(game,n,mode)||
    mode==='smart'&&enemy&&game.ui?._battleCardFoe===n&&!threat);
  if ((!background&&label)||damaged||threat||n.stunTicks||calling) {
    const labelAt=heroAlly||n.arenaGhost?top:creatureLabel(scene,row,model,first,top,show);
    overlay.actor(labelAt,n,{
      name:label&&!background?n.name||n.def.name:'',enemy,quest:quest&&!speaking,champion:n.champion,boss,target:focused,
      ratio:enemy&&(focused||damaged||threat||(boss&&!background))?n.hp/n.maxHp:null,
      status:n.stunTicks?'Stunned':calling?'Help!':n.windup?'Winding up':n.raidResident&&n.protectedBy?'Guarded':'',
      priority:focused?11:boss?9:quest?8:n.windup?6:threat?4:2,
    });
  }
}
export function characters(scene) {
  const {game,view}=scene;
  const near=game.viewportNpcs?game.viewportNpcs(...scene.bounds):game.nearbyNpcs();
  scene.acting=scene.detail=0;
  let threats=0;
  // Sort a separate list. The simulation's candidate order is also used
  // by auto-targeting, and must never depend on the camera or quality.
  const {x:px,z:pz}=scene.heroPos;
  const frames=scene.frames3d??=new WeakMap();
  const actors=scene.visibleActors??=[];
  actors.length=0;
  for(const n of near){
    if(n.siegeBuilding||!n.alive&&!(n.deathT>0)||!n.def)continue;
    let row=frames.get(n);
    if(!row){
      row={n,pt:{},offset:((n.x||0)*7+(n.y||0)*5)%13,last:0};
      frames.set(n,row);
    }
    const {x,z}=locate(n,row);
    const scale=row.scale=worldCreatureScale(n.def)*(n.champion?1.1:1);
    if(view.sectors?.outside(x,z,2.14*scale))continue;
    const y=row.y=elevation(game.world,x,z);
    if(!view.inFrame(view.onScreen(x,y,z,row.pt),2.14*scale))continue;
    const dx=x-px,dz=z-pz;
    row.range2=dx*dx+dz*dz;
    const alert=n.windup||n.castT>0||n.mech?.type==='cast'||n.raidResident&&n.callUntil>game.tickCount;
    const attacking=n.target===game.player;
    row.attacking=!!(attacking||n.allyTarget);
    row.warning=row.range2<169&&n.alive&&!!(alert||n.swing>0&&!n.stunTicks);
    if(n.alive&&row.range2<169&&(alert||attacking))threats++;
    // A small bias lets two passing neighbours finish their strides
    // without repeatedly exchanging the last animated-model slot.
    row.priority=row.range2-(n===scene.speaker||n===game.player.target||n===game.aim?.foe?144:0)
      -(row.detail&&scene.now-row.last<125?2.62:0)
      -(attacking||n.allyTarget?38:0)-(alert?72:0)-(n.def.boss?44:0);
    row.last=scene.now;
    actors.push(row);
  }
  crowdBudget(scene,actors.length,threats);
  actors.sort(scene.prioritizeAttacks?byAttack:byDistance);
  // Frame only the scripted conversation. Keep every resident in the
  // simulation and restore the street as soon as the shot ends.
  const story=game.story?.scene && scene.speaker && view.clearSight && !game.photoMode;
  const heroPoint=story && view.onScreen(px,scene.heroPos.y,pz);
  const speakerPoint=story && actors.find(row=>row.n===scene.speaker)?.pt;
  for(const row of actors) {
    if(story && storyBystander(row,scene.speaker,heroPoint,speakerPoint))continue;
    locals(scene,row);
  }
  visiting(scene);
}

function byDistance(a,b){return a.priority-b.priority;}
function byAttack(a,b){return (b.warning-a.warning)||byDistance(a,b);}
