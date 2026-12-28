import {cream,gold,shade,sides} from './forms.js';
import {stripes} from './reef.js';
import {vaneTip} from '../creatures/vanes.js';

// Overlapping abdominal plates and tail fan. The sixth plate tips away
// from the pincers during a strike. Keep all three species' fans distinct.
export function lobsterTail(m,p,s){
  const {beat,c,drive,prep}=p;
  const len=s.mud?.517:s.coil?.672:.71;
  const sway=beat*.075+.137*drive;
  const arch=(s.mud?.159:s.coil?.307:.21)+.124*prep-.129*drive;
  const bend=t=>[(.208+sway)*t*t,t*t*arch-.041*Math.sin(t*5),-.175-len*t];
  const segment=i=>s.shear?stripes[i%6]:s.mud?i%2?0x8d4228:0xba5c24:i%2?c:0xe26728;
  for(let i=0;i<6;i++){
    const color=segment(i),r=.209-.016*i;
    const shape=(t,a,b)=>[...bend((t+i)/6),a*r,b];
    const dark=shade(color,.613),light=shade(color,1.383);
    m.sweep([shape(-.11,.72,dark),shape(.112,.921,color),shape(.633,.948,color),
      shape(.852,1.059,light),shape(1,.942,dark),shape(1.187,.758,dark)],m.coarse?8:14,true);
    const [x,h,z]=bend((i+.412)/6);
    for(const d of sides){
      vaneTip(m,[x+d*r*.629,h+.057,z+.029],[x+d*r,h,z],
        [x+d*(r+.052),h-.093,z-.084],[0,.014,.062],color,light,[d*.81,.28,.09]);
    }
  }
  const [x,h,z]=bend(1);
  const n=s.shear?3:2;
  for(let i=-n;i<=n;i++){
    const end=[x+.096*i,h+.173-.016*i*i,z-.207+.019*i*i];
    const a=s.shear?stripes[(i+n)%6]:s.coil?0xdc331e:0xb9683e;
    const b=s.shear?gold:s.coil?0x812d26:0x793822;
    const at=vaneTip(m,[x,h,z+.054],[x+.072*i,h+.081,z-.122],end,
      [.075,-i*.017,.013*i],a,b,[0,.717,.674]);
    if(!m.coarse)m.sweep([[...at(.07,.501,.007),.011,b],[...at(.5,.51,.008),.009,b],
      [...at(.882,.5,.007),.002,cream]],5,true);
  }
}
