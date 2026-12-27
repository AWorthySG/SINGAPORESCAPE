// Reuse the combat renderer's easing and contact fractions. Geometry is
// expressed in tiles, independent of the world camera and target height.
import { spellPose } from '../render/fxdepth.js';
import { stroke, bead, badge, loop, sides, tau, gold, pearl } from './models/figure.js';

const direct=new Set(['grace','holyfire','wrath','ash','bloodprice']);
export const straight=el=>direct.has(el);
const rim=0xffea79,light=0xffffed;
function halo(m,y,r,w,c) {
  m.group(0,y,0,0,()=>loop(m,0,0,0,r,r,w,c,16),1,Math.PI/2);
}
function blades(m,fade) {
  const a=[0,0,0],b=[-.119,.78,0],c=[.119,.78,0];
  for(const d of sides) {
    const rib=[0,.788,d*.102];
    m.tri(a,b,rib,d<0?light:rim);
    m.tri(a,c,rib,d<0?rim:light);
    m.rod(d*.08,.832,0,d*.33,.921,0,.041,gold,6);
    bead(m,d*.33,.927,0,.05,rim);
    m.tri([d*.097,.81,0],[d*.029,1.624*fade+.87,0],[d*.013,.775,0],rim);
  }
  m.rod(0,.761,0,0,1.146,0,.064,gold);
  m.frustum(0,.832,0,.211,.214,.056,gold,6);
  bead(m,0,1.142,0,.093,light);
}
export function castPath(m,shot,a,b) {
  const el=shot.element,t=shot.t;
  if(!['radiance','judgement','sanctuary'].includes(el))return false;
  const pose=spellPose({el,x:0,y:0,ex:1,ey:0},t);
  // A live duel has a server path. The bolt head follows that path
  // through the last snapshot, including misses and interrupted casts.
  const u=shot.trackFlight?t:pose.x;
  const [x,y,z]=a.map((s,i)=>s+u*(b[i]-s));
  const fade=1-t**3;
  if(el==='radiance'){
    const w=.065*fade;
    m.rod(...a,x,y,z,w,light,8);
    m.rod(a[0],a[1]-w,a[2],x,y-w,z,w*.79,gold,7);
    m.group(x,y,z,Math.atan2(b[0]-a[0],b[2]-a[2]),()=>{
      badge(m,0,0,0,.259*fade,rim,7);
      bead(m,0,0,0,.116*fade,light);
      for(let j=0;j<3;j++){
        const f=(2*t+j/3)%1,r=fade*(.11+f*.18);
        loop(m,0,0,-.57*f,r,r,.022*fade,j?gold:light,11);
      }
    },1,-.4,t*3.1);
  } else if(el==='judgement'){
    const h=shot.trackFlight?3.4*(1-t*t):-pose.y*.049;
    m.group(x,y+h-.217,z,.41+t*1.5,()=>blades(m,fade),Math.min(1,3.7*fade));
    if(h<.1)m.group(x,y-.168,z,0,()=>halo(m,0,.19+.471*(1-fade),.046*fade,gold));
  } else {
    const floor=shot.to.floor??(y-.468);
    m.group(x,floor+.071,z,t*.65,()=>{
      const reach=Math.min(1,.38+t*3);
      halo(m,0,reach*.84,.034*fade,rim);
      halo(m,.016,reach*.694,.024*fade,0x9befe2);
      for(let i=0;i<8;i++)m.group(0,0,0,i*tau/8,()=>{
        const r=reach*.771,h=fade*Math.min(1,t*6)*(.428+.261*Math.sin(t*5+i*3.1416));
        m.frustum(0,h*.5,r,.045,.005,h,i%2?light:gold,5);
        bead(m,0,h+.03,r,.064*fade,light);
        m.tri([-.101,0,r*.4],[.101,0,r*.4],[0,.103,r*.84],i%2?rim:0xa0e7ed);
      });
    });
  }
  return true;
}

function streak(m,c,l,t) {
  for(let i=0;i<3;i++){
    const a=t*tau*1.5+tau*i/3,x=Math.cos(a)*.106,y=Math.sin(a)*.106;
    const length=.425+.115*Math.cos(t*12+i*2);
    m.frustum(x,y,-.074,.061,.024,.146,c,5);
    m.tri([.43*x,.43*y,.029],[1.4*x,1.4*y,-.028],[.56*x,.56*y,-length],i?c:l);
  }
}
function drop(m,c,l,t) {
  m.ellipsoid(0,0,0,.129,.126,.156,c,9,5);
  m.group(0,0,-.177,0,()=>m.frustum(0,0,0,.008,.113,.235,c,8),1,Math.PI/2);
  bead(m,.069,.074,.074,.046,light);
  for(let i=0;i<4;i++){
    const u=(t*2+i*.25)%1;
    bead(m,.123*Math.cos(3*i+t*9),.102*Math.sin(i+t*11),-.143-u*.38,.064*(1-u),i%2?l:c);
  }
}

const colours={
  water:0x3dafe6,blood:0xc61745,bloodprice:0xff294c,ice:0x66eaff,holy:gold,
  fire:0xff6226,holyfire:0xf58d12,wrath:0xf3452c,ash:0x8b6772,chaos:0xb942ff,
  lightning:0xffea39,earth:0xa27341,wind:0x80edc5,air:0xabf3f6,dark:0x7f48d5,nature:0x65ca4d,
};

export function elementHead(m,shot) {
  const {t,element:el,form}=shot;
  if(!Object.hasOwn(colours,el)||form||shot.kind&&shot.kind!=='bolt')return false;
  const c=colours[el],size=(shot.critical?1.23:1)*(shot.skillId?1.157:.937);
  m.group(0,0,0,0,()=>{
    if(el==='water'||el==='blood'||el==='bloodprice') {
      drop(m,c,el==='water'?0xa0fbff:0xff8d9e,t);
      if(el==='bloodprice')loop(m,0,0,-.231,.199,.199,.025,gold,9);
    } else if(el==='earth'||el==='ash'){
      m.group(0,0,0,t*5,()=>{
        m.ellipsoid(0,0,0,.189,.139,.167,c,6,3);
        m.ellipsoid(.055,.126,.005,.114,.056,.093,el==='earth'?0xa1bc52:0x563345,5,3);
      },1,t*7);
      for(let j=0;j<5;j++){
        const a=j*2.14;
        bead(m,.157*Math.sin(a),.182*Math.cos(a),-.03-j*.125,.073-j*.013,
          j%2?c:el==='earth'?0xeba85d:0xf16e35);
      }
    } else if(el==='chaos'||el==='lightning'){
      for(const s of sides){
        const k=.096*s;
        const path=[[0,0,.127],[k,k,-.087],[0,-k*.311,-.136],[k*1.64,k*1.28,-.387],[k,k,-.419],[k*1.8,k*.548,-.756]];
        stroke(m,path,.036,c,5);
        stroke(m,[path[1],[k*1.35,-k,-.163],[k*2.571,-k*1.63,-.368]],.021,light,4);
      }
      badge(m,0,0,.109,.151,light,6);
    } else if(el==='ice'||el==='holy'){
      for(let j=-1;j<=1;j++)m.group(.106*j,0,-Math.abs(j)*.192,-j*.36,()=>{
        m.frustum(0,.085,0,.112,0,.343,j?c:light,4);
        m.frustum(0,-.226,0,.016,.112,.281,c,4);
      },1,Math.PI/2);
    } else if(el==='wind'||el==='air'||el==='nature'||el==='dark'){
      for(let i=0;i<(el==='dark'?2:3);i++) {
        const n=9;
        let last;
        for(let j=0;j<=n;j++) {
          const f=j/n,b=i*(el==='dark'?Math.PI:tau/3)+f*2.41;
          const r=.049+.205*f,w=.129*Math.sin(Math.PI*f);
          const rim=[r*Math.sin(b),r*Math.cos(b),.156-f*.781];
          const rib=[(r-w)*Math.sin(b),(r-w)*Math.cos(b),rim[2]+w*.71];
          if(last)m.quad(last.rim,last.rib,rib,rim,i===0&&el!=='dark'?light:c);
          last={rim,rib};
        }
      }
      bead(m,0,0,0,.093,el==='dark'?0x34115e:pearl);
      if(el==='dark')loop(m,0,0,-.139,.213,.213,.019,0xcf83ff,11);
    } else {
      m.ellipsoid(0,0,0,.136,.122,.177,el==='wrath'?c:rim,8,5);
      streak(m,c,rim,t);
      if(el==='wrath'||el==='holyfire'){
        loop(m,0,0,-.116,.19,.19,.017,el==='wrath'?0xff6e38:light,10);
        for(const s of sides)m.rod(0,0,.019,.139*s,.114,-.49,.039,gold,5);
      }
    }
  },size,0,t*tau);
  return true;
}
