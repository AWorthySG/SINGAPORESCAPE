import { CLASS_BY_ID } from '../data/classRoster.js';
import { partners } from '../arena/teamViews.js';
import { RAID_BOSSES,raidPair,raidKit } from '../arena/islandRaid.js';
import { RELICS,LOOT } from '../arena/islandLoot.js';
import { room,courtView } from './room.js';
import { add,button,choose } from './controls.js';
import { Practice,ROWS } from './practice.js';
import { battle } from './game.js';
import { readChoice,writeChoice,intent,restore } from './play.js';
import { wear,validClass,roster } from './lineup.js';
import { swatches } from './painting.js';

const relics=[['','No relic'],...RELICS.map(k=>[k,LOOT[k].name+' · '+LOOT[k].bonus])];
const bosses=Object.values(RAID_BOSSES).map(b=>[b.id,b.name+' · '+b.difficulty]);
const validBoss=id=>typeof id==='string'&&Object.hasOwn(RAID_BOSSES,id);
const valid=id=>validClass(id)&&raidKit(id);
const roles=[['ally','Computer ally'],['local','Local player']];

function recruit(seats){
  const options=partners(seats[0].cls);
  const choice=options.find(o=>!seats.some(q=>q.cls===o.id));
  seats.push({local:false,cls:choice.id,perk:''});
}
function initial(host){
  const saved=readChoice('party');
  const leader=host.ui?.game?.jobClass;
  const boss=validBoss(host.boss)?host.boss:validBoss(saved?.boss)?saved.boss:'merlion';
  const source=host.ids?.map(cls=>({cls}))??saved?.seats;
  const seats=Array.isArray(source)?source.filter(s=>valid(s?.cls)).slice(0,4).map((s,i)=>({
    cls:s.cls,local:!i||s.local===true,perk:RELICS.includes(s.perk)?s.perk:'',
  })):[];
  if(!seats.length)seats.push({cls:valid(leader)?leader:'pistoler',local:true,perk:''});
  if(!host.ids&&valid(leader)&&leader!==saved?.leader)seats[0].cls=leader;
  if(seats.length===1)recruit(seats);
  return {seats,boss,leader,first:[1,2,3,4].includes(saved?.first)?saved.first:1};
}

function controls(host,camp,state){
  const {seats}=state;
  const touch=matchMedia('(pointer: coarse)');
  const main=camp.page('setup','Party boss practice');
  const backdrop=add(main,'div','studio');
  const stage=add(backdrop,'div','stage');
  const canvas=add(stage,'canvas');
  const view=courtView(camp,stage,canvas);
  const location=add(backdrop,'div','caption');
  const aside=add(main,'div','desk');
  const settings=add(aside,'div','settings');
  const foot=add(aside,'div','launch');
  const start=button(foot,'Start practice',launch,'start');
  let raf=0,run,last=-Infinity;
  function preview(now){
    if(camp.closed)return;
    if(!document.hidden&&now-last>(camp.calm.matches||camp.engine.software?275:57)){
      last=now;
      try{view(run,run.live,now,true);}
      catch(e){camp.fail(e);return;}
    }
    raf=requestAnimationFrame(preview);
  }
  function launch(){
    writeChoice('party',state);
    battle(camp,state.boss,run.seats,()=>controls(host,camp,state),Math.min(run.locals.length,state.first)-1);
  }
  function refresh(){
    const focus=intent(settings);
    const boss=RAID_BOSSES[state.boss];
    run=new Practice(boss.id,seats.map((seat,i)=>wear(host,seat,i)));
    last=-Infinity;
    location.replaceChildren();settings.replaceChildren();
    canvas.setAttribute('aria-label',boss.name+' and your party');
    add(location,'small','',boss.region+' · '+boss.difficulty);
    add(location,'h3','',boss.name);
    add(location,'p','',boss.tactic);
    add(settings,'strong','lead','One device · 1–4 local players');
    choose(settings,'Boss',bosses,state.boss,k=>{state.boss=k;refresh();});
    if(run.locals.length>1)choose(settings,'First controller',run.locals.map((_,i)=>[i+1,'First gamepad → P'+(i+1)]),
      Math.min(run.locals.length,state.first),v=>{state.first=Number(v);refresh();});
    add(settings,'p','tactic',boss.tactic);
    add(settings,'p','note','Try any class and relic for 90 seconds. Gear changes your look. Practice leaves your save and raid vault untouched.');
    let humans=0;
    seats.forEach((seat,i)=>{
      const card=add(settings,'div','member');
      card.style.setProperty('--seat',swatches[i]);
      const header=add(card,'div','member-top');
      const kit=raidKit(seat.cls);
      const name='Member '+(i+1);
      const tag=seat.local?'P'+(++humans)+(touch.matches?'':' · '+ROWS[humans-1]):'Ally';
      add(header,'strong','',tag);
      if(i){
        choose(header,name+' control',roles,seat.local?'local':'ally',k=>{seat.local=k==='local';refresh();});
        if(seats.length>2)button(header,'−',()=>{seats.splice(i,1);refresh();},'minus').setAttribute('aria-label','Remove '+name);
      }
      if(seat.local&&touch.matches)add(card,'small','touch-help','Attack · Skill · Guard · Aid');
      const fields=add(card,'div','gear');
      choose(fields,name+' class',roster,seat.cls,id=>{seat.cls=id;refresh();});
      choose(fields,name+' relic',relics,seat.perk,k=>{seat.perk=k;refresh();});
      add(card,'b','',kit.name+' · '+kit.role);
      add(card,'p','',kit.description);
    });
    if(seats.length<4)button(settings,'+ Add a teammate',()=>{recruit(seats);refresh();},'add');
    add(settings,'h3','','Team skills');
    const links=add(settings,'div','links');
    const names=new Set();
    for(const [i,a] of seats.entries())for(const b of seats.slice(i+1)){
      const pair=raidPair(a.cls,b.cls);
      if(!pair)continue;
      const label=[a.cls,b.cls].sort().join('/');
      if(names.has(label))continue;
      names.add(label);
      const stack=add(links,'div');
      add(stack,'small','',CLASS_BY_ID[a.cls].name+' + '+CLASS_BY_ID[b.cls].name);
      add(stack,'strong','',pair.name);
      add(stack,'p','',pair.detail);
    }
    add(settings,'p','note',names.size?'Use Skill with two different classes within 2.5 seconds to trigger a link.':'Pick different classes to unlock team skills.');
    add(settings,'h3','','Controls');
    add(settings,'p','',touch.matches?'Use the buttons beside your player number. Tap Pause to stop the clock.':'Use the four keys beside your number or connect a gamepad for each player. Press Space or Start to pause.');
    for(const [i,tip] of ['Hold Attack to repeat','Use Skill to start or finish a link','Guard just before impact','Use Aid to revive or heal'].entries()){
      const row=add(settings,'div','hint');
      if(!touch.matches)add(row,'kbd','','AXBY'[i]);
      add(row,'span','',tip);
    }
    start.textContent='Start · '+humans+' local'+(seats.length>humans?' + '+(seats.length-humans)+(seats.length-humans===1?' ally':' allies'):'');
    restore(settings,focus);
  }
  camp.leave(()=>cancelAnimationFrame(raf));
  refresh();
  raf=requestAnimationFrame(preview);
  start.focus({preventScroll:true});
}

export function openPartyPractice(host){
  const camp=room(host,'boss','Party boss practice');
  if(!camp)return;
  try{controls(host,camp,initial(host));}
  catch(error){camp.fail(error);}
}
