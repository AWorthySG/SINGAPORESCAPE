import { mix } from '../../preview-3d/carpentry.js';
import { piping, sheet } from '../../preview-3d/modelling.js';
import { surface, finish as F } from '../../preview-3d/surfaces.js';
import { sides, blossom, pearl } from './details.js';

function leaf(m,seed,length,broad,bud){
  const a=seed*2.391,light=bud?0x9aac33:0x5c9429;
  const dark=bud?0x3c6e21:0x0a512c;
  const form=(u,t)=>{
    const w=Math.sin(Math.PI*t)**.816;
    const s=2*u-1;
    const wave=.062*Math.sin(39*t+2*s+a);
    const x=.083*Math.sin(a)*t*t+s*broad*w*(1+wave);
    const y=.253*w*(1-.144*s*s)-t*t*(bud?-.18:.354)+.073*s*w*Math.sin(t*4+a);
    return [length*x,length*(y+w*(wave+.14)*Math.abs(s)),length*t];
  };
  const colour=(u,t)=>{
    const w=t*5.16-1.22*Math.abs(u-.5);
    return mix(dark,light,.231+.332*t+.14*Math.sin(2*Math.PI*w)+.21*Math.abs(2*u-1));
  };
  sheet(m,form,4,11,colour,true);
  piping(m,t=>form(.5,t),8,t=>.0042*(1-t),bud?0xffc858:0xb1c553,3);
}

// Opposing leaves, with dense collars of coffee cherries growing directly
// from the axils. Liberica has larger leaves and longer, asymmetric fruit.
export function coffeeBush(m,p,ripe){
  const wide=p.detail==='liberica',shift=(p.seed%13)*.41;
  surface(m,F.bark,()=>m.curve([[0,-.04,0,.047,0x562e1c],[-.031,.269,0,.028,0x7f4923],
    [.008,.456,.006,.021,0x785c21],[0,.637,0,.009,0x55742d]],7));
  for(let j=0;j<4;j++)for(const d of sides) {
    const h=.17+.119*j;
    m.group(-.021+.007*j,h,.003,shift+1.44*j+d*Math.PI/2,()=>{
      const branch=t=>[.024*Math.sin(t*4+j),.111*t-.119*t*t+.042*Math.sin(t*2),(.423-.034*j)*t];
      surface(m,F.wood,()=>piping(m,branch,8,t=>.018-.012*t,0x785322,6));
      for(let i=0;i<3;i++){
        const [x,y,z]=branch(.337+i*.312);
        const angle=j*2.122+i*2.392+d;
        for(const side of sides) {
          const length=(wide?.218:.185)+.03*Math.sin(angle*6+side);
          surface(m,F.leaf,()=>m.group(x,y,z,side*(i===2?.62:1.27),()=>{
            leaf(m,angle+side,length,wide?.276:.244,j===3&&i===2);
          },1,.056+.234*Math.sin(angle+side),.321*side));
        }
        if(!ripe||i===2)continue;
        if((j===3||i===1)&&d===1)blossom(m,x,y+.025,z,.054,pearl);
        surface(m,F.wet,()=>{
          for(let k=0;k<5;k++){
            const a=1.265*k+angle;
            const green=(k+j+i*3+d+9)%8;
            const colour=green===0?0x88972c:green===1?0xe07418:mix(p.c,0x6e0c17,.28+.25*Math.sin(a));
            m.group(x+.043*Math.sin(a),y-.044*Math.cos(a),z+.012*(k%2),a,()=>{
              m.lathe([[-.056,0,0,0x75151d],[-.044,.024,.027,colour],[-.023,.037,.039,colour],
                [.007,.039,.038,colour],[.035,.027,.026,mix(colour,0xdcb053,.136)],
                [.048,0,0,colour]],7,true,true);
              m.ellipsoid(0,-.055,0,.007,.004,.007,0x512818,5,3);
            },wide?1.061:.867,-.317,-a);
          }
        });
      }
    });
  }
}
