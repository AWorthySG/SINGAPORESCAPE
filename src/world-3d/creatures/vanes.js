// A curved sheet with a pigmented edge, built in the joint's own
// coordinates. Each station runs from its trailing to its leading edge.
// The normal follows camber on both faces. The returned sampler is useful
// for laying quills, veins or markings directly on the membrane.
import {shade} from './shapes.js';

const mix=(a,b,t)=>a.map((v,j)=>v+(b[j]-v)*t);
const ink=(m,c)=>m.paint?.(c)?.mid??c;
function normal(a,b,c,d){
  const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2];
  const x=d[0]-c[0],y=d[1]-c[1],z=d[2]-c[2];
  const i=v*z-w*y,j=w*x-u*z,k=u*y-v*x;
  const l=Math.hypot(i,j,k)||1;
  return [i/l,j/l,k/l];
}
export function vane(m,rows,c,edge,{camber=.012,band=.115,vein,axis=[0,0,1]}={}){
  const last=rows.length-1;
  const stops=m.coarse===2?[0,.5,1]:m.coarse?[0,.29,.5,.824,1]:[0,band,.44,.76,1-band,1];
  const at=(s,t,lift=0)=>{
    const u=Math.max(0,Math.min(1,s))*last,i=Math.min(last-1,Math.floor(u));
    const a=mix(rows[i][0],rows[i][1],t),b=mix(rows[i+1][0],rows[i+1][1],t);
    const h=(4*t*(1-t))*Math.sin(s*Math.PI)*camber+lift;
    return mix(a,b,u-i).map((v,j)=>v+axis[j]*h);
  };
  const colours=[ink(m,edge),ink(m,c),ink(m,vein??shade(c,1.24)),ink(m,shade(edge,1.12))];
  let prev;
  for(let i=0;i<=last;i++){
    const s=i/last,line=[];
    for(const t of stops){
      const v=at(s,t),n=normal(at(s-.001,t),at(s+.001,t),at(s,t-.01),at(s,t+.01));
      if(n[0]*axis[0]+n[1]*axis[1]+n[2]*axis[2]<0)for(let j=0;j<3;j++)n[j]*=-1;
      const hue=!i||i===last||t===0||t===1?colours[0]:t===.44||t===.5?colours[2]:t>1-band-.01?colours[3]:colours[1];
      const side=l=>[...v.map((x,j)=>x+l*n[j]*.002),...n.map(x=>x*l),hue];
      line.push([side(1),side(-1)]);
    }
    if(prev)for(let j=1;j<line.length;j++)for(let k=0;k<2;k++){
      const a=prev[j-1][k],b=line[j-1][k],d=line[j][k],e=prev[j][k];
      m.vertex(...a);m.vertex(...b);m.vertex(...d);
      m.vertex(...d);m.vertex(...e);m.vertex(...a);
    }
    prev=line;
  }
  return at;
}

// A tapered, keeled blade with a fluted ridge. Three control points
// describe the sweep. Width is a vector transverse to the shaft.
export function vaneTip(m,base,bend,tip,width,c,edge=shade(c,.59),axis=[0,0,1]){
  const span=(p,r)=>[-1,1].map(l=>p.map((x,k)=>x+l*width[k]*r));
  const rows=[span(base,.32),span(mix(base,bend,.65),.91),span(bend,1),
    span(mix(bend,tip,.62),.48),span(tip,.006)];
  return vane(m,rows,c,edge,{axis,camber:Math.hypot(...width)*.28});
}
