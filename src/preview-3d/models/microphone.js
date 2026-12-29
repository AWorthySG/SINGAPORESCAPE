import {rigid,sides,pearl,silver,tau,ink,steel} from './figure.js';
import {surface,finish} from '../surfaces.js';
import {sheet,piping,tint} from '../modelling.js';
import {crest} from './etching.js';

// The host's handheld mic and the emcee's flagged one share the
// woven steel basket. Its outer diameter and grip stay the same.
function basket(m,p){
  const at=(u,v,lift=0)=>{
    const a=u*tau,t=(v-.5)*Math.PI;
    const r=(.096+lift)*Math.cos(t);
    return [Math.sin(a)*r,.251+(.106+lift)*Math.sin(t),Math.cos(a)*r];
  };
  sheet(m,at,m.coarse?12:27,m.coarse?8:14,(t,h)=>tint(p.c,.477+.366*h));
  if(!m.coarse){
    for(const d of sides)for(let j=0;j<11;j++){
      const twine=t=>at(j/11+t*d*.431,t,.0036+.0016*d*Math.cos(t*tau*9));
      piping(m,twine,15,.0041,d>0?p.shine:silver,4);
    }
  }
  piping(m,t=>at(t,.515,.006),24,.012,p.edge);
  piping(m,t=>at(t,.475,.006),24,.006,p.shadow,5);
}
export function microphone(m,p=null){
  rigid(m,'microphone/'+(p?.id||'karaoke'),b=>{
    const tone=p||{c:steel,edge:0xeba753,shadow:ink,shine:pearl};
    surface(b,finish.metal,()=>{
      b.lathe([[-.142,0,0,ink],[-.143,.034,.034,ink],[-.134,.043,.043,tone.edge],
        [-.121,.043,.043,ink],[-.104,.043,.043,tone.shadow],[.102,.052,.052,tone.c],
        [.147,.054,.054,tone.edge],[.158,.064,.064,ink],[.179,.064,.064,ink],[.179,0,0]],14,true);
      b.block(0,.055,.051,.039,.068,.014,ink,.005);
      b.block(0,.066,.059,.024,.026,.01,0x8ff5ac,.004);
      basket(b,tone);
    });
    if(!p)return;
    surface(b,finish.matte,()=>{
      b.block(0,.108,0,.148,.091,.132,p.c,.019);
      for(const d of sides)b.group(0,.11,.068*d,d===1?0:Math.PI,()=>crest(b,0,0,0,.042,p));
    });
  },m.coarse);
}
