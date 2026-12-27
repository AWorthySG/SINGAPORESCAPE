import { LIVE_SP,liveSkillText,liveTiming } from '../arena/liveCombat.js';
import { PROFILES } from '../arena/rules.js';
import { CLASS_BY_ID } from '../data/classRoster.js';
import { teamPaint,teamNames } from './duel.js';
import { symbols,order,mapKeys } from './sticks.js';
import { add,button,timeText,set } from './controls.js';
import { contestView } from './scoreboard.js';

const limit=k=>Math.max(0,Math.min(1,k));
const left=(node,amount)=>node.style.transform='scaleX('+limit(amount)+')';
const names=['Hit','Skill 1','Skill 2','Art','Ult','Guard'];
export const cap=(j,k)=>k>1?symbols[j]:mapKeys[k].move[j].replace('Key','').replace('ShiftLeft','⇧L').replace('ShiftRight','⇧R');
function controls(root,run,i,k){
  const p=run.seats[i],f=run.live.fighters[i];
  const el=add(root,'div','duelist');
  el.style.setProperty('--seat',teamPaint[f.team]);
  el.setAttribute('role','group');el.setAttribute('aria-label',p.name);
  const pad=add(el,'div','stick');
  pad.title='Walk · '+(k===0?'WASD':k===1?'Arrow keys':'Left stick');
  const ball=add(pad,'b','knob',p.tag);
  const keys=add(el,'div','hotkeys');
  const actions=[];
  for(const [j,key] of order.entries()){
    const skill=p.skills[key];
    if(!skill)continue;
    const cost=LIVE_SP[key],timing=liveTiming(f.cls,key);
    const b=button(keys,'',null,'move');
    b.dataset.key=key;
    b.title=skill.name+' · '+liveSkillText(f.cls,key)+' · '+cost+' SP · '+(timing.cooldown/1000)+'s cooldown';
    b.setAttribute('aria-label',p.tag+' '+names[j]+' · '+b.title+' · '+cap(j,k));
    const fill=add(b,'i');
    add(b,'kbd','',cap(j,k));
    add(b,'small','',names[j]);
    add(b,'strong','',key==='Z'?'Attack':skill.name);
    const meter=add(b,'span','remaining');
    actions.push({key,el:b,fill,cost,timing,meter});
  }
  keys.dataset.keys=actions.length;
  return {pad,el,ball,actions,i};
}
export function duelHUD(room,main,run,replay=false){
  const line=add(main,'div','count');
  const time=add(line,'b','clock');
  const focus=add(line,'strong');
  const right=add(line,'span','points');
  const stage=add(main,'div','stage');
  const canvas=add(stage,'canvas');
  canvas.setAttribute('aria-label','3D Arena match');
  const call=add(stage,'div','call');
  call.setAttribute('role','status');
  const scene=contestView(room,stage,canvas);
  const tray=add(main,'div','fighters');
  const plates=run.seats.map((p,i)=>{
    const f=run.live.fighters[i],tile=add(tray,'div','duel-tile');
    tile.style.setProperty('--seat',teamPaint[f.team]);
    add(tile,'b','',p.tag);
    const name=add(tile,'span','',CLASS_BY_ID[f.cls].name);
    const hp=add(tile,'strong');
    const life=add(add(tile,'div','hp'),'i');
    const sp=add(add(tile,'div','hp'),'i');
    const resource=add(tile,'small');
    const stat=add(tile,'b','energy');
    name.title=p.name+' · '+teamNames[f.team];
    return {tile,hp,life,sp,stat,resource};
  });
  const rows=[];
  if(!replay){
    const panel=add(main,'div','seats');
    panel.dataset.count=run.locals.length;
    for(const [k,i] of run.locals.entries())rows.push(controls(panel,run,i,k));
  }
  let camera,prior=-Infinity;
  function update(s,force=false){
    const {now,start,end,ring,holder,fighters,points}=s;
    camera=scene(run,s,force);
    if(!force&&now>=prior&&now-prior<57)return;
    prior=now;
    const clock=end-Math.max(now,start);
    set(time,timeText(clock));
    time.classList.toggle('camp-last',clock<21000);
    const warnings=ring&&fighters.filter(f=>f.hp&&Math.hypot(f.x-ring.x,f.y-ring.y)>ring.r)
      .map(f=>run.seats[f.seat].tag);
    const drag=run.locals.some(i=>run.seats[i].preview);
    const owning=holder==null?'Take the centre':holder===-1?'Centre contested':teamNames[holder]+' holds the centre';
    let text=owning;
    if(drag&&!replay)text='Release to cast · Pull back to cancel';
    else if(warnings?.length)text=warnings.join(' + ')+' · Get inside the ring';
    else if(ring&&now<s.rules.ring.start+3050)text='Ring closing';
    else if(!ring&&s.rules.ring.start-now<5600)text='Ring closes in '+Math.ceil((s.rules.ring.start-now)/1000)+'s';
    set(focus,text);focus.classList.toggle('camp-last',!!warnings?.length);
    set(right,points.join(' · '));
    const speech=now<start?Math.ceil((start-now)/1000):now<start+604?'Fight':
      s.winner!=null?s.winner<0?'Draw':teamNames[s.winner]+' wins':'';
    set(call,speech);call.hidden=!speech;
    for(const [i,f] of fighters.entries()){
      const a=plates[i];
      a.tile.classList.toggle('camp-downed',!f.hp);
      set(a.hp,f.hp?Math.ceil(f.hp)+' HP':'Out');
      left(a.life,f.hp/100);left(a.sp,f.sp/100);
      set(a.stat,Math.floor(f.sp)+' SP');
      set(a.resource,PROFILES[f.cls].resource+' '+f.charge+(f.mark?' · '+f.mark:''));
    }
    for(const row of rows){
      const f=fighters[row.i];
      for(const a of row.actions){
        const remain=Math.max(0,f.cd[a.key]-now),low=f.sp<a.cost;
        const busy=a.key!=='G'&&f.cast?.end>now;
        const off=!f.hp||remain>0||low||busy||now<start||s.winner!=null;
        a.el.setAttribute('aria-disabled',String(off));
        a.el.classList.toggle('camp-ready',!off&&a.key==='B');
        a.fill.style.transform='scaleY('+limit(remain/a.timing.cooldown)+')';
        const stamp=remain>0?(Math.ceil(remain/100)/10).toFixed(1):low?a.cost+' SP':'';
        set(a.meter,stamp);
      }
    }
  }
  return {rows,canvas,update,camera:()=>camera};
}
