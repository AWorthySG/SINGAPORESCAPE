import {arm} from './joints.js';
import {pearl,gold,leather,brass,loop,tau,sides} from './figure.js';

// Both hands rotate with opposite spokes. Keep the hub fixed beneath
// the pilot while the sampan heels around its keel.
export function helm(m,p){
  const turn=p.phase;
  const x=Math.cos(turn)*.304,y=Math.sin(turn)*.304;
  for(const d of sides)arm(m,d,[x*d,.617+y*d,.511],p.trim);
  m.rod(0,.24,.604,0,.633,.604,.044,brass,9);
  m.rod(0,.617,.606,0,.617,.462,.075,gold,8);
  m.group(0,.617,.527,0,()=>{
    loop(m,0,0,0,.284,.284,.033,leather,16);
    for(let j=0;j<8;j++){
      m.group(0,0,0,0,()=>{
        m.frustum(0,.179,0,.021,.022,.303,brass,7);
        m.ellipsoid(0,.341,0,.031,.043,.031,j===0?pearl:gold,7,4);
      },1,0,tau*j/8);
    }
  },1,0,turn);
}
