// A world-space depth page for the unaccelerated street. Use the same
// (-.5, .8124, .3) light direction as the district shaders. In this basis
// a vertical line through a texel points directly towards the sun.
const side=640,mid=side*.5,res=side/42;
const east=.5/.8124,north=.3/.8124;

function fill(page,d,i) {
  const az=d[i+1],bz=d[i+7],cz=d[i+13];
  if(az<.025&&bz<.025&&cz<.025)return;
  const cx=mid+res*(d[i+12]+cz*east),cy=mid+res*(d[i+14]-cz*north);
  const ax=mid+res*(d[i]+az*east),ay=mid+res*(d[i+2]-az*north);
  const bx=mid+res*(d[i+6]+bz*east),by=mid+res*(d[i+8]-bz*north);
  const x0=Math.max(0,Math.ceil(Math.min(cx,bx,ax)-.5));
  const x1=Math.min(side-1,Math.floor(Math.max(cx,bx,ax)-.5));
  const y0=Math.max(0,Math.ceil(Math.min(cy,by,ay)-.5));
  const y1=Math.min(side-1,Math.floor(Math.max(cy,by,ay)-.5));
  if(x0>x1||y0>y1)return;
  const a=ax-cx,b=bx-cx,c=ay-cy,e=by-cy;
  const denom=a*e-b*c;
  if(Math.abs(denom)<1e-7)return;
  const du=e/denom,dv=-c/denom;
  for(let y=y0;y<=y1;y++){
    const dx=x0+.5-cx,dy=y+.5-cy;
    let u=(dx*e-dy*b)/denom,v=(dy*a-dx*c)/denom,k=y*side+x0;
    for(let x=x0;x<=x1;x++,k++,u+=du,v+=dv){
      if(u<0||v<0||u+v>1)continue;
      const h=cz+u*(az-cz)+v*(bz-cz);
      if(h>page[k])page[k]=h;
    }
  }
}

export class Sunprint {
  field=new Float32Array(side*side);
  bake(parts){
    this.field.fill(0);
    for(const p of parts) {
      if(p.absent?.())continue;
      const d=p.array;
      for(let j=0;j<d.length;j+=18)fill(this.field,d,j);
    }
  }
  shade(screen){
    const {cam,output,depth,width:w,height:h}=screen;
    const {forward:f,right:r,up,eye:o}=cam;
    const grid=this.field;
    const zx=r[0]/cam.focal,zz=r[2]/cam.focal,zy=r[1]/cam.focal;
    for(let y=0,i=0;y<h;y++) {
      const vy=(h*.5-y-.5)/cam.focal;
      let rx=f[0]+up[0]*vy+(.5-w*.5)*zx,rz=f[2]+up[2]*vy+(.5-w*.5)*zz;
      let ry=f[1]+up[1]*vy+(.5-w*.5)*zy;
      for(let x=0;x<w;x++,i++,rx+=zx,ry+=zy,rz+=zz){
        if(!(depth[i]<-.019))continue;
        const d=-1/depth[i];
        const high=o[1]+ry*d;
        const u=mid+res*(o[0]+rx*d+high*east)-.5;
        const v=mid+res*(o[2]+rz*d-high*north)-.5;
        if(u<1||v<1||u>=side-2||v>=side-2)continue;
        const col=u|0,row=v|0,j=row*side+col;
        const a=u-col,b=v-row,q=high+(high<.058?.064:.174);
        // Interpolate comparisons, not stored heights. This keeps a sharp
        // rooftop from drawing a false band of shadow against the sky.
        const top=(grid[j]>q?1-a:0)+(grid[j+1]>q?a:0);
        const base=(grid[j+side]>q?1-a:0)+(grid[j+side+1]>q?a:0);
        const amount=top*(1-b)+base*b;
        if(amount===0)continue;
        const p=i*4;
        output[p]*=1-.304*amount;
        output[p+1]*=1-.261*amount;
        output[p+2]*=1-.148*amount;
      }
    }
  }
}
