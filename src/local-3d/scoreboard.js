import { Mesh } from '../preview-3d/mesh.js';
import { paintBack } from '../gallery-3d/backdrop.js';
import { courts } from './courts.js';
import { teamPaint } from './duel.js';
import { viewFor,stageMatch } from './pitch.js';
import { raster } from './room.js';

const fit=(n,a,b)=>Math.min(b,Math.max(a,n));
const dot=(x,y)=>Math.hypot(x,y);
export function badges(ctx,cam,s,seats,px,calm){
  const width=cam.width,height=cam.height,now=s.now;
  const font=fit(cam.focal*.421,13*px,17*px);
  // Claim each fighter's silhouette before offering space to any label.
  const areas=s.fighters.filter(f=>f.hp).map(f=>{
    const wide=['bus_captain','grab_driver'].includes(f.cls);
    const point=cam.screen(f.x,f.y,.926);
    return {...point,w:cam.focal*(wide?2.9:1.404),h:cam.focal*(wide?1.423:1.832)};
  });
  function space(x,y,w,h){
    x=fit(x,w/2+2,width-w/2-2);
    const base=fit(y,h/2+2,height-h/2-2);
    y=base;
    const valid=(a,b)=>a>=w/2+1&&a<=width-w/2-1&&b>=h/2+1&&b<=height-h/2-1&&
      !areas.some(r=>Math.abs(r.x-a)<(w+r.w)*.5+2&&Math.abs(r.y-b)<(h+r.h)*.5+2);
    for(let k=0;k<9;k++){
      y=base+(k%2?1:-1)*Math.ceil(k/2)*(h+1);
      if(y<h/2||y>height-h/2)continue;
      if(valid(x,y))break;
      const move=w*.5+cam.focal*1.187;
      if(valid(x+move,y)){x+=move;break;}
      if(valid(x-move,y)){x-=move;break;}
      if(k===8)y=base;
    }
    y=fit(y,h/2+2,height-h/2-2);
    areas.push({x,y,w,h});
    return {x,y};
  }
  ctx.save();ctx.font='900 '+font+'px Nunito,system-ui,sans-serif';
  ctx.textAlign='center';ctx.textBaseline='middle';
  for(const [i,f] of s.fighters.entries()){
    if(!f.hp)continue;
    const spot=cam.screen(f.x,f.y,2.219);
    const tint=teamPaint[f.team];
    const status=f.rootUntil>now?'Root':f.dodgeUntil>now?'Dodge':f.block?'Guard':
      f.burnUntil>now&&f.burn?'Burn':f.exposeUntil>now&&f.expose?'Exposed':'';
    const key=f.guide?.key??f.cast?.key;
    const cast=key&&key!=='Z'&&key!=='G'?seats[i].skills[key]?.name:'';
    const token=seats[i].tag;
    let title=token+((status||cast)?' · '+(status||cast):'');
    if(ctx.measureText(title).width>width*.52)title=token+' · '+key;
    const w=ctx.measureText(title).width+font*.921,h=font*1.77;
    const {x,y}=space(spot.x,spot.y-h/2,w,h);
    if(dot(spot.x-x,spot.y-y)>h*.88){
      ctx.strokeStyle=tint;ctx.lineWidth=font*.101;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(spot.x,spot.y);ctx.stroke();
    }
    ctx.fillStyle='#0e2937';ctx.beginPath();ctx.roundRect(x-w/2,y-h/2,w,h,h*.341);ctx.fill();
    ctx.fillStyle=tint;ctx.fillText(title,x,y-font*.119);
    ctx.fillRect(x-w*.372,y+h*.268,w*.744*f.hp/100,font*.164);
  }
  ctx.lineJoin='round';ctx.lineWidth=font*.224;
  for(let j=s.events.length-1;j>=0;j--){
    const e=s.events[j],age=now-e.at;
    if(age<0||age>781)continue;
    const amount=e.heal||e.damage;
    const text=amount?(e.heal?'+':'−')+amount:e.blocked?'Block':e.label==='Dodged'?'Dodge':'';
    if(!text)continue;
    const tint=e.heal?'#affbc9':e.blocked?'#def9ff':'#ffe180';
    const spot=cam.screen(e.x,e.y,1.88+(calm?0:age*.00146));
    const {x,y}=space(spot.x+(e.seat%2?-1:1)*font*1.72,spot.y,ctx.measureText(text).width,font*1.41);
    ctx.globalAlpha=fit((781-age)/230,0,1);ctx.strokeStyle='#0d2033';ctx.fillStyle=tint;
    ctx.strokeText(text,x,y);ctx.fillText(text,x,y);
  }
  ctx.restore();
}

export function contestView(room,stage,canvas){
  const m=new Mesh(),ctx=canvas.getContext('2d'),sky=document.createElement('canvas');
  let last=-Infinity,stamp='',cam;
  return (run,s,force=false)=>{
    const now=performance.now(),engine=room.engine;
    if(!force&&now-last<(engine.software?75:room.calm.matches?62:22))return cam;
    last=now;
    const size=raster(stage,engine,1.09);
    if(!size)return;
    const {w,h,factor}=size,id=run.config.track,calm=room.calm.matches;
    const next=[w,h,id].join('.');
    if(next!==stamp){
      canvas.width=sky.width=w;canvas.height=sky.height=h;
      paintBack(sky.getContext('2d'),w,h,courts[id].sky,'#ffa65f');
      stamp=next;
    }
    m.reset();
    cam=viewFor(w,h,s,calm);
    const spans=stageMatch(m,cam,s,run.seats,id,calm);
    ctx.drawImage(sky,0,0);
    ctx.drawImage(engine.draw(m,cam,spans),0,0);
    badges(ctx,cam,s,run.seats,factor,calm);
    return cam;
  };
}
