import { boulder } from '../../../preview-3d/strata.js';
import {lance,pair,polar,tau} from '../../../preview-3d/models/groves/foliage.js';

export const light=0xfff8cc;
export const dark=0x1c172f;
export function glint(m,x,y,z,r,c=light){
  for(const d of pair) {
    m.tri([x,y-r,z],[x+.122*d*r,y,z],[x,y+r,z],c);
    m.tri([x-.691*r,y,z],[x,y+.139*d*r,z],[x+.691*r,y,z],c);
  }
}
export function crack(m,vein,colour,r=.008){
  for(let i=1;i<vein.length;i++)m.rod(...vein[i-1],...vein[i],r,colour,4);
}

export { boulder as stone };
export function toe(m,t,lod,empty){
  // Tiny scree comes from this particular deposit.
  const {base:b,pigment:p,turn,form}=t;
  const grass=/slice|prism|tablet|cubes|vein/.test(form)||t.id==='perak_china_clay';
  boulder(m,.568,empty?.19:.164,.451,b,turn,.09,true);
  const n=lod?5:empty?11:9;
  for(let i=0;i<n;i++){
    const a=i*2.4+turn*.91,f=Math.sin(i*14.147+turn*7.11);
    const r=.116+f*.043;
    const point=polar(a,.465+f*.034,.006);
    point[2]*=.832;
    m.group(...point,a,()=>{
      boulder(m,r*1.216,r*(empty?.648:.992),r,i%4===2&&!empty?p:b,turn+i*.692,.087);
      if(!lod) {
        stoneAt(m,[r*.39,.003,r*1.12],.027,.048,.042,b,a);
        if(grass&&i%5===0)for(let j=-2;j<=2;j++)m.group(r,.017,0,j*.403,()=>{
          const col=j%2===0?0x488749:0xa3c035;
          lance(m,.024,.102,.101,.169-.045*Math.abs(j),col,j%2===0?0xbac336:0xe3d85c);
        },1,0,j*.164);
      }
    });
  }
}
export function stoneAt(m,point,r,h,d,p,s){
  m.group(...point,s,()=>boulder(m,r,h,d,p,s,.139));
}

