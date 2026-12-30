import {surface,finish} from '../surfaces.js';
import {piping,sheet,tint} from '../modelling.js';
import {bead,brass,gold,gleam,leather,pearl,rigid,sides,tau} from './figure.js';
import {routeCase} from './fieldCase.js';
import {straw} from './strawBrims.js';

const lime=0xa9d845,leaf=0x6ba334,pine=0x385726;
export function sunHelmet(m){
  rigid(m,'guide/panama',g=>{
    g.group(0,.064,-.038,.131,()=>{
      straw(g,0xf9b549,leaf);
      g.group(.216,1.397,.281,.626,()=>{
        g.ellipsoid(0,0,0,.055,.058,.016,brass,11,6);
        g.ellipsoid(0,0,.013,.046,.05,.014,pine,11,6);
        for(const d of sides)g.group(0,-.013,.026,0,()=>{
          g.ellipsoid(0,.019,0,.012,.023,.007,d<0?gleam:lime,8,5);
        },1,0,d*.671);
        bead(g,0,-.019,.029,.009,pearl);
      });
    },1,-.036,.108);
  },m.coarse);
}
export function neckerchief(m,wave,walk){
  rigid(m,'guide/collar',g=>{
    routeCase(g);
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
    const tail=(u,v,b=0)=>{
      const w=(u-.5)*2,s=Math.sin(v*3.14);
      return [(.042+.038*s)*(1-v**3)*w,-.237*v-.007*Math.sin(5*u)+.033*Math.abs(w),
        -.033*v+.018*Math.sin(5*u-3*v)+.021*s+b];
    };
    sheet(m,tail,9,9,(u,v)=>tint(leaf,.836+.217*Math.sin(7*u)+.14*v),true);
    sheet(m,(u,v)=>tail(u,v,-.021),6,5,pine);
    for(const k of [0,1])piping(m,t=>tail(k,t,-.008),9,.01,pine,5);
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
    if(!g.coarse){
      for(const [a,b,c,d,e] of [[.046,.561,.176,.834,0x7daf43],[.416,.736,.586,.887,0x68a457],
        [.247,.319,.337,.427,0xe57a33],[.497,.126,.703,.291,0x64ad49],[.799,.219,.914,.44,0xdd8339]]){
        sheet(g,(u,v)=>at(a+(c-a)*u,b+(d-b)*v,.006),5,3,e);
      }
      for(let i=0;i<3;i++){
        const x=.26*i+.217;
        line(x,.146,x+.013,.894,0xfff0d3,.006);
        line(.052,x,.915,x+.192,0xfffcdd,.005);
      }
    }
    for(let j=0;j<8;j++)bead(g,...at(.1+.1*j,.179+.47*Math.abs(Math.sin(j*.717)),.02),.011,leather);
    bead(g,...at(.718,.764,.025),.046,0xc4232f);
    bead(g,...at(.718,.773,.065),.019,gold);
  }),m.coarse);
}
