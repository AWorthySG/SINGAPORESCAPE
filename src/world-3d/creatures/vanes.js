// A curved sheet with a pigmented edge, built in the joint's own
// coordinates. Each station runs from its trailing to its leading edge.
// The normal follows camber on both faces. The returned sampler is useful
// for laying quills, veins or markings directly on the membrane.
import {shade} from './shapes.js';

const mix=(a,b,t)=>a.map((v,j)=>v+(b[j]-v)*t);
const ink=(m,c)=>m.paint?.(c)?.mid??c;
// Tangents of the ruled surface, including the arched centre. At a
// station use the average of the two adjacent longitudinal tangents.
// This avoids sampling and allocating four extra points for every vertex.
function sheetPoint(rows,i,t,arch,axis,ds,dt,hue){
  const last=rows.length-1;
  const a=rows[Math.max(i-1,0)],b=rows[i],c=rows[Math.min(i+1,last)];
  const p=[],u=[],v=[];
  for(let j=0;j<3;j++){
    const w=b[1][j]-b[0][j];
    p[j]=b[0][j]+w*t+axis[j]*arch;
    u[j]=(c[0][j]-a[0][j])*(1-t)+(c[1][j]-a[1][j])*t+axis[j]*ds;
    v[j]=w+axis[j]*dt;
  }
  const x=u[1]*v[2]-u[2]*v[1],y=u[2]*v[0]-u[0]*v[2],z=u[0]*v[1]-u[1]*v[0];
  const r=(x*axis[0]+y*axis[1]+z*axis[2]<0?-1:1)/(Math.hypot(x,y,z)||1);
  const side=d=>[p[0]+d*x*.002,p[1]+d*y*.002,p[2]+d*z*.002,d*x,d*y,d*z,hue];
  return [side(r),side(-r)];
}
export function vane(m,rows,c,edge,{camber=.012,band=.115,vein,axis=[0,0,1]}={}){
  const last=rows.length-1;
  const stops=m.coarse?[0,.5,1]:[0,band,.44,.76,1-band,1];
  const at=(s,t,lift=0)=>{
    const u=Math.max(0,Math.min(1,s))*last,i=Math.min(last-1,Math.floor(u));
    const a=mix(rows[i][0],rows[i][1],t),b=mix(rows[i+1][0],rows[i+1][1],t);
    const h=(4*t*(1-t))*Math.sin(s*Math.PI)*camber+lift;
    return mix(a,b,u-i).map((v,j)=>v+axis[j]*h);
  };
  const colours=[ink(m,edge),ink(m,c),ink(m,vein??shade(c,1.24)),ink(m,shade(edge,1.12))];
  let prev;
  const stride=m.coarse===2&&last>=4?2:1;
  for(let i=0;;i=Math.min(i+stride,last)){
    const s=i/last,line=[];
    const bend=Math.sin(s*Math.PI)*camber;
    const turn=Math.cos(s*Math.PI)*camber*Math.PI*(i>0&&i<last?2:1)/last;
    for(const t of stops){
      const fraction=4*t*(1-t);
      const hue=!i||i===last||t===0||t===1?colours[0]:
        t===.44||t===.5?m.coarse&&!vein?colours[1]:colours[2]:t>1-band-.01?colours[3]:colours[1];
      line.push(sheetPoint(rows,i,t,bend*fraction,axis,turn*fraction,4*(1-2*t)*bend,hue));
    }
    if(prev)for(let j=1;j<line.length;j++)for(let k=0;k<2;k++){
      const a=prev[j-1][k],b=line[j-1][k],d=line[j][k],e=prev[j][k];
      m.vertex(...a);m.vertex(...b);m.vertex(...d);
      m.vertex(...d);m.vertex(...e);m.vertex(...a);
    }
    if(i===last)break;
    prev=line;
  }
  return at;
}

// A tapered, keeled blade with a fluted ridge. Three control points
// describe the sweep. Width is a vector transverse to the shaft.
export function vaneTip(m,base,bend,tip,width,c,edge=shade(c,.59),axis=[0,0,1]){
  const span=(p,r)=>[-1,1].map(l=>p.map((x,k)=>x+l*width[k]*r));
  const rows=m.coarse?[span(base,.32),span(bend,1),span(tip,.006)]:
    [span(base,.32),span(mix(base,bend,.65),.91),span(bend,1),
    span(mix(bend,tip,.62),.48),span(tip,.006)];
  return vane(m,rows,c,edge,{axis,camber:Math.hypot(...width)*.28});
}
