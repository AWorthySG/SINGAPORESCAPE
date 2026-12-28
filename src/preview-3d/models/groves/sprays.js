import {crown,frill,lance,pair,polar,tau} from './foliage.js';
import {bough} from './timber.js';
import {spray} from './newGrowth.js';

import { blade,whorl } from '../../botany.js';
import { surface,finish as F } from '../../surfaces.js';
import { mix } from '../../carpentry.js';

// Each hanging spray starts along the crown, turns down at the shoulder
// and curls inward. Vary the space between sprays and leave some clear
// openings under the forks. Show the same silhouette at long range.
function weep(m,p,seed,len,reach,x,width,lod) {
  const q=Math.sin(seed*7.62),flank=Math.cos(seed*3.51);
  const pt=t=>[
    x*(.209+.791*Math.sin(1.92*t))+.062*q*t+.052*Math.sin(seed+t*6.42)*t,
    (.247+.021*flank)*Math.sin(t*Math.PI*.967)-len*(.26*t+.74*t*t),
    reach*(.058+.869*Math.sin(2.021*t)+.088*Math.sin(3.74*t))+.039*flank*Math.sin(6.33*t)
  ];
  const n=lod?5:9;
  const green=[p[2],p[3],p[3],p[2],p[2],p[2],p[1],p[1],p[1],p[1],p[0]];
  const rows=Array.from({length:n+1},(_,j)=>{
    const t=j/n;
    return [...pt(t),width*(lod?.512:.316)*Math.max(.052,1+.803*Math.sin(t*4.61)-.14*t),green[Math.round(t*10)]];
  });
  m.sweep(rows,lod?4:5,true);
  for(let k=1;k<n;k++){
    const [a,b,c,w]=rows[k],t=k/n,leafLen=len*(lod?.35:.195)*(.733+.308*Math.sin(t*3.96)+.17*flank);
    const bend=Math.sin(seed*3.23+k*2.61);
    for(const s of pair){
      const [u,v,h]=pt(Math.min(1,(k+.556)/n));
      const d=t<.48?2:1;
      const shade=d===2?p[d]:mix(p[0],p[1],.631+.235*bend);
      const light=t<.41?p[4]:t<.64?p[3]:p[2];
      m.group(a+s*.24*w,b,c+w*.19,.472*s+.241*bend,()=>{
        blade(m,width*(lod?.768:.41+.131*bend),.022,Math.max(.034,h-c+width*.611),
          v-b-leafLen*(.811+s*.114*flank),s>0?shade:p[d],light,s*(w*1.41+Math.abs(u-a)),lod?2:4);
      },1,.074+.167*flank,.212*bend);
    }
  }
}
export function willow(m,t,lod) {
  const {h,r,p,spin}=t;
  const n=7;
  for(let i=0;i<n;i++){
    const a=tau*i/n+spin+.076*Math.cos(i*2.97);
    const y=h*(.702+.077*Math.sin(a*5)),u=r*(.475+.068*Math.cos(a*3));
    bough(m,t,i,a,u,y,lod,.257);
    m.group(...polar(a,u,y),a,()=>{
      crown(m,p,r*.351,h*.125,i,lod);
      const count=lod?3:4+(i%2);
      for(let j=0;j<count;j++){
        const k=(j-(count-1)*.5)*2/(count-1);
        const length=h*(.294+.094*Math.sin(a*3+.41)+.05*Math.cos(a*4+j*1.126)+.071*(1-k*k));
        const width=r*(lod?.151:.097)*(1-.153*Math.abs(k));
        const reach=r*(.551-.082*k*k);
        surface(m,F.foliage,()=>weep(m,p,i*3.25+j,.224+length,reach,.293*k,width,lod));
      }
      const young=[p[1],p[2],p[3],p[3],p[4]];
      m.group(0,h*.091,0,a,()=>whorl(m,young,r*.391,lod?4:6,-.501,i));
      if(!lod)for(const k of pair)m.group(.119*k,h*.108,0,.941*k,
        ()=>spray(m,young,.378+.073*Math.cos(a),i+k,true),1,.293+.222*Math.sin(a),k*.311);
    });
  }
  m.group(t.sway*.436,h*.826,0,spin,()=>{
    crown(m,p,r*.463,h*.132,spin,lod);
    for(let i=0;i<(lod?6:12);i++)m.group(0,h*.124,0,i*tau/(lod?6:12),()=>{
      const q=Math.cos(i*7.317);
      if(lod||i%3===0)blade(m,.113,.086,.569,-.318-.091*q,p[1],p[i%3?4:3],.137*Math.cos(i),lod?3:5,!lod);
      if(!lod)m.group(.041*q,0,.061,.241*q,()=>spray(m,p,.457+.108*q,i+spin,true),1,.422+.18*q,.32*q);
    });
  });
}

function needles(m,p,length,lod){
  // A rhu limb slopes under the weight of fine hanging sprays.
  const line=[[0,0,0,.039,p[0]],[0,.045,length*.403,.031,p[2]],
    [0,.01,length*.74,.019,p[2]],[0,-.084,length,0,p[4]]];
  m.sweep(line,lod?4:6,true);
  const num=lod?4:9;
  for(let j=1;j<=num;j++) {
    const k=j/num,size=.8+.207*Math.sin(k*3.1416);
    for(const d of pair)m.group(0,.065*Math.sin(k*3.14)-k*k*.069,k*length*.86,d*(1.351-.861*k),()=>{
      lance(m,.077*size,.023,.204*size,-.237*size,p[1],p[2]);
      if(!lod)lance(m,.031*size,.034,.219*size,-.216*size,p[3],p[4]);
    });
  }
}
export function branches(m,t,lod) {
  const {p,h,r,spin,shape,w}=t;
  const fine=shape==='sprays',meranti=t.id==='port_meranti_tree';
  const n=fine?12:meranti?8:10;
  // The leader continues above the last fork. The branches alternate in
  // height, unlike the continuous skirts on a yew or sea almond.
  m.sweep([[t.sway*.756,h*.57,0,h*.035,w[2]],[0,h*.753,0,h*.028,w[2]],
    [-.018,h*.858,0,h*.014,w[1]],[0,h*.952,0,.005,w[1]]],lod?5:8,true);
  for(let i=0;i<n;i++){
    const u=i/(n-1),a=i*2.4+spin,y=h*((fine?.278:.376)+u*(fine?.634:.517));
    const reach=r*(.959-.568*u+.197*Math.sin(3.63*u));
    const lift=h*(fine?.057:.079);
    m.group(0,y,0,a,()=>{
      if(fine){
        needles(m,p,reach,lod);
        if(!lod)for(const d of pair)m.group(0,.007,reach*.114,d*.358,()=>needles(m,p,reach*.729,lod));
        return;
      }
      const x=reach*.681;
      const limb=[[0,-lift,0,h*.033,w[1]],[0,-lift*.272,x*.46,h*.031,w[2]],
        [.033,.003,x*.773,h*.019,w[3]],[0,.025,x,.027,w[1]]];
      if(lod)m.sweep(limb,5);
      else m.curve(limb,7);
      for(let j=-1;j<=1;j++){
        const dx=(meranti?.26:.213)*reach*j,dy=lift*(j===0?.372:.081);
        const z=(j===0?.684:.551)*reach;
        if(j)m.rod(.033,0,x*.702,dx,dy,z,.028,w[1],6);
        m.group(dx,dy,z,j*.739,()=>{
          const size=reach*(j===0?.356:.307);
          crown(m,p,size,h*(meranti?.042:.055),i+j,lod);
          if(!lod){
            frill(m,p,size*1.072,9,-.081,i*.341+j);
            m.group(0,h*.041,0,.4,()=>frill(m,[p[0],p[2],p[3],p[3],p[4]],size*.79,7,-.112,spin));
          }
        });
      }
    });
  }
  m.group(0,h*.934,0,spin,()=>{
    if(!fine)crown(m,p,r*.312,h*.059,spin,lod);
    frill(m,p,r*(fine?.244:.313),lod?6:11,-.107,spin);
  });
}
