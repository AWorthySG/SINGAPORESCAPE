import {shade,pearl} from './shapes.js';
import {contour} from './contour.js';
import {claw} from './detail.js';

export function paddedFoot(m,x,y,z,r,c,extend=0){
  m.group(x,y,z,0,()=>{
    const sole=shade(c,.61);
    contour(m,[[-.91,0,.01,.01],[-.66,.73,-.43,.61],[-.09,.94,-.63,.84],
      [.59,.996,-.61,.543],[1.09,.899,-.574,.323],[1.39,0,-.16,-.16]],
      c,{belly:sole,n:10});
    if(m.coarse===2)return;
    for(let i=-1;i<=1;i++){
      const t=i*i,a=t*.14;
      m.group(i*.581,-.185,1.137-a,.109*i,()=>{
        contour(m,[[-.62,0,0,0],[-.356,.366,-.377,.402],[.113,.397,-.449,.47],
          [.488,.3,-.394,.289],[.637,0,-.13,-.13]],c,{belly:sole,n:8});
        if(extend>.02)claw(m,0,.013,.39,.134,.177+extend*.577,pearl,i*.079);
      });
    }
  },r);
}
