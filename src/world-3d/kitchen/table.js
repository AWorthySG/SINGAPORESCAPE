// Tableware for the hawker centre. All plates sit on y=0, rim radius .7.
// Food is positioned relative to the flat centre of each dish.
export { rigid, sides, bead, badge, stroke, loop, ink, pearl, gold, silver, brass, tau } from '../../preview-3d/models/figure.js';
export { shade } from '../creatures/shapes.js';
import { sides, pearl, gold, bead, tau } from '../../preview-3d/models/figure.js';
import { finish as F, surface } from '../../preview-3d/surfaces.js';
import { sheet } from '../../preview-3d/modelling.js';
import { mix } from '../../preview-3d/carpentry.js';
import { bananaLeaf, steamedRice } from './ingredients.js';
export const porcelain=0xfbf3de,celadon=0x5eaa95,border=0x20718b,blue=0x3e5a85,red=0xc43743,coffee=0x622f24;
export const toast=0xe8a356,coconut=0xfffada,leaf=0x579343,mint=0xb8de64,pea=0x388043,sambal=0xcc3922,calamansi=0xfadb38;
export const rice=0xffefbf,soy=0x8e361d,orange=0xf66637,prawn=0xf58a6b,fish=0xffd4a3,mango=0xffc43c;

export function plate(m,c=border,pattern=true){
  surface(m,F.glaze,()=>m.lathe([[.021,0,0,c],[0,.354,.354],[.006,.371,.371],[.039,.377,.377,porcelain],
    [.072,.49,.49],[.097,.581,.581],[.164,.679,.679,c],[.195,.695,.695,porcelain],[.209,.68,.68],
    [.202,.663,.663,c],[.198,.654,.654,porcelain],[.191,.633,.633,c],[.172,.595,.595,porcelain],
    [.128,.507,.507],[.115,.32,.32],[.115,0,0]],44,true));
  if(pattern)for(let i=0;i<12;i++){
    m.group(0,0,0,tau*i/12,()=>{
      for(const d of sides)m.sweep([[0,.169,.575,.004,c],[.036*d,.16,.549,.013],[.047*d,.158,.53,.004]],5);
      bead(m,0,.183,.595,.014,gold);
    });
  }
}
export function bowl(m,c,liquid,clay=false) {
  const rim=clay?coffee:porcelain,fill=clay?0x84452d:porcelain;
  surface(m,clay?F.earth:F.glaze,()=>m.lathe([[.027,0,0,c],[0,.307,.307],[.006,.325,.325],[.088,.343,.343,fill],
    [.144,.459,.459],[.264,.54,.54,c],[.397,.601,.601,rim],[.443,.632,.632,c],[.466,.634,.634],
    [.477,.616,.616,rim],[.473,.577,.577],[.341,.53,.53],[.098,.18,.18],[.098,0,0]],44,true));
  if(liquid)surface(m,F.wet,()=>{
    m.frustum(0,.388,0,.559,.563,.071,liquid,44);
    for(let i=0;i<41;i++){
      const a=i*2.39996,r=.485+.044*Math.sin(i*5.72);
      const q=.009+.011*(1+Math.sin(5.511*i));
      m.ellipsoid(r*Math.sin(a),.423,r*Math.cos(a),q,.004,q*.737,
        mix(liquid,i%3?0xffde71:0xb33611,.457),6,3);
    }
  });
  if(clay) {
    for(const d of sides)m.rod(d*.529,.357,0,d*.729,.402,0,.074,c,10);
  }else for(let i=0;i<11;i++){
    m.group(0,0,0,tau*i/11,()=>{
      m.ellipsoid(0,.335,.579,.058,.05,.017,rim,8,5);
      bead(m,0,.33,.591,.024,c);
    });
  }
}
export function mat(m) {
  bananaLeaf(m);
}
export function dip(m,x,z,c,y=.163) {
  m.group(x,y,z,0,()=>{
    surface(m,F.glaze,()=>m.lathe([[-.008,0,0,porcelain],[0,.102,.102],[.019,.121,.121],
      [.086,.15,.15],[.101,.152,.152],[.106,.141,.141],[.085,.132,.132],[.034,0,0]],24,true));
    surface(m,F.wet,()=>{
      m.frustum(0,.085,0,.132,.139,.019,c,24);
      for(let i=0;i<15;i++){
        const r=Math.sqrt(i)*.031;
        m.ellipsoid(r*Math.sin(i*2.4),.095,r*Math.cos(i*2.4),.012,.005,.008,
          mix(c,i%2?gold:coffee,.59),5,3);
      }
    });
  });
}
export function egg(m,x,y,z,fried=false) {
  m.group(x,y,z,-.25,()=>{
    surface(m,F.skin,()=>{
      if(fried){
        sheet(m,(u,v)=>{
          const a=tau*u,t=v*(1+.059*Math.sin(5*a)+.061*Math.cos(9*a)+.033*Math.sin(15*a));
          return [.212*t*Math.sin(a),.028-.054*v*v+.011*Math.cos(11*a)*v**4,.173*t*Math.cos(a)];
        },48,8,(u,v)=>v>.966?0xc97129:v>.806?0xffdaa5:pearl,true);
      }else m.lathe([[-.081,0,0,coconut],[-.052,.109,.084],[-.012,.15,.115],[.021,.151,.115],
        [.027,.136,.102],[.027,0,0]],18,true);
    });
    surface(m,fried?F.wet:F.skin,()=>m.ellipsoid(.015,.029,0,.079,fried?.061:.012,.072,0xff9b0b,14,7));
  });
}
export function lime(m,x,y,z,r=.116){
  m.group(x,y,z,.234,()=>{
    m.frustum(0,0,0,r*.76,r,.714*r,pea,11);
    m.frustum(0,.376*r,0,r*.93,r*.928,.048*r,calamansi,12);
    for(let i=0;i<6;i++)m.rod(0,.409*r,0,Math.cos(1.047*i)*r*.907,.409*r,Math.sin(1.047*i)*r*.907,.049*r,coconut,4);
  },1,.481,.255);
}
export function cucumber(m,x,z,n=3,y=.208){
  for(let i=0;i<n;i++)m.group(x+.076*i,y+.008*i,z+.031*i,-.32,()=>{
    surface(m,F.leaf,()=>m.lathe([[-.029,0,0,pea],[-.029,.116,.116],[.028,.119,.119],
      [.032,.108,.108,0xd5e486],[.034,.092,.092,0xe9f3ab],[.034,0,0]],21,true));
    for(let j=0;j<3;j++)m.group(0,.034,0,j*2.094,()=>{
      m.ellipsoid(0,0,.049,.026,.004,.039,0xb3d56c,6,3);
      for(const d of sides)m.ellipsoid(.012*d,.003,.048,.008,.003,.024,coconut,5,3);
    });
  },1,.307,-.553);
}
export function chilli(m,x,y,z,angle=0){
  m.group(x,y,z,angle,()=>{
    m.curve([[-.093,0,0,.016,pea],[-.063,0,0,.027],[-.027,.004,0,.038,sambal],[.079,.01,.017,.028],[.173,.057,-.017,.002]],7);
    m.rod(-.027,.032,.014,.04,.035,.014,.005,prawn,4);
  });
}
export function herbs(m,x,y,z,c=pea) {
  for(let i=0;i<5;i++){
    m.group(x,y,z,i*1.257,()=>{
      m.sweep([[0,0,0,.012,c],[0,.034,.066,.036],[0,.052,.124,.002]],6);
      m.rod(0,.008,0,0,.068,.092,.005,mint,4);
    },.997-.113*(i%3));
  }
}
export function mound(m,x,y,z,c=rice,r=.246,h=.235){
  m.group(x,y,z,0,()=>{
    steamedRice(m,c,r,h);
  });
}
export function prawnCurl(m,x,y,z,angle){
  m.group(x,y,z,angle,()=>{
    surface(m,F.wet,()=>{
      const curl=t=>{
        const a=4.574*t-.211,r=.096+.033*t-.025*t*t;
        return [r*Math.cos(a),.026*Math.sin(.74*a),r*Math.sin(a)];
      };
      for(let j=0;j<6;j++){
        const shell=[];
        for(let i=0;i<=4;i++){
          const t=j/6+(i-.44)/22;
          const r=(.06-.043*t)*[.79,.97,1,.96,.72][i];
          shell.push([...curl(t),r,[0xee864f,0xffbf87,0xffac79,0xf27239,0xde542b][i]]);
        }
        m.sweep(shell,9,true);
      }
      const [x,y,z]=curl(0);
      m.ellipsoid(x,y,z,.058,.055,.042,0xffad6f,9,6);
      for(let j=0;j<3;j++){
        const a=j-1;
        m.sweep([[...curl(.983),.016,prawn],[.013,-.014,-.131+a*.026,.023,orange],
          [.037,-.006,-.143+a*.038,.019],[.052,-.004,-.15+a*.039,0,0xffb36a]],6,true);
      }
    });
  },1,.15,.224);
}
