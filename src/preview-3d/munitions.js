import { arrowLook } from '../render/arrowart.js';
import { roundLook } from '../data/roundLooks.js';
import { sides, tau, badge, bead, loop, stroke } from './models/figure.js';

const rgb=s=>parseInt(s.slice(1),16);
const arrows=new Map();
function alloy(ammo) {
  const look=arrowLook({ammo:typeof ammo==='string'?ammo:null});
  if(!arrows.has(look))arrows.set(look,{
    head:rgb(look.head),feather:rgb(look.fletch),shaft:rgb(look.shaft),trail:rgb(look.trail),
    shape:look.profile.map(([x,y])=>[x*look.size*.018,y*look.size*.018]),
    glow:look.glow&&rgb(look.glow)
  });
  return arrows.get(look);
}

// The tip is the origin. Fold the original arrowhead outline over a
// raised central rib so even an angled overhead view sees the alloy.
export function shaft(m,shot,paint,charged) {
  const a=alloy(shot.ammo),long=shot.classId==='ranger';
  const z=long?-.907:-.768;
  m.rod(0,0,z,0,0,-.067,.021,a.shaft,6);
  for(const d of sides){
    const middle=[0,d*.042,-.11];
    for(let j=0;j<a.shape.length;j++){
      const [vz,x]=a.shape[j],[wz,u]=a.shape[(j+1)%a.shape.length];
      m.tri([x,0,vz],[u,0,wz],middle,j%3===2?0xffefbb:a.head);
    }
    m.quad([0,0,z],[0,d*.068,z-.05],[0,d*.049,z+.11],[0,0,z+.17],a.feather);
    m.tri([0,0,z],[d*.067,0,z-.038],[0,0,z+.168],a.feather);
    m.rod(0,0,z+.165,0,0,z+.213,.027,a.head,6);
    if(charged||a.glow)m.tri([d*.065,0,z+.131],[d*.026,0,z+.067],[d*.081,0,z-.444],
      d<0?a.trail:a.glow??paint.ink);
  }
}

function streak(m,shape,c,light,length,phase) {
  // In local space +Y points downrange. Keep adornments well behind
  // the bullet so the short round nose and the rifle taper stay distinct.
  if(length<.141||shape==='plain')return;
  const a=Math.min(.281,length*.5);
  if(shape==='ring'||shape==='rivet') {
    m.frustum(0,-a,0,.054,.058,.048,light,6);
    if(shape==='rivet')m.frustum(0,-a-.073,0,.051,.046,.037,c,6);
  } else if(shape==='spiral'||shape==='crescent') {
    const p=[],turn=shape==='spiral'?tau:Math.PI*.93;
    for(let i=0;i<=7;i++){
      const b=i*turn/7+phase*7;
      p.push([.053*Math.cos(b),-length*i/7,.053*Math.sin(b)]);
    }
    stroke(m,p,.012,light,4);
  } else if(shape==='wing'||shape==='fin'||shape==='chevron'||shape==='leaf'){
    for(const s of sides){
      const w=shape==='wing'?.104:shape==='leaf'?.079:.059;
      m.tri([0,-.072,0],[s*w,-a*1.19,0],[s*.021,-a,0],light);
      if(shape==='wing'||shape==='chevron')m.tri([0,-.141,0],[s*w,-a*1.531,0],[0,-a*1.279,0],c);
      if(shape==='leaf') m.tri([s*w,-a*1.19,0],[0,-a*1.73,0],[s*.021,-a,0],c);
    }
  } else if(shape==='flame'||shape==='bolt'){
    if(shape==='bolt')stroke(m,[[0,-.021,0],[.051,-a,0],[-.052,-a+.021,0],[0,-length,0]],.018,light,5);
    else for(let i=-1;i<=1;i++){
      const x=.042*i,r=.038-.019*Math.abs(i);
      m.frustum(x,-a*.899,0,.002,r,a*(1.425+.466*Math.cos(i*3+phase*18)),i?c:light,5);
    }
  } else if(['snow','star','sun'].includes(shape)){
    const n=shape==='snow'?6:shape==='sun'?8:5;
    m.group(0,-a,0,0,()=>badge(m,0,0,0,.096,light,n),1,-.683,phase*4);
  } else {
    for(let i=0;i<(shape==='shard'?3:1);i++){
      const x=i?i===1?.054:-.054:0,y=-a-i*.047;
      m.frustum(x,y+.033,0,.042,0,.074,light,4);
      m.frustum(x,y-.036,0,0,.042,.073,c,4);
    }
  }
}
export function tracer(m,shot,rifle,flight,skillTone) {
  const look=roundLook(shot.roundId);
  const c=shot.roundId?rgb(look.colour):skillTone;
  const highlight=rgb(look.light);
  const r=rifle?.036:.031,length=rifle?.242:.122,nose=rifle?.134:.038;
  m.group(0,0,0,0,()=>{
    m.frustum(0,-(length+nose)*.5,0,r,r,length-nose,shot.roundId?c:0xffba48,7);
    if(rifle)m.frustum(0,-nose*.5,0,r,0,nose,0xff994b,7);
    else m.ellipsoid(0,-nose,0,r,nose,r,0xffa24c,8,4);
    // The nose leads. Delay the tail until the back of the projectile
    // clears the barrel, especially during a multi-round burst.
    const trail=Math.min(shot.t*flight-length,rifle?1.91:.612);
    if(trail<=.01)return;
    m.frustum(0,-length-trail*.5,0,.002,r*.774,trail,c,6);
    m.frustum(0,-length-.015,0,r*1.157,r*1.071,.032,highlight,6);
    m.group(0,-length,0,shot.t*2,()=>streak(m,look.shape,c,highlight,trail,shot.t),rifle?1:.821);
  },1,Math.PI/2);
}

// Give the impact enough colour and shape to stay legible on a moving
// creature, without increasing the apparent calibre of the projectile.
export function contactSpark(m,roundId,gun,t) {
  const look=roundLook(roundId);
  const c=rgb(look.colour),l=rgb(look.light),n=gun==='rifle'?7:5;
  const fade=1-t;
  for(let j=0;j<n;j++){
    const a=j*tau/n,r=(.09+.441*t)*(.769+.314*(j%2));
    m.group(0,0,0,a,()=>{
      m.rod(0,r*.6,r,0,r*.716+fade*.11,r+.114*fade,.021*fade+.005,j%2?c:l,5);
    });
  }
  if(look.shape==='snow'||look.shape==='star'||look.shape==='sun'){
    m.group(0,.133,0,t,()=>badge(m,0,0,0,.234*fade,l,look.shape==='snow'?6:5),1,-.88);
  }else if(look.shape==='flame')m.frustum(0,.212,0,.118*fade,0,.514*fade,c,6);
  else if(look.shape==='bolt')stroke(m,[[-.267,0,0],[.03,.19,0],[-.042,.032,0],[.277,.339,0]],.032*fade,c);
  else if(look.shape==='ring'||look.shape==='crescent'||look.shape==='spiral')
    m.group(0,.09,0,t,()=>loop(m,0,0,0,.374*t,.371*t,.031*fade,l,9),1,-1.041);
  else bead(m,0,.107,0,.137*fade,l);
}
