import {surface,finish} from '../../preview-3d/surfaces.js';
import {sheet,piping} from '../../preview-3d/modelling.js';
import {bead,brass,gleam,gold,ink,pearl,sides,tau} from '../../preview-3d/models/figure.js';
import {shade} from '../creatures/shapes.js';

export function cane(m,r){
  surface(m,finish.cane,()=>{
    const rim=(a,v,w=0)=>{
      const flare=.755+.285*v-.046*v**2;
      const b=r*flare+w;
      return [b*Math.sin(a),-.09+.183*v,b*Math.cos(a)];
    };
    const dark=0x934926;
    sheet(m,(u,v)=>rim(u*tau,v,-.006),28,4,dark);
    for(let k=0;k<16;k++){
      const a=k*tau/16;
      piping(m,t=>rim(a,t),4,t=>.011+.002*t,0xe4ab5b,6);
    }
    for(let j=0;j<7;j++){
      const at=(u,v)=>{
        const a=u*tau,q=(j+.083+.817*v)/7;
        return rim(a,q,.009*Math.cos(a*8+j*Math.PI)+.004);
      };
      const straw=j%2===0?0xd99044:0xf4b352;
      sheet(m,at,64,2,(u,v)=>shade(straw,.829+.192*v+.127*Math.cos(u*tau*8+j*Math.PI)));
    }
    for(const v of [.016,.933,1]){
      piping(m,t=>rim(t*tau,v,.006),32,.011,v<1?0xa65928:0xffc573,7);
    }
    m.frustum(0,-.084,0,r*.719,r*.762,.014,0x7d3e20,18);
  });
}
export function porcelain(m,s){
  const plum=s.id==='melaka_shop';
  const blue=plum?0x46529b:0x136392;
  surface(m,finish.glaze,()=>{
    m.lathe([[-.149,.081,.081,blue],[-.14,.094,.094,pearl],[-.121,.095,.095,0xb6d8f5],
      [-.114,.112,.112,blue],[-.106,.118,.118,0x81bddd],[-.084,.144,.144,pearl],
      [-.051,.167,.167,0xeaf9ff],[.008,.182,.182,pearl],[.037,.178,.178,0xe4effd],
      [.076,.154,.154,pearl],[.093,.131,.131,blue],[.102,.109,.109,pearl],
      [.123,.077,.077,0xd3e4f5],[.149,.073,.073,pearl],[.17,.078,.078,0xc1d7f6],
      [.183,.09,.09,blue],[.197,.091,.091,0x6890cd],[.201,.079,.079,pearl],
      [.186,.067,.067,blue],[.13,.065,.065,ink],[.117,0,0]],27,true,true);
    for(let i=0;i<5;i++)m.group(0,0,0,tau*i/5,()=>{
      const stem=t=>[-.077+.132*t,-.084+.151*t,.137+.042*Math.sin(Math.PI*t)];
      piping(m,stem,9,.005,blue,5);
      for(let j=0;j<5;j++)m.group(.004,.013,.181,0,()=>{
        m.ellipsoid(0,.033,0,.018,.031,.009,blue,8,4);
      },1,0,j*tau/5);
      bead(m,.003,.013,.189,.014,plum?0xe89d6b:gold);
      m.group(-.043,-.05,.169,-.21,()=>{
        m.ellipsoid(0,0,0,.021,.041,.008,blue,8,4);
      },1,-.251,.931);
    });
  });
}
export function silks(m,s){
  const k=s.trade,net=k==='net',batik=k==='batik';
  const base=batik?0x0f7d70:net?0x24767a:0x962333;
  const at=(u,v,w=0)=>{
    const x=(u-.5)*(net?.493:batik?.554:.485);
    const edge=.019*Math.cos(18*u)+.007*Math.sin(38*u+3*v);
    return [x+.024*(1-v)*Math.sin(3*v),-.178+.367*v+.031*x-.028*Math.sin(Math.PI*u),
      .022+w+(1.218-v*.697)*edge+.046*x];
  };
  const sizes=net?7:batik?5:6;
  if(!net){
    sheet(m,(u,v)=>at(u,v,-.027),23,8,shade(base,.691),true);
    sheet(m,at,29,9,(u,v)=>shade(base,.966+.115*Math.sin(tau*3*u+.324*v)));
    for(const d of [0,1]){
      sheet(m,(t,v)=>at(t,d,-v*.028),23,2,base,d===1);
      sheet(m,(t,v)=>at(d,t,-v*.028),6,2,base,d===0);
      piping(m,t=>at(d,t,.004),6,.009,gold,5);
      for(const v of [.013,.043])piping(m,t=>at(t,d===0?v:1-v,.006),24,.005,0xffc451,5);
    }
    for(let i=0;i<sizes;i++)for(let j=0;j<3;j++){
      const a=(i+.484)/sizes,b=.212+j*.271;
      const scale=batik?.068:.05;
      for(let l=0;l<2;l++){
        const col=l?(j%2?base:0x8a2632):gold;
        sheet(m,(u,v)=>{
          const t=u*tau,r=(l?.51:1)*scale*v*(1+.256*Math.cos(4*t));
          return at(a+Math.sin(t)*r,b+Math.cos(t)*r*1.217,.007+.004*l);
        },12,2,col);
      }
    }
  }else{
    for(let i=0;i<8;i++){
      const a=i/7;
      piping(m,t=>at(t,a),23,i===0||i===7?.012:.006,0xe6db9d,5);
      piping(m,t=>at(a,t),8,.006,0xb8c996,5);
      for(let j=0;j<8;j++)bead(m,...at(a,j/7),.008,0xffdb62);
      if(!(i%2))m.ellipsoid(...at(a,1),.023,.042,.023,pearl,9,6);
    }
  }
  for(let i=0;i<11;i++){
    const a=(i+.5)/11;
    const [x,y,z]=at(a,0);
    m.sweep([[x,y,z,.005,gold],[x,y-.023,z+.011,.007,brass],[x+.014,y-.048,z+.024,.013,
      i%2?gleam:gold],[x+.015,y-.057,z+.026,.001]],6);
  }
}
export function goods(m,s) {
  if(!s.skin)return false;
  if(m.coarse){
    if(s.trade!=='net')return false;
    for(let j=-3;j<=3;j++){
      m.rod(-.249,j*.056,.017,.249,j*.056,.017,.008,0xffd382,4);
      m.rod(j*.083,-.168,.015,j*.083,.168,.015,.008,0xccd6a1,4);
      if(j%2)bead(m,j*.083,.174,.014,.031,pearl);
    }
    return true;
  }
  if(s.trade==='vase')porcelain(m,s);
  else if(s.trade==='batik'||s.trade==='net'||s.trade==='cloth')silks(m,s);
  else return false;
  return true;
}
