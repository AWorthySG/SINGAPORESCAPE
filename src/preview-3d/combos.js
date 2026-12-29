import { TICK_MS } from '../config.js';
import { CLASSIC_COMBOS } from '../data/classicCombos.js';
import { PROFESSION_COMBOS } from '../data/professionCombos.js';
import { MANUAL_COMBO_MS, prize } from '../data/comboRewards.js';
import { MAX_SP } from '../game/skillTiming.js';

export const conditions={quick:'within 2s',moved:'after moving',still:'while standing still',near:'within 2 m',far:'from 3 m away',
  wounded:'against a foe at half life or less',healthy:'with at least 75% life',hurt:'with 60% life or less',
  danger:'during a wind-up',guard:'while guarding',same:'on the same target',switch:'after switching targets'};

const windowSeconds=MANUAL_COMBO_MS/1000;
export const moves={...CLASSIC_COMBOS,...PROFESSION_COMBOS};
const codeFor=(job,key)=>job.skills.find(skill=>skill.code===key);

function boosted(g,s,e,trigger) {
  const p=g.player, distance=e?Math.hypot(e.x-p.x,e.z-p.z):Infinity;
  switch (trigger) {
    case 'quick': return g.time-s.at<=2;
    case 'moved': return s.moved;
    case 'still': return !s.moved;
    case 'near': return distance<=2;
    case 'far': return e && distance>=3;
    case 'wounded': return e && e.hp<=e.max*.5;
    case 'hurt': return p.hp<=p.max*.6;
    case 'healthy': return p.hp>=p.max*.75;
    case 'danger': return e?.swing>0 && e.swing<.65;
    case 'guard': return Object.values(g.buffs).some(b=>b.guard);
    case 'same': return e && e===s.foe;
    case 'switch': return e && s.foe && e!==s.foe;
    default: return false;
  }
}

function reward(g,name,type,rank,opener) {
  // Training weapons have no special-attack meter. Pay those links in SP.
  const {stat,amount,ticks,sp,text}=prize(type==='special'?'focus':type,rank);
  if (stat) {
    const value=stat==='pierce'||stat==='haste'?amount:amount/100;
    g.buffs[rank?'manualFinish':'manualLink']={name,until:g.time+ticks*TICK_MS/1000,[stat]:value};
  }
  if (type==='mend') {
    const p=g.player;
    const hp=Math.min(p.max-p.hp,Math.max(1,Math.round(p.max*amount/100)));
    p.hp+=hp;
    if (hp) g.emit('float',{e:p,text:'+'+hp});
  }
  if (type==='recycle') {
    const id=codeFor(g.job,opener).id;
    g.cooldowns[id]=Math.max(0,(g.cooldowns[id]||0)-amount*TICK_MS/1000);
  }
  g.sp=Math.min(MAX_SP,g.sp+sp);
  g.emit('notice',(rank===2?'★ ':'')+name+' · '+text);
}

export function updateCombo(g) {
  const s=g.combo;
  if (!s) return;
  if (g.time>=s.until) g.combo=null;
  else if (Math.hypot(g.player.x-s.x,g.player.z-s.z)>=.75) s.moved=true;
}

// Open the next window only on an actual activation, never on a queued
// command, additional projectile or extra off-hand strike.
export function chain(g,skill,foe) {
  const key=skill.code;
  if (key==='V') return;
  const {job,time,player:p}=g, s=g.combo;
  const open=(label,keys,data)=>({
    label, at:time, until:time+windowSeconds, foe, x:p.x,z:p.z,
    next:keys.map(k=>codeFor(job,k).id), ...data,
  });
  let previous;
  if (s?.row) {
    const row=s.row;
    for (const i of [2,6]) if (key===row[i]) {
      const strong=boosted(g,s,foe,row[i+3]);
      reward(g,row[i+1],row[i+2],strong?2:1,row[0][0]);
      g.combo=null;
      if (!strong) return;
      previous=row;
    }
  } else if (s) {
    const row=s.routes.find(route=>route[0][1]===key);
    if (row) {
      const keys=[row[2],row[6]];
      const finish=keys.map(k=>codeFor(job,k).slot).join(' or ');
      reward(g,'Finish with '+finish,row[1],0,row[0][0]);
      g.combo=open('Finish',keys,{row});
      return;
    }
  }
  const routes=moves[job.id].filter(r=>r!==previous && r[0][0]===key);
  g.combo=routes.length?open('Chain',routes.map(r=>r[0][1]),{routes}):null;
}

// Recommend an available route, not a fixed slot. A passive ride, an empty
// SP bar or a cooldown left from an earlier drill must never get a gold rim.
export function practiceOpener(g) {
  if (!g.practising || g.queuedSkill || g.combo?.until > g.time || !g.player.hp) return null;
  for (const [keys] of moves[g.job.id]) {
    const skill = codeFor(g.job, keys[0]);
    if (skill && skill.kind !== 'passive' && g.sp >= skill.costSP && !(g.cooldowns[skill.id] > g.time)) return skill;
  }
  return null;
}
