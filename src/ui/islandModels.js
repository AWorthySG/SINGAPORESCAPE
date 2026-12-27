// A read-only viewer. None of its controls use the island command channel.
// Even the combination rehearsal before a raid runs on a local clock.
import { activityModel } from './activityModel.js';
import { CLASS_BY_ID } from '../data/classRoster.js';
import { LINK_MS, RAID_BOSSES, raidKit } from '../arena/islandRaid.js';
import { linked, partners, duoLabel } from '../arena/teamViews.js';

const text=(tag,label,style)=>{
  const el=document.createElement(tag);
  if(label!=null)el.textContent=label;
  if(style)el.className=style;
  return el;
};
const enabled=game=>!!game?.camera?.view3d?.portrait;
const group=members=>members.map(p=>p.name+(p.self?' (you)':'')).join(' · ');
const job=cls=>CLASS_BY_ID[cls]?.name||'Adventurer';

export function islandExhibit(game,parent,entries,title,memory={}){
  if(!enabled(game)||!entries.length)return;
  const panel=text('details',null,'is-models'),summary=text('summary',title);
  const picker=text('select'),stage=text('div',null,'is-studio');
  const fallback=text('span','Rotate the 3D view to see more.');
  const label=text('strong'),note=text('p'),bar=text('div',null,'is-replay');
  const replay=text('button','Replay'),caption=text('span');
  let current,model;
  replay.type='button';
  picker.setAttribute('aria-label',title);
  for(const entry of entries)picker.add(new Option(entry.title,entry.key));
  if(entries.some(e=>e.key===memory.value))picker.value=memory.value;
  picker.hidden=entries.length<2;
  stage.append(fallback);
  bar.append(caption,replay);
  const options=text('div',null,'is-art-options');
  panel.append(summary,picker,options,stage,label,note,bar);
  parent.append(panel);
  function stop(){
    model?.stop();
    model=null;
  }
  function draw(){
    stop();
    if(!panel.open)return;
    const row=entries[picker.selectedIndex]||entries[0];
    if(row!==current){
      current=row;
      options.replaceChildren();
      for(const filter of row.filters||[]){
        const label=text('label',filter.name),select=text('select');
        for(const [name,id] of filter.values)select.add(new Option(name,id));
        select.value=String(filter.value??0);
        select.onchange=()=>{filter.value=Number(select.value);draw();};
        label.append(select);options.append(label);
      }
    }
    const subject=current.make();
    if(!subject){panel.hidden=true;return;}
    label.textContent=subject.heading||current.heading||current.title;
    note.textContent=subject.description||current.text||'';
    note.hidden=!note.textContent;
    caption.textContent='Drag to turn';
    replay.hidden=!!current.still;
    const combo=subject.type==='duet';
    const fit=subject.type==='gear'&&subject.fit;
    const duration=combo?subject.period:current.still?0:current.duration??4.72;
    const tilt=combo?.421:fit?.181:current.tilt??.242;
    model=activityModel(game,fallback,subject,{
      width:588,height:combo?387:current.height||321,yaw:combo?.065:fit?fit.angle:current.yaw??-.091,tilt,
      interval:50,duration,stillTime:combo?3.524:.883,
      onDraw:(s,canvas,elapsed)=>{
        if(combo){
          const line=duoLabel(s,Math.min(duration-.01,elapsed));
          if(line!==caption.textContent)caption.textContent=line;
        }
      },
    });
    if(!model){panel.hidden=true;return;}
    model.canvas.setAttribute('aria-label',label.textContent+'. Drag or use arrow keys to turn.');
  }
  picker.onchange=()=>{memory.value=picker.value;draw();};
  replay.onclick=()=>{if(model)model.update({});else draw();};
  panel.ontoggle=()=>{
    memory.open=panel.open;
    if(!panel.open)stop();
    else if(!model)draw();
  };
  if(memory.open){panel.open=true;draw();}
  return {element:panel,refresh:draw,remove:()=>{stop();panel.remove();}};
}

function pairCard(a,b,bossId){
  const s=linked(a,b,bossId);
  if(!s)return null;
  const {pair,steps}=s;
  const partner=b.name||job(b.cls);
  return {key:'pair/'+(b.id||b.cls),title:pair.name+' · '+partner,heading:pair.name+' · '+pair.detail,
    text:a.name+' uses '+steps[0].name+'. '+partner+' follows with '+steps[1].name+' within '+LINK_MS/1000+'s. Either can start.',
    make:()=>({...s})};
}
function person(p){
  const kit=raidKit(p.cls);
  const extra=p.guild?p.wins+(p.wins===1?' win':' wins'):p.online===false?'Offline':p.ready?'Ready':kit?.role;
  return {key:'person/'+p.id,title:p.name+' · '+job(p.cls),
    heading:[p.leader?'Leader':'',job(p.cls),extra].filter(Boolean).join(' · '),
    text:kit?kit.name+' · '+kit.description:'',
    make:()=>({type:'lineup',name:job(p.cls),members:[p],emote:p.ready?'cheer':'wave'})};
}
function lineup(members,summary,key,label,rank){
  return {key,title:label,heading:group(members),text:summary,make:()=>({type:'lineup',name:label,members,rank})};
}
function bossCard(boss){
  return {key:'boss',title:boss.name,heading:boss.region+' · '+boss.difficulty,
    text:boss.tactic,make:()=>({type:'animal',name:boss.name,id:boss.id,mode:'attack'}),height:365,yaw:-.517};
}

export function partyPortrait(game,root,party,myId,boss,memory){
  if(!enabled(game))return;
  const members=party?.players.map(p=>({...p,leader:p.id===party.leader,self:p.id===myId}))||[];
  const me=members.find(p=>p.self);
  const rows=[];
  if(members.length)rows.push(lineup(members,'Gold star · Leader. Green · Ready. Grey · Offline.','all','Party portrait'));
  rows.push(bossCard(boss));
  if(me){
    for(const partner of members){
      const entry=pairCard(me,partner,boss.id);
      if(entry)rows.push(entry);
    }
    rows.push(...members.map(person));
  }else if(game.jobClass){
    // No teammates yet. Show class examples, never fictitious players.
    const a={name:job(game.jobClass),cls:game.jobClass,self:true};
    for(const p of partners(a.cls)){
      const card=pairCard(a,{cls:p.id},boss.id);
      card.title='Practice · '+p.name+' · '+p.skill.name;
      rows.push(card);
    }
  }
  return islandExhibit(game,root,rows,members.length?'Party & combo preview · 3D':'Rehearse a team skill · 3D',memory);
}

export function guildPortrait(game,root,guild,memory){
  if(!enabled(game))return;
  const roster=guild.members.map(p=>({...p,guild:true}));
  const list=[];
  for(let i=0;i<roster.length;i+=4){
    const names=roster.slice(i,i+4);
    const label=roster.length>4?'Members '+(i+1)+'–'+(i+names.length):guild.name;
    list.push(lineup(names,guild.rank.name+' crest · Classes at enrolment.','page/'+i,label,guild.rank.name));
  }
  return islandExhibit(game,root,[...list,...roster.map(person)],'Guild portraits · 3D',memory);
}

export function nearbyPortrait(game,root){
  let entry,last;
  const memory={};
  function remove(){
    last=null;
    entry?.remove();entry=null;
  }
  return {
    show(p){
      if(!p||!enabled(game)){if(last)remove();return;}
      if(p.id===last)return;
      remove();last=p.id;memory.value=null;
      const self={name:job(game.jobClass),cls:game.jobClass,self:true};
      const cards=[person(p),...Object.values(RAID_BOSSES).map(boss=>{
        const card=pairCard(self,p,boss.id);
        if(!card)return null;
        card.title=card.heading.split(' · ')[0]+' · '+boss.name;
        card.key='preview/'+boss.id;
        return card;
      }).filter(Boolean)];
      entry=islandExhibit(game,root,cards,p.name+' · Class & team skills',memory);
    },
    refresh(id){if(id===last)entry?.refresh();},
    remove
  };
}
