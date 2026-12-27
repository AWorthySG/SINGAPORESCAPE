import { surface,finish as F } from '../../../preview-3d/surfaces.js';
import {polar,pair,tau} from '../../../preview-3d/models/groves/foliage.js';
import {stone,crack,glint,dark,light} from './matrix.js';
import {tone} from './palette.js';

function disc(m,t,r,lod,spin){
  surface(m,F.crystal,()=>geode(m,t,r,lod,spin));
}
function geode(m,t,r,lod,spin){
  const {finish,pigment:p}=t;
  const agate=finish==='sun',blue=finish==='pearl';
  const radii=agate?[1,.951,.866,.788,.744,.663,.612,.521,.431,.388,.339,.243,.193,.142,0]:
    [1,.928,.887,.821,.743,.664,.609,.543,.412,.368,.306,.257,.196,.137,0];
  const sequence=agate?[dark,p[0],p[2],0xfdf7be,0x254364,0x49929d,0x9f353d,p[2],p[4],
    0x7c4676,0x444886,0xebb581,light,p[1]]:
    [dark,p[0],p[3],p[2],p[4],p[3],p[1],p[2],p[3],p[1],p[0],p[2],p[4],p[1]];
  const n=lod?10:17;
  const pt=(i,j)=>{
    const a=i*tau/n;
    const size=radii[j],q=1+.079*Math.cos(3*a+spin)+.041*Math.sin(5*a+spin);
    const x=Math.sin(a)*size*q,y=Math.cos(a)*size*q;
    return [x*r,(y*(1+size*.083)+(blue?-.349:0)*(1-size))*r,r*(.088-.085*size-.117*size*size+.006*(j%2))];
  };
  for(let i=0;i<n;i++) {
    const rim=pt(i,0),next=pt(i+1,0);
    const q=([x,y,z])=>[x*.882,y*.889,z-r*.627];
    m.quad(rim,next,q(next),q(rim),i%2===0?p[1]:p[0]);
    m.tri(q(rim),q(next),[0,0,-r*.917],p[i%3+1]);
    for(let j=0;j<sequence.length;j++) {
      const a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),d=pt(i,j+1);
      if(j===13&&agate)m.tri(a,b,[0,0,r*.198],i%2===0?light:p[1]);
      else m.quad(a,b,c,d,sequence[j]);
    }
  }
  if(!lod)glint(m,-.288*r,.398*r,.076*r,r*.199);
}
export function slices(m,t,lod) {
  const {pigment:p,turn,finish,base}=t;
  stone(m,.419,.277,.336,base,turn,.134,true);
  const copper=finish==='copper',n=copper?6:4;
  const scale=copper?.31:.394;
  for(let i=0;i<=n;i++){
    const a=i===0?0:(i-1)*tau/n+turn-.378;
    const r=i===0?scale:i%2===0?.208:.171;
    const point=polar(a,i===0?.176:.384,i===0?.403:r);
    const tilt=i===0?-.423:-.426+.178*Math.cos(3*i);
    m.group(...point,a,()=>disc(m,t,r,lod,turn+i*.45),1,tilt,.241*Math.sin(a+turn));
    if(finish==='pearl'&&!lod)m.group(...point,a,()=>{
      m.ellipsoid(0,-r*.267,r*.112,r*.165,r*.165,r*.165,p[4],11,6);
      glint(m,-.026,-r*.196,r*.282,.036);
    },1,tilt);
  }
}
function plate(m,t,w,h,lod,spin) {
  surface(m,F.crystal,()=>split(m,t,w,h,lod,spin));
}
function split(m,t,w,h,lod,spin) {
  const {pigment:p,finish}=t;
  const lab=finish==='peacock',black=finish==='black',lapis=finish==='flecks';
  const z=.093;
  const edge=(i,d)=>{
    const a=i*tau/7+.117;
    const u=Math.sin(a)*(1+.131*Math.cos(spin+a*3));
    return [w*u,h*(.478+.533*Math.cos(a)),d*z*(.77+.179*Math.sin(a*2))];
  };
  for(let i=0;i<7;i++){
    m.quad(edge(i,1),edge(i,-1),edge(i+1,-1),edge(i+1,1),p[i%3]);
    if(!lod)for(const side of pair){
      const [x,y,b]=edge(i,side),e=edge(i+1,side);
      const scale=.086+.046*Math.sin(i*3.178+spin);
      const notch=[x*(1-scale),y+(h*.52-y)*scale,b*1.11];
      m.tri([x,y,b],notch,e,p[i%2?3:4]);
    }
    for(const d of pair) {
      const mid=[.121*w,.538*h,z*1.179*d];
      const last=edge(i,d),next=edge(i+1,d);
      m.tri(last,next,mid,p[2+(i%3===0?1:0)]);
      if(lod||i%2)continue;
      const v=[mid[0]*.51+last[0]*.49+.017,mid[1]*.51+last[1]*.49+.036,mid[2]];
      const c=black?dark:lapis?0xffd060:p[4];
      crack(m,[last,v,mid],c,black?.01:.006);
      if(lapis||black)crack(m,[v,[v[0]-.071,v[1]+.062,v[2]]],c,.006);
    }
  }
  if(lab&&!lod)for(const d of pair)m.group(0,0,0,d===1?0:Math.PI,()=>{
    for(let j=-3;j<=3;j++){
      const v=h*(.495+.061*j);
      m.rod(-.498*w,v-.101,z*1.08,.612*w,v+.108,z*1.13,.009,tone('ocean')[3+j%2],4);
    }
  });
}
export function tablets(m,t,lod){
  const {h,turn:s,base:b,finish}=t;
  const flat=finish==='shale';
  const n=flat?6:4;
  stone(m,.472,flat?.414:.32,.389,b,s,.091);
  for(let i=0;i<n;i++){
    const a=i*tau/n;
    const pos=flat?[i%2?.1:-.081,.057+i*.062,.211-i*.092]:polar(a,i===0?0:.29,i===0?.079:.032);
    const v=i===0?h*.944:h*(i%2?.686:.49);
    m.group(...pos,flat?s*.414-i*.124:a*.91+s*.454,()=>{
      plate(m,t,flat?.392:i===0?.327:.239,flat?.414:v,lod,s+i);
    },1,flat?-.873:.23,flat?.183:.344*Math.cos(s+i*3.295));
  }
}
export function meteor(m,t,lod) {
  const {h,turn,s=turn,base:b,pigment:p,finish,form}=t;
  const sphere=form==='meteor';
  const r=sphere?.458:.431;
  const hot=finish==='hot';
  m.group(0,h*.447,0,s,()=>{
    const v=(j,i)=>{
      const a=i*tau/12+j*.061,z=Math.cos(a),x=Math.sin(a),u=(j/6-.5)*Math.PI;
      const w=Math.cos(u)*(1+.067*Math.cos(3*a+u*6+s));
      return [x*r*w,h*.486*Math.sin(u)+h*x*.069*w,r*w*z];
    };
    const hue=(j,i)=>{
      if(j===3&&i%4===0)return hot?p[1]:p[0];
      return b[Math.min(3,Math.max(0,j*.6+.7*Math.cos(i*6.77+j*5.441)))|0];
    };
    for(let i=0;i<12;i++)for(let j=0;j<6;j++){
      m.tri(v(j,i),v(j+1,i),v(j+1,i+1),hue(j,i));
      m.tri(v(j,i),v(j,i+1),v(j+1,i+1),hue(j,i+2));
    }
    // Veins intersect across the rounded upper face. A branching thread
    // of lighter material runs along the centre of the wider break.
    const amount=sphere?(hot?4:2):3;
    for(let i=0;i<amount;i++) {
      const side=12*(i/amount);
      const path=[];
      for(let j=1;j<=6;j++) {
        const turn=side+(j>2?1:0)+(j>4?1:0);
        path.push(v(j,turn));
        if(j===2||j===4)path.push(v(j,turn+1));
      }
      const project=(pt,scale)=>pt.map(u=>u*scale);
      const seam=(path,scale,ratio,colour)=>{
        const decorate=(pt,k)=>{
          const x=path[Math.max(0,k-1)],z=path[Math.min(k+1,path.length-1)];
          const tangent=z.map((u,j)=>u-x[j]);
          const normal=[pt[1]*tangent[2]-pt[2]*tangent[1],pt[2]*tangent[0]-pt[0]*tangent[2],pt[0]*tangent[1]-pt[1]*tangent[0]];
          const size=ratio*(.708+.268*Math.sin(3.944*k+i))/Math.max(.001,Math.hypot(...normal));
          return pt.map((u,j)=>u*scale+size*normal[j]);
        };
        for(let k=1;k<path.length;k++){
          const a=path[k-1],b=path[k];
          const c=decorate(a,k-1),d=decorate(b,k);
          const q=(pt,l)=>pt.map((u,j)=>u*scale*2-l[j]);
          m.quad(c,d,q(b,d),q(a,c),colour);
        }
      };
      const width=i===0?.072:.029;
      seam(path,1.022,width,p[1]);
      seam(path,1.027,width*.576,p[3]);
      seam(path,1.034,width*.211,p[4]);
      if(!lod) {
        const branch=[path[3],v(3,side+2),v(4,side+3),v(4,side+4)];
        crack(m,branch.map(pt=>project(pt,1.022)),p[3],.007);
      }
    }
    if(lod||!sphere)return;
    for(let i=0;i<24;i++){
      const a=2.417*i,dy=Math.sin(i*6.91)*.853+.086;
      const l=Math.sqrt(1-dy*dy)*r;
      const size=.038+.034*(.5+.5*Math.cos(a*6.7));
      m.group(...polar(a,l,h*.476*dy),a,()=>{
        m.ellipsoid(0,0,0,size*.991,size,.025,b[2],8,4);
        m.ellipsoid(0,0,.018,size*.753,size*.746,.02,dark,8,4);
      },1,-Math.asin(dy));
    }
  });
  if(!hot)m.group(-.128,h*.621,.262,.274,()=>{
    m.lathe([[0,.11,.112,p[1]],[.235,.123,.113,p[3]],[.36,0,0]],6);
    glint(m,-.037,.263,.102,.073);
  },1,.388,.491);
}
