// A twisted green pitcher under a sloping red mouth. The hood folds
// over that exact opening and the spotted walls follow its lean.
import {vane} from '../creatures/vanes.js';
import {blade} from '../creatures/foliage.js';
import {gold,sides} from '../creatures/shapes.js';
import {sheet} from '../../preview-3d/modelling.js';

const pea=0x9dbb1f,lip=0xdb2544,wine=0x922334,shadow=0x4c142f,lemon=0xf5d62d,
  flesh=0xe55843,moss=0x598618,cream=0xfff8ca;

function hood(m,p){
  const tj=m.coarse?18:36;
  const rim=(a,u=0,r=.253)=>[
    Math.sin(a)*r,.013*Math.cos(6*a)+u,Math.cos(a)*r*.942];
  const edge=[];
  for(let i=0;i<=tj;i++){
    const a=i*Math.PI*2/tj;
    edge.push([...rim(a),.04+.004*Math.sin(a*5),i%2?lip:flesh]);
    if(i===tj)continue;
    if(i%(tj/9)===0)m.curve([[...rim(a,-.021,.231),.029,0xd59339],
      [...rim(a,.043,.221),.019,cream],[...rim(a,.106,.193),.001,cream]],7);
    if(m.coarse||i%2)continue;
    m.curve([[...rim(a,-.008,.296),.002,wine],[...rim(a,.035,.278),.006,flesh],
      [...rim(a,.04,.254),.005,0xffa674],[...rim(a,.011,.221),.003,lip]],5);
  }
  m.sweep(edge,10,true);
  m.lathe([[.005,.248,.224,wine],[-.056,.19,.181,shadow],[-.203,.103,.131,shadow],
    [-.231,0,0,shadow]],18,true,true);
  m.curve([[0,-.121,-.164,.053,lip],[0,.031,-.217,.053,0x9a2025],
    [0,.111,-.227,.043,lip],[0,.145,-.132,.001,lemon]],8);
  const angle=-(.956+.173*p.prep+.062*p.beat)*(1-p.drive);
  m.group(0,.059,-.224,0,()=>{
    const edge=[.043,.156,.232,.269,.279,.271,.212,.178,.137,.069,.004];
    const rows=edge.map((w,i)=>{
      const t=i/10;
      return sides.map(d=>[d*w,.136*Math.sin(t*5.783)*(1-t)+.073*t*t*t,
        t*.638+.017*Math.sin(d*.581+t*7)]);
    });
    const at=vane(m,rows,lip,lemon,{axis:[0,1,0],camber:.121,band:.08});
    for(let j=-3;j<=3;j++){
      const path=[];
      for(let i=0;i<=14;i++){
        const u=i/14;
        const a=.493+.144*j+.028*Math.sin(7*u+j);
        path.push([...at(u,a,.003),.005+.013*(.41+.343*Math.cos(i*1.67+j)),j%2?lemon:gold]);
      }
      m.sweep(path,5);
      const t=.818-.039*Math.abs(j),q=at(t,.503+.127*j,-.006);
      m.curve([[...q,.029,0xf7a65e],[q[0],q[1]-.047,q[2],.019,cream],
        [q[0]*.909,q[1]-.123,q[2]-.037,.001,cream]],7);
    }
  },1,angle);
}

function wall(m,top,tilt){
  const [x,h,z]=top;
  const section=(u,v)=>{
    const a=v*6.28318530718;
    const bulge=Math.sin(5.864*u-.341)*(.08-.026*u);
    const r=.198+bulge+.083*(u**5.21);
    return [x*u*u+Math.sin(a)*r,h*u-.226*Math.sin(tilt)*Math.cos(a)*u**3,
      z*u*u+Math.cos(a)*r*(.919+.028*Math.cos(4.71*u))*(1+(Math.cos(tilt)-1)*u**5)-.067*Math.sin(Math.PI*u)];
  };
  const colour=(u,v)=>{
    const a=v*6.28318530718,f=2.41*Math.cos(a*5+u*11.7)+Math.cos(a*11+u*27.3);
    return u>.915?wine:f+.132*Math.sin(a*18)>(u-.48)*4.21?u<.263?moss:pea:lip;
  };
  sheet(m,section,m.coarse?10:19,m.coarse?16:30,colour,true);
  const n=m.coarse?6:12;
  for(let j=0;j<n;j++){
    const s=j/n;
    for(let i=0;i<4;i++){
      const u=.15+.183*i+.049*Math.sin(2.1*j+i);
      const a=s+.041*Math.sin(i*3+j);
      const at=section(u,a);
      const q=i===3?.019:.031;
      m.group(...at,a*6.283185,()=>{
        m.ellipsoid(0,0,0,q,.039,.012,i%3?lip:lemon,7,4);
      });
    }
  }
  for(const d of sides){
    m.sweep(Array.from({length:15},(_,i)=>{
      const x=i/14;
      return [...section(x,.15*d+.026*Math.cos(5*x)),.013,0xadc32b];
    }),6);
  }
}

export function pitcher(m,p){
  const {t,drive,beat,prep}=p;
  const h=.616+.036*beat+.074*prep-.119*drive;
  const top=[.043*Math.sin(3*t),h,.057+.238*drive];
  const tilt=.364+.351*drive-.089*prep;
  m.group(0,.068,0,0,()=>{
    for(let i=0;i<9;i++){
      const a=i*6.2832/9,wave=.064*Math.sin(t*4+i);
      m.group(0,.029,0,a,()=>blade(m,.473+.022*Math.cos(i),.128,
        .351,i%2?moss:pea,.091*Math.sin(i)),1,-.197-.162*(i%3)+wave);
    }
    for(const d of sides){
      const curl=[[.133,.082,-.057,.034],[.284,.204,-.142,.024],[.401,.357,-.184,.021],
        [.486,.469,-.103,.019],[.441,.575,-.046,.017],[.351,.556,-.016,.016],
        [.339,.478,.004,.014],[.393,.466,.017,.011],[.402,.501,.01,.002]];
      m.curve(curl.map(([x,y,z,r],i)=>[d*(x+.011*i*beat),y,z+.017*i*drive,r,i<4?moss:pea]),8);
    }
    wall(m,top,tilt);
    m.group(...top,0,()=>hood(m,p),1,tilt);
  });
}
