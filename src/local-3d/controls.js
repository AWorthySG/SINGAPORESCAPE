import { LINK_MS,RAID_BOSSES,RAID_COOLDOWNS,RAID_HINTS,raidKit,raidPair } from '../arena/islandRaid.js';
import { CLASS_BY_ID } from '../data/classRoster.js';
import { ACTIONS,ROWS } from './practice.js';
import { swatches } from './painting.js';

export function add(root,type,css='',label){
  const node=document.createElement(type);
  if(css)node.className='camp-'+css;
  if(label!=null)node.textContent=label;
  root.append(node);
  return node;
}
export function button(root,text,fn,css){
  const node=add(root,'button',css,text);
  node.type='button';node.onclick=fn;
  return node;
}
export function choose(root,name,rows,key,change){
  const pick=add(root,'select','pick');
  pick.setAttribute('aria-label',name);
  for(const [id,label] of rows)pick.add(new Option(label,id));
  pick.value=key;
  pick.onchange=()=>change(pick.value);
  return pick;
}
export const set=(node,text)=>{if(node.textContent!==String(text))node.textContent=text;};
const limit=k=>Math.min(1,Math.max(0,k));
export const timeText=ms=>{
  const t=Math.max(0,Math.ceil(ms/1000));
  return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
};
const timer=ms=>(Math.ceil(Math.max(0,ms)/100)/10).toFixed(1)+'s';
const width=(el,f)=>{el.style.transform='scaleX('+limit(f)+')';};

function teamLine(run,r,link,bar){
  const {now,players}=r;
  const player=r.link?.until>now&&players.find(p=>p.id===r.link.id&&p.hp);
  if(player){
    const left=r.link.until-now;
    let pair,next;
    for(const i of [...run.locals,...players.map((_,i)=>i)]){
      const q=players[i];
      if(!q.hp||q===player||q.cd.skill>=r.link.until)continue;
      pair=raidPair(player.cls,q.cls);
      if(pair){next=q;break;}
    }
    const who=next?next.name.split(' · ')[0]:null;
    set(link,pair?who+' · Skill for '+pair.name+' · '+timer(left):'Link open · '+timer(left));
    width(bar,left/LINK_MS);
    return next?.id;
  }
  const combo=r.combo;
  if(combo&&now-combo.at<LINK_MS){
    const pair=raidPair(...[combo.from,combo.to].map(id=>players.find(p=>p.id===id).cls));
    set(link,pair.name+' · '+pair.detail);width(bar,1-(now-combo.at)/LINK_MS);
    return;
  }
  set(link,r.markUntil>now?'Exposed · +20% damage for '+timer(r.markUntil-now):
    'Use Skill with two classes within 2.5s');
  width(bar,0);
}

function warning(r,row){
  const {now,warning:w}=r;
  if(r.status!=='active'){
    set(row.tone,r.event.text);width(row.rule,0);
    return;
  }
  if(now<r.startsAt){
    set(row.tone,'Get ready · '+Math.ceil((r.startsAt-now)/1000));width(row.rule,(r.startsAt-now)/3000);return;
  }
  if(!w){
    set(row.tone,r.event.at>=r.startsAt&&now-r.event.at<1888?r.event.text:
      r.phase===2?'Phase 2 · Faster attacks':'Keep attacking');
    width(row.rule,0);return;
  }
  const left=w.hitsAt-now;
  const who=r.players.filter(p=>w.targets.includes(p.id)&&p.hp&&p.guardUntil<w.hitsAt).map(p=>p.name.split(' · ')[0]);
  const guard=!who.length?'Covered':(who.length===r.players.length?'Everyone':who.join(' + '))+(left<=1700?' · Guard now':' · Wait to guard');
  const tip=w.breakLeft?'Break '+w.breakLeft+' · '+(w.key==='regrowth'?'stop healing':'hit together'):guard;
  set(row.tone,w.name+' · '+tip+' · '+timer(left));
  width(row.rule,left/(w.hitsAt-w.startedAt));
}

const labels={attack:'Attack',guard:'Guard',skill:'Skill',aid:'Aid'};
const keys=['A','X','B','Y'];
export function panel(root,run,replay=false){
  const head=add(root,'div','status');
  const boss=RAID_BOSSES[run.live.bossId];
  const strip=add(head,'div','boss');
  const title=add(strip,'strong','',boss.name);
  const health=add(strip,'span');
  const bar=add(add(strip,'div','hp'),'i');
  const clock=add(strip,'b');
  const cue=add(head,'div','signal');
  const tone=add(cue,'strong');
  tone.setAttribute('role','timer');
  const rule=add(cue,'i');
  const label=add(head,'div','chain');
  const link=add(label,'span'),chain=add(label,'i');
  const stage=add(root,'div','stage');
  const canvas=add(stage,'canvas');
  canvas.setAttribute('aria-label','3D party versus '+boss.name);
  const live=add(stage,'div','voice');
  live.setAttribute('role','status');
  const party=add(root,'div','party');
  const members=run.live.players.map((p,i)=>{
    const tile=add(party,'div','ally');
    const token=p.name.split(' · ')[0];
    const name=CLASS_BY_ID[p.cls].name;
    tile.style.setProperty('--seat',swatches[i]);
    const tag=add(tile,'b','',token);
    const cls=add(tile,'span','',name);
    cls.title=token+' · '+name+' · '+raidKit(p.cls).role;
    const hp=add(tile,'strong');
    const fill=add(add(tile,'div','hp'),'i');
    return {tile,tag,hp,fill};
  });
  const tray=add(root,'div','rowset');
  const bindings=[];
  tray.dataset.n=run.locals.length;
  if(!replay)run.locals.forEach((id,seat)=>{
    const p=run.live.players[id],kit=raidKit(p.cls);
    const row=add(tray,'div','controls');
    row.style.setProperty('--seat',swatches[id]);
    row.setAttribute('role','group');row.setAttribute('aria-label',p.name);
    add(row,'b','player','P'+(seat+1));
    for(const [j,key] of ACTIONS.entries()){
      const control=button(row,'',null,'action');
      control.dataset.move=key;
      const info=key==='skill'?kit.name+' · '+kit.description:RAID_HINTS[key];
      control.title=info+' · Controller '+keys[j];
      control.setAttribute('aria-label',p.name+' · '+labels[key]+' · '+info);
      control.setAttribute('aria-keyshortcuts',ROWS[seat][j]);
      const fill=add(control,'i');
      add(control,'kbd','',ROWS[seat][j]);
      add(control,'strong','',labels[key]);
      const detail=add(control,'small','',key==='skill'?kit.name:key==='guard'?'1.8s':key==='aid'?'Revive or heal':'Hold to repeat');
      const meter=add(control,'span','remaining');
      bindings.push({seat,id,key,button:control,meter,fill,detail});
    }
  });
  let lastSpeech='',expires=0;
  function say(text,delay=1780){
    lastSpeech=text;
    expires=performance.now()+delay;
    if(text)set(live,text);
    live.hidden=!text;
  }
  say('');
  let lastWarning,lastPhase=1;
  function update(r){
    const {now,players,warning:w}=r;
    if(lastSpeech&&expires<performance.now())say('');
    if(lastWarning!==w?.hitsAt){
      if(w)say(w.name+' · '+w.damage+' damage',1010);
      lastWarning=w?.hitsAt;
    }
    if(lastPhase!==r.phase){
      if(r.phase>1)say('Phase 2 · Watch the next attack');
      lastPhase=r.phase;
    }
    set(title,(replay?boss.name+' · ':'')+'Phase '+r.phase);
    set(health,r.hp+' / '+r.maxHp);
    width(bar,r.hp/r.maxHp);
    set(clock,timeText(r.endsAt-Math.max(now,r.startsAt)));
    clock.classList.toggle('camp-last',now>=r.endsAt-15000);
    cue.dataset.signal=w?w.breakLeft?'break':'guard':'';
    warning(r,{tone,rule});
    // Keep the stage steady during the warning. The safety cue takes
    // priority over a link until the hit lands or is interrupted.
    label.classList.toggle('camp-quiet',!!w);
    const linkId=w?null:teamLine(run,r,link,chain);
    for(const [i,p] of players.entries()){
      const a=members[i],target=w?.targets.includes(p.id);
      a.tile.classList.toggle('camp-mark',!!target&&p.guardUntil<w.hitsAt);
      a.tile.classList.toggle('camp-downed',!p.hp);
      set(a.hp,p.hp?p.hp+'/'+p.maxHp:'Down');width(a.fill,p.hp/p.maxHp);
    }
    const full=players.every(p=>p.hp===p.maxHp);
    for(const b of bindings){
      const p=players[b.id],key=b.key,target=w?.targets.includes(p.id);
      const remaining=Math.max(0,p.cd[key]-now);
      const stop=remaining>0||!p.hp||now<r.startsAt||r.status!=='active'||key==='aid'&&full;
      const pulse=!stop&&(
        key==='guard'&&target&&p.guardUntil<w.hitsAt&&w.hitsAt-now<=1660||
        key==='aid'&&!w&&players.some(q=>!q.hp)||
        key==='skill'&&(p.id===linkId||w?.breakLeft>0));
      b.button.setAttribute('aria-disabled',String(stop));
      b.button.classList.toggle('camp-ready',pulse);
      b.fill.style.transform='scaleY('+limit(remaining/RAID_COOLDOWNS[key])+')';
      set(b.meter,remaining>0?timer(remaining):'');
    }
  }
  return {stage,canvas,say,bindings,update,head,tray};
}
