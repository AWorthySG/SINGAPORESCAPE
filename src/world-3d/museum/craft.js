export { rigid } from '../../preview-3d/models/figure.js';
export { gold, silver, brass, steel, ink, pearl, loop, badge, bead, stroke, blossom, plank, sides, tau, shade, glass, wood, jute, 
  red, jade, grape, stone, teak, terracotta, cedar, ocean, lime, slate } from '../field/details.js';
import { bead, gold, tau, wood } from '../field/details.js';

export function vessel(m,profile,n=20,smooth=true){
  m.lathe(profile.map(([y,r,c])=>[y,r,r,c]),n,smooth);
}
export function band(m,h,r,color,w=.034,n=22){
  m.frustum(0,h,0,r,r,w,color,n);
}
export function garland(m,y,r,colour=gold,accent=wood,count=10) {
  for(let i=0;i<count;i++) {
    m.group(0,y,0,i*tau/count,()=>{
      m.rod(-.064,-.049,r-.004,0,.047,r,.014,colour,5);
      m.rod(.064,-.049,r-.004,0,.047,r,.014,colour,5);
      bead(m,0,-.026,r+.006,.022,accent);
    });
  }
}
export function ring(m,y,r,thick,c,n=20,slope=0){
  const row=i=>[r*Math.sin(tau*i/n),y+(i/n)*slope,r*Math.cos(tau*i/n)];
  for(let i=0;i<n;i++)m.rod(...row(i),...row(i+1),thick,c,6);
}
export function hook(m,y,r,c,wire=.021){
  const pts=[];
  for(let i=0;i<=14;i++){
    const a=Math.PI*i/14;
    pts.push([r*Math.cos(a),y+r*Math.sin(a),0,wire,c]);
  }
  m.sweep(pts,7);
}
export function feet(m,r,c=wood){
  for(const d of [-1,1])for(const j of [-1,1])m.block(r*d,.064,r*j,.147,.123,.147,c,.027);
}
export function hanger(m,c=wood){
  band(m,.067,.358,c,.116,13);
  band(m,.124,.271,gold,.025,13);
  m.frustum(0,.681,-.141,.04,.021,1.16,c,7);
  m.rod(0,1.24,-.141,0,1.24,.131,.028,gold,7);
  bead(m,0,1.24,.132,.048,gold);
}
export const glaze=0x2266a0,indigo=0x243a72,clay=0xa84428,copper=0xbb7336,bronze=0x84532e,celadon=0x70c4a4,sand=0xe2bc78;
