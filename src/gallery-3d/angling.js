import { resourceCountries,resourcePlaces } from '../ui/resourceCountries.js';
import { TICK_MS, XP_RATE, LIFE_XP_BOOST } from '../config.js';
import { pastCapXpMult } from '../data/xp.js';
import { CLASSES, classGatheringRate } from '../data/classes.js';
import { ITEMS } from '../data/items.js';
import { TACKLE, fishingCastRate, selectCatches, siteLevel } from '../data/fishingWaters.js';
import { fishCatchXp } from '../game/skilling.js';
import { resourceXpMult, xpText } from '../game/skillset.js';
import { biteAt } from '../game/fishingConditions.js';
import { lureCondition } from '../game/lureWear.js';
import { castPeriod } from '../world-3d/fisheries.js';
import { dress } from './outfits.js';
import { byKey, collections } from './catalogue.js';
import { key, option, el } from './library.js';

const jobs=CLASSES.map(c=>[c.id,c.name]).sort((a,b)=>a[1].localeCompare(b[1]));
const labels={net:'Throw net',lobster_pot:'Lower pot',rod:'Cast & land',harpoon:'Harpoon'};
const times=[[6,'Dawn'],[12,'Day'],[18,'Dusk'],[23,'Night']];
const prefix=n=>(n>0?'+':'')+n+'%';
const fishName=id=>(ITEMS[id]?.name||id).replace(/^raw /i,'').replace(/^./,letter=>letter.toUpperCase());

function dressAngler(s,who,lookFor){
  s.angler=who;
  s.anglerKit=dress({classId:who},lookFor(who)).kit;
}
function preview(api,mode=true){
  const {s,viewer,update,row}=api;
  s.period=s.mode==='cast'?castPeriod(row.def):5.5;
  s.bounds=null;
  if(mode)viewer.reset();
  viewer.preview(s.mode==='cast'?s.period-.388:.238);
  update();
}
export function waterSetup(api,lookFor,seekFish){
  const {s,row}=api;
  const def=row.def;
  s.mode='cast';
  s.period=castPeriod(def);
  dressAngler(s,api.angler||api.classId,lookFor);
  s.rigs=Object.keys(TACKLE).filter(k=>Number.isFinite(siteLevel(def,k)));
  const usable=s.rigs.filter(k=>!seekFish||selectCatches(def,k,Infinity).some(e=>e.id===seekFish));
  s.rig=row.lesson?null:usable[0]||s.rigs[0];
  s.fish=seekFish||def.catches[0]?.id;
  s.level=0;
  s.hour=12;
  s.wet=0;
  s.low=false;
  s.wear=0;
  sample(s,def);
}
function sample(s,def){
  s.pool=s.rig?selectCatches(def,s.rig,s.level||Infinity):def.catches;
  if(!s.pool.some(c=>c.id===s.fish))s.fish=s.pool[0]?.id;
}
function condition(id,grade){
  const g={inventory:{count:()=>1}};
  const fresh=lureCondition(g,id);
  if(!fresh||!grade)return fresh;
  g.lureWear={[id]:grade===2?1:Math.floor(fresh.max*.45)};
  return lureCondition(g,id);
}
function choices(root,api){
  const {s,row,update}=api;
  const d=row.def;
  const change=()=>{sample(s,d);preview(api,false);};
  option(root,'Bait or lure',s.rigs.map(id=>[id,TACKLE[id].name+' · Lv '+siteLevel(d,id)]),s.rig,id=>{
    s.rig=id;s.wear=0;
    if(s.level<siteLevel(d,id))s.level=0;
    change();
  });
  const all=selectCatches(d,s.rig,Infinity);
  const start=siteLevel(d,s.rig);
  const levels=[...new Set([start,...all.map(c=>c.level).filter(level=>level>start)])].sort((a,b)=>a-b);
  option(root,'Fishing level',[[0,'All species unlocked'],...levels.map(l=>[l,'Lv '+l])],s.level,id=>{s.level=Number(id);change();});
  const rig=TACKLE[s.rig];
  const wear=condition(s.rig,s.wear);
  const box=el(root,'details','card');
  box.open=!!s.forecast;
  const info=el(box,'summary','', 'Fishing conditions');
  info.title='Compare time, weather, tide and wear';
  box.ontoggle=()=>{if(box.isConnected)s.forecast=box.open;};
  const set=(field,val)=>{s[field]=val;s.forecast=true;update();};
  option(box,'Time of day',times,s.hour,v=>set('hour',+v));
  option(box,'Weather',[[0,'Dry'],[1,'Rain'],[2,'Storm']],s.wet,v=>set('wet',+v));
  if(d.water!=='freshwater')option(box,'Tide',[[0,'High'],[1,'Low']],+s.low,v=>set('low',v==='1'));
  if(wear)option(box,'Lure condition',[0,1,2].map(n=>[n,n?condition(s.rig,n).damage:'New']),s.wear,v=>set('wear',+v));
  const bite=biteAt(d,s.rig,{hour:s.hour,wet:s.wet,low:s.low,wear});
  el(box,'p','',bite.factors.map(f=>f.name+' '+prefix(f.pct)).join(' · '));
  if(wear)el(box,'p','',wear.weakness);
  el(box,'p','',rig.description);
  const rate=classGatheringRate(s.angler,'fishing');
  const seconds=TICK_MS/(1000*fishingCastRate(0,rate,false,bite.mult));
  const heading=el(root,'div','card');
  el(heading,'strong','',seconds.toFixed(2)+' s per cast · '+prefix(bite.pct)+' conditions');
  el(heading,'p','',bite.period+' · '+bite.weather+(bite.tide?' · '+bite.tide:'')+' · '+rate+'× class speed');
}
function catches(root,api) {
  const {s,row,viewer,update}=api;
  const def=row.def;
  const total=s.pool.reduce((n,c)=>n+c.weight,0);
  const base=s.level||Math.max(siteLevel(def,s.rig),...s.pool.map(c=>c.level));
  const rate=XP_RATE*resourceXpMult('fishing')*LIFE_XP_BOOST*pastCapXpMult(base);
  const game={jobClass:s.angler,isNight:()=>Math.cos((s.hour/24-.5)*Math.PI*2)<-.2};
  el(root,'h3','','Catch list · Lv '+base);
  el(root,'p','','Pick a fish to see it land. Odds are for one catch. XP includes the selected class and level, before temporary buffs or trophy bonuses.');
  for(const c of s.pool){
    const active=c.id===s.fish;
    const rateXP=fishCatchXp(game,def,c)*rate;
    const pct=100*c.weight/total;
    const name=fishName(c.id);
    const btn=key(root,null,()=>{
      s.fish=c.id;
      viewer.preview(s.period-.389);
      update();
    },active,'btn-row fish-row');
    el(btn,'b','',name);
    el(btn,'span','',(pct===100?100:pct.toFixed(1))+'% · '+xpText(rateXP)+' XP');
  }
  el(root,'p','stat','Times assume a basic rod outside special schools. Tackle changes which fish bite. Weather changes how quickly they bite.');
}
export function waters(root,api,lookFor) {
  const {row,s}=api;
  const bar=el(root,'div','pillset');
  for(const [mode,label] of [['cast',labels[row.def.tool]||'Cast'],['full','Shoal']])key(bar,label,()=>{
    s.mode=mode;preview(api);
  },s.mode===mode);
  if(s.mode==='cast')option(root,'Angler',jobs,s.angler,id=>{
    api.angler=id;dressAngler(s,id,lookFor);preview(api,false);
  });
  const target=byKey.get('stock/'+s.fish);
  if(target)key(root,'Inspect '+fishName(s.fish),()=>api.visit(target),undefined,'accent wide');
  if(row.lesson||!s.rig)return;
  const names=resourceCountries(row.id).flatMap(c=>resourcePlaces(row.id,c));
  if(names.length)el(root,'p','','Also found at '+names.join(', ')+'.');
  choices(root,api);
  catches(root,api);
}
export function whereToFish(root,api){
  const sites=collections.get('work').filter(r=>!r.lesson&&r.def.type==='fishing'&&r.def.catches.some(c=>c.id===api.row.id));
  if(!sites.length)return;
  el(root,'h3','','Fish at');
  for(const site of sites)key(root,site.name,()=>api.visit(site,{fish:api.row.id}),undefined,'wide');
}
