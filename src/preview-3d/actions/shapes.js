export { gold,gleam,silver,steel,pearl,brass,ink,leather,tau,sides,bead,stroke,loop,badge } from '../models/figure.js';
export const red=0xea3b44,mint=0x31c989,green=0x4fa334,blue=0x4f9ee5,teal=0x16777e,pink=0xf4759a,plum=0x662749;
export const unit=u=>Math.max(0,Math.min(1,u));
export function ease(t,a,b){
  const k=unit((t-a)/(b-a));
  return k*k*(3-2*k);
}
export const pos=(a,r,y=0)=>[r*Math.sin(a),y,r*Math.cos(a)];
export function ripple(m,r,y,w,c,start=0,span=Math.PI*2,n=22) {
  if(w<.002||r<.005)return;
  const inside=Math.max(0,r-w);
  let outer=pos(start,r,y),inner=pos(start,inside,y);
  for(let j=1;j<=n;j++){
    const a=start+j*span/n,u=pos(a,r,y),v=pos(a,inside,y);
    m.quad(outer,inner,v,u,c);
    outer=u;inner=v;
  }
}
export function star(m,x,y,z,r,c,wide=.81){
  if(r<=.001)return;
  for(const d of [-1,1]){
    m.quad([x-r*wide,y,z],[x,y+r*.23,z+d*r*.13],[x+r*wide,y,z],[x,y-r*.23,z+d*r*.13],c);
    m.quad([x,y+r,z],[x+r*.225,y,z-d*r*.1],[x,y-r,z],[x-r*.225,y,z-d*r*.1],c);
  }
}
// Open a fan in front of the gesture, with the tips coming back down
// under gravity. Keep the central silhouette and the face clear.
export function fountain(m,o,n,draw,h=1.2,r=1) {
  for(let i=0;i<n;i++){
    const u=unit(o.t*1.3-(i%3)*.15);
    if(u<=0||u>=1)continue;
    const a=i*2.4,d=(.18+.81*u)*r;
    const x=Math.sin(a)*d,y=.26*(1-u)+4*h*(.68+.13*(i%4))*u*(1-u);
    const z=o.hit?Math.cos(a)*d:.731+u*.198+d*Math.cos(a)*.29;
    m.group(x,y,z,a+u,()=>draw(i,u),Math.sin(Math.PI*u)**.55,u*3.8,a*.2);
  }
}
