// Perspective projection for browsers without an accelerated canvas.
// Clip before dividing by depth. The same camera rays are used for the
// game labels, gesture aiming and target selection in either renderer.
import {inkEdge,project,triangle} from '../gallery-3d/software.js';

const near=.099;
function clip(a,b){
  const f=(near-a[2])/(b[2]-a[2]);
  return [a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1]),near,
    a[3]+f*(b[3]-a[3]),a[4]+f*(b[4]-a[4]),a[5]+f*(b[5]-a[5])];
}
function divide(v,hw,hh){
  const iz=1/v[2];
  v[0]=hw+(v[0]-hw)*iz;
  v[1]=hh+(v[1]-hh)*iz;
  // Negative reciprocal depth interpolates linearly on the screen, even
  // for the distant corners of a large paving slab.
  v[2]=-iz;
}
function horizon(frame,a,b,c,tag){
  const {output,depth,width,height,mask}=frame;
  const polygon=[];
  let prev=c;
  for(const v of [a,b,c]){
    if((v[2]<near)!==(prev[2]<near))polygon.push(clip(prev,v));
    if(v[2]>=near)polygon.push(v);
    prev=v;
  }
  for(const v of polygon)divide(v,width*.5,height*.5);
  for(let i=2;i<polygon.length;i++)
    triangle(output,depth,width,height,polygon[0],polygon[i-1],polygon[i],mask,tag);
}
function raster(page,a,b,c,tag){
  // Fast path for geometry in front of the eye. Only triangles meeting
  // the near plane need to be clipped and triangulated again.
  if(a[2]<near||b[2]<near||c[2]<near) {
    if(a[2]>=near||b[2]>=near||c[2]>=near)horizon(page,a,b,c,tag);
    return;
  }
  const {output,depth,width,height,mask}=page;
  divide(a,width*.5,height*.5);
  divide(b,width*.5,height*.5);
  divide(c,width*.5,height*.5);
  triangle(output,depth,width,height,a,b,c,mask,tag);
}
function vista(p,d,i,cam) {
  const {eye,right,up,forward,width,height,focal}=cam;
  const x=d[i]-eye[0],y=d[i+1]-eye[1],z=d[i+2]-eye[2];
  p[0]=width*.5+focal*(x*right[0]+y*right[1]+z*right[2]);
  p[1]=height*.5-focal*(x*up[0]+y*up[1]+z*up[2]);
  const dist=p[2]=x*forward[0]+y*forward[1]+z*forward[2];
  const t=Math.max(0,Math.min(1,(dist-17)/37)),fog=(3-2*t)*t*t*.82;
  const light=1-fog;
  p[3]=d[i+3]*light+fog*212;
  p[4]=d[i+4]*light+fog*232;
  p[5]=d[i+5]*light+fog*237;
}
function hidden(cam,p) {
  const x=p.x-cam.eye[0],y=p.y-cam.eye[1],z=p.z-cam.eye[2],r=p.r;
  const {forward:f,right:h,up:u}=cam;
  const distance=f[0]*x+f[1]*y+f[2]*z+r;
  if(distance<near)return true;
  const k=distance*.5/cam.focal;
  return Math.abs(h[0]*x+h[1]*y+h[2]*z)>cam.width*k+r||
    Math.abs(u[0]*x+u[1]*y+u[2]*z)>cam.height*k+r;
}

export class Perspective {
  constructor(canvas) {
    this.canvas=canvas;
    this.ctx=canvas.getContext('2d');
    if(!this.ctx)throw Error('The browser cannot open a drawing surface');
    this.a=[];this.b=[];this.c=[];
  }
  begin(cam,width,height){
    if(width!==this.width||height!==this.height){
      this.width=this.canvas.width=width;
      this.height=this.canvas.height=height;
      this.image=this.ctx.createImageData(width,height);
      this.output=this.image.data;
      this.depth=new Float32Array(width*height);
      this.mask=new Uint8Array(width*height);
      this.background=null;
    }
    this.mask.fill(0);
    this.cam={eye:cam.eye,right:cam.right,up:cam.up,forward:cam.forward,
      width,height,focal:cam.focal*width/cam.width};
    const screen=this.cam;
    const v=[-.5-screen.forward[0],.8124-screen.forward[1],.3-screen.forward[2]];
    const r=1/Math.max(.03,Math.hypot(...v));
    this.half=v.map(c=>c*r);
    this.output.fill(0);this.depth.fill(Infinity);
  }
  town(parts,cam,player){
    const {a,b,c,cam:screen}=this;
    const key=[...screen.eye,...screen.forward,screen.focal].join(',');
    if(this.background?.key===key){
      this.output.set(this.background.out);
      this.depth.set(this.background.z);
      return;
    }
    for(const p of parts){
      if(hidden(screen,p)||p.absent?.())continue;
      const clip=p.bounds&&cam.obstructs(p.bounds,player),d=p.array;
      for(let j=0;j<d.length;j+=18){
        if(clip&&d[j+1]+d[j+7]+d[j+13]>1.98)continue;
        vista(a,d,j,screen);vista(b,d,j+6,screen);vista(c,d,j+12,screen);
        raster(this,a,b,c,0);
      }
    }
    this.sun?.shade(this);
    if(!this.background)this.background={out:this.output.slice(),z:this.depth.slice(),key};
    else{
      this.background.out.set(this.output);
      this.background.z.set(this.depth);
      this.background.key=key;
    }
  }
  draw(m,start=0,end=m.count){
    const {a,b,c,cam,half}=this,d=m.data;
    const lower=start*9,upper=end*9;
    for(let i=0;i<m.count*9;i+=27){
      const marks=m.marked?m.surfaces:null;
      project(a,d,i,cam,half,marks);project(b,d,i+9,cam,half,marks);project(c,d,i+18,cam,half,marks);
      raster(this,a,b,c,+(i>=lower&&i<upper));
    }
  }
  end(edge=1){
    if(edge)inkEdge(this.output,this.depth,this.mask,this.cam,edge);
    this.ctx.putImageData(this.image,0,0);
    return this.canvas;
  }
}
