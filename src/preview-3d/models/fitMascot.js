// The original patterns are also displayed on broad wardrobe stands.
// Take in the sides only on a worn suit, including its cuffs and trim.
// Normal correction is in local space, once, before rigid() caches it.
export function fitJacket(part,start=0) {
  const a=part.data;
  for(let i=start*9;i<part.count*9;i+=9){
    const y=a[i+1],h=Math.max(0,Math.min(1,(.614-y)*2.5));
    const ease=h*h*(3-2*h),slope=-15*h*(1-h);
    const sx=.835+.062*ease,sz=.879+.042*ease;
    const x=a[i],z=a[i+2],nx=a[i+3]/sx,nz=a[i+5]/sz;
    a[i]=x*sx;a[i+2]=z*sz;
    a[i+3]=nx;a[i+4]-=(.062*x*nx+.042*z*nz)*slope;a[i+5]=nz;
  }
}

// Scarves, pendants, packs and mantles move independently. Their attachment
// points follow the shoulder line even as the body turns under the face.
export function onCollar(m,draw){
  m.group(0,.103,0,0,draw,.863);
}
export function onShoulder(m,d,draw){
  const a=m.stance;
  m.group(-.018*d+(a?.reachX||0),.104+(a?.reachY||0),a?.reachZ||0,a?.turn||0,draw,.846);
}
