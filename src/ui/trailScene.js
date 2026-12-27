import {requestGameFrame} from '../core/loop-controller.js';
import {activityModel} from './activityModel.js';

// Keep the two native controls, including their keyboard focus. Position them
// against the scene the player is actually looking at, even after rescaling.
export function trailScene(game,page,place,who,result){
  const scene=page.querySelector('.ht-scene');
  if(!scene||!game.camera?.view3d?.portrait)return;
  const base=scene.querySelector('.ht-place');
  const pins=Array.from(scene.querySelectorAll('.ht-pin'));
  const backup=pins.map(p=>p.style.cssText);
  const s={type:'trail',place:place.id,name:pins.length?place.place:who.name,
    alternate:place.guests[1]===who,visitor:pins.length?null:who.id,keepsakes:result?.keepsakes||0};
  let observer;
  const line=(v,r)=>Math.max(r,Math.min(1-r,v));
  const project=()=>{
    if(!s.points||pins.length!==2)return;
    const w=Math.max(1,scene.clientWidth),h=Math.max(1,scene.clientHeight);
    const u=Math.min(.244,28/w),v=Math.min(.49,28/h);
    const p=s.points.map(([x,y])=>[line(x,u),line(y,v)]);
    const sep=Math.min(1-2*u,58/w);
    if(Math.abs(p[0][0]-p[1][0])<sep) {
      const x=line((p[0][0]+p[1][0])*.5,u+sep*.5);
      p[0][0]=x-sep*.5;p[1][0]=x+sep*.5;
    }
    for(const [i,pin] of pins.entries()){
      pin.style.left=100*p[i][0]+'%';
      pin.style.top=100*p[i][1]+'%';
    }
  };
  const view=activityModel(game,base,s,{width:756,height:336,tilt:.291,yaw:0,interval:67,duration:36,
    onDraw:project,onStop:()=>{
      observer?.disconnect();
      scene.classList.remove('ht-model');
      for(const [i,pin] of pins.entries())pin.style.cssText=backup[i];
    }});
  if(!view)return;
  scene.classList.add('ht-model');
  if(pins.length&&typeof ResizeObserver==='function'){
    observer=new ResizeObserver(project);
    observer.observe(scene);
  }
}

// Still covers only on discovered cards. An undiscovered guest stays hidden.
export function trailAlbum(game,page,places){
  const view=game.camera?.view3d;
  if(!view?.portrait||game.lowFx||game.desktopEco)return;
  const covers=page.querySelectorAll('.ht-cover');
  const queue=[];
  for(const [i,base] of covers.entries()){
    const art=base.querySelector('.ht-place'),t=places[i];
    if(!t||!art)continue;
    const seen=t.guests.find(g=>game.gathering.trails.guests[g.id].helped);
    queue.push(()=>{
      if(view!==game.camera?.view3d||!art.isConnected)return;
      activityModel(game,art,{type:'trail',place:t.id,name:t.place,alternate:t.guests[1]===seen},
        {width:360,height:160,yaw:-.111,tilt:.291,rotate:false,duration:0});
    });
  }
  const next=()=>{
    if(!page.isConnected||!queue.length)return;
    queue.shift()();
    if(queue.length)requestGameFrame(next);
  };
  if(queue.length)requestGameFrame(next);
}
