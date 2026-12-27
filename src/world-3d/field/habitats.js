import { boulder,pebble } from '../../preview-3d/strata.js';
import { leaflet,whorl } from '../../preview-3d/botany.js';
import { finish as F,surface } from '../../preview-3d/surfaces.js';
import { mix } from '../../preview-3d/carpentry.js';
import { sides,tau,teak,wood,cedar,jute,pearl,rosette } from './details.js';

const p=[0x143428,0x235424,0x4a8621,0x87ba22,0xd1de38];
const granite=[0x272835,0x443847,0x625862,0x919190,0xaab08e];
const earth=[0x462426,0x672c24,0x844c2d,0x957553,0x94984d];

export function margin(m,w,d,h,tint,water,lod){
  const dark=mix(tint,0x392338,.638),middle=mix(tint,0x4f3124,.27);
  const rows=water?
    [[.003,w*.93,d*.93,0x243d45],[.27*h,w,d,0x245160],[.79*h,w*.922,d*.923,0x36796e],
      [.923*h,w*.806,d*.792,0x2cb497],[h,0,0,0x247ba0]]:
    [[.006,w*.894,d*.869,dark],[.318*h,w,d,dark],[.726*h,w*.923,d*.935,middle],
      [.93*h,w*.672,d*.734,tint],[h,0,0,mix(tint,0xf0c14b,.138)]];
  surface(m,water?F.pool:F.earth,()=>m.lathe(rows,lod?9:18,true,true));
  if(lod)return;
  for(let i=0;i<11;i++){
    const a=i*2.39997,q=Math.cos(a*4.587),x=Math.sin(a)*w,z=Math.cos(a)*d;
    const col=i%3===0?0x786c6d:i%2?0x988364:0xbc8847;
    if(water||i%2===0)pebble(m,x*.914,.008,z*.914,.066+.024*q,.096+.029*q,.058,col,a);
    if(i%3!==1)m.group(x*.853,h*.452,z*.853,a,()=>{
      for(let j=-1;j<=1;j++){
        leaflet(m,[0,0,0],[.029*j,.09,.017],[.064*j,.139+.054*q-.021*j,.052],[1,0,0],.026,p[1],p[j===0?4:3]);
      }
    });
    if(!water||i%2===1)continue;
    surface(m,F.pool,()=>{
      const ripple=(t,r)=>[w*r*Math.sin(a+t),h+.002-h*r*.084,d*r*Math.cos(a+t)];
      for(let j=0;j<5;j++){
        const r=.534+.134*q;
        m.quad(ripple(.119*j,r),ripple(.119*j+.119,r),ripple(.119*j+.119,r+.021),ripple(.119*j,r+.021),i%4?0xa9eace:0x6cceca);
      }
    });
  }
}

function fern(m,x,y,z,angle,scale,lod){
  m.group(x,y,z,angle,()=>{
    for(let j=0;j<(lod?3:5);j++)m.group(0,0,0,j*1.794,()=>{
      const leaf=t=>[.025*t,.206*Math.sin(2.781*t)+.023*j*t,.244*t];
      const stem=Array.from({length:8},(_,i)=>[...leaf(i/7),.009-.00086*i,p[3]]);
      m.sweep(stem,4);
      for(let i=1;i<8;i++){
        const t=i/7,[x,y,z]=leaf(t),w=.087*Math.sin(t*2.842);
        for(const d of sides)leaflet(m,[x,y,z],[x+w*d*.512,y+.011,z+.021],
          [x+w*d,y-.019,z+.072],[0,.42,1],.022,p[i%2+1],p[4]);
      }
    });
  },scale);
}

export function refuge(m,rock,lod){
  if(rock) {
    m.group(0,.035,-.047,0,()=>boulder(m,.526,.364,.398,granite,7,.121,true));
    if(!lod)for(const d of sides){
      m.group(.341*d,.059,.065,.365*d,()=>boulder(m,.187,.22,.192,granite,3,.128,true));
      m.group(.252*d,.289,-.186,d,()=>whorl(m,p,.232,9,-.327,1,4));
      fern(m,d*.376,.067,.176,d,.763,lod);
    }
  }else{
    m.group(.015,.077,-.236,.04,()=>boulder(m,.435,.493,.264,earth,1,.076));
    m.ellipsoid(0,.191,-.028,.316,.246,.109,0x251720,11,6);
    // Earth bank with rough shoulders and a recess under the capstone.
    for(let i=-3;i<=3;i++){
      const a=i*.48,x=.337*Math.sin(a),y=.097+.294*Math.cos(a);
      m.group(x,y,-.022,0,()=>boulder(m,.13,.161,.183,earth,8+i,.14),1,.288,-.37*a);
    }
    m.group(0,.518,-.192,.37,()=>whorl(m,p,.32,9,-.402,1,4));
    if(!lod)fern(m,.334,.103,.158,-.145,.491,lod);
  }
}

export function nest(m,lod,active){
  surface(m,F.cane,()=>{
    m.lathe([[.114,.216,.194,teak],[.186,.308,.261,wood],[.307,.372,.328,cedar],
      [.349,.351,.311,jute],[.348,.279,.254,wood],[.276,.214,.201,teak],[.253,0,0,teak]],lod?8:14,true,true);
    for(let k=0;k<(lod?1:4);k++){
      const r=.292+.026*k,h=.201+.044*k;
      const row=Array.from({length:25},(_,i)=>{
        const a=i*tau/24+k*1.537,q=.011*Math.sin(a*6+k*.713);
        return [(r+q)*Math.sin(a),h+.012*Math.cos(5*a),(r+q)*.889*Math.cos(a),.018,k%2?cedar:jute];
      });
      m.sweep(row,4,true);
    }
    if(!lod)for(let i=0;i<29;i++)m.group(0,.189+.029*(i%5),0,i*2.39996,()=>{
      m.sweep([[-.107,-.024,.261,.009,wood],[.004,.011,.324,.011,i%2?0xf2b757:cedar],
        [.137,.049,.324,.009],[.259,.066,.314,.002]],4,true);
    });
  });
  if(active)for(const d of sides)m.ellipsoid(.197*d,.353,.187,.066,.096,.064,pearl,8,5);
}

export function oldWood(m,owl,lod){
  surface(m,F.bark,()=>{
    m.lathe([[0,.372,.296,teak],[.148,.344,.246,wood],[.298,.276,.206,0x8f5425],
      [.483,.307,.206,0x75411f],[.668,.304,.211,0x98512a],[.767,.287,.224,wood],
      [.841,.271,.208,0xa86124],[.85,0,0,jute]],15,true,true);
    for(let i=0;i<(lod?5:11);i++){
      const a=i*2.399;
      m.group(0,0,0,a,()=>{
        m.curve([[0,.057,.429,.003,wood],[.019,.099,.337,.05,cedar],
          [0,.218,.236,.053,wood],[.013,.421,.193,.018,teak]],6);
        if(i%2===0)m.curve([[.01,.314,.236,.009,teak],[.031,.399,.257,.027,wood],
          [0,.616,.244,.023,cedar],[.013,.826,.207,.003,teak]],5);
      });
    }
    if(owl)m.curve([[.123,.567,0,.127,wood],[.221,.797,.031,.096,wood],[.245,.911,.052,.073,cedar]],9);
  });
  m.group(0,.499,.22,0,()=>{
    // A cut lip, inner cambium and deep opening that holds the bird.
    surface(m,F.bark,()=>m.lathe([[-.09,.229,.294,teak],[-.03,.266,.301,wood],
      [.052,.279,.318,0x985121],[.108,.241,.286,cedar],[.112,.211,.245,0xffbf67],
      [.069,.178,.207,0x754327],[-.006,.16,.196,0x2b1721],[-.006,0,0,0x261a17]],17,true,true),null);
  },1,Math.PI*.5);
  if(!lod){
    for(const d of sides){
      fern(m,d*.307,.114,.091,d,.466,lod);
      m.group(.153*d,.776,.043,.31,()=>whorl(m,p,.259,8,-.583,1,4));
    }
    if(owl)for(let i=0;i<3;i++){
      const r=.116-i*.018;
      m.ellipsoid(-.325,.323+i*.119,.032,r,.034,r,0xf6d58c,9,4);
      m.ellipsoid(-.319,.339+i*.119,.031,.917*r,.037,.928*r,0xc46524,9,4);
    }
  }
}

export function perch(m,lod){
  surface(m,F.bark,()=>{
    m.curve([[-.304,.023,-.076,.146,teak],[-.326,.193,-.138,.095,wood],
      [-.262,.383,-.131,.084,cedar],[-.281,.583,-.171,.057,wood],[-.193,.686,-.173,.033,wood]],8);
    m.curve([[-.281,.319,-.164,.084,teak],[-.123,.39,-.03,.065,wood],
      [.034,.402,0,.058,cedar],[.238,.393,.039,.038,wood],[.403,.466,.095,.012,wood]],8);
    m.curve([[.113,.401,.031,.027,teak],[.278,.362,-.067,.019,wood],[.319,.416,-.16,.011,wood]],6);
  });
  m.group(-.227,.659,-.167,.42,()=>whorl(m,p,.236,lod?5:8,-.387,1,4));
  rosette(m,.373,.444,.081,.119,p[2],5,.468);
  if(!lod)fern(m,-.264,.088,.165,.196,.437,lod);
}
