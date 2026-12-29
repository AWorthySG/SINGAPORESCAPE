import {shade} from './shapes.js';
import {vane} from './vanes.js';

// Pairs of diverging lobes share their first two sections. The tapered
// wake lags the leading edge, then sweeps through after the charge.
export function streamer(m,p,pts,c,rim,phase,axis=[0,0,1]){
  const n=pts.length-1;
  const guides=pts.map(([x,y,z,r],i)=>{
    const f=i/n,u=p.t*4.331+phase-f*4.861;
    return [x+.042*f*Math.sin(u),y+.048*f*Math.cos(.946*u),
      z-f*p.hit*.137+.036*f*Math.sin(u-.336),r];
  });
  const knots=[];
  const splits=m.coarse?1:2;
  for(let i=0;i<n;i++){
    const a=guides[i-1]||guides[0],b=guides[i],c=guides[i+1],d=guides[i+2]||c;
    for(let j=0;j<splits;j++){
      const f=j/splits;
      const point=b.map((v,k)=>v+.5*f*(c[k]-a[k]+f*(2*a[k]-5*v+4*c[k]-d[k]+f*(3*(v-c[k])+d[k]-a[k]))));
      knots.push(point);
    }
  }
  knots.push(guides[n]);
  const rows=knots.map(([x,y,z,r],i)=>{
    const a=knots[i-1]||knots[0],b=knots[i+1]||knots.at(-1);
    const vx=b[0]-a[0],vy=b[1]-a[1],vz=b[2]-a[2];
    const dx=axis[1]*vz-axis[2]*vy,dy=axis[2]*vx-axis[0]*vz,dz=axis[0]*vy-axis[1]*vx;
    const d=r/(Math.hypot(dx,dy,dz)||1);
    return [-1,1].map(k=>[x+k*d*dx,y+k*d*dy,z+k*d*dz]);
  });
  const at=vane(m,rows,c,rim,{axis,camber:.043,band:.148,vein:shade(c,1.341)});
  if(m.coarse!==2)m.sweep(knots.map(([x,y,z,r],i)=>[x,y,z,r*.633,i>n*splits*.684?rim:c]),m.coarse?5:8,true);
  if(!m.coarse){
    const spine=[.013,.261,.509,.746,.947].map(t=>[...at(t,.407,.004),
      .003+.008*Math.sin(t*Math.PI),rim]);
    m.sweep(spine,4,true);
  }
}
