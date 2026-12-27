import {pair,tau,polar,lance,frill,crown,clusters} from './foliage.js';
import {bough} from './timber.js';

export { palm,bamboo } from './canes.js';

export function tiered(m,t,lod){
  const {p,h,r,shape,spin}=t;
  const yew=shape==='spire',spaced=shape==='tiers';
  const n=yew?5:3;
  for(let i=0;i<n;i++){
    const u=i/n;
    const y=h*((yew?.34:.491)+u*(yew?.703:.582));
    const radius=r*(1-u*(spaced?.841:1.031));
    const b=spaced?h*.085:h*.137;
    m.group(0,y,0,i*2.2+spin,()=>{
      if(spaced){
        const num=lod?5:9;
        for(let j=0;j<num;j++){
          const a=j*tau/num;
          const x=radius*.639;
          if(!lod)m.sweep([[0,-.161,0,.043,t.w[1]],[...polar(a,x*.511,-.021),.032,t.w[2]],
            [...polar(a,x,.029),.022]],5);
          m.group(...polar(a,x,.02+.048*Math.cos(a*3)),a,()=>{
            crown(m,p,radius*.374,b,i+j,lod);
            if(!lod){
              const leaves=t.ornament!=='russet'?p:[p[1],p[2],p[3],0xed7a44,0xffb942];
              m.group(0,b*.721,.054,.3,()=>frill(m,leaves,radius*.474,9,-.234,i*.341+j));
              for(const d of pair)m.group(d*.061,b*.17,radius*.233,.319*d,()=>{
                frill(m,leaves,radius*.193,5,-.323,spin+j);
              });
            }
          });
        }
        crown(m,p,radius*.667,b*1.332,i,lod);
      }else{
        const n=lod?7:11;
        crown(m,p,radius*.788,b*.869,i,lod);
        for(let j=0;j<n;j++)m.group(0,b*.535,0,j*tau/n,()=>{
          lance(m,radius*.291,0,radius,-b*1.395,p[1+i%2],p[3]);
          if(!lod) for(const d of pair)m.group(0,b*.094,radius*.492,d*.374,()=>{
            lance(m,radius*.141,.031,radius*.611,-b*1.047,p[2],p[3+((j+i)%2)],true);
          });
        });
        if(i<4)clusters(m,t,i,radius*.9,.084,lod,true);
      }
    });
  }
  if(!spaced)m.group(0,h*.92,0,spin,()=>frill(m,p,.214,lod?5:9,-.56,.482),1);
  if(spaced)crownAt(m,t,lod);
}
function crownAt(m,t,lod){
  const {h,r,p,spin}=t;
  bough(m,t,2,.019,.07,h*.922,lod,.68);
  m.group(0,h*.907,0,spin,()=>crown(m,p,r*.361,h*.105,spin,lod));
}
