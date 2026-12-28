import { fabric } from './textiles.js';
import { logbook } from './sailing.js';
import { notes,sourceLinks } from './fieldnotes.js';
import { waters,whereToFish } from './angling.js';
import { encounter, specimen } from './bestiary.js';
import { hallPage } from './hall.js';
import { portDetails } from './ports.js';
import { SUPERMARKETS } from '../data/supermarkets.js';
import { ITEMS } from '../data/items.js';
import { gearStatValue,STAT_LABELS } from '../game/gear.js';
import { fitting } from '../world-3d/fitting.js';
import { byKey,human } from './catalogue.js';
import { el,key,option } from './library.js';
import { savedKit } from './classes.js';

function link(root,api,label,id){
  const choice=byKey.get(id);
  if(choice)key(root,label,()=>api.visit(choice),undefined,'wide');
}
function stat(root,caption,value){
  if(value==null||value==='')return;
  const line=el(root,'div','statline');
  el(line,'b','',caption);
  el(line,'span','',value);
}
function creature(root,api){
  const {row,s,update}=api;
  const living=row.section==='people';
  const moves=el(root,'div','pillset');
  const actions=living?[['idle','Rest'],['walk','Walk'],['speak','Talk']]:[['idle','Rest'],['walk','Walk'],['attack','Attack']];
  if(living&&/^(mercenary_|aworthling$|town_guard$|arena_rival$)/.test(row.id))actions.push(['attack','Attack']);
  for(const [pose,name] of actions)key(moves,name,()=>{
    s.mode=pose;s.speaking=pose==='speak';s.gesture='speak';
    if(s.inspect&&pose==='attack')api.viewer.preview(1.38);
    else api.viewer.seek(0);
    update();
  },pose===s.mode);
  if(s.parts)encounter(root,api);
  else if(row.lineage)specimen(root,api);
  if(living&&(row.home||row.def?.occupation||row.def?.zone)){
    const facts=el(root,'div','card stats');
    stat(facts,'Work',row.def.occupation);
    stat(facts,'Location',row.home||row.def.zone);
    stat(facts,'Country',row.region);
  }
  if(row.level){
    const d=row.def;
    const facts=el(root,'div','card stats');
    stat(facts,'Level',row.level.toLocaleString('en-SG'));
    if(s.parts)stat(facts,'Country',row.region);
    stat(facts,'Habitat',d.habitat||d.zone||null);
    if(d.maxHp)stat(facts,'Base health',d.maxHp.toLocaleString('en-SG'));
  }

}
function pet(root,api){
  const {s,update}=api;
  const steps=el(root,'div','pillset');
  for(const [id,name] of [['idle','Rest'],['walk','Walk']])key(steps,name,()=>{s.mode=id;update();},s.mode===id);
  option(root,'Bond stage',[[0,'Young'],[1,'Grown'],[2,'Guardian']],s.level,n=>{s.level=Number(n);update();});
  option(root,'Coat',[[0,'Natural'],[1,'Apricot'],[2,'Jade'],[3,'Orchid'],[4,'Pearl']],s.pal.coat,n=>{s.pal.coat=Number(n);update();});
  option(root,'Accessory',[[0,'None'],[1,'Bow'],[2,'Crown'],[3,'Halo']],s.pal.accessory||0,n=>{s.pal.accessory=Number(n);s.bounds=null;update();});
  option(root,'Markings',[[0,'Plain'],[1,'Spots'],[2,'Stripes']],s.pattern,n=>{s.pattern=Number(n);update();});
}
function equipment(root,api){
  const {row,s,update,viewer}=api;
  const {item,id}=row;
  const cls=api.classId;
  const fit=s.sample??=fitting({jobClass:cls,equipment:new Map(Object.entries(savedKit(cls)||{}))},id);
  const options=el(root,'div','pillset');
  if(fit){
    key(options,'Piece',()=>{s.fit=null;s.bounds=null;viewer.reset();update();},!s.fit);
    key(options,'Try on',()=>{s.fit=fit;s.freeTilt=true;s.action=fit.initial;s.bounds=null;viewer.reset();update();},!!s.fit);
    if(s.fit){
      el(root,'p','stat',byKey.get('class/'+fit.classId)?.name);
      option(root,'Movement',fit.actions,s.action,value=>{s.action=value;viewer.seek(0);update();});
      link(el(root,'div','pillset'),api,'See class','class/'+fit.classId);
    }
  }
  if(item.fieldBase){
    const info=el(root,'div','card');
    el(info,'strong','','Fieldwork');
    el(info,'p','',ITEMS[item.fieldMaterial]?.name||human(item.fieldMaterial)||'Reworked gear');
    const bar=el(info,'div','pillset');
    link(bar,api,'Original piece','armour/'+item.fieldBase);
    link(bar,api,'Inspect find','stock/'+item.fieldMaterial);
  }
  const bonuses=Object.entries(item.equip.bonuses||{}).filter(([k,v])=>STAT_LABELS[k]&&typeof v==='number'&&v);
  if(bonuses.length){
    el(root,'h3','','Base equipment stats');
    const stats=el(root,'div','stats');
    for(const [k,v] of bonuses)stat(stats,STAT_LABELS[k],gearStatValue(k,v,true));
  }
}
export function details(root,api){
  const {row,s,update,viewer}=api;
  if(row.section==='port')return portDetails(root,api);
  el(root,'h2','',row.name);
  if(row.note)el(root,'p','',row.note);
  if(row.section==='cloth')return fabric(root,api,savedKit);
  if(row.section==='sail')return logbook(root,api,savedKit);
  if(row.section==='hall')return hallPage(root,api,savedKit);
  if(s.type==='animal')return creature(root,api);
  if(row.section==='pet')return pet(root,api);
  if(row.section==='armour')return equipment(root,api);
  if(row.section==='rail'){
    const bar=el(root,'div','pillset');
    for(const [mode,label] of s.modes)key(bar,label,()=>{
      s.mode=mode;viewer.reset();update();
    },s.mode===mode);
    const info=el(root,'div','card stats');
    stat(info,'Stop',s.stop.codes.join(' · '));
    stat(info,'Landmark',s.landmark?.label);
    stat(info,'Approach',s.stop.approach);
    const branch=s.stop.supermarket;
    if(branch){
      stat(info,branch.name,branch.site);
      if(s.mode==='shop'){
        el(root,'h3','','On the shelves');
        const shelf=el(root,'div','pillset');
        for(const id of SUPERMARKETS[branch.chain].slice(1)){
          const item=byKey.get('stock/'+id);
          if(item)key(shelf,item.name,()=>api.visit(item));
          else el(shelf,'span','stat',ITEMS[id]?.name||human(id));
        }
      }
    }
  }
  if(row.section==='work'){
    const d=row.def;
    if(d.type==='fishing')return waters(root,api,savedKit);
    if(s.study)return notes(root,api,savedKit);
    if(['tree','rock','forage','garden','reclaim','hunt','dig','dive','hive'].includes(d.type)){
      const bar=el(root,'div','pillset');
      for(const [mode,name] of [['full','Ready'],['empty','Harvested']])key(bar,name,()=>{s.mode=mode;update();},s.mode===mode);
    }
    const info=el(root,'div','card stats');
    stat(info,'Skill',row.group);
    if(d.level)stat(info,'Level',d.level);
    if(d.tool)stat(info,'Tool',human(d.tool));
    if(d.gives&&ITEMS[d.gives]){
      const k=ITEMS[d.gives].equip?'armour':'stock';
      link(el(root,'div','pillset'),api,'Inspect '+ITEMS[d.gives].name,k+'/'+d.gives);
    }
  }
  if(row.section==='trail'){
    const bar=el(root,'div','pillset');
    const choose=(id,alt)=>{s.visitor=id;s.alternate=alt;viewer.reset();update();};
    key(bar,'Scenery',()=>choose(null,false),!s.visitor);
    for(const [i,g] of row.place.guests.entries()){
      key(bar,g.name,()=>choose(g.id,!!i),s.visitor===g.id);
      if(s.visitor===g.id){
        el(root,'p','stat',g.when);
        el(root,'p','',g.story);
      }
    }
    link(el(root,'div','pillset'),api,'Inspect '+row.place.itemName,'stock/'+row.place.item);
  }
  if(row.section==='stock'){
    const stats=el(root,'div','card stats');
    stat(stats,'Collection',row.group);
    if(row.kind==='catch')whereToFish(root,api);
    sourceLinks(root,api);
    if(row.item.heal)stat(stats,'Healing',row.item.heal+' HP');
    const action=row.item.roundKind;
    if(action)stat(stats,'Ammunition',human(action));
  }
}
