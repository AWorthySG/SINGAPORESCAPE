import { stone,glint,crack,toe } from './matrix.js';
import { orePiece, sheen } from './inclusions.js';
import { tone } from './palette.js';
import { surface,finish as F } from '../../../preview-3d/surfaces.js';
import { mix } from '../../../preview-3d/carpentry.js';

// The ore follows the weathered face. Sample the actual rock rings so a
// vein still touches its host on the far side and on the distance mesh.
function seam(m,t,rings,phase,p,lod){
  const n=rings[0].length;
  const at=(i,j)=>{
    const row=rings[j],u=((i+phase)%n+n)%n;
    const a=row[Math.floor(u)],b=row[(Math.floor(u)+1)%n],v=u%1;
    return [1.043*(a[0]+(b[0]-a[0])*v),.003+a[1]+(b[1]-a[1])*v,
      1.043*(a[2]+(b[2]-a[2])*v)];
  };
  surface(m,sheen(t.id),()=>{
    let start;
    for(let j=0;j<rings.length;j++){
      const k=.381*Math.cos(phase*4.32+j*1.93)+.141*j;
      const r=.066+.078*(1+Math.sin(7.434*j+phase));
      const a=at(k-r,j),b=at(k+r,j);
      if(start){
        m.tri(start[0],a,b,p[3]);m.tri(start[0],b,start[1],p[2]);
        if(!lod&&j%2)m.tri(a,b,at(k+.718,j-1),p[1]);
      }
      start=[a,b];
    }
  });
}

export function portRock(m,t,lod){
  const {id,turn,h,pigment:p}=t;
  const clay=id==='laterite_rock'||id==='clay_rock',pale=id==='limestone_rock';
  const ore=/gold|iron|copper|silver|tin/.test(id);
  const host=clay?tone('tan'):pale?tone('chalk'):id==='coal_rock'?tone('coal'):tone('basalt');
  const grain=id==='granite_rock'?tone('rose'):host;
  const spread=turn-.47;
  const beds=[[-.234,.013,.069,.361,.682+.17*spread],[.269,.022,.103,.347,.529-.29*spread],
    [spread*.346,h*.212,-.162,.406,.743],[.037,.021,.278,.253,.381]];
  toe(m,{...t,base:host},lod,false);
  for(let i=0;i<beds.length;i++){
    const [x,y,z,r,v]=beds[i],u=h*v;
    m.group(x,y,z,spread*.426,()=>{
      const rings=stone(m,r,u,r*.917,i===1?host:grain,turn+i*.273,i===2?.142:-.137,true);
      if(ore) {
        const n=rings[0].length;
        const angle=-(turn+i*.273)*.4;
        const corner=n*angle/(Math.PI*2);
        seam(m,t,rings,corner-.49,p,lod);
        if(!lod)seam(m,t,rings,corner+n*.534,p,false);
        const size=r*(.262+.063*Math.sin(3.518*i+turn));
        m.group(.019,u*.508,r*.634,i*.281,
          ()=>orePiece(m,t,p,size,size*1.519,turn+i,lod),1,.454,.42-.245*i);
        if(!lod){
          stoneAt(m,-r*.348,u*.435,r*.674,r*.174,p,i,sheen(id));
          if(i!==1)glint(m,.019,.713*u,r*.939,.053);
          m.group(r*.21,u*.896,-r*.037,.783,()=>orePiece(m,t,p,size*.496,size*.772,turn,false));
        }
      }else if(clay||id==='granite_rock') {
        for(let j=0;j<(lod?2:5);j++) {
          const a=j*1.861;
          stoneAt(m,r*.476*Math.sin(a),u*(.543+.24*Math.cos(a)),.713*r,.046,j%2?host:grain,turn+j);
        }
      }else {
        const upper=rings[rings.length-1];
        crack(m,[upper[1],upper[2],upper[3]],pale?0x956e62:0x7e7188,.009);
      }
    });
  }
}
function stoneAt(m,x,y,z,r,p,seed,kind){
  m.group(x,y,z,seed,()=>stone(m,r,r*1.17,r,p,seed,.083,false,kind));
}

function strata(m,w,h,p,turn,tall,lod){
  const n=lod?7:13;
  const ring=(i,v,k)=>{
    const a=i*Math.PI*2/n+turn,dx=Math.sin(a),dz=Math.cos(a);
    const r=k*w*(.479+.046*Math.sin(a*4.973+turn*6)+.012*Math.sin(a*8));
    return [r*dx+.036*v,v*h+.065*h*dx+.013*Math.cos(a*3),r*dz*.92];
  };
  const levels=tall?[0,.141,.61,.837,.931,1]:[0,.241,.714,.839,1];
  const centre=[.034,h,.013];
  for(let i=0;i<n;i++){
    for(let j=0;j<levels.length-1;j++){
      const a=levels[j],b=levels[j+1],lo=j?.994:.866,hi=b===1?.864:.994;
      const colour=j===0?p[0]:b===1?p[3]:j%2?p[2]:mix(p[1],p[2],.59);
      const x=ring(i,a,lo),y=ring(i+1,a,lo),z=ring(i+1,b,hi),q=ring(i,b,hi);
      m.tri(x,y,z,colour);m.tri(z,q,x,i%3?colour:mix(colour,p[4],.266));
      if(b===1)m.tri(q,z,centre,i%5?p[3]:p[4]);
    }
  }
}

// Slabs of Bintan laterite break along horizontal beds. Perak clay
// exposes taller, paler plates with a porcelain lip.
export function clayPlates(m,t,lod) {
  const perak=t.id==='perak_china_clay',p=t.pigment;
  const beds=perak?[[0,.424,.727,-.145,-.364],[-.263,.32,.493,.052,-.503],[.304,.291,.549,.116,-.374],[-.056,.257,.307,.28,-.221]]
    :[[0,.761,.617,-.091,0],[-.342,.417,.389,.068,-.101],[.349,.416,.441,.074,.127],[.054,.513,.203,.281,0]];
  for(const [x,w,h,z,roll] of beds)m.group(x,.034,z,.269+x*.722,()=>{
    const n=perak?1:Math.max(1,Math.round(h/.159)),step=h/n;
    for(let j=0;j<n;j++){
      m.group(j*.009,j*step,0,0,()=>{
        surface(m,perak?F.glaze:F.earth,()=>strata(m,w*(1.041-.089*j),step*1.061,perak?p:t.base,t.turn+j,perak,lod));
      });
    }
    if(!lod&&perak&&h>.539)glint(m,-.118*w,h*.887,w*.436,.063);
  },1,perak?.082:0,roll);
}
