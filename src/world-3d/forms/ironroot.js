import {shade,gold} from '../creatures/shapes.js';
import {vaneTip} from '../creatures/vanes.js';

// Curve measured in the tail's local sagittal plane. An ironroot keeps
// the counterweight well above the ground, with a short returning tip.
const hook=[
  [-.033,.021,.101],[.061,-.014,.138],[.179,-.047,.137],
  [.311,-.019,.141],[.439,.063,.132],[.526,.193,.119],
  [.547,.334,.111],[.491,.462,.089],[.381,.534,.064],
  [.277,.517,.042],[.226,.477,.022],[.212,.446,.001],
];
export function ironTail(m,p,c){
  const field=!!p.form?.habitat;
  const path=hook.map(([s,y,r],i)=>{
    const u=i/(hook.length-1),f=u*u*(3-2*u);
    const a=field?.136:.079;
    return [a*Math.sin(4.13*p.t-3.47*u)*f,
      y*(field?1.287:1)+.041*f*Math.sin(3.15*p.t)-.128*p.hit*u*u,
      -(s*(field?.849:1)+.139*u*p.hit),r,shade(c,.763)];
  });
  m.curve(path,m.coarse?8:12);
  for(let j=1;j<path.length-2;j++){
    const prev=path[j-1],next=path[j+1];
    const dy=next[1]-prev[1],dz=next[2]-prev[2],scale=1/Math.hypot(dy,dz);
    const [x,y,z,r]=path[j];
    const n=m.coarse?2:4;
    for(let q=-n;q<=n;q++){
      const angle=(q+.42*(j%2))*Math.PI*2/(2*n+1);
      const sx=Math.sin(angle),cy=-Math.cos(angle)*dz*scale,cz=Math.cos(angle)*dy*scale;
      const at=(u,v)=>[x+sx*r*v,y+cy*r*v+dy*scale*r*u,z+cz*r*v+dz*scale*r*u];
      const w=(m.coarse?.754:.526)*r;
      const axis=[sx,cy,cz];
      const width=[Math.cos(angle)*w,w*sx*dz*scale,-w*sx*dy*scale];
      const root=at(-.624,.772),mid=at(.239,1.233),tip=at(1.031,1.159);
      vaneTip(m,root,mid,tip,width,(j+q)%2?c:shade(c,1.217),q&&Math.abs(q)!==n?shade(c,.622):gold,axis);
      if(!m.coarse&&q===0)m.curve([[...root,.008,c],[...mid,.01,gold],[...tip,.001,0xffdaa3]],5);
    }
  }
}
