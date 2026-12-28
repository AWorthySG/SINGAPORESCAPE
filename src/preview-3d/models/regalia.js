import { sheet,piping as welting,tint } from '../modelling.js';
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
    studs(m,0,.623,.467,.037,silver,ink);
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
  for(const d of sides){
    m.group(.319*d,.69,.333,d*.719,()=>{
      const pad=(u,v)=>{
        const a=u*Math.PI*2, w=1-v;
        return [w*(.144*Math.sin(a)+.027*(1-Math.cos(a))*d),.142*w*Math.cos(a),
          .024+.083*Math.sqrt(1-w*w)-.014*w*d*Math.sin(a)];
      };
      sheet(m,pad,24,6,(_,v)=>v<.17?steel:silver);
      sheet(m,(u,v)=>{const [x,y,z]=pad(u,0);return [x,y,z-.089*v]},24,1,ink);
      welting(m,u=>pad(u,0),24,.011,0x453451);
      studs(m,-.021*d,-.008,.101,.028,0x8ba1ba,ink);
    },1,0,d*.679);
  }
  for(const v of [.342,.703])studs(m,...form(.5,v,.012),.048,gold,0x691a16);
}

function cuirass(m,id,[shade,cloth,edge]) {
  if(id==='swordsman')return redCuirass(m,shade,cloth);
  const knight=id==='knight',arena=id==='gladiator';
  const trim=arena?gold:edge;
  if(!m.coarse)faulds(m,cloth,shade,trim);
  for(const d of sides){
    piping(m,d,[[1.11,.784,.014],[.867,.752,.017],[.597,.693,.022],[.27,.632,.031],[0,.598,.047]],trim,.021,shade);
    if(knight||arena)piping(m,d,[[1.018,.401,.015],[.692,.43,.021],[.402,.482,.024],[.154,.549,.045]],trim,.017,shade);
    if(!arena&&m.coarse)piping(m,d,[[1.11,.318,.032],[.719,.303,.04],[.362,.264,.063],[0,.227,.091]],trim,.013,shade);
  }
  if(knight)m.group(0,.573,.476,0,()=>escutcheon(m,0x094e9d,gold));
  if(arena){
    studs(m,0,.586,.478,.096,0xef9828,brass);
    studs(m,0,.591,.501,.066,gold,brass);
    bead(m,-.024,.617,.537,.016,gleam);
  }
  if(id==='lancer')for(const y of [.448,.588])studs(m,0,y,y>.5?.449:.415,.036,gold,shade);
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
