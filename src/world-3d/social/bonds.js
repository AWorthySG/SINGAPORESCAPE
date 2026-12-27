// Both the party rehearsal and a confirmed two-player combo use this small
// stage. Points are world-space feet. A live scene supplies all participants
// after applying vehicles, falls and approaches, never the old row positions.
import { pearl, gold, shade, pigment, hoop, sides, badge, loop, bead, tau, stroke } from '../items/materials.js';
import { ease } from '../../preview-3d/models/joints.js';

const angle=(i,n)=>tau*i/n;
const clamp=n=>Math.max(0,Math.min(1,n));
const mix=(x,y,u)=>x+(y-x)*u;
function trail(m,from,to,d,t,c,scale){
  const end=ease(t,0,.51),start=ease(t,.176,.63);
  if(end===start)return;
  const normal=Math.atan2(to.x-from.x,to.z-from.z);
  const arc=u=>{
    const k=Math.sin(u*Math.PI)*d*.36*scale;
    return [mix(from.x,to.x,u)+k*Math.cos(normal),
      (from.h||.56*scale)*(1-u)+to.h*u+Math.sin(u*Math.PI)*.79*scale,
      mix(from.z,to.z,u)-k*Math.sin(normal)];
  };
  let last=arc(start);
  for(let i=1;i<=14;i++){
    const f=i/14;
    const next=arc(mix(start,end,f));
    m.rod(...last,...next,scale*(.013+.04*f),c,7);
    if(i%3===0)bead(m,...next,.056*scale,pearl);
    last=next;
  }
  bead(m,...last,.089*scale,pearl);
}

function halo(m,pos,s,t,c,cover){
  const rise=Math.sin(t*Math.PI),r=.68+.491*t;
  m.group(pos.x,.04*s,pos.z,0,()=>{
    hoop(m,0,.068,0,r,.039*rise,c,20);
    for(let i=0;i<6;i++){
      const a=angle(i,6)+t*.819;
      m.group(r*Math.sin(a),.43+.4*t,r*Math.cos(a),a,()=>{
        if(cover){
          const edge=shade(c,.55);
          const p=(x,y,z=0)=>[x,y,z];
          const rim=[p(-.253,.234),p(.253,.234),p(.21,-.024),p(0,-.28,.08),p(-.21,-.024)];
          const peak=p(0,.076,.136);
          for(let j=0;j<5;j++){
            const a=rim[j],b=rim[(j+1)%5];
            m.tri(b,a,peak,j%2?c:edge);m.rod(...a,...b,.018,pearl,5);
          }
          badge(m,0,.063,.165,.083,gold);
        }else{
          m.block(0,0,0,.325,.121,.095,c,.024);
          m.block(0,0,0,.121,.32,.092,c,.024);
          m.box(0,0,.051,.08,.226,.023,pearl);
          m.box(0,0,.051,.235,.084,.025,pearl);
        }
      },rise);
    }
  },s);
}
function clock(m,pos,s,t,c){
  const y=1.676+.284*t;
  m.group(pos.x,y*s,pos.z,0,()=>{
    loop(m,0,0,0,.284,.284,.038,c,20);
    loop(m,0,0,0,.229,.229,.012,pearl,18);
    bead(m,0,0,0,.063,pearl);
    for(const [a,r] of [[t*tau*2,.207],[t*2,.141]])m.rod(0,0,.027,r*Math.sin(a),r*Math.cos(a),.027,.023,gold);
    for(const d of sides)for(let i=0;i<2;i++){
      m.rod(d*.278,-.016+i*.111,0,d*(.47+.087*i),.051+i*.103,0,.033,i?pearl:c,6);
    }
  },s*Math.sin(t*Math.PI));
}

function shatter(m,t,col){
  const hit=ease(t,.15,.473);
  const rise=Math.sin(Math.PI*t);
  for(let i=0;i<9;i++){
    const a=angle(i,9),h=rise*(.42+.761*(i%3)/3),r=.554+.772*hit;
    m.group(r*Math.sin(a),0,r*Math.cos(a),a,()=>{
      m.frustum(0,h*.44,0,.135*rise,.011,h,col,5);
      m.frustum(0,h*.64,.074,.064*rise,.004,.57*h,pearl,5);
      m.group(0,h+.23,.036,a,()=>m.block(0,0,0,.172,.219,.063,shade(col,.566),.042),rise,t*6,t*11);
      m.rod(0,.021,0,.276,.037,.356,.037*rise,col,5);
      m.rod(.276,.037,.356,.134,.048,.63,.024*rise,pearl,5);
    });
  }
}
function crosshair(m,t,c){
  const rise=Math.sin(t*Math.PI),r=1.47-.358*ease(t,0,.597);
  for(let i=0;i<4;i++){
    const a=angle(i,4);
    m.group(Math.sin(a)*r,0,Math.cos(a)*r,a,()=>{
      for(const d of sides){
        const k=.317;
        stroke(m,[[k*d,1.12,.35],[0,.844,.187],[k*d,.573,.35]],.043*rise,c);
        m.rod(0,.844,.192,d*.196,.855,.411,.043*rise,pearl);
      }
    });
  }
  hoop(m,0,.046,0,r+.037,.04*rise,c,24);
  if(t>.52)badge(m,0,1.943,0,rise*.348,c,5);
}
function barrage(m,t,c){
  for(let i=0;i<7;i++){
    const f=clamp((t-i*.081)*2.223);
    if(!f||f>=1)continue;
    const a=angle(i,7)*3,r=.678;
    m.group(r*Math.sin(a),0,r*Math.cos(a),a,()=>{
      const h=2.822*(1-ease(f,0,.692));
      if(f<.69){
        m.rod(0,h,0,.392,h+.835,0,.046,c);
        m.rod(0,h,0,.156,h+.332,0,.058,pearl);
        m.frustum(0,h,0,.007,.137,.24,c,6);
      }else{
        const p=(f-.69)/.31;
        hoop(m,0,.095,0,p*.537,.036*(1-p),c);
        badge(m,0,.251,0,.277*(1-p),pearl,6);
      }
    });
  }
}

export function teamLink(m,pair,players,foe,t,scale=1,team=players){
  if(!pair||players.length!==2||!(t>0&&t<1))return;
  const support=['cover','rescue','tempo'].includes(pair.effect);
  const [a,b]=players,c=pigment(pair.colour,gold);
  const centre=support?{x:(a.x+b.x)*.5,z:(a.z+b.z)*.5,h:1.333*scale}:foe;
  trail(m,a,centre,-1,t,c,scale);
  trail(m,b,centre,1,t,c,scale);
  if(t<.371)return;
  const v=(t-.371)/.629;
  if(support){
    for(const p of pair.effect==='rescue'?team:players){
      if(pair.effect==='tempo')clock(m,p,scale,v,c);
      else halo(m,p,scale,v,c,pair.effect==='cover');
    }
  }else m.group(foe.x,0,foe.z,0,()=>{
    if(pair.effect==='break')shatter(m,v,c);
    else if(pair.effect==='expose')crosshair(m,v,c);
    else barrage(m,v,c);
  },scale);
}
