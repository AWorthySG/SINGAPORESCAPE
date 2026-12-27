import {specimen} from './species.js';
import {plant} from './index.js';
import {polar,tau,lance,floret} from './foliage.js';
import {rigid} from '../figure.js';

const limit=a=>Math.max(0,Math.min(1,a));
const ease=a=>{const f=limit(a);return f*f*(3-2*f);};
function bambooBase(m,t) {
  const {p}=t;
  for(let j=0;j<3;j++){
    const y=j?.196:.383;
    m.group(...polar(j*2.403,j?.163:0,0),j*2.403,()=>{
      const r=j?.063:.118;
      m.lathe([[0,r,r,p[1]],[y*.434,r,r,p[2]],[y*.46,r*1.11,r*1.11,p[4]],
        [y*.521,r*1.11,r*1.11,p[1]],[y*.536,r,r,p[2]],
        [y,r,r,0xffde8e],[y,r*.685,r*.685,0xb18b2d],[y-.058,r*.57,r*.57,0x635226],[y-.061,0,0]],10,true);
    },1,j?.111:0);
  }
  for(let j=0;j<6;j++)m.group(.032,.038,0,j*2.4,()=>lance(m,.073,.111,.276,.214,p[2],p[4]));
}

function shoots(m,t,a,r,port) {
  const {p,ornament,colour}=t;
  m.group(...polar(a,r,.047),a,()=>{
    const magical=t.id==='magic_tree',fall=t.id==='nyatoh_tree'||t.id==='sea_almond_tree';
    const leaf=port||ornament==='daisy'||ornament==='trumpet'||magical?[0x18594b,0x44862e,0x91be27,0xddde40]:p;
    const bloom=ornament==='cotton'||ornament==='trumpet'||ornament==='daisy'&&t.id!=='tree';
    for(let j=-1;j<=1;j++)m.group(0,0,0,j*.967,()=>{
      lance(m,.062,.089,.158,j?.14:.213,fall?0xad4523:leaf[1],fall?0xea9145:leaf[2]);
    });
    if(bloom&&!port){
      m.group(0,.114,.088,0,()=>floret(m,.103,colour,t.id==='trumpet_tree'?0xff80a6:colour,0xff9727,true),1,.824);
    }else if(port){
      if(Math.cos(a)>.08){
        m.frustum(0,.039,.104,.021,.019,.088,0xffdea3,7);
        m.ellipsoid(0,.091,.104,.076,.046,.074,0xd7392d,8,4);
      }
    }else if(magical||ornament==='berries'||t.id==='tanjong_tree'){
      for(let j=0;j<2;j++)m.ellipsoid(.072*j,.09+.056*j,.123,.044,.048,.044,magical?0x7cfdff:colour,8,4);
    }else if(t.id==='pulai_tree'||t.id==='tree'||t.id==='trumpet_tree'){
      m.rod(0,0,-.041,0,.329,-.014,.019,0x844325,6);
      for(const d of [-1,1])m.group(0,.306,-.019,d*.942,()=>lance(m,.062,.059,.143,.102,leaf[1],leaf[3]));
    }
  });
}
export function stump(m,id='tree',art=''){
  const port=art==='port_stump',t=specimen(id);
  const {w,p,shape,spin}=t;
  if(shape==='culms')return bambooBase(m,t);
  const exotic=shape==='spiral'||shape==='banyan',tied=shape==='sacred';
  const thin=!port&&(shape==='column'||shape==='palm'||shape==='sprays'||id==='tree');
  const n=shape==='stilts'?10:shape==='old'?8:6;
  const r=thin?.132:shape==='buttress'?.229:.19;
  const high=thin?.399:tied?.338:.374;
  const core=port?0xbe763c:exotic?p[3]:0xfbb34b,dark=exotic?p[1]:w[2],lip=exotic?p[4]:0xffd884;
  const stilt=shape==='stilts';
  m.lathe([[stilt?.174:0,r*(stilt?.848:1.272),r*(stilt?.857:1.257),w[0]],[stilt?.198:high*.295,r*1.061,r*1.073,w[1]],
    [high*.762,r*.921,r*.902,w[2]],[high*.973,r*.974,r*.947,w[1]],
    [high,r*.941,r*.921,lip],[high+.003,r*.798,r*.795,dark],[high+.004,r*.69,r*.685,core],
    [high+.005,.439*r,.447*r,dark],[high+.006,r*.353,r*.355,lip],[high+.008,0,0]],14);
  if(m.coarse!==2){
    // An old saw cut has uneven growth rings, split on the outside edge.
    const point=(k,d)=>polar(spin+k*tau/18,d*r*(1+.039*Math.cos(1.39*k+spin)),high+.009);
    for(let a=0;a<18;a++){
      for(const d of [.16,.512,.659]){
        m.quad(point(a,d),point(a+1,d),point(a+1,d+.022),point(a,d+.022),exotic?w[2]:0xe88a38);
      }
      if(a===4||a===10||a===15)m.tri(point(a,.892),point(a+.245,.887),point(a+.416,a===4?.292:.49),w[0]);
    }
    for(let i=0;i<7;i++)m.group(0,0,0,spin+i*2.418,()=>{
      const b=r*(1.71+.438*Math.sin(i*7.33));
      m.tri([-.039,.015,b],[.018,.046,b+.058],[.012,.008,b+.089],lip);
      m.tri([-.039,.015,b],[.061,.019,b-.049],[.018,.046,b+.058],core);
    });
  }
  if(tied) {
    m.frustum(0,.244,0,r*1.119,r*1.116,.059,0xe6a32f,14);
    for(let j=0;j<2;j++)m.rod(0,.249,r,.053*j,.068,r+.057*(j+1),.028,0xffc849,6);
  }
  for(let i=0;i<n;i++) {
    const a=i*tau/n+spin,q=Math.sin(i*2.956+spin);
    const d=r*(1.692+.211*q);
    m.group(0,0,0,a,()=>{
      const v=stilt?.789:thin?.58:.632;
      m.curve([[0,high*.799,r*.666,r*(stilt?.23:.358),w[1]],
        [.016,v*high,r*1.037,r*(stilt?.217:.31),w[2]],
        [.044*q,stilt?.141:.091,d*.854,r*.227,w[2]],
        [.036,.034,d,r*.178,w[1]],[.044,.021,d+.032,.005,w[1]]],7);
      m.sweep([[.037,.063,d*.936,.004,w[1]],[.033*q,.162,r*1.293,.011,w[3]],[.023,.291,r*1.12,.007,w[2]],[.018,high-.008,r*.972,.003,w[1]]],4);
      if(id==='keruing_tree'&&i%2)m.ellipsoid(.019,.231,r*1.203,.026,.059,.026,0xff9623,6,4);
    });
    if(!stilt&&i%2===1)shoots(m,t,a+.325,r*1.536,port);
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
