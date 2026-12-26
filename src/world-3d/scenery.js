import { lampAt } from './lanterns.js';
import { TILE } from '../config.js';
import { visibleDistrictScenery } from '../render/districtscenery.js';
import { ITEMS } from '../data/items.js';
import { canDisplayItem, replica } from './replica.js';
import { catchModel, hasCatchModel } from '../preview-3d/models/catches.js';
import { dropArc } from '../render/combatfx.js';
import { objectLabelAlpha } from '../render/worldlabels.js';
import { wayfindingInfo } from '../game/wayfinding.js';
import { stump } from '../preview-3d/garden.js';
import { clamp } from '../preview-3d/camera.js';
import { elevation } from './view.js';
import { growth, growthKey, grove, outcrop, shoal, seedOf } from './groves.js';
import { fieldModel } from './field/index.js';
import { school } from './activities.js';
import { services, ticketWindow } from './city/service.js';
import { displays, trophies } from './city/keepsakes.js';
import { customers } from './city/queue.js';
import { neighbourhood } from './city/neighbourhood.js';
import { vista } from './city/vistas.js';
import { stationModel } from './rail/index.js';
import { portModel } from './ports/index.js';
import { siegeDetails, shudder } from './ports/siege.js';
import { place, fallen } from './places.js';

function flames(m,x,y,z,w,t) {
  for (let j=0;j<7;j++) {
    const p=t*3+j*2.35, height=.3+.16*Math.sin(p);
    const a=x+Math.cos(2.45*j)*w*.33,b=z+Math.sin(2.45*j)*w*.16;
    m.frustum(a,y+height,b,.17,.014,height*2,0xf0582e,6);
    m.frustum(a+.021,y+.18,b+.076,.115,.02,.39,0xffbd2c,6);
    m.ellipsoid(a+.07*Math.sin(p),y+height*1.8+.14,b,.032,.064,.032,0xffe278,5,3);
  }
}

function drawObject(scene,o,decor) {
  const {game,view,art,instances,shadows,heroPos,mesh,now,clock,overlay}=scene;
  const def=o.def||{}, type=def.type, id=o.objId, [fw,fd]=def.footprint||[1,1];
  const x=o.x+fw*.5,z=o.y+1-fd*.5;
  const base=view.project(x,z);
  if (!view.inFrame(base,Math.max(4,fw+1))) return;
  const y=elevation(game.world,x,z);
  const d=Math.hypot(view.x-x,view.z-z);
  const hover=game.hover?.obj===o, building=o.siege?.target;
  const target=building&&(game.player.target===building||game.worldSelection?.ref===building);
  const selected=target||game.worldSelection?.ref===o||game.player.action?.obj===o;
  const hot=selected||hover||!!(building&&(game.hover?.npc===building||game.aim?.foe===building));
  const route=!decor&&!o.art?.startsWith('overseas/')&&(o.sign||type==='transport'||type==='ferry')&&wayfindingInfo(game.world,o);
  const lod=!hot&&(d>12||base.scale<25||game.lowFx&&d>5);
  const sway=!game.reduceMotion&&o.shakeT>0?.055*Math.sin(o.shakeT*.09)*Math.min(1,o.shakeT/280):0;
  const yaw=(o.x*5+o.y*17)%12*.52;
  // Cut down only solids directly on the camera ray. Their bases and all
  // interactions remain available, even at the lowest orbit angle.
  const hidden=(w,h,depth)=>h>.86&&view.obstructs({x,z,w,d:depth,h:h+y-heroPos.y},heroPos);
  let w=1,h=1.1,box,cut=false,schoolHere=false;
  const field=!decor&&id&&type?fieldModel(o,game,lod):null;
  const port=portModel(o,lod,field);
  const rail=!port&&stationModel(o,lod,game.world);
  const model=port||rail||(decor&&(vista(o,lod)||neighbourhood(o,lod)))||(!field&&id&&type?place(o,lod,game):null);
  if (type==='tree') {
    const key=growthKey(o),[height,r]=growth(key);
    const s=.9+.034*((o.x*5+o.y*7)%6);
    w=r*2*s; h=height*s;
    cut=hidden(w,h,r*1.46);
    if (o.depleted) { w=.73; h=.48; }
    else if (cut) { h*=.4; w*=.47; }
    const size=o.depleted?1:cut?s*.43:s;
    instances.put(o.depleted?'stump':'tree/'+key+'/'+lod,o.depleted?stump:m=>grove(m,key,lod),
      x+sway,y,z,yaw,size,o.depleted?0:scene.renderer.amb.lean(o,now));
    shadows.at(x,z,w*.54,w*.39,.39);
    shadows.at(x+.048,z-.024,.31,.238,.45);
  } else if (type==='rock') {
    w=1.17; h=o.depleted?.22:.845;
    instances.put(id+'/'+!!o.depleted+'/'+lod,m=>outcrop(m,o,lod),x+sway,y,z,yaw);
    shadows.at(x,z,.659,.491,.49);
  } else if (type==='fishing') {
    w=1.04; h=.3;
    if (!o.depleted) {
      schoolHere=school(scene,o,x,y,z,hot);
      if (lod) instances.put('shoal/'+seedOf(id)%3,m=>shoal(m,o,0),x,y,z,yaw+clock*.58);
      else mesh.group(x,y,z,yaw,()=>shoal(mesh,o,game.reduceMotion?0:clock));
    }
  } else if (o.siege?.hp===0) {
    w=fw; h=o.siege.rebuilding?2:.61;
    instances.put('ruins/'+fw+'/'+fd+'/'+o.siege.rebuilding,m=>fallen(m,fw,fd,o.siege.rebuilding),x,y,z);
    shadows.at(x,z,fw*.61,fd*.6);
  } else if (field&&!port) {
    const [bake,width,height,state,motion]=field;
    w=width; h=height;
    cut=hidden(w,h,fd);
    const scale=cut?.523:1;
    w*=scale; h*=scale;
    instances.put('field/'+id+'/'+state+'/'+Number(lod),bake,x+sway,y,z,0,scale,o.depleted?0:scene.renderer.amb.lean(o,now));
    if (motion) scene.figures.group(x+sway,y,z,0,()=>motion(scene.figures,scene.calm?0:clock+(x+z*7)%11),scale);
    if (type!=='dive') shadows.at(x,z,w*.534,w*.388,.381);
    if (type==='range'||type==='fire'||type==='enchant') overlay.light(view.project(x,z,h*.6),.824);
  } else if (port||(model&&!o.portTown&&!o.art?.startsWith('overseas/'))) {
    const [bake,width,height,scale=1,cache=id,motion]=model;
    const ratio=decor&&o.scale?o.scale:1;
    h=height*ratio; w=width*ratio;
    cut=hidden(w,h,def.backdrop||decor?Math.max(fd,w*.576):fd);
    if (cut) { w*=.46; h*=.46; }
    const size=scale*ratio*(cut?.46:1),cx=x+shudder(o,now,scene.calm);
    instances.put('place/'+cache,bake,cx,y,z,0,size);
    if(motion)scene.figures.group(cx,y,z,0,()=>motion(scene.figures,scene.calm?0:clock),size);
    if (o.siege?.burning)flames(mesh,cx,y+h*.613,z,w,scene.calm?0:clock);
    if(!o.offshore)shadows.at(x,z,w*.65,fd*(cut?.25:.65));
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
      if (cut) { w*=.45; h*=.45; }
      const raised=def.footprint||type==='transport';
      if (raised) {
        mesh.block(x,y+.059,z,w*.953,.174,fd*.74,0x9d8273,.06);
        mesh.block(x,y+.151,z,w*.97,.065,fd*.78,0xe5ba8a,.026);
      }
      const floor=raised?.164:.012;
      box=art.stand(pic,x+sway,y+floor,z,w,h,{slope:raised?.72:.81,tint:o.depleted?0xa6a3aa:0xffffff});
      if (!box) return;
      if (raised) h+=floor;
      if (o.siege?.burning) flames(mesh,x,y+h*.62,z,w,clock);
      if (type!=='dive'&&!o.waterRoots) shadows.at(x,z,w*.543,raised?fd*.523:w*.207,decor?.21:.321);
      if (type==='fire'||type==='range'||id==='lantern_post') overlay.light(view.project(x,z,h*.5),1.13);
    }
  }
  if(!cut)lampAt(scene,o,rail,port,decor,x,y,z,w,h);
  if (decor) {
    const label=o.streetName||o.design?.label;
    if (label&&d<(o.streetName?3.8:4.6)&&!cut&&!game.photoMode) {
      const pt=view.onScreen(x,y+h,z);
      if (pt) overlay.tag(pt,label,1,'resource');
    }
    return;
  }
  if(!cut&&type==='ferry'&&!port)ticketWindow(scene,o,x,y,z);
  if(type==='hawkstall')customers(scene,o,x,y,z);
  if(id==='home_trophy'&&!cut)trophies(scene,x,y,z);
  const top=box?.top||view.onScreen(x,y+h,z);
  if (!top) return;
  // A standing model has depth as well as height. Include the near edge
  // under the pointer when the camera looks straight down on a workstation.
  const front=box?.base||{...base,y:base.y+Math.min(w,fd)*base.scale*.35*Math.sin(view.tilt)};
  const width=box?.w||w*base.scale;
  const height=Math.max(front.y-top.y,base.scale*Math.min(.68,w));
  if (def.verb||o.siege?.active) {
    if (def.footprint||building||rail||type==='foodcounter') view.building(o,x,y,z,w,h,Math.min(rail?1.86:type==='foodcounter'?w*.672:fd,w)*(cut?.465:1));
    else view.hit('obj',o,front,width,height);
  }
  if(o.siege)siegeDetails(scene,o,x,y,z,w,h,fw,fd,top,hot,target);
  if (game.photoMode) return;
  if(id==='gate_shrine'&&game.waves?.active){
    const pct=game.waves.shrinePct();
    overlay.tag(top,'Monument '+pct+'%',10,pct<=25?'danger':'friend',pct/100);
    return;
  }
  if (route) overlay.route(o,route,top,d);
  const peek=game.peekLabels&&!game.ui?.modal&&!o.depleted&&def.verb&&
    Math.max(Math.abs(game.player.x-o.x),Math.abs(game.player.y-o.y))<=6;
  if (!schoolHere&&!o.siege?.active&&!route&&(hot||peek||(!cut&&objectLabelAlpha(game,o)>.3))) {
    overlay.tag(top,def.label||def.name,hot?8:1,hot?'select':'resource');
  }
  if (hot&&!building) scene.ring(x,z,Math.max(.44,fw*.54),target?0xf25336:0xffd45b);
}

export function scenery(scene) {
  const {game,view,art,bounds,clock,now,mesh,shadows}=scene;
  const {world}=game, [l,t,r,b]=bounds;
  const props=visibleDistrictScenery(world,l,t,r,b,scene.decor,game.npcs,game.quests);
  for (const obj of world.objectsIn(l-4,t-1,r+1,b+4,scene.objects)) drawObject(scene,obj,false);
  for (const prop of props) drawObject(scene,prop,true);
  displays(scene);
  services(scene);
  for (const g of world.groundItems) {
    if (g.x<l||g.x>r||g.y<t||g.y>b) continue;
    const age=g.born==null?1e6:now-g.born;
    if (age<0) continue;
    const arc=dropArc(age),x=g.x+.5+(g.ox||0)*arc.k/TILE,z=g.y+.62+(g.oy||0)*arc.k/TILE;
    const pt=view.project(x,z);
    if (!view.inFrame(pt,1.3)) continue;
    const floor=elevation(world,x,z),h=floor+arc.h/TILE+.047;
    const nearby=Math.max(Math.abs(game.player.x-g.x),Math.abs(game.player.y-g.y))<=6;
    const show=nearby&&game.peekLabels&&!game.photoMode&&!game.ui?.modal;
    if(show){
      const count=g.qty>1?' ×'+g.qty.toLocaleString('en-GB'):'';
      scene.overlay.tag(view.onScreen(x,h+.654,z),(ITEMS[g.id]?.name||'Drop')+count,6,'quest');
    }
    // Only build or fetch geometry on a GPU cache miss. A large pile can
    // easily contain more items than the turntable's small CPU cache.
    const yaw=view.angle-.483+(scene.calm?0:.396*Math.sin(clock*2.06));
    const shape=g.id!=='coins'&&canDisplayItem(g.id)&&
      scene.instances.put('drop/'+g.id,m=>replica(m,g.id),x,h+.285,z,yaw,.515);
    if(g.id==='coins'){
      const coins=1+Math.min(4,Math.floor(Math.log10(Math.max(1,g.qty||1))));
      scene.instances.put('coin/'+coins,m=>{
        for(let j=0;j<coins;j++){
          m.frustum(0,.033+j*.048,0,.144,.144,.052,0xffb72d,11);
          m.frustum(0,.056+j*.048,0,.122,.127,.014,0xffed73,11);
        }
        m.box(0,.037+coins*.048,0,.082,.031,.066,0xe18a1e);
      },x,h,z);
    }else if(!shape&&hasCatchModel(g.id)){
      scene.instances.put('catch/'+g.id,m=>catchModel(m,g.id,.16,true),x,h+.132,z,view.angle-1.196,.431);
    }else if(!shape){
      const item=art.loot(g.id);
      if (item&&!item.blank) art.stand(item,x,h,z,.49,Math.min(.66,.49*item.h/item.w));
      else mesh.frustum(x,h+.092,z,.135,.126,.165,0xffc132,8);
    }
    shadows.at(x,z,.241,.121,.32);
    if (g.rarity&&g.rarity!=='common'&&g.rarity!==1) {
      const color=({uncommon:0x71ee8b,rare:0x59dcfc,epic:0xd89afe,legendary:0xffbb28})[g.rarity]||0xffefaa;
      scene.ring(x,z,.266,color,.027);
      mesh.frustum(x,h+.626+.099*Math.sin(clock*4),z,.061,0,.162,color,5);
    }
  }
}
