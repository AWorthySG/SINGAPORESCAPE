import { surfaceLight } from './surfaceLight.js';
// Parallel projection for the album's software path. Reuse a colour and
// depth page between frames. All poses and silhouettes come from the meshes,
// including the joints, clothing and back views. No network fallback.
const dot=(v,x,y,z)=>v[0]*x+v[1]*y+v[2]*z;
const pearl=(x,span)=>x<=.891?x:.891+span*(x-.891)/(x-.891+span);
export function project(out,d,i,cam,H,marks) {
  const {eye,right,up,forward,width,height,focal}=cam;
  const x=d[i]-eye[0],y=d[i+1]-eye[1],z=d[i+2]-eye[2];
  out[0]=width*.5+focal*dot(right,x,y,z);
  out[1]=height*.5-focal*dot(up,x,y,z);
  out[2]=dot(forward,x,y,z);
  const nx=d[i+3],ny=d[i+4],nz=d[i+5];
  const facing=dot(forward,nx,ny,nz);
  const mult=(facing>0?-1:1)/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);
  const fall=1-Math.min(1,Math.abs(facing*mult)),rim=fall*fall*fall;
  const key=(-.5*nx+.8124*ny+.3*nz)*mult;
  const tag=marks?.[i/9];
  if(tag)return surfaceLight(out,tag,nx*mult,ny*mult,nz*mult,forward,key,fall,rim,
    Math.max(0,dot(H,nx,ny,nz)*mult),d[i+6],d[i+7],d[i+8]);
  const light=.43*Math.min(1,Math.max(0,.5+key*2.3))+.57*Math.max(0,key);
  const side=ny*mult,tone=.101*Math.max(0,side);
  const u=Math.max(0,Math.min(1,(fall-.61)/.323));
  const line=.44*rim+.34*u*u*(3-2*u);
  const edge=255*(1-line),glow=rim*.17*Math.max(key,0);
  const cap=Math.min(1,Math.max(0,(key-.775)/.155));
  const back=Math.min(1,Math.max(0,((.604*nx+.488*ny-.63*nz)*mult-.08)*1.163))*fall;
  const r=d[i+6],g=d[i+7],b=d[i+8];
  const metal=(r-b>.231&&g>.527)||(b-r>.063&&r>.562);
  const view=Math.max(0,dot(H,nx,ny,nz)*mult);
  const spec=view*view*view*view;
  const shine=spec*spec*spec*spec*spec*spec;
  const gloss=metal?1.3*shine*shine*spec:.51*shine;
  out[3]=line*28.31+pearl(glow+.042*cap+.172*gloss+.142*back+r*(.665+tone+.451*light-.129*Math.min(0,side)),.162)*edge;
  out[4]=line*19.12+pearl(glow+.031*cap+.155*gloss+.19*back+g*(.681+tone+.401*light-.068*Math.min(0,side)),.151)*edge;
  out[5]=line*43.1+pearl(glow+.018*cap+.12*gloss+.207*back+b*(.789+tone+.243*light),.139)*edge;
}
export function triangle(screen,depth,width,height,a,b,c,mask,tag){
  const x0=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0])-.5));
  const x1=Math.min(width-1,Math.floor(Math.max(a[0],b[0],c[0])-.5));
  const y0=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1])-.5));
  const y1=Math.min(height-1,Math.floor(Math.max(a[1],b[1],c[1])-.5));
  if(x1<x0||y1<y0)return;
  const ax=a[0]-c[0],ay=a[1]-c[1],bx=b[0]-c[0],by=b[1]-c[1];
  const det=ax*by-ay*bx;
  if(Math.abs(det)<1e-6)return;
  const du=by/det,dv=-ay/det;
  const au=a[2]-c[2],bu=b[2]-c[2];
  for(let y=y0;y<=y1;y++){
    let index=y*width+x0;
    const dy=y+.5-c[1],dx=x0+.5-c[0];
    let u=(by*dx-bx*dy)/det,v=(ax*dy-ay*dx)/det;
    for(let x=x0;x<=x1;x++,u+=du,v+=dv,index++){
      if(u<-.000001||v<-.000001||u+v>1.000001)continue;
      const z=c[2]+au*u+bu*v;
      if(z>depth[index])continue;
      depth[index]=z;mask[index]=tag;
      const j=index*4,w=1-u-v;
      screen[j]=a[3]*u+b[3]*v+c[3]*w;
      screen[j+1]=a[4]*u+b[4]*v+c[4]*w;
      screen[j+2]=a[5]*u+b[5]*v+c[5]*w;
      screen[j+3]=255;
    }
  }
}
export class Software {
  constructor(canvas=document.createElement('canvas')){
    this.canvas=canvas;
    this.ctx=this.canvas.getContext('2d');
    this.software=true;
  }
  draw(m,cam,s={}) {
    const {width,height}=cam;
    if(!this.frame||width!==this.canvas.width||height!==this.canvas.height){
      this.canvas.width=width;this.canvas.height=height;
      this.frame=this.ctx.createImageData(width,height);
      this.depth=new Float32Array(width*height);
      this.mask=new Uint8Array(width*height);
    }
    const a=[],b=[],c=[],d=m.data;
    const out=this.frame.data;
    this.depth.fill(Infinity);this.mask.fill(0);out.fill(0);
    const half=[-.5-cam.forward[0],.8124-cam.forward[1],.3-cam.forward[2]];
    const length=Math.max(.0316,Math.hypot(...half));
    const H=half.map(n=>n/length);
    const begin=(s.floor||0)*9,end=(s.actorsEnd??m.count)*9;
    for(let i=0;i<m.count*9;i+=27){
      const marks=m.marked?m.surfaces:null;
      project(a,d,i,cam,H,marks);project(b,d,i+9,cam,H,marks);project(c,d,i+18,cam,H,marks);
      triangle(out,this.depth,width,height,a,b,c,this.mask,Number(i>=begin&&i<end));
    }
    if(s.edge!==0)inkEdge(out,this.depth,this.mask,cam,s.edge??height*.0026);
    this.ctx.putImageData(this.frame,0,0);
    return this.canvas;
  }
}

// Outline the visible model as one piece. Read the untouched face mask,
// never a colour neighbour we might already have inked. This protects
// translucent backgrounds, recesses and the edges of overlapping tools.
export function inkEdge(out,depth,mask,cam,thickness){
  const {width:w,height:h}=cam;
  const r=Math.max(1,Math.min(5,Math.round(thickness))),j=Math.max(1,Math.round(r*.707));
  const diagonal=j*w,step=r*w;
  const offsets=[r,-r,step,-step,diagonal+j,diagonal-j,-diagonal+j,-diagonal-j];
  const bound=(h-r)*w;
  for(let p=w*r;p<bound;p++){
    if(mask[p])continue;
    const x=p%w;
    if(x<r||x>=w-r)continue;
    let count=0;
    for(let k=0;k<8;k++){
      const i=p+offsets[k];
      if(mask[i]&&depth[i]<depth[p])count++;
    }
    if(!count)continue;
    const a=p*4;
    const opacity=count===1?.548:count===2?.861:1;
    const stamp=out[a+3]?opacity:1,other=1-stamp;
    out[a]=30*stamp+other*out[a];
    out[a+1]=24*stamp+other*out[a+1];
    out[a+2]=45*stamp+other*out[a+2];
    if(!out[a+3])out[a+3]=255*opacity;
  }
}
