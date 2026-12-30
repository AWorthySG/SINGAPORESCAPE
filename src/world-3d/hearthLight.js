import {finish,illuminated,surface} from '../preview-3d/surfaces.js';
import {undyed} from './paint/palette.js';

const tau=2*Math.PI;
const fire=[0xff9638,0xffd638,0xff9720,0xff5019,0xce301e];
const core=[0xff8322,0xfffbaf,0xffec57,0xffbf22,0xff7022];

// Convex, twisting sections taper to a point. Keep emission in the same
// triangles as the scene so flame tips can disappear behind a lintel.
// Both overdraw and the number of moving vertices stay bounded in raids.
function wick(m,x,y,z,w,h,phase,cast,far,stops){
  const n=far?4:6;
  let last;
  const outer=stops===fire;
  const levels=far?[0,1,3,4]:[0,1,2,3,4];
  const rise=[0,.181,.449,.754,1],width=[.713,1,.658,.276,0];
  for(const j of levels){
    const t=rise[j],a=phase-5.23*t;
    const r=width[j]*w;
    const cx=x+w*t*(cast+.656*Math.cos(a)),cz=z+.396*w*t*Math.sin(a+.803);
    const ring=[];
    const ink=stops[j];
    for(let k=0;k<n;k++){
      const theta=tau*k/n+t*.766;
      const u=Math.sin(theta),v=Math.cos(theta);
      const l=(.968+.137*u)*r;
      ring.push([cx+l*u,y+h*t+v*l*.167,cz+l*v*(outer?.817:.651),u*.809,.584,v*.809,ink]);
    }
    if(last)for(let i=0;i<n;i++){
      const k=(i+1)%n;
      m.vertex(...last[i]);m.vertex(...last[k]);m.vertex(...ring[i]);
      if(j<4){m.vertex(...last[k]);m.vertex(...ring[k]);m.vertex(...ring[i]);}
    }
    last=ring;
  }
}

// Fires on the grate and at camp share a colour progression. Hot white
// pockets sit below the orange edge, between the taller tongues.
export function hearthLight(m,x,y,z,r,height,t,far=false,round=false){
  const count=far?3:round?5:4;
  undyed(m,()=>surface(m,illuminated.fire,()=>{
    for(let j=0;j<count;j++){
      const a=j*2.39996,u=round?Math.sin(a):2*j/(count-1)-1;
      const phase=6.617*t+1.826*j;
      const cx=x+r*.731*u,cz=z+(round?.619*Math.cos(a):.147*Math.sin(a))*r;
      const w=r*(far?.447:.406);
      const h=height*(.951+.171*Math.sin(phase)-.114*Math.cos(t*12.55+j)-.237*Math.abs(u));
      wick(m,cx,y,cz,w,h,phase,-u*.682,far,fire);
      if(!far||!round)wick(m,cx,y,cz+w*.601,w*.661,h*.793,phase+.645,-u*.743,true,core);
    }
    if(round)wick(m,x,y,z,r*.474,height*(1+.16*Math.sin(t*8.1)),t*5.281,.13,far,core);
    if(!far)for(let j=0;j<(round?5:2);j++){
      const v=(t*.781+j*.417)%1;
      const a=3.852*j+v*2.12,dx=x+.563*r*Math.sin(a),dz=z+.421*r*Math.cos(a);
      const h=y+height*(.615+(round?.814:.368)*v);
      const size=.046*r*Math.sin(Math.PI*v);
      m.tri([dx-size,h,dz],[dx+size,h,dz],[dx+size*.69,h+size*4,dz+size],0xffd962);
      m.tri([dx,h,dz-size],[dx,h,dz+size],[dx+size*.69,h+size*4,dz+size],0xffab31);
    }
  }));
}

export function vapour(m,x,y,z,height,span,t,smoke=false) {
  // Wisps move continuously upwards, vanishing to a hairline at both
  // ends. The second curl leans away from the first as it cools.
  undyed(m,()=>surface(m,finish.matte,()=>{
    for(let i=0;i<2;i++){
      const rows=[];
      for(let j=0;j<=8;j++){
        const s=j*.125,a=s*7.97-t*3.291+2.67*i;
        const drift=.183+.286*s;
        const u=(i-.5)*.79+drift*Math.sin(a);
        rows.push([x+span*u,y+height*(s*.92+.063*i),
          z+span*(.182*Math.cos(a)+.513*s),.001+span*.145*Math.sin(s*3.142)*(.81+.287*Math.cos(a)),
          smoke?j<4?0xa59286:0xdfd8c4:j===0?0xd7c598:0xfff1d9]);
      }
      m.sweep(rows,4,true);
    }
  }));
}
