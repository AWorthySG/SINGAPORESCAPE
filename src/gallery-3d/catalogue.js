// Browse the same public catalogues as the game. No save, engine, remote
// account or content pack is created just to view a figure.
import { TEXTILE_PROJECTS,TEXTILE_SWATCHES } from '../data/textiles.js';
import { PATTERNS, LANDINGS, VOYAGES } from '../data/islandlife.js';
import { SAILING_PRACTICE } from '../data/sailing.js';
import { sailingPassage } from '../game/sailing.js';
import { LOOT } from '../arena/islandLoot.js';
import { listPorts,portTable } from './ports.js';
import { ROSTER } from '../preview-3d/classes.js';
import { classShelf } from '../data/classRoster.js';
import { wardrobes } from '../preview-3d/models/wardrobe.js';
import { AWAKENINGS } from '../data/awakenings.js';
import { RESIDENTS } from '../data/consequences.js';
import { MORAL_EVENTS } from '../data/moralEvents.js';
import { SETTLEMENT_RAIDS } from '../data/townRaids.js';
import { NPCS } from '../data/npcs.js';
import { ITEMS } from '../data/items.js';
import { OBJECTS } from '../data/objects.js';
import { RAIL_STATIONS } from '../data/transport.js';
import { stopCard } from '../world-3d/stationCard.js';
import { TRAILS } from '../data/hiddenTrails.js';
import { PET_BY_ID } from '../game/pets.js';
import { speciesFor } from '../world-3d/wildlife.js';
import { hasCatchModel } from '../preview-3d/models/catches.js';
import { canDisplayItem } from '../world-3d/replica.js';
import { supplyKind } from '../world-3d/items/stock.js';
import { fieldModel } from '../world-3d/field/index.js';
import { bossAnatomy } from '../data/bossAnatomy.js';
import { startStudy } from '../ui/bossStudy.js';
import { SUMMIT_PHASES } from '../data/summitCombat.js';

export const book={
  class:'Classes',hall:'Raid hall',work:'Life skills',sail:'Sailing',cloth:'Batik workshop',boss:'Bosses',animal:'Wildlife',people:'Townsfolk',pet:'Pets',
  rail:'MRT stations',port:'Towns and villages',guard:'Town guards',trail:'Hidden trails',armour:'Equipment',stock:'Items',
};
export const training={world:{station:()=>null},combatMode:()=>null,player:{},playMs:0};
export const collections=new Map(Object.keys(book).map(key=>[key,[]]));
export const byKey=new Map();
export const human=s=>s?String(s).replaceAll('_',' ').replace(/^./,c=>c.toUpperCase()):'';
export const colour=n=>'#'+n.toString(16).padStart(6,'0');
function add(section,id,name,group,note='',extra={}){
  const key=section+'/'+id;
  name=name||human(id);
  const row={section,id,key,name,group,note:typeof note==='string'?note:'',...extra};
  row.search=[name,group,extra.keywords,id].filter(Boolean).join(' ').replaceAll('_',' ').toLowerCase();
  collections.get(section).push(row);
  byKey.set(key,row);
}
const gathering={tree:'Woodcutting',rock:'Mining',fishing:'Fishing',forage:'Foraging',garden:'Gardening',farm:'Farming',
  orchid:'Orchids',raincap:'Foraging',hive:'Beekeeping',pen:'Husbandry',birdhook:'Songbirds',birdcorner:'Songbirds',
  orchidboard:'Orchids',waupole:'Kites',kitefield:'Kites',hunt:'Hunter',reclaim:'Freeganism',craft:'Crafting',
  build:'Construction',herblore:'Herblore',fletch:'Fletching',waubench:'Kites',homebench:'Construction',
  restore:'Archaeology',tinker:'Tinkering',enchant:'Enchanting',saw:'Construction',fire:'Firemaking',range:'Cooking',
  islandsite:'Island work',islandworkshop:'Island work',agility:'Agility',dig:'Archaeology',dive:'Diving'};
const gearNames={shield:'Off hand',weapon:'Weapons',feet:'Footwear',head:'Headgear',hands:'Gloves',amulet:'Neckwear',
  legs:'Legwear',body:'Body',cape:'Capes',ring:'Rings',ammo:'Ammunition'};
const inventory={furniture:'Furniture',dish:'Hawker dishes',orchid:'Orchids',kite:'Kites',relic:'Relics',
  catch:'Fish',gear:'Tools',carved:'Carvings',bossrelic:'Boss relics',antique:'Artefacts',decoy:'Hunting',
  bulb:'Christmas lights',gift:'Christmas gifts',dessert:'Festive treats',card:'Christmas cards',ornament:'Ornaments',
  bottle:'Bottles',find:'Field finds',material:'Materials',pinnacle:'Endgame prizes',gearbox:'Workshop',
  raw:'Ingredients',ammo:'Ammunition',food:'Food',tea:'Tea',farm:'Produce',potion:'Potions',tool:'Tools'};
export function assemble(){
  if(byKey.size)return;
  for(const job of classShelf(ROSTER)){
    const paths=AWAKENINGS[job.id];
    const keywords=[job.weapon,...job.skills.map(x=>x.name),...paths.flatMap(x=>[x.name,x.finisher])].join(' ');
    add('class',job.id,job.name,human(job.style),job.desc,{job,paths,keywords,accent:colour(wardrobes[job.id][1])});
  }
  add('hall','party','Party portrait','Planning','Arrange up to four classes and explore their team skills without joining an island.',{keywords:'guild party combos lineup portrait team'});
  for(const [id,it] of Object.entries(LOOT))add('hall',id,it.name,id==='token'?'Currency':'Raid relics',it.bonus,{loot:it});
  // The single-file gallery embeds the compact portraits and overseas
  // pictures. The larger species sheets are only on the hosted gallery.
  const offline=typeof document!=='undefined'&&!!document.getElementById('album-art');
  const settlements=new Map(SETTLEMENT_RAIDS.map(place=>[place.id,place]));
  for(const [id,d] of Object.entries(NPCS)){
    if(!speciesFor({npcId:id,def:d}))continue;
    const section=d.boss||d.worldBoss?'boss':d.attackable?'animal':'people';
    const group=section==='people'?human(d.role)||'Locals':d.summit?'Summit':d.monsoon?'Monsoon':d.parade?'Christmas':
      d.fieldParent?'Fieldwork':d.level>=10000?'Level 10,000+':d.level>=1000?'Level 1,000–9,999':d.level>=100?'Level 100–999':'Level 1–99';
    const home=d.settlement?settlements.get(d.settlement):null;
    const region=d.country||home?.country||'Singapore';
    const boss=section==='boss';
    const portrait=boss?'creatures/'+(region==='Singapore'?'boss-portraits':'overseas')+'/'+(d.fieldParent||id)+'.webp':null;
    // Only load a wildlife painting on request. The species sheet is
    // shared by its age groups, whereas the 3D specimen is keyed by id.
    const animal=section==='animal';
    const reference=animal&&(!offline||region!=='Singapore')?'creatures/'+(region==='Singapore'?'species':'overseas')+'/'+
      (d.artFamily||d.family||id)+'.webp':null;
    const lineage=boss?d.fieldParent||id:animal?d.family||id:null;
    const place=boss&&region!=='Singapore'?region:group;
    const keywords=[d.habitat,d.zone,region,group,d.occupation,home?.name,d.ability?.name,...(boss?bossAnatomy(id,d):[])].filter(Boolean).join(' ');
    add(section,id,d.name,place,d.examine,{def:d,keywords,level:d.level,portrait,reference,lineage,region,home:home?.name});
  }
  // These guests do not have permanent spawn rows. A portrait still
  // uses the same id as the actor who greets you on the street.
  const guest=(id,name,group,examine,zone='Singapore')=>{
    const def={name,level:0,attackable:false,examine,zone};
    add('people',id,name,group,examine,{def,region:'Singapore',level:0,keywords:zone});
  };
  for(const [id,d] of Object.entries(RESIDENTS))guest(id,d.name,'Neighbours',d.examine,d.region);
  for(const d of MORAL_EVENTS)guest('moral_'+d.id,d.name,'Encounters',d.text,d.zone);
  for(const [art,name] of [['life_auntie_kim','Auntie Mariam'],['villager','Iskandar'],
    ['town_kampong_salma','Salma'],['rq_madam_tan','Madam Tan']]){
    guest('homecoming_'+art,name,'Homecoming','A neighbour celebrating at the Monument.','Kampong Glam');
  }
  guest('event_merchant','Lost merchant','Encounters','A travelling merchant looking for the way home.');
  guest('story_messenger','Messenger','Encounters','A runner with a letter for you.');
  guest('town_guard','Town Guard','Encounters','A member of the town watch.');
  for(const [id,p] of Object.entries(PET_BY_ID)){
    if(!p?.npcId)continue;
    add('pet',id,p.name,'Companions',p.desc,{pal:p});
  }
  for(const [id,d] of Object.entries(OBJECTS)){
    if(!gathering[d.type])continue;
    if(!['tree','rock','fishing'].includes(d.type)&&!fieldModel({objId:id,def:d,x:0,y:0},training,false))continue;
    const keywords=d.type==='fishing'?[d.verb,d.water,...d.catches.map(c=>ITEMS[c.id]?.name)].join(' '):d.verb;
    add('work',id,d.name,gathering[d.type],d.examine,{def:d,keywords});
  }
  // Historical gear in a teaching diorama only. Don't add retired waters
  // to the live site index, travel menus, contracts or auto-gathering.
  for(const [id,title] of [['fishing_spot','Cast net'],['fishing_cage','Lobster pot'],['harpoon_spot','Harpoon']]){
    const def=OBJECTS[id];
    add('work',id,title+' demonstration','Fishing gear','A practice display of a retired technique.',{def,lesson:true,keywords:'Fishing'});
  }
  for(const stop of RAIL_STATIONS) {
    const card=stopCard(stop);
    add('rail',stop.id,stop.name,stop.line,stop.blurb,{stop:card.stop,landmark:card.landmark,
      keywords:[...stop.codes,stop.approach,card.captions.street].join(' ')});
  }
  listPorts(add);
  for(const entry of [...PATTERNS,...TEXTILE_PROJECTS]){
    const {id,name,level,steps}=entry;
    add('cloth',id,name,steps?'Wall hangings':'Scarves','',{entry,level,keywords:'textile arts wax dye '+(entry.motif||entry.dye)});
  }
  for(const entry of [...SAILING_PRACTICE,...VOYAGES]){
    const {from,to,legs,id,level}=entry;
    const name=entry.name||LANDINGS[from].name+' → '+LANDINGS[to].name;
    add('sail',id,name,legs?'Pilotage':'Crossings',entry.detail||'',{entry,level,keywords:from+' '+(to||'')+' sailing'});
  }
  for(const t of TRAILS)add('trail',t.id,t.place,human(t.skill),t.intro,{place:t,keywords:t.guests.map(g=>g.name).join(' ')});
  for(const [id,it] of Object.entries(ITEMS)){
    if(!it.name)continue;
    const fish=(id.startsWith('raw_')||id==='koi')&&hasCatchModel(id);
    if(!fish&&!canDisplayItem(id))continue;
    const section=it.equip?'armour':'stock';
    const kind=fish?'catch':it.equip?it.equip.slot:supplyKind(id,it)||(it.roundKind||it.tags?.includes('ammo')?'ammo':'treasures');
    const group=(it.equip?gearNames:inventory)[kind]||human(kind);
    add(section,id,it.name,group,it.examine||it.desc,{item:it,kind,keywords:[it.equip?.weaponType,it.fieldBase&&'fieldwork',it.equip?.family].filter(Boolean).join(' ')});
  }
  const az=(a,b)=>a.name.localeCompare(b.name,'en',{numeric:true});
  for(const [category,rows] of collections) {
    if(category==='class'||category==='trail'||category==='hall')continue;
    if(category==='boss'||category==='animal')rows.sort((a,b)=>a.level-b.level||az(a,b));
    else rows.sort(az);
  }
}
export function subjectOf(row) {
  const {section,id,name,def,stop}=row;
  if(section==='hall'){
    if(id==='party')return {type:'lineup',name,members:['pistoler','staff_nurse','knight','wizard']
      .map((cls,i)=>({cls,ready:i>0,online:true,leader:i===0}))};
    return {type:'raidRelic',name,id};
  }
  if(section==='cloth')return {type:'textile',name,mode:'cloth',entry:row.entry,steps:row.entry.steps||[TEXTILE_SWATCHES[id]],completed:0};
  if(section==='sail'){
    const {entry}=row;
    const passage=sailingPassage(entry,'gallery',.1,0,{practice:!!entry.legs});
    return {type:'pilot',name,from:entry.from,destination:entry.to,passage,serial:0};
  }
  if(section==='port')return portTable(row.place);
  if(section==='rail')return stopCard(stop);
  if(section==='animal'||section==='boss'||section==='people'||section==='guard'){
    const anatomy=def.boss&&bossAnatomy(id,def);
    const subject={name,type:'animal',id,def,mode:'idle',phase:0,part:-1,phases:SUMMIT_PHASES[id],
      parts:anatomy?[anatomy[0],anatomy[2],anatomy[4]]:null};
    if(anatomy)startStudy(subject);
    return subject;
  }
  if(section==='work')return {name,type:'source',id,mode:'full'};
  if(section==='pet')return {name,type:'pet',id:row.pal.npcId,pal:{id,coat:0},level:2,mode:'idle',pattern:0};
  if(section==='trail')return {name,type:'trail',place:id,alternate:false,keepsakes:2};
  if(row.kind==='catch')return {name,type:'catch',id};
  return {name,type:'gear',id};
}
