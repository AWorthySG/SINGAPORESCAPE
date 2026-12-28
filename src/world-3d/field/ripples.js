import { mix } from '../../preview-3d/carpentry.js';
import { surface,finish as F } from '../../preview-3d/surfaces.js';
import {piping} from '../../preview-3d/modelling.js';
import { tau,pearl,ink,wood,cedar,jute,red,slate,gold,silver } from './details.js';

// Curled rims break and taper around the fish, leaving the moving
// rings and the centre of the fishing spot visible through the gaps.
export function riffles(m,o,art,lod) {
  const abroad=art.startsWith('port_'),open=o.def?.art==='obj-harpoon_spot';
  const surf=art==='port_Indonesia_fish'?0x25a8ce:art==='port_Malaysia_fish'?0x42d39f:
    art==='event_fishing'?0xffcd59:open?0x3982c5:0x30ae9f;
  const phase=((o.objId?.length||0)*2.399)%tau;
  const pale=mix(surf,pearl,.739),deep=mix(surf,0x112e69,.421);
  surface(m,F.pool,()=>{
    for(let k=0,n=lod?3:abroad?5:7;k<n;k++){
      const start=k*2.531+phase,r=(k%2?.548:.438)+Math.sin(k*9)*.027;
      const span=abroad?1.502:1.843,step=lod?5:12;
      const wave=(u,lip)=>{
        const a=start+span*u,weight=Math.sin(Math.PI*u),q=Math.sin(a*8.342+k*3);
        const v=r+.031*q+lip*weight*(.026+q*.007);
        const y=.016+(k%2)*.008+weight*(lip===1?.027:0)*(open?1.4:1)*(1+q*.652);
        return [Math.sin(a)*v,y,Math.cos(a)*v*.88];
      };
      for(let j=0;j<step;j++){
        const t=j/step,v=(j+1)/step;
        m.quad(wave(t,-1),wave(v,-1),wave(v,1),wave(t,1),j%3?surf:deep);
        m.quad(wave(t,1),wave(v,1),wave(v,2),wave(t,2),pale);
        if(lod||abroad||k%2)continue;
        m.quad(wave(t,2),wave(v,2),wave(v,3),wave(t,3),surf);
      }
    }
    if(!lod)for(let j=0;j<(abroad?6:4);j++){
      const a=j*2.402+phase,r=.011+.009*(j%3),h=.049+.024*(j%4);
      m.ellipsoid(.457*Math.sin(a),h,.438*Math.cos(a),r,r*1.351,r,j%2?pearl:surf,6,3);
    }
  });
}

export function bobber(m,x,z,y,lod){
  m.group(x,.01,z,0,()=>{
    surface(m,F.glaze,()=>m.lathe([[0,0,0,0x8a2326],[.017,.045,.045,red],
      [.071,.071,.071,red],[.088,.07,.07,pearl],[.104,.066,.066,pearl],
      [.109,.062,.062,red],[.14,.028,.028,red],[.169,.014,.014,ink],
      [.176,.009,.009,ink]],lod?7:13,true));
    if(!lod){
      const path=Array.from({length:15},(_,i)=>[.106*Math.sin(i*tau/14),.009,.096*Math.cos(i*tau/14),.009,0xc5f6df]);
      m.sweep(path,4);
    }
    if(lod)m.sweep([[0,.167,0,.005,ink],[.008,.313,0,.005,slate],[0,y-.01,0,.005,ink]],4);
    else {
      surface(m,F.zinc,()=>{
        piping(m,t=>[.009*Math.sin(t*tau),.179+.01*Math.cos(t*tau),0],10,.003,silver,5);
        piping(m,t=>[.018*Math.sin(t*3.14159),.182+(y-.192)*t,.009*Math.sin(t*3.14159)],
          7,.0037,ink,5);
      });
      surface(m,F.glaze,()=>piping(m,t=>[.07*Math.cos(t*tau),.069,.07*Math.sin(t*tau)],16,.0036,0xb72320,5));
    }
  });
}

export function reel(m,x,y,z,lod){
  m.group(x,y,z,0,()=>{
    surface(m,F.zinc,()=>{
      m.rod(0,.126,0,.036,0,0,.02,ink,7);
      m.rod(0,0,-.063,0,0,.067,.061,jute,11);
      for(const d of [-1,1]){
        m.rod(0,0,d*.063,0,0,d*.082,.078,slate,12);
        m.rod(0,0,d*.081,0,0,d*.093,.056,0xe09638,11);
        if(!lod)for(let j=0;j<5;j++){
          const a=j*tau/5,u=.039*Math.sin(a),v=.039*Math.cos(a);
          m.rod(u,v,d*.093,u,v,d*.102,.011,ink,6);
        }
      }
      m.rod(0,0,.095,.084,.014,.119,.011,ink,5);
      m.rod(.084,.014,.115,.084,.014,.169,.018,wood,7);
    });
  });
}

export function liftNet(m,lod) {
  const point=(u,v)=>[u*.414,.149+v*.195-.094*(1-u*u),-.177+.082*(1-u*u)*(.502+v*.73)];
  for(const s of [-1,1])m.group(.415*s,0,-.174,0,()=>{
    surface(m,F.timber,()=>m.lathe([[0,.072,.072,wood],[.281,.052,.052,wood],
      [.391,.061,.061,cedar],[.426,.05,.05,jute],[.43,0,0,jute]],10,true));
    surface(m,F.glaze,()=>m.ellipsoid(0,.073,0,.104,.086,.104,0xff7419,10,6));
    for(let j=0;j<3;j++)m.frustum(0,.284+j*.028,0,.068,.066,.023,jute,9);
  });
  const rail=v=>m.sweep(Array.from({length:13},(_,i)=>[...point(i/6-1,v),.017,v?jute:0xad7239]),6);
  rail(0);rail(1);
  surface(m,F.cane,()=>{
    for(let i=0,n=lod?6:12;i<n;i++){
      const x=i*2/n-1,x1=x+1/n,x2=x+2/n;
      for(let j=0;j<2;j++){
        const a=point(x1,j);
        m.rod(...a,...point(x,.5),lod?.009:.006,0xdf9856,4);
        m.rod(...a,...point(x2,.5),lod?.009:.006,jute,4);
      }
    }
  });
}
