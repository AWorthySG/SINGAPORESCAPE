import {sheet,piping,tint} from '../modelling.js';
import {surface,finish} from '../surfaces.js';
import {follow,studs} from './regalia.js';
import {bead,brass,gleam,gold,leather,sides,tau} from './figure.js';
import {flower,leaves} from './headwear.js';

function sash(m,sign,c,light,shade,width,drop,top,lift) {
  // A rolled top seam across each strip. The small overlap at the
  // crossing is intentional. Varying the depth avoids a flat X shape.
  const steps=[0,.059,.129,.443,.776,.84,.953,1];
  const tint=[shade,c,c,c,shade,light,shade];
  const point=(a,t)=>{
    const y=Math.max(.26,top-drop*Math.cos(a+sign*1.85)-t*width);
    const puff=.027*Math.sin(Math.PI*t)+.014*Math.sin(t*2*tau)*(1-t*.49);
    return follow(a,y,lift+puff+.013*Math.cos(a*2.125));
  };
  // A continuous folded band gives the silk a long highlight as it turns.
  sheet(m,(u,v)=>{
    const t=v*7,j=Math.min(6,Math.floor(t));
    return point(tau*(u-.5),steps[j]+(t-j)*(steps[j+1]-steps[j]));
  },40,7,(u,v)=>tint[Math.min(6,Math.round(7*v))],true);
}
function buckle(m,side,angle,y,scale=1) {
  // Turn both ends of the raised strap into the armholes, following the
  // quilted silk even where it rolls under the lower curve of the belly.
  const point=(a,s,u=0)=>{
    const height=.511+.182*a+s*.055;
    const lift=.091-.016*a*a-.077*Math.max(0,Math.abs(a)-.743)**2*3.91;
    return follow(a*side,height,lift+u);
  };
  surface(m,finish.leather,()=>{
    const body=(u,v)=>point((u-.5)*2.371,2*v-1,.007*Math.sin(v*3.14159));
    sheet(m,body,34,4,(u,v)=>tint(0x8f3922,.857+.24*v+.121*Math.sin(17*u)),side<0);
    for(const d of sides){
      piping(m,t=>point((t-.5)*2.371,d,.003),28,.0095,0x411c23,5);
      if(!m.coarse)for(let j=-9;j<9;j++){
        if(Math.abs(j*.111-angle)<.22)continue;
        piping(m,t=>point((j+t*.563)*.111,d*.656,.008),2,.0039,0xfab557,4);
      }
    }
  });
  m.group(...follow(angle,y,.105),angle,()=>{
    // A folded keeper, hollow frame and an actual tongue.
    m.block(0,0,-.006,.192,.156,.022,0x541e1f,.009);
    surface(m,finish.metal,()=>{
      for(const d of sides){
        m.block(.079*d,0,.014,.029,.144,.033,0xd67c23,.012);
        m.block(.079*d,.003,.02,.025,.14,.029,gold,.012);
        m.block(0,.062*d,.014,.168,.025,.037,0xd67c23,.012);
        m.block(0,.062*d,.02,.162,.022,.033,d<0?gold:gleam,.011);
      }
      m.rod(-.013,0,.034,.082,0,.042,.01,gleam,7);
      m.rod(.074,-.026,.024,.074,.026,.024,.019,gold,8);
    });
    for(const d of sides){
      m.group(.122*d,0,-.013,d*.201,()=>{
        m.block(0,0,0,.035,.118,.03,0x59251c,.009);
        m.block(0,.002,.008,.027,.11,.028,0xbb5b2d,.008);
        bead(m,0,.014,.02,.009,gleam);
      });
    }
  },scale,0,side*.366);
}
function cowl(m,id,shade,cloth,edge){
  const ranger=id==='ranger',rogue=id==='rogue';
  const depth=ranger?.206:rogue?.161:.185;
  for(const d of sides) {
    // The rolled shoulder lies on the two diagonal folds, picked up at
    // the point of the V. Real underturn at the edges catches rim light.
    const roll=(u,t,lift=0)=>{
      const a=u*2.348,s=Math.sin(u*Math.PI);
      const r=.81+.22*s;
      const drop=(.168+.052*s-.053*Math.cos(a*2.91))*(.69+.31*Math.sin(t*Math.PI));
      const y=.85-depth*Math.exp(-a*1.62)-t*drop*r+.011*Math.sin(8*a-.83*t);
      const pleat=.5+.5*Math.sin(8.175*t+.617*Math.sin(a*3)+.74*d);
      const tube=(.023*pleat+.031*Math.sin(t*Math.PI))*(.791+.237*s);
      return follow(d*a,y,.044+lift+tube-.013*t+.003*d);
    };
    sheet(m,roll,m.coarse?15:26,m.coarse?6:10,(u,t)=>{
      const pigment=t<.09||t>.99?shade:cloth;
      return tint(pigment,.92+.201*Math.sin(t*8.175+.57*Math.sin(u*7)+.67*d)+.085*Math.cos(u*5));
    },d>0);
    piping(m,t=>roll(t,1,.001),27,.011,shade,5);
    piping(m,t=>roll(t,.103,.004),27,.007,edge,5);
    if(!m.coarse&&(ranger||rogue))for(let j=0;j<11;j++)
      piping(m,t=>roll((j+.15+.591*t)/11,.815,.005),3,.004,ranger?gold:0xff9da9,4);
  }
}
function mala(m){
  // Thread the beads on a single loop draped over both shoulders. Each
  // segment follows the local tangent, also in the rear camera.
  const at=a=>{
    const y=.591+.169*Math.sin(a)**2+.018*(1-Math.cos(a));
    return follow(a,y,.057+.022*Math.cos(a)**2+.005*Math.sin(3*a));
  };
  const count=m.coarse?24:30;
  const n=m.coarse?7:11;
  const step=tau/count;
  piping(m,t=>at(t*tau),count,.016,0x5e2221,5);
  surface(m,finish.wood,()=>{
    for(let i=0;i<count;i++){
      const a=i*step;
      const goldBead=i===0||i===count/2||i===4||i===count-4;
      const c=goldBead?gold:i%2?0x8b341b:0xa13e18;
      const radius=(goldBead?.055:.049)*(m.coarse?1.097:1);
      m.group(...at(a),a,()=>{
        m.ellipsoid(0,0,0,radius,radius,radius*.986,c,n,m.coarse?4:7);
        if(goldBead)surface(m,finish.metal,()=>{
          m.rod(-radius*.225,0,0,radius*.225,0,0,radius*1.032,brass,n);
          m.rod(-.006,0,0,.006,0,0,radius*1.065,gleam,n);
        });
        if(!m.coarse)bead(m,-.016,.023,.039,.009,goldBead?gleam:0xe79857);
      });
    }
  });
}
function pleats(m,c,shade) {
  for(const d of sides){
    const fold=(u,v)=>{
      const a=u*1.57;
      const y=.288+.17*a+.096*v+.027*Math.sin(2.574*a-.481);
      return follow(d*a,y,.028+.018*Math.sin(2*a+2.82*v)+.027*Math.sin(v*Math.PI));
    };
    sheet(m,fold,22,7,(u,v)=>tint(c,.842+.217*v+.104*Math.cos(6*v+u)),d<0);
    piping(m,t=>fold(t,.052),22,.009,shade,5);
  }
}

function checks(m){
  const seam=(a,y,k)=>follow(a,y,.02+k);
  const teal=0x137b73,green=0x3ca084,ochre=0xffb743;
  const cloth=(u,v)=>seam(u*tau,.277+.439*v,-.003);
  sheet(m,cloth,48,14,(u,v)=>{
    const row=Math.round(v*14)%4<2,col=Math.round(u*48)%4<2;
    return row?col?green:teal:col?teal:0x115351;
  });
  for(let i=0;i<12;i++){
    const a=(i+.281)*tau/12;
    for(const d of [0,1]){
      if(m.coarse&&d)continue;
      const p=t=>seam(a+d*.089,.279+.432*t,.003);
      piping(m,p,7,d?.004:.006,d?0x72c299:0xecca74,4);
    }
  }
  for(let j=0;j<4;j++){
    const a=j*.111+.302;
    piping(m,t=>seam(t*tau,a,.004),37,.006,j%2===1?ochre:0x8ebd89,4);
  }
  for(const d of sides){
    const line=(t,v)=>follow(d*(.029+t*1.548),.572+.158*Math.min(1,t*1.973)+v*(.102-.047*t),.044);
    sheet(m,line,17,4,(t,v)=>tint(teal,.874+.262*v),d<0);
    piping(m,t=>line(t,.081),17,.009,0x124647);
    piping(m,t=>line(t,.173),17,.006,0xb7debc);
  }
  const patch=(u,v)=>follow(-.526+.418*(u-.5)+v*.049,.482+.211*v+.027*u,.058);
  sheet(m,patch,7,6,(u,v)=>tint(ochre,.835+.167*v));
  for(const j of [0,1]){
    piping(m,t=>patch(j,t),8,.008,0x64311c);
    piping(m,t=>patch(t,j),7,.008,0x703919);
    for(let i=0;i<4;i++){
      piping(m,t=>patch(j?.902:.105,(i+.23+.581*t)/4),2,.005,0xffecbc,4);
      piping(m,t=>patch((i+.23+.581*t)/4,j?.902:.105),2,.005,0xffecbc,4);
    }
  }
}

function workPocket(m,c,shade,thread) {
  const panel=(u,v)=>follow(.512+(u-.5)*.431,.322+v*.15+.016*(2*u-1)**4,.046+.019*Math.sin(u*Math.PI));
  sheet(m,panel,9,5,(u,v)=>tint(c,.772+.241*v));
  for(const d of [0,1])piping(m,t=>panel(d,t),7,.009,shade);
  for(const v of [0,1])piping(m,t=>panel(t,v),7,.009,shade);
  piping(m,t=>panel(t,.909),7,.008,thread);
  for(let i=0;i<5;i++)piping(m,t=>panel((i+.212+t*.576)/5,.116),2,.004,thread,4);
}

const wraps={
  rogue:[0x64125e,0xb63594,0xf283ba],
  ninja:[0x4c1d6e,0x963897,0xff8ddb],
  archer:[0x527a19,0x93b631,0xc4d952],
  ranger:[0x094123,0x257042,0x95ad48],
  dancer:[0x22714e,0x87cd71,0xe1de77],
  monk:[0xde4e0e,0xff9c19,0xffdc4f],
  karung_guni:[0x184954,0x147981,0x65bab1],
  durian_seller:[0x90401f,0xc27533,0xe79542],
  novice:[0x14635a,0x269381,0xffd752]
};
export function silks(m,id,palette) {
  const [shade,cloth,edge]=palette;
  const [dark,main,light]=wraps[id]||[shade,cloth,edge];
  if(id==='monk') {
    sash(m,1,main,light,dark,.203,.148,.633,.022);
    sash(m,1,cloth,light,dark,.158,.163,.496,.028);
    pleats(m,main,dark);
    mala(m);
    return;
  }
  if(id==='durian_seller'||id==='karung_guni'||id==='novice'){
    if(id==='karung_guni') {
      checks(m);
      workPocket(m,main,dark,0xbad1a1);
      buckle(m,1,-.063,.512,.859);
      return;
    }
    sash(m,1,main,light,dark,.163,.154,.611,.023);
    if(id!=='durian_seller'){
      buckle(m,1,-.063,.512,.859);
      m.group(.259,.621,.396,.563,()=>{
        m.block(0,0,0,.143,.133,.028,0xf7bc74,.011);
        for(const d of sides)for(const s of sides)m.rod(.055*d,.047*s,.019,.038*d,.032*s,.019,.006,dark,4);
      });
    } else {
      workPocket(m,main,dark,0xffb759);
      m.group(...follow(-.534,.422,.107),-.527,()=>{
        leaves(m,0,0,0,1.294);
        bead(m,0,-.012,.027,.018,gold);
      },1,-.061,-.349);
    }
    return;
  }
  const ranger=id==='ranger',dancer=id==='dancer';
  sash(m,-1,dancer?cloth:main,dancer?0xffb091:light,shade,.15,.117,.584,.024);
  sash(m,1,dancer?cloth:main,dancer?0xffb091:light,shade,.157,.152,.544,.044);
  sash(m,-1,dark,light,shade,.161,.115,.691,.029);
  sash(m,1,main,light,dark,.126,.098,.687,.054);
  if(id==='archer'||ranger||id==='rogue')cowl(m,id,shade,main,light);
  if(id==='archer'||ranger){
    buckle(m,1,ranger?.337:0,ranger?.568:.513,ranger?.839:.96);
    if(ranger)studs(m,0,.659,.525,.057,gold,leather);
  }
  if(id==='ninja'){
    m.group(.217,.56,.458,.432,()=>{
      for(const d of sides)m.group(0,0,0,0,()=>{
        m.ellipsoid(.057*d,.008,0,.061,.053,.024,main,9,5);
        m.ellipsoid(.068*d,0,.012,.034,.031,.017,dark,9,4);
      },1,0,d*.306);
      bead(m,0,0,.019,.056,light);
      bead(m,.012,-.009,.026,.05,main);
    });
  }
  if(dancer){
    flower(m,0,.605,.531,.091,gleam);
    bead(m,0,.611,.571,.031,0xfe7647);
    for(const d of sides) {
      m.group(.217*d,.669,.458,d*.426,()=>leaves(m,0,0,0,.31));
      m.group(.212*d,.413,.407,d*.426,()=>flower(m,0,0,.012,.039,0xffb58d));
    }
  }
}

// These short ties respond to the torso's actual acceleration. Points
// along the string move progressively further than the knot at the top.
export function ties(m,id,time,walk,motion,palette) {
  const tug=motion.release||0,turn=motion.turn||0;
  const swing=Math.sin(time*3.44)*.087+(motion.stride||0)*.373+(motion.drag||0)*.49;
  const wind=.032*walk+.075*tug+.077*Math.abs(motion.drag||0);
  if(id==='monk'||id==='dancer'){
    const monk=id==='monk';
    const x=swing-turn*.271;
    m.group(0,monk?.578:.547,monk?.514:.55,0,()=>{
      if(monk) {
        m.frustum(0,-.09,0,.064,.023,.127,gold,9);
        m.frustum(0,-.037,0,.034,.038,.021,brass,8);
        for(const d of [-1,0,1])m.rod(d*.009,-.06,.026,d*.036,-.148,.044,.006,gleam,4);
        bead(m,0,-.018,0,.034,gleam);
      } else {
        for(let i=0;i<3;i++)studs(m,0,-.065*i,-.018*i,.027-.004*i,gold,brass);
      }
    },1,-.097-wind*2,x);
  }
  if(id==='ninja'||id==='rogue'||id==='dancer'){
    const [shadow,cloth,trim]=palette,ninja=id==='ninja';
    for(const d of sides) {
      const point=(t,s)=>[.028*d+.052*s+.102*t*d+.102*t*t*swing,
        -t*(.208+.049*d)+s*.022*d*t,-.098*t*t+.013*s*t+.017*Math.sin(6*t+time*3)*t+wind*t];
      m.group(ninja?.198:0,id==='dancer'?.598:.531,ninja?.513:.525,ninja?.387:0,()=>{
        for(let j=0;j<5;j++){
          const a=j*.2,b=a+.2;
          m.quad(point(a,-1),point(a,1),point(b,1),point(b,-1),j===4?trim:j===0?shadow:cloth);
          m.rod(...point(a,d),...point(b,d),.007,shadow,4);
        }
      });
    }
  }
}
