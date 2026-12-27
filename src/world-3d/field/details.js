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
  m.box(0,.073,0,w-.07,.134,d-.07,soil);
  for (const a of [-1,1]) {
    m.box(0,.095,(d-.083)/2*a,w,.15,.081,rim);
    m.box((w-.083)/2*a,.095,0,.081,.15,d-.041,wood);
  }
  sidesOf((a,b)=>m.frustum(a*(w-.065)*.5,.103,b*(d-.065)*.5,.061,.054,.187,rim,6));
}
export function stones(m,r=.422,n=8,c=stone) {
  for (let i=0;i<n;i++) {
    const a=i*6.283/n;
    m.ellipsoid(Math.sin(a)*r,.043,Math.cos(a)*r*.87,.119,.073+.026*(i%3),.109,i%3===0?slate:c,6,3);
  }
}
export function leaf(m,x,y,z,a,r,c,lift=.5,breadth=.268) {
  m.group(x,y,z,a,()=>{
    const base=[0,0,0],tip=[0,r*lift,r*.862];
    const root=[0,r*(.16+lift*.282),r*.229],crown=[0,r*(.232+lift*.82),r*.612];
    for (const d of [-1,1]) {
      const shoulder=[d*r*breadth*.795,r*(.074+lift*.33),r*.23];
      const fan=[d*r*breadth,r*(.134+lift*.748),r*.576];
      const tint=d>0?c:((c>>1)&0x7f7f7f)+((c>>2)&0x3f3f3f);
      m.tri(base,root,shoulder,tint);
      m.quad(root,crown,fan,shoulder,tint);
      m.tri(crown,tip,fan,c);
    }
  });
}
export function rosette(m,x,y,z,r,c,n=6,lift=.38,b=.29) {
  for (let i=0;i<n;i++) leaf(m,x,y,z,i*6.283/n+.687,r*(1-.081*(i%3)),i%3?c:lime,lift+.19*(i%2),b);
}
export function blossom(m,x,y,z,r,c,middle=0xffcb33,n=5) {
  for (let i=0;i<n;i++) {
    const a=i*6.283/n;
    m.ellipsoid(x+Math.sin(a)*r*.577,y+Math.cos(a)*r*.492,z-Math.cos(a)*r*.294,
      r*.446,r*.453,r*.335,c,6,3);
  }
  m.ellipsoid(x,y,z+r*.17,r*.331,r*.313,r*.346,middle,7,4);
}
export function plantPot(m,x,y,z,r,c=terracotta) {
  m.frustum(x,y+r*.5,z,r*.641,r*.948,r,c,10);
  m.frustum(x,y+r*.96,z,r*.993,r*1.039,r*.253,cedar,10);
  m.frustum(x,y+r*1.072,z,r*.874,r*.868,r*.058,teak,10);
}
export function crate(m,x,y,z,r,c=wood) {
  m.box(x,y+.47*r,z,r,.94*r,r,c);
  for (const d of [-1,1]) {
    for (let i=0;i<2;i++) m.box(x,y+(.093+.778*i)*r,z+d*r*.506,r*1.083,.136*r,.087*r,cedar);
    m.box(x+.481*d*r,y+.482*r,z,.137*r,.963*r,1.04*r,cedar);
    plank(m,x-.421*r,y+.093*r,z+d*.519*r,x+.421*r,y+.86*r,z+d*.519*r,.104*r,.113*r,jute);
  }
}
export function bench(m,x,y,z,w,d,c=wood) {
  sidesOf((a,b)=>m.box(x+w*.392*a,y*.491,z+d*.365*b,.095,y,.098,teak));
  m.box(x,y-.066,z,w*.92,.138,d*.872,c);
  for (let i=-1;i<=1;i++) m.box(x,y+.032,z+i*d*.334,w,.081,d*.326,i===0?cedar:c);
}
export function board(m,x,y,z,w,h,c=0x326859) {
  m.block(x,y,z,w+.095,h+.099,.107,wood);
  m.box(x,y,z+.034,w,h,.053,c);
  for (const a of [-1,1]) m.box(x+w*.412*a,(y-h*.5)*.5,z,.074,y-h*.5,.072,teak);
}
