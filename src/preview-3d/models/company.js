import { slipper } from './mascot.js';
import { fitJacket } from './fitMascot.js';
import { mitten, workingHand } from './hands.js';
import { surface, finish, tailoring } from '../surfaces.js';
import { smile, rigid, sides, gold, gleam, leather, ink, brass, skin, badge } from './figure.js';

// Smaller than the merchant and much cheaper to animate as a group. Use a
// red velvet jacket, double row of buttons and the gold-tipped pillbox cap.
export function worthling(m,{time=0,walk=0,swing=0,hurt=0}) {
  return surface(m,finish.cloth,()=>page(m,time,walk,swing,hurt),tailoring);
}
function page(m,time,walk,swing,hurt){
  const stride=walk*Math.sin(time*13);
  const lift=.024*Math.sin(time*5)+.066*Math.abs(stride);
  const toss=Math.sin(Math.PI*swing);
  const snap=Math.sin(Math.min(1,swing/.53)*Math.PI/2)*(swing>.56?(1-swing)/.44:1);
  for (const k of sides) {
    const step=.08*Math.max(0,k*Math.cos(time*13)*walk),z=k*(.156*stride+.027);
    m.sweep([[.113*k,.257+lift,0,.056,0xfed38c],[.121*k,.182+step,z*.45,.059,skin],
      [.136*k,.096+step,z-.018,.044,skin]],9);
    m.group(.136*k,.088+step,z,.124*k,()=>rigid(m,'helper/soles',slipper),1,-.238*stride*k);
  }
  m.group(0,.043+lift,.066*toss,0,()=>{
    smile(m,hurt,1);
    rigid(m,'helper/merchant',q=>{
      q.lathe([[.175,0,0,leather],[.244,.306,.273,0x711533],[.426,.403,.371,0xa6183e],
        [.643,.451,.405,gold],[.69,.448,.403,0xba2843],[.783,.459,.404,0xf1bf50],[.804,.449,.399]],20,true);
      for(const d of sides) {
        q.rod(.045*d,.337,.358,.048*d,.739,.412,.014,gold,6);
        q.rod(.047*d,.719,.413,.209*d,.797,.359,.018,gold,6);
      }
      for (let j=0;j<3;j++) q.ellipsoid(0,.409+j*.117,.38+j*.019,.032,.035,.028,gold,7,4);
      fitJacket(q);
      q.lathe([[1.309,.29,.273,ink],[1.317,.321,.296,ink],[1.335,.337,.313,gold],
        [1.355,.338,.316,0x8c1736],[1.46,.323,.3,0xb02641],[1.514,.242,.218,0xe24852],
        [1.534,.121,.118,0xd9334d],[1.537,0,0]],28,true);
      for(const d of sides)q.curve([[d*.189,1.346,.262,.007,gold],
        [d*.165,1.434,.273,.007],[d*.107,1.511,.218,.007],[0,1.541,.024,.007]],6);
      q.ellipsoid(0,1.566,0,.068,.083,.068,gold,9,5);
      const hem=q.count;
      q.lathe([[.235,.277,.243,0x5b2332],[.249,.315,.282,gold],[.269,.327,.298,0x95253e],
        [.279,.332,.302]],20,true);
      fitJacket(q,hem);
      q.ellipsoid(0,1.405,.313,.074,.073,.021,gold,14,7);
      badge(q,0,1.405,.335,.06,gleam);
    });
    for (const k of sides) {
      const end=k===1?[.51,.56+.36*toss,.175+.54*snap]:[-.48,.546+.09*toss,.191];
      const elbow=[k*.455,.549+.116*toss,.09+.35*snap];
      m.curve([[.318*k,.722,.021,.1,0x841630],[.41*k,.669,.041,.117,0xb52540],
        [...elbow,.097,0xb52540],[...end,.069,gold]],9);
      workingHand(m,k,end,elbow,skin,false,mitten);
      if (k===1 && swing<.53) {
        m.group(end[0],end[1]+.15,end[2],.53,()=>{
          m.frustum(0,0,0,.121,.121,.039,gold,10);
          m.frustum(0,-.023,0,.082,.082,.017,brass,10);
        },1,1.26);
      }
    }
  },1,.122*toss);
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
