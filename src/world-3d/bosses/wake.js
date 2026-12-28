import {sheet,piping} from '../../preview-3d/modelling.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {shade,ice,cream} from './forms.js';

// The belly of the fish rises through a break in the water. Each jet
// narrows and rolls over in the direction of its own crest.
export function breaker(m,p,bill){
  const t=p.t*3.1,n=m.coarse?21:47;
  const c=bill?0x1d64b7:0x136b92,lip=bill?0x5ed1ff:0x5be2eb;
  surface(m,finish.wet,()=>{
    const wash=(u,v)=>{
      const a=u*Math.PI*2;
      const r=.031+(.47+.079*Math.cos(a*7-.739*t)+.049*Math.sin(3*a+.66*t))*v;
      const y=.007+.079*(1-v)+.06*Math.sin(v*Math.PI)+.032*v*Math.sin(8*a+t);
      return [r*Math.sin(a),y,r*.819*Math.cos(a)];
    };
    sheet(m,wash,n,4,(u,v)=>v>.81?lip:shade(c,.898+.313*v));
    piping(m,u=>wash(u,1),n,.014,ice,5);
    for(let i=0;i<5;i++){
      const a=i*Math.PI*.4+.083*Math.sin(t+.6*i);
      const height=.191+.093*Math.cos(2.55*i)+.035*Math.sin(i+t)+p.drive*.034;
      const w=.256-.032*Math.cos(3*i),bend=i%2?1:-1;
      m.group(0,0,0,a,()=>{
        const at=(u,v)=>{
          const s=(u-.5)*2;
          const arc=v*2.41+.102*Math.sin(5*u);
          const z=.111+.271*Math.sin(.69+arc*.762)+.018*Math.cos(u*15+t)*v;
          const dx=bend*(.07*Math.pow(v,3)+.109*Math.sin(1.938*v));
          return [w*s*(1-v*.677)+dx,.073+height*(1-s*s*.749)*Math.sin(arc)
            +.021*Math.sin(2*u+4*v)+.019*Math.cos(18*u)*v,z+.029*s];
        };
        sheet(m,at,m.coarse?5:9,8,(u,v)=>v>.916?ice:v>.629?lip:shade(c,.887+.363*v));
        for(let j=0;j<3;j++){
          const u=.19+.287*j;
          piping(m,v=>at(u+.067*Math.sin(v*2.491),v),9,v=>(j===1?.029:.016)*(1-v*.677),j%2?lip:0x338acb,5);
        }
        piping(m,u=>at(u,1),9,u=>.009+.023*Math.sin(u*Math.PI)**2,cream,6);
        const [x,y,z]=at(.5,.717);
        for(let j=0;j<3;j++){
          const f=.047*Math.cos(t+3*i+j);
          m.curve([[x-.042*j,y-.037,z-.034,.031,lip],[x+.028*bend-.053*j,y+.021,z,.024,ice],
            [x+.11*bend-.053*j,y+.065+f,z+.021,.014,cream],
            [x+.122*bend-.064*j,y+.088+f,z+.066,.002,cream]],6);
        }
      });
    }
  });
}
