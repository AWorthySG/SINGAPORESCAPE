import { surface,finish as F } from '../../../preview-3d/surfaces.js';
import { mix } from '../../../preview-3d/carpentry.js';
import {polar,pair,tau} from '../../../preview-3d/models/groves/foliage.js';
import {crack,glint,light,stone,stoneAt} from './matrix.js';
import {tone} from './palette.js';
import {jewel} from './inclusions.js';

// A prism retains a different value on each plane. The narrow bright
// bevel travels with the ridge around its tip when the camera rotates.
export function point(m,p,r,h,turn,finish,lod){
  surface(m,F.crystal,()=>prism(m,p,r,h,turn,finish,lod));
}
function prism(m,p,r,h,turn,finish,lod) {
  const n=finish==='melon'?7:6;
  const cut=finish==='melon',dark=finish==='midnight';
  const at=(i,f,s=1)=>polar(i*tau/n+turn+s*.048,s*r,f*h);
  const cx=turn>.438?.113:-.128;
  const tip=[r*cx,h,-r*.137];
  const lip=cut?.969:dark?.784:.743;
  for(let i=0;i<n;i++){
    const k=i%n,index=(k+Math.floor(turn*9.37))%n;
    const col=p[[2,3,1,2,1,3,2][index]];
    const hl=p[[4,2,3,4,3,2,4][index]];
    const a=at(i,.076,.813),b=at(i+1,.076,.813);
    const c=at(i+1,lip),d=at(i,lip);
    const e=at(i,.388,.932),f=at(i+1,.388,.932);
    // The core is saturated at its foot. Light exits in a wedge on the
    // opposite face just below the terminal cap, including in the far mesh.
    const glow=mix(p[3],p[4],.299+.207*Math.cos(turn*7+i));
    m.tri(a,b,f,p[0]);m.tri(a,f,e,p[1]);
    const mid=e.map((v,j)=>.28*v+.22*f[j]+.143*c[j]+.357*d[j]);
    m.tri(e,f,mid,p[1]);m.tri(f,c,mid,col);
    m.tri(c,d,mid,index%2?col:glow);m.tri(d,e,mid,index%2?hl:col);
    if(!lod){
      // Long flakes of colour stay on their own plane as it turns.
      const point=(u,v)=>{
        const s=.94+.087*v;
        const a1=at(i,.388+(lip-.388)*v,s),b1=at(i+1,.388+(lip-.388)*v,s);
        return a1.map((n,j)=>n+(b1[j]-n)*u);
      };
      m.tri(point(.071,.012),point(.156,.936),point(.283,.918),dark?0xffffa4:hl);
      m.tri(point(.417,.166),point(.942,.327),point(.954,.871),p[1]);
      m.rod(...d,...c,r*.017,dark?0xffc254:p[4],4);
    }
    if(!cut){
      const centre=dark?k%2?p[1]:p[3]:hl;
      const sub=(v,t)=>[(1-t)*v[0]+t*tip[0],(1-t)*v[1]+t*tip[1],(1-t)*v[2]+t*tip[2]];
      const u=sub(d,.087),w=sub(c,.087);
      m.quad(d,c,w,u,mix(centre,light,.429));
      m.tri(u,w,tip,centre);
      if(!lod)m.tri(u,sub(c,.271),sub(d,.65),p[4]);
    }
    else{
      m.quad(c,d,at(i,1,.83),at(i+1,1,.83),hl);
      m.tri(at(i,1,.83),at(i+1,1,.83),[0,h,0],i%2?0xfa5777:0xb3285e);
    }
    if(lod)continue;
    if(i%3!==0)m.tri(at(i,.449,.977),at(i+.087,lip-.059,1.012),at(i,lip-.026,1.012),p[4]);
    if(i%2===0||dark){
      m.rod(...e,...d,r*(dark?.044:.023),dark?0xffbf3c:p[4],4);
      if(!cut)m.rod(...d,...tip,r*.019,p[4],4);
    }
  }
}
export function prisms(m,t,lod){
  const {h,pigment:p,turn,base,finish}=t;
  const small=finish==='mixed'||finish==='rose',thin=finish==='patina';
  const tower=finish==='tower',rose=finish==='rose';
  const height=tower?h*.967:small?h*.819:h*.92;
  const width=thin?.123:small?.134:finish==='melon'?.136:tower?.213:finish==='midnight'?.193:.148;
  stone(m,.463,small?.281:.276,.381,base,turn,.111,true);
  const high=small?.141:.064;
  const phase=finish==='mixed'?-.371:rose?-.396:.049;
  m.group(0,high,-.049,turn,()=>point(m,p,width,height,turn,finish,lod),1,-.114,phase);
  const n=small?4:thin?9:tower?5:finish==='melon'?5:finish==='midnight'?4:8;
  for(let i=0;i<n;i++){
    const a=i*tau/n+turn,u=Math.sin(3.146*i+turn*18.32);
    const r=finish==='midnight'?.298:i%2?.246:.191;
    const variation=Math.sin(i*4.64+turn*7.81);
    const length=height*(small?.874+.131*u:thin?.613+.211*u:.629+.113*u+.132*variation);
    const colour=finish==='mixed'?tone(['garnet','jade','glass','pink'][i]):p;
    const y=small?.155:.073;
    const tilt=finish==='melon'||tower?.216:rose?.407:finish==='amber'?.39+.347*(i%2):.262+.266*(i%2);
    m.group(...polar(a,r,y),a,()=>{
      point(m,colour,width*(.694+.091*u),length,turn+.127*i,finish,lod);
      if(!lod&&i%2===0)glint(m,.029,length*.689,width*.663,.049);
    },1,tilt,.086*u);
    if(i%2===0)continue;
    // Short secondary points sit inside the same matrix, breaking up
    // the otherwise uniform fence of long crystals.
    if(!lod||i%4===1)m.group(...polar(a+.207,.342,.082),a,()=>{
      jewel(m,colour,width*.419,length*.51,turn+i,true);
      if(!lod)jewel(m,p,width*.308,length*.319,.713+i,false);
    },1,.427+.197*variation,.311*u);
    if(lod)continue;
    m.group(...polar(a+.272,.391,.109),a,()=>{
      stone(m,.119,.159,.122,thin?tone('mint'):base,turn+i);
      if(thin){
        point(m,p,.058,.287,.67,'',false);
        for(let k=0;k<4;k++){
          const v=k*1.99;
          m.group(.093*Math.sin(v),.105,.083*Math.cos(v),v,()=>{
            m.lathe([[0,.078,.058,0x124736],[.031,.09,.063,0x337d49],[.078,.076,.049,0x0e9367],
              [.096,.049,.035,0x69c229],[.112,0,0]],8,true,true);
          });
        }
      }
    });
  }
  if(!lod){
    glint(m,rose?.171:-.013,h*.705,.125,.058);
    if(finish==='mixed')glint(m,-.206,.54,.289,.061);
  }
}

export { cubes } from './cleavage.js';

export function facet(m,t,lod) {
  const {pigment:p,base,turn,h,finish}=t;
  const fire=finish==='lava';
  stone(m,.516,.51,.427,base,turn,.171,true);
  const n=fire?7:4;
  for(let i=0;i<n;i++){
    const a=i*tau/n+turn;
    const r=i===0?.241:i%2?.151:.103;
    const y=i===0?h-r*1.873:.149;
    m.group(...polar(a,i===0?.071:.348,y),a*.946,()=>{
      stone(m,r,r*1.879,r,p,a,.206,true,F.crystal);
      if(!lod){
        for(const d of pair)m.group(0,r,0,d===1?0:Math.PI,()=>{
          crack(m,[[-.542*r,-r*.616,r*.857],[-.064*r,-.126*r,.979*r],[.286*r,r*.319,r*.856],[r*.291,r*.913,r*.267]],light,.009);
          if(fire)for(let j=0;j<7;j++) {
            const x=Math.sin(j*5.537)*r*.621;
            const z=Math.sqrt(r*r-x*x);
            m.tri([x,j*.142*r-r*.416,z],[x+r*.251,j*.154*r-r*.24,z],[x+r*.361,j*.164*r-r*.333,z],p[j%2===1?4:2]);
          }
          glint(m,-r*.237,r*.324,r*.937,.045);
        });
      }
    });
  }
}
