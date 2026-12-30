import {gold,ink,rigid} from './figure.js';
import {finish, surface} from '../surfaces.js';

// A short pull at the hip clears space for the blade. The thumb rests
// just behind the brass collar. The right hand remains on the handle.
export function supportGrip(x,y,z,check){
  return [x+(.436-x)*check,y+(.568-y)*check,z+(.361-.154*check-z)*check];
}
export function scabbard(m,check){
  m.group(.421,.571,.337-.154*check,.081*check,()=>{
    rigid(m,'blade/samurai/saya',part=>{
      const at=(s,r,c)=>[.238*s,-.218*s+.103*s*s,-1.184*s,r,c];
      surface(part,finish.leather,()=>part.sweep([at(0,.069,ink),at(.035,.074,gold),at(.053,.064,0x631428),
        at(.137,.064,0xa82027),at(.26,.063,0x661824),at(.44,.061,0x401829),at(.78,.054,0x23172a),
        at(.943,.051,ink),at(.955,.052,gold),at(.984,.053,gold),at(1,.039,ink)],12,true));
      surface(part,finish.metal,()=>{
        part.rod(0,0,0,.007,-.007,-.036,.079,gold,12);
        for(let i=0;i<5;i++){
          const t=.128+i*.027;
          part.rod(.238*t,-.195*t,-1.184*t,.238*t+.004,-.195*t-.004,-1.184*t-.016,.071,i%2?ink:gold,10);
        }
      });
    });
  });
}
