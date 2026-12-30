import {finish,surface} from '../../preview-3d/surfaces.js';
import {mix} from '../../preview-3d/carpentry.js';

// A cornea sits inside a dark, softly pointed opening. Each species keeps
// its own pupil width. Build the unit shells once, with the pupil, radial
// iris and upper lid sharing a single curved surface. This also avoids
// intersecting spheres in a profile view and in the small crowd models.
const shells=new Map();
const pupilInk=0x130e21, upper=0x261325, lower=0x65383a;
const ray=(x,y)=>.696-.263*(x*x+y*y)-.161*(x*x+y*y)**2;
function shell(width,n){
  const key=n*100000+Math.round(width*10000);
  if(shells.has(key))return shells.get(key);
  const verts=[],faces=[];
  const vertex=(x,y,z,nx,ny,nz,colour)=>{
    const k=1/(Math.hypot(nx,ny,nz)||1);
    return verts.push([x,y,z,nx*k,ny*k,nz*k,colour])-1;
  };
  const large=n>=16;
  function ring(i){
    const a=i*2*Math.PI/n,x=Math.sin(a),y=Math.cos(a);
    const cut=Math.abs(x)**4;
    const r=(w,h,o,c,b)=> {
      const u=w*x,v=h*y*(1-.135*cut)+o;
      const k=.534+.642*(u*u+v*v);
      return vertex(u,v,b??ray(u,v),k*u,k*v,1,c);
    };
    // Tilt the iris brightness towards the lower hemisphere. There is
    // a soft occlusion under the brow, then a narrow warmer catchlight.
    const band=Math.min(6,Math.max(0,Math.round(2.53-y*2.386+.662*Math.sin(i*4.273))));
    const points=[r(.584*width,.631,.028,0)];
    if(large)points.push(r(.651*width,.671,.027,band+1));
    points.push(r(.862,.865,.01,band+1));
    points.push(r(.984,.983,0,8));
    if(n>=12)points.push(r(1.076,y>0?1.151:1.066,0,y>0?8:9,.063));
    points.push(vertex(x*1.071,y*1.042,-.199,x,y,-.216,8));
    return points;
  }
  const centre=vertex(0,.028,.696,0,0,1,0);
  const base=vertex(0,0,-.569,0,0,-1,8);
  const circum=Array.from({length:n},(_,i)=>ring(i));
  for(let i=0;i<n;i++){
    const a=circum[i],b=circum[(i+1)%n];
    faces.push(centre,b[0],a[0]);
    for(let j=1;j<a.length;j++)faces.push(a[j-1],b[j-1],b[j],a[j-1],b[j],a[j]);
    faces.push(base,a[a.length-1],b[b.length-1]);
  }
  // Flat patches on the curved lens. They don't protrude beyond its rim.
  function glint(x,y,w,h,tag,count){
    const mark=(a,b)=>vertex(a,b,ray(a,b)+.038,a*.3,b*.3,1,tag);
    const c=mark(x,y),start=verts.length;
    for(let i=0;i<count;i++){
      const a=i*Math.PI*2/count;
      mark(x+w*Math.sin(a),y+h*Math.cos(a));
      faces.push(c,start+(i+1)%count,start+i);
    }
  }
  glint(-.323,.373,large?.245:.275,.221,10,large?9:6);
  if(n>=12)glint(.341,-.381,.129,.098,11,6);
  if(large)glint(-.066,.527,.065,.064,10,5);
  // Store a flat vertex stream for direct placement. Only the palette,
  // dimensions and orientation change when several enemies share a rig.
  const stream=faces.map(i=>verts[i]);
  if(shells.size>=96)shells.delete(shells.keys().next().value);
  shells.set(key,stream);
  return stream;
}

export function cornea(m,x,y,z,r,hue,light,pupil){
  const detail=m.coarse===2?8:m.coarse||r<.021?12:20;
  const unit=shell(pupil||1.05,detail);
  const warm=pupil?hue:mix(hue,0x4c3254,.25);
  const rim=pupil?0xffd47f:0x879fc9;
  const tint=[
    pupilInk,mix(warm,pupilInk,.659),mix(warm,pupilInk,.423),
    mix(warm,pupilInk,.162),warm,mix(warm,rim,.178),
    mix(warm,rim,.343),mix(warm,rim,.538),upper,lower,light,0xc6ecff
  ];
  if(m.paint)for(let j=1;j<=7;j++)tint[j]=m.paint(tint[j])?.mid??tint[j];
  surface(m,finish.wet,()=>{
    for(const p of unit)m.vertex(x+p[0]*r,y+p[1]*r*1.054,z+p[2]*r,
      p[3],p[4]*.949,p[5],tint[p[6]]);
  });
}
