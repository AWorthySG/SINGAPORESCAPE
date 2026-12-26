export const dark=0x302539, pearl=0xffebca, gold=0xffbb43, rose=0xfc9289, sides=[-1,1];

export function shade(col,f) {
  const mix=v=>Math.min(255,Math.round(f<1?v*f:v+(255-v)*(f-1)));
  return mix(col>>16)<<16|mix(col>>8&255)<<8|mix(col&255);
}
export function eye(m,x,y,z,r,angry=false) {
  m.ellipsoid(x,y,z,r,r*1.136,r*.81,dark,8,5);
  m.ellipsoid(x-r*.21,y+r*.31,z+r*.67,r*.37,r*.365,r*.28,0xffffff,5,3);
  if (angry) {
    const d=Math.sign(x);
    m.rod(x-r*.82*d,y+r*.741,z+r*.608,x+r*d,y+r*1.36,z+r*.401,r*.267,dark,5);
  }
}
export function cheek(m,x,y,z,r) {
  m.ellipsoid(x,y,z,r,r*.52,r*.464,rose,6,4);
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
  for (let i=1;i<points.length;i++) {
    m.rod(...points[i-1],...points[i],r*(1-i/points.length*.55),col,steps);
    if (i<points.length-1) m.ellipsoid(...points[i],r*.76,r*.8,r*.76,col,steps,3);
  }
}
export function beak(m,y,z,c=gold,r=.12) {
  m.group(0,y,z,0,()=>{
    m.frustum(0,r*.9,0,r,r*.08,r*1.9,c,7);
  },1,1.571);
}
