import {vane,vaneTip} from '../creatures/vanes.js';
import {bead,brass,gold,gleam,cream,ice,pink,sides} from './forms.js';

// Edges carried by the shoulders. Shadow streams trail the Sovereign
// as they advance. Give the demon a layered, broad-shouldered cuirass.
export function shroud(m,p,d) {
  for(let i=0;i<3;i++){
    const sweep=.082*Math.sin(3.36*p.t+i)+.115*p.drive;
    const x=.437-.06*i,y=.156-.136*i,z=-.071-.071*i;
    const outer=[[.141,.15,-.072],[x-.119,.114,z],[x+.116,y+.136,z-.021],
      [x+.166+sweep,y+.288,z-.013],[x+.029+sweep,y+.432-.115*i,z-.161]];
    const inner=[[.108,.093,-.086],[x-.151,-.093,z],[x+.015,y-.103,z+.039],
      [x+.051+sweep,y+.233,z-.02],[x+.029+sweep,y+.432-.115*i,z-.161]];
    const rows=outer.map(([u,v,w],j)=>[[d*u,v,w],[d*inner[j][0],inner[j][1],inner[j][2]-.003]]);
    vane(m,rows,i%2?0x582375:0x411646,0x241229,{camber:.046,vein:0x962688});
    m.curve(rows.map(([q],j)=>[...q,.041-j*.01,j===3?0xd752ac:0x64258a]),7);
    if(!i)bead(m,...rows[3][0],.034,pink);
  }
}
export function hellPlate(m,d){
  for(let i=0;i<3;i++){
    const y=.122-.053*i,x=d*(.317+.029*i);
    vaneTip(m,[d*.177,y,-.156],[x,y+.075,-.019],[d*.444,y-.069,.109],
      [.016,.032,.108],i%2?0x601c2f:0x42212c,gold);
    const h=.067-.028*i;
    m.curve([[x,y+.019,-.027,.052,brass],[x+d*.087,y+.053,-.063,.043,0xe56a2b],
      [x+d*.143,y+.058+h,-.073,.027,gold],
      [x+d*(.172-.022*i),y+.073+2*h,-.119,.002,gleam]],7);
    m.curve([[d*.232,y+.023,.062,.006,brass],[d*.336,y+.074,.057,.016,gold],
      [d*.422,y-.014,.094,.013,gold],[d*.444,y-.067,.109,.002,brass]],6);
  }
}
export function sails(m,p,d){
  const luff=[[.145,-.127,-.129],[.246,.074,-.158],[.357,.322,-.206],[.414,.594,-.24]];
  const top=luff[3];
  m.curve(luff.map(([x,h,z],j)=>[d*x,h,z,.031-.005*j,j===3?gold:0x4a3941]),8);
  bead(m,top[0]*d,top[1],top[2],.033,gleam);
  const rows=[];
  for(let i=0;i<=8;i++){
    const u=i/8;
    const x=.236+.175*u-.019*u*u,y=.062+.498*u,z=-.156-.083*u;
    const flutter=.067*Math.sin(4.228*p.t+u*3.4)+p.drive*.058;
    rows.push([[d*x,y,z],[d*(x+.148-.099*u+.046*Math.cos(i*3.142)),y-.057,z-.109+flutter]]);
  }
  const cloth=vane(m,rows,0x2e3a71,0x506192,{camber:.05,vein:ice});
  m.curve(rows.map(([q])=>[...q,.012,gold]),6);
  const band=t=>m.curve([.031,.397,.709,.918].map(v=>[...cloth(t,v,.009),.016,cream]),6);
  band(.262);band(.605);
}
export function reefShelf(m,d){
  // A fouled ship's wheel, grown through with finger coral.
  for(let i=0;i<=4;i++){
    const a=i*.664,h=.18+.359*Math.cos(a),x=.41*d*Math.sin(a);
    m.rod(0,.14,-.249,x,h,-.26,.023,0x5d2c1c,7);
    m.rod(x,h,-.26,1.133*x,.18+.419*Math.cos(a),-.27,.025,brass,7);
    const tip=[1.133*x,.18+.419*Math.cos(a),-.27];
    bead(m,...tip,.04,gold);
    if(i!==2&&i!==3)continue;
    const path=[[x,h,-.263,.048,0x931e29],[x+.069*d,h+.093,-.218,.043,0xd92e35],
      [x+.077*d,h+.251,-.185,.036,0xf45537],[x+.153*d,h+.333,-.143,.018,0xff9066]];
    m.curve(path,8);
    for(let j=1;j<=2;j++){
      const [a,b,z]=path[j],sign=j%2?d:-d;
      m.curve([[a,b,z,.025,0xde4748],[a+sign*.061,b+.021,z,.024,0xe94b41],
        [a+sign*.079,b+.104,z+.031,.012,0xff8055]],7);
    }
  }
  const rim=[];
  for(let j=0;j<=14;j++){
    const a=j*Math.PI/14;
    rim.push([d*.405*Math.sin(a),.18+.357*Math.cos(a),-.257,.043,0x74432c]);
  }
  m.curve(rim,9);
}
