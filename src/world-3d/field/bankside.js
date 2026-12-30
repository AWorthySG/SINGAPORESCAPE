import {finish as F,surface} from '../../preview-3d/surfaces.js';
import {blade} from '../../preview-3d/botany.js';
import {piping} from '../../preview-3d/modelling.js';
import {pebble} from '../../preview-3d/strata.js';
import {sides,teak,wood,pearl,jute,cedar,blossom,pink} from './details.js';

function rushes(m,x,z,lod,seed){
  m.group(x,.095,z,seed,()=>{
    for(let i=0;i<(lod?4:8);i++){
      const h=.127+.113*((i+1)%3);
      m.group(.027*Math.cos(i),0,0,i*2.399,()=>{
        blade(m,.023,.142,.184-.014*i,h,0x24432a,i%2?0xc8cf58:0x91aa30,.067,5);
      });
    }
    for(let i=0;i<(lod?1:3);i++){
      const u=.059*i-.033,v=.233+.093*Math.cos(1.286*i+seed),w=.064*i;
      m.sweep([[0,0,0,.009,0x616528],[u,v,w,.007,0xb17139],
        [u,v+.013,w,.02,teak],[u+.01,v+.129,w,.017,0x98502b],
        [u+.012,v+.141,w,.008,jute],[u+.014,v+.17,w,.003,cedar]],5);
    }
  });
}

// Thin notched pads. Ripples are broken into arcs around stems, leaving
// the reflection clear at the centre of a small pool.
function pad(m,x,z,r,angle,lod){
  m.group(x,.164,z,angle,()=>{
    const tip=i=>[r*Math.sin(i*.45),.007*(1+Math.sin(4*i)),r*Math.cos(i*.45)];
    surface(m,F.leaf,()=>{
      for(let i=1;i<=12;i++){
        const u=tip(i),v=tip(i+1);
        m.tri([0,.001,0],u,v,i%2?0x86a528:0x74a736);
        m.quad(u,[u[0],-.012,u[2]],[v[0],-.012,v[2]],v,0x226045);
        if(!lod&&i%2)m.tri([0,.006,0],[u[0],u[1]+.002,u[2]],[v[0]*.574,.011,v[2]*.574],0xb5c651);
      }
    });
  });
}

function wake(m,x,z,r,n){
  for(let j=0;j<n;j++){
    const point=(u,w)=>{
      const a=j*2.399+.184+u,radius=r+.037*(j%2)+w;
      return [x+radius*Math.sin(a),.145-.003*j+.002*u,z+.871*radius*Math.cos(a)];
    };
    for(let k=0;k<5;k++)m.quad(point(k*.251,0),point((k+1)*.251,0),
      point((k+1)*.251,.008),point(k*.251,.008),k%2===1?pearl:0xa1ded8);
  }
}
export function bankside(m,id,lod) {
  const pond=id==='dragonfly_pool',crab=id==='fiddler_crab_flat',king=id==='kingfisher_bank';
  const otter=id==='otter_holt';
  for(const d of sides){
    const z=otter?.255:-.211;
    if(!crab||d<0)rushes(m,d*(king?.382:.338),z,lod,d*.758);
    if(!lod){
      pebble(m,.357*d,.063,.195,.108,.095,.122,d===1?0x786251:0x947253,d);
      pebble(m,.287*d,.084,.267,.074,.074,.103,0xac7a53,d+.413);
    }
  }
  if(pond){
    pad(m,-.22,.212,.118,-.673,lod);
    pad(m,-.106,.312,.089,.617,lod);
    pad(m,.225,.219,.131,.832,lod);
    blossom(m,.242,.223,.216,.107,pink);
    blossom(m,-.31,.223,.069,.069,pearl);
  }
  if(!lod)surface(m,F.pool,()=>{
    wake(m,0,.021,.213,3);
    wake(m,.051,.173,.145,2);
  });
  if(otter){
    for(let i=0;i<4;i++)pebble(m,.168*i-.201,.103,.396-.036*(i%2),.033,.063,.057,
      i%2?0xc3af93:0x886759,i);
  }else if(king){
    // Half-submerged snag, bleached where the bark has worn away.
    m.sweep([[.372,.092,-.117,.084,teak],[.252,.203,-.201,.067,wood],
      [.151,.249,-.218,.055,wood],[-.096,.29,-.227,.047,cedar],
      [-.241,.381,-.236,.02,jute]],7);
    if(!lod)piping(m,t=>[.181-.253*t,.276+.047*t,-.203],5,.009,jute,4);
  }else if(crab){
    for(let i=-3;i<=3;i++){
      const x=.11*i;
      m.sweep([[0,.493,-.201,.041,teak],[x*.493,.31,-.25,.037,wood],
        [x*.841,.211,-.19,.019,cedar],[x,.116,-.137,.014,teak]],5,true);
    }
  }
}
