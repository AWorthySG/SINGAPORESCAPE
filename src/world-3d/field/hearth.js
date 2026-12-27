import {finish as F,surface} from '../../preview-3d/surfaces.js';
import {courses,mix} from '../../preview-3d/carpentry.js';
import {pebble} from '../../preview-3d/strata.js';
import {sides,tau,wood,teak,cedar,slate,ink,jute,gold} from './details.js';

// The front consists of wedge-shaped voussoirs. Their visible inner
// surfaces surround the coals, including when the camera is off-axis.
export function arch(m,z,h,r,lod,c) {
  const dark=mix(c,0x341a24,.491),light=mix(c,0xffcc80,.315);
  m.ellipsoid(0,h,z-.005,r*.912,r*.87,.038,0x2c1515,16,8);
  m.box(0,h*.612,z-.004,r*1.817,.813*h,.06,0x38171a);
  const n=lod?7:11;
  surface(m,F.masonry,()=>{
    for(let j=0;j<n;j++){
      const a=(j+.026)*Math.PI/n,b=(j+.972)*Math.PI/n;
      const p=(k,t,d)=>[r*t*Math.cos(k),h+r*t*Math.sin(k),z+d];
      const v=j===Math.floor(n/2),l=v?1.301:1.173,e=v?.094:.079;
      const col=j%3===0?light:j%3===1?c:mix(c,dark,.21);
      m.quad(p(a,l,e),p(b,l,e),p(b,.819,e),p(a,.819,e),col);
      m.quad(p(a,l,e),p(a,l,-.114),p(b,l,-.114),p(b,l,e),light);
      m.quad(p(a,.819,e),p(b,.819,e),p(b,.819,-.048),p(a,.819,-.048),dark);
      for(const k of [a,b])m.quad(p(k,l,e),p(k,.819,e),p(k,.819,-.078),p(k,l,-.078),dark);
    }
  });
  for(const d of sides){
    for(let j=0;j<2;j++)m.block(d*r,h*(.336+.434*j),z+.029,.342*r,h*.393,.107,j?light:c,.011);
    m.rod(-.161,.104,z+.025*d,.143,.112,z-.033*d,.032,teak,7);
  }
  if(!lod)for(let j=-3;j<=3;j++)m.ellipsoid(r*.188*j,.122,z+.026,.036,.028,.033,
    j%2?0xf68221:0xb73312,6,4);
}

export function stack(m,x,z,lod){
  const brick=0x98604a;
  surface(m,F.masonry,()=>{
    m.group(x,0,z,0,()=>{
      courses(m,0,0,[[.709,.419,.417,.04,0x653932],[.799,.386,.384,.031,0xbe815a],
        [.82,.306,.306,.029,0x744637],[1.144,.306,.306,.026,brick],
        [1.161,.381,.382,.031,0xab7151],[1.231,.377,.378,.03,0xe09969],
        [1.239,.34,.346,.031,0xc8845c],[1.242,.223,.223,.026,ink],[1.244,.211,.213,.016,ink]]);
      if(lod)return;
      for(let j=0;j<3;j++)for(const d of sides)for(const a of [0,Math.PI/2])m.group(0,.875+.108*j,0,a,()=>{
        const w=j%2?.148:.307;
        if(j%2)for(const b of sides)m.block(b*.079,0,.147*d,w,.098,.049,brick,.008);
        else m.block(0,0,.147*d,w,.098,.049,d>0?brick:wood,.008);
      });
    });
  });
}
export function ovenTop(m,clay,lod){
  if(clay){
    surface(m,F.masonry,()=>m.group(0,0,-.043,0,()=>{
      m.lathe([[.737,.207,.192,0xa63f19],[.811,.15,.145,0x9b3e21],
        [.833,.144,.139,0xd65321],[.909,.133,.127,0xa14220],[.922,.173,.169,0xeb6f31],
        [.966,.166,.162,0xffad76],[.978,.139,.138,0xf18b49],[.978,.104,.103,0x682923],
        [.918,.094,.094,0x371618],[.911,0,0,ink]],16,true);
    }));
    return;
  }
  m.group(0,0,0,0,()=>surface(m,F.masonry,()=>{
    courses(m,0,0,[[.062,.904,.711,.069,0x654747],[.536,.904,.723,.069,0x604240],
      [.637,.864,.69,.072,0x76564d],[.719,.769,.647,.074,0x654441],
      [.791,.551,.573,.083,0x826254],[.822,.324,.481,.091,0x966a51]]);
    for(let i=-3;i<=3;i++){
      const a=i*.32;
      for(let j=-2;j<=2;j++)m.group(.447*Math.sin(a),.43+.373*Math.cos(a),j*.154,0,()=>{
        m.block(0,0,0,.139,.066,.147,(i+j)%3?0xa2775f:0x855641,.011);
      },1,0,-a);
    }
  }));
  stack(m,-.161,-.064,lod);
}

export function embers(m,lod){
  for(let i=0;i<10;i++){
    const a=i*tau*.1;
    pebble(m,.319*Math.sin(a),.003,.312*Math.cos(a),.115,.129+.042*(i%2),.119,i%3?0x776867:0x544956,a);
  }
  for(const d of sides){
    surface(m,F.bark,()=>{
      m.rod(-.301,.107,.177*d,.283,.133,-.168*d,.071,wood,9);
      m.rod(.282,.133,-.168*d,.297,.135,-.176*d,.064,jute,10);
      m.rod(-.302,.107,.179*d,-.319,.106,.188*d,.062,cedar,10);
    });
  }
  if(!lod)for(let i=-3;i<=3;i++)m.ellipsoid(.061*i,.144,.112,.044,.029,.066,i%2?0xb33217:gold,6,3);
}
export function pan(m,x,y,z,r){
  m.group(x,y,z,0,()=>{
    surface(m,F.zinc,()=>m.lathe([[0,.524,.524,ink],[.073,.699,.693,ink],[.241,.872,.863,0x313142],
      [.587,.993,.981,0x414253],[.624,1.036,1.028,slate],[.7,1.022,1.014,0x858496],
      [.737,.914,.911,ink],[.421,.826,.817,ink],[.412,0,0,ink]],21,true,true));
    surface(m,F.wet,()=>m.ellipsoid(0,.533,0,.891,.061,.893,0xc15b23,14,5));
    for(let i=0;i<7;i++){
      const a=tau*i/7;
      m.ellipsoid(.568*Math.sin(a),.574,.552*Math.cos(a),.115,.114,.149,i%3?0xe19a28:0x71912e,6,4);
    }
  },r);
}
