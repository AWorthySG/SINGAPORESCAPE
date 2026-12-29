import { slipper } from './mascot.js';
import { bend } from './sleeves.js';
import { track } from './leverage.js';
import { piping } from '../modelling.js';
import { fitJacket } from './fitMascot.js';
import { mitten, workingHand } from './hands.js';
import { actorSurface, finish, tailoring } from '../surfaces.js';
import { smile, rigid, sides, gold, gleam, leather, ink, brass, skin, badge } from './figure.js';

// Smaller than the merchant and much cheaper to animate as a group. Use a
// red velvet jacket, double row of buttons and the gold-tipped pillbox cap.
export function worthling(m,{time=0,walk=0,swing=0,hurt=0,lost=false}) {
  return actorSurface(m,finish.cloth,()=>page(m,time,walk,swing,hurt,lost),tailoring);
}
const waiting=[.449,.514,.191,0];
const throwCoin=[
  [0,waiting],[.166,[.542,.64,.124,.104]],[.336,[.483,.958,-.059,.253]],
  [.444,[.406,.919,.271,.058]],[.536,[.201,.718,.628,-.168]],
  [.669,[-.038,.594,.529,-.227]],[.791,[.296,.426,.389,-.101]],[1,waiting]
];
function page(m,time,walk,swing,hurt,lost){
  const stride=walk*Math.sin(time*13);
  const lift=.012*Math.sin(time*4)+.042*stride*stride;
  const [x,y,z,twist]=track(swing,throwCoin);
  const toss=Math.sin(Math.PI*swing),snap=toss*toss;
  for (const k of sides) {
    const step=.08*Math.max(0,k*Math.cos(time*13)*walk),z=k*(.156*stride+.027);
    m.sweep([[.113*k,.257+lift,0,.056,0xfed38c],[.121*k,.182+step,z*.45,.059,skin],
      [.136*k,.096+step,z-.018,.044,skin]],9);
    m.group(.136*k,.088+step,z,.124*k,()=>rigid(m,'helper/soles',slipper),1,-.238*stride*k);
  }
  m.group(.049*twist,.025+lift-.021*snap,.086*snap-.042*hurt,twist+.066*stride,()=>{
    smile(m,hurt,1);
    rigid(m,'helper/merchant',q=>{
      const wine=0x6e1235,velvet=0xae173f;
      q.lathe([[.208,.269,.246,wine],[.227,.325,.305,0xffd677],[.243,.339,.312,gold],
        [.272,.357,.328,velvet],[.419,.393,.359,0xa6163e],[.582,.418,.376,velvet],
        [.687,.431,.389,0xcd2847],[.73,.439,.396,wine,0,.025],
        [.755,.445,.403,gold,0,.042],[.781,.451,.406,0xffdf80,0,.051],[.796,.417,.378,wine]],26,true);
      for(const d of sides) {
        q.curve([[.034*d,.237,.311,.012,gold],[.046*d,.446,.366,.013],
          [.047*d,.652,.401,.015],[.061*d,.703,.399,.017],[.193*d,.768,.366,.018],[.32*d,.788,.278,.015]],7);
        q.curve([[.191*d,.759,-.369,.009,brass],[.087*d,.601,-.389,.009],
          [.058*d,.431,-.349,.012],[.136*d,.237,-.284,.011,gold]],6);
        for(let j=0;j<3;j++) {
          const a=.116+.031*j;
          q.ellipsoid(d*a,.358+j*.114,.348+.015*j,.027,.026,.025,brass,9,5);
          q.ellipsoid(d*a,.363+j*.114,.359+.015*j,.023,.023,.022,gold,9,5);
        }
      }
      for(const h of [.341,.473,.608]){
        q.ellipsoid(0,h,.343+.211*(h-.299),.031,.035,.028,brass,9,5);
        q.ellipsoid(0,h+.008,.36+.211*(h-.299),.027,.029,.025,gleam,9,5);
      }
      fitJacket(q);
      q.lathe([[1.309,.29,.273,ink],[1.317,.321,.296,ink],[1.335,.337,.313,gold],
        [1.355,.338,.316,0x8c1736],[1.46,.323,.3,0xb02641],[1.514,.242,.218,0xe24852],
        [1.534,.121,.118,0xd9334d],[1.537,0,0]],28,true);
      for(const d of sides)q.curve([[d*.189,1.346,.262,.007,gold],
        [d*.165,1.434,.273,.007],[d*.107,1.511,.218,.007],[0,1.541,.024,.007]],6);
      q.ellipsoid(0,1.566,0,.068,.083,.068,gold,9,5);
      if(!q.coarse)for(const d of sides){
        piping(q,t=>{
          const a=d*t*3.1416;
          return [.338*Math.sin(a),1.365+.009*Math.cos(a*24),.316*Math.cos(a)];
        },55,.007,0xffc56f,4);
      }
      q.ellipsoid(0,1.405,.313,.074,.073,.021,gold,14,7);
      badge(q,0,1.405,.335,.06,gleam);
    },m.coarse);
    if(lost){
      m.group(-.201,1.394,.247,-.673,()=>{
        m.ellipsoid(0,.022,0,.096,.048,.069,0x4b8d91,12,6);
        m.ellipsoid(-.039,-.021,0,.033,.059,.036,0x90c871,11,6);
      },1,.1,-.46);
      m.curve([[-.142,.756,.324,.019,0x366468],[.198,.487,.369,.021],[.376,.411,.047,.021]],8);
      m.block(.349,.37,.195,.212,.198,.152,0x2c8484,.042);
      badge(m,.361,.412,.276,.067,gold);
    }
    for (const k of sides) {
      const end=k===1?[x,y-.091*stride,z+.093*stride]:[-.449-.061*snap,.514+.104*toss+.042*stride,.191+.144*twist-.119*stride];
      const elbow=bend([k*.316,.684,.043],end,k);
      const wrist=elbow.map((v,i)=>v*.302+end[i]*.698);
      m.curve([[.283*k,.7,.038,.075,0x841630],[.354*k,.671,.057,.106,0xb52540],
        [...elbow,.089,0xb52540],[...wrist,.081,0xc31a3b],[...end,.063,gold]],9);
      m.rod(...wrist,...wrist.map((v,i)=>v*.79+end[i]*.21),.084,gold,9);
      workingHand(m,k,end,elbow,skin,k===1&&swing>=.53&&swing<.77,mitten);
      if(k===1&&!lost&&swing<.53){
        m.group(x,y+.094,z+.029,.416,()=>{
          m.frustum(0,0,0,.107,.107,.033,gold,15);
          m.frustum(0,-.019,0,.084,.084,.016,brass,14);
          m.frustum(0,-.025,0,.069,.069,.013,gleam,12);
        },1,1.317-twist);
      }
    }
  },1,.113*snap-.132*hurt,.033*stride);
}

// Reuse the animated rig for the shadow, with separate cool midtones and
// lilac edge highlights. Only recolour this instance, never the part cache.
export function shadowTwin(m,draw) {
  const start=m.count*9;
  draw();
  const data=m.data;
  for (let i=start+6;i<m.count*9;i+=9) {
    const l=.35*data[i]+.45*data[i+1]+.2*data[i+2];
    data[i]=.123+.37*l;
    data[i+1]=.085+.39*l;
    data[i+2]=.232+.60*l;
  }
}

// Launch the duplicate from the same position as its actual model.
export function shadowPoint(p) {
  const scale=p.scale||1;
  return {x:p.x-scale*(.89*Math.cos(p.yaw)+.21*Math.sin(p.yaw)),
    z:p.z+scale*(.89*Math.sin(p.yaw)-.21*Math.cos(p.yaw)),y:p.y,yaw:p.yaw,scale:.94*scale};
}
