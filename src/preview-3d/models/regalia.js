import { sheet,piping as welting,tint } from '../modelling.js';
import {finish,surface} from '../surfaces.js';
import {faulds} from './armourDetail.js';
import {bead,gold,brass,gleam,ink,leather,pearl,sides,silver,steel,stroke} from './figure.js';

// Screen-facing ornamentation is avoided. Every part has an edge and a
// return so the player can orbit through a three-quarter or side view.
const radii=[[.212,.264,.259],[.26,.321,.285],[.333,.385,.336],[.435,.437,.393],
  [.485,.44,.4],[.66,.474,.422],[.738,.476,.427],[.836,.47,.419]];
export function follow(a,y,offset=.007){
  const i=y>=.836?radii.length-1:Math.max(1,radii.findIndex(p=>p[0]>=y));
  const [h,w,d]=radii[i-1],[v,r,z]=radii[i],t=(y-h)/(v-h);
  return [Math.sin(a)*(w+(r-w)*t+offset),y,Math.cos(a)*(d+(z-d)*t+offset)];
}
export function studs(m,x,y,z,h,c=gold,shade=brass) {
  m.rod(x,y,z-.008,x,y,z+.01,h*1.18,shade,10);
  m.ellipsoid(x,y,z+.013,h,h,.02,c,10,5);
  bead(m,x-h*.279,y+h*.33,z+.028,h*.29,gleam);
}
function piping(m,d,pts,c,r=.013,outline=ink) {
  const p=pts.map(([a,y,z])=>follow(a*d,y,z));
  if(outline)stroke(m,p,r+.0065,outline,6);
  stroke(m,p.map(([x,y,z])=>[x,y,z+.008]),r,c,6);
}
function escutcheon(m,c,trim) {
  const base=[[0,.115],[.115,.067],[.087,-.043],[0,-.115],[-.087,-.043],[-.115,.067]];
  const p=(i,s,z)=>[base[i%6][0]*s,base[i%6][1]*s,z];
  for(let i=0;i<6;i++){
    const strip=(a,b,y,z,col)=>m.quad(p(i,a,y),p(i+1,a,y),p(i+1,b,z),p(i,b,z),col);
    strip(.98,1.07,-.036,.002,brass);
    strip(1.07,.997,.002,.016,i>3?gleam:trim);
    strip(1,.692,.017,.017,trim);
    strip(.692,.617,.017,.007,brass);
    m.tri(p(i,.617,.007),p(i+1,.617,.007),[0,.018,.034],i<=1?c:0x187cc5);
  }
  m.tri([-.049,.044,.02],[0,.068,.014],[.025,.022,.028],0x78d7ff);
}
function palisade(m,dark,cloth,edge) {
  // Each lath is wider than the one below. Raised lower edges catch a
  // fine line of light and separate the rows of lacquer at distance.
  for(let i=0;i<3;i++) {
    const y=.327+.132*i,r=.421+(i===0?0:i===1?.038:.064);
    m.lathe([[y-.009,r-.022,r*.912-.022,ink,0,.038],
      [y+.01,r+.008,r*.91+.008,dark,0,.038],[y+.029,r+.008,r*.91+.008,cloth,0,.038],
      [y+.097,r+.008,r*.91+.008,edge,0,.044],[y+.104,r+.005,r*.91+.005,cloth,0,.044],
      [y+.133,r,r*.91,dark,0,.044],[y+.15,r-.013,r*.91-.008]],26,true);
    for(const d of sides)for(const b of sides) {
      const a=d*.653+(b<0?Math.PI:0);
      m.group((r+.01)*Math.sin(a),y+.054,(r*.91+.009)*Math.cos(a),a,()=>{
        studs(m,0,0,0,.034,edge,dark);
      });
    }
  }
}
function protection(m,id,[dark,main,edge]) {
  const samurai=id==='samurai',heavy=id==='juggernaut';
  const shadow=heavy?0x242b3f:samurai?0x6d1c27:0x481e1e;
  const c=heavy?0x7c8eae:samurai?0xe52f22:0xa25d31;
  const glint=heavy?0xd9e8ff:samurai?gold:0xeb9c4f;
  palisade(m,shadow,c,glint);
  if(samurai){
    for(const d of sides)for(let j=0;j<3;j++){
      const y=.339+j*.133;
      for(const u of sides) {
        const a=.902*d+.073*u;
        const v=1-j;
        const x=(.469-.032*v)*Math.sin(a),z=(.438-.024*v)*Math.cos(a);
        m.rod(x,y,z,x-.024*d,y+.084,z+.021,.011,0xffc15c,6);
      }
    }
    // Contrasting silk ties thread successive lames in pairs. The
    // crossing points sit on the outside of the lacquered plate.
    for(const d of sides)for(let k=0;k<3;k++){
      const a=d*(.191+k*.313);
      for(let j=0;j<2;j++){
        const h=.407+j*.132,rad=j?.477:.453;
        for(const sign of sides){
          const line=t=>{
            const b=a+.098*(t-.5)*sign,r=rad+.031*t+.008*Math.sin(t*Math.PI);
            return [Math.sin(b)*r,h+t*.13,Math.cos(b)*r*.947];
          };
          welting(m,line,5,.0093,sign>0?0xe78e36:0xffd678,5);
          bead(m,...line(.043),.0131,brass);
        }
      }
    }
    for(const d of sides)for(let k=0;k<3;k++){
      const a=d*(.14+.31*k);
      m.group(.312*Math.sin(a),.278,.33*Math.cos(a),a,()=>{
        m.block(0,0,0,.106,.123,.024,shadow,.009);
        m.block(0,.003,.013,.084,.113,.013,main,.004);
        m.box(0,-.03,.021,.083,.009,.007,edge);
      },1,-.238);
    }
  }
  if(heavy) {
    for(const d of sides){
      const line=[[.979,.785,.016],[.56,.729,.024],[.213,.659,.03],[0,.615,.037]];
      piping(m,d,line,0xbdcce1,.019,shadow);
      for(const i of [0,1])piping(m,d,[[.62,.548-i*.131,.028],[.303,.497-i*.131,.04],[0,.462-i*.131,.061]],steel,.011,shadow);
    }
    m.group(0,.535,.474,0,()=>{
      // A forged keel with a locking pin and a steel edge at each side.
      const rib=(u,v)=>{
        const w=(u-.5)*2;
        return [(.042+.048*v)*w,-.136+.258*v,.027-.034*Math.abs(w)-.061*(1-v)**2];
      };
      sheet(m,rib,6,7,(u,v)=>u===.5?silver:v===0?ink:tint(steel,1+.416*u));
      for(const d of [0,1])welting(m,t=>rib(d,t),8,.0078,silver);
      studs(m,0,.052,.035,.031,silver,ink);
    });
  } else if(!samurai){
    m.lathe([[.706,.49,.454,dark,0,.045],[.741,.496,.458,glint,0,.049],
      [.762,.486,.451,dark,0,.052],[.779,.473,.422]],24);
  }
}
// A single red breastplate folds along the centre. Its folded lower
// rim forms the point in the painted tabard, with a separate lining.
function redCuirass(m,shade,cloth) {
  const form=(u,v,z=0)=>{
    const a=(u-.5)*3.08,c=Math.cos(a),s=Math.sin(a);
    const line=Math.sqrt(s*s+.003),peak=1-line;
    const h=.225+.126*line+.433*v+.032*peak*v;
    const w=.346+.073*line+(.105-.078*line)*v+.04*Math.sin(v*Math.PI)+z;
    return [s*w,h,c*(w*.931+.018+.04*peak**4)+.014];
  };
  sheet(m,form,32,10,(u,v)=>v===0?ink:v<.21?shade:tint(cloth,.971+.197*v-.151*Math.abs(u-.5)));
  for(const v of [0,1]){
    sheet(m,(u,t)=>form(u,v,-.083*t),32,1,shade);
    welting(m,t=>form(t,v),28,.014,ink);
    welting(m,t=>form(t,v,.013),28,.008,v?silver:0xec6e45);
  }
  // The small steel pauldrons in the painting fold around the shoulder.
  // They attach to leather tongues and overlap a sliding lower plate.
  for(const d of sides){
    surface(m,finish.leather,()=>{
      const strap=(u,v)=>form(.5+d*(.201+.084*u-.055*v),.292+.674*v,.012);
      sheet(m,strap,4,11,(u,v)=>u===0||u===1?0x341e28:v<.2?0x763523:0x994528,d<0);
      for(const u of [.1,.9])welting(m,v=>strap(u,v),10,.004,0xd7814e);
      m.group(...strap(.5,.185),.492*d,()=>studs(m,0,0,.006,.019,gold));
    });
    m.group(.347*d,.699,.23,d*.726,()=>{
      for(let j=0;j<2;j++){
        const panel=(u,v,h=0)=>{
          const a=-.74+u*2.17,crest=Math.sin(Math.PI*u);
          const x=.233*Math.sin(a),y=.072+.121*v-.103*(1-j)-.071*(1-v)*crest;
          const z=.196*Math.cos(a)-.041*v*v+.026*crest+.023*j+h;
          return [d*x,y-.029*u-.061*(v-.44)*(v-.44)-.022,z];
        };
        const edge=(u,v,h=0)=>panel(u,v,h);
        sheet(m,panel,16,5,(u,v)=>v===0||u===1?0x394563:tint(j?0xadbcd7:0x7191b9,.925+.136*v+.052*Math.cos(11*u)),d<0);
        for(const v of [0,1])sheet(m,(u,w)=>panel(u,v,-w*.033),16,1,0x343553);
        for(const u of [0,1])sheet(m,(v,w)=>panel(u,v,-w*.033),5,1,0x343553);
        welting(m,u=>edge(u,.01,.004),16,.011,0x262237);
        welting(m,u=>edge(u,.115,.005),16,.0075,j?0xe4eef7:0xb1c6dc);
        welting(m,v=>edge(.019,v,.003),7,.007,steel);
        if(j){
          // A rolled cap closes the front edge over the existing spaulder.
          sheet(m,(u,v)=>{
            const [x,y,z]=panel(u,1);
            return [x*(1-.18*v),y+.026*Math.sin(v*3.38)-.071*v,z-v*.245];
          },16,5,(u,v)=>v>.8?0x2c3351:tint(silver,1-.293*v),d<0);
          welting(m,u=>panel(u,.985,.002),16,.007,silver);
        }
        for(const u of j?[.17,.715]:[.52]){
          m.group(...panel(u,.422,.004),d*(u*2.17-.74),()=>studs(m,0,0,0,.021,0xacc9df,0x3d4666));
        }
      }
    },.9,-.079,d*-.087);
    // Two ridges and a tucked waist follow the breastplate all the
    // way around the belly. Leave the two gold fasteners clear.
    for(const slide of [0,.029])welting(m,v=>form(.5+d*(slide+.249-.196*v+.031*Math.sin(v*3.14)),
      .121+.688*v,.006),15,slide?.0037:.007,slide?0xf36a4b:0x832130);
    const guard=(u,v)=>form(.5+d*(.008+.377*u),.061+.114*v+.047*Math.sin(u*3),.009+.013*(1-v));
    sheet(m,guard,15,3,(u,v)=>v===0?0x561126:tint(0x9e1426,.83+.2*v),d<0);
    welting(m,u=>guard(u,.214),15,.0044,0xeaa54e);
  }
  for(const v of [.342,.703]){
    const [x,y,z]=form(.5,v,.009);
    m.group(x,y,z,0,()=>{
      m.rod(0,0,-.018,0,0,.012,.061,0x571631,14);
      m.rod(0,0,.004,0,0,.023,.052,0xb67027,14);
      m.ellipsoid(0,0,.021,.044,.046,.016,gold,14,6);
      m.rod(0,-.005,.037,0,-.005,.041,.012,0x9c421e,8);
      m.ellipsoid(-.015,.014,.035,.012,.006,.003,gleam,6,4);
    },.884,-.16);
  }
}

// An outward breastbone tapers into two swept side plates. The light
// rolls off the two halves differently as the wearer turns. The stamp
// sits just under the gorget rather than sharing its flat plane.
function breastplate(m,id,shade,cloth,edge) {
  const knight=id==='knight',arena=id==='gladiator';
  for(const d of sides) {
    const panel=(u,v,lift=0)=>{
      const a=d*(1.386*u+.018*v);
      const y=.378+.069*u+v*(.282+.066*u)+.082*u*u;
      const ridge=.049*Math.exp(-6.68*u);
      const bow=Math.sin(Math.PI*u)*Math.sin(Math.PI*v);
      return follow(a,y,ridge+.01+.039*bow-.028*u**7+lift);
    };
    sheet(m,panel,17,10,(u,v)=>u===0||v===1?shade:
      tint(cloth,.879+.244*v+.097*Math.sin(u*8.4)),d<0);
    const score=(t,k=0)=>{
      const h=arena?1.02:knight?.78:.604;
      const v=.153+(h-.414)*t+.091*Math.sin(3.14*t);
      return panel(.131+.694*t,v+k,.007);
    };
    welting(m,t=>score(t),14,.011,shade,6);
    welting(m,t=>score(t,.044),14,.0068,edge,5);
    if(!m.coarse)for(let j=0;j<3;j++){
      const plume=(t,s)=>{
        const u=.183+.099*j+t*(.278-.045*j);
        return panel(u,.365+.097*j+.152*t+.092*s*Math.sin(.94*Math.PI*t),.008);
      };
      if(knight)sheet(m,plume,7,3,(u,v)=>v<.49?edge:gleam,d<0);
      else if(arena){
        const [x,y,z]=panel(.227+.193*j,.257+.149*j,.017);
        m.ellipsoid(x,y,z,.022,.022,.016,gold,7,5);
      }else welting(m,t=>plume(t,.41),8,.008,silver,5);
    }
  }
}
function cuirass(m,id,[shade,cloth,edge]) {
  if(id==='swordsman')return redCuirass(m,shade,cloth);
  const knight=id==='knight',arena=id==='gladiator';
  const trim=arena?gold:edge;
  if(!m.coarse)faulds(m,cloth,shade,trim);
  breastplate(m,id,shade,cloth,trim);
  for(const d of sides){
    piping(m,d,[[1.11,.784,.014],[.867,.752,.017],[.597,.693,.022],[.27,.632,.031],[0,.598,.047]],trim,.021,shade);
    if(knight||arena)piping(m,d,[[1.018,.41,.017],[.692,.429,.029],[.402,.451,.037],[.154,.476,.055]],trim,.009,shade);
    if(!arena&&m.coarse)piping(m,d,[[1.11,.318,.032],[.719,.303,.04],[.362,.264,.063],[0,.227,.091]],trim,.013,shade);
  }
  if(knight)m.group(0,.573,.476,0,()=>escutcheon(m,0x094e9d,gold));
  if(arena){
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5;
      m.group(0,.586,.472,0,()=>m.ellipsoid(0,.103,0,.019,.046,.011,i%2?gold:gleam,8,5),1,0,a);
    }
    studs(m,0,.586,.478,.096,0xef9828,brass);
    studs(m,0,.591,.501,.066,gold,brass);
    bead(m,-.024,.617,.537,.016,gleam);
  }
  if(id==='lancer') {
    const ridge=(t,s)=>[.068*s*Math.sin(t*Math.PI),.409+t*.259,.451+t*.043-.046*Math.abs(s)];
    for(const d of sides){
      sheet(m,(t,s)=>ridge(t,d*s),10,2,d===1?silver:steel,d>0);
      welting(m,t=>ridge(t,d),10,.008,shade,5);
    }
    studs(m,0,.581,.485,.035,gold,shade);
  }
}
function stitch(m,id,[shade,main,edge]) {
  const pirate=id==='corsair',west=id==='pistoler',trade=id==='merchant';
  if(pirate||trade||west) {
    for(const d of sides){
      if(!trade)piping(m,d,[[1.08,.784,.019],[.684,.746,.025],[.364,.694,.025],[0,.626,.026]],edge,.019,shade);
      if(trade){
        piping(m,d,[[1.14,.78,.01],[.76,.74,.028],[.4,.701,.031],[.084,.651,.034],
          [.083,.533,.031],[.095,.426,.034],[.174,.343,.05],[.337,.312,.059],[.599,.346,.048],[.914,.401,.019]],
          gold,.014,shade);
      }
      if(west){
        piping(m,d,[[.723,.744,.024],[.744,.59,.02],[.82,.461,.021],[.92,.388,.019]],0xf49c4a,.02,leather);
        piping(m,d,[[.92,.389,.019],[.667,.348,.013],[.337,.295,.036],[0,.238,.066]],edge,.012,shade);
        for(const j of [0,1,2]) {
          const a=(.823+j*.104)*d;
          m.group(.448*Math.sin(a),.424,.407*Math.cos(a),a,()=>{
            m.frustum(0,0,0,.02,.019,.079,0xf7b85e,7);
            m.frustum(0,.044,0,.019,.01,.029,brass,7);
            m.block(0,-.008,.021,.043,.036,.012,leather,.004);
          },1,0,-.219*d);
        }
      }
      if(pirate){
        piping(m,d,[[.99,.642,.017],[.773,.618,.016],[.52,.581,.025],[.25,.527,.033]],edge,.012,shade);
        piping(m,d,[[.067,.454,.03],[.11,.336,.034],[.241,.289,.047],[.562,.301,.047],[.98,.366,.024]],brass,.014,shade);
        for(const [y,z] of [[.41,.398],[.522,.426]]){
          m.rod(0,y,z+.01,.107*d,y+.008,z,.015,gold,6);
          studs(m,.103*d,y+.008,z+.007,.025,gold,brass);
        }
      }
    }
    if(!pirate)for(const [y,z] of [[.427,.431],[.555,.45]])studs(m,0,y,z,.031,gold,shade);
  } else {
    for(const d of sides){
      piping(m,d,[[.862,.735,.023],[.472,.682,.024],[.302,.643,.028],[.311,.475,.026],[.356,.344,.039],[.834,.383,.025]],0xf5ae61,.017,leather);
      for(const i of [0,1,2]) {
        const y=.415+.076*i;
        m.rod(d*.098,y,.429,-d*.098,y+.066,.429,.012,pearl,5);
        bead(m,d*.101,y,.428,.019,ink);
      }
    }
  }
}
export function regalia(m,id,palette) {
  const cut=palette[4];
  if(cut==='cuirass')cuirass(m,id,palette);
  else if(cut==='plates')protection(m,id,palette);
  else stitch(m,id,palette);
}
