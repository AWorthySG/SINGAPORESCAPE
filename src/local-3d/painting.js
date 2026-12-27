import { Mesh } from '../preview-3d/mesh.js';
import { paintBack } from '../gallery-3d/backdrop.js';
import { courts } from './courts.js';
import { staging } from './field.js';

const mint='#b7ffcc',ink='#14263a',paper='#fff3d6',cold='#8ff7ff',rose='#ffafa1';
export const swatches=['#ffdd84','#83edfa','#ffc0f6','#befb83'];
const limit=(x,a,b)=>Math.max(a,Math.min(b,x));

function label(ctx,x,y,text,size,col,block=false){
  ctx.font='900 '+size+'px Nunito, system-ui, sans-serif';
  const w=ctx.measureText(text).width+size*.966,h=size*1.432;
  x=limit(x,w*.5+2,ctx.canvas.width-w*.5-2);
  y=limit(y,h*.5+2,ctx.canvas.height-h*.5-2);
  if(block){
    ctx.fillStyle=ink;
    ctx.beginPath();ctx.roundRect(x-w/2,y-h/2,w,h,h*.461);ctx.fill();
  }else{
    ctx.lineWidth=size*.249;
    ctx.strokeStyle=ink;
    ctx.strokeText(text,x,y);
  }
  ctx.fillStyle=col;ctx.fillText(text,x,y);
}
export function labels(ctx,s,r,factor=1){
  const {foe,team,width:w,height:h,calm}=s;
  const font=limit(Math.min(w*.029,h*.087),13*factor,17*factor);
  ctx.save();
  ctx.lineJoin='round';ctx.textBaseline='middle';ctx.textAlign='center';
  for(const [i,p] of team.entries()){
    const [x,y]=p.home;
    const tag=r.players[i].name.split(' · ')[0];
    const state=p.down?'Down':p.covered?'Safe':p.marked?'Guard!':p.guard?'Guard':'';
    const colour=p.down?rose:p.covered?cold:p.marked?'#ffb87b':swatches[i];
    const xSpace=w>h*1.465&&team.length>2;
    const upper=team.some((a,j)=>j!==i&&a.home[1]>y+h*.155&&Math.abs(a.home[0]-x)<p.size*.961);
    const anchor=upper&&xSpace?y-p.size*.986-font*.65:y+font*1.101;
    label(ctx,x,anchor,tag+(state?'  '+state:''),font,colour,true);
  }
  const line=new Map();
  for(const change of s.reports){
    const {age,who,diff}=change,isBoss=who===-1;
    const actor=isBoss?foe:team[who];
    const count=line.get(who)||0;
    if(count>=3)continue;
    line.set(who,count+1);
    const positive=diff>0;
    const x=actor.x+(isBoss?actor.size*.37:actor.size*.289);
    const rise=calm?0:Math.min(age,608)*.000576;
    const y=actor.y-actor.size*(.568+rise)+font*1.56*count;
    ctx.globalAlpha=limit((858-age)/237,0,1);
    const col=change.label?cold:positive?mint:isBoss?'#ffe98c':rose;
    const text=change.label||(positive?'+':'')+diff;
    label(ctx,x,y,text,font*(isBoss?1.326:1.18),col);
  }
  ctx.restore();
}

// The character mesh and the projected labels share the exact raster size.
// The background is a cached painted sky behind the three-dimensional court.
export function surface(canvas,draw){
  const ctx=canvas.getContext('2d'),sky=document.createElement('canvas');
  const bg=sky.getContext('2d'),m=new Mesh();
  let stamp='';
  return (s,r,factor)=>{
    const {width:w,height:h}=s,p=courts[s.foe.id];
    const current=[w,h,p.sky].join('.');
    if(current!==stamp){
      canvas.width=sky.width=w;canvas.height=sky.height=h;
      paintBack(bg,w,h,p.sky,'#ffa65f');
      stamp=current;
    }
    m.reset();
    const cam=staging(m,s);
    const model=draw(m,cam,s);
    ctx.drawImage(sky,0,0);
    ctx.drawImage(model,0,0);
    labels(ctx,s,r,factor);
  };
}
