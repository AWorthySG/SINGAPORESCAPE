import {mix} from '../../preview-3d/carpentry.js';
import {finish as F,surface} from '../../preview-3d/surfaces.js';

const tau=2*Math.PI;

// Each rind is a single continuous skin. The same rings can carry sharp
// thorn tips, the flatter eyes on a pineapple, or shorter jackfruit knobs.
export function rind(m,w,h,d,c,kind,lod) {
  const eyes=kind==='pineapple',low=kind==='rough'||kind==='sour';
  const n=lod?8:eyes?12:16,rows=lod?5:eyes?8:10;
  const dark=mix(c,eyes?0x9a3521:0x1e3e12,.39),light=mix(c,0xfde465,.5);
  const left=mix(c,light,.35);
  surface(m,F.foliage,()=>{
    const point=(j,k,top)=>{
      const t=j/rows,v=Math.PI*(t-.5),a=tau*(k+.42*j)/n;
      const s=1+(top?(low?.074:eyes||kind==='thin'?.121:.196)*(.824+.19*Math.sin(a*9+j)):0);
      const r=s*Math.cos(v)*(eyes?(1+.244*Math.sin(t*Math.PI)):1.015);
      return [Math.sin(a)*r*w,h*Math.sin(v)*s,Math.cos(a)*r*d];
    };
    for(let j=0;j<rows;j++){
      for(let i=0;i<n;i++){
        const a=point(j,i),b=point(j,i+1),e=point(j+1,i+1),f=point(j+1,i);
        if(eyes&&!lod){
          const A=point(j+.26,i+.26,true),B=point(j+.26,i+.74,true);
          const C=point(j+.74,i+.74,true),D=point(j+.74,i+.26,true);
          m.quad(a,b,B,A,dark);m.quad(b,e,C,B,c);
          m.quad(e,f,D,C,light);m.quad(f,a,A,D,c);m.quad(A,B,C,D,left);
          continue;
        }
        const u=point(j+.5,i+.5,true);
        if(j)m.tri(a,b,u,dark);
        m.tri(b,e,u,c);
        if(j<rows-1)m.tri(e,f,u,(j+i)%4?light:left);
        m.tri(f,a,u,left);
      }
    }
  });
}

// Longitudinal ribs taper into a pointed blossom end. Change the cross
// section along the pod so the veins are part of its silhouette.
export function ribbedPod(m,w,h,c,k,lod) {
  const n=lod?10:20,high=mix(c,0xffde5b,.442),low=mix(c,0x76181a,.357);
  const row=[[-1,.021],[-.831,.498],[-.409,.875],[.137,1],[.454,.913],[.793,.633],[1,.119]];
  const point=(j,i)=>{
    const [y,b]=row[j],a=tau*i/n+y*.125,edge=i%2?.851:1;
    const s=Math.sin(a),q=Math.cos(a),slope=j===0?-2:j===1?-.645:j===2?-.356:j===3?0:j===4?.317:j===5?.778:1.552;
    return [w*b*edge*s+.017*y*y,h*y,w*b*edge*q,s,slope,q,(i%2?j<3?low:c:j<3?c:high)];
  };
  const put=(j,i)=>{
    const a=point(j,i);
    a[6]=m.paint?.(a[6])?.mid??a[6];m.vertex(...a);
  };
  surface(m,F.foliage,()=>{
    for(let i=0;i<n;i++)for(let j=1;j<row.length;j++) {
      put(j-1,i);put(j-1,i+1);put(j,i);
      put(j,i);put(j-1,i+1);put(j,i+1);
    }
  });
  if(k==='roselle')for(let i=0;i<5;i++)m.group(0,.056,0,i*tau/5,()=>{
    m.sweep([[0,0,.029,.012,low],[0,.094,.072,.027,c],[.017,.177,.093,0,c]],5,true);
  });
}
