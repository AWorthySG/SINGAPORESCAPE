import { kite } from '../../preview-3d/models/kite.js';
import { stroke, gold, pearl, bead, brass, wood, ocean } from '../field/details.js';

// The string sags with wind, then snaps taut when the player catches a gust.
export function flight(m,s,t) {
  const wind=Number(s.wind)||0;
  const gust=s.state==='gust',pulled=s.state==='tug',aloft=!!s.flying;
  const u=aloft?Math.min(1,Math.sin(Math.PI*s.progress)*4):0;
  const speed=(1.3+wind*2.7)*(aloft?1:.56);
  const breeze=wind*(.32+.68*u);
  const roll=(.119+.227*breeze)*Math.sin(t*speed)+(gust?.358*Math.sin(t*6.15):0);
  const x=.356*breeze*Math.sin(t*speed*.614),z=-.134*breeze;
  const y=(aloft?.521+.784*u:1.016)+breeze*.131*Math.cos(t*speed*.869)+(gust?.155:pulled?-.179:0);
  const scale=aloft?1.749:2.16;
  if(aloft){
    const hand=[-.757,.066,.257],knot=[x,y-.058,z+.055],sag=pulled?.016:.27*(1-wind);
    const bend=[(x+hand[0])*.54,.56*y-sag,.172-sag*.45];
    const matte=pulled?gold:0x445473;
    stroke(m,[hand,bend,knot],pulled?.012:.008,matte,5);
    m.group(...hand,0,()=>{
      m.rod(-.177,0,0,.177,0,0,.032,wood,7);
      m.rod(-.079,0,0,.079,0,0,.071,pearl,10);
      for(const d of [-1,1]){
        m.rod(.084*d,0,0,.106*d,0,0,.111,ocean,9);
        bead(m,.171*d,0,0,.043,brass);
      }
    },1,0,.28+(pulled?.412:0));
  }
  m.group(x,y,z,.147*Math.sin(t*speed*.786),()=>kite(m,s.id,roll,t,wind),scale,-.226+.052*Math.cos(t*speed));
  s.bounds={r:1.249,mid:aloft?1.013:.833,h:aloft?2.378:2.119};
}
