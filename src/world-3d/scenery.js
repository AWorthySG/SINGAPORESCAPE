import {bankPool} from './waters.js';
import {rockHeight} from './field/minerals/index.js';
import {harvest,gatheringLabel} from './regrowth.js';
import { lampAt } from './lanterns.js';
import { TILE } from '../config.js';
import { ObjectWindow } from '../render/objectWindow.js';
import { visibleDistrictScenery } from '../render/districtscenery.js';
import { groundLoot } from './treasure.js';
import { objectLabelAlpha } from '../render/worldlabels.js';
import { wayfindingInfo } from '../game/wayfinding.js';
import { fishBank, bankHeight } from './field/fishing.js';
import { fieldArt } from './paint/field.js';
import { clamp } from '../preview-3d/camera.js';
import { elevation } from './view.js';
import { growth, growthKey, treeModel, outcrop, shoal } from './groves.js';
import { fieldModel } from './field/index.js';
import { school } from './activities.js';
import { services, ticketWindow } from './city/service.js';
import { displays, trophies } from './city/keepsakes.js';
import { customers } from './city/queue.js';
import { neighbourhood } from './city/neighbourhood.js';
import { vista } from './city/vistas.js';
import { stationModel } from './rail/index.js';
import { portModel } from './ports/index.js';
import { worldCollapse } from './ports/fall.js';
import { siegeDetails, shudder } from './ports/siege.js';
import { place, fallen } from './places.js';

function flames(m,x,y,z,w,t,far) {
  for (let j=0;j<(far?3:7);j++) {
    const p=t*3+j*2.35, height=.3+.16*Math.sin(p);
    const a=x+Math.cos(2.45*j)*w*.33,b=z+Math.sin(2.45*j)*w*.16;
    m.frustum(a,y+height,b,.17,.014,height*2,0xf0582e,6);
    m.frustum(a+.021,y+.18,b+.076,.115,.02,.39,0xffbd2c,6);
    if(!far)m.ellipsoid(a+.07*Math.sin(p),y+height*1.8+.14,b,.032,.064,.032,0xffe278,5,3);
  }
}

// A wide field of view or low-effects mode can select a lightweight
// silhouette well before the distance cut-off. Give the mesh builder
// the same hint for bevels, foliage, skylight and the shared buffer key.
function putSite(instances,lod,close,key,draw,x,y,z,yaw,scale,lean,cut) {
  instances.put(key,draw,x,y,z,yaw,scale,lean,cut,0,null,lod,close);
}

function drawObject(scene,o,decor) {
  const {game,view,art,instances,shadows,mesh,now,clock,overlay}=scene;
  const def=o.def||{}, type=def.type, id=o.objId, [fw,fd]=def.footprint||[1,1];
  const x=o.x+fw*.5,z=o.y+1-fd*.5;
  const pad=Math.max(4,fw+1);
  if(view.sectors?.outside(x,z,pad))return;
  const y=elevation(game.world,x,z);
  const base=view.onScreen(x,y,z,scene.objectPoint??={});
  if (!view.inFrame(base,pad)) return;
  const d=Math.hypot(view.x-x,view.z-z);
  const hover=game.hover?.obj===o, building=o.siege?.target;
  const target=building&&(game.player.target===building||game.worldSelection?.ref===building);
  const selected=target||game.worldSelection?.ref===o||game.player.action?.obj===o;
  const hot=selected||hover||!!(building&&(game.hover?.npc===building||game.aim?.foe===building));
  const route=!decor&&!o.art?.startsWith('overseas/')&&(o.sign||type==='transport'||type==='ferry')&&wayfindingInfo(game.world,o);
  // At a wide zoom keep a small area of detailed scenery where the
  // player is standing. Keep the existing low-effects budget on phones.
  const nearby=d<=(scene.small?2.9:4.3)&&!game.lowFx&&base.scale>=16;
  const lod=!hot&&!nearby&&(d>12||base.scale<25||game.lowFx&&d>5);
  // Keep expensive close-ups local. The ordinary and distance meshes
  // remain cached independently when the player steps away from a site.
  const close=!game.lowFx&&!game.desktopEco&&!game.fxTrim&&!lod&&(
    game.photoMode?d<(scene.small?2.95:5.35)&&base.scale>44:
    !scene.small&&!(game.autoRenderStep>=1)&&nearby&&(selected||d<1.92&&base.scale>76));
  const sway=!scene.calm&&o.shakeT>0?.055*Math.sin(o.shakeT*.09)*Math.min(1,o.shakeT/280):0;
  const yaw=(o.x*5+o.y*17)%12*.52;
  // Full-size geometry, contact shadows and pointer bounds at every angle.
  const hidden=(w,h,depth)=>view.sight.mask(view,o,x,y,z,w,h,depth);
  let w=1,h=1.1,box,cut=0,schoolHere=false;
  const animate=(motion,cx,size,t)=>{
    const m=scene.covering(cut,scene.figures);
    m.group(cx,y,z,0,()=>motion(m,t),size);
  };
  const field=!decor&&id&&type?fieldModel(o,game,lod):null;
  const port=portModel(o,lod,field);
  const rail=!port&&stationModel(o,lod,game.world);
  const model=port||rail||(decor&&(vista(o,lod)||neighbourhood(o,lod)))||(!field&&id&&type?place(o,lod,game):null);
  if (type==='tree') {
    const key=growthKey(o),[height,r]=growth(key);
    const s=.9+.034*((o.x*5+o.y*7)%6);
    w=r*2*s; h=height*s;
    if (o.depleted) { w=.73; h=.48; }
    else cut=hidden(w,h,r*1.9);
    const size=o.depleted?1:s;
    const far=lod||!hot&&!nearby&&(d>(scene.small?6.8:9.7)||base.scale<31);
    harvest(scene,o,key,x,y,z,yaw,s,!far);
    putSite(instances,far,close,'tree/'+key+'/'+fieldArt(o)+'/'+far,m=>treeModel(m,o,far,key),
      x+sway,y,z,yaw,size,o.depleted||scene.calm?0:scene.renderer.amb.lean(o,now),cut);
    shadows.at(x,z,w*.54,w*.39,.39);
    shadows.at(x+.048,z-.024,.31,.238,.45);
  } else if (type==='rock') {
    w=1.34; h=rockHeight(o);
    harvest(scene,o,id,x,y,z,yaw,1,!lod);
    putSite(instances,lod,close,'ore/'+fieldArt(o)+'/'+!!o.depleted+'/'+lod,m=>outcrop(m,o,lod),x+sway,y,z,yaw);
    shadows.at(x,z,.659,.491,.49);
  } else if (type==='fishing') {
    w=1.121; h=bankHeight(o);
    if (!o.depleted) {
      schoolHere=school(scene,o,x,y,z,hot);
      putSite(instances,lod,close,'bank/'+fieldArt(o)+'/'+lod,m=>fishBank(m,o,lod),x,y,z,0);
      const pool=bankPool(game,o,hot);
      if(lod)instances.put('shoal/'+id+'/'+fieldArt(o),m=>shoal(m,o,0,def.catches,0),x,y,z,yaw+(scene.calm?0:clock*.58));
      else {
        const detail=hot?(game.lowFx?1:3):game.lowFx||d>6?0:1;
        const schoolId=schoolHere&&(game.fishSchools?.at(o)??o.eventSchool)?.fishId;
        mesh.group(x,y,z,yaw,()=>shoal(mesh,o,scene.calm?0:clock,schoolId?[{id:schoolId}]:pool,detail));
      }
    }
  } else if (!port&&o.siege?.hp===0) {
    w=fw; h=o.siege.rebuilding?2:.61;
    cut=hidden(w,h,fd);
    instances.put('ruins/'+fw+'/'+fd+'/'+o.siege.rebuilding,m=>fallen(m,fw,fd,o.siege.rebuilding),x,y,z,0,1,0,cut);
    shadows.at(x,z,fw*.61,fd*.6);
  } else if (field&&!port) {
    const [bake,width,height,state,motion]=field;
    w=width; h=height;
    cut=hidden(w,h,fd);
    putSite(instances,lod,close,'field/'+id+'/'+state+'/'+Number(lod),bake,x+sway,y,z,0,1,o.depleted||scene.calm?0:scene.renderer.amb.lean(o,now),cut);
    if (motion) animate(motion,x+sway,1,scene.calm?0:clock+(x+z*7)%11);
    if (type!=='dive') shadows.at(x,z,w*.534,w*.388,.381);
    if (type==='range'||type==='fire'||type==='enchant') overlay.light(view.project(x,z,h*.6),.824);
  } else if (port||(model&&!o.portTown&&!o.art?.startsWith('overseas/'))) {
    const [bake,width,height,scale=1,cache=id,motion]=model;
    const ratio=decor&&o.scale?o.scale:1;
    h=height*ratio; w=width*ratio;
    cut=hidden(w,h,def.backdrop||decor?Math.max(fd,w*.576):fd);
    const size=scale*ratio,cx=x+shudder(o,now,scene.calm);
    putSite(instances,lod,close,'place/'+cache,bake,cx,y,z,0,size,0,cut);
    if(motion)animate(motion,cx,size,scene.calm?0:clock);
    if (o.siege?.burning)flames(scene.covering(cut,mesh),cx,y+h*.613,z,w,scene.calm?0:clock,scene.crowd&&!hot&&d>5);
    if(!o.offshore)shadows.at(x,z,w*.65,fd*.65);
    if(o.scene==='rift-fixture'||o.scene==='pagoda-gathering')overlay.light(view.project(x,z,h*.717),1.218);
    if (id==='lamp'||id==='heritage_lamp'||id==='bollard_light'||id?.includes('lantern')||id==='home_altar'||type==='gate'||type==='gate_shrine'||type==='furnace'||type==='kiln') overlay.light(view.project(x,z,h*.63),.81);
  } else if (o.sign&&route&&type!=='transport') {
    w=.47; h=1.09;
    instances.put('signpost',m=>{
      m.frustum(0,.541,0,.061,.052,1.082,0x5d4440,6);
      m.frustum(0,.14,0,.147,.086,.28,0x668896,6);
      m.frustum(0,1.061,0,.099,.081,.098,0xffc44c,7);
    },x,y,z);
    shadows.at(x,z,.24,.14);
  } else {
    const pic=art.object(o,decor);
    if (!pic||pic.blank) {
      if (decor) return;
      w=fw*.82; h=fw>1?1.26:.57;
      // A small in-world marker while distant location artwork streams.
      mesh.block(x,y+h/2,z,w,h,fd*.56,0x608f8b);
      mesh.box(x,y+h,z,w+.076,.102,fd*.6,0xffd185);
    } else {
      const ratio=pic.h/pic.w;
      w=clamp(pic.w/TILE,.35,def.footprint?fw+.55:decor?4.4:type==='transport'||type==='foodcounter'?3.12:2.68);
      if (def.footprint) w=Math.max(w,fw*.92);
      h=Math.min(w*ratio,def.footprint?5.4:3.71);
      cut=hidden(w*.82,h,def.footprint?fd*.81:.58);
      const raised=def.footprint||type==='transport';
      if (raised) {
        mesh.block(x,y+.059,z,w*.953,.174,fd*.74,0x9d8273,.06);
        mesh.block(x,y+.151,z,w*.97,.065,fd*.78,0xe5ba8a,.026);
      }
      const floor=raised?.164:.012;
      box=art.stand(pic,x+sway,y+floor,z,w,h,{cut,slope:raised?.72:.81,tint:o.depleted?0xa6a3aa:0xffffff});
      if (!box) return;
      if (raised) h+=floor;
      if (o.siege?.burning) flames(scene.covering(cut,mesh),x,y+h*.62,z,w,scene.calm?0:clock,scene.crowd&&!hot&&d>5);
      if (type!=='dive'&&!o.waterRoots) shadows.at(x,z,w*.543,raised?fd*.523:w*.207,decor?.21:.321);
      if (type==='fire'||type==='range'||id==='lantern_post') overlay.light(view.project(x,z,h*.5),1.13);
    }
  }
  lampAt(scene,o,rail,port,decor,x,y,z,w,h);
  if (decor) {
    const label=o.streetName||o.design?.label;
    if (label&&d<(o.streetName?3.8:4.6)&&!cut&&!game.photoMode&&!scene.conversation) {
      const pt=view.onScreen(x,y+h,z);
      if (pt) overlay.tag(pt,label,1,'resource');
    }
    return;
  }
  if(type==='ferry'&&!port)ticketWindow(scene,o,x,y,z);
  if(type==='hawkstall')customers(scene,o,x,y,z);
  if(id==='home_trophy')trophies(scene,x,y,z);
  const top=box?.top||view.onScreen(x,y+h,z);
  if (!top) return;
  // A standing model has depth as well as height. Include the near edge
  // under the pointer when the camera looks straight down on a workstation.
  const front=box?.base||{...base,y:base.y+Math.min(w,fd)*base.scale*.35*Math.sin(view.tilt)};
  const width=box?.w||w*base.scale;
  const height=Math.max(front.y-top.y,base.scale*Math.min(.68,w));
  if (def.verb||o.siege?.active) {
    if (def.footprint||building||rail||type==='foodcounter') view.building(o,x,y,z,w,h,Math.min(rail?1.86:type==='foodcounter'?w*.672:fd,w));
    else view.hit('obj',o,front,width,height);
  }
  if(o.siege){
    if(o.siege.hp===0)worldCollapse(scene,o,x,y,z,cut);
    else siegeDetails(scene,o,x,y,z,w,h,fw,fd,top,hot,target);
  }
  if (game.photoMode) return;
  if(id==='gate_shrine'&&game.waves?.active){
    const pct=game.waves.shrinePct();
    overlay.tag(top,'Monument '+pct+'%',10,pct<=25?'danger':'friend',pct/100);
    return;
  }
  if (scene.conversation && !o.siege?.active) return;
  if (route) overlay.route(o,route,top,d);
  const peek=game.peekLabels&&!game.ui?.modal&&(!o.depleted||type==='tree'||type==='rock')&&def.verb&&
    Math.max(Math.abs(game.player.x-o.x),Math.abs(game.player.y-o.y))<=6;
  if (!schoolHere&&!o.siege?.active&&!route&&(hot||peek||(!cut&&objectLabelAlpha(game,o)>.3))) {
    overlay.tag(top,gatheringLabel(o,def.label||def.name),hot?8:1,hot?'select':'resource');
  }
  if (hot&&!building) scene.ring(x,z,Math.max(.44,fw*.54),target?0xf25336:0xffd45b);
}

export function scenery(scene) {
  const {game,bounds}=scene;
  const {world}=game, [l,t,r,b]=bounds;
  const props=visibleDistrictScenery(world,l,t,r,b,scene.decor,game.npcs,game.quests);
  scene.streets??=new ObjectWindow();
  for (const obj of scene.streets.objectsIn(world,l-4,t-1,r+1,b+4,scene.objects)) drawObject(scene,obj,false);
  for (const prop of props) drawObject(scene,prop,true);
  displays(scene);
  services(scene);
  groundLoot(scene);
}
