import { finish as F,surface } from '../../preview-3d/surfaces.js';
import { mix } from '../../preview-3d/carpentry.js';
import { blade } from '../../preview-3d/botany.js';
import { floret } from '../../preview-3d/models/groves/foliage.js';
// Shared material colours and small shapes for places the player can use.
export { pigment, seedOf } from '../groves.js';
export { sides, tau, gold, pearl, ink, brass, silver, steel, stroke, badge, bead, loop } from '../../preview-3d/models/figure.js';
export { shade, swoop } from '../creatures/shapes.js';
export const wood=0x9b502f,teak=0x5f3530,cedar=0xd7803e,jute=0xffcc81,terracotta=0xe56239;
export const jade=0x238660,ocean=0x248194,glass=0x6cccde,lime=0x93c842,pink=0xeb628c;
export const red=0xc63c3d,grape=0x745395,slate=0x556374,sand=0xe1b372,stone=0xaba69d;
export const sidesOf=fn=>{for (const x of [-1,1]) for (const z of [-1,1]) fn(x,z);};

export function plank(m,x1,y1,z1,x2,y2,z2,w,h,c) {
  const dx=x2-x1,dy=y2-y1,dz=z2-z1;
  m.group((x1+x2)/2,(y1+y2)/2,(z1+z2)/2,Math.atan2(dx,dz),()=>{
    m.box(0,0,0,w,h,Math.hypot(dx,dy,dz),c);
  },1,-Math.atan2(dy,Math.hypot(dx,dz)));
}
export function bed(m,w=1,d=.91,rim=cedar,soil=0x663e2d) {
  surface(m,F.earth,()=>{
    m.box(0,.073,0,w-.07,.134,d-.07,soil);
    if(m.coarse!==2&&w>.29&&d>.284){
      // Turned earth between the timber boards. Keep the soil low enough
      // that even a newly sprouted crop is visible above the furrows.
      const x=w-.196,z=d-.19;
      for(let i=0;i<14;i++){
        const u=Math.sin(i*4.47)*.431*x,v=Math.cos(73.311*i)*.434*z;
        const r=.014+.008*Math.cos(i*2.331);
        m.ellipsoid(u,.142,v,r*1.519,r*.924,r,i%3?mix(soil,cedar,.253):mix(soil,stone,.623),5,3);
      }
      for(let i=-1;i<=1;i++){
        const a=i*x*.326;
        m.quad([a-.021,.141,-z*.46],[a,.153,-z*.447],[a,.151,z*.424],
          [a-.021,.141,z*.471],mix(soil,wood,.23));
        m.quad([a,.153,-z*.447],[a+.022,.141,-z*.479],[a+.024,.141,z*.46],
          [a,.151,z*.424],mix(soil,teak,.54));
      }
    }
  });
  surface(m,F.timber,()=>{
    for (const a of [-1,1]) {
      m.box(0,.093,(d-.083)/2*a,w,.152,.081,rim);
      m.box((w-.083)/2*a,.093,0,.081,.152,d-.041,wood);
      if(m.coarse!==2)for(const b of [-1,1]) {
        m.box(b*(w*.5-.05),.109,(d-.083)*.5*a,.114,.184,.119,cedar);
        m.box(b*(w*.5-.05),.202,(d-.083)*.5*a,.097,.014,.102,0xe6a855);
        surface(m,F.zinc,()=>m.rod(b*(w*.5-.05),.116,(d/2+.009)*a,b*(w*.5-.05),.116,(d/2+.029)*a,.018,teak,6));
      }
    }
  });
}
export function stones(m,r=.422,n=8,c=stone) {
  for (let i=0;i<n;i++) {
    const a=i*6.283/n;
    m.ellipsoid(Math.sin(a)*r,.043,Math.cos(a)*r*.87,.119,.073+.026*(i%3),.109,i%3===0?slate:c,6,3);
  }
}
export function leaf(m,x,y,z,a,r,c,lift=.5,breadth=.268) {
  const dark=mix(c,0x162e2c,.307),light=mix(c,0xfcee8d,.304);
  m.group(x,y,z,a,()=>blade(m,r*breadth,r*(.208+lift*.176),r*.872,r*lift,
    dark,light,.062*r*Math.sin(a*3.6),r<.159?3:5,r>.188));
}
export function rosette(m,x,y,z,r,c,n=6,lift=.38,b=.29) {
  for (let i=0;i<n;i++) leaf(m,x,y,z,i*6.283/n+.687,r*(1-.081*(i%3)),i%3?c:lime,lift+.19*(i%2),b);
}
export function blossom(m,x,y,z,r,c,middle=0xffcb33,n=5) {
  m.group(x,y,z,.242*Math.sin(x*7+z*5),()=>{
    surface(m,F.foliage,()=>floret(m,r,c,mix(c,0xfff8cc,.395),middle,false,n));
    if(m.coarse!==2&&r>.078){
      m.ellipsoid(0,r*.24,0,.217*r,.17*r,.215*r,middle,7,4);
      for(let i=0;i<n;i++){
        const a=i*6.283/n;
        m.rod(0,.207*r,0,Math.sin(a)*r*.253,r*(.361+.066*(i%2)),Math.cos(a)*r*.254,.035*r,0xffdf77,4);
      }
    }
  },1,.94);
}
export function plantPot(m,x,y,z,r,c=terracotta) {
  const highlight=mix(c,0xffd87a,.293),dark=mix(c,0x55202b,.393);
  m.group(x,y,z,0,()=>{
    surface(m,F.glaze,()=>m.lathe([[0,.542,.542,dark],[.078,.623,.623,dark],
      [.122,.646,.646,c],[.146,.623,.623,c],[.631,.908,.908,c],
      [.81,.927,.927,highlight],[.844,.972,.972,dark],[.888,1.015,1.015,c],
      [1.031,1.007,1.007,highlight],[1.077,.971,.971,highlight],[1.077,.843,.843,c],
      [.906,.797,.797,dark]],16,true,true));
    surface(m,F.earth,()=>m.ellipsoid(0,.979,0,.834,.095,.834,teak,12,4));
    if(m.coarse!==2&&r>.124)surface(m,F.glaze,()=>{
      m.lathe([[.537,.871,.871,dark],[.562,.884,.884,highlight],
        [.598,.903,.903,c],[.613,.902,.902,dark]],16,true);
      for(let i=0;i<12;i++){
        const a=i*.524,r=.922;
        const point=(s,h,k)=>[Math.sin(a+s)*k,h,Math.cos(a+s)*k];
        m.quad(point(0,.646,r),point(.103,.723,r+.013),point(0,.801,r+.014),
          point(-.103,.723,r+.013),i%2?dark:highlight);
      }
    });
  },r);
}
export function crate(m,x,y,z,r,c=wood) {
  surface(m,F.timber,()=>m.group(x,y,z,0,()=>{
    m.box(0,.47,0,.956,.909,.96,teak);
    if(m.coarse!==2)for(let i=-1;i<=1;i++){
      m.box(0,.939,i*.337,.93,.05,.321,i?c:mix(c,cedar,.381));
      m.box(0,.47+i*.241,0,1,.221,1,i===1?mix(c,cedar,.282):c);
    }
    for(const d of [-1,1]) {
      for(let i=0;i<2;i++)m.box(0,.093+.778*i,d*.506,1.083,.136,.087,cedar);
      m.box(.481*d,.482,0,.137,.963,1.04,cedar);
      plank(m,-.421,.093,d*.519,.421,.86,d*.519,.104,.113,0xe5a75e);
      if(m.coarse!==2)for(const e of [-1,1]){
        surface(m,F.zinc,()=>m.rod(d*.414,.47+.365*e,.551,d*.414,.47+.365*e,.584,.033,teak,6));
      }
    }
  },r));
}
export function bench(m,x,y,z,w,d,c=wood) {
  surface(m,F.timber,()=>{
    sidesOf((a,b)=>{
      const h=x+w*.392*a,t=z+d*.365*b;
      m.box(h,y*.491,t,.095,y,.098,teak);
      if(m.coarse!==2&&y>.231){
        if(b===1)m.box(h,y*.21,z,.054,.049,d*.744,c);
        plank(m,h,y*.419,t,h-w*.134*a,y-.098,t,.045,.046,c);
        surface(m,F.zinc,()=>m.box(h,.044,t,.107,.069,.112,slate));
      }
    });
    m.box(x,y-.066,z,w*.92,.138,d*.872,c);
    for(let i=-1;i<=1;i++) m.box(x,y+.032,z+i*d*.334,w,.081,d*.322,i===0?mix(cedar,c,.24):c);
  });
}
export function board(m,x,y,z,w,h,c=0x326859) {
  m.block(x,y,z,w+.095,h+.099,.107,wood);
  m.box(x,y,z+.034,w,h,.053,c);
  for (const a of [-1,1]) m.box(x+w*.412*a,(y-h*.5)*.5,z,.074,y-h*.5,.072,teak);
}
