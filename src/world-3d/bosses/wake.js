import {sheet,piping} from '../../preview-3d/modelling.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {shade,ice,cream} from './forms.js';

// The belly of the fish rises through a break in the water. Each jet
// narrows and rolls over in the direction of its own crest.
export function spray(m,p){
  const {t,beat,drive}=p;
  surface(m,finish.wet,()=>{
    // A pair of wakes fold away from the path of the bill, leaving a
    // notch in front and carrying beads of foam over the rolling lips.
    const pool=(u,v)=>{
      const a=u*Math.PI*2,r=.031+(.576+.041*Math.cos(a*13+t*2))*v;
      return [r*Math.sin(a),.011+.041*(1-v)+.009*Math.cos(a*7),-.127+r*.818*Math.cos(a)];
    };
    sheet(m,pool,m.coarse?22:44,3,(u,v)=>v>.813?ice:v>.492?0x51ceff:0x3376bf);
    piping(m,u=>pool(u,1),32,.016,0xceeefe,5);
    for(const d of [-1,1]){
      const crest=(u,v)=>{
        const a=u*2.891-.454;
        const h=.087+.133*Math.sin(u*3.14159)+.049*Math.cos(16*u+t*3)+.033*drive;
        const q=v*2.671;
        const r=.339+.126*Math.cos(q)-.051*Math.sin(4.7*u+t)+.027*beat;
        return [d*(r*Math.cos(a)+.093*(1-u)),.017+h*Math.sin(q)+.041*v,
          -.22+r*Math.sin(a)*1.17+.068*u];
      };
      sheet(m,crest,m.coarse?14:28,8,(u,v)=>v>.861?cream:v>.42?ice:v>.32?0x56b5fb:0x18509e,d<0);
      piping(m,u=>crest(u,.491),18,u=>.021+.013*Math.sin(32*u),0xbaf5ff,6);
      for(let j=0;j<5;j++){
        const f=.127+j*.181;
        piping(m,v=>crest(f+.06*v,v),6,.008,0x88deff,5);
        const [x,y,z]=crest(f,.476);
        m.curve([[x,y,z,.021,ice],[x+.079*d,y+.066,z-.079,.023,cream],
          [x+.104*d,y+.113+.026*beat,z-.12,.001,ice]],6);
        if(!m.coarse)m.ellipsoid(x+d*.154,y+.144+.043*Math.sin(4*t+j),z-.134,.019,.029,.017,cream,7,5);
      }
    }
  });
}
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
