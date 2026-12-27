import { arenaVolley } from '../render/skills/arenaFx.js';
import { CLASS_BY_ID } from '../data/classRoster.js';
import { CLASS_TECHNIQUES } from '../data/abilities.js';
import { sampleActiveSkill } from '../render/heroanim.js';
import { squad } from '../world-3d/squad.js';
import { court,courts,marker } from './courts.js';

const clamp=v=>Math.max(0,Math.min(1,v));
const glide=v=>{const t=clamp(v);return t*t*(3-2*t);};
const sn=.399;
const colors=[0xffc052,0x48e4ec,0xfc97e6,0x9ef451];
const preview={};

function formation(n,w,h){
  const aspect=w/h,big=aspect>1.465;
  const size=Math.min(w*.246,h*(big?(n===2?.359:n===1?.389:.296):.247));
  if(big){
    const slots=[
      [[.214,.717]],
      [[.241,.558],[.356,.831]],
      [[.158,.516],[.253,.848],[.431,.631]],
      [[.139,.514],[.35,.49],[.207,.854],[.438,.837]],
    ];
    return {members:slots[n-1],size,foe:[.771,.764],boss:Math.min(h*.624,w*.303)};
  }
  const slots=[
    [[.243,.764]],
    [[.196,.495],[.342,.833]],
    [[.201,.484],[.221,.844],[.576,.842]],
    [[.188,.487],[.18,.828],[.481,.874],[.817,.839]],
  ];
  return {members:slots[n-1],size,foe:[.718,.535],boss:Math.min(h*.412,w*.433)};
}

// Give each actor one computed clip per action. Camera frames retain the
// live equipment and the same release instants used on the island.
function clip(actor,p){
  const action=p.lastAction,cls=CLASS_BY_ID[p.cls];
  const swing=action==='skill'||action==='attack';
  const weapon=actor.kit?.weaponType||cls.weapon;
  const id=action==='skill'?CLASS_TECHNIQUES[p.cls].id:action==='guard'?'brace':
    action==='aid'?'second_wind':null;
  const close=swing&&(cls.style==='melee'||cls.style==='dance');
  const variant=Math.floor(p.lastAt/850)%2;
  const {hits}=sampleActiveSkill(id,.321,{jobClass:p.cls,weapon,dual:!!actor.kit?.dual,variant,strike:swing});
  return {skillId:id,hits,attack:swing,close,
    volley:swing&&!close?arenaVolley(p.cls,weapon,id,actor.spell):null};
}
const clipCache=new WeakMap();
function cached(actor,p){
  let value=clipCache.get(actor);
  if(!value||value.at!==p.lastAt||value.id!==p.lastAction){
    value={at:p.lastAt,id:p.lastAction,visual:clip(actor,p)};
    clipCache.set(actor,value);
  }
  return value.visual;
}
function markAction(run,now,team){
  let incoming=null;
  const reports=[],log=run.log;
  for(let j=log.length-1;j>0;j--){
    const f=log[j];
    if(f.now>now)continue;
    const age=now-f.now;
    if(age>1210)break;
    const old=log[j-1],danger=old.warning?.hitsAt===f.now?old.warning:null;
    if(danger&&!incoming)incoming=danger;
    if(f.hp!==old.hp&&age<870)reports.push({diff:f.hp-old.hp,age,who:-1});
    for(let i=0;i<f.players.length;i++){
      const p=f.players[i],was=old.players[i],lost=was.hp-p.hp;
      if(lost>0)team[i].hurt=Math.max(team[i].hurt,1-age/259);
      if(lost&&age<814)reports.push({diff:-lost,age,who:i});
      if(danger&&was.hp&&danger.targets.includes(p.id)){
        const blocked=was.guardUntil>=f.now;
        if(blocked&&age<875)reports.push({label:'Block',age,who:i});
        if(age<=420&&(!team[i].threat||team[i].threat.dt< -550))team[i].threat={key:danger.key,dt:age,blocked};
      }
    }
  }
  return {incoming,reports};
}
export function formationFrame(run,r,w,h,time,calm=false){
  const {bossId,players,now,warning}=r;
  const layout=formation(players.length,w,h);
  const x=layout.foe[0]*w,y=layout.foe[1]*h,boss=layout.boss;
  const ticks=warning?clamp((warning.hitsAt-now)/(warning.hitsAt-warning.startedAt)):0;
  const team=players.map((p,i)=>{
    const actor=run.seats[i],delay=now-p.lastAt;
    const age=delay/(p.lastAction==='skill'?693:565);
    const startX=layout.members[i][0]*w,startY=layout.members[i][1]*h;
    const active=p.hp&&p.lastAt&&age<1&&!calm;
    const move=active?cached(actor,p):null;
    const walking=move?.close?glide(age/.323)*glide((1-age)/.346):0;
    const mount=['bus_captain','grab_driver'].includes(p.cls);
    const target=warning?.targets.includes(p.id),guard=p.guardUntil>=now&&p.hp>0;
    const reach=boss*.296+layout.size*(mount?.469:.356);
    const approachX=x-reach+.064*boss*(i%2);
    const approachY=y+boss*.071+(i-(players.length-1)*.5)*layout.size*.197;
    const px=startX+(approachX-startX)*walking,py=startY+(approachY-startY)*walking;
    const angle=Math.atan2(x-px,(y-py)/sn);
    const focus=active?glide(age/.196)*glide((1-age)/.214):0;
    return {x:px,y:py,home:[startX,startY],size:layout.size,kit:actor.kit,visitor:p.id,classId:p.cls,guard,
      marked:!!target,covered:!!target&&p.guardUntil>=warning.hitsAt,down:!p.hp,walk:Math.sin(walking*Math.PI),
      facing:angle*(.573+.427*focus),hurt:0,ammo:actor.ammo,roundId:actor.roundId,
      threat:target?{key:warning.key,dt:now-warning.hitsAt,blocked:guard&&p.guardUntil>=warning.hitsAt}:null,
      ...(move||{}),u:active?age:0};
  });
  const {incoming,reports}=markAction(run,now,team);
  const last=reports.find(p=>p.who===-1&&p.diff<0);
  const moment=warning?.hitsAt??incoming?.hitsAt;
  const attack=!moment?0:clamp((now-moment+271)/559);
  const combo=r.combo&&now-r.combo.at<920?{...r.combo,elapsed:(now-r.combo.at)/920}:null;
  return {time,width:w,height:h,calm,team,ticks,combo,reports,
    foe:{id:bossId,x,y,size:boss,hp:r.hp,maxHp:r.maxHp,phase:r.phase,windup:!!warning,
      attack:attack<1?attack:0,hurt:last?clamp(1-last.age/268):0}};
}

export function staging(m,subject){
  const {width:w,height:h,foe:f,time,calm}=subject;
  const unit=Math.max(13,h/9,w/31);
  const point=(x,y)=>[(x-w/2)/unit,(y-h/2)/(sn*unit)];
  court(m,f.id,w/unit,h/(sn*unit),time,calm);
  const dye=courts[f.id];
  marker(m,dye,...point(f.x,f.y),.591*f.size/unit,f.windup?0xff6955:0xffe8b3,f.windup?subject.ticks:null);
  subject.team.forEach((a,i)=>{
    const tone=a.guard?0x68efff:a.marked?0xee4f57:colors[i];
    marker(m,dye,...point(...a.home),.461*a.size/unit,tone,a.marked?subject.ticks:null,a.guard);
    if(Math.hypot(a.x-a.home[0],a.y-a.home[1])>a.size*.507){
      const [x,z]=point(a.x,a.y);
      m.ellipsoid(x,.018,z,a.size/unit*.336,.012,a.size/unit*.31,dye.shade,12,3);
    }
  });
  return squad(preview,m,subject,time,w,h);
}
