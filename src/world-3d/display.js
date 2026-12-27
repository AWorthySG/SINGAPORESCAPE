// Read-only models for the field guide. A subject belongs to one open page,
// never to a creature in the world. No attacks, target locks or item changes.
import { raidRelic } from './social/relics.js';
import { compareStands } from './items/comparison.js';
import { lineup } from './social/lineup.js';
import { duet } from './social/duet.js';
import { plan } from './ports/plan.js';
import { table } from './atlas/table.js';
import { diorama } from './trails/index.js';
import { tour } from './museum/gallery.js';
import { simLane } from './simLane.js';
import { awakeningTrial } from './awakeningTrial.js';
import { travelModel } from './travel.js';
import { plateModel } from './kitchen/menu.js';
import { hawkerGuest } from './kitchen/guest.js';
import { orchidBench } from './life/orchids.js';
import { flight } from './life/flight.js';
import { birdStand } from './life/birds.js';
import { nursery } from './life/nursery.js';
import { sport } from './sport/index.js';
import { squad } from './squad.js';
import { rehearsal } from './rehearsal.js';
import { textile } from './life/print.js';
import { pilot } from './pilot/index.js';
import { fieldStudy } from './fieldstudy.js';
import { fishingLesson } from './fisheries.js';
import { catchModel, hasCatchModel } from '../preview-3d/models/catches.js';
import { NPCS } from '../data/npcs.js';
import { OBJECTS } from '../data/objects.js';
import { petArtAlias } from '../render/petsprite.js';
import { stump } from '../preview-3d/garden.js';
import { creature, speciesFor } from './wildlife.js';
import { petModel, hasPetModel } from './creatures/pets.js';
import { growthKey, grove, outcrop, shoal } from './groves.js';
import { fieldModel } from './field/index.js';
import { portModel } from './ports/index.js';
import { stationModel } from './rail/index.js';
import { dollhouse } from './city/room.js';
import { furniturePiece } from './city/decor.js';
import { paradeTree,treeHit } from './winter/tree.js';
import { highTier } from './items/pinnacle.js';
import { souvenir } from './items/carvings.js';
import { monsoonRelic } from './items/relics.js';
import { movingItem } from './items/series.js';
import { pottery } from './items/pottery.js';
import { sharing } from './items/sharing.js';
import { reclaimed } from './items/recoveries.js';
import { durian } from './items/durian.js';
import { seal } from './items/sigils.js';
import { gadgetArt } from './items/machines.js';
import { findArt } from './items/finds.js';
import { modelOutfit } from './fitting.js';
import { replica } from './replica.js';
import { place } from './places.js';

function animal(m,s,t) {
  const {id,part=-1,parts,phase=0,mode}=s;
  const def=s.def?.family||s.def?.boss?s.def:NPCS[id]||s.def;
  if(!def)return;
  const age=(t%2.4)/2.4;
  const n={npcId:id,artId:s.artId,def,hp:100,maxHp:100,phaseNumber:phase+1,enraged:phase>0,
    windup:mode==='attack'&&age>.17&&age<.369};
  const model=speciesFor(n);
  if(!model)return;
  const info=parts&&{inspect:!!s.inspect,marks:parts.map((name,index)=>({
    part:{name},index,selected:part===index,visible:part===index,
    broken:s.breaks?s.breaks.includes(index):part===index&&!!s.break,
  }))};
  const swing=mode==='attack'?Math.min(1,Math.max(0,(age-.37)*2.64)):0;
  if(s.type==='speaker')s.host=!!model.name||id==='guide';
  creature(m,model,n,t,mode==='walk'?1:0,swing,0,false,info,s.speaking?s.gesture:null);
  s.anchor=info?.marks[part]?.point;
  if(s.inspect)s.anchors=info?.marks.map(mark=>mark.point);
}
function pet(m,s,t) {
  const {pal,level,pattern}=s;
  const key=pal.id.slice(4);
  const id=hasPetModel(key)?key:petArtAlias[pal.id]?.slice(4);
  if(!hasPetModel(id))return animal(m,s,t);
  const coat=pal.id==='pet_community_gardening'&&!pal.coat?{...pal,coat:3}:pal;
  petModel(m,id,t,s.mode==='walk'?Math.sin(16*t):0,coat,level,pattern);
}
function source(game,m,s,t) {
  const {id,crop,kind,art,stationId}=s;
  const def=OBJECTS[id];
  if(!def)return;
  const depleted=s.mode==='empty';
  s.animated=def.type==='fishing';
  const o={def,objId:id,art,stationId,x:0,y:0,depleted,kind,crop,
    growTotal:100,growLeft:depleted?100:s.mode==='sprout'?70:0};
  if (depleted) { o.crop=null; o.kind=null; }
  switch(def.type) {
    case 'tree': return depleted?stump(m,growthKey(o)):grove(m,growthKey(o),false);
    case 'rock': return outcrop(m,o,false);
    case 'fishing': return shoal(m,o,t,s.pool||def.catches,3,s.fish);
  }
  const field=fieldModel(o,game,false);
  const model=portModel(o,false,field)||stationModel(o,false,game.world)||(!field&&place(o,false,game));
  if(model){
    s.animated=!!model[5];
    model[0](m);
    model[5]?.(m,t);
  } else if(field) {
    s.animated=!!field[4];
    field[0](m);
    field[4]?.(m,t);
  }
}

function bounds(m,tilt) {
  // Frame a full revolution, then retain it through the entire motion.
  // A harvested stump consequently looks small next to the original tree.
  let r=.05,top=-Infinity,bottom=Infinity;
  const c=Math.cos(tilt),s=Math.sin(tilt);
  for(let i=0;i<m.count*9;i+=9){
    const x=m.data[i],y=m.data[i+1],z=m.data[i+2];
    const radius=Math.sqrt(x*x+z*z);
    r=Math.max(r,radius);
    top=Math.max(top,c*y+s*radius);
    bottom=Math.min(bottom,c*y-s*radius);
  }
  return {r,mid:(top+bottom)*.5,h:Math.max(.12,top-bottom)};
}

export function displayModel(game,m,subject,time,yaw,tilt,width,height) {
  const s=subject;
  m.reset();
  // Posed lessons split the mesh into ground and actors. Clear these
  // offsets when switching back to the much shorter product mesh.
  if(s.type==='source'||s.site){s.floor=0;s.actorsEnd=undefined;}
  if(s.type==='stronghold'){
    if(!s.face)return plan(game,m,s,time,yaw,tilt,width,height);
    s.floor=0;s.actorsEnd=undefined;s.edge=undefined;
    return displayModel(game,m,s.face,time,yaw,Math.min(tilt,.345),width,height);
  }
  if(s.type==='source'&&s.mode==='work')return fieldStudy(game,m,s,time,yaw,tilt,width,height,source);
  if(s.mode==='cast'&&((s.type==='source'&&OBJECTS[s.id]?.type==='fishing')||s.site))return fishingLesson(game,m,s,time,yaw,tilt,width,height);
  if(s.type==='atlas')return table(game,m,s,width,height,source,animal);
  if(s.type==='trail')return diorama(m,s,time,yaw,tilt,width,height);
  if(s.type==='museum')return tour(m,s,time,yaw,tilt,width,height);
  if(s.type==='simulator')return simLane(m,s,time,yaw,tilt,width,height);
  if(s.type==='awakening')return awakeningTrial(game,m,s,time,yaw,tilt,width,height);
  if(s.type==='pilot')return pilot(game,m,s,time,yaw,tilt,width,height);
  if(s.type==='sport')return sport(game,m,s,width,height);
  if(s.type==='tradepair'||s.type==='gear'&&s.mode==='pair'){
    return compareStands(m,s,time,yaw,tilt,width,height);
  }
  if(s.type==='lineup')return lineup(game,m,s,time,yaw,tilt,width,height);
  if(s.type==='duet')return duet(game,m,s,time,yaw,tilt,width,height);
  if(s.type==='squad')return squad(game,m,s,time,width,height);
  if(s.type==='drill')return rehearsal(game,m,s,time,width,height);
  if(s.type==='raidRelic')raidRelic(m,s.id,time);
  else if(s.type==='textile')textile(game,m,s,time);
  else if(s.type==='nursery')nursery(m,s,time);
  else if(s.type==='dish')plateModel(m,s,time);
  else if(s.type==='guest')hawkerGuest(m,s,time);
  else if(s.type==='songbird')birdStand(m,s,time);
  else if(s.type==='orchids')orchidBench(m,s,time);
  else if(s.type==='wau')flight(m,s,time);
  else if(s.type==='animal'||s.type==='speaker')animal(m,s,time);
  else if(s.type==='pet')pet(m,s,time);
  else if(s.type==='source')source(game,m,s,time);
  else if(s.type==='address')travelModel(game,m,s,time);
  else if(s.type==='room')dollhouse(m,s,time,yaw);
  else if(s.type==='furniture')furniturePiece(m,s.id,time);
  else if(s.type==='serving'){
    if(s.mode==='plate')replica(m,s.plate);
    else {
      const flat=/ray|crab|lobster/.test(s.raw);
      m.group(0,0,0,flat?-.26:1.274,()=>catchModel(m,s.raw,time),1,flat?-.218:0,flat?0:-.394);
    }
    if(s.current!==s.mode){s.current=s.mode;s.bounds=null;}
  }
  else if(s.type==='potion'){
    if(s.current!==s.mode){s.current=s.mode;s.bounds=null;}
    replica(m,s.mode);
  }
  else if(s.type==='parade'){
    if(s.mode==='fir')paradeTree(m,s,time);
    else if(s.mode==='lamp')replica(m,s.light);
    else animal(m,{id:s.id,mode:'attack'},time);
    if(s.current!==s.mode){s.current=s.mode;s.bounds=null;}
  }
  else if(s.type==='pinnacle'){
    if(s.mode===s.id)highTier(m,s.id,time);
    else if(s.sources.includes(s.mode))animal(m,{id:s.mode,mode:'attack'},time);
    else replica(m,s.mode);
  }
  else if(s.type==='treasure'){
    replica(m,s.mode==='scroll'?s.item:s.mode==='casket'?s.casket:s.mode);
  }
  else if(s.type==='carving'){
    if(s.mode==='carving')souvenir(m,s.id,time);
    else source(game,m,{id:s[s.mode]},time);
    if(s.current!==s.mode){s.current=s.mode;s.bounds=null;}
  }
  else if(s.type==='relic'){
    if(s.mode==='relic')monsoonRelic(m,s.id,time);
    else if(s.mode==='boss')animal(m,{id:s.boss,mode:'attack'},time);
    else replica(m,s.mode);
    if(s.current!==s.mode){s.current=s.mode;s.bounds=null;}
  }
  else if(s.type==='series'){
    if(s.motion)movingItem(m,s.mode,time);
    else if(s.open)pottery(m,s.mode,true);
    else replica(m,s.mode);
  }
  else if(s.type==='sharing')sharing(m,s,yaw);
  else if(s.type==='appliance'){
    reclaimed(m,s.id,s.mode==='active');
    // Keep the hinge, feet and switch in place as the lid opens.
    if(s.id==='rescue_laptop')s.bounds={r:.646,h:1.106,mid:.365};
    if(s.id==='rescue_rice_cooker')s.bounds={r:.709,h:1.479,mid:.629};
  }
  else if(s.type==='durian'){
    durian(m,s.id,s.mode);
    if(s.current!==s.mode){s.current=s.mode;s.bounds=null;}
  }
  else if(s.type==='binding'){
    seal(m,s.forms[s.mode],time);
    s.bounds={r:.476,mid:.421,h:1.134};
  }
  else if(s.type==='gadget'){
    gadgetArt(m,{kind:s.kind,grade:s.mode},time+.147);
    // Include the fully extended piston, lid, trap and turning rotors in
    // the first frame's composition. Breathing room also keeps it steady.
    const dim={toolkit:[.99,.49,1.55],spring_trap:[.59,.349,.979],pollinator_drone:[.719,.465,1.004],
      bellows_pump:[.552,.472,1.161]}[s.kind];
    if(dim)s.bounds={r:dim[0],mid:dim[1],h:dim[2]};
  }
  else if(s.type==='bycatch')findArt(m,s.id,time);
  else if(s.type==='gear'&&s.fit){
    if(!s.freeTilt)tilt=.167;
    modelOutfit(m,s,time,tilt);
  }else if(s.type==='gear'){
    s.floor=0;
    const current=s.mode==='worn'?s.worn:s.mode==='find'?s.find:s.id;
    const damage=s.mode==='fresh'?0:(s.damage||0);
    if(s.current!==current||s.showDamage!==damage){
      s.current=current;s.showDamage=damage;s.bounds=null;
    }
    replica(m,current,damage);
  }
  else if(s.type==='catch'&&hasCatchModel(s.id))catchModel(m,s.id,time);
  if(!m.count)return null;
  const {r,mid:centre,h}=s.bounds??=bounds(m,tilt);
  const watch=s.type==='animal'&&s.id?.startsWith('watch_');
  // A spear extends nearly two tiles in the thrust. A radius around the
  // spear tip would halve the apparent height of the guard facing us.
  const aside=watch&&s.mode==='attack'?Math.sin(yaw):0;
  const mid=watch?.903:s.host?centre+.184*h:centre;
  const gain=s.type==='animal'?.806:s.type==='gear'&&s.zoom?1.334:.913;
  const focal=watch?Math.min(width/(2.062+1.192*Math.abs(aside)),height/(2.189+.254*Math.abs(Math.sin(tilt)))):
    s.host?height*1.423/h:gain*Math.min(width/(r*2),height/h);
  const c=Math.cos(tilt),v=Math.sin(tilt);
  const a=Math.cos(yaw),b=Math.sin(yaw);
  const right=[a,0,b],up=[v*b,c,-v*a],forward=[b*c,-v,-a*c];
  const eye=up.map((n,i)=>mid*n-forward[i]*9+aside*.544*right[i]);
  if(s.type==='room') {
    const {dx,dz}=s.footprint;
    s.hit=(u,w)=>{
      const right=(u-.5)*width/focal,top=(.5-w)*height/focal+mid;
      const cross=(top-.083*c)/v;
      const x=a*right+b*cross,z=b*right-a*cross;
      let nearest=.651,index=null;
      for(const node of s.nodes){
        const rx=a*node.x+b*node.z;
        const ry=v*(b*node.x-a*node.z)+c*.477;
        const score=Math.hypot(rx-right,(ry-top)*.864);
        if(score<nearest){nearest=score;index=node.i;}
      }
      const inside=Math.abs(x)<=dx*.5+.624&&Math.abs(z)<=dz*.5+.505;
      return {x:50+100*x/dx,y:50+100*z/dz,inside,index};
    };
  }
  if(s.type==='parade')treeHit(s,{right,up,forward},mid,width,height,focal);
  const project=pin=>pin?{
    x:.5+(a*pin.x+b*pin.z)*focal/width,
    y:.5-(up[0]*pin.x+c*pin.y+up[2]*pin.z-mid)*focal/height,
    radius:Math.max(.055,Math.min(.191,Math.max(pin.rx,pin.ry)*focal/height)),
  }:null;
  s.point=project(s.anchor);
  if(s.inspect&&s.anchors)s.targets=s.anchors.map(project);
  return {parallelView:true,width,height,focal,eye,right,up,forward};
}
