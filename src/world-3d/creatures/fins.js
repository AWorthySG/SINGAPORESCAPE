import { shade, pearl, dark, gold, sides } from './shapes.js';
import { bead, badge } from '../../preview-3d/models/figure.js';

// Split the curved dorsal sail into rays so its tip can lag behind a turn.
export function sail(m,p,h,fin,body) {
  const banner=p.key==='coral_bannerfish',skipper=p.key==='mudskipper';
  const x=Math.sin(p.t*5-.7)*.107;
  let a,b;
  for(let i=0;i<10;i++){
    const u=i/9;
    const start=[0,h*(.792-.14*u),.222-u*.529];
    const end=[x*u,h+.017+(banner?.244:skipper?.221:.104)*Math.sin(2.974*u+.034),.197-u*(banner?.915:.526)];
    const tone=banner?[0xf87625,0xf6a328,dark,pearl,pearl,dark,0xf9841c,gold,gold,dark][i]:i%3?fin:shade(body,1.131);
    if(i) {
      m.quad(a,start,end,b,tone);
      m.rod(...b,...end,banner?.023:.012,shade(tone,.72),6);
    }
    m.rod(...start,...end,i===1?.021:.01,skipper?gold:shade(tone,1.212),6);
    a=start;b=end;
  }
  if(banner)m.curve([[0,.221,.213,.033,dark],[0,.421,.041,.054,0xff851c],
    [x*.72,.504,-.263,.036,0xffb52e],[x,.334,-.714,.023,pearl],[x*2,.236,-.927,.001]],7);
}
export function streamers(m,p,d,f) {
  const dawn=p.key==='solstice_koi';
  const rim=dawn?0x30b99d:0x77bbdb;
  m.curve([[.063*d,.154,.271,.039,gold],[.133*d,.303,.2,.032,0xe08227],
    [.118*d,.382,.108,.013],[.091*d,.37,.023,.001]],7);
  if(dawn)badge(m,.186*d,.133,.16,.052,gold,6);
  for(let j=0;j<4;j++){
    const z=-.442+.173*j;
    m.group(d*(.187+.023*j),-.128+.064*f-.064*Math.cos(j),z,d*.362,()=>{
      const r=.097+.021*Math.cos(j*2);
      m.ellipsoid(0,.001,0,r,r,r*1.317,0xfff6dc,9,6);
      m.curve([[0,.077,.011,.017,rim],[d*.066,.033,.059,.023],
        [d*.029,-.034,.077,.009],[d*.007,-.011,.087,.004]],6);
    });
  }
}
export function ribbonFins(m,p,rows,c) {
  const eel=p.key==='void_eel',pony=p.key==='spotted_seahorse';
  for(let i=1;i<rows.length-2;i++){
    const [h,r,,,z,,x]=rows[i], [j,u,,,v,,b]=rows[i+1];
    const side=pony?1:-1,w=pony?.119:.176;
    const ridge=t=>[x+side*(r+.081)+(b-x)*t,h+(j-h)*t,z+(v-z)*t];
    const tip=t=>[ridge(t)[0]+side*w*(.52+.28*Math.cos(5.491*t+i)),ridge(t)[1]-.059,ridge(t)[2]-.071];
    m.quad([x+side*r*.56,h,z],[b+side*u*.57,j,v],ridge(1),ridge(0),shade(c,.83));
    for(let k=0;k<3;k++){
      const q=k/3,f=(k+1)/3;
      m.quad(ridge(q),ridge(f),tip(f),tip(q),k%2?c:shade(c,1.21));
      if(!m.coarse)m.rod(...tip(q),...ridge(q),.009,shade(c,.648),5);
    }
    if(eel)badge(m,x,h,z+r,.039,0xfcb2fa);
    if(pony)for(const d of sides)bead(m,x+r*.47*d,h,z+r*.834,.023,0x7d311f);
  }
}
