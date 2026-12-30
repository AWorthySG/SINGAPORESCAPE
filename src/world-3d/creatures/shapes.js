import {cornea as iris} from './cornea.js';
export {iris};
export const dark=0x302539, pearl=0xffebca, gold=0xffbb43, rose=0xfc9289, sides=[-1,1];

export function shade(col,f) {
  const mix=v=>Math.min(255,Math.round(f<1?v*f:v+(255-v)*(f-1)));
  return mix(col>>16)<<16|mix(col>>8&255)<<8|mix(col&255);
}

export function eye(m,x,y,z,r,angry=false,hue=null,d=Math.sign(x)||1) {
  iris(m,x,y,z,r,hue??dark,0xfffef0,hue?.973:0);
  if (angry) {
    m.curve([[x-r*1.056*d,y+r*.518,z+r*.638,r*.064,dark],
      [x-r*.53*d,y+r*.774,z+r*.687,r*.246,dark],
      [x+r*.449*d,y+r*1.247,z+r*.526,r*.271,dark],
      [x+r*1.251*d,y+r*1.401,z+r*.184,r*.047,dark]],6);
  }
}
export function cheek(m,x,y,z,r) {
  m.ellipsoid(x,y,z,r,r*.589,r*.464,rose,9,5);
  if(!m.coarse&&r>=.04){
    for(let i=-1;i<=1;i++){
      const dx=i*r*.388,h=z+r*(.432-.043*i*i);
      m.rod(x+dx-r*.143,y-r*.291,h,x+dx+r*.128,y+r*.288,h,r*.063,0xffc397,4);
    }
  }
}
export function wing(m,x,y,z,span,lift,tint) {
  for (const d of sides) m.group(x*d,y,z,0,()=>{
    const a=[0,0,0], b=[d*span*.44,.14,.13],c=[d*span,.1,.04];
    for (let j=0;j<4;j++) {
      const u=1-j*.167;
      m.tri(a,[d*span*u,.056,-.314+j*.017],b,tint);
      m.tri(c,b,[d*span*u,.056,-.314+j*.017],j%2?tint:shade(tint,1.18));
    }
    m.rod(...a,...b,.028,shade(tint,.71),6);
    m.rod(...b,...c,.018,shade(tint,.89),5);
  },1,0,lift*d);
}
export function swoop(m,points,r,col,steps=6) {
  m.curve(points.map((pt,i)=>[...pt,r*(i===points.length-1?.125:1-i/points.length*.56),col]),steps+1);
}
export function beak(m,y,z,c=gold,r=.12) {
  m.group(0,y,z,0,()=>{
    m.frustum(0,r*.9,0,r,r*.08,r*1.9,c,7);
  },1,1.571);
}

// A tapered length of fur with a darker root and a sunlit tip.
export function lock(m,x,y,z,dx,dy,dz,r,c,tip) {
  const lift=Math.min(r*.226,.036),end=tip??c;
  if(m.coarse)return m.sweep([[x,y,z,r*.85,c],[x+dx*.491,y+dy*.502+lift,z+dz*.504,r,end],
    [x+dx,y+dy,z+dz,.002,end]],5,true);
  m.curve([[x,y,z,r*.804,c],[x+dx*.347,y+dy*.347+lift,z+dz*.347,r,c],
    [x+dx*.724,y+dy*.724+lift*.71,z+dz*.724,r*.58,end],[x+dx,y+dy,z+dz,.001,end]],7);
}

export function smile(m,x,y,z,w,r=.01) {
  m.curve([[x-w,y+w*.38,z-.01,r*.57,dark],[x,y,z,r],[x+w,y+w*.38,z-.01,r*.57]],6);
}
