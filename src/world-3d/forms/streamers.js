import {gold,shade,sides} from '../creatures/shapes.js';
import {vane,vaneTip} from '../creatures/vanes.js';

// Origin, height and droop of each ribbon are taken from the rump. The
// colour breaks follow the vane around its arch even in the low LOD.
const trains=[
  // outer reach, rise, return, width, count
  [.684,.424,.351,.184,3],
  [.663,.588,.38,.281,4],
  [.719,.384,.317,.436,4],
  [.762,.294,.337,.153,3],
  [.482,.644,.272,.138,4],
  [.787,.517,.383,.483,5],
];
export function streamers(m,p,pose,h){
  const fire=p.key==='phoenix_chick';
  const [back,rise,tip,spread,n]=trains[pose.profile];
  const sway=.038*Math.sin(4.47*p.t);
  for(let j=-n;j<=n;j++){
    const u=j/n,w=Math.abs(u);
    const rows=[],base=fire?j%2?0xff8624:0xdc3332:j%2?0x115762:0x163044;
    const edge=fire?j%2?gold:0xff8222:j%2?0x39ac8b:0x467195;
    const height=(rise*(1-.357*w)+.093*Number(fire))*(1-p.hit*.264);
    const length=(back-.136*w)*(fire?.947:1);
    const returnArc=fire?.114+w*.087:tip;
    const bend=p.t*6.41-j*.381;
    const stations=m.coarse?8:16;
    for(let i=0;i<=stations;i++){
      const t=i/stations,bow=Math.sin(t*Math.PI);
      const x=u*t*spread+sway*t+.063*Number(fire)*Math.sin(bend)*t*t;
      const y=h-.012+height*(Math.sin(t*2.813)*.829+.143*t)-returnArc*(.724*t**3)+
        (fire?.099*Math.sin(bend+t*7.31)*t*t:.016*t*Math.sin(3.11*p.t));
      const z=-.129-(length-.067)*Math.sin(1.559*t**1.364);
      const r=(.018+.069*bow**.611)*(i===stations?.053:1);
      const s=(w+.36)*r*.573;
      const a=t*2.973-1.447;
      const dy=Math.cos(a)*r,dz=-Math.sin(a)*r;
      rows.push([[x-s,y-dy,z-dz],[x+s,y+dy,z+dz]]);
    }
    const at=vane(m,rows,base,edge,{axis:[-.665,.736,.152],camber:.023});
    if(!m.coarse||fire)m.sweep([.09,.26,.46,.71,.941].map(t=>[...at(t,.5,.004),.0095*(1-t*.75),edge]),5);
    if(fire&&Math.abs(j)%2===1){
      const [x,y,z]=at(.811,.461,.001);
      vaneTip(m,[x,y,z],[x+.055*u,y+.084,z-.021],
        [x+.074*u,y+.197+.064*Math.sin(bend),z-.105],[.056,.017,0],gold,0xff8227);
    }
  }
}
export function hackles(m,p,form,h){
  const fire=p.key==='phoenix_chick';
  for(const d of sides){
    const qty=form.extra?7:5;
    for(let i=0;i<qty;i++){
      const u=i/(qty-1);
      const y=h+.202-.106*u,x=.095+.065*u,z=.185-.201*u;
      const tip=fire?0xffec8c:0xfec438;
      vaneTip(m,[d*x*.514,y,z],[d*(x+.024),y-.055,z+.047],
        [d*(x+.063),y-.14*form.mane,z-.024-.063*u],[.026*d,.004,.043],i%2?tip:0xff7624,0xc22b27,[d,.117,.311]);
    }
  }
}
export function crownFlames(m,p,f){
  const fire=p.key==='phoenix_chick';
  if(fire){
    for(let i=-2;i<=2;i++){
      const w=Math.abs(i),x=.067*i;
      const h=.28+.096*f.mane-.066*w;
      const back=.225+.021*f.profile+.029*w;
      vaneTip(m,[.019*i,.099,.033],[x*.917,h*.724,-back*.304],
        [x,h+.031*Math.cos(4.4*p.t+i),-back],[.059,.009*i,0],gold,0xf56117);
    }
  }else{
    for(const d of sides){
      m.curve([[d*.046,-.026,.117,.028,0xce1722],[d*.054,-.112,.126,.049,0xf12224],
        [d*.033,-.153,.123,.024,0xd32524]],7);
    }
    for(let i=0;i<(f.extra?6:4);i++){
      const z=.099-i*.047;
      const end=(.191+.044*Math.sin(i*1.067)+.019*i)*(1+.463*(f.mane-1));
      const c=shade(0xf4292a,1-i*.043);
      m.curve([[0,.093,z,.038,c],[0,.148,z-.009,.042,c],
        [.013*Math.sin(p.t*5),end-.025,z-.024,.026,c],[0,end,z-.029,.014,0xfc5338]],8);
    }
  }
}
