import { LIVE_MODES,liveTiming,liveSkillText } from '../arena/liveCombat.js';
import { VALID_CLASSES,PROFILES,moveKeysFor } from '../arena/rules.js';
import { CLASS_BY_ID } from '../data/classRoster.js';
import { duelSkill } from '../ui/duelSkills.js';
import { room } from './room.js';
import { add,choose,button } from './controls.js';
import { wear,roster } from './lineup.js';
import { intent,restore,readChoice,writeChoice } from './play.js';
import { Contest,teamPaint,teamNames,trackNames } from './duel.js';
import { contestView } from './scoreboard.js';
import { cap } from './duelHud.js';
import { order,symbols } from './sticks.js';
import { contest } from './duelMatch.js';

const types=[
  ['1v1','Duel · 1 vs 1'],
  ['2v2','Partners · 2 vs 2'],
  ['ffa4','Free-for-all · 4'],
];
const levels=[['easy','Easy'],['normal','Normal'],['hard','Hard']];
const lengths=[['180000','3 minutes'],['300000','5 minutes']];
const names=roster.filter(([id])=>VALID_CLASSES.has(id));
const option=(v,rows,fallback)=>rows.some(([id])=>id===v)?v:fallback;
const initial=['pistoler','swordsman','staff_nurse','firefighter'];
const directions=['WASD','Arrow keys','Touch or pad','Touch or pad'];
const plots=Object.entries(trackNames);
const seats=[['auto','Local · Lock on'],['manual','Local · Manual'],['bot','Computer']];

function defaults(host){
  const saved=readChoice('duel');
  const leader=host.ui?.game?.jobClass;
  const classes=initial.map((fallback,i)=>{
    const item=host.ids?.[i]||(!i&&leader!==saved?.leader&&leader)||saved?.classes?.[i];
    return VALID_CLASSES.has(item)?item:fallback;
  });
  const players=initial.map((_,i)=>option(saved?.players?.[i],i?seats:seats.slice(0,2),i>1?'bot':'auto'));
  return {leader,classes,players,mode:option(saved?.mode,types,'1v1'),track:option(saved?.track,plots,'merlion'),
    first:[1,2,3,4].includes(saved?.first)?saved.first:1,
    length:option(saved?.length,lengths,'180000'),difficulty:option(saved?.difficulty,levels,'normal')};
}

function arena(host,camp,state){
  const main=camp.page('setup','Local Arena');
  const touch=matchMedia('(pointer: coarse)');
  const stageBox=add(main,'div','studio');
  const stage=add(stageBox,'div','stage');
  const canvas=add(stage,'canvas');
  canvas.setAttribute('aria-label','Arena lineup');
  const view=contestView(camp,stage,canvas);
  const caption=add(stageBox,'div','caption');
  const desk=add(main,'div','desk');
  const list=add(desk,'div','settings');
  const foot=add(desk,'div','launch');
  const start=button(foot,'Start match',launch,'start');
  let run,raf=0,last=-Infinity;
  function animate(now){
    if(!document.hidden&&now-last>(camp.calm.matches||camp.engine.software?301:65)){
      last=now;
      const sample={...run.live,now:now%90000+10000,
        fighters:run.live.fighters.map(f=>({...f,swing:0,travel:0}))};
      try{view(run,sample,true);}catch(e){camp.fail(e);return;}
    }
    raf=requestAnimationFrame(animate);
  }
  function launch(){
    const clean=run.seats.map(({cls,tag,name,auto,local},i)=>wear(host,{cls,tag,name,auto,local},i));
    writeChoice('duel',state);
    contest(camp,clean,run.config,()=>arena(host,camp,state));
  }
  function pair(a,b,title,values){
    const wrap=add(list,'div','pair');
    for(const [i,key] of [a,b].entries()){
      const box=add(wrap,'div');
      add(box,'small','',title[i]);
      choose(box,title[i],values[i],state[key],value=>{state[key]=value;refresh();});
    }
  }
  function refresh(){
    const focus=intent(list);
    list.replaceChildren();caption.replaceChildren();
    const format=LIVE_MODES[state.mode];
    let players=0,bots=0;
    const lineup=format.teams.map((_,i)=>{
      const cls=state.classes[i],local=state.players[i]!=='bot';
      const tag=local?'P'+(++players):'CPU '+(++bots);
      const name=tag+' · '+CLASS_BY_ID[cls].name;
      return wear(host,{cls,tag,name,local,auto:state.players[i]==='auto'},i);
    });
    run=new Contest(lineup,{mode:state.mode,title:format.name,track:state.track,duration:Number(state.length),
      difficulty:state.difficulty,first:Math.min(players,state.first)-1,seed:Math.floor(Math.random()*0x1000000)});
    last=-Infinity;
    add(caption,'small','',trackNames[state.track]);
    add(caption,'h3','',format.name);
    add(caption,'p','','Hold the centre to score. Stay inside the closing ring. Block with Guard or move as you press it to dodge.');
    add(list,'strong','lead','Same screen · 1–4 local players');
    pair('mode','length',['Mode','Time'],[types,lengths]);
    pair('track','difficulty',['Setting','Computer skill'],[plots,levels]);
    const picks=add(list,'div','actions');
    picks.setAttribute('role','group');
    picks.setAttribute('aria-label','Players on this device');
    function preset(name,next,mode=state.mode){
      const active=mode===state.mode&&lineup.every((p,i)=>p.local===(next[i]!=='bot'));
      const choice=button(picks,name,()=>{state.mode=mode;state.players=next;refresh();});
      choice.setAttribute('aria-label',name);
      choice.setAttribute('aria-pressed',String(active));
    }
    preset('Solo',['auto','bot','bot','bot']);
    preset('Two rivals',['auto','auto','bot','bot']);
    preset('Team up',['auto','bot','auto','bot'],'2v2');
    if(state.mode!=='1v1')preset('Four players',initial.map(()=>'auto'));
    if(players>1)choose(list,'First controller',Array.from({length:players},(_,i)=>[i+1,'First gamepad → P'+(i+1)]),
      Math.min(players,state.first),v=>{state.first=Number(v);refresh();});
    add(list,'p','note','Lock on repeats basic attacks in range. Manual waits for a tap or hold. Move and choose skills yourself in both modes.');
    for(const [i,p] of lineup.entries()){
      const card=add(list,'div','member');
      const team=format.teams[i],seat=run.locals.indexOf(i);
      card.style.setProperty('--seat',teamPaint[team]);
      const header=add(card,'div','member-top');
      add(header,'strong','',p.tag+' · '+teamNames[team]);
      choose(header,'Seat '+(i+1)+' control',i?seats:seats.slice(0,2),state.players[i],v=>{state.players[i]=v;refresh();});
      choose(card,'Seat '+(i+1)+' class',names,p.cls,cls=>{state.classes[i]=cls;refresh();});
      const meta=PROFILES[p.cls];
      add(card,'b','',meta.role+(p.local?' · '+(touch.matches?'Drag to move':directions[seat]):''));
      add(card,'p','',meta.plan);
      const details=add(card,'details');
      add(details,'summary','','Skills & costs');
      for(const key of moveKeysFor(p.cls)){
        const move=duelSkill(p.cls,key),idx=order.indexOf(key);
        const {cooldown,cost}=liveTiming(p.cls,key);
        const input=seat>=0&&!touch.matches?(cap(idx,seat)+' · '):'';
        add(details,'strong','',input+move.name);
        add(details,'small','',cost+' SP · '+(cooldown/1000)+'s cooldown');
        add(details,'p','',liveSkillText(p.cls,key));
      }
      if(meta.B.passive){
        add(details,'strong','','Always riding');
        add(details,'p','',liveSkillText(p.cls,'B'));
      }
    }
    add(list,'h3','','How to play');
    add(list,'p','','Take the centre to score a point each second. Keep inside the closing ring. Points break ties or add to your life in 2 vs 2.');
    add(list,'p','','Drag a skill to preview the hit area and release to cast. Drag back to cancel. Drag Attack towards a rival to switch your lock.');
    add(list,'p','','Guard while moving to dodge, or stay still to block.');
    const guide=add(list,'details');
    guide.open=!touch.matches;
    add(guide,'summary','','Keyboard and gamepad');
    add(guide,'p','note','P1 moves with WASD. P2 uses arrows. Other players can use touch or gamepads. Space or Start pauses the match.');
    for(const [j,label] of ['Hit','First skill','Second skill','Technique','Ultimate','Guard'].entries()){
      const row=add(guide,'div','hint');
      add(row,'kbd','',cap(j,0));add(row,'kbd','',cap(j,1));add(row,'kbd','',symbols[j]);
      add(row,'span','',label);
    }
    add(guide,'p','note','Use the left stick to walk and the right stick to aim. Start gamepads at P3 when P1 and P2 share the keyboard.');
    add(list,'p','note','Your outfit is cosmetic. Local matches leave your Arena rank unchanged.');
    start.textContent='Start · '+players+' local'+(bots?' + '+bots+' CPU':'');
    restore(list,focus);
  }
  camp.leave(()=>cancelAnimationFrame(raf));
  refresh();
  start.focus({preventScroll:true});
  raf=requestAnimationFrame(animate);
}

export function openLocalArena(host){
  const camp=room(host,'local-arena','Local Arena');
  if(!camp)return;
  try{arena(host,camp,defaults(host));}
  catch(error){camp.fail(error);}
}
