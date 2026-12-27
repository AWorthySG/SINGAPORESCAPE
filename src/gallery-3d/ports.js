import { buildOverseasWorld } from '../data/overseasWorld.js';
import { SETTLEMENT_RAIDS } from '../data/townRaids.js';
import { OBJECTS } from '../data/objects.js';
import { ITEMS } from '../data/items.js';
import { WATCH_ROLES,WATCH_NAMES,watchId } from '../data/raidWatch.js';
import { OVERSEAS_RESIDENTS } from '../data/overseasResidents.js';
import Malaysia from '../data/travelMalaysia.js';
import Indonesia from '../data/travelIndonesia.js';
import { raidBoard,boardFace,boardCondition } from '../ui/raidBoard.js';
import { el,key,option } from './library.js';

// Use the original terrain and town layout without constructing a server,
// new player, scene simulation or NPC AI. Discard a previous country once
// the player moves to another album page.
let coast;
export function listPorts(add) {
  for(const place of SETTLEMENT_RAIDS) {
    const words=place.districts.slice();
    for(const [i,role] of WATCH_ROLES.entries()) {
      const id=watchId(place.id,role),name=WATCH_NAMES[place.id][i]+' · '+role.name;
      words.push(name);
      add('guard',id,name,place.country,role.tip,{place,level:0,
        def:{family:id,name,color:'#32496b'},keywords:place.name+' '+role.name});
    }
    add('port',place.id,place.name,place.country,place.hook,{place,keywords:words.join(' ')});
  }
}
export function portTable(place) {
  if(coast?.country!==place.country){
    const land=buildOverseasWorld(place.country,place.country==='Malaysia'?Malaysia:Indonesia);
    coast={...land,terrainAt:(x,y)=>land.terrain[y*land.width+x]};
  }
  const lots=new Map();
  for(const o of coast.objects){
    if(o.portTown!==place.id||!o.sight)continue;
    const def={...OBJECTS[o.objId],examine:o.examine,name:o.displayName||OBJECTS[o.objId]?.name};
    lots.set(o.sight,{...o,def});
  }
  const s=raidBoard(coast,place,lots,0);
  for(const n of coast.npcSpawns) {
    const def=OVERSEAS_RESIDENTS[n.npcId];
    if(def?.settlement!==place.id)continue;
    s.rows.push({kind:'resident',key:n.npcId,id:n.npcId,name:def.name,
      x:n.x,z:n.y,note:def.occupation+' · '+def.examine,def});
  }
  return s;
}
export function selectLot(api,row){
  const s=api.s;
  s.selected=row;
  if(s.face)s.face=boardFace(row);
  api.viewer.reset();api.update();
}
export function portDetails(root,api){
  const {row,s,viewer,update}=api;
  const r=s.selected;
  el(root,'h2','',row.name);
  el(root,'p','help',s.face?'Drag the model to turn it.':'Tap a marker or choose a building, resident, guard or objective.');
  const ops=el(root,'div','pillset');
  key(ops,'District',()=>{s.close=false;s.face=null;viewer.reset();update();},!s.face&&!s.close);
  key(ops,'Nearby',()=>{s.face=null;s.close=true;viewer.reset();update();},!s.face&&!!s.close);
  key(ops,'Inspect',()=>{s.face=boardFace(r);viewer.reset();update();},!!s.face).disabled=r.kind==='objective';
  option(root,'Place or person',s.rows.map(n=>[n.key,n.name]),r.key,k=>selectLot(api,s.rows.find(n=>n.key===k)));
  const card=el(root,'div','card');
  el(card,'strong','',r.name);
  if(r.note)el(card,'p','',r.note);
  if(r.site){
    const state=r.site.siege;
    const hp=state?.rebuilding?-1:state?.hp??100;
    option(root,'Structure preview',[[100,'Intact'],[77,'Weathered'],[46,'Damaged'],[12,'Critical'],[0,'Razed'],[-1,'Rebuilding']],hp,key=>{
      r.site.siege={hp:Math.max(0,Number(key)),rebuilding:key==='-1'};
      if(s.face)s.face=boardFace(r);
      update();
    });
    key(root,s.face?.replay?'Stop preview':'Preview damage and repairs',()=>{
      const run=!s.face?.replay;
      s.face=boardFace(r);
      s.face.replay=run;
      viewer.reset();if(run)viewer.preview();update();
    },!!s.face?.replay);
    el(root,'p','stat',s.face?.replay?'Preview only · 5 minutes of repairs shown in seconds.':boardCondition(r));
    if(r.loot){
      el(root,'h3','','Building supplies');
      for(const [id] of r.loot.goods)el(root,'p','',ITEMS[id].name);
    }
  }
  el(root,'h3','','Expedition');
  el(root,'p','',row.note);
}
