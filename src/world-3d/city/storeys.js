// A single skin of panes for both curved and rectilinear towers. The
// face starts at the sill, ends under the sunshade and has a dark return
// at each joint. Shared by the port, housing estates and civic buildings.
import {finish,surface,illuminated} from '../../preview-3d/surfaces.js';
import {facing,mix} from '../../preview-3d/carpentry.js';
import {border} from './borders.js';

const steel=0x50687e,night=0x0d223a,stone=0x948681,white=0xfff8e7;
const step=.478;
function perimeter(w,d,round,lod){
  const r=w/2-.077,s=d/2-.077;
  const pts=[];
  if(round){
    const n=lod?8:14;
    for(let i=0;i<n;i++)pts.push([w*.441*Math.sin(i*Math.PI*2/n),d*.443*Math.cos(i*Math.PI*2/n)]);
  }else{
    const front=lod?2:4,side=lod?2:3;
    for(const a of [1,-1]){
      for(let i=0;i<front;i++)pts.push([r*a*(i*2/front-1),s*a]);
      for(let i=0;i<side;i++)pts.push([r*a,s*a*(1-i*2/side)]);
    }
  }
  return pts;
}

function bays(m,pts,y,level,colour,rim,lod,seed){
  const n=pts.length;
  for(let i=0;i<n;i++) {
    const [x,z]=pts[i],[u,v]=pts[(i+1)%n];
    const dx=u-x,dz=v-z,r=1/Math.hypot(dx,dz),nx=-dz*r,nz=dx*r;
    const pick=Math.sin((13*i+19*level)*2.613+seed);
    const tint=mix(colour,0x51d9dd,.131+.117*pick);
    const dark=mix(tint,night,.64),light=mix(tint,0xace5fa,.352+.195*pick);
    const point=(t,h,d=0)=>[x+t*dx+nx*d,y+h,z+t*dz+nz*d];
    const quad=(a,b,c,d)=>m.quad(a,b,c,d,rim);
    const low=.038,high=step-.05;
    surface(m,pick>.56?illuminated.window:finish.glazing,()=>{
      const p=(t,h,c)=>m.vertex(x+t*dx,y+h,z+t*dz,nx,0,nz,c);
      p(0,low,dark);p(1,low,dark);p(1,high,light);
      p(0,low,dark);p(1,high,light);p(0,high,light);
    });
    if(lod)continue;
    const a=.016*r,b=.038*r;
    quad(point(0,low),point(a,low,.023),point(a,high,.023),point(0,high));
    m.quad(point(a,low,.023),point(b,low),point(b,high),point(a,high,.023),steel);
    if(pick<-.47) {
      // Partial roller blind and its thin lower rail.
      const h=.293+.087*(pick+1);
      m.quad(point(b,h,.006),point(1,h,.006),point(1,high,.006),point(b,high,.006),mix(rim,steel,.383));
      m.quad(point(b,h,.011),point(1,h,.011),point(1,h+.018,.011),point(b,h+.018,.011),rim);
    }
  }
}

function parapet(m,h,w,d,round,lod,ledge){
  if(lod)return;
  const x=-w*.112,z=-.053;
  m.box(x,h+.142,z,w*.392,.204,d*.402,stone);
  m.box(x,h+.249,z,w*.434,.042,d*.454,ledge);
  for(const s of [-1,1])m.group(x,h+.141,z+s*d*.204,s===1?0:Math.PI,()=>{
    facing(m,0,0,0,w*.303,.098,steel);
    for(const y of [-.021,.021])facing(m,0,y,.006,w*.302,.009,ledge);
  });
  if(!round){
    for(const s of [-1,1]){
      m.box(0,h+.084,s*(d/2-.045),w-.037,.071,.048,ledge);
      m.box(s*(w/2-.044),h+.084,0,.049,.071,d-.097,ledge);
    }
  }
  m.box(w*.224,h+.084,.027,w*.25,.073,d*.349,steel);
  border(m,w*.224,h+.117,.027,w*.265,.172,true);
}

export function terrace(m,lod,x,z,w,d,levels,colour,ledge=white,rounded=false) {
  const shape=perimeter(w,d,rounded,lod),seed=(x+.413*z)*2.03;
  m.group(x,.18,z,0,()=>{
    for(let j=0;j<=levels;j++){
      const y=j*step;
      if(rounded) {
        m.group(0,y,0,0,()=>m.lathe([[-.071,w*.429,d*.432,steel],[-.033,w*.511,d*.512,ledge],
          [.049,w*.511,d*.512,ledge],[.049,0,0]],lod?8:14));
      }else{
        m.box(0,y+.007,0,w,.087,d,ledge);
        if(!lod)m.box(0,y-.054,0,w-.051,.037,d-.054,steel);
      }
      if(j<levels)bays(m,shape,y,j,colour,ledge,lod,seed);
    }
    if(!rounded){
      // Full height vertical fins. These read through the horizontal bands
      // from the back as well as from the shop entrance.
      for(const a of (lod?[0]:[-1,1]))for(const b of [-1,1]){
        m.box(a*w*.351,step*levels*.5,b*(d*.5-.057),.045,step*levels,.139,ledge);
      }
    }
    parapet(m,levels*step,w,d,rounded,lod,ledge);
  });
}

export function gardenDeck(m,x,y,z,w,lod,seed) {
  m.box(x,y,z,w,.081,.286,steel);
  m.box(x,y+.041,z,w+.024,.051,.291,white);
  border(m,x,y+.065,z+.011,w*.783,.218,lod,lod?null:seed%2?0xff856a:0xffbf40,seed%2?0x38773e:0x649f31);
}
