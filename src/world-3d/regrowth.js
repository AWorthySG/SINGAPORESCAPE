import {painted} from './paint/palette.js';
import {lifePaint} from './paint/life.js';
import {fracture,exposed} from './field/minerals/mining.js';
import {TICK_MS} from '../config.js';
import {falling,regrow} from '../preview-3d/models/groves/harvest.js';

// Observe the world only. Each node keeps its existing yield, depletion,
// respawn and automation behaviour. Loading beside an old stump should
// never play the moment it was cut down.
export function harvest(scene,o,id,x,y,z,yaw,scale,near) {
  const {now,calm,heroPos:player,figures:m}=scene;
  const seen=scene.harvested??=new WeakMap();
  let state=seen.get(o);
  if(!state){
    state={last:now,empty:o.depleted,changed:-Infinity,heading:0,cut:-Infinity,shake:0,left:o.oresLeft};
    seen.set(o,state);
  }
  if(state.empty!==o.depleted){
    state.changed=near&&now-state.last<590&&!calm?now:-Infinity;
    state.empty=o.depleted;
    state.heading=Math.atan2(x-player.x,z-player.z);
  }
  if(o.def.type==='rock') {
    // A successful strike sets shakeT, including at an endless crystal.
    // Walk-by rustles have no yield or mining contact.
    const tremor=o.shakeT||0;
    const loss=state.left!==o.oresLeft;
    const contact=loss||(o.depleted&&state.changed===now)||
      (tremor>state.shake&&scene.game.player.action?.obj===o);
    if(near&&!calm&&contact&&now-state.last<590){
      state.cut=now;
      state.heading=Math.atan2(x-player.x,z-player.z);
    }
    state.shake=tremor;
    state.left=o.oresLeft;
  }
  state.last=now;
  if(!near)return;
  if(o.def.type==='rock') {
    const t=(now-state.cut)/1000;
    if(!calm&&t>=0&&t<.9) m.group(x,y,z,state.heading,()=>fracture(m,o.worldEvent?'meteorite':id,t,!!o.depleted,yaw,scene.game.lowFx));
    if(o.depleted&&o.respawnTimer>0){
      const f=1-o.respawnTimer/Math.max(1,o.def.respawn*.37);
      if(f>0)m.group(x,y,z,yaw,()=>exposed(m,o.worldEvent?'meteorite':id,f));
    }
    return;
  }
  const age=(now-state.changed)/1000;
  if(o.def.type==='tree'&&o.depleted) {
    if(age>=0&&age<1.37&&!calm)m.group(x,y,z,0,()=>painted(m,lifePaint[id==='ancient'?'event_tree':id]||lifePaint[o.objId],()=>falling(m,id,age,state.heading,yaw,scale)));
    else if(o.respawnTimer>0){
      const f=1-o.respawnTimer/Math.max(1,o.def.respawn*.431);
      if(f>0)m.group(x,y,z,yaw,()=>regrow(m,id,f));
    }
  }
}
export function gatheringLabel(obj,text) {
  const node=obj.def?.type;
  if(node!=='tree'&&node!=='rock')return text;
  if(obj.depleted){
    return obj.respawnTimer>0?text+' · '+Math.ceil(obj.respawnTimer*TICK_MS/1000)+'s':text;
  }
  const left=node==='tree'?obj.logsLeft:obj.oresLeft;
  return left>0?text+' · '+left+' left':text;
}
