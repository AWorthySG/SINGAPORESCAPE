// A curled vane lies on each side of the shaft. Only the outer primaries
// spread apart when the wrist lifts. Their tips lag behind the shoulder.
import {finish,surface} from '../../preview-3d/surfaces.js';
import {shade,sides} from './shapes.js';
export function primary(m,d,phase,length,tip,c,panel,u,spot){
  const flex=Math.sin(phase-.82)-Math.sin(phase);
  const x=d*length*(1-u*.586),y=.072+.09*(1-u)*Math.cos(phase-.451)+flex*.147*(1-u*.55);
  const z=.12-.489*u-.054*Math.sin(phase-.43)*u;
  const stroke=shade(panel,1.192);
  const leading=.082-.032*u;
  const path=(s,offset=0)=>{
    const bow=Math.sin(s*2.842);
    return [x*s+.011*d+offset*d*.56*u,y*s+.068*bow-.028*s*s,
      z*s+(.045-u*.084)*(1-s)-.033*bow+offset*(1-.14*u)];
  };
  const shadeC=m.paint?.(c)?.mid??c,shadeP=m.paint?.(panel)?.mid??panel,shadeT=m.paint?.(tip)?.mid??tip;
  const low=shade(shadeC,.717),rim=shade(shadeP,.875);
  const rows=[[.04,.11,low],[.32,.87,shadeC],[.584,1,shadeP],[.736,.921,shadeP],
    [.859,.662,shadeT],[.955,.317,shadeT],[1,.018,shadeT]];
  let prev;
  for(const [s,w,tone] of rows){
    const side=i=>{
      const fold=.38*i;
      const [px,py,pz]=path(s,i*w*leading*(i>0?.742:1.022));
      return [px,py-.024*w*i*i,pz,d*(s-.45)*.47,1,fold,i==0?tone:i>0?tone:s>.73?shade(shadeT,.857):rim];
    };
    const cur=[side(-1),side(0),side(1)];
    if(prev)for(let j=0;j<2;j++){
      const a=prev[j],b=prev[j+1],c=cur[j+1],e=cur[j];
      if(d>0){m.vertex(...a);m.vertex(...b);m.vertex(...c);m.vertex(...a);m.vertex(...c);m.vertex(...e);}
      else{m.vertex(...a);m.vertex(...c);m.vertex(...b);m.vertex(...a);m.vertex(...e);m.vertex(...c);}
    }
    prev=cur;
  }
  m.curve([[...path(.193),.018,low],[...path(.421),.015,panel],
    [...path(.704),.009,stroke],[...path(.88),.004,tip],[...path(.97),0,tip]],6);
  if(spot&&u<.9){
    // A pale ocellus on both faces of the primary. Anchor it on the
    // ridge, just ahead of the narrowing tip.
    const [a,b,h]=path(.733);
    m.group(a,b-.009,h,d*Math.atan2(.117-.493*u,length*(1-u*.586)),()=>{
      m.ellipsoid(0,0,0,.043-.016*u,.014,.022,spot,8,4);
    },1,0,d*y/length);
  }
  if(length>.434){
    for(const sign of sides)for(let j=0;j<3;j++){
      const t=.434+.098*j;
      const [a,b,h]=path(t+.112,.043*sign);
      m.sweep([[...path(t),.006,stroke],[a,b-.011,h,.002,stroke]],4);
    }
  }
}

export function talons(m,d,h,foot,z,leg,tucked){
  const x=d*.094,v=tucked?.027:0;
  const knee=(h+foot)*.5;
  surface(m,finish.horn,()=>{
    m.curve([[x,h-.072,-.012,.036,leg],[x+d*.017,knee,-.054,.029,leg],
      [x,foot+.033,z-v,.018,leg],[x,foot,z,.022,leg]],7);
    for(let j=-1;j<=1;j++){
      const u=x+.044*j,w=z+.089-.019*j*j;
      m.curve([[x,foot,z,.021,leg],[u,foot-.005,w,.014,leg],
        [u+.006*j,foot-.023-v,w+.028,.004,0x4a3544]],6);
    }
    m.curve([[x,foot,z,.016,leg],[x,foot-.01,z-.045,.014,leg],
      [x+.012*d,foot-.019,z-.071,.003,0x493545]],5);
  });
}

// The back is much more visible than the belly from the roaming camera.
export function mantle(m,h,r,span,long,c,tint){
  if(m.coarse)return;
  const under=shade(c,.836),tip=shade(c,1.199);
  for(let step=0;step<3;step++){
    const v=-.668+step*.298;
    for(let j=-2;j<=2;j++){
      const u=j*.261+.126*(step%2),f=Math.sqrt(Math.max(.02,1-u*u-v*v));
      const x=r*u,y=h+span*f-.006,z=long*v-.02;
      m.group(x,y,z,-.28*u,()=>{
        const a=step===2?tint:c;
        m.lathe([[-.079,0,0,tip],[-.059,.038,.014,tip],[-.027,.043,.016,a],
          [.016,.044,.018,a],[.065,.027,.011,under],[.082,0,0,under]],8,true,true);
      },1.066+.051*step+.1*Math.sin(3.58*j),1.571+v*.766,-u*.541);
    }
  }
}
