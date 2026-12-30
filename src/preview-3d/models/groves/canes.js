import { pair,tau,polar } from './foliage.js';
import { blade,whorl } from '../../botany.js';
import { finish as F,surface } from '../../surfaces.js';
import { mix } from '../../carpentry.js';
import {sheath,spray} from './newGrowth.js';

// Broad pinnae near the centre, narrow and more divided towards the tip.
// Expose the pale central rib between pairs. Offset the split on either
// side of the rib as it rolls away from the sun.
export function pinnae(m,p,s,width,lod,seed){
  const n=lod?7:14;
  const spine=Array.from({length:n+1},(_,i)=>[...s(i/n),.016*(1-.94*i/n),i<n/2?p[4]:p[3]]);
  if(!lod)m.sweep(spine,4,true);
  surface(m,F.foliage,()=>{
    for(let j=0;j<n;j++){
      const v=j/n,u=(j+1)/n;
      for(const d of pair){
        const a=s(v),b=s(u),ripple=Math.sin(j*5.31+d*3+seed);
        const tone=v<.47?2:1;
        const outer=t=>{
          const [x,y,z]=s(t),span=width*Math.sin(.137+t*2.943);
          const split=1+.146*Math.sin(t*17.9+seed)+.086*ripple;
          return [x+d*span*split,y-span*(.641+.138*d+.269*ripple),z+span*(.564+.113*ripple)];
        };
        const f=outer(v+.213/n),g=outer(u-.213/n),middle=s((u+v)*.5);
        const c=outer((u+v)*.5);
        c[0]+=width*.089*d;c[2]+=.065;c[1]-=.074;
        const e=[(middle[0]+c[0])*.5,(middle[1]+c[1])*.5+.046,(middle[2]+c[2])*.5];
        const point=(q,col,w)=>m.vertex(q[0],q[1],q[2],d*w,.558+.562*(1-w),v*1.72-.568,m.paint?.(col)?.mid??col);
        const tri=(A,B,C,ca,cb,cc,i,k,l)=>{
          if(d>0){point(A,ca,i);point(B,cb,k);point(C,cc,l);}
          else {point(C,cc,l);point(B,cb,k);point(A,ca,i);}
        };
        const high=p[tone+2],shade=p[tone-1],tip=p[tone];
        if(lod){
          tri(a,b,f,high,high,tip,0,0,.716);
          tri(f,b,g,tip,high,shade,.716,0,.716);
        }else{
          tri(a,b,e,high,high,p[tone+1],0,0,.273);
          tri(a,e,f,high,p[tone+1],tip,0,.273,.68);
          tri(f,e,c,tip,p[tone+1],shade,.68,.273,.866);
          tri(c,e,g,shade,high,tip,.866,.273,.68);
          tri(g,e,b,tip,high,high,.68,.273,0);
        }
      }
    }
  });
}

export function palm(m,t,lod){
  const {h,r,p,w,sway,spin,shape}=t;
  const fan=shape==='fan',lean=t.id==='leaning_palm';
  const y=h*(fan?.241:.716);
  const steps=fan?5:14;
  const point=f=>[lean?sway*(1.72*f-.72*f*f):-sway*Math.sin(f*4.442),f*y,(fan?.02:.077)*Math.sin(f*4.17)];
  const radius=f=>h*(fan?.071:lean?.063:.055)*(1.12-.475*f+.191*Math.cos(f*5.773));
  const trunk=[];
  for(let i=0;i<steps;i++){
    const t=i/steps,base=radius(t);
    trunk.push([...point(t),base*.962,w[1]]);
    if(!lod)trunk.push([...point(t+.21/steps),base*1.024,mix(w[2],w[3],.47)]);
    trunk.push([...point(t+.86/steps),radius(t+.86/steps)*.919,w[2]]);
  }
  trunk.push([...point(1),radius(1),w[1]]);
  surface(m,F.bark,()=>m.sweep(trunk,lod?6:10,true));
  for(let j=0;j<(lod?4:7);j++)m.group(0,.023,0,tau*j/7,()=>{
    m.ellipsoid(0,.011,.134,.129,lean?.061:.044,.152,lean?0xbb8245:0x70502b,7,4);
    if(!lod)m.curve([[0,.194,.078,.048,w[1]],[.017,.093,.147,.061,w[2]],
      [.052,.061,.233,.028,w[2]],[.117,.011,.371,.006,w[1]]],5);
    if(!lean||j%2)for(const d of pair)m.group(.075*d,.032,.164,.498*d,()=>{
      blade(m,.057,.097,.204,.071,p[1],p[3],.043*d,lod?2:4);
    });
  });
  const n=lod?7:fan?15:lean?9:11;
  m.group(...point(1),spin,()=>{
    for(let i=0;i<n;i++){
      const low=i%2===0;
      const length=r*(low?1:.785)*(.934+.101*Math.sin(5*i+spin));
      const arch=h*(fan?low?.73:.986:low?.626:.931);
      const fall=h*(fan?low?.282:.612:low?-.119-.062*Math.sin(i*4.319):.014);
      const bend=.168*Math.sin(i*7.37+spin);
      const s=f=>[f*f*bend,f*arch-(arch-fall)*f*f,f*length*(1.14-.14*f)];
      m.group(0,0,0,i*tau/n+.124*Math.sin(2.17*i),()=>pinnae(m,p,s,r*(low?.209:.17),lod,i),
        1,.071*Math.cos(2*i),.116*Math.sin(4.91*i));
    }
    if(!fan){
      // The newest fronds are upright folded spears. Old pinnae hang
      // behind the coconuts, turning towards ochre at the torn tips.
      for(let i=0;i<(lod?3:5);i++){
        const q=Math.sin(spin+2.41*i);
        m.group(0,0,0,spin+2.4*i,()=>{
          const len=h*(.184+.038*q);
          blade(m,.078,.044,.226+.107*q,len,p[2],p[4],.079*q,lod?2:5,!lod);
          if(!lod)for(const side of pair)m.group(0,.049,0,side*.361,()=>
            blade(m,.044,.037,.248,len*.69,p[2],p[3],.037*side,4));
        });
      }
      if(!lod)for(let j=0;j<3;j++){
        const dry=[0x653c29,0x88592c,0xb68334,mix(p[2],0xe4a842,.46),p[3]];
        const s=t=>[.073*Math.sin(3*t),.103*t-h*.237*t*t,r*.529*(1.44*t-.44*t*t)];
        m.group(0,-.041,0,spin+2.127*j,()=>pinnae(m,dry,s,.114,true,j));
      }
    }
    if(fan)for(let i=0;i<7;i++)m.group(0,0,0,i*.897,()=>{
      blade(m,.084,.31,.34,.883,p[2],p[3],.087*Math.sin(i));
    });
    const bunch=fan?4:lean?3:5;
    for(let i=0;i<bunch;i++)m.group(0,0,0,i*tau/bunch,()=>{
      const cy=fan?-.126:-.186+.069*(i%2),col=i%2?t.colour:lean?0x77a139:0xd87a1d;
      m.group(0,cy,.165,.132,()=>{
        m.lathe([[-.158,0,0,w[1]],[-.146,.057,.062,w[2]],[-.096,.113,.123,col],
          [.006,.135,.138,col],[.094,.098,.097,mix(col,0xffde71,.46)],[.151,.038,.039,w[2]],
          [.159,0,0]],lod?6:11,true,true);
        if(!lod)m.ellipsoid(-.036,.043,.119,.021,.017,.009,0xffe797,6,3);
      },1,-.266);
    });
  });
}

function shoot(m,t,p,angle,reach,size,lod) {
  m.group(...polar(angle,reach,.019),angle,()=>{
    m.lathe([[0,.091,.108,t.w[0]],[.114,.094,.092,t.w[2]],[.207,.075,.076,p[1]],
      [.263,.056,.053,p[3]],[.412,0,0]],lod?6:10,true,true);
    if(!lod)for(let i=0;i<5;i++)m.group(0,.076+i*.044,0,i*2.27,()=>{
      blade(m,.044,.054,.112,.142,p[1],p[4],.037,4);
    },1,-.221);
  },size,.19);
}

export function bamboo(m,t,lod){
  const {h,r}=t;
  const malay=t.id==='port_Malaysia_bamboo',wild=t.id==='port_Indonesia_bamboo',away=malay||wild;
  const p=malay?[0x583629,0x906423,0xca942c,0xe6bf38,0xffea78]:t.p;
  const leaves=malay?[0x476027,0x65801d,0x99b432,0xc3cf4a,0xe0de5a]:p;
  const n=lod?5:wild?8:malay?7:6;
  // Let the central culm lead. The shorter stalks lean out, then turn
  // upwards. The node collars follow the curve rather than the horizon.
  for(let i=0;i<n;i++){
    const a=i?tau*(i-1)/(n-1)+.14*Math.sin(i*2.341):.037;
    const long=h*(i===0?.917:(away?.664:.69)+.138*Math.sin(i*4.152+1));
    const step=i===0?8:6+(i%2);
    const thick=i===0?.081:away?.056:.07;
    const reach=i?(away?.229:.161):0;
    m.group(...polar(a,i?(away?.178:.155):0,0),a,()=>{
      const at=f=>[.068*Math.sin(i*7.137)*f*f,f*long,reach*(1.776*f-.776*f*f)+.023*Math.sin(f*5.62+i)];
      const rows=[];
      for(let j=0;j<step;j++){
        const f=j/step,s=thick*(1.067-.541*f);
        rows.push([...at(f),s*1.061,p[1]], [...at(f+.082/step),s*1.121,p[4]]);
        if(!lod)rows.push([...at(f+.157/step),s,p[3]]);
        rows.push([...at(f+.877/step),s*.853,p[2]]);
        if(!lod&&(j+i)%2===0)m.group(...at(f+.045/step),j*2.41+i*.731,
          ()=>sheath(m,s,Math.min(.18,.681*long/step),p,j<=1||i===2&&j===3));
        if(j<(lod?step-2:i%2?step-3:step-2))continue;
        const top=j===step-1;
        const turn=top?.136:(j%2?1:-1)*(.79+.437*Math.sin(j+i*4.3));
        m.group(...at((j+1)/step),turn,()=>{
          const z=r*(top?.094:.224),y=top?.071:.102;
          m.sweep([[0,-.017,0,.021,p[1]],[.019,y*.63,z*.429,.019,p[2]],[.024,y,z,.009,p[3]]],5,true);
          const len=r*(top?.517:.466);
          m.group(.024,y,z,-.04,()=>{
            const shadow=[leaves[0],leaves[0],leaves[1],leaves[2],leaves[3]];
            if(lod)whorl(m,top?leaves:shadow,len,5,top?-.305:-.462,a+j,3);
            else{
              spray(m,top?leaves:shadow,len*.981,a+j,true);
              for(const d of pair)m.group(.021*d,.008,-.047,d*(1.618+.39*Math.sin(i+j)),()=>{
                spray(m,leaves,len*(.591+.161*Math.sin(i+3*j+d)),i+j+d,true);
              },1,-.214+.239*d,.18*d);
            }
          },1,top?.132:.447,.288*Math.cos(i+j));
        });
      }
      rows.push([...at(1),thick*.413,p[1]],[...at(1.038),.002,p[3]]);
      surface(m,F.cane,()=>m.sweep(rows,lod?6:10,true));
      if(!i)return;
      m.ellipsoid(.014,.021,0,.132,.066,.167,0x754735,7,4);
      if(!lod){
        m.curve([[0,.19,.039,.052,p[1]],[.026,.123,.073,.061,p[2]],[.036,.07,.141,.041,p[1]],
          [-.036,.029,.204,.019,0x794a29],[.015,.013,.256,.003,0x52352d]],6);
        for(const s of pair)m.group(-.074,.04,.153,.819*s,
          ()=>blade(m,.043,.071,.165,.063,p[1],p[3],.027*s,4));
      }
    });
  }
  shoot(m,t,p,.69,.398,wild?1.19:.72,lod);
  if(!lod)shoot(m,t,p,4.361,.322,malay?1.02:.519,false);
}
