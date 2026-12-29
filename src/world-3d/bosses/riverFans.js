import {vane,vaneTip} from '../creatures/vanes.js';
import {sides,gold,gleam,cream,ice} from './forms.js';

// Two flexible lobes continue past the sweep of the river dragonfish.
export function fork(m,p){
  for(const d of sides){
    const rows=[];
    for(let j=0;j<=8;j++){
      const u=j/8,f=Math.sin(Math.PI*u),wave=.091*Math.sin(5.17*p.t-u*3.71);
      rows.push([[.073*d*u,.023*d*u,-.209*u],
        [u*(wave+.193*d),d*(.014+.294*u+.103*f),-.017-.288*u-.243*f]]);
    }
    const at=vane(m,rows,0x088e78,0x03698a,{camber:.051,vein:gold});
    m.curve(rows.map(([a,b],j)=>[...b,j===8?.003:.017,j%2?gold:gleam]),6);
    if(!m.coarse)for(let i=1;i<5;i++){
      m.curve([.131,.322,.664,.986].map(u=>[...at(i/5,u,.009),.006,i%2?cream:0x69eda3]),5);
    }
  }
}
export function cascade(m,p,d){
  const base=[d*.189,.029,-.036];
  for(let j=0;j<4;j++){
    const shift=.077*Math.sin(5.43*p.t-j*.64);
    const x=d*(.376+j*.041+shift);
    const path=[base,[d*.33,-.164,-.116],[x,-.207+j*.076,-.309-j*.024],
      [x,-.106+j*.082,-.48-j*.031]];
    vaneTip(m,path[0],path[2],path[3],[d*.018,.073,.026],j%2?0x186f7d:0x24b29b,ice);
    m.curve(path.map((q,i)=>[...q,i===3?.003:.011,j%2?ice:gold]),6);
  }
}
