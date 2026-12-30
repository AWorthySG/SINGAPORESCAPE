import {sheet,tint} from '../../modelling.js';
import {finish,surface} from '../../surfaces.js';
import {gold,pearl,sides} from '../figure.js';

// Cut on the bias. x, y and z locate the knot under the rotating head,
// followed by the length, half width, spread, drop and reverse colours.
const cuts={
  ninja:    [.342,1.231,-.233,.773,.062,.294,.306,0x69216f,0xdd63ab,0xf4bde2],
  rogue:    [.257,1.261,-.419,.513,.074,.227,.389,0x81225e,0xde4a94,0xffc7cf],
  brawler:  [.021,1.216,-.39,.559,.079,.346,.398,0xaf2824,0xf46028,0xffde8a],
  priest:   [.139,1.336,-.287,.565,.084,.074,.527,pearl,0xffd584,0xb2501e],
  monk:     [.114,1.256,-.369,.488,.063,.09,.445,0xc03514,0xff9214,gold]
};

// The sternum leads the turn. Lift the free end during a sprint while
// shortening the downwards projection to keep the apparent length fixed.
// Each silk keeps the same number and order of vertices through the swing.
export function trailingSilk(m,id,time,walk,motion,light) {
  const cut=cuts[id];
  if(!cut)return;
  const [x,y,z,len,w,span,drop,c,fold,edge]=cut;
  const priest=id==='priest',ninja=id==='ninja';
  const reach=Math.min(1,walk*.75+Math.abs(motion.drag||0)*.43+(motion.release||0)*.26);
  const sway=.045*(motion.stride||0)+.103*((motion.turn||0)-(motion.look||0));
  const n=light?6:11;
  surface(m,finish.cloth,()=>{
    for(const d of sides){
      const k=ninja&&d<0?.692:id==='brawler'&&d>0?.883:1;
      const fall=drop*(1-.48*reach)*(ninja?1+.42*d:1)*k;
      const spread=span*(ninja?d===1?.65:1.14:d)*k;
      const back=Math.sqrt(Math.max(.024,k*k*len*len-fall*fall-spread*spread));
      const points=[];
      for(let j=0;j<=n;j++){
        const t=j/n,p=5.671*t-time*4.32+d*.562;
        const lag=t*sway+.05*Math.sin(p)*t;
        const u=4*t*(1-t);
        const flutter=Math.cos(p)*(.018+.055*reach)*t;
        points.push([(ninja?x:d*x)+spread*t+.032*u*d+lag,y-fall*t+flutter,
          z-back*t-.045*u,.013*u+Math.sin(p+.847)*t*.037]);
      }
      const at=(a,t,bias=0)=>{
        const v=a*2-1;
        const u=t*n,j=Math.min(n-1,Math.floor(u)),h=u-j;
        const l=points[j],r=points[j+1];
        const width=w*v*(.73+.39*Math.sin(t*2.497));
        const notch=(priest?Math.abs(v):-.58*v*d)*.049*t**4;
        return [l[0]+(r[0]-l[0])*h+width,l[1]+(r[1]-l[1])*h+(ninja?.812:.237*d)*width+notch,
          l[2]+(r[2]-l[2])*h+v*(l[3]+(r[3]-l[3])*h)+v*v*.024-bias];
      };
      sheet(m,at,4,n,(a,t)=>a===0||a===1?tint(c,.57):
        tint(a===.5?fold:c,.7+.31*t+.146*Math.sin(t*7.5+1.25*d)));
      const foil=(a,b,y,h,ink,offset=.004)=>sheet(m,(u,v)=>at(a+(b-a)*u,y+h*v,offset),4,2,ink);
      foil(0,1,.882,.046,edge);
      if(priest){
        foil(.414,.586,.487,.31,edge);
        foil(.202,.798,.594,.05,edge,.005);
      }
      if(!light){
        for(const s of [0,.927])sheet(m,(a,t)=>at(s+.073*a,t,.002),1,n,edge);
        foil(0,1,.94,.026,fold);
      }
    }
  });
}
