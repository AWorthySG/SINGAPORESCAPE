import { followRoute, lookAt } from './follow.js';
import { CameraSectors } from './sectors.js';
import { Sightline } from './sightline.js';
import { introCurve } from '../game/cinematics.js';
import { motionOK, shakeAllowed } from '../render/juice.js';
import { TILE } from '../config.js';
import { surfaceAt, MAX_LEVEL, RELIEF_STEP } from '../game/relief.js';
import { Camera, clamp } from '../preview-3d/camera.js';

const step=RELIEF_STEP/TILE;
const angles={explore:[.706,12.9],street:[.274,7.36],follow:[.391,6.323],battle:[1.014,15.6]};
const tau=Math.PI*2;
function clean(n,fallback) { return Number.isFinite(n)?n:fallback; }
export function elevation(world,x,z) {
  return surfaceAt(world.relief,x*TILE,z*TILE)*step;
}

// The engine stays in world pixels and map rows point south. Only this
// boundary converts to WebGL units: +X east, +Y up, +Z south, one unit a tile.
export class IslandView extends Camera {
  constructor(game,changed) {
    super();
    this.game=game;
    this.changed=changed;
    this.sectors=new CameraSectors();
    this.sight=new Sightline();
    this.clearSight=true;
    this.hits=[];
    this.actorPoints=new Map();
    this.tickets=[];
    this.interactions=[];
    this.signs=[];
    this.visitors=[];
  }
  reset() {
    this.angle=0;
    this.preset('explore');
  }
  preset(name) {
    if (!Object.hasOwn(angles,name)) return;
    this.mode=name;
    this.freeLook=0;
    if(name==='follow'&&this.game)this.angle=lookAt(this,'route');
    [this.tilt,this.zoom]=angles[name];
    this.trackX=this.trackZ=this.trackZoom=0;
    this.changed?.();
  }
  align(subject) {
    this.angle=lookAt(this,subject)%tau;
    this.freeLook=3670;
    this.changed?.();
  }
  snapshot() {
    const {angle,tilt,zoom,mode}=this;
    return {angle,tilt,zoom,mode,clearSight:this.clearSight};
  }
  restore(state) {
    if(!state||!Object.hasOwn(angles,state.mode))return;
    const {angle,tilt,zoom,mode}=state;
    this.mode=mode;
    this.freeLook=0;
    this.clearSight=state.clearSight!==false;
    this.angle=clean(angle,0)%tau;
    this.tilt=clamp(clean(tilt,angles[mode][0]),.26,1.312);
    this.zoom=clamp(clean(zoom,angles[mode][1]),5.5,24);
    this.trackX=this.trackZ=this.trackZoom=0;
    this.changed?.();
  }
  // Ease the lens outward for long weapons. This adjustment preserves
  // the bearing selected by the player or by the Follow preset.
  frameBattle(dt,x,z,w,h) {
    const game=this.game;
    if ((this.mode!=='battle'&&this.mode!=='follow')||game.photoMode||!motionOK(game)||game.story?.scene||game.cine?.held) {
      this.trackX=this.trackZ=this.trackZoom=0; return;
    }
    if (game.aim) return;
    const foe=game.player.target;
    const p=foe?.alive&&foe.renderCenter?.();
    let dx=0,dz=0,out=0;
    if(p) {
      const a=p.x/TILE-x,b=(p.y+(p.lift||0))/TILE-z;
      const dist=Math.hypot(a,b);
      if (dist<18) {
        const follow=this.mode==='follow';
        const portion=follow?Math.min(.19,1.47/Math.max(.01,dist)):Math.min(.367,2.7/Math.max(.01,dist));
        dx=portion*a; dz=portion*b;
        const broad=foe.def?.boss||foe.siegeBuilding;
        const across=Math.abs(a*Math.cos(this.angle)-b*Math.sin(this.angle));
        const along=a*Math.sin(this.angle)+b*Math.cos(this.angle);
        const demand=(follow?Math.max(dist*.86,along*2.161,across*1.918*Math.min(h/w,1.4)):
          Math.max(dist*1.69,across*1.98*Math.min(h/w,1.4)))+(broad?4.96:1.74);
        out=clamp(demand-this.zoom,0,Math.min(7.2,24-this.zoom));
      }
    }
    const k=1-Math.exp(-dt/(p?232:360));
    this.trackX+=k*(dx-this.trackX);
    this.trackZ+=k*(dz-this.trackZ);
    this.trackZoom+=k*(out-this.trackZoom);
  }
  orbit(dx,dy) { this.transform(dx,dy,1); }
  magnify(factor) { this.transform(0,0,factor); }
  transform(dx,dy,factor) {
    if(dx||dy)this.freeLook=3260;
    this.angle=(this.angle-dx*.009)%(Math.PI*2);
    this.tilt=clamp(this.tilt+dy*.006,this.game.photoMode?.1:.26,1.312);
    this.zoom=clamp(this.zoom*factor,this.game.photoMode?3.42:5.5,24);
    this.changed();
  }
  update(dt) {
    const {camera,world}=this.game;
    const w=this.width=camera.screenW,h=this.height=camera.screenH;
    const lift=this.game.player.renderCenter().lift||0;
    const cx=camera.cx/TILE,cz=(camera.cy+lift)/TILE;
    if (this.world!==world||Math.hypot(cx-this.x,cz-this.z)>9)
      this.trackX=this.trackZ=this.trackZoom=0;
    if(this.mode==='follow'&&motionOK(this.game))followRoute(this,dt);
    this.frameBattle(dt,cx,cz,w,h);
    const x=this.x=cx+this.trackX,z=this.z=cz+this.trackZ;
    const y=elevation(world,x,z);
    this.level=this.world!==world || this.level==null?y:y+(this.level-y)*Math.exp(-dt/120);
    this.world=world;
    // Use the story's existing pan clock and halfway point. Keep both
    // actors visible in portrait orientation and never rotate movement.
    const story=this.game.story,intro=this.game.cine?.intro;
    const subject=story?.focusedSpeaker||intro?.npc;
    let shot=0,range=0,bearing=this.angle;
    if(subject&&!this.game.photoMode&&!this.game.aim&&motionOK(this.game)){
      const origin=this.game.player.renderCenter(),end=subject.renderCenter();
      const a=(origin.x-end.x)/TILE,b=(origin.y-end.y)/TILE;
      shot=story?.focusedSpeaker?story.scene.pan:introCurve(intro.t).pan*.575;
      // Give the two speakers separate silhouettes. Only lean the current
      // shot, never the player's saved orbit or the direction of movement.
      if (story?.focusedSpeaker && a*a+b*b>.01) {
        const side=a*Math.cos(this.angle)-b*Math.sin(this.angle);
        const depth=a*Math.sin(this.angle)+b*Math.cos(this.angle);
        const turn=Math.atan2(depth,Math.abs(side))*(side<0?1:-1);
        bearing+=clamp(turn,-.36,.36)*shot;
      }
      const across=Math.abs(a*Math.cos(bearing)-b*Math.sin(bearing));
      range=Math.max((intro?6.7:4.46)+.961*Math.hypot(a,b),(across+(intro?4.622:2.669))*Math.min(h/w,1.66)*1.23);
      if (story?.focusedSpeaker && story.monumentFocus) range+=1.85*story.monumentFocus;
    }
    // Limit the pitch change in an already close street view.
    const pitch=this.pitch=this.tilt+(clamp(this.tilt,.385,.59)-this.tilt)*shot;
    const c=Math.cos(bearing),s=Math.sin(bearing),u=Math.sin(pitch),v=Math.cos(pitch);
    this.right=[c,0,-s];
    this.up=[-s*u,v,-c*u];
    this.forward=[-s*v,-u,-c*v];
    const standard=(this.zoom+this.trackZoom)/camera.zoomMul;
    const d=this.distance=standard+(clamp(range,standard*.486,24)-standard)*shot;
    // The world lens changes the field of view at a fixed eye position.
    // Both GPU projection and the inverse rays for taps use this focal length.
    // Keep the postcard camera and scripted close-ups independently framed.
    const lens=this.game.photoMode?1:1+((camera.lensZoom||1)-1)*(1-shot);
    this.focal=Math.min(h*1.018,w*1.47)*lens;
    // Keep the character and its movement indicator above the command deck.
    const low=clamp((.649-pitch)/.388,0,1);
    const natural=.49-d*.048+low*(.372+d*.104);
    const centre=this.game.photoMode?.803:natural+(.484-natural)*shot;
    this.eye=[x+d*s*v,this.level+centre+d*u,z+d*c*v];
    // Shift the eye, not the finished canvas. Picking, health bars and
    // ground warnings then follow the same brief recoil as the weapon.
    const g=this.game;
    if(g.shakeT>0&&g.shakeDur>0&&!g.photoMode&&!g.aim&&shakeAllowed(g)) {
      const amp=Math.min(4.5,g.shakeMag)*(g.shakeT/g.shakeDur)**2*d/this.focal;
      const a=Math.sin(g.playMs*.11)*amp,b=Math.cos(g.playMs*.137)*amp;
      for(let i=0;i<3;i++)this.eye[i]+=this.right[i]*a+this.up[i]*b;
    }
    this.sectors.update(this);
    this.interactions.length=this.tickets.length=this.hits.length=this.visitors.length=this.signs.length=0;
    this.actorPoints.clear();
    // Include newly visible streets when widening the lens, without
    // increasing the existing tile budget or losing targets on close-ups.
    this.radius=Math.min(43,Math.ceil(d*1.65/Math.min(1,lens)+9));
  }
  direction(x,y) {
    const c=Math.cos(this.angle),s=Math.sin(this.angle);
    return {x:x*c+y*s,y:-x*s+y*c};
  }
  // Convert a screen bearing into a bearing on the horizontal playfield.
  // Compensate for foreshortening without changing the joystick's strength.
  aimDirection(x,y) {
    const k=y/Math.sin(this.pitch||this.tilt),d=Math.hypot(x,k)||1;
    return this.direction(x/d,k/d);
  }
  actorPoint(actor) {
    const projected=this.actorPoints.get(actor);
    if (projected) return projected;
    const c=actor.renderCenter();
    const p=this.project(c.x/TILE,(c.y+(c.lift||0))/TILE,.6);
    return p||{x:-1e5,y:-1e5};
  }
  project(x,z,lift=0) { return this.onScreen(x,elevation(this.game.world,x,z)+lift,z); }
  inFrame(pt,pad=1) {
    if (!pt) return false;
    const r=pad*pt.scale;
    return pt.x>=-r && pt.x<this.width+r && pt.y>=-r && pt.y<this.height+r;
  }
  worldToScreen(x,y) {
    const pt=this.project(x/TILE,y/TILE);
    return pt || {x:-1e5,y:-1e5};
  }
  // Walk the ray out from the eye. Refine the first contact on slopes.
  screenToWorld(sx,sy) {
    const a=(sx-this.width/2)/this.focal,b=(this.height/2-sy)/this.focal;
    const [dx,dy,dz]=this.forward.map((v,i)=>v+a*this.right[i]+b*this.up[i]);
    const [ox,oy,oz]=this.eye;
    const invalid={x:-TILE,y:-TILE};
    if (dy>=-.003) return invalid;
    const far=-oy/dy;
    const at=t=>({x:(ox+dx*t)*TILE,y:(oz+dz*t)*TILE});
    const world=this.game.world;
    const result=t=>Math.hypot(ox+dx*t-this.x,oz+dz*t-this.z)>this.radius+4?invalid:at(t);
    if (!world.relief) return result(far);
    let near=Math.max(.09,(oy-(MAX_LEVEL+1)*step)/-dy);
    const above=t=>oy+dy*t>elevation(world,ox+dx*t,oz+dz*t);
    const stride=Math.max(.16,(far-near)/44);
    for (let t=near;t<far;t+=stride) {
      if (above(t)) { near=t; continue; }
      let end=t;
      for (let i=0;i<9;i++) {
        const mid=(near+end)*.5;
        if (above(mid)) near=mid;
        else end=mid;
      }
      return result(end);
    }
    return result(far);
  }
  hit(kind,ref,pt,w,h,rise=0,hit={}) {
    if (!pt) return;
    const hw=w*.5,hh=h*.5;
    hit.kind=kind;hit.ref=ref;hit.x=pt.x;hit.y=pt.y-hh-rise;
    hit.hw=hw;hit.hh=hh;hit.scale=pt.scale;
    this.hits.push(hit);
    const actor=kind==='npc'?ref:ref.siege?.target;
    if (actor) this.actorPoints.set(actor,hit);
  }
  // Tall lots and their names can cover the doorway at the opposite
  // bearing. Project all eight corners for the pointer bounds, then clip
  // the actual pointer ray so empty corners remain walkable.
  building(ref,x,y,z,w,h,d) {
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity,scale=0;
    const min=[x-w*.5,y,z-d*.5],max=[x+w*.5,y+h,z+d*.5];
    // Only the bounding box survives. Project all eight corners through
    // one scratch point, including when a whole street is attackable.
    const corner=this.corner??={};
    for(let i=0;i<8;i++) {
      const p=this.onScreen(i&4?max[0]:min[0],i&2?max[1]:min[1],i&1?max[2]:min[2],corner);
      if(!p)continue;
      left=Math.min(left,p.x);right=Math.max(right,p.x);
      top=Math.min(top,p.y);bottom=Math.max(bottom,p.y);
      scale=Math.max(scale,p.scale);
    }
    if(!scale)return;
    const hit={kind:'obj',ref,x:(left+right)/2,y:(top+bottom)/2,hw:(right-left)/2,
      hh:(bottom-top)/2,scale,min,max};
    this.hits.push(hit);
    if(ref.siege?.target)this.actorPoints.set(ref.siege.target,hit);
  }
  intersects(hit,x,y,slop) {
    const a=(x-this.width/2)/this.focal,b=(this.height/2-y)/this.focal;
    const pad=slop/hit.scale;
    let near=.01,far=Infinity;
    for(let i=0;i<3;i++) {
      const dir=this.forward[i]+a*this.right[i]+b*this.up[i],eye=this.eye[i];
      const lo=hit.min[i]-pad-eye,hi=hit.max[i]+pad-eye;
      if(Math.abs(dir)<.000001) {
        if(lo>0||hi<0)return false;
        continue;
      }
      near=Math.max(near,(dir>0?lo:hi)/dir);
      far=Math.min(far,(dir>0?hi:lo)/dir);
      if(near>far)return false;
    }
    return true;
  }
  pick(x,y,contacts) {
    let best=null,score=Infinity;
    for (const h of this.hits) {
      if (h.kind==='npc' && (!h.ref.alive || h.ref.ally || h.ref.temporaryAlly)) continue;
      if (h.kind==='obj' && (h.ref.depleted || (!h.ref.def.verb&&!h.ref.siege?.active))) continue;
      const dx=Math.abs(h.x-x),dy=Math.abs(h.y-y),r=contacts?22:6;
      const hw=Math.max(r,h.hw+2),hh=Math.max(r,h.hh+2);
      if (dx>hw || dy>hh) continue;
      const d=Math.hypot(dx/hw,dy/hh);
      if (h.min?!this.intersects(h,x,y,contacts?9:2):d>1.18) continue;
      // Preserve the ability to pick a person at the door of a large lot.
      const through=h.kind==='obj'&&this.sight.through(h.ref,x,y);
      const value=d*.52+Math.min(.16,5/h.scale)+(h.min?.092:0)+(through?1:0);
      const hit={kind:h.kind,ref:h.ref,score:value};
      if (contacts && h.kind!=='loot') contacts.push(hit);
      if (value<score && h.kind!=='loot') { best=hit; score=value; }
    }
    return best;
  }
  activityAt(x,y,mouse) {
    const action=this.match(this.interactions,x,y);
    if(!action)return false;
    const {game}=this,{ref,kind}=action;
    if(game.world!==this.world||game.aim)return false;
    if(kind==='obj') {
      if(!ref.depleted&&game.world.objectAt(ref.x,ref.y)===ref&&game.fishSchools?.at(ref)){
        game.worldSelection={kind,ref,at:game.playMs};
        game.updateHover();
        game.ui?.haptics?.play('press');
      }
      return true;
    }
    // Use exactly the same local pathfinding, movement settings and cost
    // limits as a ground tap. Never spend a ferry fare on a marker.
    if(kind==='dig'){
      const {clue,player}=game;
      if(game.world.country||!clue||clue.spots[clue.step]!==ref)return true;
      if(Math.max(Math.abs(player.x-ref.x),Math.abs(player.y-ref.y))>1)game.walkOnTap(ref.x,ref.y,mouse);
      else{
        const i=game.inventory.slots.findIndex(row=>row?.id===clue.item);
        if(i>=0)game.readClue(i);
        else game.msg('Carry the matching clue scroll in your bag to dig.','system');
      }
      return true;
    }
    if(kind==='walk')game.walkOnTap(ref.x,ref.y,mouse);
    return true;
  }
  serveAt(x,y) {
    if(!this.tickets.length)return false;
    const order=this.match(this.tickets,x,y);
    if(!order)return false;
    const h=this.game.hawker;
    // An auto-serve or timeout can remove a ticket between frames.
    // Never serve the new occupant of its old queue position.
    const index=h?.queue.indexOf(order)??-1;
    if(index>=0&&h.isOpen()&&this.game._isReached(h.obj,true))h.serve(index);
    return true;
  }
  match(rows,x,y,slop=0) {
    let picked=null,best=Infinity;
    for (const row of rows) {
      const dx=Math.abs(row.x-x),dy=Math.abs(row.y-y);
      if (dx>row.w*.5+slop || dy>row.h*.5+slop) continue;
      if (dx+dy<best) { best=dx+dy; picked=row.ref; }
    }
    return picked;
  }
}
