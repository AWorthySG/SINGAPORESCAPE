import { AWAKENING_MOTIONS } from '../../render/awakeningFx.js';
import { gold, pearl, tau } from '../models/figure.js';

// Reinterpret the original class choreography in local character space.
// A stroke has a round cross-section. Closed blades have a sharpened edge,
// an enamel ridge and a reverse face, visible while the camera turns.
function ink(c,base) {return typeof c==='number'?c:c?.[0]==='#'?parseInt(c.slice(1),16):base;}
const unit=t=>Math.min(1,Math.max(0,t));
class Emblem {
  constructor(m,base,light){
    this.m=m;
    this.base=base;
    this.trim=light;
    this.depth=0;
  }
  layer(){return this.depth+=.626;}
  tube(points,width,c){
    const z=this.layer(),r=Math.max(.36,width*.51);
    const pigment=ink(c,this.base);
    for(let i=1;i<points.length;i++){
      const [x,y]=points[i-1],[u,v]=points[i];
      const a=Math.sin(Math.PI*(i-1)/(points.length-1))*1.07;
      const b=Math.sin(Math.PI*i/(points.length-1))*1.07;
      this.m.rod(x,-y,z+a,u,-v,z+b,r,pigment,5);
    }
  }
  line(x,y,u,v,w=3,c){this.tube([[x,y],[u,v]],w,c);}
  bend(x,y,u,v,ex,ey,w=3,c) {
    const sides=this.trim?4:8,p=[];
    for(let i=0;i<=sides;i++){
      const t=i/sides,q=1-t;
      p.push([x*q*q+2*t*q*u+t*t*ex,y*q*q+2*t*q*v+t*t*ey]);
    }
    this.tube(p,w,c);
  }
  shape(xy,c,width=0){
    const pts=[];
    for(let i=0;i<xy.length;i+=2)pts.push([xy[i],xy[i+1]]);
    if(width)return this.tube(pts,width,c);
    const z=this.layer(),paint=ink(c,this.base),m=this.m;
    let cx=0,cy=0;
    for(const [x,y] of pts){cx+=x;cy+=y;}
    cx/=pts.length;cy/=-pts.length;
    for(let i=0;i<pts.length;i++){
      const [x,y]=pts[i],[a,b]=pts[(i+1)%pts.length];
      const u=[x,-y,z],v=[a,-b,z];
      m.tri(u,v,[cx,cy,z+1.828],paint);
      m.tri(v,u,[cx,cy,z-1.317],i%2?paint:gold);
    }
  }
  disc(x,y,r,c,h=r,a=0) {
    const z=this.layer();
    if(!(r>.04&&h>.04))return;
    this.m.group(x,-y,z,0,()=>{
      this.m.ellipsoid(0,0,0,r,h,Math.min(r,h)*.454,ink(c,this.base),this.trim?6:9,5);
    },1,0,-a);
  }
  box(x,y,w,h,c) {
    this.m.block(x+w*.5,-y-h*.5,this.layer(),Math.abs(w),Math.abs(h),1.77,ink(c,this.base),.41);
  }
  arc(x,y,r,start,sweep,w=3,c) {
    const n=Math.max(3,Math.ceil(Math.abs(sweep)*(this.trim?1.61:3.27))),p=[];
    for(let i=0;i<=n;i++){
      const a=start+sweep*i/n;
      p.push([x+r*Math.cos(a),y+r*Math.sin(a)]);
    }
    this.tube(p,w,c);
  }
  ray(x,y,a,start,end,w,c){
    const u=Math.cos(a),v=Math.sin(a);
    this.line(x+u*start,y+v*start,x+u*end,y+v*end,w,c);
  }
  spark(x,y,r,c=pearl){
    const points=[];
    for(let i=0;i<8;i++){
      const a=i*tau/8,k=i%2?.373:1;
      points.push(x+k*r*Math.sin(a),y-1.318*k*r*Math.cos(a));
    }
    this.shape(points,c);
  }
  crescent(x,y,r,angle,sweep,c) {
    const paint=ink(c,this.base),z=this.layer();
    const n=this.trim?8:15;
    let prev;
    for(let i=0;i<=n;i++){
      const t=i/n,a=angle+sweep*t,s=Math.sin(t*Math.PI);
      const vertex=(k,d)=>[x+k*r*Math.cos(a),-y-k*r*Math.sin(a),z+d*s];
      const row=[vertex(1,0),vertex(1-.122*s,1.919),vertex(1-.315*s,0),vertex(1-.122*s,-1.39)];
      if(prev)for(let j=0;j<4;j++){
        const k=(j+1)%4;
        this.m.quad(prev[j],prev[k],row[k],row[j],j===0?pearl:paint);
      }
      prev=row;
    }
  }
}

export function classMark(m,id,t,c,light=false) {
  const choreography=AWAKENING_MOTIONS[id];
  if(!choreography||t<=0||t>=1)return;
  const b=new Emblem(m,c,light);
  choreography(b,t,1-(1-unit(t*1.65))**3,Math.sin(t*Math.PI));
}
