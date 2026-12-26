// Local model coordinates: +y up, +z forward. Batch all the materials in
// one interleaved stream. Keep the moving mesh's storage between frames.
const rings = new Map();
function ring(n) {
  if (!rings.has(n)) rings.set(n, Array.from({ length: n + 1 }, (_, i) =>
    [Math.sin(i * 2 * Math.PI / n), Math.cos(i * 2 * Math.PI / n)]));
  return rings.get(n);
}
const identity = [1,0,0, 0,1,0, 0,0,1, 0,0,0];

export class Mesh {
  constructor() {
    this.data = new Float32Array(9 * 8192);
    this.reset();
  }
  reset() { this.count = 0; this.mat = identity; }
  get buffer() { return this.data.subarray(0, this.count * 9); }

  group(x, y, z, yaw, draw, scale = 1, pitch = 0, roll = 0) {
    const a = this.mat, s = Math.sin(yaw), c = Math.cos(yaw);
    const p = Math.sin(pitch), q = Math.cos(pitch), r = Math.sin(roll), t = Math.cos(roll);
    const m = new Array(12);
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
    draw();
    this.mat = a;
  }

  vertex(x, y, z, nx, ny, nz, col) {
    let d = this.data;
    const a = this.mat, i = this.count++ * 9;
    if (i >= d.length) {
      const larger = new Float32Array(d.length * 2);
      larger.set(d);
      d = this.data = larger;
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

  tri(a, b, c, col) {
    const x = b[0]-a[0], y = b[1]-a[1], z = b[2]-a[2];
    const u = c[0]-a[0], v = c[1]-a[1], w = c[2]-a[2];
    const i = y*w-z*v, j = z*u-x*w, k = x*v-y*u;
    this.vertex(...a,i,j,k,col); this.vertex(...b,i,j,k,col); this.vertex(...c,i,j,k,col);
  }
  quad(a,b,c,d,col) {
    this.tri(a,b,c,col); this.tri(a,c,d,col);
  }
  box(x,y,z,w,h,d,col) {
    const l=x-w/2, r=x+w/2, b=y-h/2, t=y+h/2, f=z+d/2, k=z-d/2;
    const a=[l,b,f], e=[r,b,f], g=[r,t,f], i=[l,t,f], j=[l,b,k], o=[r,b,k], p=[r,t,k], u=[l,t,k];
    this.quad(a,e,g,i,col); this.quad(o,j,u,p,col);
    this.quad(e,o,p,g,col); this.quad(j,a,i,u,col);
    this.quad(i,g,p,u,col); this.quad(j,o,e,a,col);
  }
  ellipsoid(x,y,z,rx,ry,rz,col,n=12,stacks=8) {
    const around = ring(n);
    const add = (i,s,c) => {
      const point = around[i], a=point[0]*c, b=point[1]*c;
      this.vertex(x+rx*a,y+ry*s,z+rz*b,a/rx,s/ry,b/rz,col);
    };
    let lo = -1, radius = 0;
    for (let j=1; j<=stacks; j++) {
      const angle=j*Math.PI/stacks-Math.PI/2, hi=Math.sin(angle), r=Math.cos(angle);
      for (let i=0; i<n; i++) {
        if (j>1) { add(i,lo,radius); add(i+1,lo,radius); add(i+1,hi,r); }
        if (j<stacks) { add(i,lo,radius); add(i+1,hi,r); add(i,hi,r); }
      }
      lo=hi; radius=r;
    }
  }
  frustum(x,y,z,b,t,h,col,n=16) {
    const around=ring(n), lo=y-h/2, hi=y+h/2, slope=(b-t)/h;
    const add = (i,r,at,cap=0) => {
      const a=around[i][0], c=around[i][1];
      this.vertex(x+r*a,at,z+r*c,cap ? 0 : a,cap || slope,cap ? 0 : c,col);
    };
    for (let i=0; i<n; i++) {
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
    const dx=u-x, dy=v-y, dz=w-z, h=Math.hypot(dx,dy,dz);
    if (h<.00001) return;
    this.group((x+u)/2,(y+v)/2,(z+w)/2,Math.atan2(dx,dz),
      () => this.frustum(0,0,0,r,r,h,col,n), 1, Math.acos(dy/h));
  }
}
