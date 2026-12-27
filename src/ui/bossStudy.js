// The Codex and standalone collection share these read-only study controls.
// Store changes on a model view. Never mutate the live NPC or its plan.
import { TICK_MS } from '../config.js';
import { breakPair } from '../game/bossPartRules.js';

export function startStudy(s){
  s.inspect=true;
  s.breaks=[];
  s.part=-1;
  s.break=false;
}
export function pointAt(s,index) {
  s.part=index;
  s.break=s.breaks.includes(index);
}
export function changeBreak(s) {
  if(!s.parts[s.part])return;
  if(s.break)s.breaks=s.breaks.filter(i=>i!==s.part);
  else if(s.breaks.length<2)s.breaks.push(s.part);
  if(!s.breaks.length)s.situation=null;
  pointAt(s,s.part);
}
export function pairCaption(s) {
  const [a,b]=s.breaks;
  const pair=breakPair(a,b);
  return pair?s.parts[a]+' + '+s.parts[b]+' · '+pair.name+(pair.stagger?' · '+pair.stagger*TICK_MS/1000+'s stagger':''):'';
}
export function breakLabel(s){
  return s.break?'Restore part':s.breaks.length>=2?'Two parts broken':'Preview break';
}

// Projected screen coordinates already reflect rotation and the current
// attack pose. Use the same normalised zoom and centre for touch and PNG.
function point(pin,width,height,zoom,left,top){
  return {
    x:width*(.5+left+(pin.x-.5)*zoom),
    y:height*(.5+top+(pin.y-.5)*zoom),
    radius:height*pin.radius*zoom,
  };
}
export function pickPart(s,u,v,width,height,zoom=1,left=0,top=0) {
  let best=Infinity,index=-1;
  if(!s.targets||s.hideTargets)return index;
  for(const [i,pin] of s.targets.entries()){
    if(!pin)continue;
    const {x,y,radius}=point(pin,width,height,zoom,left,top);
    const distance=Math.hypot(u*width-x,v*height-y);
    if(distance<best&&distance<=Math.max(23,Math.min(width,height)*.06,radius)){
      best=distance;index=i;
    }
  }
  return index;
}
export function drawTargets(ctx,s,width,height,zoom=1,left=0,top=0){
  if(!s.targets||s.hideTargets)return;
  const r=Math.max(8,Math.min(width,height)*.031);
  ctx.save();
  ctx.font='1000 '+(r*1.302)+'px Nunito, sans-serif';
  ctx.textAlign='center';ctx.textBaseline='middle';
  for(const index of [...s.targets.keys()].sort((a,b)=>Number(a===s.part)-Number(b===s.part))){
    const pin=s.targets[index];if(!pin)continue;
    const {x,y,radius}=point(pin,width,height,zoom,left,top);
    const selected=s.part===index,broken=s.breaks.includes(index);
    const col=broken?'#ffa98d':selected?'#ffe670':'#eafaf6';
    ctx.lineWidth=r*.178;ctx.strokeStyle='#142a3d';
    if(selected){
      ctx.beginPath();ctx.arc(x,y,Math.max(r*1.42,radius),0,Math.PI*2);
      ctx.lineWidth=r*.359;ctx.stroke();
      ctx.lineWidth=r*.154;ctx.strokeStyle=col;ctx.stroke();
      ctx.strokeStyle='#142a3d';
    }
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=col;
    ctx.fill();ctx.stroke();
    ctx.fillStyle='#13273a';
    ctx.fillText(String(index+1),x,y+.053*r);
    if(broken){
      ctx.strokeStyle='#712a22';ctx.lineWidth=.118*r;
      ctx.beginPath();ctx.moveTo(x-.882*r,y+.853*r);ctx.lineTo(x+.871*r,y-.819*r);ctx.stroke();
    }
  }
  ctx.restore();
}
