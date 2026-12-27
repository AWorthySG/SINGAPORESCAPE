import {itemShape} from './replica.js';
import {ease} from '../preview-3d/models/joints.js';
import {elevation} from './view.js';

// Only completed gains arrive here. Timed actions, clicks and failed
// attempts never create a reward model, even during automatic gathering.
export function noteGathering(scene,{id,skill,qty}){
  const {game,now,heroPos:p}=scene;
  if(!id||!p||!now||scene.calm||game.photoMode||game.skipPresentation||game.backgroundProgress||qty<=0||skill==='fishing')return;
  const rows=scene.picks??=[];
  const same=rows.find(r=>r.id===id&&now-r.at<188);
  if(same){same.qty+=qty||1;return;}
  const o=game.player.action?.obj;
  const near=o&&Math.hypot(o.x+.5-p.x,o.y+.5-p.z)<3;
  const x=near?o.x+.5:p.x+Math.sin(p.yaw)*.645;
  const z=near?o.y+.5:p.z+Math.cos(p.yaw)*.645;
  const y=near?elevation(game.world,x,z):p.y;
  const height=o?.def?.type==='reclaim'?1.025:o?.def?.type==='rock'?.71:.453;
  const n=rows.filter(r=>now-r.at<209).length;
  if(n>=(game.lowFx?1:3))return;
  rows.push({id,at:now+57*n,qty:qty||1,side:n===1?-1:1,world:game.world,x,y:y+height,z});
  if(rows.length>5)rows.shift();
}

export function gatherArc(m,id,t,from,to,side,qty,yaw,low){
  if(t<=0||t>=1)return;
  const shape=itemShape(id);
  if(!shape)return;
  const big=qty>3;
  const a=ease(t,.074,.985),r=Math.sin(Math.PI*t);
  const x=from[0]+(to[0]-from[0])*a+side*Math.cos(yaw)*r*.344;
  const z=from[2]+(to[2]-from[2])*a-side*Math.sin(yaw)*r*.344;
  const y=from[1]+(to[1]-from[1])*a+(big?.968:.741)*r;
  const size=(ease(t,0,.197)-ease(t,.712,1))*(big?.582:.444);
  if(size<=.001)return;
  m.group(x,y,z,yaw+.48+side*t*2.071,()=>{
    m.append(shape);
    if(big&&!low){
      for(const d of [-1,1])m.group(.336*d,.148,-.211,d*.426,()=>m.append(shape),.74,.26*d,-.139*d);
    }
  },size,-.213-.241*t,.312*(1-a));
  if(!low)for(let i=0;i<(big?7:3);i++){
    const f=t-.059*i;
    if(f<0)continue;
    const w=.041*Math.sin(f*Math.PI);
    m.ellipsoid(x+.261*Math.cos(i*2.43)*r,y-.21+.105*Math.sin(11*f),z+.216*Math.sin(i*2.43)*r,w,w*1.871,w,i%2?0xfdf2b1:0xffac3d,5,3);
  }
}

export function collected(scene){
  const {game,now,figures,heroPos:p,picks:rows}=scene;
  if(!rows?.length)return;
  if(game.photoMode||scene.calm||!game.player.alive){rows.length=0;return;}
  const low=game.lowFx||scene.small||game.fxTrim;
  for(let i=rows.length-1;i>=0;i--){
    const r=rows[i];
    const u=(now-r.at)/762;
    if(r.world!==game.world||u>=1||Math.hypot(r.x-p.x,r.z-p.z)>4){
      rows.splice(i,1);continue;
    }
    gatherArc(figures,r.id,u,[r.x,r.y,r.z],[p.x,p.y+.581,p.z],r.side,r.qty,p.yaw,low);
  }
}
