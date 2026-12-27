import { mix,courses } from '../../preview-3d/carpentry.js';
import { surface,finish as F } from '../../preview-3d/surfaces.js';
import { blade } from '../../preview-3d/botany.js';
import { wood,teak,cedar,slate,jute,sides,tau,pearl,gold,ink } from './details.js';

export function wattle(m,r,a,b,lo,hi,rare,lod){
  surface(m,F.cane,()=>{
    for(let k=0;k<(lod?1:3);k++){
      const s=(lod?.631:.363+.213*k);
      const knots=[];
      for(let i=0;i<=4;i++){
        const t=i*.25,u=a+(b-a)*t,q=(k===1?1:-1)*.026*Math.sin(Math.PI*t);
        knots.push([(r+q)*Math.sin(u),(lo+(hi-lo)*t)*s,(.472+q)*Math.cos(u),.014,
          rare?pearl:k===1?cedar:jute]);
      }
      m.sweep(knots,lod?4:6);
    }
  });
}

export function trough(m,state,water,lod){
  const dark=water?0x334e6c:teak,body=water?0x8298ac:wood,lip=water?pearl:0xe19446;
  surface(m,water?F.glaze:F.timber,()=>courses(m,0,.473,[
    [.023,.362,.169,.049,dark],[.057,.384,.197,.048,body],[.127,.407,.214,.047,lip],
    [.137,.437,.241,.06,lip],[.166,.437,.241,.063,lip],[.17,.359,.171,.043,dark],
    [.13,.346,.152,.034,dark]
  ]));
  if(state===1&&!lod)for(let j=0;j<24;j++){
    const a=j*2.39997,q=Math.sqrt((j+.5)/24);
    m.ellipsoid(.169*q*Math.cos(a),.161-.011*q,.473+.075*q*Math.sin(a),.028,.018,.019,j%3?gold:jute,5,3);
  }
  if(!water&&!lod)for(const d of sides){
    surface(m,F.zinc,()=>m.box(.132*d,.093,.577,.031,.118,.01,slate));
  }
}

// Bundled attap. Two overlapping pitches curve out and down in short
// irregular lengths so the underside remains shaded from every direction.
export function thatch(m,y,w,d,h,lod) {
  const n=lod?6:Math.max(8,Math.round(w*18));
  surface(m,F.cane,()=>{
    for(const side of sides) {
      m.group(0,y+h,0,side===1?0:Math.PI,()=>{
        m.quad([-w*.5,0,0],[w*.5,0,0],[w*.5,-h,d*.5],[-w*.5,-h,d*.5],0x8d4922);
        for(let k=0;k<(lod?1:2);k++)for(let i=0;i<n;i++){
          const x=((i+.5+k*.211)/n-.5)*w,q=Math.cos(i*7.28+k*1.353);
          const l=(k?.723:1.026)+.063*q;
          m.group(x,k*.019,0,.086*q,()=>{
            blade(m,.831*w/n,.025,d*.5*l,-h*l,k?0xca7622:0x9c581e,
              i%3?0xffcd65:0xffb54a,.015*q,lod?3:5,!lod&&k===1&&i%2===0);
          });
        }
      });
    }
  });
  m.rod(-.502*w,y+h+.011,0,.502*w,y+h+.011,0,.039,cedar,9);
  for(const side of sides)m.rod(.437*w*side,y+h+.011,0,.471*w*side,y+h+.011,0,.048,jute,9);
}

export function guardLantern(m,x,y,z,lod){
  m.group(x,y,z,0,()=>{
    m.frustum(0,.133,0,.028,.036,.327,wood,7);
    m.block(0,.283,0,.18,.047,.181,teak);
    surface(m,F.glaze,()=>m.block(0,.389,0,.139,.172,.139,0xffd77c));
    for(const a of sides)for(const b of sides)m.box(.073*a,.389,.073*b,.017,.186,.017,0x9b2e26);
    m.group(0,.503,0,Math.PI*.25,()=>{
      m.frustum(0,0,0,.172,.104,.078,0xda4427,4);
      m.frustum(0,.049,0,.106,.019,.053,0xbb2718,4);
    });
    m.ellipsoid(0,.593,0,.029,.027,.029,gold,6,4);
    if(!lod)m.box(0,.411,.076,.143,.011,.008,0xd67825);
  });
}

export function honey(m,z,state,lod){
  // Cast in wax with the dark sides of open cells visible under the lip.
  for(let j=0;j<2;j++)for(let i=0;i<3;i++){
    const x=.052*(i-1)+.026*j,y=.474+.045*j;
    m.group(x,y,z,0,()=>{
      m.frustum(0,.007,0,.03,.03,.018,0xffcc4e,6);
      m.frustum(0,.017,0,.02,.022,.007,state===2?gold:state?0xd97812:0x925329,6);
    },1,Math.PI*.5);
  }
  m.block(0,.318,z+.014,.258,.081,.032,0x9f4c1d,.031);
  m.block(0,.319,z+.031,.217,.059,.028,ink,.024);
  m.block(0,.276,z+.057,.284,.036,.117,cedar,.018);
  if(!state)return;
  surface(m,F.glaze,()=>{
    for(let j=-1;j<=1;j++){
      const x=j*.056;
      m.ellipsoid(x,.307,z+.053,.047,.029,.031,0xffbb19,7,4);
      if(state!==2)continue;
      m.curve([[x,.317,z+.036,.026,0xe57710],[x,.291,z+.111,.023,0xffb709],
        [x,.246,z+.127,.015,0xffaa0d],[x,.213+.036*j,z+.131,.027,0xffbd00]],6);
      m.ellipsoid(x,.21+.036*j,z+.131,.026,.026,.026,0xf6950b,8,4);
      if(!lod)m.ellipsoid(x-.004,.219+.036*j,z+.155,.011,.014,.006,0xffed91,5,3);
    }
  });
}
export function lanternRoof(m,c,k,lod) {
  const n=k==='pavilion'?6:8,h=k==='spire'?.299:.224;
  const base=mix(c,0x592231,.53),light=mix(c,0xffeebc,.417);
  surface(m,F.tile,()=>{
    m.lathe([[.631,0,0,base],[.632,.497,.455,base],[.674,.507,.467,c],[.682,.468,.425,c],
      [.739,.31,.291,c],[.647+h,.102,.101,light],[.688+h,.05,.048,base]],n,false);
    if(!lod)for(let i=0;i<n;i++){
      const a=i*tau/n;
      m.curve([[.048*Math.sin(a),.679+h,.043*Math.cos(a),.014,light],
        [.295*Math.sin(a),.754,.278*Math.cos(a),.021,c],[.499*Math.sin(a),.681,.459*Math.cos(a),.017,light]],5);
    }
    m.ellipsoid(0,.69+h,0,.061,.053,.061,k==='pavilion'?gold:pearl,9,6);
  });
}
