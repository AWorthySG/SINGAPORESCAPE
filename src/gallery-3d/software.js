// Parallel projection for the album's software path. Reuse a colour and
// depth page between frames. All poses and silhouettes come from the meshes,
// including the joints, clothing and back views. No network fallback.
const dot=(v,x,y,z)=>v[0]*x+v[1]*y+v[2]*z;
function project(out,d,i,cam) {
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
  const light=.43*Math.min(1,Math.max(0,.5+key*2.3))+.57*Math.max(0,key);
  const side=ny*mult,tone=.08*Math.max(0,side);
  const edge=1-.41*rim,glow=255*rim*(.127*Math.max(key,0)+.032);
  out[3]=glow+d[i+6]*255*(.752+tone+.398*light-.129*Math.min(0,side))*edge;
  out[4]=glow+d[i+7]*255*(.756+tone+.324*light-.068*Math.min(0,side))*edge;
  out[5]=glow*1.32+d[i+8]*255*(.852+tone+.185*light)*edge;
}
function triangle(screen,depth,width,height,a,b,c){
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
      depth[index]=z;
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
  draw(m,cam) {
    const {width,height}=cam;
    if(!this.frame||width!==this.canvas.width||height!==this.canvas.height){
      this.canvas.width=width;this.canvas.height=height;
      this.frame=this.ctx.createImageData(width,height);
      this.depth=new Float32Array(width*height);
    }
    const a=[],b=[],c=[],d=m.data;
    const out=this.frame.data;
    this.depth.fill(Infinity);out.fill(0);
    for(let i=0;i<m.count*9;i+=27){
      project(a,d,i,cam);project(b,d,i+9,cam);project(c,d,i+18,cam);
      triangle(out,this.depth,width,height,a,b,c);
    }
    this.ctx.putImageData(this.frame,0,0);
    return this.canvas;
  }
}
