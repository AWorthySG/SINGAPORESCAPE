// A shared-screen host for Live Arena. It supplies exactly one stick and
// button edge per seat per simulation step. Geometry, hit resolution, class
// resources and the score all remain in liveCombat.
import { advanceLiveMatch,canLiveCast,createLiveMatch,MATCH_STEP,liveFocus,liveAim,liveDashEnd } from '../arena/liveCombat.js';
import { idleInput } from '../arena/liveInput.js';
import { basicTarget,lockedSkillAim } from '../arena/liveLock.js';
import { createBotPad,practiceInput } from '../arena/livePractice.js';
import { moveKeysFor } from '../arena/rules.js';
import { duelSkill } from '../ui/duelSkills.js';
import { OPEN } from './practice.js';

export const trackNames={merlion:'Waterfront green',night_safari_tiger:'Night garden',mangrove_hydra:'Mangrove court'};
export const teamNames=['Jade','Peach','Gold','Lilac'];
export const teamDye=[0x68f4c1,0xff795d,0xffdf58,0xc9a0ff];
export const teamPaint=teamDye.map(n=>'#'+n.toString(16).padStart(6,'0'));
const known=new Set(['Z','X','C','T','B','G']);
const unit=(x,y)=>{
  const d=Math.hypot(x,y);
  return d>.0001?{ax:x/d,ay:y/d}:null;
};

export function guide(state,seat,key,aim){
  const shape=liveAim(state,seat,key,aim);
  return {...shape,...aim,dash:liveDashEnd(state,seat,key,shape.travel,aim),key};
}

function capture(s,seats) {
  // Projectiles, events and casts are retained after the simulation takes
  // its next step. Only store recent event references in each keyframe.
  const fighters=s.fighters.map((f,i)=>({...f,cd:{...f.cd},cast:f.cast&&{...f.cast},
    lock:seats[i].lock,travel:seats[i].travel,swing:seats[i].swing,shot:seats[i].shot}));
  return {...s,fighters,points:s.points.slice(),events:s.events.filter(e=>e.at>s.now-1300),
    projectiles:s.projectiles.map(p=>({...p}))};
}
export class Contest {
  constructor(lineup,config){
    this.seats=lineup.map((p,i)=>({...p,skills:Object.fromEntries(moveKeysFor(p.cls).map(k=>[k,duelSkill(p.cls,k)])),
      pad:p.local?null:createBotPad(i,config.seed+4967*i),lock:null,order:null,travel:0,shot:null,swing:0,
      score:{damage:0,guards:0,healed:0,skills:0,tags:0}}));
    this.config=config;
    this.locals=this.seats.flatMap((s,i)=>s.local?[i]:[]);
    this.live=createLiveMatch(this.seats.map(p=>p.cls),OPEN,{map:'court',mode:config.mode,duration:config.duration});
    // Solo sides are announced with the same tag as their fighter.
    // A team with two seats needs its shared colour name.
    this.sides=teamNames.map((name,team)=>{
      const members=this.live.fighters.filter(f=>f.team===team);
      return members.length===1?this.seats[members[0].seat].tag:name;
    });
    this.marks=[];
    this.index=0;
    this.frames=[capture(this.live,this.seats)];
  }
  get done(){return this.live.winner!==null;}
  get duration(){return this.live.now-OPEN;}
  tap(seat,key,aim=null,opponent=null){
    const s=this.live,p=this.seats[seat],f=s.fighters[seat];
    if(!p?.local||this.done||!(f.hp>0)||!known.has(key)||!p.skills[key])return;
    if(s.now+200<s.start)return;
    if(key==='Z'&&opponent!==null)p.lock=opponent;
    const queued=p.order;
    if(queued&&queued.key==='G'&&key!=='G')return;
    p.order={key,aim,opponent:aim?null:opponent??p.lock,until:s.now+200};
  }
  release(){for(const p of this.seats)p.order=null;}
  localInput(i,stick){
    const s=this.live,p=this.seats[i],f=s.fighters[i],t=s.now+MATCH_STEP;
    const input=idleInput();
    if(t<s.start||!f.hp)return input;
    const {x,y,aim,hold,held,auto}=stick;
    input.x=x;input.y=y;
    const target=basicTarget(s,i,t,p.lock);
    p.lock=target?.seat??null;
    const rival=liveFocus(s,i);
    const toward=rival&&unit(rival.x-f.x,rival.y-f.y);
    const normal=target||toward||unit(x,y);
    const order=p.order;
    if(order&&order.until<t)p.order=null;
    if(p.order&&canLiveCast(f,order.key,t)){
      p.order=null;
      const current=order.opponent!=null&&lockedSkillAim(s,i,order.key,order.opponent);
      const dir=order.aim||current||normal;
      // A dragged basic attack that lost its selected target must not
      // silently redirect to a different fighter.
      if(!order.aim&&order.key==='Z'&&order.opponent!=null&&!current)return input;
      Object.assign(input,dir&&{ax:dir.ax,ay:dir.ay},{key:order.key});
    }else{
      const dir=aim||normal;
      if(dir){input.ax=dir.ax;input.ay=dir.ay;}
      if((hold||auto)&&!held&&!p.order&&target&&canLiveCast(f,'Z',t))input.key='Z';
    }
    return input;
  }
  mark(at,label,kind='impact'){this.marks.push({at:Math.max(0,at-OPEN-1460),label,kind});}
  record(){
    const s=this.live,previous=this.frames.at(-1);
    for(const [i,f] of s.fighters.entries()){
      const p=this.seats[i],old=previous.fighters[i];
      p.travel+=Math.min(17,Math.hypot(f.x-old.x,f.y-old.y));
      if(f.outAt&&!old.outAt)this.mark(s.now,p.name+' knocked out','phase');
      if(f.cast&&f.cast.start!==old.cast?.start){
        p.swing++;
        if(f.cast.projectile)p.shot={cast:f.cast,swing:p.swing};
        if(f.cast.key==='B')this.mark(s.now,p.name+' · '+p.skills.B.name,'link');
      }
    }
    if(!previous.ring&&s.ring)this.mark(s.now,'Ring closing','break');
    if(previous.holder!==s.holder&&s.holder>=0&&s.holder!=null&&
        (!this.controlAt||s.now-this.controlAt>16000)){
      this.mark(s.now,this.sides[s.holder]+' took the centre','aid');this.controlAt=s.now;
    }
    for(const e of s.events){
      if(e.id<=this.index)continue;
      this.index=e.id;
      const actor=this.seats[e.seat];
      if(!actor)continue;
      const stat=actor.score;
      if(e.type==='hit'||e.type==='burn'){
        stat.damage+=e.damage||0;
        if(e.damage)stat.tags++;
        if(e.blocked&&this.seats[e.target])this.seats[e.target].score.guards++;
      }
      if(e.type==='heal')stat.healed+=e.heal;
      if(e.type==='cast'&&!['G','Z'].includes(e.key))stat.skills++;
    }
    this.frames.push(capture(s,this.seats));
  }
  advance(ms,inputs){
    const s=this.live,end=OPEN+ms;
    while(!this.done&&s.now+MATCH_STEP<=end){
      const now=s.now+MATCH_STEP;
      const controls=this.seats.map((p,i)=>p.local?this.localInput(i,inputs(i)):
        practiceInput(s,i,now,{pad:p.pad,difficulty:this.config.difficulty}));
      advanceLiveMatch(s,controls,now);
      this.record();
    }
  }
  frame(ms,replay=false){
    const k=Math.min(this.frames.length-1,Math.floor(Math.max(0,ms)/MATCH_STEP));
    const s=this.frames[k],prev=this.frames[Math.max(0,k-1)];
    const u=Math.max(0,Math.min(1,(ms+OPEN-s.now)/MATCH_STEP));
    // Blend feet between confirmed positions. A hold preview remains
    // immediate and uses the latest confirmed contact geometry.
    return {...s,now:OPEN+ms,fighters:s.fighters.map((f,i)=>{
      const a=prev.fighters[i];
      const x=f.x*u+a.x*(1-u),y=f.y*u+a.y*(1-u);
      const p=this.seats[i];
      const held=!replay&&p.local&&p.preview;
      return {...f,x,y,guide:held&&f.hp?guide(s,i,held.key,held.aim):null,
        travel:f.travel*u+a.travel*(1-u)};
    })};
  }
}
