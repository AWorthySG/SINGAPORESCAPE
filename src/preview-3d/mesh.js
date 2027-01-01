import { rounded } from './bevel.js';
import { grain, paintedStream } from './surfaces.js';

// Local model coordinates: +y up, +z forward. Batch all the materials in
// one interleaved stream. Keep the moving mesh's storage between frames.
const rings = new Map();
function ring(n) {
  if (!rings.has(n)) rings.set(n, Array.from({ length: n + 1 }, (_, i) =>
    [Math.sin(i * 2 * Math.PI / n), Math.cos(i * 2 * Math.PI / n)]));
  return rings.get(n);
}
const identity = [1,0,0, 0,1,0, 0,0,1, 0,0,0];
const BASE_VERTICES = 8192;

// Derivatives along the meridian of an elliptical, offset profile. Use
// arc length so the tiny rolled edge of a cuff is not flattened by a long
// sleeve above it. Offset muzzles, curved footwear and asymmetric hems all
// have different slopes at the front, back and sides of the same ring.
function profileSlopes(rows) {
  const spans=[];
  for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i];
    const dy=b[0]-a[0],dw=b[1]-a[1],dd=b[2]-a[2];
    const z=(b[4]||0)-(a[4]||0),dip=(b[5]||0)-(a[5]||0),x=(b[6]||0)-(a[6]||0);
    const scale=1/(Math.sqrt(dy*dy+.5*(dw*dw+dd*dd)+x*x+z*z+dip*dip*.25)||1);
    spans.push([dy*scale,dw*scale,dd*scale,z*scale,dip*scale,x*scale]);
  }
  return spans;
}

export class Mesh {
  constructor() {
    this.data = new Float32Array(9 * BASE_VERTICES);
    this.frames = [];
    this.spareMs = this.recentPeak = 0;
    this.reset();
  }
  reset(elapsedMs = 0) {
    // Only the per-frame batches advance this clock. A large fight can
    // leave many MB behind, but a lull between attacks isn't a reason to
    // reallocate. Shrink at the discard boundary, with room for two times
    // the busiest frame in the last half minute. No vertices need copying.
    const capacity = this.data.length / 9;
    if (capacity > BASE_VERTICES * 4) {
      if (this.count * 4 > capacity) {
        this.spareMs = this.recentPeak = 0;
      } else {
        this.recentPeak = Math.max(this.recentPeak, this.count);
        this.spareMs += elapsedMs;
        if (this.spareMs >= 30000) {
          const blocks = Math.max(1, Math.ceil(2 * this.recentPeak / BASE_VERTICES));
          this.data = new Float32Array(9 * BASE_VERTICES * blocks);
          this.surfaces = null;
          this.spareMs = this.recentPeak = 0;
        }
      }
    }
    this.count = 0; this.level = 0; this.mat = identity; this.paint = undefined;
    this.marked=false;this.uploadReady=false;this.material=0;this.swatches=null;this.site=null;this.fauna=false;this.tailored=false;
  }
  get litBuffer(){return paintedStream(this);}
  // Finalise disposable geometry. Call reset before adding more vertices.
  finishBuffer(){return paintedStream(this,true);}
  // A borrowed view for immediate append, including the material channel.
  // The plain buffer is still suitable for position-only uploads. Retained
  // models use copy() so the source mesh can be reused or released.
  get modelView(){
    const view=this.buffer;
    if(this.marked)view.surfaces=this.surfaces.subarray(0,this.count);
    return view;
  }
  copy(){
    const d=this.buffer.slice();
    if(this.marked)d.surfaces=this.surfaces.slice(0,this.count);
    return d;
  }
  growSurface() {
    const next=new Uint32Array(this.data.length/9);
    if(this.marked)next.set(this.surfaces);
    this.surfaces=next;
  }
  get buffer() { return this.data.subarray(0, this.count * 9); }

  group(x, y, z, yaw, draw, scale = 1, pitch = 0, roll = 0) {
    const a = this.mat, s = Math.sin(yaw), c = Math.cos(yaw);
    const p = Math.sin(pitch), q = Math.cos(pitch), r = Math.sin(roll), t = Math.cos(roll);
    const level = this.level++;
    const m = this.frames[level] ??= new Float64Array(12);
    // Parent times Y, X, Z, with a uniform local scale.
    for (let i = 0; i < 3; i++) {
      const u = a[i], v = a[i+3], w = a[i+6];
      const xx = u*c - w*s, zz = u*s + w*c, yy = v*q + zz*p;
      m[i] = (xx*t + yy*r) * scale;
      m[i+3] = (yy*t - xx*r) * scale;
      m[i+6] = (zz*q - v*p) * scale;
      m[i+9] = u*x + v*y + w*z + a[i+9];
    }
    this.mat = m;
    try { draw(); }
    finally { this.mat = a; this.level = level; }
  }

  vertex(x, y, z, nx, ny, nz, col) {
    let d = this.data;
    const a = this.mat, i = this.count++ * 9;
    if (i >= d.length) {
      const larger = new Float32Array(d.length * 2);
      larger.set(d);
      d = this.data = larger;
    }
    if(this.material||this.surfaces){
      const v=this.count-1;
      if(!this.surfaces||this.surfaces.length<=v)this.growSurface();
      // Use one id across a triangle even when vertex colours form a gradient.
      const kind=v%3?(this.surfaces[v-1]&255):(this.swatches?.get(col)??this.material);
      if(kind)this.marked=true;
      this.surfaces[v]=kind?grain(kind,x,y,z):0;
    }
    d[i] = x*a[0]+y*a[3]+z*a[6]+a[9];
    d[i+1] = x*a[1]+y*a[4]+z*a[7]+a[10];
    d[i+2] = x*a[2]+y*a[5]+z*a[8]+a[11];
    d[i+3] = nx*a[0]+ny*a[3]+nz*a[6];
    d[i+4] = nx*a[1]+ny*a[4]+nz*a[7];
    d[i+5] = nx*a[2]+ny*a[5]+nz*a[8];
    d[i+6] = (col >> 16 & 255) / 255;
    d[i+7] = (col >> 8 & 255) / 255;
    d[i+8] = (col & 255) / 255;
  }

  // The upload and walk-cycle code needs the original triangle order.
  // Reserve a strip once so its repeated corners can copy their final
  // transformed attributes, including the local grain of the material.
  reserveStrip(vertices) {
    const end=this.count+vertices;
    if(end*9>this.data.length) {
      const next=new Float32Array(Math.max(this.data.length*2,end*9));
      next.set(this.buffer);
      this.data=next;
    }
    if((this.material||this.surfaces)&&(!this.surfaces||this.surfaces.length<end))this.growSurface();
  }

  copyCorner(from) {
    const d=this.data,v=this.count++,i=v*9,j=from*9;
    d[i]=d[j];d[i+1]=d[j+1];d[i+2]=d[j+2];
    d[i+3]=d[j+3];d[i+4]=d[j+4];d[i+5]=d[j+5];
    d[i+6]=d[j+6];d[i+7]=d[j+7];d[i+8]=d[j+8];
    if(this.surfaces)this.surfaces[v]=this.surfaces[from];
  }

  // Each quad emits ABC, ACD. The next quad starts on the previous BC.
  // Reuse stops at the end of each band, where normals or paint can change.
  joinRings(n,lower,upper,point) {
    this.reserveStrip(6*n);
    for(let i=0;i<n;i++) {
      const start=this.count;
      if(i)this.copyCorner(start-5);else point(lower,i);
      point(lower,i+1);point(upper,i+1);
      this.copyCorner(start);this.copyCorner(start+2);
      if(i)this.copyCorner(start-4);else point(upper,i);
    }
  }

  // Reuse rigid submeshes (coat, headgear, face) while keeping the joints
  // independent. A packed copy can also be used by several nearby players.
  append(data) {
    const a=this.mat, end=this.count*9+data.length;
    if (end>this.data.length) {
      const d=new Float32Array(Math.max(this.data.length*2,end));
      d.set(this.data); this.data=d;
    }
    if(data.surfaces||this.material||this.surfaces){
      if(!this.surfaces||this.surfaces.length<end/9)this.growSurface();
      if(data.surfaces){
        this.surfaces.set(data.surfaces,this.count);this.marked=true;
      }else if(this.material){
        this.marked=true;
        for(let p=0,v=this.count;p<data.length;p+=9,v++)
          this.surfaces[v]=grain(this.material,data[p],data[p+1],data[p+2]);
      }else this.surfaces.fill(0,this.count,end/9);
    }
    let out=this.count*9;
    this.count=end/9;
    const dst=this.data;
    if (a===identity) { dst.set(data,out); return; }
    for (let i=0;i<data.length;i+=9) {
      const x=data[i],y=data[i+1],z=data[i+2],u=data[i+3],v=data[i+4],w=data[i+5];
      dst[out++]=x*a[0]+y*a[3]+z*a[6]+a[9];
      dst[out++]=x*a[1]+y*a[4]+z*a[7]+a[10];
      dst[out++]=x*a[2]+y*a[5]+z*a[8]+a[11];
      dst[out++]=u*a[0]+v*a[3]+w*a[6];
      dst[out++]=u*a[1]+v*a[4]+w*a[7];
      dst[out++]=u*a[2]+v*a[5]+w*a[8];
      dst[out++]=data[i+6]; dst[out++]=data[i+7]; dst[out++]=data[i+8];
    }
  }

  // Smooth elliptical lathe. Each ring supplies y/radii, the paint up
  // to the next ring, and optional depth, front dip and lateral offset.
  // Bevels keep separate normals at hard folds, domes blend across rows.
  lathe(rows,n=20,smooth=false,gradient=false) {
    if(this.fauna&&this.coarse)n=Math.min(n,this.coarse===2?8:12);
    else if (this.coarse&&n>10) n=Math.min(n,this.coarse===2?10:this.site&&smooth?24:16);
    else if(this.material&&smooth&&n>=10&&n<28){
      let breadth=0;
      for(const row of rows)breadth=Math.max(breadth,row[1],row[2]);
      if(breadth>.28)n=Math.max(n,26);
      else if(breadth>.13)n=Math.max(n,17);
    }
    const around=ring(n);
    const slope=(a,b)=>Math.atan2(a[1]-b[1],b[0]-a[0]);
    const edge=rows.slice(1).map((r,i)=>slope(rows[i],r));
    const centres=smooth&&rows.map((r,i)=>{
      const a=edge[i-1]??edge[i], b=edge[i]??a;
      if (!r[1]) return i===0?-Math.PI/2:Math.PI/2;
      return Math.abs(a-b)<1.1?(a+b)*.5:null;
    });
    const spans=this.coarse!==2&&this.material&&rows.some(r=>r[4]||r[5]||r[6]||r[1]!==r[2])
      ?profileSlopes(rows):null;
    const tangent=(k,j)=>{
      if(!spans)return null;
      if(!smooth||centres[k]==null||!k||k>=edge.length)return spans[j];
      const p=spans[k-1],q=spans[k];
      return [p[0]+q[0],p[1]+q[1],p[2]+q[2],p[3]+q[3],p[4]+q[4],p[5]+q[5]];
    };
    let colour=rows[0][3];
    for (let j=0;j<edge.length;j++) {
      const lo=rows[j],hi=rows[j+1];
      colour=lo[3]??colour;
      const band=this.paint?.(colour)?.mid??colour;
      const a=smooth?centres[j]??edge[j]:edge[j],b=smooth?centres[j+1]??edge[j]:edge[j];
      const upper=gradient&&hi[3]!=null?(this.paint?.(hi[3])?.mid??hi[3]):band;
      const sa=Math.sin(a),ca=Math.cos(a),sb=b===a?sa:Math.sin(b),cb=b===a?ca:Math.cos(b);
      const first=tangent(j,j),last=tangent(j+1,j);
      const point=(k,i)=>{
        const row=rows[k],rx=row[1],rz=row[2],v=around[i],c=k===j?ca:cb;
        const t=k===j?first:last,front=(row[5]||t?.[4])?Math.max(0,1-Math.min(i,n-i)*4/n):0;
        const dip=(row[5]||0)*front;
        let nx=v[0]*c,ny=k===j?sa:sb,nz=v[1]*c*(rz?rx/rz:1);
        if(t&&rx&&rz){
          const ux=rx*v[1],uz=-rz*v[0];
          const uy=front>0&&front<1&&dip?row[5]*(i<n/2?.63662:-.63662):0;
          const vx=t[5]+t[1]*v[0],vy=t[0]-t[4]*front,vz=t[3]+t[2]*v[1];
          const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;
          const len=x*x+y*y+z*z;
          if(len>1e-16){
            const inv=1/Math.sqrt(len);
            nx=x*inv;ny=y*inv;nz=z*inv;
          }
        }
        this.vertex((row[6]??0)+rx*v[0],row[0]-dip,(row[4]??0)+rz*v[1],nx,ny,nz,k===j?band:upper);
      };
      if(lo[1]&&hi[1])this.joinRings(n,j,j+1,point);
      else for (let i=0;i<n;i++) {
        if (lo[1]) { point(j,i); point(j,i+1); point(j+1,i+1); }
        if (hi[1]) { point(j,i); point(j+1,i+1); point(j+1,i); }
      }
    }
  }
  // A smooth swept taper. Carry the previous radial axis along the path
  // to avoid a visible seam where a neck, cable or tail turns upright.
  // Each row holds x, y, z, radius and colour to the next ring.
  // As in a lathe, omitted colours carry the last paint along the whole path.
  curve(rows,n=8) {
    const nearby=this.coarse===1&&this.site&&n>=6&&rows.some(row=>row[3]>.029);
    if (this.coarse&&!nearby) return this.sweep(rows,Math.min(n,this.coarse===2?5:7),!!this.paint);
    if(nearby)n=Math.min(n,9);
    // Midpoints of a Catmull–Rom spline. Preserve the original joint and
    // its colour at every knot, including the contact end of a tentacle.
    const path=[rows[0]];
    for(let i=1;i<rows.length;i++) {
      const a=rows[i-2]||rows[0],b=rows[i-1],c=rows[i],d=rows[i+1]||c;
      const mid=j=>(9*(b[j]+c[j])-a[j]-d[j])*.0625;
      path.push([mid(0),mid(1),mid(2),Math.max(0,mid(3)),b[4]],c);
    }
    // On painted curves, interpolate neighbouring knots. A hard edge
    // belongs on a stripe or a piece of armour, not halfway up a root.
    if(!nearby&&this.material&&n>6&&n<14&&rows.some(row=>row[3]>.092))n=14;
    this.sweep(path,n,!!this.paint);
  }
  bandVertex(d,i,col) {
    this.vertex(d[i],d[i+1],d[i+2],d[i+3],d[i+4],d[i+5],col);
  }
  sweep(rows,n=8,blend=false) {
    // Keep all joint stations, but use fewer sides on distant whiskers,
    // legs and horns. A fixed count keeps the gait's four poses aligned.
    if((this.fauna||this.tailored)&&this.coarse){
      const thin=n<=8,far=this.coarse===2;
      if(thin&&rows.every(row=>row[3]<.022))n=Math.min(n,far?3:4);
      else n=Math.min(n,far?(thin?4:7):thin?5:9);
    }
    // Only adjacent cross sections contribute to a strip. Reuse their
    // storage for all the ropes, rigging, claws and tails in this frame.
    const around=ring(n),size=around.length*6;
    if(!this.strip||this.strip.length<size*2)this.strip=new Float64Array(size*2);
    const band=this.strip;
    let a=1,b=0,c=0,prev=0,colour=rows[0][4],tx=0,ty=0,tz=0;
    for(let i=0;i<rows.length;i++) {
      const [x,y,z,r]=rows[i];
      const p=rows[i-1]||rows[i],q=rows[i+1]||rows[i];
      colour=p[4]??colour;
      const dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2];
      const len=Math.hypot(dx,dy,dz)||1;
      const u=dx/len,v=dy/len,w=dz/len;
      let l=a*u+b*v+c*w;
      // Parallel transport the previous cross section through the minimum
      // rotation between tangents. Projection alone could roll a wrist or
      // flip a horn seam when its path turned through a right angle.
      const sum=1+tx*u+ty*v+tz*w;
      if(i&&sum>.00001&&this.material){
        const k=l/sum;
        a-=k*(tx+u);b-=k*(ty+v);c-=k*(tz+w);
        l=a*u+b*v+c*w;
      }
      tx=u;ty=v;tz=w;
      if(Math.abs(l)>.998) {
        a=0;b=Math.abs(v)<.8?1:0;c=1-b;
        l=b*v+c*w;
      }
      a-=u*l;b-=v*l;c-=w*l;
      const f=1/(Math.hypot(a,b,c)||1);
      a*=f;b*=f;c*=f;
      const h=v*c-w*b,j=w*a-u*c,k=u*b-v*a,slope=(p[3]-q[3])/len;
      const next=size-prev;
      for(let t=0,d=next;t<around.length;t++,d+=6){
        const sin=around[t][0],cos=around[t][1];
        const ex=a*cos+h*sin,ey=b*cos+j*sin,ez=c*cos+k*sin;
        band[d]=x+ex*r;band[d+1]=y+ey*r;band[d+2]=z+ez*r;
        band[d+3]=ex+u*slope;band[d+4]=ey+v*slope;band[d+5]=ez+w*slope;
      }
      const bandColour=this.paint?.(colour)?.mid??colour;
      const end=blend&&rows[i][4]!=null?rows[i][4]:colour;
      const tip=end===colour?bandColour:this.paint?.(end)?.mid??end;
      if(i&&p[3]>0&&r>0) {
        this.joinRings(around.length-1,prev,next,(row,k)=>
          this.bandVertex(band,row+k*6,row===prev?bandColour:tip));
      } else if(i) for(let t=0;t<size-6;t+=6) {
        if(p[3]>0) {
          this.bandVertex(band,prev+t,bandColour);this.bandVertex(band,prev+t+6,bandColour);this.bandVertex(band,next+t+6,tip);
        }
        if(r>0) {
          this.bandVertex(band,prev+t,bandColour);this.bandVertex(band,next+t+6,tip);this.bandVertex(band,next+t,tip);
        }
      }
      prev=next;
    }
  }
  // Bevelled rectangular profile for leather goods, armour and bodywork.
  block(x,y,z,w,h,d,col,r=.035) {
    if(this.coarse===2||this.coarse&&Math.min(w,h,d)<.045)return this.box(x,y,z,w,h,d,col);
    r=Math.min(r,w*.48,h*.48,d*.48);
    if((this.site||this.material&&!this.coarse)&&r>=.007&&Math.max(w,h,d)>.089)
      return rounded(this,x,y,z,w,h,d,col,r);
    const u=w*.5,v=h*.5,k=d*.5;
    const corners=[[-1,1],[1,1],[1,-1],[-1,-1]];
    const loop=(yy,a,b,c)=>corners.flatMap(([i,j])=>{
      const front=[x+i*(a-c),y+yy,z+j*b], side=[x+i*a,y+yy,z+j*(b-c)];
      return i===j?[front,side]:[side,front];
    });
    const layers=[loop(-v,u-r,k-r,0),loop(-v+r,u,k,r),loop(v-r,u,k,r),loop(v,u-r,k-r,0)];
    for (let j=1;j<4;j++) for (let i=0;i<8;i++) {
      const a=layers[j-1],b=layers[j],q=(i+1)%8;
      if (j!==1 || i%2) this.tri(a[i],a[q],b[q],col);
      if (j!==3 || i%2) this.tri(a[i],b[q],b[i],col);
    }
    for (const j of [0,3]) {
      const [a,,b,,c,,d]=layers[j];
      if (j) this.quad(a,b,c,d,col); else this.quad(d,c,b,a,col);
    }
  }

  tri(a, b, c, col) {
    const tint=this.paint?.(col);
    col=tint?.mid??col;
    const x = b[0]-a[0], y = b[1]-a[1], z = b[2]-a[2];
    const u = c[0]-a[0], v = c[1]-a[1], w = c[2]-a[2];
    const i = y*w-z*v, j = z*u-x*w, k = x*v-y*u;
    // Carry a cool foot and a warm lip across upright boards and dressed
    // stone. Leave the two halves of a small facet the same solid colour.
    let foot=col,lip=col,lo,hi;
    if(tint&&(a[1]!==b[1]||a[1]!==c[1])){
      lo=Math.min(a[1],b[1],c[1]);hi=Math.max(a[1],b[1],c[1]);
      if(hi-lo>.093&&(a[1]===b[1]||a[1]===c[1]||b[1]===c[1])){
        foot=tint.low;lip=tint.light;
      }
    }
    this.vertex(a[0],a[1],a[2],i,j,k,a[1]===lo?foot:a[1]===hi?lip:col);
    this.vertex(b[0],b[1],b[2],i,j,k,b[1]===lo?foot:b[1]===hi?lip:col);
    this.vertex(c[0],c[1],c[2],i,j,k,c[1]===lo?foot:c[1]===hi?lip:col);
  }
  quad(a,b,c,d,col) {
    this.tri(a,b,c,col); this.tri(a,c,d,col);
  }
  box(x,y,z,w,h,d,col) {
    // Bevel substantial plinths, posts and lintels. Window decals and
    // individual roof tiles keep their original twelve triangles.
    if(this.site&&this.coarse!==2){
      const small=Math.min(w,h,d),long=Math.max(w,h,d);
      if(small>.07&&long>.3&&w+h+d-long-small>.16)
        return rounded(this,x,y,z,w,h,d,col,Math.min(.034,small*.19,long*.036));
    }
    if(!this.site&&this.material&&!this.coarse&&Math.min(w,h,d)>.032&&Math.max(w,h,d)>.1)
      return rounded(this,x,y,z,w,h,d,col,Math.min(.045,Math.min(w,h,d)*.235));
    const l=x-w/2, r=x+w/2, b=y-h/2, t=y+h/2, f=z+d/2, k=z-d/2;
    const a=[l,b,f], e=[r,b,f], g=[r,t,f], i=[l,t,f], j=[l,b,k], o=[r,b,k], p=[r,t,k], u=[l,t,k];
    this.quad(a,e,g,i,col); this.quad(o,j,u,p,col);
    this.quad(e,o,p,g,col); this.quad(j,a,i,u,col);
    this.quad(i,g,p,u,col); this.quad(j,o,e,a,col);
  }
  ellipsoid(x,y,z,rx,ry,rz,col,n=12,stacks=8) {
    if(!(rx>0&&ry>0&&rz>0))return;
    if(this.coarse){
      const size=Math.max(rx,ry,rz),small=size<.086;
      if(this.fauna||this.tailored&&small){
        const far=this.coarse===2;
        if(size<.023){
          n=Math.min(n,far?4:5);
          stacks=Math.min(stacks,far?2:3);
        }else{
          n=Math.min(n,small?5:far?7:10);
          stacks=Math.min(stacks,small?3:far?4:6);
        }
      }
      if(this.site&&!small&&this.coarse===1&&n>=7){
        n=Math.max(n,size>.212?12:10);
        stacks=Math.max(stacks,size>.212?7:6);
      }
      n=Math.min(n,this.coarse===2?(small?5:8):small?6:12);
      stacks=Math.min(stacks,this.coarse===2?(small?3:5):small?4:7);
    } else if(this.material&&n>=8&&Math.max(rx,ry,rz)>.105){
      const broad=Math.max(rx,ry,rz)>.249;
      n=Math.max(n,broad?20:12);stacks=Math.max(stacks,broad?12:7);
    } else if (this.paint&&n>=9&&Math.max(rx,ry,rz)>.21) {
      // Smooth broad painted cheeks and bellies in close shots. Keep the
      // deliberately faceted rocks, fine trimmings and distance budgets.
      n=Math.max(n,14); stacks=Math.max(stacks,9);
    }
    const around = ring(n);
    const wash=this.paint?.(col);
    let ringColour=wash?.mid??col;
    const add = (i,s,c,ink) => {
      const point = around[i], a=point[0]*c, b=point[1]*c;
      this.vertex(x+rx*a,y+ry*s,z+rz*b,a/rx,s/ry,b/rz,ink);
    };
    let lo = -1, radius = 0;
    for (let j=1; j<=stacks; j++) {
      const angle=j*Math.PI/stacks-Math.PI/2, hi=Math.sin(angle), r=Math.cos(angle);
      const low=j===1&&wash?wash.low:ringColour;
      ringColour=wash?(hi<-.35?wash.low:hi>.58?wash.light:wash.mid):col;
      if(j>1&&j<stacks)this.joinRings(n,0,1,(row,i)=>{
        if(row)add(i,hi,r,ringColour);else add(i,lo,radius,low);
      });
      else for (let i=0; i<n; i++) {
        if (j>1) { add(i,lo,radius,low); add(i+1,lo,radius,low); add(i+1,hi,r,ringColour); }
        if (j<stacks) { add(i,lo,radius,low); add(i+1,hi,r,ringColour); add(i,hi,r,ringColour); }
      }
      lo=hi; radius=r;
    }
  }
  frustum(x,y,z,b,t,h,col,n=16) {
    if(!h)return;
    const wash=this.paint?.(col);
    col=wash?.mid??col;
    const ramp=wash&&h>.083&&Math.max(b,t)>.055;
    const foot=ramp?wash.low:col,lip=ramp?wash.light:col;
    if((this.fauna||this.tailored)&&this.coarse){
      const small=Math.max(b,t)<.035;
      n=Math.min(n,this.coarse===2?(small?3:6):small?4:8);
    }
    else if(this.coarse&&n>8)n=Math.min(n,this.coarse===2?8:12);
    const around=ring(n), lo=y-h/2, hi=y+h/2, slope=(b-t)/h;
    const add = (i,r,at,cap=0) => {
      const a=around[i][0], c=around[i][1];
      this.vertex(x+r*a,at,z+r*c,cap ? 0 : a,cap || slope,cap ? 0 : c,at===lo?foot:lip);
    };
    // Each capped segment is side, bottom, side, top. The two cap rims
    // have different normals from the sides, even at the same position.
    if(b&&t)this.reserveStrip(n*12);
    for (let i=0; i<n; i++) {
      if(i&&b&&t){
        const start=this.count,prev=start-12;
        this.copyCorner(prev+1);add(i+1,b,lo);add(i+1,t,hi);
        add(i+1,b,lo,-1);this.copyCorner(prev+3);this.copyCorner(prev+5);
        this.copyCorner(start);this.copyCorner(start+2);this.copyCorner(prev+2);
        this.copyCorner(prev+10);add(i+1,t,hi,1);this.copyCorner(prev+11);
        continue;
      }
      if (b) {
        add(i,b,lo); add(i+1,b,lo); add(i+1,t,hi);
        add(i+1,b,lo,-1); add(i,b,lo,-1); add(0,0,lo,-1);
      }
      if (t) {
        add(i,b,lo); add(i+1,t,hi); add(i,t,hi);
        add(i,t,hi,1); add(i+1,t,hi,1); add(0,0,hi,1);
      }
    }
  }
  rod(x,y,z,u,v,w,r,col,n=8) {
    if(this.coarse&&r<.064)n=Math.min(n,this.coarse===2?4:6);
    const dx=u-x, dy=v-y, dz=w-z, h=Math.hypot(dx,dy,dz);
    if (h<.00001) return;
    this.group((x+u)/2,(y+v)/2,(z+w)/2,Math.atan2(dx,dz),
      () => this.frustum(0,0,0,r,r,h,col,n), 1, Math.acos(Math.max(-1,Math.min(1,dy/h))));
  }
}
