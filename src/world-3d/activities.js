// Clocks, tiles and eligibility come from the live simulation. These marks
// are presentation only and disappear when the underlying activity ends.
import { digMarker } from './items/treasure.js';
import { TICK_MS } from '../config.js';
import { catchModel, catchPigment } from '../preview-3d/models/catches.js';
import { getItem } from '../data/items.js';
import { trackInfo } from '../game/bossfinder.js';
import { inWarmth, warmthPct, warmthRadius } from '../game/bonfire.js';
import { bead, blossom, rosette } from './ports/masonry.js';
import { elevation } from './view.js';

const gold=0xffd750,cream=0xfff2ca,navy=0x253549,mint=0x5bffd5,blue=0x7de7ff;
const tau=2*Math.PI;
const stamp=ticks=>{
  const s=Math.max(0,Math.ceil(ticks*TICK_MS/1000));
  return s<60?s+'s':Math.floor(s/60)+'m '+(s%60)+'s';
};
function headstone(m){
  m.ellipsoid(0,.034,0,.443,.109,.371,0x649d4a,10,5);
  m.block(0,.171,0,.602,.131,.343,0x717a93,.048);
  m.box(0,.417,0,.489,.45,.187,0xaabac9);
  m.ellipsoid(0,.631,0,.244,.233,.094,0xaabac9,12,7);
  for(const d of [-1,1]){
    m.box(0,.507,.098*d,.056,.386,.027,navy);
    m.box(0,.581,.098*d,.258,.062,.026,navy);
    rosette(m,d*.225,.112,.151,.161,0x38804a,5,.66);
    blossom(m,d*.218,.179,.184,.076,cream);
  }
}
function mudflat(m){
  m.box(0,.013,0,1.013,.091,.746,0x96755c);
  m.box(0,.061,0,1.017,.038,.522,0xc3a37a);
  for(let j=-1;j<=1;j++)m.ellipsoid(j*.31,.099,.139*(j===0?1:-1),.061,.044,.046,cream,6,4);
}

function tide(scene) {
  const {game,view,instances}=scene,route=game.world.tidalRoute;
  if(!route?.open)return;
  const yaw=route.start.y===route.end.y?0:Math.PI/2;
  for(const tile of route.tiles){
    const x=tile.x+.5,z=tile.y+.5;
    if(view.inFrame(view.project(x,z)))instances.put('mudflat',mudflat,x,elevation(game.world,x,z),z,yaw);
  }
}

// The ordinary bank shows a few fish. A visiting or event school adds
// an outer ring, the exact guaranteed species and time left at this spot.
export function school(scene,o,x,y,z,hot) {
  const {game,view,overlay,mesh,clock,calm}=scene;
  if(!o.schoolFish&&!o.eventSchool)return false;
  const sc=game.fishSchools?.at(o)??o.eventSchool;
  if(!sc||sc.until<=game.tickCount)return false;
  const count=game.lowFx?4:8;
  const t=calm?0:clock*1.612;
  for(let i=0;i<count;i++){
    const a=t+tau*i/count,r=.61+.17*(i%3);
    const px=x+Math.sin(a)*r,pz=z+Math.cos(a)*r;
    mesh.group(px,y+.05,pz,a+1.571,()=>{
      if(i<2&&!game.lowFx&&hot) {
        mesh.group(0,.009,0,0,()=>catchModel(mesh,sc.fishId,t+i,true),.354);
        return;
      }
      mesh.ellipsoid(0,0,0,.063,.049,.137,i%3===0?catchPigment(sc.fishId,blue):navy,7,4);
      mesh.tri([0,0,-.087],[.066,.028,-.208],[-.065,.028,-.208],navy);
      if(!game.lowFx)mesh.ellipsoid(0,.049,.019,.018,.016,.081,cream,5,3);
    });
  }
  if(!game.photoMode){
    const item=getItem(sc.fishId);
    const name=(item?.name||'Fish').replace(/^Raw /,'');
    const text=name+' · 2× speed · '+stamp(sc.until-game.tickCount);
    overlay.tag(view.project(x,z,.59),text,hot?9:6,'friend',null,null,null,{kind:'obj',ref:o});
    scene.ring(x,z,.984+.053*Math.sin(t*2),blue,.043);
  }
  return true;
}

function fires(scene) {
  const {game,view,overlay,marks,clock,calm}=scene;
  for(const fire of game.world.emberSources()) {
    if(fire.def.type!=='fire')continue;
    const r=warmthRadius(fire),{x,y:z}=fire;
    if(Math.abs(x-view.x)>view.radius+r||Math.abs(z-view.z)>view.radius+r)continue;
    const fade=game.lowFx?0:calm?.093:.09+.022*Math.sin(clock+z);
    marks.square(x,z,r,0xffb351,.027,fade);
    if(game.hover?.obj===fire||inWarmth(fire,game.player.x,game.player.y))
      overlay.tag(view.project(x+.5,z+.5,1.162),'Warmth · +'+warmthPct(fire)+'% damage',4,'quest');
  }
}

function raidPoint(scene,pulse) {
  const {game,view,marks,overlay,locations}=scene;
  const raid=game.townRaid;
  if(!raid?.foe?.alive||raid.foe.hp<=0||!game.player.alive)return;
  const who=locations.get(raid.foe);
  if(who)scene.ring(who.x,who.z,Math.max(.794,(who.w||1)*.625)+pulse,gold,.047);
  const pt=raid.objective;
  if(!pt||pt.done)return;
  const {x,y}=pt,cx=x+.5,z=y+.5;
  marks.square(x,y,1,navy,.121);
  marks.square(x,y,1,mint,.067,.153);
  const v=Math.max(0,Math.min(1,pt.progress||0));
  if(v) {
    // Keep the load inside the square. A link persists across the two
    // stations while a hold resets when the character steps outside.
    for(let i=0;i<3;i++){
      const u=y+1.5-i;
      marks.line(x,u,x+1,u,.864,mint,.424*Math.max(0,Math.min(1,v*3-i)));
    }
  }
  marks.ring(cx,z,.53,navy,.156);marks.ring(cx,z,.53,mint,.073);
  if(pt.kind==='hold')for(const d of [-1,1]){
    marks.line(cx-.203,z+.293*d,cx+.203,z+.293*d,.066,gold);
    marks.line(cx-.203,z-.293*d,cx+.203,z+.293*d,.066,gold);
  }else if(pt.kind==='link'){
    for(const d of [-1,1])marks.ring(cx+.142*d,z,.183,gold,.063);
  }else{
    marks.line(cx-.285,z+.229,cx+.246,z+.229,.081,gold);
    marks.line(cx-.139,z+.225,cx+.099,z-.199,.074,gold);
    marks.ring(cx+.121,z-.213,.09,gold,.113);
  }
  const caption=pt.kind==='link'?(v?'2/2':'1/2'):pt.kind==='hold'&&v?Math.round(v*100)+'%':pt.instruction;
  overlay.tag(view.project(cx,z,.826),pt.name+' · '+caption,9,'friend',null,null,null,{kind:'walk',ref:pt});
}

export function activities(scene){
  const {game,view,overlay,instances,marks,calm,clock,shadows}=scene;
  tide(scene);
  const g=game.play?.grave;
  const pulse=calm?0:.054*Math.sin(clock*5);
  if(g&&g.left>0) {
    const x=g.x+.5,z=g.y+.5,at=view.project(x,z,.954);
    if(view.inFrame(at,2)){
      instances.put('headstone',headstone,x,elevation(game.world,x,z),z);
      shadows.at(x,z,.457,.398,.467);
      if(!game.photoMode){
        marks.ring(x,z,.556+pulse,blue,.069);
        overlay.tag(at,'Recover items · '+stamp(g.left),10,'friend',null,null,null,{kind:'walk',ref:g});
      }
    }
  }
  if(game.photoMode)return;
  fires(scene);
  raidPoint(scene,pulse);
  const clue=!game.world.country&&game.clue;
  const spot=clue&&clue.spots[clue.step];
  if(spot) {
    const x=spot.x+.5,z=spot.y+.5,at=view.project(x,z,1.04+pulse);
    if(view.inFrame(at,2)){
      marks.ring(x,z,.478+pulse,gold,.067);
      instances.put('trail-spade',digMarker,x,elevation(game.world,x,z),z,view.angle);
      const near=Math.max(Math.abs(game.player.x-spot.x),Math.abs(game.player.y-spot.y))<=1;
      const carry=near&&game.inventory.count(clue.item)>0;
      const label=carry?'Dig':near?'Bring scroll':'Clue';
      overlay.tag(at,label+' · '+(clue.step+1)+' / '+clue.spots.length,8,'quest',null,null,null,{kind:'dig',ref:spot});
    }
  }
  const track=game.bossTrack&&trackInfo(game);
  if(track) {
    const x=track.x+.5,z=track.y+.5;
    if(view.inFrame(view.project(x,z),3)) {
      marks.ring(x,z,1.183+pulse,navy,.134);
      marks.ring(x,z,1.183+pulse,gold,.074);
      if(track.status?.state==='respawning') {
        const text=track.name+' · back in '+track.status.secs+'s';
        overlay.tag(view.project(x,z,.713),text,9,'boss',null,null,null,{kind:'walk',ref:track});
      }
    }
  }
}
