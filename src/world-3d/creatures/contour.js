// Cross sections from the rump to the nose. Use one continuous surface
// through changing bone and muscle landmarks, including a tucked belly or
// a projecting jaw. A row is [z, half width, underside, back, shoulder bias, tint, lateral shift].
// The first and last rows are points. Angle zero is the spine.
import {shade} from './shapes.js';

const tau=2*Math.PI;
const rings=new Map();
const round=n=>{
  if(!rings.has(n))rings.set(n,Array.from({length:n},(_,i)=>[Math.sin(tau*i/n),Math.cos(tau*i/n)]));
  return rings.get(n);
};
const colour=(m,c)=>m.paint?.(c)?.mid??c;
function face(m,a,b,c){
  m.vertex(...a);m.vertex(...b);m.vertex(...c);
}
function point(row,s,c){
  const [z,w,lo,hi,bias=0]=row;
  return [(row[6]??0)+s*w*(1+c*bias),lo+(hi-lo)*(.5+.5*c),z];
}

export function contour(m,rows,tone,{belly,back,side=shade(tone,.91),n=16,bib=-.62}={}){
  n=m.coarse===2?Math.min(n,8):m.coarse?Math.min(n,12):n;
  const end=rows.length-1,around=round(n);
  const hues=around.map(([,c])=>colour(m,c<bib?(belly??shade(tone,.77)):
    c<-.24?side:c>.75?(back??tone):tone));
  const grid=rows.map((row,k)=>around.map(([s,c],i)=>{
    const pos=point(row,s,c);
    const col=row[5]!=null&&c>bib?colour(m,row[5]):hues[i];
    if(!k||k===end)return [...pos,0,0,k?1:-1,col];
    // Longitudinal tangent crossed with the tangent around this section.
    // Account for the changing centre of the rib cage, not just its width.
    const a=point(rows[k-1],s,c),b=point(rows[k+1],s,c);
    const dx=row[1]*(c+(row[4]||0)*(c*c-s*s)),dy=-.5*(row[3]-row[2])*s;
    const x=-(b[2]-a[2])*dy,y=(b[2]-a[2])*dx,z=(b[0]-a[0])*dy-(b[1]-a[1])*dx;
    const scale=1/(Math.hypot(x,y,z)||1);
    return [...pos,x*scale,y*scale,z*scale,col];
  }));
  for(let k=1;k<=end;k++)for(let i=0;i<n;i++){
    const a=grid[k-1],b=grid[k],j=(i+1)%n;
    if(k!==1)face(m,a[i],b[i],a[j]);
    if(k!==end)face(m,a[j],b[i],b[j]);
  }
  // Barycentric lookup on the actual triangles. Pattern edges follow even
  // a reduced-detail mesh and their normals match the hair underneath.
  return (z,angle,lift=.003)=>{
    let i=1;
    while(i<end&&rows[i][0]<z)i++;
    const v=Math.min(1,Math.max(0,(z-rows[i-1][0])/(rows[i][0]-rows[i-1][0])));
    const angleIndex=((angle/tau)%1+1)%1*n,j=Math.floor(angleIndex)%n,next=(j+1)%n;
    const u=angleIndex-Math.floor(angleIndex),second=u+v>1;
    const a=second?grid[i][next]:grid[i-1][j],b=grid[i][j],c=grid[i-1][next];
    const f=second?1-u:v,g=second?1-v:u;
    const at=k=>a[k]+(b[k]-a[k])*f+(c[k]-a[k])*g;
    const x=at(3),y=at(4),w=at(5);
    return [at(0)+lift*x,at(1)+lift*y,at(2)+lift*w,x,y,w];
  };
}

// Bend and fork a stripe around the skull or flank. Width is specified
// along the animal's length so the pattern narrows naturally near the spine.
export function marking(m,skin,path,tone,lift=.0049){
  const col=colour(m,tone);
  let prev;
  for(let j=1;j<path.length;j++){
    const [z,a,w]=path[j-1],[end,b,width]=path[j];
    const steps=Math.max(1,Math.ceil(Math.max(Math.abs(end-z)*31,Math.abs(b-a)*(m.coarse?5:7))));
    for(let i=j===1?0:1;i<=steps;i++){
      const f=i/steps,t=z+(end-z)*f,r=w+(width-w)*f,q=a+(b-a)*f;
      const row=[skin(t-r,q,lift),skin(t,q,lift),skin(t+r,q,lift)];
      for(let k=0;k<3;k++)row[k].push(col);
      if(prev)for(let k=0;k<2;k++){
        face(m,prev[k],prev[k+1],row[k]);face(m,row[k],prev[k+1],row[k+1]);
      }
      prev=row;
    }
  }
}

export function rosette(m,skin,z,a,w,h,ink,centre){
  const rim=colour(m,ink),core=colour(m,centre??ink);
  const large=w>.064||h>.394;
  const count=large?19:m.coarse?6:10;
  const steps=large?5:centre&&!m.coarse?2:1;
  const mid=[...skin(z,a,.006),core];
  let previous;
  for(let i=0;i<=count;i++){
    const q=tau*i/count,r=1+.128*Math.cos(q*3+z*15);
    const dz=r*Math.sin(q)*w,da=r*Math.cos(q)*h;
    const ray=[mid];
    for(let j=1;j<=steps;j++){
      const radius=j/steps;
      ray.push([...skin(z+dz*radius,a+da*radius,.005),radius<.67?core:rim]);
      if(!previous)continue;
      face(m,previous[j],ray[j],ray[j-1]);
      if(j>1)face(m,previous[j],ray[j-1],previous[j-1]);
    }
    previous=ray;
  }
}

// A keeled plate. The tip trails toward the tail. Lift follows the existing
// normal so the scales sit along the curved face even at the jaw hinge.
export function plate(m,skin,z,angle,w,arc,tone,h=.012){
  const base=colour(m,tone),tint=shade(base,1.13),edge=shade(base,.684);
  const at=(u,v,r,c)=>[...skin(z+w*u,angle+arc*v,r),c];
  const centre=at(.036,0,h,tint);
  const rim=[at(-1,0,h*.886,edge),at(-.437,-.863,h*.387,base),
    at(.598,-1,.003,base),at(.963,0,.002,base),at(.597,1,.003,base),
    at(-.436,.863,h*.387,base)];
  for(let j=0;j<rim.length;j++)face(m,centre,rim[j],rim[(j+1)%rim.length]);
}
