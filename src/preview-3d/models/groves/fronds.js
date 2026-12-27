import {pair,tau,polar,lance,frill,crown,clusters} from './foliage.js';
import {bough} from './timber.js';

function leaflets(m,p,from,to,steps,width,lod){
  for(let j=0;j<steps;j++){
    const v=j/steps,u=(j+1)/steps;
    const start=from(v),end=from(u);
    if(!lod)m.rod(...start,...end,.013*(1-.663*v),p[2],4);
    for(const d of pair){
      const outer=t=>{
        const [x,y,z]=from(t);
        const size=Math.sin(.177+t*2.961)*width;
        return [x+d*size,y-size*.673,z+size*.542];
      };
      const a=outer(v+.016),b=outer(u);
      const col=p[1+(d===1?1:0)+(v<.517?1:0)];
      m.quad(start,a,b,end,col);
      if(!lod&&j%2===0)m.tri(a,start,outer(v+.072),p[3+(d===1?1:0)]);
    }
  }
  if(!lod)m.ellipsoid(...to,.009,.018,.009,p[2],4,3);
}
export function palm(m,t,lod){
  const {h,r,p,w,sway,spin,shape}=t;
  const fan=shape==='fan';
  const y=h*(fan?.241:.757);
  const steps=fan?4:10;
  const lean=t.id==='leaning_palm';
  const point=f=>[lean?sway*(1.72*f-.72*f*f):-sway*Math.sin(f*4.442),f*y,(fan?.02:.077)*Math.sin(f*4.17)];
  const radius=f=>h*(fan?.071:.043)*(1.174-.419*f);
  for(let i=0;i<steps;i++){
    const a=i/steps,b=(i+1)/steps,v=point(a),u=point(b);
    const q=v.map((v,j)=>v+(u[j]-v)*.196);
    m.sweep([[...v,radius(a)*1.041,w[1]],[...q,radius(a)*1.076,w[2]],[...u,radius(b)*.948]],9);
    if(!lod)for(const d of pair){
      const [x,z]=[q[0]+radius(a)*.56*d,q[2]+radius(a)*.913];
      m.rod(x,q[1],z,u[0]+radius(b)*.532*d,u[1],u[2]+radius(b)*.757,.006,w[3],4);
    }
  }
  for(let j=0;j<(lod?4:7);j++)m.group(0,.023,0,tau*j/7,()=>{
    if(lean)m.ellipsoid(0,.002,.127,.146,.071,.179,0xe3aa62,6,4);
    else lance(m,.084,.154,.294,.108,p[2],p[3]);
  });
  const n=lod?7:fan?16:lean?8:11;
  m.group(...point(1),spin,()=>{
    for(let i=0;i<n;i++){
      const low=i%2===0;
      const length=r*(low?1:.71)*(.91+.107*Math.sin(5*i+spin));
      const arch=h*(fan?low?.73:.996:low?.439:.708);
      const fall=h*(fan?low?.282:.61:low?-.254:-.046);
      const s=f=>[f*f*.097*Math.sin(i*7),f*arch-(arch-fall)*f*f,f*length];
      m.group(0,0,0,i*tau/n,()=>leaflets(m,p,s,s(1),lod?5:11,r*(low?.235:.207),lod));
    }
    if(fan) {
      for(let i=0;i<7;i++)m.group(0,0,0,i*.897,()=>{
        lance(m,.084,.31,.34,.883,p[2],p[3]);
      });
    }
    for(let i=0;i<(fan?4:6);i++)m.group(0,0,0,i*tau/(fan?4:6),()=>{
      m.ellipsoid(0,-.126,.171,.117,.149,.121,i%2?t.colour:lean?0x77a139:0xd87a1d,9,5);
      if(!lod)m.ellipsoid(0,-.245,.193,.027,.018,.032,w[0],6,3);
    });
  });
}
export function bamboo(m,t,lod){
  // Internodes taper independently. Alternate pairs of branches leave
  // from the ridges, with the taller culms concentrated in the middle.
  const {h,r}=t;
  const malay=t.id==='port_Malaysia_bamboo',wild=t.id==='port_Indonesia_bamboo',away=malay||wild;
  const p=malay?[0x523824,0x876720,0xca942c,0xd7b940,0xffde67]:t.p;
  const n=lod?5:away?9:7;
  for(let i=0;i<n;i++){
    const a=i*2.403;
    const long=h*(i===0?.858:.584+.181*Math.sin(6.831*i+1));
    const height=long/6;
    m.group(...polar(a,i?(away?.297:.208):0,0),a,()=>{
      for(let j=0;j<6;j++){
        const rad=(away?.068:.103)-.005*j;
        const y=j*height;
        m.lathe([[y,rad*.971,rad,p[0]],[y+.018,rad*1.092,rad*1.111,p[4]],
          [y+.038,rad*1.093,rad*1.111,p[1]],[y+.048,rad,rad,p[2]],
          [y+height-.007,rad*.9,rad*.93,p[0]],[y+height+.009,rad*.889,rad*.894]],lod?6:10,true);
        if(!lod){
          m.rod(-rad*.33,y+.051,rad*.903,-rad*.31,y+height-.026,rad*.879,.009,p[4],4);
          if(j%2===1)m.tri([rad*.72,y+.034,rad*.623],[rad*1.333,y+.118,rad*.522],[rad*.95,y+.019,rad*.386],p[1]);
        }
        if(j<(wild?4:3)||lod&&j<5)continue;
        m.group(0,y+height,0,i*.463+j*2.4,()=>{
          const end=[.018,j===5?.153:.106,r*(j===5?.274:.172)];
          if(!lod)m.rod(0,0,0,...end,.023,p[1],5);
          m.group(...end,.126,()=>{
            frill(m,malay?[0x476027,0x65801d,0xb8b735,0xc3cf4a,0xe0de5a]:p,r*(j===5?.565:.444),lod?4:8,j===5?-.548:-.617,i*.47+j,!lod);
            if(!away&&j===5)for(let k=0;k<4;k++){ 
              m.group(0,0,0,k*1.571,()=>lance(m,.082,.134,.258,.151+.092*(k%2),p[2],p[3]));
            }
          });
        });
      }
    },1,i===0?.015:.09+.116*Math.sin(i*3.932));
  }
}

export function tiered(m,t,lod){
  const {p,h,r,shape,spin}=t;
  const yew=shape==='spire',droop=shape==='sprays',spaced=shape==='tiers';
  const n=yew?5:droop?6:3;
  for(let i=0;i<n;i++){
    const u=i/n;
    const y=h*((yew?.34:droop?.304:.491)+u*(yew?.703:droop?.711:.582));
    const radius=r*(1-u*(spaced?.841:1.031));
    const b=spaced?h*(t.id==='damar_tree'||t.id==='port_meranti_tree'?.057:.085):h*.137;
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
      }else if(droop){
        const steps=lod?5:9;
        for(let j=0;j<steps;j++){
          const s=f=>[0,b*(.068+f*.952-1.41*f*f),radius*f];
          m.group(0,0,0,tau*j/steps,()=>leaflets(m,p,s,s(1),lod?4:8,.181*radius,lod));
        }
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
