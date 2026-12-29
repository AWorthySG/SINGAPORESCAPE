import { slipper } from './mascot.js';
import { bend } from './sleeves.js';
import { track } from './leverage.js';
import { pageCoat,pageCoin,pagePack } from './pages.js';
import { mitten, workingHand } from './hands.js';
import { actorSurface, finish, tailoring } from '../surfaces.js';
import { smile, rigid, sides, gold, skin } from './figure.js';

// Smaller than the merchant and much cheaper to animate as a group. Use a
// red velvet jacket, two buttons and the gold-tipped pillbox cap.
export function worthling(m,{time=0,walk=0,swing=0,hurt=0,lost=false}) {
  return actorSurface(m,finish.cloth,()=>page(m,time,walk,swing,hurt,lost),tailoring);
}
const waiting=[.449,.533,.222,0];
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
    rigid(m,'helper/merchant',pageCoat,m.coarse);
    if(lost){
      m.group(-.201,1.394,.247,-.673,()=>{
        m.ellipsoid(0,.022,0,.096,.048,.069,0x4b8d91,12,6);
        m.ellipsoid(-.039,-.021,0,.033,.059,.036,0x90c871,11,6);
      },1,.1,-.46);
      rigid(m,'helper/pack',pagePack,m.coarse);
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
        m.group(end[0],end[1]+.106,end[2]+.092,.276,()=>
          rigid(m,'helper/coin',pageCoin,m.coarse),1,1.317-twist);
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
