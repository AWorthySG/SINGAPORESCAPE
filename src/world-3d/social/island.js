import { hero } from '../../preview-3d/actors.js';
import { greetings } from '../../preview-3d/models/greeting.js';
import { elevation } from '../view.js';
import { visitorPose, sharedKit } from './guests.js';

export function callout(scene,x,z,pose){
  if(scene.game.photoMode||pose.emote!=='here')return;
  const pulse=scene.calm?.5:(pose.reaction*3)%1;
  scene.ring(x,z,.735+.518*pulse,0x20e3bd,.088-.063*pulse);
}

export function visiting(scene){
  const {game,view,clock,dt,overlay,shadows,figures,instances,heroPos}=scene;
  const visitors=game.sharedIsland?.visible();
  if(!visitors?.length)return;
  const list=scene.visitors3d??=[];
  const party=game.sharedIsland.social?.party?.data?.party;
  list.length=0;
  for(const p of visitors){
    const x=p.x+.5,z=p.y+.5;
    if(!Number.isFinite(x+z)||view.sectors?.outside(x,z,2))continue;
    const y=elevation(game.world,x,z),base=view.onScreen(x,y,z);
    if(!view.inFrame(base,2))continue;
    const friend=party?.players?.some(a=>a.id===p.id);
    const d2=(x-heroPos.x)**2+(z-heroPos.z)**2;
    const rank=d2-(p.selected?1200:0)-(friend?50:0)-(p.emote?120:0)-(p.cue?18:0);
    list.push({p,x,y,z,base,friend,d2,rank});
  }
  // A small dedicated allowance makes a friend's gesture visible beside
  // a busy marketplace without dropping the detail of local enemies.
  const budget=game.lowFx?1:scene.crowd>1||game.fxTrim||scene.small?2:game.photoMode?7:scene.crowd?3:4;
  let animated=0;
  list.sort((a,b)=>a.rank-b.rank);
  for(const {p,x,y,z,base,friend,d2} of list){
    const animate=p.selected||animated<budget&&(p.emote||friend||d2<107);
    const pose=animate?visitorPose(p,clock,dt,scene.calm):p;
    const yaw=pose.yaw??Math.atan2(p.dx,p.dy);
    const vehicle=pose.vehicle??['grab_driver','bus_captain','delivery_rider'].includes(p.cls);
    const cab=vehicle&&p.cls!=='delivery_rider';
    const s=vehicle?.766:.815;
    shadows.at(x,z,cab?.942:.481,cab?.784:.314);
    if(animate){
      animated++;
      // A moving companion keeps the same rig. Stitch the full outfit
      // when the camera can see the seams, or the user picks a player.
      // Keep the choice local to this frame, outside the shared kit.
      const width=(base?.scale??0)*s;
      pose.lightCloth=!!(!p.selected&&!game.photoMode&&(
        game.lowFx||game.fxTrim||scene.crowd||width<47||
        (scene.small||game.desktopEco)&&animated>1&&width<86));
      const detail=figures.coarse;
      if(pose.lightCloth&&scene.renderer?.mobileLevel)figures.coarse=1;
      figures.group(x,y,z,yaw,()=>hero(figures,pose),s);
      figures.coarse=detail;
    }else{
      // Instances share a mesh for equal appearances. Never retain a
      // visitor's name or identity as part of an outfit or material key.
      const key='friend/'+p.cls+'/'+p.visual;
      instances.put(key,m=>hero(m,{classId:p.cls,kit:sharedKit(p)}),x,y,z,yaw,s);
    }
    const wide=cab?1.78:.94;
    const h=p.emote&&(pose.busy||pose.gather||vehicle||pose.swing)?(cab?2.85:2.35):cab?2.23:1.93;
    const top=view.onScreen(x,y+s*h,z);
    if(!top)continue;
    view.visitors.push({ref:p.id,x:base.x,y:(top.y+base.y)*.5,w:Math.max(35,base.scale*wide),h:Math.max(44,base.y-top.y)});
    if(game.photoMode)continue;
    callout(scene,x,z,pose);
    if(friend||p.selected)scene.ring(x,z,cab?1.07:.561,p.selected?0xffd336:0x5caeff,p.selected?.069:.034);
    const label=greetings[p.emote]||(p.selected&&pose.moveName);
    overlay.tag(top,label?p.name+' · '+label:p.name,p.selected?10:p.emote?8:friend?6:3,'friend');
  }
}
