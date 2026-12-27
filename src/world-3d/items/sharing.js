import {itemShape} from '../replica.js';
import {bead,stroke,jute,teak,wood,gold,jade,pearl,sides} from './materials.js';

// One reusable shelf for each pair, with the tick fixed to the bay and
// the label facing the camera. The donation action remains on the board.
export function sharing(m,s,yaw){
  m.block(0,.067,0,2.462,.128,1.202,teak,.048);
  m.block(0,.134,0,2.488,.096,1.225,jute,.037);
  s.items.forEach((id,i)=>{
    const x=(i-.5)*1.194;
    const ready=s.packed[i],c=ready?jade:wood;
    m.frustum(x,.194,0,.565,.547,.049,c,18);
    m.frustum(x,.219,0,.513,.513,.019,pearl,18);
    const shape=itemShape(id);
    if(shape){
      let bottom=0;
      for(let j=1;j<shape.length;j+=9)bottom=Math.min(bottom,shape[j]);
      m.group(x,.231-.943*bottom,0,(i-.5)*-.48,()=>m.append(shape),.943);
    }
    m.group(x,.246,0,-yaw,()=>{
      m.rod(0,.083,.491,0,.083,.543,.151,c,12);
      m.ellipsoid(0,.084,.567,.172,.173,.05,c,12,6);
      if(ready)stroke(m,[[-.074,.091,.641],[-.018,.034,.641],[.091,.153,.641]],.031,pearl,6);
      else{
        for(const d of sides)bead(m,d*.063,.084,.646,.028,gold);
        bead(m,0,.084,.646,.028,gold);
      }
    });
  });
  s.bounds={mid:.531,r:1.404,h:1.785};
}
