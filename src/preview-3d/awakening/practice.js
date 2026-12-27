// Map the continuous drill to the same ordered casts, tick windows, stat
// modifiers and once-per-finisher signatures used by the full island.
import { TICK_MS } from '../../config.js';
import { MAX_SP } from '../../game/skillTiming.js';
import { AWAKENINGS } from '../../data/awakenings.js';
import { advanceAwakening, awakeningCue, readAwakening, resetAwakening, selectedPath } from '../../game/awakenings.js';
import { signatureCondition, signatureRewards, signatureHit, signatureDefence } from '../../game/awakeningSignatures.js';

const seconds=TICK_MS/1000;

// No permanent special or faith meter on the loan weapons. As with ordinary
// combo rewards, convert those two signature payouts to usable skill points.
export const practiceReward=path=>signatureRewards(path).replace('+12% special energy','+12 SP').replace('Gain 10% Faith','Gain 10 SP');
export const practiceCondition=path=>signatureCondition(path).replace('a boss or champion','the training target or a champion');

export class PracticePaths {
  constructor(g){
    this.g=g;
    this.skipPresentation=true;
    this._sorcererCurses=new WeakMap();
    this.awakening=readAwakening(g.specialisations?.get(g.job.id),g.job.id);
  }
  get path(){return selectedPath(this);}
  get danceRhythm(){return this.rhythm;}
  set danceRhythm(n){this.rhythm=n;}
  get specEnergy(){return this.g.sp;}
  set specEnergy(n){this.g.sp=Math.min(MAX_SP,n);}
  gainFaith(f){this.g.sp=Math.min(MAX_SP,this.g.sp+Math.round(f*100));}
  alliedNpcs(){return this.crew.map(()=>({alive:true,follower:true}));}
  abilityActive(id){return this.stackBuffUp(id);}
  shadowCloneActive(){return this.buffMod('mirror')>0;}
  ninjaConcealed(){
    const {player:p,time}=this.g;
    return this.smoke?.until>time&&Math.hypot(p.x-this.smoke.x,p.z-this.smoke.z)<=3;
  }
  specialise(path) {
    if(path===this.path)return;
    if(path&&AWAKENINGS[this.jobClass]?.[path.path]!==path)return;
    const g=this.g;
    resetAwakening(this);
    this.awakening=path?readAwakening({...this.awakening,cls:path.cls,path:path.path},path.cls):null;
    if(this.awakening)g.specialisations.set(this.jobClass,this.awakening);
    else g.specialisations.delete(this.jobClass);
    g.bursts=g.bursts.filter(e=>e.kind!=='awakening');
    g.emit('notice',path?path.name+' · '+path.talent:'Class practice');
  }
  pathCue(){
    const path=this.path,cue=path&&awakeningCue(this,path);
    if(!cue)return null;
    const step=this.g.job.skills.find(a=>a.key===cue.key);
    const active=cue.stage==='active'||cue.stage==='enhanced';
    const hint=active?path.finisher:path.name;
    const boost=active&&step?'Amplify · ':'';
    const next=step?boost+step.slot+' '+step.name:cue.stage==='enhanced'?'Amplified':'';
    const left=cue.ticks?' · '+Math.ceil(cue.ticks*seconds)+'s':'';
    return {key:cue.key,text:hint+' · '+next+left};
  }
  pathBonus(key) {
    const b=this.stackBuffs.awakening;
    return (this.path?.passive[key]||0)+(b?.until>this.tickCount?b[key]||0:0);
  }
  pathCast(skill,target){
    const path=this.path;
    if(!path)return;
    const g=this.g,was=this.stackBuffs.awakening;
    advanceAwakening(this,skill,this.foe(target));
    const b=this.stackBuffs.awakening;
    if(!b||was===b)return;
    const end=target?.enemy&&skill.attack&&path.path!==2?{x:target.x,z:target.z}:null;
    g.bursts.push({kind:'awakening',cls:path.cls,path:path.path,ultimate:b.enhanced,
      c:parseInt(path.colour.slice(1),16),t:0,end});
    g.emit('notice',path.finisher+' · '+(b.enhanced?path.enhancedEffect:path.effect));
  }
  _perkSplash(n,damage){
    const g=this.g,e=n.e;
    let d=3.001,other;
    for(const npc of g.entities) {
      if(npc===e||!npc.enemy||!npc.active)continue;
      const range=Math.hypot(npc.x-e.x,npc.z-e.z);
      if(range<d&&g.clear(e,npc)){other=npc;d=range;}
    }
    if(other)g.hit(other,damage,false,this);
  }
  pathHit(e,hit,damage) {
    const s=this.awakeningSignature;
    if(!s||s.spent||!(this.stackBuffs.awakening?.until>this.tickCount))return damage;
    const n=this.foe(e);
    if(e.curseUntil>this.g.time)this._sorcererCurses.set(n,{until:Math.ceil(e.curseUntil/seconds)});
    this._instantSkill=!!hit.skill;
    this._classStrike=hit.skill?{ab:hit.skill}:null;
    this._hand=hit.hitIndex%2?'off':'main';
    const result=signatureHit(this,n,damage,hit.critical);
    this._classStrike=null;
    if(s.spent)this.g.emit('notice',s.path.name+' · '+practiceReward(s.path));
    return result;
  }
  pathDefence(amount){return signatureDefence(this,amount);}
  pathDodge(){
    if(this.awakeningSignature)this.awakeningSignature.dodged=true;
  }
}
