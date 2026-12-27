import { Contest,teamPaint,teamNames } from './duel.js';
import { sticks } from './sticks.js';
import { play } from './play.js';
import { add,button,timeText } from './controls.js';
import { duelHUD } from './duelHud.js';
import { transport } from './review.js';

function replay(camp,run,at,back){
  const main=camp.page('duel','Arena replay',back);
  camp.replaceExit('Results',back);
  const hud=duelHUD(camp,main,run,true);
  transport(camp,main,run.duration+729,run.marks,at,(ms,force)=>hud.update(run.frame(ms,true),force),back);
}

function report(camp,run,launch,edit){
  const s=run.live;
  const label=s.winner<0?'Draw':teamNames[s.winner]+' wins';
  const main=camp.page('results','Arena results');
  const sheet=add(main,'div','report');
  const head=add(sheet,'div','summary');
  add(head,'small','',s.reason==='time'?'Time up':'Knockout');
  add(head,'h3','',label+' · '+timeText(s.now-s.start));
  add(head,'p','',s.mode==='2v2'?'If both teams survive, life and centre points decide the winner.':
    'If rivals survive, most life wins. Centre points break ties.');
  const nav=add(head,'div','actions');
  const again=()=>report(camp,run,launch,edit);
  const watch=t=>replay(camp,run,t,again);
  const first=button(nav,'Rematch',launch,'start');
  button(nav,'Replay',()=>watch(0));button(nav,'Change lineup',edit);
  const split=add(sheet,'div','split');
  const results=add(split,'div','stats');
  for(const group of s.standings){
    const {team,points,life}=group;
    add(results,'h3','',teamNames[team]+' · '+life+' HP');
    add(results,'small','',points+' centre points');
    for(const i of s.ranking.filter(i=>s.fighters[i].team===team)){
      const p=run.seats[i],stats=p.score;
      const row=add(results,'div','result');row.style.setProperty('--seat',teamPaint[team]);
      add(row,'strong','',p.name);
      add(row,'span','',stats.damage.toFixed(1)+' damage · '+stats.healed.toFixed(1)+' healing');
      add(row,'small','',stats.tags+' hits · '+stats.skills+' skills · '+stats.guards+' blocks');
    }
  }
  const list=add(split,'div','timeline');
  add(list,'h3','','Turning points');
  add(list,'p','','Jump straight to an ultimate, capture or knockout.');
  for(const m of run.marks){
    const b=button(list,'',()=>watch(m.at),'event');
    b.dataset.kind=m.kind;
    add(b,'b','',timeText(m.at));add(b,'span','',m.label);
  }
  if(!run.marks.length)button(list,'Watch the match',()=>watch(0));
  add(sheet,'p','note','Local practice · No changes to your Arena rank.');
  first.focus({preventScroll:true});
}

export function contest(camp,seats,config,edit){
  const run=new Contest(seats,config);
  const launch=()=>contest(camp,seats,{...config,seed:(Math.random()*0x1000000)|0},edit);
  play(camp,{
    kind:'duel',title:config.title,source:'Local Arena · '+config.title,edit,restart:launch,
    setup(main,toggle){
      const hud=duelHUD(camp,main,run);
      const keys=sticks(run,hud,toggle);
      let finish=0;
      return {
        keys,
        tick(ms,dt){
          if(!run.done)run.advance(ms,keys.inputs);
          if(run.done)finish+=dt;
          hud.update(run.frame(run.done?run.duration+finish:ms));
        },
        ended:()=>run.done,
        complete:()=>finish>1135,
      };
    },
    done:()=>report(camp,run,launch,edit),
  });
}
