import { TILE } from '../config.js';
import { surfaceAt, MAX_LEVEL, RELIEF_STEP } from '../game/relief.js';
import { Camera, clamp } from '../preview-3d/camera.js';

const step=RELIEF_STEP/TILE;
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
    this.hits=[];
    this.actorPoints=new Map();
    this.tickets=[];
    this.interactions=[];
    this.signs=[];
    this.visitors=[];
  }
  reset() {
    this.angle=0;
    this.tilt=.827;
    this.zoom=13.5;
    this.changed?.();
  }
  orbit(dx,dy) { this.transform(dx,dy,1); }
  magnify(factor) { this.transform(0,0,factor); }
  transform(dx,dy,factor) {
    this.angle=(this.angle-dx*.009)%(Math.PI*2);
    this.tilt=clamp(this.tilt+dy*.006,.38,1.312);
    this.zoom=clamp(this.zoom*factor,5.5,24);
    this.changed();
  }
  update(dt) {
    const {camera,world}=this.game;
    const w=this.width=camera.screenW,h=this.height=camera.screenH;
    const lift=this.game.player.renderCenter().lift||0;
    const x=this.x=camera.cx/TILE,z=this.z=(camera.cy+lift)/TILE;
    const y=elevation(world,x,z);
    this.level=this.world!==world || this.level==null?y:y+(this.level-y)*Math.exp(-dt/120);
    this.world=world;
    const c=Math.cos(this.angle),s=Math.sin(this.angle),u=Math.sin(this.tilt),v=Math.cos(this.tilt);
    this.right=[c,0,-s];
    this.up=[-s*u,v,-c*u];
    this.forward=[-s*v,-u,-c*v];
    const d=this.distance=this.zoom/camera.zoomMul;
    this.focal=Math.min(h*1.018,w*1.47);
    // Keep the character and its movement indicator above the command deck.
    const centre=.49-d*.048;
    this.eye=[x+d*s*v,this.level+centre+d*u,z+d*c*v];
    this.interactions.length=this.tickets.length=this.hits.length=this.visitors.length=this.signs.length=0;
    this.actorPoints.clear();
    this.radius=Math.min(43,Math.ceil(d*1.65+9));
  }
  direction(x,y) {
    const c=Math.cos(this.angle),s=Math.sin(this.angle);
    return {x:x*c+y*s,y:-x*s+y*c};
  }
  // Convert a screen bearing into a bearing on the horizontal playfield.
  // Compensate for foreshortening without changing the joystick's strength.
  aimDirection(x,y) {
    const k=y/Math.sin(this.tilt),d=Math.hypot(x,k)||1;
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
  hit(kind,ref,pt,w,h,rise=0) {
    if (!pt) return;
    const hw=w*.5,hh=h*.5;
    const hit={kind,ref,x:pt.x,y:pt.y-hh-rise,hw,hh,scale:pt.scale};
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
    for(const a of [min[0],max[0]]) for(const b of [min[1],max[1]]) for(const c of [min[2],max[2]]) {
      const p=this.onScreen(a,b,c);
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
      const value=d*.52+Math.min(.16,5/h.scale)+(h.min?.092:0);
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
