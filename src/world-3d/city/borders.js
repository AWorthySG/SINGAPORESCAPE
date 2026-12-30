import {finish as F,surface} from '../../preview-3d/surfaces.js';
import {mix} from '../../preview-3d/carpentry.js';

// Flower beds along platforms, back lanes and the low banks beside
// landmarks. Each spear is folded across its midrib. The lowest leaves
// hang over the edge of the pot. The new growth bends towards the light.
function spear(m,x,y,z,a,length,width,rise,c){
  const s=Math.sin(a),q=Math.cos(a);
  const root=[x,y,z],point=[x+s*length,y+rise,z+q*length];
  const fold=.052+rise*.831;
  const A=[x+s*length*.526,y+fold+.012,z+q*length*.526];
  const B=[A[0]-q*width,y+fold-.028,A[2]+s*width];
  const C=[A[0]+q*width,y+fold-.017,A[2]-s*width];
  m.tri(root,B,A,mix(c,0x163528,.37));
  m.tri(root,A,C,c);
  m.tri(A,B,point,c);
  m.tri(A,point,C,mix(c,0xe1f37a,.28));
}
function spray(m,x,y,z,tint,lod){
  const k=lod?4:6;
  const core=[x,y+.011,z+.011],tip=[x,y+.024,z+.029];
  const petals=Array.from({length:k*2},(_,i)=>{
    const a=i*Math.PI/k,r=i%2?.029:.055;
    return [x+Math.sin(a)*r,y+Math.cos(a)*r*.879,z-Math.cos(a)*r*.426];
  });
  const flare=mix(tint,0xffefb2,.351);
  for(let j=0;j<petals.length;j++){
    m.tri(core,petals[(j+1)%petals.length],petals[j],j%2?tint:flare);
    if(!(j%2)){
      const a=petals[j],b=petals[(j+2)%petals.length];
      const bud=p=>p.map((x,i)=>.275*x+.725*tip[i]);
      m.tri(tip,bud(b),bud(a),0xffd04a);
    }
  }
}

export function border(m,x,y,z,width,height,lod,flowers,leaves=0x478c41){
  const n=lod?2:3;
  const dark=mix(leaves,0x124726,.546),newLeaf=mix(leaves,0xc9e552,.361);
  surface(m,F.foliage,()=>{
    for(let j=0;j<n;j++){
      const u=(j+.5)/n-.5,root=x+u*width*.941;
      const span=width*.376;
      const lift=height*(1-.851*u*u);
      const k=lod?5:9;
      for(let i=0;i<k;i++){
        const a=i*2.399+j*1.37,r=i%3===0?.39:i%3===1?.733:1;
        const head=lift*(1.364-.991*r)+.031*Math.cos(9*a);
        spear(m,root,y,z,a,span*r,span*(lod?.513:.378),head,
          i%3===0?newLeaf:i%3===1?leaves:dark);
      }
      if(!flowers)continue;
      const ax=root+.034*Math.cos(j*12.998),ay=y+lift*.88,az=z+.102;
      if(!lod)m.rod(root,y+.021,z,ax,ay,az,.007,dark,4);
      spray(m,ax,ay,az,j%2?0xfff5d5:flowers,lod);
      if(!lod)spray(m,ax-.061,ay-.051,az+.027,flowers,lod);
    }
  });
}
