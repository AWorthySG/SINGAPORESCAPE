import {surface,finish} from '../surfaces.js';
import {piping,sheet} from '../modelling.js';
import {bead,brass,gold,leather,rigid,sides,tau} from './figure.js';
import {straw} from './strawBrims.js';

const lime=0xa9d845,leaf=0x6ba334,pine=0x385726;
export function sunHelmet(m){
  rigid(m,'guide/panama',g=>{
    g.group(0,.072,-.038,.131,()=>straw(g,0xf9b549,leaf),1,-.036,.108);
  },m.coarse);
}
export function neckerchief(m,wave,walk){
  rigid(m,'guide/collar',g=>{
    surface(g,finish.cloth,()=>{
      const seam=(u,v)=>{
        const a=u*tau,z=Math.cos(a),r=.341+.043*(1-v)+.021*Math.sin(Math.PI*v);
        return [r*Math.sin(a),.708+.123*v-.113*Math.pow(Math.max(0,z),4)+.021*Math.sin(a),r*.934*z];
      };
      sheet(g,seam,28,8,(_,v)=>v<.19?pine:v<.32?lime:leaf);
      for(const v of [.046,.314,.633])piping(g,u=>seam(u,v),26,.006,v===.314?leaf:pine,5);
      g.lathe([[.601,.043,.047,pine,.388],[.617,.086,.066,leaf,.394],
        [.682,.094,.074,leaf,.394],[.713,.071,.064,lime,.389],[.731,.03,.032,pine,.372]],19,true);
      g.curve([[-.074,.693,.408,.007,lime],[-.025,.671,.461,.01],[.056,.629,.437,.009]],5);
    });
  },m.coarse);
  for(const d of sides)m.group(.018*d,.644,.389,0,()=>{
    const tail=(u,v)=>[.077*(1-v)*(2*u-1),-.247*v-.013*Math.sin(5*u)+.04*Math.abs(2*u-1),-.045*v+.032*Math.sin(6*u-3*v)];
    sheet(m,tail,6,5,(u,v)=>v<.101?pine:u<.462?lime:leaf,true);
    piping(m,v=>tail(.591,v),6,.008,pine,5);
  },1,.051*walk,d*(.57+.111*wave+.163*walk));
}
export function streetPlan(m){
  rigid(m,'guide/map',g=>surface(g,finish.paper,()=>{
    const at=(u,v,y=.001)=>[(u-.5)*.483,(v-.5)*.325+.012*Math.cos(u*6.28),.055*Math.abs(2*((u*1.5)%1)-1)+y];
    for(let j=0;j<3;j++){
      const pt=(u,v)=>at((j+u)/3,v);
      sheet(g,pt,6,4,j===1?0xffdda0:0xffedae);
      sheet(g,(u,v)=>at((j+u)/3,v,-.011),3,2,0xbc6535,true);
      piping(g,u=>pt(u,.021),5,.006,leather,4);
      piping(g,u=>pt(u,.99),5,.007,brass,5);
      piping(g,v=>pt(.016,v),4,.005,brass,4);
    }
    const line=(a,b,c,d,col,w)=>piping(g,t=>at(a+(c-a)*t,b+(d-b)*t,.008),8,w,col,5);
    line(.021,.24,.979,.76,0xdda444,.013);
    line(.137,.863,.408,.123,0xca753b,.01);
    line(.617,.104,.902,.884,0xa7b252,.014);
    piping(g,t=>at(t,.546+.091*Math.cos(7*t),.013),15,.014,0x68b4bd,6);
    for(let j=0;j<8;j++)bead(g,...at(.1+.1*j,.179+.47*Math.abs(Math.sin(j*.717)),.02),.011,leather);
    bead(g,...at(.718,.764,.025),.046,0xc4232f);
    bead(g,...at(.718,.773,.065),.019,gold);
  }),m.coarse);
}
