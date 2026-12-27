import {ITEMS} from '../data/items.js';
import {CLASSES,classGatheringRate,classProductionXpRate} from '../data/classes.js';
import {fieldMoves,fieldPeriod,recovers} from '../data/fieldStudy.js';
import {maxLevelFor,skillXpForLevel} from '../data/xp.js';
import {Skills,xpText} from '../game/skillset.js';
import {gatherSources,gatherXpUnit} from '../game/skillguide.js';
import {actionXp} from '../game/xprate.js';
import {toolBonus} from '../game/tools.js';
import {wholeNodeChance,SEAM_MULT} from '../game/jackpot.js';
import {gemChance} from '../game/skilling.js';
import {workingGear} from '../world-3d/items/working.js';
import {resourceCountries,resourcePlaces} from '../ui/resourceCountries.js';
import {byKey} from './catalogue.js';
import {dress} from './outfits.js';
import {el,option,key} from './library.js';

const classes=CLASSES.map(c=>[c.id,c.name]).sort((a,b)=>a[1].localeCompare(b[1]));
const tags={woodcutting:'axe',mining:'pickaxe',hunter:'snare',diving:'divegear',archaeology:'trowel'};
const large={woodcutting:'Whole tree',mining:'Whole seam',hunter:'Whole group',archaeology:'Whole trench',
  diving:'Whole reef',foraging:'Whole patch',freeganism:'Whole lot',farming:'Whole bed'};
const tools=new Map();
const sources=new Map();
const finds=new Map();
function index(){
  if(sources.size)return;
  for(const [id,item] of Object.entries(ITEMS)){
    const tag=item.tool;
    if(!tag||!Object.values(tags).includes(tag)||item.fieldBase)continue;
    if(!tools.has(tag))tools.set(tag,[]);
    tools.get(tag).push([id,item.name,item.toolLevel||1]);
  }
  for(const group of tools.values())group.sort((a,b)=>a[2]-b[2]||a[1].localeCompare(b[1]));
  for(const node of gatherSources()){
    const row=byKey.get('work/'+node.key);
    if(!row||!fieldMoves[row.def.type])continue;
    sources.set(node.key,node);
    for(const g of node.gives){
      if(!g.id)continue;
      if(!finds.has(g.id))finds.set(g.id,new Set());
      finds.get(g.id).add(row);
      row.search+=' '+(ITEMS[g.id]?.name||'').toLowerCase();
    }
    row.search+=' '+resourceCountries(row.id).join(' ').toLowerCase();
  }
}
export function workIndex(){index();}
export function sourceLinks(root,api){
  const list=finds.get(api.row.id);
  if(!list)return;
  const more=el(root,'details','card');
  el(more,'summary','','Gather at '+list.size+' '+(list.size>1?'places':'place'));
  for(const row of list)key(more,row.name,()=>api.visit(row,{find:api.row.id}),undefined,'wide');
}
function avail(node,level){
  const tag=tags[node.skill];
  const gear=tools.get(tag)?.filter(o=>o[2]<=level)||[];
  if(tag==='trowel'||tag==='divegear')gear.unshift(['','By hand']);
  return gear;
}
function look(s,id,lookFor){
  s.angler=id;
  s.anglerKit=dress({classId:id},lookFor(id)).kit;
}
export function setupStudy(api,lookFor,product){
  const {row,s}=api;
  const node=sources.get(row.id);
  if(!node)return;
  look(s,api.angler||api.classId,lookFor);
  s.mode=product?'work':'full';
  s.level=node.level;
  s.period=fieldPeriod;
  s.tool=avail(node,node.level)[0]?.[0];
  s.product=node.gives.find(g=>g.id===product)?.id||node.gives[0]?.id;
  s.study=node;
  sync(s,row.def);
}
function sync(s,d){
  const {study:node,level,angler:jobClass,tool}=s;
  const skills=s.skills??=new Skills(null);
  const {skill}=node;
  skills.xp[skill]=skillXpForLevel(skills,skill,level);
  skills.classProductionXpRate=id=>classProductionXpRate(jobClass,id);
  const inventory={slots:tool?[{id:tool}]:[],count:id=>id==='hunter_bait'&&s.bait?1:0};
  const participant={skills,jobClass,inventory,isNight:()=>s.night};
  const bonus=toolBonus(participant,tags[skill]);
  s.implement=workingGear(participant,fieldMoves[d.type][0],tool);
  s.reward=actionXp(participant,node);
  s.whole=large[skill]?wholeNodeChance(node,d,level,bonus.find):null;
  s.gems=skill==='mining'&&!d.gemRock?gemChance(level,bonus):null;
  s.speed=classGatheringRate(jobClass,skill);
}
const percent=chance=>Number((Math.min(1,chance)*100).toPrecision(3))+'%';

export function notes(root,api,lookFor){
  const {s,row,update,viewer}=api;
  const node=s.study,d=row.def;
  const bar=el(root,'div','pillset');
  function change(mode,still){
    s.period=mode==='work'?fieldPeriod:5.5;
    s.mode=mode;s.floor=0;s.actorsEnd=undefined;
    s.animated=true;s.bounds=null;
    viewer.reset();viewer.preview(still??(mode==='work'?1.241:0));update();
  }
  const moves=[['full','Ready'],['work',fieldMoves[d.type][1]]];
  if(recovers(d))moves.push(['empty',d.type==='tree'?'Stump':'Depleted']);
  for(const [id,label] of moves)key(bar,label,()=>change(id),s.mode===id);
  const countries=resourceCountries(row.id);
  el(root,'p','stat',countries.join(' · '));
  if(s.mode==='work'){
    const action=el(root,'div','pillset');
    for(const [title,at] of [['Contact',.873],['Find',1.265],...(recovers(d)?[['Regrowth',3.612]]:[])])key(action,title,()=>viewer.freeze(at));
  }
  const panel=el(root,'div','card');
  const stats=()=>{
    sync(s,d);update();
  };
  option(panel,'Class',classes,s.angler,v=>{
    look(s,v,lookFor);api.angler=v;sync(s,d);change('work');
  });
  const max=maxLevelFor(node.skill);
  const levels=[...new Set([node.level,...(tools.get(tags[node.skill])||[]).map(a=>a[2]),50,100,250,400,1000,5000,10000,max])]
    .filter(n=>n>=node.level&&n<=max).sort((a,b)=>a-b);
  option(panel,row.group+' level',levels.map(n=>[n,'Lv '+xpText(n)+(n===node.level?' · Unlock':'')]),s.level,id=>{
    s.level=+id;
    const allowed=avail(node,s.level);
    if(!allowed.some(a=>a[0]===s.tool))s.tool=allowed[0]?.[0];
    stats();
  });
  const gear=avail(node,s.level);
  if(gear.length)option(panel,'Tool',gear,s.tool,id=>{s.tool=id;sync(s,d);change('work');});
  if(node.skill==='hunter'||d.night){
    const on=el(panel,'div','pillset');
    if(d.night)key(on,'Night',()=>{s.night=!s.night;stats();},!!s.night);
    if(node.skill==='hunter')key(on,'Hunter bait',()=>{s.bait=!s.bait;stats();},!!s.bait);
  }
  el(panel,'strong','',xpText(s.reward)+' XP '+(node.tracking?'per find':gatherXpUnit[node.skill]||'per action'));
  el(panel,'p','','Class speed ×'+s.speed+' · Before temporary bonuses');
  if(s.whole!=null){
    el(panel,'p','stat',large[node.skill]+' · '+percent(s.whole));
    if(['tree','rock'].includes(d.type))el(panel,'p','','If any stock remains after a swing, this roll can award '+SEAM_MULT+'× what is left.');
    else if(d.picks)el(panel,'p','','The whole patch roll needs at least two picks left.');
  }
  el(root,'h3','','Possible finds');
  const routes=byKey.get('stock/'+s.product)||byKey.get('armour/'+s.product);
  if(routes)key(root,'Inspect '+routes.name,()=>api.visit(routes),undefined,'wide accent');
  for(const g of node.gives){
    if(!ITEMS[g.id])continue;
    const card=key(root,null,()=>{
      s.product=g.id;change('work',1.278);
    },s.product===g.id,'btn-row fish-row');
    const gem=g.gemShare||g.gemFindShare;
    const base=gem&&s.gems!=null?Math.min(1,s.gems)*gem:g.chance;
    el(card,'b','',ITEMS[g.id].name);
    el(card,'span','',g.offer?'Offer':base==null?'Find':base>=1?'Usual':percent(base));
  }
  el(root,'p','','Choose a find to see it in the replay. The listed chances cover ordinary rolls. Extra rewards and stock bonuses are separate.');
  const names=countries.flatMap(c=>resourcePlaces(row.id,c));
  if(names.length)el(root,'p','stat','Locations include '+names.join(', ')+'.');
}
