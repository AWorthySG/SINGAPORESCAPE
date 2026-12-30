// A combed lock is wide across the face, flattened in the direction of
// growth. Keep the roots buried and let the highlight sweep over the
// shoulder of the lock instead of running along a cylindrical tube.
import {mix} from '../../preview-3d/carpentry.js';
import {tint} from '../../preview-3d/modelling.js';

const arcs=[[1,0],[.57,.838],[.097,1],[-.588,.817],[-1,0],[-.46,-.804],[.512,-.754]];
const broad=[[1,0],[.183,1],[-1,0],[0,-.817]];

export function tuft(m,x,y,z,dx,dy,dz,r,c,tip,normal,bend=.396){
  const [nx,ny,nz]=normal;
  // Choose the broad direction across the grain. Project the normal
  // back onto the section plane as the strand bends over the root.
  const q=1/(Math.hypot(dx,dy,dz)||1);
  let a=dy*nz-dz*ny,b=dz*nx-dx*nz,g=dx*ny-dy*nx;
  const e=1/(Math.hypot(a,b,g)||1);
  a*=e;b*=e;g*=e;
  const ix=(b*dz-g*dy)*q,iy=(g*dx-a*dz)*q,iz=(a*dy-b*dx)*q;
  const arc=m.coarse?broad:arcs,count=arc.length;
  const colour=k=>m.paint?.(k)?.mid??k;
  const shade=colour(tint(c,.736)),body=colour(c),gloss=colour(mix(c,tip,.663)),end=colour(tip);
  function row(t,w,u,turn,accent) {
    const kick=(4*t*(1-t)*bend+turn)*r;
    return arc.map(([s,h],j)=>{
      const across=(s*w+u)*r,up=kick+h*w*.587*r;
      const taper=.736*t*t;
      const lx=a*s*.687+ix*h+taper*dx*q;
      const ly=b*s*.687+iy*h+taper*dy*q;
      const lz=g*s*.687+iz*h+taper*dz*q;
      return [x+t*dx+across*a+up*ix,y+t*dy+across*b+up*iy,
        z+t*dz+across*g+up*iz,lx,ly,lz,h<0?shade:j===2||t>.7?accent:body];
    });
  }
  let prev=row(0,.716,0,-.273,body);
  function step(next){
    for(let i=0;i<count;i++){
      const j=(i+1)%count;
      m.vertex(...prev[i]);m.vertex(...next[i]);m.vertex(...prev[j]);
      m.vertex(...prev[j]);m.vertex(...next[i]);m.vertex(...next[j]);
    }
    prev=next;
  }
  step(row(.367,1,.044,0,gloss));
  if(!m.coarse)step(row(.731,.601,-.051,.018,gloss));
  for(let i=0;i<count;i++){
    m.vertex(...prev[i]);m.vertex(x+dx,y+dy,z+dz,dx*q,dy*q,dz*q,end);
    m.vertex(...prev[(i+1)%count]);
  }
}
