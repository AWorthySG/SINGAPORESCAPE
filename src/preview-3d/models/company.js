import { workingHand } from './hands.js';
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
    m.sweep([[.126*k,.344+lift,0,.105,0x632031],[.149*k,.231+step,.061+z*.51,.096,0x762238],
      [.157*k,.17+step,z-.021,.083,gold],[.157*k,.14+step,z-.021,.094,leather],
      [.159*k,.095+step,z,.091]],10);
    m.ellipsoid(.159*k,.087+step,z,.134,.083,.163,leather,12,7);
    m.ellipsoid(.159*k,.04+step,z+.007,.126,.039,.169,ink,12,5);
  }
  m.group(0,.043+lift,.066*toss,0,()=>{
    smile(m,hurt);
    rigid(m,'helper/merchant',q=>{
      q.lathe([[.175,0,0,leather],[.244,.306,.273,0x711533],[.426,.403,.371,0xa6183e],
        [.643,.451,.405,gold],[.69,.448,.403,0xba2843],[.783,.459,.404,0xf1bf50],[.804,.449,.399]],20,true);
      for(const d of sides) {
        q.rod(.045*d,.337,.358,.048*d,.739,.412,.014,gold,6);
        q.rod(.047*d,.719,.413,.209*d,.797,.359,.018,gold,6);
      }
      for (let j=0;j<3;j++) q.ellipsoid(0,.409+j*.117,.38+j*.019,.032,.035,.028,gold,7,4);
      q.lathe([[1.23,.349,.34,ink],[1.28,.362,.341,gold],[1.314,.359,.341,0x8c1736],
        [1.46,.329,.309,0xb02641],[1.514,.197,.16,0xe24852],[1.53,0,0]],15,true);
      q.ellipsoid(0,1.566,0,.068,.083,.068,gold,9,5);
      q.lathe([[.235,.277,.243,0x5b2332],[.249,.315,.282,gold],[.269,.327,.298,0x95253e],
        [.279,.332,.302]],20,true);
      q.ellipsoid(0,1.385,.32,.081,.087,.019,gold,10,5);
      badge(q,0,1.385,.34,.061,gleam);
    });
    for (const k of sides) {
      const end=k===1?[.51,.56+.36*toss,.175+.54*snap]:[-.48,.546+.09*toss,.191];
      const elbow=[k*.455,.549+.116*toss,.09+.35*snap];
      m.curve([[.318*k,.722,.021,.1,0x841630],[.41*k,.669,.041,.117,0xb52540],
        [...elbow,.097,0xb52540],[...end,.069,gold]],9);
      workingHand(m,k,end,elbow,skin);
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

