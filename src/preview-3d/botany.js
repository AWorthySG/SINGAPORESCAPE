import { mix } from './carpentry.js';
import { finish as F, surface } from './surfaces.js';

// Fold both sides around a common midrib. The slope follows the arc all
// the way to the point so long leaves catch one moving band of light.
export function blade(m,w,arch,length,drop,shade,light,bend=0,segments=4,vein=false){
  const coarse=m.coarse===2,n=coarse?Math.min(segments,3):segments;
  const dark=m.paint?.(shade)?.mid??shade,bright=m.paint?.(light)?.mid??light;
  const foot=mix(dark,0x162e34,.21),tip=mix(bright,dark,.27);
  const sideA=mix(dark,bright,.43),sideB=mix(dark,bright,.126);
  const crest=mix(bright,0xfff1a0,.135);
  const emit=(a,b,c)=>{m.vertex(...a);m.vertex(...b);m.vertex(...c);};
  const former=[];
  const leaf=()=>{
    let last,prev;
    for(let j=0;j<=n;j++){
      const t=j/n,f=4*t*(1-t),width=w*f*(1.144-.267*t),slope=4*(1-2*t);
      const y=arch*f+drop*t*t,x=bend*t*t,z=t*length,dy=slope*arch+2*t*drop;
      const norm=Math.max(.001,Math.hypot(dy,length)),cy=length/norm,cz=-dy/norm;
      const c=[x,y,z,-.105*t,cy,cz,!j?foot:j===n?tip:j===1?bright:crest];
      for(let k=0;k<2;k++){
        const side=k*2-1;
        const e=j===0||j===n?c:[x+side*width,y-cy*width*.392,z-cz*width*.392,
          side*.533,cy,cz,k?sideA:sideB];
        const v=former[k];
        if(j){
          if(j>1)k?emit(last,c,v):emit(last,v,c);
          if(j<n)k?emit(c,e,v):emit(c,v,e);
        }
        former[k]=e;
      }
      if(!coarse&&vein){
        const r=w*(.082-.074*t);
        const v=[x-r,y+.003*cy,z+.003*cz,0,cy,cz,mix(light,0xfff5b1,.517)];
        const u=[x+r,y+.003*cy,z+.003*cz,0,cy,cz,bright];
        if(prev){emit(prev[0],v,prev[1]);emit(v,u,prev[1]);}
        prev=[v,u];
      }
      last=c;
    }
  };
  if(m.material===F.foliage)leaf();
  else surface(m,F.foliage,leaf);
}

// A whorl of leaves with different lengths, curling tips and alternating
// angles. Also used for the small understorey and kitchen gardens.
export function whorl(m,p,r,n,fall,seed,detail=3){
  const lod=m.coarse===2;
  surface(m,F.foliage,()=>{
    for(let j=0;j<n;j++){
      const q=.5+.5*Math.sin(j*5.18+seed*3.4),l=r*(.739+.294*q);
      const a=j*2*Math.PI/n+.168*Math.sin(j*2.28+seed);
      m.group(0,0,0,a,()=>{
        const i=q>.77?2:1;
        blade(m,l*(.206+.066*q),(.159+.079*q)*l,l,fall*l*(.824+.334*q),
          p[i],p[i+2],l*.119*Math.sin(j*7.63+seed),lod?2:detail,detail>4&&!lod&&j%2===0);
      },1,.113*Math.cos(a*3+seed),.183*Math.sin(a+seed));
    }
  });
}

// A single light-catching sepal, narrow leaflet, or a tuft at a distance.
// Four triangles leave gaps between clusters, even on a small screen.
export function leaflet(m,root,centre,tip,side,w,dark,light){
  const [x,y,z]=centre,[u,v,b]=side;
  const l=[x-u*w,y-v*w-w*.311,z-b*w],r=[x+u*w,y+v*w-w*.311,z+b*w];
  m.tri(root,l,centre,dark);m.tri(l,tip,centre,light);
  m.tri(root,centre,r,dark);m.tri(centre,tip,r,dark);
}
