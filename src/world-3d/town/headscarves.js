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
  sheet(m,flap,8,11,(u,v)=>v>.883||u===0?border:shade(c,.919+.128*Math.sin(u*tau)),d>0);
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
    const ripple=.017*Math.cos(10*a+4*v)*drop/.41;
    const rad=Math.sqrt(Math.max(.001,1-(Math.max(0,y-1.125)/.46)**2));
    return [sin*(.464*rad-.153*drop+ripple),y,
      Math.cos(a)*(.418*rad-.165*drop+ripple)-.028+.035*front+.019*Math.sin(3*a)*(1-v)];
  };
  sheet(m,dome,36,12,(_,v)=>v<.18?shade(c,.891):c);
  piping(m,t=>dome(t,0),38,.016,dark,6);
  for(const a of sides) {
    const x=.426*a;
    m.curve([[.012*a,1.346,.341,.021,dark],[.202*a,1.313,.31,.027],
      [.349*a,1.238,.215,.044],[x,1.121,.094,.058],
      [.406*a,.967,.123,.064],[.329*a,.86,.151,.073],[.215*a,.819,.204,.052,c]],9);
    const seam=[[.005*a,1.368,.358,.008,border],[.192*a,1.341,.33,.011],
      [.358*a,1.255,.242,.016],[x,1.128,.155,.017],[.408*a,1.01,.179,.014],
      [.355*a,.906,.202,.012],[.233*a,.859,.251,.007]];
    m.curve(seam,7);
    if(!hat)for(let j=0;j<4;j++){
      const u=.601+.087*j;
      m.curve([[.321*a,1.296-.036*j,.282-.038*j,.002,c],
        [.414*a,1.291-.047*j,.12-.071*j,.014,border],
        [.409*a,1.213-.051*j,-.079-.072*j,.012,c],
        [.377*a*u,1.129-.058*j,-.334,.003,dark]],5);
    }
  }
  // Two falling folds and a crossed collar. Fold lines remain continuous
  // around the nape instead of ending at the front portrait silhouette.
  const shawl=(u,v)=>{
    const a=tau*u,h=Math.sin(a),z=Math.cos(a);
    const f=.866-.151*v-.047*h*d+.025*Math.cos(2*a);
    return [h*(.363+.053*v),f-.079*Math.max(0,z)*Math.sin(v*Math.PI),z*(.279+.054*v)-.025];
  };
  sheet(m,shawl,24,6,(u,v)=>v>.98?border:v<.19?dark:c,true);
  piping(m,t=>shawl(t,.633),22,.011,border,6);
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
