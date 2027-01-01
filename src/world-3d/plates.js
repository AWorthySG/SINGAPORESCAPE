import { clamp } from '../preview-3d/camera.js';

// Project the player's actual pose, including vaults and the higher cabs.
// The overhead bar may touch that space. A road sign should never fill it.
export function safeArea(scene){
  const {view,heroPos:p,game}=scene;
  if(!game.player.alive||!p)return;
  const cab=p.vehicle&&p.classId!=='delivery_rider';
  const at=view.onScreen(p.x,p.y+p.life+(cab?1.536:1.151),p.z);
  if(!at)return;
  const radius=Math.max(14,at.scale*(cab?.615:.446));
  return {left:at.x-radius,right:at.x+radius,y:at.y-radius*.883,end:at.y+radius*1.164};
}

export function overlaps(r,x,y,w,h){
  return r&&r.left<x+w+2&&r.right+2>x&&r.y<y+h+2&&r.end+2>y;
}

// Index rectangles only as the screen fills up. Store insertion indices so
// that a sign spanning several bands still avoids the *first* obstacle, and
// no reference to an old actor or widget survives in the index.
const band=y=>Math.max(0,Math.min(63,Math.floor(y/48)));
export class LabelBands {
  constructor(){ this.lines=[]; this.count=0; }
  clear(){
    for(const line of this.lines)if(line)line.length=0;
    this.count=0;
  }
  first(taken,x,y,w,h,hudOnly) {
    const lines=this.lines;
    for(;this.count<taken.length;this.count++){
      const r=taken[this.count],end=band(r.end);
      for(let j=band(r.y);j<=end;j++)(lines[j]??=[]).push(this.count);
    }
    let best=taken.length;
    for(let j=band(y-2),last=band(y+h+2);j<=last;j++){
      const line=lines[j];
      if(!line)continue;
      for(let k=0;k<line.length&&line[k]<best;k++){
        const r=taken[line[k]];
        if((!hudOnly||r.hud)&&overlaps(r,x,y,w,h)){best=line[k];break;}
      }
    }
    return taken[best];
  }
}

function blocked({taken,bands},x,y,w,h,hudOnly=false){
  if(taken.length>=14&&bands)return bands.first(taken,x,y,w,h,hudOnly);
  for(let i=0;i<taken.length;i++){
    const r=taken[i];
    if((!hudOnly||r.hud)&&overlaps(r,x,y,w,h))return r;
  }
}

// Keep labels close to their home. Prefer lifting a stack by one line.
// A control can also slide sideways around the character with a short
// leader back to its object. Use the final box for touch and mouse hit tests.
export function fit(overlay,row,w,h) {
  const {at,priority,sign,action,self}=row;
  const {view}=overlay.scene,{taken,safe}=overlay;
  const X=clamp(Math.round(at.x),w/2+3,view.width-w/2-3);
  const Y=clamp(Math.round(at.y-h-4),3,view.height-h-3);
  const important=priority>=8||action||sign;
  const maxRise=important?Math.min(125,view.height*.273):h+7;
  const find=(x,y)=>{
    const left=x-w/2;
    if(left<2||left+w>view.width-2)return;
    for(let step=0;step<5&&y>1&&Y-y<=maxRise;step++){
      const block=(!self&&overlaps(safe,left,y,w,h))?safe:blocked(overlay,left,y,w,h);
      if(!block)return {left,right:left+w,x,y,end:y+h};
      if(priority<5&&!important)return;
      y=block.y-h-4;
    }
  };
  let pos=find(X,Y);
  if(!pos&&important&&safe&&!self){
    const dir=X<(safe.left+safe.right)/2?-1:1;
    for(const side of [dir,-dir]){
      const x=side<0?safe.left-w/2-7:safe.right+w/2+7;
      if(Math.abs(x-X)<w*.5+84)pos=find(x,Y);
      if(pos)break;
    }
  }
  if(!pos&&important&&Y+h*2+7<view.height){
    // Near the top edge a second row below the anchor may be the only
    // legible place to put a warning or a destination.
    const y=Y+h+5;
    if(!blocked(overlay,X-w/2,y,w,h)&&!overlaps(safe,X-w/2,y,w,h))
      pos={left:X-w/2,right:X+w/2,x:X,y,end:y+h};
  }
  if(!pos&&priority>=11){
    const y=!self&&overlaps(safe,X-w/2,Y,w,h)?Math.max(2,safe.y-h-5):Y;
    if(!blocked(overlay,X-w/2,y,w,h,true))
      pos={left:X-w/2,right:X+w/2,x:X,y,end:y+h};
  }
  if(!pos)return;
  taken.push(pos);
  return pos;
}

export function pointer(g,box,at,safe){
  const x=clamp(at.x,box.left+10,box.right-10);
  const y=at.y>=box.end?box.end:box.y;
  const r=Math.hypot(at.x-x,at.y-y);
  if(r<10||r>143||overlaps(safe,at.x,at.y,0,0))return;
  g.beginPath();
  g.moveTo(x,y);g.lineTo(at.x,at.y);
  g.strokeStyle='rgba(24,36,50,.68)';g.lineWidth=3.8;g.stroke();
  g.strokeStyle='#fff3cd';g.lineWidth=1.5;g.stroke();
}

// Split long station, item and status names without squeezing the letters.
export function wrapped(g,name,width,available){
  if(!name||width<=available)return [name];
  const words=name.split(' ');
  let best=0,error=Infinity;
  for(let i=1;i<words.length;i++){
    if(words[i]==='·'||words[i-1]==='◆')continue;
    const w=g.measureText(words.slice(0,i).join(' ')).width;
    if(w>available)break;
    const d=Math.abs(w-width*.528);
    if(d<error){ error=d;best=i; }
  }
  if(!best)return [name];
  return [words.slice(0,best).join(' '),words.slice(best).join(' ')];
}

// Keep the side assigned to this swing stable as older hit numbers expire.
// Move primarily up so the player still sees which enemy the number belongs to.
export function numberAt(overlay,at,w,h,dx,dy,below){
  const {view}=overlay.scene,{safe,taken}=overlay;
  const left=4+w*.5,right=view.width-left;
  let x=clamp(at.x+dx,left,right);
  const y=clamp(at.y+dy,4+h*.5,view.height-h*.5-4);
  if(overlaps(safe,x-w*.5,y-h*.5,w,h)){
    const side=(dx>0||!dx&&at.x>=view.width/2)?1:-1;
    x=clamp((side>0?safe.right:safe.left)+side*(w*.5+4),left,right);
  }
  // Near a phone edge try the other direction before allowing two hits to
  // overlap. Prefer the original impact over a distant, ambiguous label.
  const l=x-w*.5;
  let fallback;
  for(let pass=0;pass<2;pass++){
    const down=pass?!below:below;
    let t=y;
    for(let i=0;i<5;i++){
      const block=overlaps(safe,l,t-h*.5,w,h)?safe:blocked(overlay,l,t-h*.5,w,h);
      if(!block){
        if(overlay.scene.crowd)taken.push({left:l,right:l+w,y:t-h*.5,end:t+h*.5});
        return {x,y:t};
      }
      if(!block.hud&&block!==safe)fallback??=t;
      t=down?block.end+h*.5+4:block.y-h*.5-4;
      if(t<h*.5+3||t>view.height-h*.5-3||Math.abs(t-y)>98)break;
    }
  }
  let b=fallback??y;
  if(overlaps(safe,l,b-h*.5,w,h))b=clamp(safe.y-h*.5-5,h*.5+4,view.height-h*.5-4);
  return {x,y:b};
}
