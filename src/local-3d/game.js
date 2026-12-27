import { RAID_BOSSES } from '../arena/islandRaid.js';
import { Practice,OPEN } from './practice.js';
import { panel,add,button,timeText } from './controls.js';
import { useControls } from './input.js';
import { courtView } from './room.js';
import { play,readChoice,writeChoice } from './play.js';
import { transport } from './review.js';
import { swatches } from './painting.js';

const startAt=run=>run.live.startsAt-OPEN;
const score=ms=>(ms/1000).toFixed(2)+'s';
const milestones=run=>run.notes
  .filter(n=>n.kind!=='warning')
  .map(n=>({...n,at:Math.max(0,n.at-OPEN-(n.kind==='impact'?2100:1150))}));

export function personalBest(run){
  if(run.live.status!=='won')return '';
  const duration=run.duration-startAt(run);
  const key=['best',run.live.bossId,run.seats.length,run.locals.length].join('.');
  let best=readChoice(key);
  if(typeof best!=='number'||best<=0||duration<best){
    writeChoice(key,duration);
    return 'New best · '+score(duration);
  }
  return 'Best · '+score(best);
}

function review(room,run,back,at){
  const main=room.page('review','Battle replay',back);
  room.replaceExit('Back to results',back);
  const hud=panel(main,run,true);
  const draw=courtView(room,hud.stage,hud.canvas);
  transport(room,main,run.duration+690,milestones(run),at,(t,force)=>{
    const r=run.frame(t);
    if(t>run.duration)r.now=OPEN+t;
    hud.update(r);draw(run,r,t,force);
  },back);
}

function results(room,run,restart,edit,best){
  const r=run.live,won=r.status==='won';
  const main=room.page('results',won?'Victory':'Party report');
  const page=add(main,'div','report');
  const again=()=>results(room,run,restart,edit,best);
  const watch=t=>review(room,run,again,t);
  const boss=RAID_BOSSES[r.bossId];
  const intro=add(page,'div','summary');
  add(intro,'small','',boss.region+' · '+boss.difficulty);
  add(intro,'h3','',boss.name+' · '+(won?score(run.duration-startAt(run)):r.hp+' HP left'));
  const line=won?best+' for '+run.seats.length+' members with '+run.locals.length+' local':
    r.event.text+' '+boss.tactic;
  add(intro,'p','',line);
  const nav=add(intro,'div','actions');
  const first=button(nav,'Fight again',restart,'start');
  button(nav,'Watch replay',()=>watch(0));
  button(nav,'Change party',edit);
  const logs=add(page,'div','split');
  const list=add(logs,'div','stats');
  const count=key=>run.stats.reduce((n,s)=>n+s[key],0);
  add(list,'h3','','Party performance');
  add(list,'p','',count('links')/2+' links · '+count('blocks')+' blocks · '+count('interrupts')+' interrupts · '+count('revives')+' revives');
  for(const [i,p] of r.players.entries()){
    const s=run.stats[i],tile=add(list,'article','result');
    tile.style.setProperty('--seat',swatches[i]);
    add(tile,'strong','',p.name);
    add(tile,'span','',s.damage+' damage · '+s.healing+' healing');
    add(tile,'small','',s.attacks+' attacks · '+s.skills+' techniques · '+s.links+' links · '+s.blocks+' blocks');
  }
  const timeline=add(logs,'div','timeline');
  add(timeline,'h3','','Key moments');
  add(timeline,'p','','Pick a moment to watch the lead-up.');
  const stamps=milestones(run);
  for(const mark of stamps){
    const b=button(timeline,'',()=>watch(mark.at),'event');
    b.dataset.kind=mark.kind;
    add(b,'b','',timeText(mark.at));
    add(b,'span','',mark.label);
  }
  if(!stamps.length)button(timeline,'Watch from the start',()=>watch(0));
  add(page,'p','note','Practice only · No items spent or vault rewards earned.');
  first.focus({preventScroll:true});
}

export function battle(room,boss,seats,edit,first=0){
  const run=new Practice(boss,seats);
  const restart=()=>battle(room,boss,seats,edit,first);
  const title=RAID_BOSSES[boss].name;
  play(room,{
    title,source:'Party boss practice · '+title,restart,edit,
    setup(main,toggle){
      const hud=panel(main,run),draw=courtView(room,hud.stage,hud.canvas);
      let last=-Infinity,finish=0;
      const keys=useControls(hud.bindings,run.locals.length,(seat,key)=>{
        const err=run.issue(seat,key);
        if(err)hud.say('P'+(seat+1)+' · '+err,970);
      },toggle,first);
      return {
        keys,
        pause(){run.orders.clear();},
        ended:()=>run.finished,
        complete:()=>finish>=914,
        tick(elapsed,delta){
          if(!run.finished)run.advance(Math.round(elapsed),keys.held);
          if(run.finished)finish+=delta;
          const clock=run.duration+finish;
          const r=finish?{...run.live,now:OPEN+clock}:run.live;
          if(clock-last>=51||finish>0){hud.update(r);last=clock;}
          draw(run,r,clock);
        },
      };
    },
    done:()=>results(room,run,restart,edit,personalBest(run)),
  });
}
