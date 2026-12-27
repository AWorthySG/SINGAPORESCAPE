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
    state={last:now,empty:o.depleted,changed:-Infinity,heading:0};
    seen.set(o,state);
  }
  if(state.empty!==o.depleted){
    state.changed=near&&now-state.last<590&&!calm?now:-Infinity;
    state.empty=o.depleted;
    state.heading=Math.atan2(x-player.x,z-player.z);
  }
  state.last=now;
  if(!near)return;
  const age=(now-state.changed)/1000;
  if(o.def.type==='tree'&&o.depleted) {
    if(age>=0&&age<1.37&&!calm)m.group(x,y,z,0,()=>falling(m,id,age,state.heading,yaw,scale));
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
