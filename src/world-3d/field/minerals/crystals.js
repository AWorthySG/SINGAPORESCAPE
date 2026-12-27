import {polar,pair,tau} from '../../../preview-3d/models/groves/foliage.js';
import {crack,glint,light,stone,stoneAt} from './matrix.js';
import {tone} from './palette.js';

// A prism retains a different value on each plane. The narrow bright
// bevel travels with the ridge around its tip when the camera rotates.
function point(m,p,r,h,turn,finish,lod) {
  const n=finish==='melon'?7:6;
  const cut=finish==='melon',dark=finish==='midnight';
  const at=(i,f,s=1)=>polar(i*tau/n+turn+s*.048,s*r,f*h);
  const cx=turn>.438?.113:-.128;
  const tip=[r*cx,h,-r*.137];
  const lip=cut?.969:.743;
  for(let i=0;i<n;i++){
    const k=i%n,index=(k+Math.floor(turn*9.37))%n;
    const col=p[[2,3,1,2,1,3,2][index]];
    const hl=p[[4,2,3,4,3,2,4][index]];
    const a=at(i,.076,.813),b=at(i+1,.076,.813);
    const c=at(i+1,lip),d=at(i,lip);
    const e=at(i,.388,.932),f=at(i+1,.388,.932);
    m.quad(a,b,f,e,p[1]);
    m.quad(e,f,c,d,col);
    if(!cut)m.tri(d,c,tip,dark?k%2?p[1]:p[3]:hl);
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
  const width=thin?.112:small?.116:finish==='melon'?.128:tower?.209:.143;
  stone(m,.463,small?.281:.276,.381,base,turn,.111,true);
  const high=small?.141:.064;
  const phase=finish==='mixed'?-.371:rose?-.396:.049;
  m.group(0,high,-.049,turn,()=>point(m,p,width,height,turn,finish,lod),1,-.114,phase);
  const n=small?4:thin?10:tower?5:finish==='melon'?5:8;
  for(let i=0;i<n;i++){
    const a=i*tau/n+turn,u=Math.sin(3.146*i+turn*18.32);
    const r=i%2?.271:.193;
    const length=height*(small?.742+.17*u:thin?.614+.196*u:.635+.115*u);
    const colour=finish==='mixed'?tone(['garnet','jade','glass','pink'][i]):p;
    const y=small?.155:.042;
    const tilt=finish==='melon'||tower?.173:rose?.478:.262+.186*(i%2);
    m.group(...polar(a,r,y),a,()=>{
      point(m,colour,width*(.694+.091*u),length,turn+.127*i,finish,lod);
      if(!lod&&i%2===0)glint(m,.029,length*.689,width*.663,.049);
    },1,tilt,.086*u);
    if(lod||i%2===0)continue;
    m.group(...polar(a+.272,.391,.109),a,()=>{
      stone(m,.119,.159,.122,thin?tone('mint'):base,turn+i);
      if(thin)point(m,p,.058,.287,.67,'',false);
    });
  }
  if(!lod){
    glint(m,rose?.171:-.013,h*.705,.125,.058);
    if(finish==='mixed')glint(m,-.206,.54,.289,.061);
  }
}

export function cubes(m,t,lod){
  const {h,pigment:p,turn,base,finish}=t;
  stone(m,.449,.347,.393,base,turn,.12,true);
  const purple=finish==='fluorite';
  function block(w,rotation,tilt) {
    const v=w*.857,k=finish==='rhomb'?.651:1;
    m.group(0,0,0,rotation,()=>{
      m.block(0,0,0,w,v,w*k,p[2],w*.061);
      for(const d of pair) {
        const edge=(x,y,z)=>[w*x,v*y,w*k*z];
        const top=[edge(-.469,.501,.459),edge(.469,.501,.459),edge(.469,.501,-.459),edge(-.469,.501,-.459)];
        if(d===1)m.quad(...top,p[3]);
        m.group(0,0,0,d===1?0:Math.PI,()=>{
          for(const y of pair) {
            const a=edge(.482*y,.475,.481);
            const b=edge(.482*y,-.476,.481);
            m.rod(...a,...b,.014*w,p[4],4);
            m.rod(...a,...edge(.481*y,.476,-.481),.014*w,p[4],4);
          }
          m.rod(...edge(.48,.468,.482),...edge(-.48,.468,.482),.018*w,p[4],5);
          if(purple){
            const q=tone('purple');
            for(let i=0;i<4;i++){
              const y=i*.119+.028;
              m.quad(edge(-.47,y,.504),edge(.47,y,.504),edge(.47,y+.117,.504),edge(-.47,y+.117,.504),q[4-i]);
            }
          }
          if(!lod&&finish==='striated')for(let i=-3;i<=3;i++)
            m.rod(...edge(-.442,i*.103,.505),...edge(.439,i*.103+.03,.505),.0033,i%2?p[3]:p[1],4);
          if(w>.313)glint(m,-w*.193,v*.31,w*k*.512,w*.149);
        });
      }
    },1,tilt,-rotation*.418);
  }
  m.group(.037,h*.553,-.051,turn,()=>block(.483,purple?-.824:-.473,purple?.23:-.436));
  for(let i=0;i<5;i++){
    const a=i*tau/5+turn;
    m.group(...polar(a,.32,.231-.051*(i%2)),a,()=>block(.326-.058*(i%2),i*.793-.64,-.597+i*.243));
  }
}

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
      stone(m,r,r*1.879,r,p,a,.206,true);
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
