import {onShoulder} from './fitMascot.js';
import {wornRing} from './jewels.js';
import {handGear,shoulder} from './apparel.js';
import { bend, sleeve, fingerless } from './sleeves.js';

export function ease(t, a, b) {
  const v = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return v * v * (3 - 2 * v);
}

export function arm(m, side, hand, trim, pose) {
  if(m.rack)return;
  // Bring the elbow out when a hand crosses in front of the body. This keeps
  // the supporting arm visible under the bowstring and the rifle fore-end.
  const [x,y,z] = hand;
  const turn=m.stance?.turn||0;
  const c=Math.cos(turn),s=Math.sin(turn);
  const base=[side*.35*c+.03*s,.671,.03*c-side*.35*s];
  const form=m.stance;
  if(form?.form){
    // The scapula glides forward before the last few centimetres of
    // reach. Move the pauldron with it, while leaving the hilt untouched.
    const dx=x-base[0],dy=y-base[1],dz=z-base[2];
    const full=ease(dx*dx+dy*dy+dz*dz,.19,.688);
    const lead=side*form.drive<0?1:.55;
    const reach=lead*form.shoulder;
    base[0]+=form.reachX=dx*full*.096;
    base[1]+=form.reachY=dy*full*.116+form.lift*lead;
    base[2]+=form.reachZ=dz*full*.091+.494*reach;
  }
  const elbow=pose||bend(base,hand,side,form);
  sleeve(m,side,base,elbow,hand,trim);
  if(m.attire?.mail)onShoulder(m,side,()=>shoulder(m,side,m.attire.mail));
  const ring=side<0&&m.attire?.signet;
  const u=elbow[0]-x,v=elbow[1]-y,w=elbow[2]-z;
  const yaw=Math.atan2(u,w),pitch=Math.atan2(Math.hypot(u,w),v);
  // Keep the outside of the knuckle facing the outside of the arm. Without
  // this twist an upright casting arm flips its ring when crossing vertical.
  const twist=-Math.atan2(Math.sin(yaw)*Math.cos(pitch),Math.cos(yaw));
  m.group(x,y,z,yaw,()=>m.group(0,0,0,twist,()=>{
    if(m.attire?.bracers)handGear(m,side,m.attire.bracers);
    else fingerless(m,side,trim,ring);
    if(ring)wornRing(m,ring,side);
  }),1,pitch);
}
