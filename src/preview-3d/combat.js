import { shadowPoint } from './models/company.js';
import { TICK_MS, ACTIVE_SKILL_DAMAGE_MULT } from '../config.js';
import { AOE_TILES, EXECUTE_BELOW } from '../data/abilities.js';
import { MAX_SP, SP_REGEN } from '../game/skillTiming.js';
import { critMultiplier, CRIT_MULT, MEGA_CRIT_MULT, MEGA_CRIT_CHANCE } from '../game/combat.js';
import { chain, updateCombo } from './combos.js';

const seconds=TICK_MS/1000;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const facing=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
export const point=({x,z})=>({x,z});

function mod(g,key) {
  return g.drill.buffMod(key);
}

function heal(g,amount) {
  const p=g.player;
  if (!(amount>0) || !p.hp || p.hp>=p.max) return;
  const gain=Math.min(p.max-p.hp,Math.max(1,Math.round(amount)));
  p.hp+=gain;
  g.emit('float',{e:p,text:'+'+gain});
}

function effect(g,at,action,phase) {
  g.bursts.push({...point(at),kind:'skill',classId:action.classId,skillId:action.skillId,
    hitIndex:action.hitIndex,hitCount:action.hitCount,yaw:action.from?.yaw??g.player.yaw,t:0,phase});
}

function nearby(g,centre,radius,exclude) {
  return g.entities.filter(e=>e.active && e.enemy && e!==exclude && distance(e,centre)<=radius
    && g.clear(centre,e)).sort((a,b)=>distance(a,centre)-distance(b,centre));
}

export function requestSkill(g,index) {
  const skill=g.job.skills[index];
  if (!skill || !g.player.hp) return false;
  if (skill.kind==='passive') {
    g.emit('notice',skill.name+' · Always active');
    return false;
  }
  const wait=g.cooldowns[skill.id]-g.time;
  if (wait>0) {
    g.emit('notice',skill.name+' · '+wait.toFixed(1)+'s left');
    return false;
  }
  if (g.sp<skill.costSP) {
    g.emit('notice','Recover '+Math.ceil(skill.costSP-g.sp)+' more SP for '+skill.name);
    return false;
  }
  if (skill.attack && !g.target?.enemy) {
    const foe=g.chosen || nearby(g,g.player,12)[0] || g.nearest('chicken') || g.nearest('boar');
    if (!foe) { g.emit('notice','Choose a foe or a practice target.'); return false; }
    g.select(foe);
  }
  // A last-second guard or heal protects immediately even mid-swing.
  // Its shield or recovery effect overlays the existing weapon pose.
  if (!skill.attack && g.attack) {
    activate(g,{skill,e:g.target,skillId:skill.id,classId:g.job.id});
    return true;
  }
  // One intentional input can buffer behind a basic attack, never replace
  // its contact frame. Pay when the action starts, after any approach.
  g.queuedSkill=skill;
  if (!g.attack && !g.player.dodge && (!skill.attack || g.inReach(g.target))) startSwing(g,g.target);
  return true;
}

function activate(g,a) {
  const {skill,e}=a;
  g.queuedSkill=null;
  g.sp=Math.max(0,g.sp-skill.costSP);
  g.cooldowns[skill.id]=g.time+skill.cooldown;
  g.emit('notice',skill.name);
  chain(g,skill,e?.enemy?e:null);
  g.drill.activate(skill,e);
  if (skill.rhythm) g.drill.rhythm=skill.rhythm;
  if (skill.healFrac) heal(g,g.player.max*skill.healFrac);
  const guard=skill.guardTicks||skill.guard;
  if (guard || skill.buff) {
    g.buffs[skill.id]={name:skill.name,...skill.buff,
      until:g.time+seconds*(guard||skill.ticks),
      ...(guard?{guard:true,thorns:skill.counter||0}:{})};
  }
  effect(g,g.player,a,'cast');
}

function swingTime(job,skill,count) {
  if (!skill) return job.seconds;
  if (!skill.attack) return .36;
  if (skill.id==='bullet_hell') return .155;
  if (count>1) return job.id==='archer' ? .42 : .24;
  return skill.key==='B' ? .88 : Math.min(.88,job.seconds+.08);
}

export function startSwing(g,e) {
  const p=g.player, job=g.job, skill=g.queuedSkill;
  const chop=e?.kind==='tree' && !skill;
  const prepared=e?.enemy && (!skill || skill.attack)?g.drill.begin(e,skill):null;
  const strike=prepared?.move;
  const rain=skill?.id==='arrow_rain';
  const paired=['rogue','pistoler','ninja','monk','brawler','corsair'].includes(job.id);
  let count=1;
  if (skill && !rain) count=(strike?.hits||1)+(skill.id==='quickdraw'?1:0);
  else if (!skill && !chop && paired) count=2;
  const a=g.attack={e,skill,prepared,skillId:skill?.id||null,job,classId:job.id,hit:false,
    execute:!!strike?.execute && e.hp<e.max*EXECUTE_BELOW,
    index:0,count,tool:chop?'axe':job.weapon};
  if (e && (e.enemy || chop)) p.yaw=facing(p,e);
  if (skill) activate(g,a);
  const speed=skill||chop?1:1+mod(g,'haste')/100;
  a.length=chop ? .71 : Math.max(.14,swingTime(job,skill,count)/speed);
  a.cast=skill?.cast||0;
  p.tool=a.tool; p.swing=.001;
  p.skillId=a.skillId; p.hitIndex=0; p.hitCount=count;
  // The recovery belongs to the weapon. A skill finishing before the next
  // basic attack is ready must not bring that attack forward.
  g.ready=Math.max(g.ready,g.time+a.cast+count*a.length+.1/speed);
}

export function cancelSwing(g) {
  Object.assign(g.player,{swing:0,skillId:null,hitIndex:0,hitCount:1,tool:g.weapon});
  g.attack=null;
}

export function advanceSwing(g,dt) {
  const p=g.player, a=g.attack, e=a.e;
  if (a.cast>0) {
    a.cast=Math.max(0,a.cast-dt);
    p.swing=.001+.26*(1-a.cast/a.skill.cast);
    if (!a.cast) p.swing=.26;
    return;
  }
  p.swing+=dt/a.length;
  if (!a.hit && p.swing>=.53) {
    a.hit=true;
    if (a.tool==='axe') {
      if (e.active && g.inReach(e)) g.hit(e,1);
    } else if ((!a.skill || a.skill.attack) && e?.active && g.inReach(e)) {
      p.yaw=facing(p,e);
      release(g,a);
    }
  }
  if (p.swing<1) return;
  if (++a.index<a.count && e.active) {
    p.swing-=1;
    p.hitIndex=a.index;
    a.hit=false;
    p.yaw=facing(p,e);
  } else cancelSwing(g);
}

function launch(g,a,to,index,delay=0) {
  const {job,skillId}=a, d=distance(a.from,to);
  let length=.09+d/23;
  if (skillId==='arrow_rain') length=.49;
  else if (skillId==='wizard_meteor') length=.67;
  else if (skillId==='chaos_storm') length=.46;
  else if (job.id==='pistoler'||job.id==='sniper') length=.084+d/48;
  else if (job.style==='magic') length=.15+d/17;
  const shot={...a,to,hitIndex:index,t:0,length,at:g.time+delay};
  if (delay) g.delayedShots.push(shot);
  else g.shots.push(shot);
}

function release(g,a) {
  const {e,job,skill,skillId,prepared}=a, strike=prepared?.move;
  const chance=mod(g,'crit');
  const critical=strike?.crit || (chance>0 && Math.random()<chance);
  const tier=critical&&Math.random()<MEGA_CRIT_CHANCE?MEGA_CRIT_MULT:CRIT_MULT;
  const crit=critical?critMultiplier(tier,chance,mod(g,'critDmg')):1;
  // Standard training gear keeps skill damage comparable between weapons.
  // Retain the world per-hit power, finisher floor and off-hand behaviour.
  const base=strike?5*(strike.dmgMul??1)*(strike.postRollMult??1)*ACTIVE_SKILL_DAMAGE_MULT:job.damage;
  const reach=job.id==='sniper'?1+Math.min(.3,distance(g.player,e)*.03):1;
  const ride=job.ride;
  const run=ride?.firstHit&&e.hp===e.max ? 1+ride.firstHit : ride?.execute&&e.hp<=ride.execute*e.max ? 2:1;
  const mastery=1+.03*g.drill.chi+.05*g.drill.rhythm+(prepared?.bonus||0);
  const hit={job,classId:job.id,skillId,skill,critical,hitIndex:a.index,hitCount:skillId==='arrow_rain'?strike.hits:a.count,prepared,
    from:{...point(g.player),yaw:g.player.yaw},power:base*crit*reach*run*mastery*(1+mod(g,'dmg'))*(a.execute?2:1),
    leech:mod(g,'lifesteal')+(job.id==='paladin'?.15:job.id==='priest'?.08:0),
    pierce:mod(g,'pierce')+(strike?.pierce||0)};
  if (job.style==='melee' || job.style==='dance') {
    impact(g,{...hit,to:e});
    return;
  }
  if (skillId==='arrow_rain') {
    const centre={...point(e),kind:e.kind};
    for (let i=0;i<strike.hits;i++) launch(g,{...hit,primary:e},centre,i,.13*i);
  } else if (skillId==='wizard_meteor'||skillId==='chaos_storm') {
    launch(g,{...hit,primary:e},{...point(e),kind:e.kind},0);
  } else {
    launch(g,hit,e,a.index);
    if (job.id==='ninja'&&mod(g,'mirror')) {
      launch(g,{...hit,from:shadowPoint(g.player),secondary:true,copy:true},e,a.index,.07);
    }
    if (job.id==='merchant'&&Math.random()<.25) g.drill.summon(1);
    if (job.id==='archer') {
      for (const other of nearby(g,e,AOE_TILES,e).filter(n=>g.clear(g.player,n)).slice(0,2)) {
        launch(g,{...hit,secondary:true},other,a.index);
      }
    }
  }
}

function spread(g,e) {
  if (e.curseUntil>g.time && !e.spread) {
    e.spread=true;
    for (const other of nearby(g,e,AOE_TILES,e).slice(0,3)) {
      if (other.curseUntil>=e.curseUntil) continue;
      other.curseUntil=e.curseUntil;
      other.spread=true;
      g.emit('float',{e:other,text:'Hex'});
    }
  }
}

function strikeFoe(g,hit,e,primary,scale) {
  const drill=hit.prepared?.drill||hit.crew;
  const strike=hit.copy?null:hit.prepared?.move;
  const soul=hit.skillId==='soul_siphon' && e.curseUntil>g.time;
  const armour=e.kind==='boar' ? .18 : e.kind==='dummy' ? .22 : 0;
  const defence=1-Math.max(0,armour-hit.pierce/100);
  const sunder=e.sunderUntil>g.drill.tickCount?1+e.sunder:1;
  const value=hit.power*scale*(soul?1.25:1)*defence*sunder;
  let damage=Math.max(1,Math.round(value+(!hit.copy&&drill===g.drill?drill.bonus(e):0)));
  if (hit.skillId==='hex') { e.curseUntil=g.time+6; e.spread=false; }
  if (primary && drill===g.drill && !hit.crew) damage=drill.pathHit(e,hit,damage);
  if ((hit.skillId==='chaos_storm' && primary) || damage>=e.hp) spread(g,e);
  // Released projectiles retain their original damage and class, but cannot
  // grant a new class the previous one's healing after a switch.
  let extra=0;
  if (primary && drill===g.drill && !hit.crew) {
    heal(g,Math.min(damage,e.hp)*(hit.leech+(soul ? .75 : strike?.lifesteal||0)));
    if (strike && hit.hitIndex===0) drill._applyRider(drill.foe(e),damage,strike);
    if (hit.classId==='monk') {
      if (++drill.chi>=10) { heal(g,g.player.max*.05); drill.chi=5; }
    }
    if (hit.classId==='brawler') drill.wound(e,'claw',damage*.05,4);
    if (hit.classId==='dancer') drill.rhythm=Math.min(5,drill.rhythm+1);
    extra=drill.land(hit.prepared,e,damage)||0;
  }
  g.hit(e,damage+extra,hit.critical,drill);
}

function pierced(g,hit) {
  const {from,to}=hit, d=distance(from,to);
  if (d<.01) return [];
  const x=(to.x-from.x)/d, z=(to.z-from.z)/d;
  const reach=hit.skillId==='collateral'?10:5;
  return nearby(g,to,reach,to).filter(e=>{
    const dx=e.x-to.x,dz=e.z-to.z;
    return dx*x+dz*z>0 && Math.abs(dx*z-dz*x)<.68;
  });
}

function bounce(g,hit,limit,share) {
  const path=hit.visited||new Set();
  if (path.size>=limit) return;
  path.add(hit.to);
  const next=nearby(g,hit.to,3,hit.to).find(e=>!path.has(e));
  if (!next) return;
  launch(g,{...hit,from:point(hit.to),secondary:true,direct:true,
    visited:path,power:hit.power*share},next,hit.hitIndex);
}

function impact(g,hit) {
  const {to,skill,skillId,classId}=hit;
  const move=hit.prepared?.move;
  // A launched area attack still lands on the paving if the target fell.
  const area=move?.aoe||skill?.aoe;
  if (to.active===false && !area) return;
  if (skill && !hit.secondary) effect(g,to,hit,'hit');
  const victims=new Map();
  if (to.active) victims.set(to,1);
  const primary=hit.primary||to;
  if (area) for (const e of nearby(g,move?.smoke?hit.from:to,area)) victims.set(e,1);
  if (classId==='merchant') {
    for (const e of nearby(g,to,2,to)) {
      if (!victims.has(e) && (!hit.protect || e.alert)) victims.set(e,.48);
    }
  }
  if (classId==='ninja'&&!area) bounce(g,hit,2,.65);
  if (move?.chain) bounce(g,hit,move.chain,.6);
  if (move?.sweep || hit.job.ride?.ram || ['halberdier','gladiator','berserker','juggernaut'].includes(classId)) {
    const range=hit.job.range;
    for (const e of nearby(g,hit.from,range,to)) {
      if (victims.has(e)) continue;
      const angle=facing(hit.from,e)-hit.from.yaw;
      if (move?.sweep || Math.cos(angle)>0) victims.set(e,move?.sweep?1:.5*(move?.cleave||1));
    }
  }
  if (classId==='ranger' || classId==='sniper') {
    const line=pierced(g,hit);
    for (const e of line) victims.set(e,1);
    if (line.length) g.bursts.push({kind:'pierce',...point(to),yaw:facing(hit.from,to),
      reach:distance(to,line.at(-1)),classId,t:0});
  }
  if (skillId==='arcane_power') {
    victims.set(to,1.6);
    for (const e of nearby(g,to,2,to).slice(0,3)) victims.set(e,.6);
  }
  for (const [e,scale] of victims) {
    if (e.active) strikeFoe(g,hit,e,!hit.secondary && e===primary,scale);
  }
}

// The practice contract is local to the square. Orders use the real command
// names, and direct attacks and splash both respect Defend.
function companions(g,dt) {
  const {crew,order}=g.drill;
  if (!crew.length) return;
  const p=g.player,cmd=order.id;
  const enemies=cmd==='aggressive'||cmd==='defend'?nearby(g,p,8).filter(e=>cmd!=='defend'||e.alert):[];
  const focus=cmd==='focus'&&g.chosen&&distance(p,g.chosen)<=8?g.chosen:null;
  for (const c of crew) {
    const side=c.slot%2?1:-1;
    const angle=p.yaw+Math.PI+side*(.62+.42*Math.floor(c.slot/2));
    const d=1.08+.28*Math.floor(c.slot/2);
    const dest={x:p.x+Math.sin(angle)*d,z:p.z+Math.cos(angle)*d};
    const here=g.blocked(dest.x,dest.z)||!g.clear(p,dest,.26)?p:dest;
    const dist=distance(c,here);
    c.walk=0;
    if (dist>4 || !g.clear(p,c,.15)) Object.assign(c,point(here));
    else if (dist>.14) {
      const step=Math.min(dist,dt*5.2);
      c.yaw=facing(c,here); c.walk=1;
      g.move(c,Math.sin(c.yaw)*step,Math.cos(c.yaw)*step);
    }
    const foe=focus||enemies[c.slot%enemies.length];
    if (foe && g.clear(c,foe)) {
      c.yaw=facing(c,foe);
      if (g.time>=c.ready&&!c.swing) c.swing=.001;
      if (c.swing>0&&c.swing<.53&&c.swing+dt/.54>=.53) {
        launch(g,{job:g.job,classId:'merchant',crew:g.drill,secondary:true,
          protect:cmd==='defend',power:g.job.damage*.25*(1+mod(g,'dmg')),
          pierce:mod(g,'pierce'),leech:0,from:{...point(c),scale:.58,yaw:c.yaw}},foe,0);
        c.ready=g.time+1.15/(1+mod(g,'haste')/100);
      }
    }
    if (c.swing && (c.swing+=dt/.54)>=1) c.swing=0;
  }
}

export function enemyBlow(g,e,heavy) {
  const p=g.player, {smoke}=g.drill;
  const outside=smoke?.until>g.time && distance(p,smoke)>3;
  const dodge=Math.max(0,mod(g,'dodge')-(outside?.6:0))*(heavy ? .5 : 1);
  if (p.dodge || (dodge>0 && Math.random()<dodge)) {
    g.drill.pathDodge();
    g.emit('float',{e:p,text:'Dodged!'});
    return;
  }
  g.drill.block(e,heavy);
  const raw=(heavy?7:2)*(e.slowUntil>g.time?.72:1);
  const reflected=mod(g,'thorns')+(g.drill.braceTicks&&!mod(g,'guard')?g.drill.braceCounter:0);
  const resistance=Math.min(.85,mod(g,'reduce'));
  const damage=g.drill.pathDefence(Math.max(1,Math.round(raw*(1-resistance)*(g.drill.braceTicks||mod(g,'guard') ? .5 : 1))));
  p.hp=Math.max(0,p.hp-damage); p.hurt=1;
  g.emit('float',{e:p,text:'−'+damage});
  g.burst(p,'hit');
  if (reflected>0) {
    const amount=Math.max(1,Math.round(raw*reflected));
    if (amount>=e.hp) spread(g,e);
    g.hit(e,amount);
  }
}

export function tickCombat(g,dt) {
  g.sp=Math.min(MAX_SP,g.sp+dt*SP_REGEN);
  for (const id in g.buffs) if (g.buffs[id].until<=g.time) delete g.buffs[id];
  g.drill.tick();
  companions(g,dt);
  updateCombo(g);
  for (let i=g.delayedShots.length-1;i>=0;i--) {
    if (g.delayedShots[i].at<=g.time) g.shots.push(...g.delayedShots.splice(i,1));
  }
  // Resolve arrivals in release order. New ricochets start next frame.
  for (const shot of g.shots.slice()) {
    shot.t+=dt/shot.length;
    if (shot.t>=1) impact(g,shot);
  }
  if (g.shots.length) g.shots=g.shots.filter(shot=>shot.t<1);
  g.bursts=g.bursts.filter(b=>(b.t+=dt/(b.kind==='awakening'?1.05:b.kind==='skill'?.55:.4))<1);
}
