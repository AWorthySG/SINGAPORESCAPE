import {vane,vaneTip} from './vanes.js';
import {shade,gold,sides} from './shapes.js';
import {contour,plate} from './contour.js';

export function sail(m,p,back,fern,sun){
  const {mane=1,rays=3}=p.form||{};
  const c=fern?0x88af2a:sun?0xff9e1c:0xe9472a;
  const rim=fern?0x2d6b1b:sun?0xcb442c:0x942719;
  const length=(fern?.227:sun?.149:.116)*(.67+.33*mane);
  const n=(fern?8:6)+Math.floor(rays*.44);
  const membrane=[];
  for(let i=0;i<=n;i++){
    const t=i/n,z=-.321+.565*t;
    const [x,y]=back(z,0);
    const h=length*(.334+.711*Math.sin(Math.PI*t*(sun?.672:.847)));
    const base=[x,y-.017,z],tip=[x+.012*Math.sin(i),y+h,z-.109];
    membrane.push([base,[x,y+h*.701,z-.081]]);
    vaneTip(m,base,[x,y+h*.564,z-.039],tip,[0,.009,.052],
      i%3?c:shade(c,1.156),rim,[1,0,0]);
  }
  vane(m,membrane,c,rim,{axis:[1,0,0],camber:.006});
  if(fern)for(const d of sides)for(let i=0;i<5;i++){
    const z=.189-.081*i;
    const [x,y]=back(z,d*.674);
    vaneTip(m,[x*.842,y-.016,z],[x*1.29,y+.074,z-.098],
      [x*1.566,y+.121,z-.204],[.049*d,.027,0],
      i%2?0x97ba31:0x72a337,0x3e741a,[0,1,0]);
  }
}

export function frill(m,p,sun){
  const {fan=1}=p.form||{};
  const spread=(.88+.211*p.hit+.046*Math.cos(p.t*4))*(.64+.36*fan);
  if(sun){
    const h=.194*spread;
    const skin=contour(m,[[-.174,0,-.061,-.061],[-.119,.071,-.155,.011],
      [-.04,.104,-h,.011],[.026,.091,-h-.002,-.028],[.086,.044,-.107,-.013],[.121,0,-.04,-.04]],
      0xe76924,{n:14,belly:0xf9a61e});
    for(const d of sides)for(let i=0;i<4;i++){
      plate(m,skin,.059-.044*i,d*2.257,.023,.714,i%2?gold:0xef8121,.012);
      const y=.064+i*.023;
      vaneTip(m,[.042*d,y-.066,-.036],[.103*d,y+.018,-.101],
        [.147*d,y+.114*spread,-.241+.019*i],[0,.028,.034],0xffb123,0xcb4527);
    }
    return;
  }
  for(const d of sides){
    const edges=[];
    for(let j=0;j<=8;j++){
      const a=j*2.626/8;
      const x=Math.sin(a)*d,y=Math.cos(a);
      const root=[.068*x,.064*y,-.057];
      const dist=(.267+.018*Math.sin(j*1.526))*spread;
      const tip=[x*dist,y*dist*(y<0?.617:.932),-.169+.017*(j%2)];
      edges.push([root,tip]);
      if(!m.coarse)m.curve([[...root,.013,0xa33124],
        [x*dist*.741,y*dist*(y<0?.491:.726),-.121,.009,0xff6736],
        [tip[0]*1.073,tip[1]*1.076,tip[2]-.017,.001,gold]],5);
    }
    vane(m,edges,0xe84423,0xffab37,{camber:.014,vein:0xff6e22});
  }
}

export function pads(m,pos,x,j,tile,k){
  const [u,y,z]=pos,c=tile?0x44ada4:0xde9748;
  m.group(u,y,z,.349*j+x*.241,()=>{
    const pad=contour(m,[[-.031,0,0,0],[-.017,.017,-.009,.011],
      [-.002,.024,-.008,.011],[.014,.026,-.009,.009],
      [.032,.018,-.006,.006],[.037,0,0,0]],k,{n:8,belly:c});
    if(!m.coarse)plate(m,pad,.011,0,.011,.939,c,.003);
  });
}
