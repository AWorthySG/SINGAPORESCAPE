// The only driver of a local encounter. Raid health, attack clocks, targeting,
// shared techniques and interrupts belong to the island room's combat rules.
// The practice driver owns no save, world item, network or reward methods.
import { createRaid, advanceRaid, actRaid } from '../arena/partyBattle.js';
import { raidKit, raidPair } from '../arena/islandRaid.js';
import { CLASS_BY_ID } from '../data/classRoster.js';

export const ACTIONS=['attack','skill','guard','aid'];
export const ROWS=['QWER','UIOP','ASDF','JKL;'];
export const PAD_BUTTONS=[0,2,1,3];
export const OPEN=10000;
const THINK=80;
const ratio=p=>p.hp/p.maxHp;
const guarded=(w,p)=>w?.targets.includes(p.id)&&p.guardUntil>=w.hitsAt;

// A practice partner can only press the same four buttons. It waits for a
// human opener, prioritises revives and saves Breaker for a visible cast.
function partner(raid,p,seat){
  const now=raid.now,w=raid.warning;
  if(now<raid.startsAt||!p.hp)return;
  const kit=raidKit(p.cls),skill=kit.effect;
  const marked=w?.targets.includes(p.id);
  const hazard=marked&&!guarded(w,p);
  const until=marked?w.hitsAt-now:Infinity;
  const ready=id=>now>=p.cd[id];
  const hurt=raid.players.some(ally=>ratio(ally)<.68);
  const fallen=raid.players.some(ally=>!ally.hp);
  const first=raid.link?.until>now&&raid.players.find(ally=>ally.hp&&ally.id===raid.link.id);
  const pair=first&&raidPair(first.cls,p.cls);
  const link=pair&&raid.link.until-now<2170;
  const breakable=w?.breakLeft>0;
  if(fallen){
    if(ready('skill')&&skill==='rescue')return 'skill';
    if(ready('aid'))return 'aid';
  }
  if(hazard&&until<=713+seat*79&&ready('guard'))return 'guard';
  if(ready('skill')&&((skill==='shield'&&w&&w.hitsAt-now<1090&&
    raid.players.some(ally=>ally.hp&&w.targets.includes(ally.id)&&!guarded(w,ally)))||
    (hazard&&skill==='cover'&&until<=1560)||link||breakable))return 'skill';
  if(hurt&&ready('aid'))return 'aid';
  if(ready('skill')&&now-p.cd.skill>765+seat*144&&now>raid.startsAt+1030+seat*196){
    if(skill!=='counter'||p.counterUntil>now||!hazard)return 'skill';
  }
  if(ready('attack'))return 'attack';
}

// Record only transitions. These snapshots are also the source for seeking
// a finished fight. Neither a seek nor a resize can repeat a combat action.
function snapshot(r){
  return {...r,players:r.players.map(p=>({...p,cd:{...p.cd}})),warning:r.warning&&{...r.warning}};
}
function rewind(frames,t){
  let lo=0,hi=frames.length;
  while(hi>lo+1){
    const mid=(lo+hi)>>>1;
    if(frames[mid].now<=t)lo=mid;else hi=mid;
  }
  return {...frames[lo],now:Math.min(t,frames.at(-1).now)};
}

export class Practice {
  constructor(boss,seats) {
    this.seats=seats;
    let human=0,ai=0;
    const roster=seats.map(({cls,perk,local},i)=>{
      const who=local?'P'+(++human):'Ally '+(++ai);
      return {id:'seat'+i,name:who+' · '+CLASS_BY_ID[cls].name,cls,perk};
    });
    this.live=createRaid(boss,roster,OPEN);
    this.locals=seats.flatMap(({local},i)=>local?[i]:[]);
    this.log=[snapshot(this.live)];
    this.notes=[];
    this.orders=new Map();
    this.next=this.live.startsAt+211;
    this.think=seats.map((_,i)=>this.next+129*i);
    this.stats=roster.map(()=>({damage:0,blocks:0,healing:0,revives:0,interrupts:0,links:0,attacks:0,skills:0}));
    this.last=[];
  }
  get finished(){return this.live.status!=='active';}
  get duration(){return this.live.now-OPEN;}
  frame(elapsed){
    return elapsed==null?this.live:rewind(this.log,Math.max(0,elapsed)+OPEN);
  }
  record(){
    const frame=snapshot(this.live);
    if(this.log.at(-1).now===frame.now)this.log[this.log.length-1]=frame;
    else this.log.push(frame);
  }
  note(kind,label,extra={}){
    this.notes.push({kind,label,at:this.live.now,...extra});
  }
  deadline(at){
    const r=this.live,w=r.warning,prior=r.players.map(p=>p.hp);
    advanceRaid(r,at);
    if(w&&w.hitsAt===at&&at<r.endsAt){
      const guardedNames=[];
      r.players.forEach((p,i)=>{
        if(!prior[i]||!w.targets.includes(p.id))return;
        if(guarded(w,p)){
          this.stats[i].blocks++;
          guardedNames.push(p.name.split(' · ')[0]);
        }
      });
      const info=guardedNames.length?'Blocked by '+guardedNames.join(', '):r.event.text;
      this.note('impact',w.name+' · '+info,{key:w.key,targets:w.targets});
    }else if(r.warning)this.note('warning',r.warning.name,{key:r.warning.key});
    this.record();
  }
  run(index,action) {
    const r=this.live,p=r.players[index],s=this.stats[index],w=r.warning;
    const prior=r.players.map(p=>p.hp),combo=r.combo,phase=r.phase;
    const err=actRaid(r,p.id,action,r.now);
    if(err)return err;
    this.last[index]=r.now;
    if(action==='skill'||action==='attack'){
      s.damage+=p.lastValue;
      if(action==='attack')s.attacks++;else s.skills++;
      if(r.hp>0&&w?.breakLeft<=0&&w.breakMax&&!r.warning){
        s.interrupts++;
        this.note('break',p.name+' interrupted '+w.name);
      }
    }
    r.players.forEach((player,k)=>{
      s.healing+=Math.max(0,player.hp-prior[k]);
      if(!prior[k]&&player.hp){
        s.revives++;
        this.note('aid',p.name+' revived '+player.name);
      }
    });
    if(r.combo!==combo){
      const first=r.players.findIndex(q=>q.id===r.combo.from);
      const pair=raidPair(r.players[first].cls,p.cls);
      this.stats[first].links++;s.links++;
      this.note('link',pair.name+' · '+pair.detail,{pair});
    }
    if(r.phase!==phase)this.note('phase','Phase '+r.phase);
    this.record();
    return '';
  }
  issue(local,action,hold=false){
    if(this.finished||!ACTIONS.includes(action))return '';
    const index=this.locals[local],p=this.live.players[index];
    if(!p)return '';
    if(!p.hp)return 'Wait for a revive';
    const remaining=Math.max(this.live.startsAt,p.cd[action])-this.live.now;
    if(remaining>0&&remaining<=175&&!hold){
      this.orders.set(index,{action,at:this.live.now+remaining});
      return '';
    }
    if(hold&&remaining>0)return '';
    if(remaining>0)return this.live.now<this.live.startsAt?'Get ready':'Ready in '+(remaining/1000).toFixed(1)+'s';
    this.orders.delete(index);
    return this.run(index,action);
  }
  advance(elapsed,held=[]){
    const r=this.live,end=OPEN+elapsed;
    while(!this.finished&&r.now<end){
      const when=Math.min(end,this.next,r.nextAt,r.endsAt);
      let at=when;
      for(const wait of this.orders.values())at=Math.min(at,wait.at);
      if(at===r.nextAt||at===r.endsAt)this.deadline(at);
      else advanceRaid(r,at);
      if(this.finished)break;
      for(const [index,order] of this.orders){
        if(order.at>at)continue;
        this.orders.delete(index);
        if(r.players[index].hp)this.run(index,order.action);
      }
      if(at===this.next&&!this.finished){
        this.next+=THINK;
        for(const local of held){
          this.issue(local,'attack',true);
          if(this.finished)break;
        }
        for(let i=0;i<this.seats.length&&!this.finished;i++){
          if(this.seats[i].local||this.think[i]>at)continue;
          this.think[i]=at+167+i*25;
          const action=partner(r,r.players[i],i);
          if(action&&!this.run(i,action))this.think[i]=at+248+i*33;
        }
      }
    }
  }
}
