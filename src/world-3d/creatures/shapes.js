import {finish,surface} from '../../preview-3d/surfaces.js';
export const dark=0x302539, pearl=0xffebca, gold=0xffbb43, rose=0xfc9289, sides=[-1,1];

export function shade(col,f) {
  const mix=v=>Math.min(255,Math.round(f<1?v*f:v+(255-v)*(f-1)));
  return mix(col>>16)<<16|mix(col>>8&255)<<8|mix(col&255);
}
// Reflective iris, raised lower lid and two differently sized light sources.
// At crowd distance the same silhouette is kept with a single highlight.
export function iris(m,x,y,z,r,hue,glint=0xfffef0,pupil=0){
  surface(m,finish.wet,()=>{
    const close=!m.coarse&&r>=.02;
    if(close&&pupil){
      // A single domed surface from the pupil to the limbus. The iris
      // fibres darken under the upper lid. Pupil width is species specific.
      const annulus=(i,j)=>{
        const a=i*Math.PI/10,ux=Math.sin(a),uy=Math.cos(a);
        const spoke=.5+.5*Math.cos(i*2.513)*Math.cos(i*Math.PI);
        const radius=[.001,.587,.668,.889,1][j];
        const w=j<2?pupil:1,rx=ux*w*radius,ry=uy*radius;
        const rz=.806*Math.sqrt(Math.max(0,1-rx*rx-ry*ry));
        const col=j<=1?0x20182c:j===4?dark:shade(hue,.875-.321*uy+.295*spoke);
        return [x+r*rx,y+1.093*r*ry,z+r*rz,rx,.927*ry,rz*1.534,m.paint?.(col)?.mid??col];
      };
      let prev;
      for(let i=0;i<=20;i++){
        const row=[0,1,2,3,4].map(j=>annulus(i,j));
        if(prev)for(let j=1;j<=4;j++){
          m.vertex(...prev[j-1]);m.vertex(...row[j-1]);m.vertex(...row[j]);
          m.vertex(...prev[j-1]);m.vertex(...row[j]);m.vertex(...prev[j]);
        }
        prev=row;
      }
      m.ellipsoid(x,y,z-r*.013,r,1.093*r,.27*r,dark,12,5);
      m.ellipsoid(x-r*.294,y+r*.406,z+r*.704,r*.237,r*.199,r*.119,glint,8,5);
      m.ellipsoid(x+r*.366,y-r*.481,z+r*.644,r*.11,r*.094,r*.072,0xc6ecff,6,4);
      return;
    }
    m.ellipsoid(x,y,z,r,r*1.118,r*.755,hue,close?14:8,close?9:5);
    if(close){
      m.ellipsoid(x+r*.047,y-r*.478,z+r*.573,r*.648,r*.395,r*.159,shade(hue,1.194),10,6);
      m.ellipsoid(x-.021*r,y+.114*r,z+.57*r,.608*r,.736*r,.243*r,shade(hue,.556),10,6);
      m.ellipsoid(x+r*.349,y-r*.382,z+r*.736,r*.142,r*.113,r*.084,0xffe3c9,6,4);
    }
    m.ellipsoid(x-r*.321,y+r*.379,z+r*.689,r*.323,r*.349,r*.206,glint,close?9:5,close?6:3);
  });
}

export function eye(m,x,y,z,r,angry=false,hue=null) {
  iris(m,x,y,z,r,hue??dark,0xfffef0,hue?.973:0);
  if (angry) {
    const d=Math.sign(x)||1;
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
