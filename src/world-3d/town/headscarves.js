import {piping,sheet} from '../../preview-3d/modelling.js';
import {bead,gold,pearl,sides,tau} from '../../preview-3d/models/figure.js';
import {shade} from '../creatures/shapes.js';
import {features} from './features.js';

function end(m,d,c,border,wide) {
  const flap=(u,v)=>{
    const r=u-.5;
    const x=d*(.249+.134*v+.14*r+.012*Math.sin(v*6.43));
    const z=-.103-.049*r+.139*Math.cos(v*3.01)-.031*Math.sin(tau*u);
    const y=1.015-v*(wide?.582:.482)-.062*r*v;
    return [x,y,z];
  };
  sheet(m,flap,m.coarse?5:8,m.coarse?6:11,(u,v)=>v>.883||u===0?border:shade(c,.919+.128*Math.sin(u*tau)),d>0);
  piping(m,t=>flap(.94,t),9,.008,border,5);
  piping(m,t=>flap(t,.923),8,.007,c,5);
}
export function headscarf(m,s) {
  const {id,cap,trim}=s;
  const c=id==='tanjung_pinang_guide'?0x914e92:id==='pekanbaru_shop'?0xd78420:trim;
  const dark=shade(c,.662),border=shade(c,1.267);
  const d=features(id).hand;
  const q=id==='george_town_shop',r=id==='tanjung_pinang_hawker';
  const apron=id==='johor_bahru_hawker',hat=cap==='sunhat';
  // Flow around the back of the head, with the front cut high at the
  // brow and the cloth falling in shallow pleats down to the shoulders.
  const dome=(u,v)=>{
    const a=u*tau,front=Math.max(0,Math.cos(a)),sin=Math.sin(a);
    const low=.773+.597*Math.pow(front,2.78);
    const y=low+(1.585-low)*Math.sin(v*Math.PI*.5);
    const drop=Math.max(0,1.087-y);
    const gather=Math.sin(a*9.41+v*3.44)+.361*Math.cos(a*15.783-v*5.33);
    const ripple=.022*Math.cos(10*a+4*v)*drop/.41+
      .0097*gather*(1-front**3)*Math.sin((.281+.719*v)*Math.PI);
    const rad=Math.sqrt(Math.max(.001,1-(Math.max(0,y-1.125)/.46)**2));
    return [sin*(.464*rad-.153*drop+ripple),y,
      Math.cos(a)*(.418*rad-.165*drop+ripple)-.028+.035*front+.019*Math.sin(3*a)*(1-v)];
  };
  sheet(m,dome,m.coarse?22:56,m.coarse?6:16,(u,v)=>shade(c,
    .928+.157*v+.081*Math.cos(u*9.41*tau+v*3.44)*(1-v)));
  piping(m,t=>dome(t,0),m.coarse?22:56,.013,dark,5);
  // A turned face binding in three folds. Ease each panel to its own
  // temple rather than continuing the round top across the forehead.
  for(const sign of sides){
    const edge=(t,v,r=0)=>{
      const [x,y,z]=dome(sign*t*.318,.012+.107*v);
      const flare=Math.sin(v*Math.PI);
      const k=.009+.009*flare+r;
      return [x+sign*k*Math.sin(t*1.961),y+.006*flare,z+k*Math.cos(t*1.961)];
    };
    sheet(m,edge,m.coarse?12:23,m.coarse?3:5,(u,v)=>shade(c,1.114-.206*v+.079*Math.sin(10*v)),sign<0);
    piping(m,t=>edge(t,.234,.002),m.coarse?12:24,.0068,border,5);
    if(!m.coarse)for(let i=1;i<13;i++)piping(m,t=>edge((i+t*.641)/13,.67,.004),2,.0037,
      r||apron?pearl:shade(border,1.17),4);
  }
  for(const a of sides) {
    const x=.426*a;
    m.curve([[.012*a,1.346,.341,.021,dark],[.202*a,1.313,.31,.027],
      [.349*a,1.238,.215,.044],[x,1.121,.094,.058],
      [.406*a,.967,.123,.064],[.329*a,.86,.151,.073],[.215*a,.819,.204,.052,c]],9);
    const seam=[[.005*a,1.35,.343,.008,border],[.192*a,1.341,.33,.011],
      [.358*a,1.255,.242,.016],[x,1.128,.155,.017],[.408*a,1.01,.179,.014],
      [.355*a,.906,.202,.012],[.233*a,.859,.251,.007]];
    m.curve(seam,7);
    if(!hat&&!m.coarse)for(let j=0;j<3;j++){
      const f=t=>dome(a*(.123+.052*j+.235*t),.137+.049*j+.161*Math.sin(t*Math.PI));
      piping(m,t=>f(t),17,t=>.001+.009*Math.sin(t*Math.PI),j===1?shade(c,.794):shade(c,1.126),5);
    }
  }
  // Two falling folds and a crossed collar. Fold lines remain continuous
  // around the nape instead of ending at the front portrait silhouette.
  const shawl=(u,v)=>{
    const a=tau*u,h=Math.sin(a),z=Math.cos(a);
    const f=.866-.151*v-.047*h*d+.025*Math.cos(2*a);
    const swell=.019*Math.sin(11*v+2.371*h);
    return [h*(.363+.053*v+swell),f-.079*Math.max(0,z)*Math.sin(v*Math.PI),z*(.279+.054*v+swell)-.025];
  };
  sheet(m,shawl,m.coarse?16:28,m.coarse?6:11,(u,v)=>v>.98?border:v<.12?dark:shade(c,.983+.121*Math.sin(11*v+2.371*Math.sin(tau*u))),true);
  piping(m,t=>shawl(t,.633),m.coarse?12:22,.011,border,6);
  for(let j=0;j<2;j++)m.curve([[.389*d,.966-.047*j,.121,.009,c],
    [.31*d,.813-.039*j,.23,.051,shade(c,.911)],
    [.107*d,.76-.051*j,.317,.043,c],[-.124*d,.743-.061*j,.303,.042,border],
    [-.301*d,.661-.043*j,.184,.019,c]],7);
  const pin=q?0xffdea7:r?0xb1d8eb:apron?0xffc279:pearl;
  for(let j=0;j<5;j++){
    const a=j*tau/5;
    bead(m,.338*d+.032*Math.cos(a),.948+.032*Math.sin(a),.219,.022,pin);
  }
  bead(m,.338*d,.948,.233,.019,gold);
  end(m,q||hat?-d:d,c,border,r||hat);
}
