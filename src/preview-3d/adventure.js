import { findPath } from '../engine/pathfinding.js';
import { layout } from './town.js';
import { MAX_SP } from '../game/skillTiming.js';
import { jobById } from './classes.js';
import { Drill } from './tactics.js';
import { point, requestSkill, startSwing, advanceSwing, cancelSwing, enemyBlow, tickCombat } from './combat.js';

export const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);
const facing = (a,b) => Math.atan2(b.x-a.x,b.z-a.z);
const spawn = {x:0,z:4};
const cell = v => Math.round(v*2)+32;
const tile = a => ({x:cell(a.x),y:cell(a.z)});
const centre = a => ({x:(a.x-32)*.5,z:(a.y-32)*.5});
const route = [
  ['guide','Meet the guide'],['tree','Gather a log'],['chicken','Defeat a chicken'],
  ['boar','Hunt a wild boar'],['bank','Bank your finds'],
];

// Everything in this short adventure lives in memory. Never open the main
// save or award permanent items for actions in the experimental scene.
export class Adventure {
  constructor(emit=()=>{},classId) {
    const {props,entities,walls}=layout();
    Object.assign(this,{props,entities,walls,emit});
    this.job=jobById(classId)||jobById('swordsman');
    this.weapon=this.job.weapon;
    this.player={...spawn,yaw:0,hp:24,max:24,walk:0,swing:0,dodge:0,hurt:0,
      classId:this.job.id,tool:this.weapon,skillId:null,hitIndex:0,hitCount:1};
    this.sp=MAX_SP; this.cooldowns={}; this.buffs={}; this.combo=null;
    this.queuedSkill=null; this.delayedShots=[];
    this.time=0; this.ready=0; this.rollReady=0;
    this.bank={coins:0,logs:0}; this.bag={coins:0,logs:0}; this.done=new Set();
    this.specialisations=new Map();
    this.shots=[]; this.bursts=[]; this.path=[]; this.target=null;
    this.drill=new Drill(this);
    const grid=new Uint8Array(65*65);
    for (let y=0;y<65;y++) for (let x=0;x<65;x++) grid[y*65+x]=+this.blocked((x-32)/2,(y-32)/2);
    this.grid={width:65,height:65,grid};
  }
  blocked(x,z,pad=.28,ignore=null) {
    if (Math.max(Math.abs(x),Math.abs(z))>15.45) return true;
    return this.walls.some(b=>b!==ignore && Math.abs(x-b.x)<b.w*.5+pad && Math.abs(z-b.z)<b.d*.5+pad);
  }
  clear(a,b,pad=.05,ignore=null) {
    const n=Math.ceil(distance(a,b)*5);
    for (let i=1;i<n;i++) if (this.blocked(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,pad,ignore)) return false;
    return true;
  }
  // Movement is continuous. Use the game's eight-way A* for long approaches
  // around walls, then steer directly once the last segment is clear.
  pathTo(a,b,range) {
    const start=tile(a), goal=tile(b);
    if (Math.max(Math.abs(b.x),Math.abs(b.z))>16) return [];
    const steps=findPath(this.grid,start,goal,{range}).map(centre);
    const last=steps.at(-1) || a;
    if (!range && !this.blocked(b.x,b.z) && this.clear(last,b,.28)) steps.push(point(b));
    if (steps.length && !this.clear(a,steps[0],.28)) steps.unshift(centre(start));
    return steps;
  }
  get practising() { return (this.target || this.chosen)?.kind === 'dummy'; }
  get goal() { return route.find(([kind])=>!this.done.has(kind)); }
  nearest(kind) {
    let result=null, best=Infinity;
    for (const entity of this.entities) {
      if (!entity.active || (kind && entity.kind!==kind)) continue;
      const d=distance(entity,this.player);
      if (d<best) { best=d; result=entity; }
    }
    return result;
  }
  get focus() {
    if (this.target?.active) return this.target;
    if (this.chosen) return this.chosen;
    const nearby=this.nearest();
    if (nearby && distance(this.player,nearby)<2.25) return nearby;
    // At the entrance, the primary action and the gold objective should
    // introduce the same Guide. Explicit selections and close targets win.
    if (!this.done.has('guide')) {
      const guide = this.nearest('guide');
      if (guide && distance(this.player, guide) < 4.25) return guide;
    }
    const foe=this.nearest('chicken'), boar=this.nearest('boar');
    if (!foe || (boar && distance(boar,this.player)<distance(foe,this.player))) return boar;
    return foe;
  }
  objective() {
    if (!this.goal) return this.emit('complete');
    const next=this.nearest(this.goal[0]);
    if (!next) return this.emit('notice','The wildlife will return shortly.');
    this.select(next);
  }
  mark(kind) {
    if (this.done.has(kind)) return;
    this.done.add(kind);
    if (!this.goal) this.emit('complete');
  }
  get chosen() { return this.lastFoe?.active && distance(this.player,this.lastFoe)<12?this.lastFoe:null; }
  stop(keepFoe=false) {
    this.path=[]; this.target=null; this.destination=null; this.queuedSkill=null;
    if (!keepFoe) this.lastFoe=null;
  }
  walkTo(b) {
    if (!b || this.blocked(b.x,b.z)) return this.emit('notice','Choose an open spot on the street.');
    this.stop(true);
    this.path=this.pathTo(this.player,b,0);
    this.destination=this.path.length ? b : null;
  }
  select(e) {
    if (!e?.active) return;
    if (e===this.target) return;
    this.stop();
    this.target=e;
    this.lastFoe=e.enemy?e:null;
    this.repath=0;
    this.emit('notice',e.name);
  }
  changeClass(id) {
    const job=jobById(id);
    if (!job) return false;
    if (job===this.job) return true;
    // Leave airborne projectiles with the class that fired them. Preserve
    // SP, cooldowns, health and the patrol when trying another weapon.
    this.stop();
    this.bursts=this.bursts.filter(b=>b.kind!=='awakening');
    this.job=job; this.weapon=job.weapon;
    this.player.classId=id;
    this.buffs={}; this.combo=null;
    this.drill=new Drill(this);
    cancelSwing(this);
    this.emit('notice',job.name+' · Choose a skill or target');
    return true;
  }
  useSkill(index) { return requestSkill(this,index); }
  practice() {
    const dummy=this.entities.find(e=>e.kind==='dummy');
    this.select(dummy);
    this.emit('practice');
  }
  dodge(move) {
    const p=this.player;
    if (this.time<this.rollReady) return;
    if (Math.hypot(move.x,move.z)>.1) p.yaw=Math.atan2(move.x,move.z);
    else if (this.target?.enemy) p.yaw=facing(this.target,p);
    this.stop(true); cancelSwing(this);
    this.rollReady=this.time+1.75; p.dodge=.001;
    this.drill.pathDodge();
    this.burst(p,'dodge');
  }
  move(actor,dx,dz) {
    if (!this.blocked(actor.x+dx,actor.z)) actor.x+=dx;
    if (!this.blocked(actor.x,actor.z+dz)) actor.z+=dz;
  }
  advance(actor,steps,speed) {
    if (!steps.length) return;
    while (steps.length>1 && this.clear(actor,steps[1],.28)) steps.shift();
    const b=steps[0], d=distance(actor,b);
    if (d<.035) { steps.shift(); return; }
    actor.yaw=facing(actor,b); actor.walk=1;
    const t=Math.min(1,speed/d);
    this.move(actor,(b.x-actor.x)*t,(b.z-actor.z)*t);
    if (distance(actor,b)<.035) steps.shift();
  }
  burst(at,kind) { this.bursts.push({...point(at),kind,t:0}); }
  banking(take) {
    const [from,to]=take?[this.bank,this.bag]:[this.bag,this.bank];
    const count=from.coins+from.logs;
    if (!count) return this.emit('notice',take?'Your vault is empty.':'Your bag is empty.');
    for (const key of ['coins','logs']) { to[key]+=from[key]; from[key]=0; }
    if (!take) this.mark('bank');
    this.emit('notice',take?'Returned to your bag.':'Deposited in the preview vault.');
  }
  inReach(e) {
    const range=e.enemy?this.job.range:e.kind==='tree'?1.8:1.58;
    return distance(this.player,e)<=range && this.clear(this.player,e,.045,e.wall);
  }
  approach(dt) {
    const e=this.target, p=this.player;
    if (!e?.active) { this.stop(); return; }
    if (!this.inReach(e)) {
      if (this.time>=this.repath || !this.path.length) {
        this.path=this.pathTo(p,e,e.kind==='tree'?2:1);
        this.repath=this.time+.35;
      }
      if (!this.path.length) { this.stop(); this.emit('notice','Try approaching from the front.'); return; }
      this.advance(p,this.path,dt*4.3*(this.job.ride?.speed||1));
      return;
    }
    this.path=[];
    p.yaw=facing(p,e);
    if (e.kind==='guide' || e.kind==='bank') {
      this.stop();
      if (e.kind==='guide') {
        p.hp=p.max;
        this.mark('guide');
        if (!this.goal) return;
      }
      this.emit(e.kind);
      return;
    }
    if (this.queuedSkill || this.time>=this.ready) startSwing(this,e);
  }
  hit(e,dmg,critical=false,source=this.drill) {
    if (!e.active) return;
    const tree=e.kind==='tree';
    e.hp=Math.max(0,e.hp-dmg);
    e.hurt=1;
    this.burst(e,tree?'wood':'hit');
    this.emit('float',{e,text:tree?'Chop':'−'+dmg+(critical?'!':'')});
    if (e.kind==='dummy') {
      if (!e.hp) e.hp=e.max;
      e.resetAt=this.time+4;
      return;
    }
    if (e.hp) { if (e.enemy) e.alert=true; return; }
    if (e.enemy && source===this.drill) this.drill.kill(e);
    e.active=false; e.back=this.time+(tree?24:16);
    if (this.target===e) this.stop();
    if (tree) {
      e.direction=Math.atan2(e.x-this.player.x,e.z-this.player.z);
      this.bag.logs++; this.emit('trees');
      this.emit('notice',e.name+' · +1 log');
    } else {
      const loot=e.kind==='boar'?22:5;
      this.bag.coins+=loot; this.burst(e,'gold');
      this.emit('notice',e.name+' · +'+loot+' coins');
    }
    this.mark(e.kind);
  }
  enemy(e,dt) {
    const p=this.player, d=distance(e,p), big=e.kind==='boar';
    e.walk=0;
    if (e.kind==='dummy') {
      if (this.time>e.resetAt) e.hp=e.max;
      return;
    }
    if (e.stunUntil>this.time) return;
    if (e.swing) {
      const prev=e.swing;
      e.swing+=dt/(big?1.12:.84);
      if (prev<.65 && e.swing>=.65 && d<=e.reach && this.clear(e,p)) {
        enemyBlow(this,e,big);
      }
      if (e.swing>=1) { e.swing=0; e.rest=this.time+.75; }
      return;
    }
    if (big && d<3.5 && this.clear(e,p)) e.alert=true;
    if (distance(p,e.home)>10 || d>11) e.alert=false;
    if (e.alert && d<=e.reach-.25 && this.clear(e,p)) {
      e.yaw=facing(e,p);
      if (e.rest<=this.time) e.swing=.001;
      return;
    }
    const dest=e.alert?p:e.home;
    if (distance(e,dest)<.18) return;
    if (this.clear(e,dest,.28)) e.path=[dest];
    else if (!e.path?.length || this.time>=e.repath) {
      e.path=this.pathTo(e,dest,e.alert?1:0);
      e.repath=this.time+.55;
    }
    this.advance(e,e.path,dt*(e.alert?2.6:1.9)*(e.slowUntil>this.time?.53:1));
  }
  tick(dt,move) {
    this.time+=dt;
    const p=this.player;
    p.walk=0; p.hurt=Math.max(0,p.hurt-4*dt);
    tickCombat(this,dt);
    if (this.attack) advanceSwing(this,dt);
    if (!this.attack && !p.dodge && this.queuedSkill && !this.queuedSkill.attack) startSwing(this,this.target);
    if (p.dodge) {
      this.move(p,Math.sin(p.yaw)*dt*6.6,Math.cos(p.yaw)*dt*6.6);
      p.dodge+=dt/.42;
      if (p.dodge>=1) p.dodge=0;
    } else if (Math.hypot(move.x,move.z)>.03) {
      this.stop(true);
      if (!this.attack) p.yaw=Math.atan2(move.x,move.z);
      p.walk=1;
      this.move(p,move.x*dt*4.3*(this.job.ride?.speed||1),move.z*dt*4.3*(this.job.ride?.speed||1));
    } else if (!this.attack) {
      if (this.target) this.approach(dt);
      else if (this.path.length) this.advance(p,this.path,dt*4.3*(this.job.ride?.speed||1));
      if (!this.path.length) this.destination=null;
    }
    for (const e of this.entities) {
      e.hurt=Math.max(0,e.hurt-4*dt);
      if (!e.active && this.time>=e.back) {
        this.drill.enemies.delete(e);
        Object.assign(e,{...e.home,hp:e.max,swing:0,alert:false,active:true,path:[],
          curseUntil:0,slowUntil:0,stunUntil:0,sunderUntil:0,bleedUntil:0});
        if (!e.enemy) this.emit('trees');
      }
      if (e.active && e.enemy) this.enemy(e,dt);
      if (e.kind==='guide') e.yaw=facing(e,p);
    }
    if (!p.hp) {
      Object.assign(p,spawn,{hp:p.max,hurt:0,dodge:0});
      this.stop(); cancelSwing(this);
      this.shots=[]; this.delayedShots=[]; this.buffs={}; this.combo=null;
      this.drill=new Drill(this);
      for (const e of this.entities) if (e.enemy) Object.assign(e,e.home,{alert:false,swing:0,path:[]});
      this.emit('notice','Back in the square · your finds are safe.');
    }
  }
}
