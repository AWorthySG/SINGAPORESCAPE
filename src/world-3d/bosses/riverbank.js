import {vane} from '../creatures/vanes.js';
import {shade,sides,gleam,cream,gold,brass} from './forms.js';
import {finish,surface} from '../../preview-3d/surfaces.js';

// The reservoir crocodile's illustration carries a miniature mangrove.
// Buttress roots run down both sides and divide around the scutes.
export function grove(m){
  const bark=0x864225;
  surface(m,finish.bark,()=>{
    m.curve([[0,.139,-.107,.118,bark],[-.025,.262,-.109,.091,0xc37734],
      [.034,.318,-.129,.064,bark],[.047,.431,-.163,.044,0xd78448]],9);
    for(const d of sides)for(let j=-1;j<=1;j++){
      const z=.126*j-.073;
      m.curve([[0,.281,-.113,.054,0xb06c2e],[.126*d,.274,z,.049,0xc1823b],
        [.216*d,.166,z+.087*j,.044,0x88402c],[.303*d,.093,z+.083*j,.029,0xa95d25],
        [.284*d,-.039,z+.071*j,.007,bark]],8);
      m.curve([[.21*d,.158,z+.069*j,.024,0x99481d],[.281*d,.071,z+.077,.021,bark],
        [.263*d,-.021,z+.117,.001,brass]],6);
    }
  });
  surface(m,finish.leaf,()=>{
    for(let i=0;i<9;i++){
      const a=i*2.399,age=i/9;
      m.group(.04,.369,-.153,a,()=>{
        const long=.216+.179*age,h=.211-.18*age;
        const rows=[];
        for(let j=0;j<=6;j++){
          const u=j/6,arch=Math.sin(u*3.03),y=h*u+.118*arch-.152*age*u*u;
          const w=.114*arch+.004,z=u*long;
          rows.push([[-w,y-.031*arch,z],[w,y-.031*arch,z]]);
        }
        const at=vane(m,rows,i%2?0x358542:0x61ab31,0x91c038,
          {axis:[0,1,0],camber:.059,vein:i%2?0x82b442:0xabc732});
        m.sweep(rows.map((_,j)=>[...at(j/6,.5,.004),.009-.0012*j,j<3?0x3a6921:0xc4d553]),5);
        if(!m.coarse)for(let j=1;j<=4;j++)for(const d of sides){
          m.sweep([[...at(j/6,.5,.005),.005,0xffd86c],
            [...at(j/6+.084,.5+.249*d,.009),.004,0x9bc939],
            [...at(j/6+.11,.5+.433*d,.004),.001,0x95bb2b]],5);
        }
      });
    }
  });
  for(let j=-1;j<=1;j++)m.ellipsoid(.057+j*.067,.354-.031*j*j,-.055,.052,.059,.053,0xcd7e33,9,6);
}
export function votive(m){
  m.curve([[0,.221,-.009,.041,gold],[-.029,.312,-.041,.058,0xffb626],
    [.01,.408,-.028,.024,gold],[.028,.451,.017,.002,gleam]],8);
  for(const d of sides)m.curve([[.02*d,.234,-.016,.024,gold],[.08*d,.271,-.006,.026,0xffff96],
    [.064*d,.322,-.021,.016,gold],[.041*d,.35,-.051,.003,cream]],6);
}
