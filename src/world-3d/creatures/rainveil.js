// A kite-shaped glider. The legs are endpoints of the same continuous
// lifting surface, right down to the tail. The paws turn out to brake.
import {sheet,piping} from '../../preview-3d/modelling.js';
import {rigid} from '../../preview-3d/models/figure.js';
import {contour,rosette} from './contour.js';
import {sides,eye,cheek,shade} from './shapes.js';

const milk=0xffe4b9,cocoa=0x713633,sepia=0x502d26,blossom=0xe77b69;
function mask(m,c){
  const skin=contour(m,[[-.183,0,.014,.014],[-.136,.15,-.092,.129],
    [-.045,.211,-.151,.183],[.043,.195,-.132,.177],[.104,.147,-.103,.116],
    [.174,.098,-.083,.048],[.231,.055,-.057,.011],[.254,0,-.025,-.025]],
    c,{side:milk,bib:-.062,belly:milk,back:shade(c,1.24),n:20});
  for(const d of sides){
    m.group(d*.158,.113,-.069,d*.425,()=>{
      m.lathe([[-.036,0,0,c],[0,.053,.03,c],[.046,.081,.044,cocoa],
        [.104,.077,.037,cocoa],[.147,.051,.024,sepia],[.168,0,0,cocoa]],12,true,true);
      m.ellipsoid(0,.073,.037,.055,.067,.016,blossom,11,7);
    },1,-.436,-.437*d);
    m.group(d*.14,.031,.091,d*.768,()=>{
      m.ellipsoid(0,0,0,.109,.098,.027,milk,13,8);
      m.ellipsoid(0,.008,.011,.092,.085,.03,sepia,13,8);
      eye(m,0,.006,.03,.068,false,0xcb7331,d);
      cheek(m,.043*d,-.063,.023,.027);
    });
    for(let k=0;k<3;k++)rosette(m,skin,.023-.065*k,d*(.824-.213*k),.021,.149,milk);
    m.curve([[0,-.051,.23,.008,sepia],[d*.043,-.064,.201,.007,sepia],
      [d*.086,-.048,.174,.002,sepia]],5);
  }
  m.ellipsoid(0,-.016,.24,.043,.024,.021,sepia,8,6);
}
function paw(m,d,wrist,fore,hit){
  m.group(...wrist,d*(fore?.967-hit*.69:2.379),()=>{
    m.ellipsoid(0,-.002,.009,.051,.032,.054,blossom,8,5);
    for(let j=-1;j<=1;j++){
      const x=.024*j,z=.114-.019*j*j;
      m.curve([[x,.003,.016,.017,blossom],[x*1.63,.009,z-.024,.018,0xff9a74],
        [x*1.916,-.011,z,.008,milk],[x*1.833,-.02,z+.001,.001,cocoa]],6);
    }
  },1,fore?.149+hit*.42:.29);
}
function veil(m,c,d,p,local){
  const {t,hit}=p,n=m.coarse?5:10;
  const arm=[d*((local?.469:.539)-.132*hit),.232+.093*Math.sin(4.1*t)+.056*d*Math.cos(4*t)-.17*hit,.289+.21*hit];
  const foot=[d*(local?.501:.389),(local?-.112:-.041)+.051*Math.sin(4.1*t+.81),-.415+.08*hit];
  const edge=v=>{
    const q=Math.sin(v*Math.PI);
    return [arm[0]*(1-v)+v*foot[0]-d*q*(local?.068:.111),
      arm[1]*(1-v)+foot[1]*v-q*.099,arm[2]*(1-v)+foot[2]*v];
  };
  const at=(u,v)=>{
    const [x,y,z]=edge(v),s=Math.sin(Math.PI*u)*Math.sin(Math.PI*v);
    return [x*u+d*(1-u)*.092,y*u+.019*(1-u)-s*.029,
      z*u+(1-u)*(.139-v*.428)-s*.026];
  };
  sheet(m,at,n,n,(u,v)=>shade(u>.884||v<.164||v>.862?c:0xf0873e,
    1+.116*Math.cos(u*2.74+v*18)),d<0);
  piping(m,edge,n,.012,cocoa,5);
  for(const v of [0,1]){
    piping(m,u=>at(u,v),n,u=>.024+.031*(1-u),c,7);
    paw(m,d,v?foot:arm,!v,hit);
  }
  for(let j=0;j<(local?7:5);j++){
    const v=.108+.774*j/(local?6:4);
    const [x,y,z]=at(j%2?.793:.896,v);
    m.ellipsoid(x,y+.003,z,.017,.013,.016,milk,6,4);
    if(j%2&&!m.coarse)piping(m,u=>at(.15+.612*u,v+.074*(1-u)),n,.004,0xf7b959,4);
  }
  const tail=[0,.033+.074*Math.sin(3*t),local?-.699:-.562];
  const hem=u=>foot.map((x,i)=>x*(1-u)+u*tail[i]+(i===2?.073:0)*Math.sin(Math.PI*u));
  sheet(m,(u,v)=>hem(u).map((x,i)=>x*v+(1-v)*[.085*d*(1-u),0,-.269][i]),n,4,c,d>0);
  piping(m,hem,n,.014,shade(c,.762),5);
  if(d===1)m.curve([[0,.012,-.259,.064,c],[0,.036,-.411,.042,c],[...tail,.006,milk]],8);
}
export function rainveil(m,p){
  const local=!!p.form?.habitat,c=local?0x996042:0xb75830;
  const {hit,t}=p;
  m.group(0,.517+.05*Math.sin(t*4.1)-.169*hit,.279*hit,0,()=>{
    const fur=contour(m,[[-.434,0,.021,.021],[-.346,.111,-.069,.083],
      [-.201,.175,-.114,.137],[-.027,.199,-.143,.169],[.117,.168,-.106,.136],
      [.207,.115,-.066,.114],[.305,0,.073,.073]],c,{back:cocoa,belly:milk,bib:-.214,n:16});
    for(const d of sides){
      for(let j=0;j<7;j++)rosette(m,fur,.093-.069*j,d*(.524+(j%2)*.517),.028,.179,milk);
      veil(m,c,d,p,local);
    }
    m.group(0,.049,.229,.144*Math.sin(t*2.682),()=>
      rigid(m,'rainveil/'+c,q=>mask(q,c),m.coarse),1,-.247-.08*hit);
  },1,.163+.216*hit,.129*Math.sin(t*3.211));
}
