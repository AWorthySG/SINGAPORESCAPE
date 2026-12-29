// A-Worthling attendants wear the Merchant colours with the two-button
// front and round hat of the original page portrait.
import {piping,sheet,tint} from '../modelling.js';
import {finish,surface} from '../surfaces.js';
import {bead,brass,gleam,gold,ink,pearl,sides,tau} from './figure.js';
import {fitJacket} from './fitMascot.js';
import {drape} from './drape.js';

const plum=0x64102e,wine=0x9a133c,velvet=0xc01946;
function buttons(m){
  for(let j=0;j<2;j++){
    const height=.348+.147*j;
    m.group(0,height,.367+.027*j,0,()=>{
      m.rod(0,0,-.012,0,0,.017,.052,brass,11);
      m.ellipsoid(0,.002,.014,.047,.044,.023,gold,12,6);
      m.ellipsoid(-.006,.014,.033,.029,.019,.007,gleam,9,4);
      bead(m,-.014,.021,.039,.008,pearl);
    });
  }
}
export function pageCoat(m) {
  const start=m.count;
  m.lathe([[.219,.312,.281,plum],[.247,.348,.313,wine],
    [.381,.401,.367,wine],[.552,.431,.386,plum],[.689,.428,.39,plum,0,.043],
    [.723,.378,.341,plum,0,.078]],m.coarse?15:28,true);
  for(const d of sides){
    const front=(u,v,z=0)=>{
      const a=d*(.199+2.94*u-.035*v);
      const f=Math.max(0,Math.cos(a));
      const gather=Math.min(1,u*17);
      const r=.385+.074*v+.027*Math.sin(v*Math.PI)+.023*(1-gather)*(1-v)
        +.008*Math.sin(12*a+v)*(1-v)+z;
      const base=.198+.109*(1-gather)**2+.03*Math.cos(3*a);
      const top=.79-.145*f**6;
      return [r*Math.sin(a),base+v*(top-base),r*.927*Math.cos(a)];
    };
    const count=m.coarse?15:33;
    sheet(m,front,count,m.coarse?6:10,(u,v)=>tint(velvet,.9+.107*Math.cos(u*9.2)+.067*v),d<0);
    const trim=(u,v)=>front(u,v,.011);
    for(const j of [0,1]){
      piping(m,t=>front(t,j),count,.021,brass);
      piping(m,t=>trim(t,j),count,.014,gold);
      if(!m.coarse)piping(m,t=>front(t,j?.935:.067,.006),count,.006,plum);
    }
    piping(m,t=>front(0,t),11,.022,brass);
    piping(m,t=>trim(0,t),11,.014,gold);
    if(!m.coarse){
      const dart=t=>front(.719-.066*Math.sin(3.14*t),.07+.857*t,.009);
      piping(m,dart,14,.008,plum);
      for(let j=0;j<8;j++)piping(m,t=>dart((j+.53*t)/8),3,.0036,gleam,4);
    }
  }
  surface(m,finish.metal,()=>buttons(m));
  const strap=(u,v)=>{
    const a=Math.PI+(u-.5)*1.167,w=.455+.006*v;
    return [w*Math.sin(a),.382+.061*v+.046*Math.cos(6.283*u),w*.919*Math.cos(a)];
  };
  sheet(m,strap,11,3,plum);
  piping(m,t=>strap(t,.967),12,.007,brass);
  for(const u of [.13,.866])bead(m,...strap(u,.562),.016,gold);
  drape(m,start,'hero');
  fitJacket(m,start);
  const crown=(u,v,z=0)=>{
    const a=u*tau,f=v*1.571,r=Math.cos(f);
    const w=.329+z+.006*Math.cos(6*a)*r;
    return [w*r*Math.sin(a),1.341+.232*Math.sin(f),w*r*Math.cos(a)*.93];
  };
  sheet(m,crown,m.coarse?18:36,m.coarse?6:11,
    (u,v)=>tint(wine,.971+.089*Math.cos(tau*6*u)+.198*v));
  for(let i=0;i<6;i++){
    const at=t=>crown((i+.5)/6,t,.004);
    piping(m,at,12,.011,plum);
    if(!m.coarse)piping(m,t=>crown((i+.5)/6+.007,t,.006),13,.004,brass,5);
  }
  m.lathe([[1.299,.284,.261,ink],[1.311,.318,.297,plum],
    [1.326,.337,.314,brass],[1.347,.341,.318,gold],[1.361,.333,.311,gleam],
    [1.371,.331,.311,plum],[1.38,.311,.296,plum]],m.coarse?17:32,true,true);
  surface(m,finish.metal,()=>{
    m.frustum(0,1.575,0,.081,.059,.035,brass,12);
    m.ellipsoid(0,1.621,0,.076,.077,.074,gold,14,9);
    m.ellipsoid(-.022,1.651,.061,.026,.014,.007,gleam,8,4);
  });
}

export function pageCoin(m){
  surface(m,finish.metal,()=>{
    m.lathe([[-.019,.107,.107,brass],[-.016,.112,.112,gold],
      [.017,.112,.112,brass],[.022,.106,.106,gleam],[.022,.093,.093,gold],
      [.016,.089,.089,brass],[.016,.021,.021,0xfca52a],[.016,0,0]],m.coarse?15:25,true);
    m.frustum(0,-.019,0,.097,.097,.009,gold,16);
    for(const d of sides){
      const r=.046;
      m.block(0,.023,r*d,.106,.009,.014,gleam,.003);
      m.block(d*r,.023,0,.014,.009,.093,gleam,.003);
    }
    m.block(0,.021,0,.067,.012,.067,brass,.005);
    if(!m.coarse)for(let j=0;j<12;j++){
      const a=tau*j/12;
      m.ellipsoid(.078*Math.sin(a),.022,.078*Math.cos(a),.006,.004,.006,gleam,5,3);
    }
  });
}

export function pagePack(m){
  const sea=0x188284,teal=0x135257;
  surface(m,finish.leather,()=>{
    const strap=(u,v)=>{
      const a=u*tau,r=.402+.006*Math.sin(v*Math.PI);
      return [Math.sin(a)*r,.526-.168*Math.sin(a)-.024*Math.cos(a)+.05*(v-.5),Math.cos(a)*r*.938];
    };
    sheet(m,strap,30,3,(u,v)=>tint(sea,.774+.284*v));
    for(const k of [0,1])piping(m,t=>strap(t,k),27,.005,teal);
    m.group(.303,.37,.238,.434,()=>{
      m.block(0,0,0,.23,.209,.131,teal,.032);
      m.block(0,.043,.041,.249,.134,.093,sea,.031);
      m.curve([[-.102,.046,.076,.006,0x59b9a3],[0,-.011,.087,.008],[.102,.046,.076,.006]],5);
      m.rod(0,.014,.074,0,.014,.093,.041,brass,10);
      m.ellipsoid(0,.014,.098,.033,.034,.015,gold,9,6);
      bead(m,0,.017,.109,.013,gleam);
    });
  });
}
