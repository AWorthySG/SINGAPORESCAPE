// Lens surfaces turn with the instrument. The broken reflection is
// projected on the same glass, from the objective through to the eyepiece.
import { tau,pearl } from './figure.js';
import { finish,surface } from '../surfaces.js';
import { sheet,tint } from '../modelling.js';
export function glass(m,y,z,r,back=false){
  m.group(0,y,z,back?Math.PI:0,()=>{
    surface(m,finish.crystal,()=>{
      const lens=(a,t)=>{
        const w=t*r;
        return [w*Math.sin(a),w*Math.cos(a),r*.274*(1-t*t)];
      };
      sheet(m,(u,v)=>lens(tau*u,v),24,8,(u,v)=>{
        const h=v*Math.cos(u*tau),c=h<-.56?0x169cad:h<-.26?0x26628b:
          h<-.04?0x273d62:h<.249?0x418db1:0x88d0d7;
        return tint(c,1.079-.667*v*v*v);
      });
      // A curved, broken reflection on the convex objective.
      sheet(m,(u,v)=>{
        const [x,h,d]=lens((u-.59)*1.867,.691+.194*Math.sin(u*Math.PI)*v);
        return [x,h,d+.001];
      },10,3,(_u,v)=>v>.67?0x85d5ec:0xe6ffff);
      m.ellipsoid(-.353*r,.274*r,.231*r,.091*r,.092*r,.056*r,pearl,9,5);
    });
  });
}
