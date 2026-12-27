// The optional downloadable drill does not keep a save. Its small continuous
// arena still uses Adventure's real profession callbacks. Keep stable identities
// while an enemy moves, but retire each wrapper when that individual respawns.
import { PracticePaths } from './awakening/practice.js';
import { TICK_MS } from '../config.js';
import { CLASS_TECHNIQUES } from '../data/abilities.js';
import { tuitionSubjects } from '../data/jobs/street.js';
import { COMPANION_COMMANDS } from '../data/companionCommands.js';
import { registerJobTactics, jobPosition } from '../game/jobs/index.js';
import { fisherPlaystyle, samuraiPlaystyle } from '../game/counterAndLine.js';
import { marshalPlaystyle, photographerPlaystyle } from '../game/photoAndQueue.js';
import { beginProfessionStrike, professionBlock, professionHit, professionPoints,
  tickProfession, PROFESSION_MAX, PROFESSION_RESOURCE } from '../game/professionCombat.js';

const styles=new Map([['samurai',samuraiPlaystyle],['fisher',fisherPlaystyle],
  ['event_photographer',photographerPlaystyle],['queue_marshal',marshalPlaystyle]]);
registerJobTactics(styles);
const seconds=TICK_MS/1000;
const remaining=(until,now)=>Math.max(0,Math.ceil(((until||0)-now)/seconds));

function fighter(g,e,match,player=false) {
  return {
    e,def:{fixed:e.kind==='dummy',boss:e.kind==='dummy'},champion:!!e.champion,attackable:!player,wounds:{},
    get x() { return Math.round(e.x); },
    get y() { return Math.round(e.z); },
    get moving() { return !!e.walk; },
    get isMoving() { return !!e.walk; },
    get tx() { return this.x+Math.round(Math.sin(e.yaw||0)); },
    get ty() { return this.y+Math.round(Math.cos(e.yaw||0)); },
    get moveDuration() { return TICK_MS; },
    set moveDuration(value) { if (value>TICK_MS) match._slowFoe(this,2); },
    get facing() { return {dx:Math.sin(e.yaw),dy:Math.cos(e.yaw)}; },
    get action() {
      if (!player||!g.target?.enemy) return null;
      return {type:'attack',npc:match.foe(g.target)};
    },
    get target() { return player?match.foe(g.chosen):e.alert||e.kind==='dummy'?match.player:null; },
    get alive() { return (player||e.active)&&e.hp>0; },
    get hp() { return e.hp; },
    set hp(value) { e.hp=Math.max(0,Math.min(e.max,value)); },
    get maxHp() { return e.max; },
    get windup() { return e.swing>0&&e.swing<.65?1:0; },
    get attackCooldown() { return remaining(e.rest,g.time); },
    get stunTicks() { return remaining(e.stunUntil,g.time); },
    get slowTicks() { return remaining(e.slowUntil,g.time); },
    get sunderUntil() { return e.sunderUntil||0; },
  };
}

export class Drill extends PracticePaths {
  constructor(g) {
    super(g);
    this.jobClass=g.job.id;
    this.style=styles.get(this.jobClass);
    this.player=fighter(g,g.player,this,true);
    this.enemies=new Map();
    this.stackBuffs={};
    this.abilityCd={};
    this.subject=tuitionSubjects[0];
    this.order=COMPANION_COMMANDS[0];
    this.crew=[];
    this.chi=0;
    this.rhythm=0;
    this.guardUntil=0;
    this.braceCounter=0;
    this.bus={emit(){}};
    this.skills={combatLevel:()=>99};
    this.world={inBounds:(x,z)=>Math.max(Math.abs(x),Math.abs(z))<=15,isBlocked:(x,z)=>g.blocked(x,z)};
    this.last=-1;
    for (const skill of g.job.skills) Object.defineProperty(this.abilityCd,skill.id,{
      get:()=>remaining(g.cooldowns[skill.id],g.time),
      set:value=>{ g.cooldowns[skill.id]=g.time+Math.max(0,value)*seconds; },
    });
  }
  foe(e) {
    if (!e?.enemy) return null;
    if (!this.enemies.has(e)) this.enemies.set(e,fighter(this.g,e,this));
    return this.enemies.get(e);
  }
  get _castElement() { return this.subject.id; }
  get tickCount() { return Math.floor(this.g.time/seconds); }
  get playMs() { return this.g.time*1000; }
  get braceTicks() { return Math.max(0,this.guardUntil-this.tickCount); }
  set braceTicks(t) { this.guardUntil=this.tickCount+t; }
  _classAbilityTarget() { return this.foe(this.g.chosen); }
  _farAbove() { return false; }
  _stunFoe(n,ticks) {
    if (!n?.alive) return;
    n.e.stunUntil=Math.max(n.e.stunUntil||0,this.g.time+ticks*seconds);
    n.e.swing=0;
  }
  _slowFoe(n,ticks) {
    if (n?.alive) n.e.slowUntil=Math.max(n.e.slowUntil||0,this.g.time+ticks*seconds);
  }
  _applyRider(n,dmg,a) {
    if (!n?.alive) return;
    const {e}=n;
    if (a.sunder) {
      e.sunder=Math.max(e.sunderUntil>this.tickCount?e.sunder:0,a.sunder);
      e.sunderUntil=this.tickCount+10;
    }
    if (a.bleed) this.wound(e,'bleed',dmg*a.bleed,4);
    if (a.holyfire) this.wound(e,'holyfire',dmg*a.holyfire,5);
    if (a.stun) this._stunFoe(n,2*a.stun);
    if (a.slowTicks) this._slowFoe(n,a.slowTicks);
  }
  _applyAttackDot(n,damage) {
    // The island also credits combat XP for these shares. The drill never
    // sends them to a character, so there is no XP to account for here.
    if (n?.alive) this.afterHit+=damage;
    return 0;
  }
  wound(e,kind,power,duration) {
    const list=this.foe(e).wounds[kind]??=[];
    list.push({damage:Math.max(1,Math.round(power)),until:this.playMs+duration*1000});
    if (list.length>3) list.shift();
  }
  bonus(e) {
    const wounds=this.foe(e).wounds;
    let amount=0;
    for (const kind in wounds) for (const w of wounds[kind]) if (w.until>this.playMs) amount+=w.damage;
    return amount;
  }
  nearbyNpcs() { return this.g.entities.filter(e=>e.enemy&&e.active).map(e=>this.foe(e)); }
  combatMode() { return this.g.job.style; }
  maxHp() { return this.g.player.max; }
  attackRange() { return this.g.job.range; }
  classTechniqueAbility() { return CLASS_TECHNIQUES[this.jobClass]; }
  abilityUnlocked() { return true; }
  msg(text) { this.g.emit('notice',text); }
  addHitsplat(n,dmg,{text}={}) { if (n?.e) this.g.emit('float',{e:n.e,text:text||'−'+dmg}); }
  stackBuffUp(id) { return this.stackBuffs[id]?.until>this.tickCount||this.g.buffs[id]?.until>this.g.time; }
  buffMod(key) {
    let value=this.pathBonus(key);
    for (const b of Object.values(this.g.buffs)) if (b.until>this.g.time) value+=b[key]||0;
    return value;
  }
  activate(skill,e) {
    const g=this.g;
    if (skill.lifeCost) g.player.hp=Math.max(1,g.player.hp-Math.ceil(g.player.hp*skill.lifeCost));
    if (skill.guardTicks||skill.guard) this.guard(skill.id,skill.guardTicks||skill.guard,skill.counter);
    if (skill.buff) this.stackBuffs[skill.id]={...skill.buff,until:this.tickCount+skill.ticks};
    this.style?.activate?.(this,skill,this.foe(e));
    if (skill.attack?.smoke) this.smoke={x:g.player.x,z:g.player.z,until:g.time+skill.ticks*seconds};
    if (skill.summon) this.summon(skill.summon);
    this.pathCast(skill,e);
  }
  summon(count) {
    const {player:p,time}=this.g;
    for (let i=0;i<count&&this.crew.length<6;i++) {
      const n=this.crew.length;
      this.crew.push({x:p.x,z:p.z,yaw:p.yaw,swing:0,walk:0,slot:n,ready:time+.2+.14*n});
    }
  }
  cycle() {
    const next=(list,item)=>list[(list.indexOf(item)+1)%list.length];
    if (this.jobClass==='tuition_teacher') {
      this.subject=next(tuitionSubjects,this.subject);
      this.g.emit('notice',this.subject.name+' · '+this.subject.effect);
    } else if (this.jobClass==='merchant') {
      this.order=next(COMPANION_COMMANDS,this.order);
      this.g.emit('notice',this.order.name+' · '+this.order.detail);
    }
  }
  guard(id,ticks,counter=0) {
    this.braceTicks=ticks; this.braceAbility=id; this.braceCounter=counter;
  }
  begin(e,skill) {
    const target=this.foe(e);
    this._instantSkill=!!skill;
    const armed=skill?{...skill.attack,id:skill.id,cls:skill.cls,key:skill.key}:null;
    const prepared=this.style?.prepare?this.style.prepare(this,target,armed):armed;
    const move=beginProfessionStrike(this,target,prepared);
    const bonus=!skill&&this.style?.normalBonus?this.style.normalBonus(this,target):0;
    if (move?.guard) this.guard(skill?.id,move.guard,move.counter);
    return {move,bonus,target,action:this.professionCombat?.strike,drill:this,skill,landed:false};
  }
  land(strike,e,damage) {
    if (strike?.drill!==this||strike.landed||this.foe(e)!==strike.target) return;
    strike.landed=true;
    const {target,move,action,skill}=strike;
    this._instantSkill=!!skill;
    if (this.professionCombat) this.professionCombat.strike=action;
    this.afterHit=0;
    const pull=professionHit(this,target,damage);
    this.style?.land?.(this,target,damage,move);
    if (pull&&target.alive&&!target.def.fixed) {
      const g=this.g,dx=g.player.x-e.x,dz=g.player.z-e.z,d=Math.hypot(dx,dz);
      if (d>1.2&&g.clear(e,g.player,.26)) g.move(e,dx/d,dz/d);
    }
    return this.afterHit;
  }
  block(e,heavy) {
    if (!this.braceTicks) return;
    this.style?.guard?.(this,this.foe(e),this.braceAbility,heavy);
    professionBlock(this,heavy);
  }
  kill(e) { this.style?.kill?.(this,this.foe(e)); }
  tick() {
    const now=this.tickCount;
    if (now===this.last) return;
    this.last=now;
    tickProfession(this);
    this.style?.tick?.(this);
    for (const [key,b] of Object.entries(this.stackBuffs)) {
      if (b.until<=now) delete this.stackBuffs[key];
      else if (key.startsWith('job_')) this.g.buffs[key]={...b,until:b.until*seconds};
    }
    for (const f of this.enemies.values()) for (const k in f.wounds) {
      f.wounds[k]=f.wounds[k].filter(w=>w.until>this.playMs);
      if (!f.wounds[k].length) delete f.wounds[k];
    }
  }
  summary() {
    const foe=this.foe(this.g.chosen);
    const resource=PROFESSION_RESOURCE[this.jobClass];
    const n=professionPoints(this,foe);
    const cue=foe?.alive?this.style?.status?.(this,foe):null;
    return {resource,points:n,max:PROFESSION_MAX,cue,position:foe?jobPosition(this):null,field:this.classField};
  }
}
