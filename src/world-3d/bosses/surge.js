import {gold,sides,gleam,pearl,bead,gem,ice,pink} from './forms.js';
import {vane,vaneTip} from '../creatures/vanes.js';

// Loose strands spiral into the main locks. Their fall echoes the bend
// in the tail, leaving the conch and the face visible on a strike.
export function surf(m,p,s){
  if(s.moon){
    for(let i=0;i<3;i++){
      const x=-.163-.107*i,y=.197-.082*i,z=.041-.073*i;
      const path=[[-.102,.213,-.145,.054,0x8134a2],[x-.116,y+.038,z-.131,.065,0x5f2b8c]];
      for(let j=0;j<=10;j++){
        const a=2.497+j*.639,r=.163-.0122*j;
        path.push([x-.107+r*Math.cos(a),y-.094+r*Math.sin(a),z+.013*j,.062-.003*j,
          i%2?0x873fb9:j<6?0x662d99:0xb583e9]);
      }
      m.curve(path,9);
      if(!m.coarse)m.curve(path.slice(2).map(([a,b,c,r],j)=>[a,b+r*.221,c+r*.91,j===0?.001:.007,j%2?0xc489ec:0xeac6f2]),5);
      bead(m,x-.107,y-.094,z+.116,.033,pearl);
    }
    return;
  }
  for(const d of sides){
    for(let i=0;i<3;i++){
      const z=-.125-.052*i;
      const x=d*(.383+.047*i);
      vaneTip(m,[d*.152,.192,-.143],[x,.077-.091*i,z],
        [x+d*.04,-.294-.07*i,z+.181],[d*.078,-.031,.061],i===1?p.c:0x158b82,ice);
    }
    m.curve([[d*.118,.303,-.068,.014,gold],[d*.211,.29,-.032,.011,gleam],
      [d*.34,.116,.18,.013,gold],[d*.293,.044,.063,.009,gold]],6);
    for(let j=0;j<=5;j++){
      const u=j/5;
      bead(m,d*(.211+.129*u),.29-.174*u,-.032+.212*u,.026-.009*u,pearl);
    }
    gem(m,d*.274,.224,.186,.041,gold);
  }
}
export function moonFan(m,p,x,y,z){
  // A divided fluke. Each lobe has its own scalloped edge and rays.
  for(const d of sides){
    const k=d===1?0x844abb:0x4b2b93,rows=[];
    const curve=.042*Math.sin(p.t*4.156+.577*d);
    for(let j=0;j<=12;j++){
      const f=j/12,u=Math.sin(Math.PI*f),w=f*f;
      rows.push([[x-.056*f,y+.055*f,z+d*.026*f],
        [x-.018-.261*f-.126*u+.038*d*u,y+.117*u+.201*d*f+.011*Math.sin(18.849*f)+curve*w,
          z+d*(.018+.118*u+.148*w)+curve]]);
    }
    const at=vane(m,rows,k,0xd06fce,{camber:.027,vein:pink});
    m.curve(rows.map(([_,q],i)=>[...q,i===12?.004:.011,i%2?gleam:0xf3aadb]),5);
    if(!m.coarse)for(let i=1;i<=5;i++)m.curve([.11,.46,.704,.95].map(v=>[...at(i/6,v,.006),.005,0xe8c8ff]),5);
  }
}
export function seaLace(m,p,skin){
  for(let j=0;j<5;j++){
    const [x,y,z]=skin(.25,.456+.103*j);
    vaneTip(m,[x+.038,y+.067,z],[x-.037,y-.029,z+.026],[x-.118,y-.041-.027*j,z+.065],
      [.017,.059,.019],0x1aac95,j%2?ice:gleam);
  }
  const rim=[];
  for(let i=0;i<=10;i++){
    const a=i*.22;
    rim.push([.079+.149*Math.cos(a),.009-.162*Math.sin(a),.03+.102*Math.sin(a),.019-i*.0015,gold]);
  }
  m.curve(rim,6);
}
