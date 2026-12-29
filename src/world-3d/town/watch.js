// The watch colours and the number of petals on a brooch identify a port.
// Roll the brass over the helmet rim so the inside is finished too.
import {finish,surface} from '../../preview-3d/surfaces.js';
import {bead,brass,gold,gleam,ink,rigid,sides,silver,steel,tau} from '../../preview-3d/models/figure.js';
import {piping,sheet} from '../../preview-3d/modelling.js';
import {badgePin,colours} from './headpieces.js';
import {shade} from '../creatures/shapes.js';

export function morion(m,s){
  const {cloth,trim}=s;
  const [,inlay]=colours(s);
  const n=m.coarse?22:44,w=m.coarse?8:15;
  const metal=shade(silver,.892);
  const dome=(a,v,o=0)=>{
    const t=v*1.568,x=Math.sin(a),z=Math.cos(a);
    const r=Math.cos(t)*.464+o;
    return [r*x,1.316+.315*Math.sin(t)+.011*x*x*(1-v),.857*r*z];
  };
  surface(m,finish.metal,()=>{
    sheet(m,(u,v)=>dome(tau*u,v),n,w,(u,v)=>shade(metal,
      .823+.245*v+.074*Math.cos(25.13274*u)*Math.sin(3.14*v)));
    for(let i=0;i<4;i++){
      const k=tau*i/4;
      const rib=(u,v,off=0)=>dome(k+(u-.5)*(.328+.238*v*v),v*.927,
        .008+.011*Math.sin(u*Math.PI)+off);
      sheet(m,rib,m.coarse?3:7,w,(u,v)=>shade(cloth,.756+.331*Math.sin(u*Math.PI)+.094*v));
      for(const d of sides)piping(m,v=>rib(d>0?.968:.032,v,.002),w,m.coarse?.011:.007,gold,5);
      if(!m.coarse){
        piping(m,v=>rib(.5,v,.004),w,.0042,shade(cloth,1.293),4);
        for(const v of [.22,.604])bead(m,...rib(.5,v,.003),.016,gold);
      }
    }
    const lip=(u,v,o=0)=>{
      const a=u*tau,b=Math.cos(a),x=Math.sin(a),t=1-v;
      const r=.47+.018*t+.01*t**4+o,peak=Math.max(0,b)**4;
      return [x*r,1.257+.091*v+.019*x*x-.018*peak*t,.858*r*b+.062*t*peak];
    };
    sheet(m,lip,n,4,(_u,v)=>v<.56?0xd08232:0xf5b950);
    for(const v of [0,1])piping(m,t=>lip(t,v,.004),n,.011,v?gleam:brass,5);
    if(!m.coarse){
      sheet(m,(u,v)=>lip(u,.265+.416*v,.003),n,3,trim);
      for(let j=1;j<22;j++)bead(m,...lip(j/22,.452,.006),.009,gleam);
      sheet(m,(u,v)=>{
        const [x,y,z]=lip(u,0);
        return [x*(1-.16*v),y+.024*v,z*(1-.271*v)];
      },n,3,0x51302c,true);
      for(const d of sides)m.group(...lip(.25*d,.087),1.571*d,()=>{
        m.ellipsoid(0,0,0,.052,.056,.021,brass,13,5);
        bead(m,0,0,.018,.031,gold);
        bead(m,0,.004,.038,.018,inlay);
      });
    }
    m.group(0,1.341,.432,0,()=>badgePin(m,s,.119),1,-.339);
    m.lathe([[1.597,.096,.088,steel],[1.622,.109,.091,brass],[1.636,.106,.093,gold],
      [1.644,.086,.074,gleam],[1.67,.067,.063,brass],[1.69,.061,.057,trim],
      [1.697,.071,.067,gold],[1.713,.068,.06,brass],[1.717,0,0,ink]],13,true);
  });
}

function feather(m,s){
  const [petals]=colours(s);
  const village=s.id.startsWith('watch_village_'),base=s.trim;
  const d=village?1:-1;
  // The notches follow the barbs. Give the tip its own curve and keep
  // the far face on the same edge as the near one.
  const n=m.coarse?13:32,r=m.coarse?3:8;
  const vane=(t,k,face=1)=>{
    const inner=Math.sin(Math.PI*t),f=Math.sqrt(Math.max(0,inner));
    const notch=Math.cos(50.26548*t+.59)+.5*Math.sin(88*t+petals);
    const a=t+.092*f*Math.abs(k);
    const rib=(1-.091*Math.abs(k)**4*notch);
    const h=k*(.094+.035*t)*f*rib;
    const reach=.454+.032*petals;
    return [d*(reach*(.636*a+.39*a*a)+.153*h),.014+.294*Math.sin(a*2.933)-.247*a*a+.018*inner+h,
      -.024-(village?.483:.429)*a-.062*a*a+.051*f+.614*h*inner
      +(1-k*k)*(.034*f+.009*face)+.16*face*Math.abs(h)*(1-Math.abs(k))];
  };
  surface(m,finish.feather,()=>{
    for(const z of sides){
      const dye=shade(base,z<0?.83:1.03);
      sheet(m,(t,u)=>vane(t,2*u-1,z),n,r,(t,u)=>shade(dye,
        .726+.271*u+.28*t+.071*Math.cos(81*t-9*Math.abs(u-.5))),z*d<0);
    }
    if(!m.coarse)for(const k of sides)for(let j=1;j<=12;j++){
      const a=j*.0705;
      piping(m,t=>vane(a+.044*t,k*t*.961),5,t=>.0056*(1-t*.876),shade(base,j%3===0?1.356:1.154),4);
    }
    piping(m,t=>vane(t,0),n,t=>.011*(1-t)+.0018,shade(base,1.431),5);
    m.rod(0,-.026,0,0,.033,-.028,.033,brass,6);
  });
}
export function plume(m,s,p){
  const {t,step,walk,hit,hurt}=p;
  const bend=.031*Math.sin(3.41*t)+.068*step+.163*hit-.147*hurt;
  m.group(0,1.701,0,-.067*step,()=>rigid(m,'plume/'+s.id,g=>feather(g,s),m.coarse),
    1,-.139*walk+bend,.051*step);
}
