// Identity is the combatant instance, not the uniform, name or current map
// position. New reinforcements must never inherit a defeated guard's order.
import { WATCH_ROLES, WATCH_NAMES, watchId } from '../data/raidWatch.js';
import { OVERSEAS_RESIDENTS } from '../data/overseasResidents.js';
import { siegeRoles } from '../data/raidDistricts.js';
import { raidSettlement } from '../data/townRaids.js';
import { buildingLoot,residentLoot } from '../game/buildingLoot.js';
import { streetObjective } from '../game/raidObjectives.js';

export function raidBoard(world,place,sites,tier,raid=null,hero=null,pillage=true){
  const centre=raid?.town||raidSettlement(world,place);
  if(!centre||!sites.size)return;
  const s={type:'stronghold',name:place.name,world,centre,place,tier,raid,hero,pillage,rows:[],actors:new Map(),pins:[],filter:'all'};
  for(const role of siegeRoles(place)){
    const site=sites.get(role);
    if(!site)continue;
    const [w,d]=site.def.footprint||[1,1];
    const row={kind:'building',key:role,site,name:site.def.name,note:site.examine||site.def.examine,
      x:site.x+(w-1)*.5,z:site.y-(d-1)*.5,
      loot:pillage?buildingLoot(place.id,role,tier):null,actor:site.siege?.target};
    s.rows.push(row);
  }
  if(!raid) {
    if(pillage){
      for(const [i,post] of WATCH_ROLES.entries()){
        const at=s.rows.find(r=>r.key===post.post);
        if(!at)continue;
        const id=watchId(place.id,post);
        const name=WATCH_NAMES[place.id][i]+' · '+post.name;
        s.rows.push({kind:'post',key:id,name,note:post.tip,id,
          x:Math.floor(at.x),z:at.site.y+1,def:{family:id,name,color:'#32496b'}});
      }
    }
    for(let i=0;i<3;i++){
      const objective=streetObjective({district:i,place,town:centre});
      s.rows.push({kind:'objective',key:'objective-'+i,name:objective.name,
        x:objective.x,z:objective.y,note:objective.instruction+'. '+objective.effect+'.'});
    }
  }
  refreshBoard(s);
  s.selected=s.rows.find(r=>r.actor&&r.actor===hero?.target)||
    s.rows.find(r=>r.site&&r.site===raid?.structure)||s.rows.find(r=>r.kind===(pillage?'building':'objective'))||s.rows[0];
  return s;
}
export function refreshBoard(s){
  const {raid,hero}=s;
  if(!raid)return;
  const active=new Set();
  const track=(actor,kind)=>{
    if(!actor||!actor.alive||actor.hp<=0||!Number.isFinite(actor.x+actor.y))return;
    let r=s.actors.get(actor);
    if(!r){
      const resident=kind==='resident'&&OVERSEAS_RESIDENTS[actor.npcId];
      r={kind,key:'unit-'+s.actors.size,actor,name:kind==='player'?'You':actor.name||actor.def?.name,
        id:actor.npcId,def:actor.def,note:resident?resident.occupation:actor.def?.examine,
        loot:resident?residentLoot(actor.npcId,raid.tier):null};
      s.actors.set(actor,r);
      s.rows.push(r);
    }
    r.x=actor.x;r.z=actor.y;
    active.add(r);
  };
  track(hero,'player');
  track(raid.foe,'foe');
  for(const n of raid.watch||[])track(n,n.reinforcement?'reserve':'guard');
  for(const n of raid.residents||[])track(n,'resident');
  for(const r of s.actors.values())r.gone=!active.has(r);
  const obj=raid.objective;
  if(obj&&!obj.done){
    if(s.task?.actor!==obj){
      if(s.task)s.task.gone=true;
      const task=s.task={kind:'objective',actor:obj,x:obj.x,z:obj.y,key:'mark-'+raid.district,
        name:obj.name,note:obj.instruction+'. '+obj.effect+'.'};
      s.rows.push(task);
    }
  }else if(s.task)s.task.gone=true;
  for(const row of s.rows)row.hidden=!!row.gone;
}
export function boardCondition(row){
  if(row.site){
    const hp=row.site.siege?.hp??100;
    return hp?hp+'% standing':row.site.siege?.rebuilding?'Rebuilding':'Razed';
  }
  if(row.kind==='objective')return row.gone?'Closed':'Optional objective';
  if(row.kind==='post')return 'Patrol post';
  const n=row.actor;
  if(!n?.alive||row.gone||!(n.hp>0))return 'Defeated';
  const pct=Math.ceil(n.hp*100/Math.max(1,n.maxHp||n.hp));
  const aid=n.respondingTo?.alive?'Helping '+n.respondingTo.name:n.protectedBy?'Guarded':
    row.kind==='reserve'?'Reinforcement':row.kind==='foe'?'Street guard':row.kind==='guard'?'Patrol':row.kind==='resident'?'Resident':'';
  return [aid,pct+'% HP'].filter(Boolean).join(' · ');
}
export function boardFace(row){
  if(row.site)return {type:'address',places:{spot:row.site},mode:'spot',name:row.name};
  if(row.id&&row.kind!=='player')return {type:'animal',mode:row.kind==='resident'?'idle':'attack',name:row.name,id:row.id,def:row.def};
}
// Canvas coordinates remain relative to the viewport so a portrait can
// be downsampled by the renderer, resized, or used by the offline album.
export function boardPick(s,u,v,w,h,zoom=1){
  if(s.face)return;
  let best=Infinity,hit;
  for(const {row,u:x,v:y} of s.pins){
    if(row.hidden||row.kind==='player'||s.filter!=='all'&&s.filter!==(row.site?'lots':'people'))continue;
    const dx=((x-.5)*zoom+.5-u)*w,dy=((y-.5)*zoom+.5-v)*h;
    const r=Math.max(18,Math.min(39,s.factor*w*zoom*(row.site?1.71:1.19)));
    const d=(dx*dx+dy*dy)/(r*r);
    if(d>1||d>=best)continue;
    best=d;hit=row;
  }
  return hit;
}
const dots={reserve:'#ff665c',guard:'#ffad58',foe:'#ef392d',post:'#ffab54',
  resident:'#bc9af6',player:'#81ffe1',objective:'#bcfb5a'};
export function paintBoard(s,g,w,h,zoom=1) {
  if(s.face)return;
  const viewWidth=g.canvas.getBoundingClientRect?.().width||w;
  const d=Math.max(1,Math.min(3,w/Math.max(1,viewWidth)));
  const radius=Math.max(3.25*d,Math.min(7.5*d,w*s.factor*.409*zoom));
  g.save();
  g.font='1000 '+Math.round(d*12.5)+'px Nunito, sans-serif';
  g.textBaseline='middle';g.textAlign='center';
  function stamp({row,u,v},on){
    const x=((u-.5)*zoom+.5)*w,y=((v-.5)*zoom+.5)*h;
    if(row.hidden||x<0||x>w||y<0||y>h)return;
    const hp=row.site?.siege?.hp;
    if(!on&&s.filter!=='all'&&s.filter!==(row.kind==='building'?'lots':'people'))return;
    const c=dots[row.kind]||(hp===0?'#859695':hp<100?'#ff9757':'#ffdf8c');
    const r=on?radius*1.44:radius;
    g.beginPath();g.arc(x,y,r,0,Math.PI*2);
    g.strokeStyle='#112b3a';g.lineWidth=1.395*d;
    g.fillStyle=c;g.fill();g.stroke();
    if(on){
      g.beginPath();g.arc(x,y,r+2*d,0,Math.PI*2);
      g.strokeStyle='#fff9c6';g.lineWidth=2*d;g.stroke();
      g.fillStyle='#184056';
      g.beginPath();g.arc(x,y,.45*r,0,Math.PI*2);g.fill();
    }else if(row.kind==='reserve'||row.kind==='objective'||row.kind==='foe'){
      g.fillStyle='#193845';g.fillText(row.kind==='objective'?'✦':'!',x,y+d*.4);
    }
  }
  let pick;
  for(const pin of s.pins){
    if(pin.row===s.selected)pick=pin;
    else stamp(pin,false);
  }
  if(pick)stamp(pick,true);
  g.restore();
}
