import {sheet,piping} from '../../preview-3d/modelling.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {sides,shade} from './forms.js';

// Polygonal head shields curl with the surface of the skull. Each one is
// slightly raised along the midline, with a dark rim under the next scale.
export function snakeMask(m,c){
  surface(m,finish.scale,()=>{
    for(let j=0;j<3;j++){
      const count=3+j;
      for(let k=-count;k<=count;k++){
        const a=k*.328+(j%2?.157:0);
        if(j===0&&Math.abs(k)===2)continue;
        const point=(u,v)=>{
          const t=2*u-1,arc=Math.sin(v*Math.PI),bulge=arc*(1-t*t);
          const angle=a+t*(.123+.048*arc);
          const height=.277+.229*j+.295*v-.083*arc*(1-t*t)+.031*Math.cos(3*a);
          const r=.003+.009*bulge;
          return [(.192+r)*Math.sin(angle)*Math.cos(height),
            (.156+r)*Math.sin(height),(.16+r)*Math.cos(angle)*Math.cos(height)];
        };
        const hue=shade(c,.931+.066*Math.cos(4*j+7.22*k));
        sheet(m,point,2,3,(u,v)=>shade(hue,v===0?.77:u===.5?1.184:1.006));
      }
    }
    for(const d of sides){
      m.group(d*.037,-.001,.162,.261*d,()=>{
        m.ellipsoid(0,0,0,.053,.026,.023,shade(c,1.091),10,6);
        m.ellipsoid(-.006*d,.008,.022,.012,.006,.004,0x4b5720,8,4);
        piping(m,t=>[d*(-.021+.031*t),.009+.006*Math.sin(Math.PI*t),.021],
          5,t=>.003+.001*Math.sin(Math.PI*t),shade(c,1.37),4);
      });
    }
  });
}

// An overlapping row of tapered scales that sits on a turning coil.
export function ventral(m,c){
  const root=shade(c,.649),light=shade(c,1.17);
  for(const s of sides){
    const angle=.579*s;
    m.group(0,-.053,.002,0,()=>{
      sheet(m,(u,v)=>{
        const x=2*u-1,r=.079*(.435+.53*Math.sin(v*2.88))*(1-.7*v*v*v);
        return [r*x,.044-.117*v,.045+.021*(1-x*x)*Math.sin(v*2.96)-.069*v*v];
      },3,4,(u,v)=>v===1?root:u<.2||u>.8?c:light);
    },1,angle);
  }
}
