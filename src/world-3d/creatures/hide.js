import {sheet,piping} from '../../preview-3d/modelling.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {sides,shade} from './shapes.js';

// Staggered scutes laid across an ellipsoid from the shoulders to the
// rump. Lift only the free lip. Longitudinal rows tighten near the tail.
export function scales(m,w,h,l,c,count=7) {
  if(m.coarse)return;
  surface(m,finish.scale,()=>{
    for(let i=0;i<count;i++)for(let j=-4;j<=4;j++){
      const a=.401*(j+.5*(i%2));
      const f=.776-i*1.43/count;
      const hue=shade(c,.91+.094*Math.cos(4*i+6.72*j)+.103*Math.sin(1.743*j));
      const scale=(u,v)=>{
        const ridge=1-(2*u-1)**2;
        const theta=a+.239*(2*u-1)*(1-.48*v*v);
        const depth=.003+.011*v+.008*ridge*Math.sin(Math.PI*v);
        const z=f-(1.55+.601*ridge)*v/count;
        const r=Math.sqrt(1-z*z);
        return [(w+depth)*r*Math.sin(theta),(h+depth)*r*Math.cos(theta),l*z];
      };
      sheet(m,scale,2,3,(u,v)=>shade(hue,v===0?.779:v===1?1.172:u===.5?1.04:.954));
    }
  });
}

// Flared nostrils and a raised ridge over each eye.
export function brows(m,c,k){
  if(m.coarse)return;
  for(const d of sides){
    piping(m,t=>[d*(.055+.128*t),.109+.031*Math.sin(t*2.86),.168-.128*t*t],9,
      t=>.003+.016*Math.sin(t*Math.PI),shade(c,1.139),6);
    m.ellipsoid(.049*d,.012,.217,.025,.015,.021,k,9,5);
    m.ellipsoid(.048*d,.021,.231,.013,.008,.008,shade(c,.297),8,4);
    for(let i=0;i<3;i++){
      const a=.857+.29*i;
      m.ellipsoid(d*.2*Math.sin(a),.014-.018*i,.222*Math.cos(a),.018,.021,.017,shade(c,1.204),7,4);
    }
  }
}

// Subdivide each span between the knuckles. The web bellies away from
// the ribs and scallops at the free edge. Its root follows the wing bone.
export function web(m,d,joint,a,b,c,k,lift) {
  const skin=(u,v)=>{
    const f=Math.sin(Math.PI*u),q=v*(1-.154*f*v);
    const pos=joint.map((x,i)=>x+((a[i]*(1-u)+b[i]*u)-x)*q);
    pos[1]+=f*q*(.023+.056*(1-v)*lift);
    pos[2]-=f*.077*Math.sin(v*Math.PI)*(.412+.339*lift);
    return pos;
  };
  surface(m,finish.skin,()=>{
    sheet(m,skin,6,5,(u,v)=>shade(c,.692+.449*Math.sin(Math.PI*u)-.071*v),d<0);
    piping(m,t=>skin(t,1),8,.005,k,5);
    for(const u of [.168,.284,.73,.818]){
      piping(m,t=>skin(u+.023*Math.sin(t*3.5),.134+.732*t),6,t=>.004*(1-.932*t),shade(c,.741),4);
    }
  });
  surface(m,finish.horn,()=>{
    m.sweep([[...joint,.021,k],[...joint.map((v,i)=>v*.449+a[i]*.551),.012,k],
      [...a,.007,k],[a[0]+d*.009,a[1]-.011,a[2]-.017,.001,shade(k,1.59)]],7);
  });
}
