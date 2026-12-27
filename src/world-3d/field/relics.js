import { surface,finish as F } from '../../preview-3d/surfaces.js';
import { boulder,pebble } from '../../preview-3d/strata.js';
import { mix } from '../../preview-3d/carpentry.js';
import { tau,wood,teak,cedar,jute,ink,pearl,gold,sides,loop,rosette } from './details.js';

const blue=0x285fb3;
export const brick=0x954322,basalt=[0x342632,0x534055,0x674c58,0x705e76,0x9384a6];

export function cutaway(m,stone,beach,colour,lod){
  const p=stone?basalt:beach?[0x7f442c,0xc47c42,0xdba152,0xf0c174,0xffdf9d]:
    [0x4b251d,0x793d1c,colour,0xbb6f35,0xd49a5c];
  m.group(0,-.015,0,.107,()=>boulder(m,.499,.148,.434,p,2,.185));
  // An open front shows the bands of silt where the feature was cut.
  const s=lod?7:16,levels=[.066,.161,.209,.279,.317,.353],layers=[p[1],p[2],p[3],p[1],p[3],p[4]];
  const mark=(i,j,back)=>{
    const a=i/s*Math.PI*1.12-.19,high=Math.sin(Math.PI*i/s);
    const r=back?.472:.327-.014*Math.sin(i+j*3.15);
    return [Math.cos(a)*r,levels[j]*(.623+.412*high)+.013*Math.sin(3*a+2*j),-r*.848*Math.sin(a)];
  };
  surface(m,F.earth,()=>{
    for(let i=0;i<s;i++)for(let j=0;j<levels.length-1;j++){
      const a=mark(i,j),b=mark(i+1,j),c=mark(i+1,j+1),d=mark(i,j+1);
      const v=mark(i,j,true),w=mark(i+1,j,true),x=mark(i+1,j+1,true),y=mark(i,j+1,true);
      m.quad(a,b,c,d,layers[j]);m.quad(v,w,x,y,p[1]);
      if(j===levels.length-2)m.quad(d,c,x,y,i%3?p[3]:p[4]);
      if(i===0)m.quad(a,d,y,v,p[2]);
      if(i===s-1)m.quad(b,c,x,w,p[1]);
    }
  });
  for(let j=0,n=lod?9:22;j<n;j++){
    const a=j*tau/n,x=.474*Math.sin(a),z=.388*Math.cos(a),r=.06+.014*Math.sin(a*7);
    pebble(m,x,.027,z,r*1.42,.093+.021*Math.cos(a*5),r,p[2+j%3],a+.25);
    if(!lod)pebble(m,x*.721,.108,z*.811,r*.49,.052,r*.68,p[2+j%3],a);
  }
  if(!lod)for(let i=-1;i<=1;i++)rosette(m,i*.248,.319-.064*i*i,-.297+.032*i*i,.116,0x6e9829,6);
}

function flower(m,r,c) {
  for(let i=0;i<6;i++){
    m.group(0,0,0,i*tau/6,()=>{
      m.quad([0,0,.076*r],[.172*r,0,.408*r],[0,.003,.746*r],[-.17*r,0,.439*r],c);
      m.tri([0,.004,.188*r],[.052*r,.003,.443*r],[0,.007,.597*r],pearl);
    });
  }
  m.frustum(0,.002,0,.116*r,.116*r,.005,c,9);
}

// A curved body with a missing arc and a chip through one rim. Draw the
// pattern directly on the porcelain so it follows the broken edge.
export function shard(m,x,y,z,a,r,pitch,lod,green=false){
  m.group(x,y,z,a,()=>{
    const c=green?0x608057:pearl,accent=green?0xd6c795:blue,side=green?0x633719:0xe9ba8a;
    const n=lod?8:19;
    const p=(j,d,u)=>{
      const v=j/n*4.045-1.307,t=j===0||j===n?.662:j===4?.84:1,q=t*d;
      return [r*q*Math.sin(v),.417*r*q*q+u,r*q*Math.cos(v)];
    };
    surface(m,F.glaze,()=>{
      for(let j=0;j<n;j++){
        const lo=d=>p(j,d,0),hi=d=>p(j+1,d,0);
        m.tri([0,0,0],lo(.559),hi(.559),c);
        m.quad(lo(.559),lo(.629),hi(.629),hi(.559),accent);
        m.quad(lo(.629),lo(.849),hi(.849),hi(.629),c);
        if(!lod)m.tri(p(j,.647,.005),p(j+.48,.844,.003),p(j+1,.655,.005),accent);
        m.quad(lo(.849),lo(.931),hi(.931),hi(.849),accent);
        m.quad(lo(.931),lo(1),hi(1),hi(.931),c);
        m.quad(lo(1),hi(1),p(j+1,1,-.019),p(j,1,-.019),side);
        m.tri([0,-.018,0],p(j,1,-.019),p(j+1,1,-.019),side);
        if(!lod)m.tri(p(j,.141,.009),p(j+.55,.472,.009),p(j+1,.137,.009),accent);
      }
    });
  },1,pitch);
}

export function porcelain(m,lod) {
  surface(m,F.glaze,()=>{
    m.lathe([[0,.134,.134,blue],[.031,.156,.152,pearl],[.087,.202,.197,pearl],
      [.161,.235,.23,0xc8d7dc],[.186,.237,.231,blue],[.208,.232,.228,pearl],
      [.236,.224,.221,blue],[.259,.2,.199,pearl],[.303,.145,.142,pearl],
      [.339,.121,.119,blue],[.362,.133,.133,pearl],[.379,.153,.15,blue],
      [.399,.152,.15,blue],[.405,.124,.121,0x4665a9],[.351,.107,.109,ink],[.331,0,0,ink]],19,true);
    if(!lod)for(let j=0;j<7;j++){
      const a=tau*j/7;
      m.group(.214*Math.sin(a),.124,.214*Math.cos(a),a,()=>flower(m,.081,blue),1,1.947);
    }
  });
}

export function mortar(m,stone,large,lod) {
  const tone=large?0xa89d8e:stone?0x928673:0xbb5331;
  const lip=mix(tone,0xffdcac,.379),dark=mix(tone,0x392434,.619),hole=large?.047:.161;
  surface(m,stone?F.mineral:F.glaze,()=>{
    m.lathe([[0,.176,.174,dark],[.029,.201,.194,tone],[.116,.226,.218,tone],
      [.162,.236,.23,dark],[.184,.25,.245,lip],[.217,.242,.241,tone],[.232,.213,.211,lip],
      [.232,hole,hole,dark],[.147,hole*.84,hole*.84,0x302227],[.131,0,0,0x302227]],18,true);
    if(!lod)for(let j=0;j<16;j++){
      const a=j*tau/16;
      m.group(0,0,0,a,()=>{
        if(large)m.rod(0,.236,.052,0,.236,.21,.003,0x807269,4);
        else m.tri([-.028,.159,.22],[.017,.159,.22],[.012,.084,.216],lip);
      });
    }
  });
}

export function masonry(m,c,lod){
  surface(m,F.masonry,()=>{
    for(let j=0;j<3;j++)for(let i=0,n=j%2?5:4;i<n;i++){
      const x=(i-(n-1)*.5)*.169;
      m.group(x,.154+.083*j,-.208+.317*x*x,.059*Math.cos(6*i),()=>{
        m.block(0,0,0,.16,.078,.167,(j+i)%3?c:mix(c,jute,.203),.012);
      });
    }
  });
  if(!lod)for(const d of sides)pebble(m,.337*d,.085,.072,.081,.124,.092,c,d);
}

export function medallion(m,x,y,z,r,lod,compass=false){
  m.group(x,y,z,0,()=>{
    surface(m,F.bronze,()=>{
      m.lathe([[-.014,r*.935,r*.935,0x89562c],[.002,r,r,0xb98233],[.014,r,r,0xf6c060],
      [.019,r*.934,r*.934,0xf6c060],[.019,r*.839,r*.839,0x94652d],[.01,r*.811,r*.811,0xc68a42],
      [.01,0,0,0xb17b32]],18,true);
      if(compass)m.group(0,.019,0,0,()=>flower(m,r,gold),1);
      else m.box(0,.018,0,r*.49,.007,r*.49,teak);
      if(!lod)for(let i=0;i<12;i++)m.group(0,.019,0,i*tau/12,()=>m.box(0,0,r*.72,.013,.009,.025,gold));
    });
  },1,compass?.26:.051);
}
export function relief(m,lod){
  m.group(0,.165,.112,.27,()=>{
    surface(m,F.bronze,()=>{
      m.ellipsoid(0,0,0,.298,.057,.198,0xa06323,13,7);
      m.group(0,.044,0,0,()=>loop(m,0,0,0,.256,.16,.017,gold,19),1,-Math.PI*.5);
      for(let i=-1;i<=1;i++)m.group(.136*i,.059,.014*i,0,()=>flower(m,i?.082:.119,gold));
      if(!lod)for(let i=0;i<21;i++){
        const a=i*tau/21;
        m.ellipsoid(.232*Math.sin(a),.056,.126*Math.cos(a),.014,.016,.014,jute,5,3);
      }
    });
  },1,.376,.145);
}
export function slat(m,x,z,y,lod){
  surface(m,F.bark,()=>{
    m.frustum(x,.196+y/2,z,.109,.091,y,wood,11);
    for(let j=0;j<4;j++){
      const r=.089-.022*j;
      m.frustum(x,.196+y+j*.003,z,r,r,.008,j%2?cedar:jute,11);
    }
    if(!lod)for(let j=0;j<7;j++){
      const a=j*tau/7;
      m.rod(x+.103*Math.sin(a),.179,z+.103*Math.cos(a),x+.086*Math.sin(a),.19+y,z+.086*Math.cos(a),.008,j%2?cedar:teak,5);
    }
  });
}
