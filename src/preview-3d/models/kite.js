import { KITE_BY_ID } from '../../data/wau.js';
import { gold, sides, badge, stroke } from './figure.js';
const tone=(a,c)=>a&&/^#[a-f0-9]{6}$/i.test(a)?parseInt(a.slice(1),16):c;
export function kite(m,id,angle) {
  const tones=KITE_BY_ID[id]?.colours;
  const a=tone(tones?.[0],0xc63c3d),b=tone(tones?.[1],0x6cccde),c=tone(tones?.[2],gold);
  m.group(0,0,0,0,()=>{
    for (const d of sides) {
      m.ellipsoid(.162*d,.04,0,.224,.153,.047,a,10,5);
      m.ellipsoid(.121*d,-.186,0,.14,.074,.042,b,9,5);
      for (const k of sides) badge(m,.167*d,.044,.044*k,.101,c,6);
      m.rod(.277*d,.09,-.021,0,-.166,.026,.012,c);
      stroke(m,[[.172*d,-.21,.011],[.217*d,-.3,.047],[.167*d,-.361,.061]],.016,c,5);
    }
    m.frustum(0,-.028,0,.018,.013,.546,c,6);
    m.ellipsoid(0,.037,.017,.073,.183,.054,b,8,4);
  },1,.117,angle);
}
