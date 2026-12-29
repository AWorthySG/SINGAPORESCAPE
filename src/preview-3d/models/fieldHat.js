import { sheet,piping,tint } from '../modelling.js';
import { finish,surface } from '../surfaces.js';
import { brass,leather,ink,tau,sides } from './figure.js';

// Several rows of stitching stiffen the edge of the field hat. The cloth
// between them can still buckle, particularly above the folded-up sides.
export function fieldHat(m,dark,cloth,edge) {
  const brim=(a,v,lift=0)=>{
    const s=Math.sin(a),c=Math.cos(a);
    const fold=.031*Math.sin(3*a+.52)+.048*s*s-.043*c*c+.018*Math.sin(5*a+.9);
    const dr=.19*v+.026*v*v*Math.sin(2*a+1);
    return [(.38+dr)*s,1.338+lift+.017*c-.027*v+v*v*(fold+.047*Math.max(0,c)),(.347+dr)*c];
  };
  surface(m,finish.cloth,()=>{
    const top=(u,v)=>brim(u*tau,v);
    const under=(u,v)=>brim(u*tau,v,-.016);
    sheet(m,top,44,5,(u,v)=>tint(cloth,1+.029*Math.sin(4*tau*u)+.091*v));
    sheet(m,under,44,3,dark,true);
    piping(m,t=>brim(tau*t,1,-.007),46,.014,dark);
    for(const v of [.33,.57,.82,.93]){
      piping(m,t=>brim(tau*t,v,.002),46,.0036,v===.93?edge:tint(cloth,.77),4);
    }
    const topR=(a,t)=>{
      const r=(.375-.072*t-.011*t*t)*(.989+.017*Math.cos(6*a+.17*t)+.021*Math.sin(3*a+1.5*t));
      return [Math.sin(a)*r,1.33+t*.253+.023*t*Math.sin(3*a+.61),Math.cos(a)*r*.92];
    };
    sheet(m,(u,v)=>topR(tau*u,v),42,6,(u,v)=>tint(cloth,.84+.211*v+.069*Math.sin(tau*3*u+v)));
    sheet(m,(u,v)=>{
      const [x,y,z]=topR(tau*u,1);
      return [x*(1-v),y*(1-v)+v*1.573+.071*Math.sin(v*Math.PI),z*(1-v)];
    },42,6,tint(cloth,1.07));
    piping(m,t=>topR(tau*t,1),46,.011,dark);
    for(let i=0;i<6;i++)piping(m,t=>topR(i*tau/6+.124,t),7,.006,dark,4);
    // The brim and crown share a sweatband with loops at the front.
    m.lathe([[1.343,.382,.354,dark],[1.362,.384,.354,cloth],[1.377,.381,.352,dark],
      [1.421,.374,.344,dark],[1.439,.369,.342,edge],[1.448,.361,.333]],36,true);
    for(let j=-3;j<=3;j++){
      const a=j*.415;
      m.group(.369*Math.sin(a),1.39,.344*Math.cos(a),a,()=>{
        m.block(0,0,.004,.041,.091,.028,cloth,.009);
        for(const d of sides)m.box(0,d*.031,.019,.033,.004,.004,edge);
      });
    }
    for(const d of sides){
      for(const a of [1.121,1.439]){
        m.group(...topR(d*a,.681),d*a,()=>{
          m.rod(0,0,-.014,0,0,.013,.021,brass,10);
          m.rod(0,0,.013,0,0,.015,.012,ink,9);
        },1,-.226);
      }
      // Anchor each cord under the brim, out of the aiming line.
      m.curve([[d*.354,1.342,.105,.009,leather],[d*.363,1.196,.082,.01],
        [d*.369,1.062,.044,.011],[d*.351,.937,-.113,.011],
        [d*.244,.823,-.261,.01],[d*.119,.792,-.325,.008]],7);
      m.ellipsoid(d*.364,1.12,.059,.016,.027,.014,brass,10,6);
    }
  });
}

// Folded foliage is tucked through a single loop of the boonie hat.
export function sprig(m){
  m.group(-.237,1.386,.292,-.597,()=>{
    for(const [tilt,h,w,c] of [[.859,.194,.049,0x98bf37],[-.375,.172,.044,0x537b19],[.203,.202,.057,0x769432]]){
      m.group(0,0,0,0,()=>{
        const leaf=(u,v)=>{
          const wave=Math.sin(Math.PI*v);
          return [(u-.5)*2*w*wave**.727+.013*v*v,h*v-.026*v**5,
            .049*v+.029*wave-.033*Math.abs(2*u-1)*wave];
        };
        sheet(m,leaf,6,9,(u,v)=>tint(c,.748+.382*u+.231*v));
        piping(m,t=>leaf(.5,t),8,t=>.007*(1-.781*t),0xb6cd48,5);
        if(!m.coarse)for(const d of sides)for(let j=1;j<=4;j++){
          piping(m,t=>leaf(.5+.421*d*t,.151*j+.104*t),3,.0028,0xc7d75b,4);
        }
      },1,-.227,tilt);
    }
    m.block(0,.006,.022,.077,.049,.034,0x374020,.006);
    m.block(0,.011,.041,.061,.029,.012,0x708331,.004);
  });
}
