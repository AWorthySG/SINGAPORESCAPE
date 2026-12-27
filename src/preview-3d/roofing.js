import { mix } from './carpentry.js';
import { surface, finish as F } from './surfaces.js';

// Four roof pitches share the same hip line. The top edge of each
// overlapping course sits below the curved nose of the next one. At a
// distance keep the eave profile and replace the pans with whole sheets.
export function pitched(m,y,w,d,h,tile,trim,hip,lod,upturn=0) {
  const a=w*.5,b=d*.5,r=a*(1-hip),peak=y+h;
  const small=lod||m.coarse===2||Math.min(w,d)<.61;
  const sep=small?0:Math.min(.019,.042*h);
  const cap=mix(tile,0xffd186,.25),shadow=mix(trim,0x221f34,.41);
  const colours=[tile,mix(tile,0xffc583,.14),mix(tile,0x7f392f,.16),mix(tile,0xffe3bd,.17)];
  const lift=(u,t)=>upturn*u**4*(1-t);
  const rise=t=>y+h*(t-.074*Math.sin(t*Math.PI));
  const point=(end,s,u,t,delta=0)=>{
    const v=rise(t)+lift(u,t)+delta,x=a+(r-a)*t,z=b*(1-t);
    return end?[s*x,v,-s*z*u]:[s*x*u,v,s*z];
  };
  // Soffit and shadowed recess behind the timber fascia.
  m.box(0,y-.04,0,w*.951,.073,d*.948,shadow);
  for(const s of [-1,1])for(const end of [false,true]){
    const pt=(u,t,y)=>point(end,s,u,t,y);
    const length=end?d:w;
    const n=small?2:Math.max(3,Math.min(8,Math.round((end?a*hip:b)*3.9)));
    const tiles=small?upturn?4:1:Math.min(21,Math.max(3,Math.round(length/.209)));
    const half=1/tiles;
    for(let j=0;j<tiles;j++){
      const u=2*j/tiles-1;
      const lo=pt(u,0,-.081),hi=pt(u+2*half,0,-.081);
      m.quad(lo,hi,pt(u+2*half,0),pt(u,0),j%3?trim:mix(trim,cap,.11));
      if(upturn)m.quad(lo,hi,[hi[0]*.92,y-.06,hi[2]*.92],[lo[0]*.92,y-.06,lo[2]*.92],shadow);
    }
    if(end&&hip<.006){
      m.tri(pt(-1,0),pt(1,0),pt(0,1),trim);
      continue;
    }
    surface(m,F.tile,()=>{
      for(let row=0;row<n;row++){
        const t=row/n,top=(row+1)/n;
        const count=small?tiles:Math.max(1,Math.round(tiles*(1-t*(end?1:hip))));
        const half=1/count;
        for(let j=0;j<count;j++){
          const u=2*j/count-1,next=u+2*half;
          const col=colours[(j+row*3+Math.floor(j*.64))%4];
          const A=pt(u,t,sep),B=pt(next,t,sep),C=pt(next,top),D=pt(u,top);
          if(!sep){
            m.quad(A,B,C,D,col);
          }else{
            const face=pt(u+half,t,sep*1.68),tail=pt(u+half,top,sep*.46);
            m.quad(A,face,tail,D,mix(col,cap,.34));
            m.quad(face,B,C,tail,col);
            m.quad(pt(u,t),pt(next,t),B,A,shadow);
          }
        }
      }
    });
    if(!end){
      const radius=Math.min(.048,h*.132);
      for(const sign of [-1,1]){
        const start=pt(sign,0,radius*.56);
        m.curve([[...start,radius,trim],[...pt(sign,.43,radius*.48),radius,mix(trim,cap,.4)],
          [...pt(sign,1,.021),radius*.78]],small?4:6);
      }
    }
  }
  if(r>.061){
    m.rod(-r-.038,peak+.021,0,r+.038,peak+.021,0,.052,trim,small?5:9);
    if(!small)for(const s of [-1,1])m.rod(s*(r-.029),peak+.021,0,s*(r+.055),peak+.021,0,.061,cap,7);
  }else m.frustum(0,peak+.046,0,.069,.024,.123,cap,8);
}
