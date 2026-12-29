import {finish,surface} from '../../preview-3d/surfaces.js';
import {crag} from '../creatures/masonry.js';
import {vaneTip} from '../creatures/vanes.js';
import {sides,slate,gold,brass,cream,shade,ice,gem,loop} from './forms.js';
import {sculpture} from './finish.js';

const ash=0x435b66,sand=0xca9552,jade=0x30857a,clay=0x98543f;

// A toppled gateway carried by Badang. Radial blocks are cut at the
// springing line and meet each other at the raised keystone.
function voussoir(m,a,b,r,R,z,c){
  const corner=(s,l,w)=>[Math.sin(s)*l,-.153+Math.cos(s)*l,w];
  const corners=[corner(a,r,z),corner(b,r,z),corner(b,R,z),corner(a,R,z)];
  const rear=corners.map(([x,y])=>[x,y,-z]);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    m.quad(corners[i],rear[i],rear[j],corners[j],shade(c,i===2?1.17:.76));
  }
  m.quad(...corners,c);
  m.quad(...rear.reverse(),shade(c,.901));
}
function gateway(m){
  surface(m,finish.stone,()=>{
    for(let i=-4;i<=4;i++){
      const a=i*.249,r=i?.327:.297,R=i?.482:.556;
      voussoir(m,a-.124,a+.124,r,R,i?.134:.158,i%2?clay:i?sand:jade);
      for(const d of sides)voussoirBand(m,d,a,i?.146:.167);
    }
    for(const d of sides){
      crag(m,.396*d,-.023,0,.128,.091,.166,clay,.061*d);
      crag(m,.464*d,.06,-.031,.099,.093,.115,sand,-.083*d);
      m.group(.464*d,.101,-.015,0,()=>{
        m.frustum(0,0,0,.039,.058,.125,jade,6);
        m.frustum(0,.074,0,.064,.051,.036,brass,6);
      },1,0,-d*.841);
    }
  });
  for(const d of sides)m.group(0,.251,0,d<0?Math.PI:0,()=>{
    gem(m,0,0,.184,.067,0x56e1cf);
    for(let i=0;i<8;i++)m.group(0,0,0,0,()=>{
      m.ellipsoid(0,.088,.167,.017,.027,.009,gold,6,4);
    },1,0,i*Math.PI/4);
  });
}
function voussoirBand(m,d,a,z){
  for(const r of [.338,.469]){
    const k=a-.114,b=a+.114;
    m.rod(Math.sin(k)*r,Math.cos(k)*r-.153,d*z,Math.sin(b)*r,Math.cos(b)*r-.153,d*z,.012,gold,6);
  }
}
export function wall(m){
  sculpture(m,'walls/gate',gateway);
}
function sickle(m,d){
  m.curve([[.043*d,.066,.016,.048,slate],[.12*d,.134,.076,.05,shade(ash,.76)],
    [.197*d,.172,.128,.043,ice],[.258*d,.178,.173,.001,cream]],7);
  const tip=[.192*d,-.046,.199];
  vaneTip(m,[.09*d,.121,.086],[.227*d,.118,.142],tip,[.046,.083,.019],0xb9edfb,ash);
  vaneTip(m,[.165*d,.024,.127],tip,[.112*d,-.183,.252],[.061,.053,.011],ice,ash);
  loop(m,.126*d,.084,.118,.042,.047,.011,slate,8);
}
// Oversized crystal knuckles, grave roots and poleyn cuffs use the same
// hand as the attack. Damaging the corresponding joint shears them off.
export function grasp(m,d,skull,grave){
  if(skull){
    sickle(m,d);
  }else if(grave&&d<0){
    for(let j=-1;j<=1;j++){
      const z=.084*j;
      m.curve([[0,.065,z,.041,ash],[-.107,.008,z,.045,0x624032],
        [-.178,-.107,z+.03,.031,0x885942],[-.151,-.253,z+.091,.011,sand],
        [-.094,-.277,z+.11,.001,cream]],8);
    }
  }else if(!grave){
    m.frustum(0,-.102,-.012,.124,.132,.105,jade,9);
    for(const s of sides)m.frustum(0,-.109+s*.048,-.012,.138,.132,.021,gold,10);
    gem(m,0,-.099,.114,.045,0x30d4ce);
  }
}
