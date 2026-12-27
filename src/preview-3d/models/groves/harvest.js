import {specimen} from './species.js';
import {plant} from './index.js';
import {polar,tau,lance} from './foliage.js';
import {rigid} from '../figure.js';

const limit=a=>Math.max(0,Math.min(1,a));
const ease=a=>{const f=limit(a);return f*f*(3-2*f);};
function bambooBase(m,t) {
  const {p}=t;
  for(let j=0;j<7;j++){
    const y=.142+.094*Math.sin(j*2.7)+.066;
    m.group(...polar(j*2.403,j?.211:0,0),j*2.403,()=>{
      m.lathe([[0,.099,.099,p[1]],[y*.45,.097,.097,p[3]],[y*.48,.111,.112,p[4]],
        [y*.508,.109,.111,p[1]],[y*.536,.097,.096,p[2]],
        [y,.092,.093,0xffde8e],[y,.059,.057,0x4c482d],[y-.058,.041,.043,0x282235],[y-.061,0,0]],10,true);
    },1,j?.111:0);
  }
}
export function stump(m,id='tree'){
  const t=specimen(id);
  const {w,p,shape,spin}=t;
  if(shape==='culms')return bambooBase(m,t);
  const exotic=shape==='spiral'||shape==='sacred'||shape==='banyan';
  const thin=shape==='column'||shape==='palm'||shape==='sprays';
  const n=shape==='stilts'?9:6;
  const r=thin?.143:shape==='buttress'?.274:.211;
  const high=thin?.332:.431;
  const core=exotic?p[3]:0xfdbb62,dark=exotic?p[1]:w[2],lip=exotic?p[4]:0xffdc93;
  m.lathe([[0,r*1.446,r*1.418,w[0]],[high*.269,r*1.166,r*1.172,w[1]],
    [high*.789,r*.884,r*.875,w[2]],[high*.973,r*.899,r*.873,w[1]],
    [high,r*.883,r*.87,lip],[high+.003,r*.759,r*.714,dark],[high+.004,r*.65,r*.667,core],
    [high+.005,.431*r,.445*r,dark],[high+.006,r*.349,r*.355,lip],[high+.008,0,0]],12);
  for(let i=0;i<n;i++) {
    const a=i*tau/n+spin;
    const d=r*(1.938+.443*Math.sin(i*13.3));
    m.group(0,0,0,a,()=>{
      m.sweep([[0,high*.741,r*.53,r*.412,w[2]],[.025,.139,r,r*.397,w[1]],
        [.023,.047,d*.866,r*.269,w[2]],[.04,.019,d,.026,w[1]],[.054,.013,d+.059,0]],7);
      m.rod(0,.079,r*1.136,-.012,high-.012,r*.882,.009,w[i%2?0:3],5);
      if(i%2)m.group(0,.033,d*.868,.819,()=>lance(m,.046,.078,.18,.082,p[2],p[3]));
      m.rod(d*.271,.019,d*.948,.053,.022,d+.14,.016,lip,4);
    });
  }
  for(const a of [spin,spin+2.17]){
    m.rod(...polar(a,r*.197,high+.011),...polar(a,r*.783,high+.01),.006,w[1],4);
  }
}
export function regrow(m,id,t){
  if(t<=0)return;
  const {p,w,shape}=specimen(id);
  const base=shape==='culms'?.137:shape==='palm'||shape==='sprays'||shape==='column'?.317:.401;
  m.group(.078,base,.069,0,()=>{
    m.sweep([[0,0,0,.024,w[2]],[.048,.184,-.03,.016,p[1]],[.036,.394,.041,.008,p[2]]],7);
    for(let j=0;j<6;j++){
      const d=ease(t*1.75-j*.143);
      if(!d)continue;
      m.group(.041,.129+.05*j,-.029+.012*j,j*2.281,()=>{
        lance(m,.074,.098,.221,.109,p[j%2+1],p[3+j%2],true);
      },d);
    }
  },.217+t*.783);
}

// The roots and the hollow bases of bamboo remain on the ground. Truncate
// the trunk once per species, preserving the very same near-view canopy.
function upper(m,id,base){
  plant(m,id,false);
  const d=m.data;
  let n=0;
  for(let j=0;j<m.count*9;j+=27){
    if(Math.max(d[j+1],d[j+10],d[j+19])<base)continue;
    for(let k=j+1;k<j+27;k+=9)if(d[k]<base)d[k]=base;
    if(n!==j)d.copyWithin(n,j,j+27);
    n+=27;
  }
  m.count=n/9;
}

// A cut falls away from the woodcutter about the stump, not from the
// ground. Split wood and leaves finish on independent ballistic paths.
export function falling(m,id,time,heading,yaw,scale=1){
  if(time<0||time>1.369)return;
  const {w,p,h,shape}=specimen(id);
  const base=shape==='culms'?.203:shape==='palm'||shape==='sprays'||shape==='column'?.329:.416;
  const u=limit(time/.817);
  const kick=1.38*u*u-.061*Math.sin(u*Math.PI)-.111*Math.sin(Math.PI*limit((time-.817)/.247));
  const amount=1-ease((time-.886)/.311);
  if(amount>.01)m.group(0,base*scale,0,heading,()=>{
    m.group(0,-base,0,yaw-heading,()=>rigid(m,'fallen/'+id,part=>upper(part,id,base)));
  },scale*amount,kick);
  for(let j=0;j<22;j++){
    const leaf=j>8;
    const age=time-(leaf?.483:.007)-.118*(j%4);
    const span=leaf?.549:.335;
    const progress=age/span;
    if(progress<0||progress>=1)continue;
    const a=j*2.414+heading,radius=.788*progress+(.07*j)%.331;
    const f=leaf?.763*h:0;
    const x=radius*Math.sin(a)+Math.sin(heading)*f,z=radius*Math.cos(a)+Math.cos(heading)*f;
    const y=(1-progress)*(leaf?.666:.412)+progress*(1-progress)*(leaf?1.413:.746);
    m.group(x*scale,y*scale,z*scale,a+age*6,()=>{
      if(leaf)lance(m,.051,.026,.127,-.037,p[2],p[4]);
      else m.box(0,0,0,.059,.028,.169,j%2?w[2]:0xffce7a);
    },scale*(1-progress*.685),age*9);
  }
}
