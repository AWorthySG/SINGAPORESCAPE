import { openLocalArena } from '../local-3d/arena.js';
import { openPartyPractice } from '../local-3d/party.js';
import { CLASS_BY_ID, CLASSES } from '../data/classRoster.js';
import { LOOT_KEYS, LOOT, RELIC_COST } from '../arena/islandLoot.js';
import { LINK_MS, RAID_BOSSES, raidPair, raidKit } from '../arena/islandRaid.js';
import { dress } from './outfits.js';
import { byKey } from './catalogue.js';
import { key, option, el, note, read, save } from './library.js';

const classes=CLASSES.map(c=>[c.id,c.name]).sort((a,b)=>a[1].localeCompare(b[1]));
const ranks=['Bronze','Jade','Dragon','Aurora','Celestial','Eternal'];
const valid=id=>typeof id==='string'&&Object.hasOwn(CLASS_BY_ID,id)&&!!raidKit(id);
const userKey='rehearsal/party';
let lineup;
function arrange(s,ids,lookFor){
  s.members=ids.map((cls,i)=>({
    cls,ready:i!==0,online:true,leader:i===0,
    kit:dress({classId:cls},lookFor(cls)).kit,
  }));
}
export function setupHall(s,ids,lookFor){
  const data=lineup||read(userKey,{});
  const list=ids||data?.ids;
  const group=Array.isArray(list)?list.slice(0,4).filter(valid):[];
  arrange(s,group.length?group:s.members.map(p=>p.cls),lookFor);
  s.rank=ranks.includes(data?.rank)?data.rank:'';
  s.boss=Object.hasOwn(RAID_BOSSES,data?.boss)?data.boss:'merlion';
  s.period=3.7;
}

export function hallPage(root,api,savedKit){
  const {row,s,viewer,update,visit}=api;
  if(row.loot){
    const card=el(root,'div','card');
    el(card,'strong','','Raid vault');
    el(card,'p','','Bring one relic into battle. A victory earns a relic and two tokens.');
    el(card,'p','help','Spend '+RELIC_COST+' tokens on a missing relic. These bonuses apply to Shared island boss battles.');
    const nav=el(root,'div','pillset');
    for(const k of LOOT_KEYS)key(nav,LOOT[k].name,()=>visit(byKey.get('hall/'+k)),row.id===k);
    key(nav,'Arrange a party',()=>visit(byKey.get('hall/party')),false,'wide');
    return;
  }
  const ids=s.members.map(p=>p.cls);
  key(root,'Play a practice battle',()=>openPartyPractice({viewer,ids,boss:s.boss,lookFor:savedKit}),undefined,'accent wide');
  key(root,'Local Arena',()=>openLocalArena({viewer,ids,lookFor:savedKit}),undefined,'wide');
  function show(next){
    arrange(s,next,savedKit);
    lineup={ids:next,rank:s.rank,boss:s.boss};
    update();viewer.preview();
  }
  const boss=RAID_BOSSES[s.boss];
  option(root,'Encounter',Object.values(RAID_BOSSES).map(b=>[b.id,b.name]),boss.id,k=>{s.boss=k;show(ids);});
  option(root,'Backdrop',[['','Party stands'],...ranks.map(r=>[r,r+' guild flags'])],s.rank,r=>{s.rank=r;show(ids);});
  for(const [i,id] of ids.entries()){
    const label=(i===0?'Leader':'Member '+(i+1))+' · '+raidKit(id).role;
    option(root,label,i===0?classes:[['','Remove member'],...classes],id,next=>{
      const list=[...ids];list.splice(i,1,...(next?[next]:[]));show(list);
    });
  }
  const actions=el(root,'div','pillset');
  if(ids.length<4)key(actions,'Add member',()=>show([...ids,classes.find(([cls])=>!ids.includes(cls))[0]]));
  key(actions,'Keep party',()=>{
    lineup={ids,rank:s.rank,boss:s.boss};
    note(save(userKey,lineup)?'Party kept on this device':'Kept for this session');
  });
  key(actions,'Greet',()=>viewer.preview());
  el(root,'p','help','Your saved class outfits appear here. Use Save image to keep the group portrait.');
  const guide=el(root,'div','card');
  el(guide,'strong','',boss.name+' · '+boss.difficulty);
  el(guide,'p','',boss.tactic);
  const links=[];
  for(const [i,a] of ids.entries())for(const b of ids.slice(i+1)){
    const pair=raidPair(a,b);
    if(pair)links.push({a,b,pair});
  }
  const title=el(root,'h3','','Team skills');
  if(!links.length){
    el(root,'p','help','Choose two different classes to see their combination.');
  }else{
    title.textContent+=' · '+LINK_MS/1000+'s window';
    const moves=el(root,'div','moves');
    for(const {a,b,pair} of links){
      const play=key(moves,null,()=>visit(byKey.get('class/'+a),'team/'+b+'/'+s.boss),undefined,'btn-row');
      const stack=el(play,'span','duo-name');
      el(stack,'small','',CLASS_BY_ID[a].name+' + '+CLASS_BY_ID[b].name);
      el(stack,'strong','',pair.name);
      el(stack,'small','',pair.detail);
    }
    el(root,'p','help','Pick a combination to watch it. Each technique can trigger one team skill. Choose who follows your opening move.');
  }
  el(root,'h3','','Inspect a relic');
  const vault=el(root,'div','pillset');
  for(const id of LOOT_KEYS)key(vault,LOOT[id].name,()=>visit(byKey.get('hall/'+id)));
}
