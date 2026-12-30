import {shade,pearl} from './shapes.js';
import {contour} from './contour.js';
import {claw} from './detail.js';

export function paddedFoot(m,x,y,z,r,c,extend=0){
  m.group(x,y,z,0,()=>{
    const sole=shade(c,.567),toe=shade(c,1.116),nail=shade(c,.843);
    contour(m,[[-.91,0,.01,.01],[-.66,.73,-.43,.61],[-.09,.94,-.63,.84],
      [.42,1.016,-.61,.601],[.99,.824,-.531,.304],[1.37,0,-.16,-.16]],
      c,{belly:sole,n:10});
    if(m.coarse===2)return;
    for(let i=-1;i<=1;i++){
      const t=i*i,a=t*.203;
      m.group(i*.671,-.172,1.126-a,.177*i,()=>{
        contour(m,[[-.777,0,0,0],[-.408,.369,-.375,.429],[.109,.406,-.484,.566,0,toe],
          [.481,.294,-.442,.313],[.637,0,-.13,-.13]],c,{belly:sole,side:nail,n:8});
        if(extend>.02)claw(m,0,.013,.39,.134,.177+extend*.577,pearl,i*.079);
        else if(!m.coarse)m.sweep([[0,.251,.244,.111,c],[0,.146,.511,.106,nail],
          [0,.03,.619,.057,sole],[0,-.091,.638,.003,sole]],5,true);
      });
    }
  },r);
}
