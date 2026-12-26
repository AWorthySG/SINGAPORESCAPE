import {wornRing} from './jewels.js';
import {handGear,shoulder} from './apparel.js';
import { leather, gold, skin } from './figure.js';

export function ease(t, a, b) {
  const v = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return v * v * (3 - 2 * v);
}

export function arm(m, side, hand, trim, pose) {
  if(m.rack)return;
  // Bring the elbow out when a hand crosses in front of the body. This keeps
  // the supporting arm visible under the bowstring and the rifle fore-end.
  const [x,y,z] = hand;
  const elbow = pose||[side*(.487+.038*(1-z)), .437+.44*(y-.51), .095+.405*z];
  m.rod(.431 * side, .669, .021, ...elbow, .083, trim, 6);
  m.rod(...elbow, x,y,z, .069, leather, 6);
  if(m.attire?.mail)shoulder(m,side,m.attire.mail);
  else{
    m.ellipsoid(side*.421,.715,.027,.139,.125,.157,trim,8,4);
    m.ellipsoid(side*.423,.72,.181,.034,.034,.022,gold,6,3);
  }
  const ring=side<0&&m.attire?.signet;
  if(m.attire?.bracers||ring){
    // Local +Y runs from the fist to the elbow. Use the same axes as a
    // forearm segment, including when the hand is above the head.
    const u=elbow[0]-x,v=elbow[1]-y,w=elbow[2]-z;
    m.group(x,y,z,Math.atan2(u,w),()=>{
      if(m.attire.bracers)handGear(m,side,m.attire.bracers);
      if(ring)wornRing(m,ring,side);
    },1,Math.atan2(Math.hypot(u,w),v));
  }
  if(!m.attire?.bracers){
    m.ellipsoid(.73*x+.27*elbow[0],.73*y+.27*elbow[1],.73*z+.27*elbow[2],.088,.086,.085,trim,8,5);
    m.ellipsoid(x,y,z,.104,.105,.101,skin,10,6);
  }
}
