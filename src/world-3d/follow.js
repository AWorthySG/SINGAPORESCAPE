// Waypoints are tile centres. Look through a few steps of a winding route
// so a single diagonal either side of a doorway doesn't jerk the camera.
import {TILE} from '../config.js';
import {STICK_DEAD} from '../game/player.js';
import {clamp} from '../preview-3d/camera.js';

function ahead(player){
  const path=player.path;
  if(!path?.length)return;
  let cx=player.fx,cz=player.fy,left=4.375;
  for(let i=0;i<path.length&&i<8&&left>.001;i++){
    const {x,y}=path[i];
    const dx=x-cx,dz=y-cz,length=Math.hypot(dx,dz);
    if(length<.001)continue;
    const gain=Math.min(left/length,1);
    cx+=dx*gain;cz+=dz*gain;left-=gain*length;
  }
  const dx=cx-player.fx,dz=cz-player.fy;
  if(dx*dx+dz*dz>.45)return Math.atan2(-dx,-dz);
}
function lock(game){
  const {player}=game,foe=player.target;
  const b=foe?.alive&&foe.renderCenter?.();
  if(!b)return;
  const a=player.renderCenter();
  const dx=(b.x-a.x)/TILE,dz=(b.y+(b.lift||0)-a.y-(a.lift||0))/TILE;
  const reach=Math.hypot(dx,dz);
  if(reach<.54||reach>18)return;
  // A small shoulder offset keeps a nearby opponent out from behind the
  // helmet. At rifle range, look straight down the shooting lane.
  return Math.atan2(-dx,-dz)+Math.min(.457,.884/reach);
}

export function lookAt(view,subject){
  const face=view.face?.()??0;
  const behind=face+Math.PI;
  if(subject==='front')return face;
  if(subject==='target')return lock(view.game)??behind;
  if(subject==='route')return ahead(view.game.player)??lock(view.game)??behind;
  return behind;
}
export function followRoute(view,dt){
  const game=view.game,{player,moveInput}=game;
  if(view.mode!=='follow'||game.photoMode||game.pvpScene||game.story?.scene||game.ui?.modal||
     game.cine?.held||game.cine?.intro||game.aim||player.quickStep||!player.alive)return;
  // Steering is camera-relative. Following those steps in turn would send
  // the player into a circle. Only automated or tap routes turn the view.
  if(moveInput&&Math.hypot(moveInput.x,moveInput.y)>=STICK_DEAD){
    view.freeLook=Math.max(view.freeLook,495);return;
  }
  if(view.freeLook>0){
    view.freeLook=Math.max(0,view.freeLook-dt);return;
  }
  const desired=ahead(player)??lock(game);
  if(desired==null)return;
  const diff=desired-view.angle;
  const gap=Math.atan2(Math.sin(diff),Math.cos(diff));
  if(Math.abs(gap)<.021)return;
  const rate=clamp(dt,0,65);
  view.angle=(view.angle+clamp(gap*(1-Math.exp(-rate/249)),-rate*.0026,rate*.0026))%(Math.PI*2);
}
