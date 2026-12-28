import { surface, finish as F } from '../../preview-3d/surfaces.js';
import { piping, sheet } from '../../preview-3d/modelling.js';
import { shade, sides } from './shapes.js';

// Articulated shell segments. The two flared lips meet over a thin, soft
// joint. The walking leg can still lift its foot independently of the knee.
export function walkingLeg(m,s,d,coxa,knee,heel,toe,c,small=false){
  const edge=shade(c,1.31),shadow=shade(c,.527),liner=shade(c,.79);
  const shell=(a,b,r,w)=>{
    const tube=(t,rad,ink)=>a.map((v,i)=>v+(b[i]-v)*t).concat(rad,ink);
    if(small){
      m.sweep([tube(-.03,r*.42,shadow),tube(.15,r*.85,c),tube(.684,w*.84,c),
        tube(.879,w*.89,edge),tube(1.027,w*.49,liner)],6,true);
      return;
    }
    m.sweep([tube(-.04,r*.49,shadow),tube(.081,r*.924,liner),tube(.17,r,edge),
      tube(.241,r,c),tube(.717,w,c),tube(.88,w*1.06,edge),tube(.96,w*.881,liner),
      tube(1.02,w*.572,shadow)],8,true);
  };
  const ankle=[heel[0]-.021*d,small?heel[1]*.46+toe[1]*.54:heel[1]-.087,heel[2]+.016];
  surface(m,F.scale,()=>{
    shell(coxa,knee,.072,.062);
    shell(knee,heel,.059,.053);
    shell(heel,ankle,.046,.035);
  });
  surface(m,F.horn,()=>{
    m.sweep([[...ankle,.031,liner],[toe[0]+.028*d,toe[1]+.024,toe[2]-.009,.018,s.kelp?edge:shadow],
      [...toe,.001,s.kelp||s.queen?edge:0x351d2a]],7,true);
  });
}

// Thin, serrated side flange. The back follows the upper half of the
// carapace. Loose edges and a section of the flange go with the broken part.
export function mantle(m,c,broken,spiky){
  const colour=broken?shade(c,.71):c;
  const light=shade(colour,1.206),rim=shade(colour,1.426),low=shade(colour,.67);
  surface(m,F.scale,()=>{
    for(const d of sides){
      const point=(t,r,y)=>{
        const a=.744+2.415*t;
        return [.411*d*r*Math.sin(a),.041+y,-.021+.324*r*Math.cos(a)];
      };
      const n=broken&&d<0?5:9;
      for(let j=0;j<n;j++){
        const t0=j/9,r=(spiky?.139:.072)*(.734+.248*Math.sin(j*3.92));
        const face=(u,v)=>{
          const tooth=Math.max(0,Math.min(u*1.69,(1-u)*2.46)),t=t0+(u+.127*v*tooth)/9;
          return point(t,.868+v*(.16+tooth*r),.12-.084*v+.014*Math.sin(3.14159*v)+.026*tooth*v);
        };
        sheet(m,face,4,2,(u,v)=>v===0?colour:v===1?rim:light);
        sheet(m,(u,v)=>v===0?face(u,1):point(t0+u/9,.967,-.018),4,1,(_,v)=>v?low:colour);
      }
      const extent=n/9;
      piping(m,t=>point(t*extent,.943,.084+.008*Math.cos(t*11)),n*2,.006,light,5);
      for(let j=0;j<n-1;j++){
        const a=j*.905+1.7;
        const r=.78+.057*Math.sin(a*9);
        const [x,y,z]=point((j+.66)/9,r,.241*Math.sqrt(1-r*r));
        const w=.014+.008*Math.sin(a);
        m.ellipsoid(x,y,z,w,.013,w*.88,j%2?light:low,6,4);
        if(spiky)m.sweep([[x,y-.007,z,w*.84,colour],[x*1.038,y+.016,z*1.031,.012,light],
          [x*1.089,y+.042,z*1.074,.001,rim]],6);
      }
    }
  });
}

export function cuttingEdge(m,d,c,moving=false){
  const enamel=shade(c,1.62),root=shade(c,.616);
  surface(m,F.horn,()=>{
    const n=moving?3:4;
    for(let j=0;j<n;j++){
      const t=j/(n-1),x=d*(moving?-.017+.008*t:.025-.016*t),y=moving?.068+.072*t:.111+.106*t;
      const dx=d*(moving?1:-1),w=.016-.007*t,z=moving?.004+.011*t:.019;
      m.sweep([[x-.007*dx,y,z,w,root],[x+.004*dx,y-.004,z,.893*w,enamel],
        [x+w*1.63*dx,y-.012,z+.001,.001,0xffefce]],6,true);
    }
  });
}
