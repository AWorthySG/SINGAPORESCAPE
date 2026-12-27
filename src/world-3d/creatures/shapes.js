export const dark=0x302539, pearl=0xffebca, gold=0xffbb43, rose=0xfc9289, sides=[-1,1];

export function shade(col,f) {
  const mix=v=>Math.min(255,Math.round(f<1?v*f:v+(255-v)*(f-1)));
  return mix(col>>16)<<16|mix(col>>8&255)<<8|mix(col&255);
}
export function eye(m,x,y,z,r,angry=false) {
  // Glazed eyes read as one dark shape from a distance. Keep the lower
  // reflection off distant instances and tiny antenna tips.
  const near=!m.coarse&&r>=.029;
  m.ellipsoid(x,y,z,r,r*1.136,r*.81,dark,near?12:8,near?7:5);
  if(near){
    m.ellipsoid(x+r*.058,y-r*.597,z+r*.57,r*.546,r*.273,r*.144,0x985849,8,4);
    m.ellipsoid(x+r*.354,y-r*.329,z+r*.733,r*.139,r*.131,r*.117,0xffebcb,6,4);
  }
  m.ellipsoid(x-r*.263,y+r*.362,z+r*.70,r*.341,r*.358,r*.247,0xfffef0,near?8:5,near?5:3);
  if (angry) {
    const d=Math.sign(x);
    m.rod(x-r*.82*d,y+r*.741,z+r*.608,x+r*d,y+r*1.36,z+r*.401,r*.267,dark,5);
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
