import {sides,shade} from '../creatures/shapes.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {undyed} from '../paint/palette.js';
import {phase} from './smallFolk.js';
import {sheet} from '../../preview-3d/modelling.js';

const iron=0x3e4457,steel=0x98a5b7,rim=0xffcc49,silver=0xe8e8d5;
// Link lengths, shoulder and elbow from vertical, slew and striking angles.
// Keep the pivots coincident throughout the downward stroke.
const arms=[
  [.446,.416,.379,2.266,.24,.903,2.446], // toothed bucket
  [.536,.381,.114,1.962,.129,.796,2.516], // rock breaker
  [.544,.536,.473,2.281,.258,.866,2.274], // lattice grab
  [.368,.42,.663,1.989,.184,1.063,2.042], // grading blade
  [.604,.416,.276,2.354,.123,.854,2.517], // auger
  [.631,.416,.084,1.573,.069,1.048,2.59], // bucket wheel
];
function piston(m,a,b){
  const at=f=>a.map((x,i)=>x+(b[i]-x)*f);
  m.rod(...a,...at(.58),.03,iron,8);
  m.rod(...at(.537),...at(.62),.034,rim,8);
  m.rod(...at(.62),...b,.018,steel,8);
}
function shovel(m,blade){
  const w=blade?.212:.137;
  // Curled sheet steel with a cutting edge and two solid cheek plates.
  const wall=(u,v)=>[(u*2-1)*w,-.098-.123*Math.sin(v*2.023),.096-.188*Math.cos(v*2.023)];
  sheet(m,wall,2,7,(u,v)=>v<.86?iron:steel,true);
  if(!blade)for(const d of sides){
    const x=d*(w-.002);
    sheet(m,(u,v)=>{
      const [,y,z]=wall(0,v);
      return [x,u*y-(1-u)*.081,u*z+(1-u)*.098];
    },1,7,steel,d>0);
    m.curve([[x,-.092,-.084,.016,rim],[x,-.099,.074,.016,rim],[x,-.196,.18,.012,iron]],6);
  }
  m.block(0,-.069,0,w*2,.089,.195,iron,.014);
  m.box(0,-.106,.099,2*w,.062,.018,rim);
  for(let i=-1;i<=1;i++)m.group(.665*w*i,-.106,.111,0,()=>m.box(0,0,0,.032,.068,.01,iron),1,0,-.488);
  if(blade)m.box(0,-.209,.181,2*w+.026,.047,.054,silver);
  else for(let i=-1;i<=1;i++)m.sweep([[w*i*.715,-.207,.127,.034,steel],
    [w*i*.715,-.219,.191,.027,silver],[w*i*.715,-.207,.263,.001,silver]],4);
}
function tool(m,p,k){
  const {t,hit}=p;
  m.rod(0,.024,0,0,-.101,0,.052,iron,7);
  if(k===0||k===3)shovel(m,k===3);
  if(k===1){
    m.frustum(0,-.124,0,.08,.095,.174,steel,6);
    for(const y of [-.079,-.161])m.frustum(0,y,0,.099,.099,.035,iron,6);
    const y=-.199-.074*hit;
    m.sweep([[0,-.175,0,.061,iron],[0,y-.146,.077,.042,silver],[0,y-.232,.128,.001,steel]],6);
  }
  if(k===2){
    m.frustum(0,-.069,0,.114,.08,.097,rim,8);
    for(const d of sides)m.group(d*.068,-.087,0,0,()=>{
      for(const z of [-.089,0,.089]){
        m.curve([[0,0,0,.028,steel],[d*.077,-.058,z*.772,.039,iron],[d*.046,-.163,z,.029,steel],
          [-.061*d,-.23,z,.002,silver]],6);
      }
      m.rod(d*.059,-.139,-.104,d*.059,-.139,.104,.02,rim,7);
    },1,0,d*(.39-.39*hit));
  }
  if(k===4)m.group(0,0,0,3*t+2*hit,()=>{
    m.frustum(0,-.067,0,.123,.106,.091,iron,10);
    m.frustum(0,-.244,0,.003,.099,.347,steel,10);
    sheet(m,(u,v)=>{
      const a=16.8*u,r=(.146-.128*u)*(.238+.762*v);
      return [r*Math.cos(a),-.087-.302*u+.033*v,r*Math.sin(a)];
    },m.coarse?19:34,1,rim);
  });
  if(k===5)m.group(0,-.117,.037,0,()=>{
    for(let i=0;i<8;i++)m.group(0,0,0,0,()=>{
      m.group(.013,.16,0,0,()=>m.block(0,0,0,.103,.093,.133,i%2?iron:steel,.023),1,0,.366);
      m.rod(0,0,0,0,.126,0,.024,steel,6);
    },1,0,i*Math.PI/4);
    m.rod(0,0,-.088,0,0,.088,.099,rim,11);
    m.rod(0,0,.087,0,0,.107,.066,iron,8);
    m.rod(0,0,.101,0,0,.116,.03,silver,6);
  },1,0,-.917*t-1.13*hit);
}
export function dredge(m,p,c){
  const k=phase(p),[l,r,a,b,pan,down,curl]=arms[k];
  const {t,hit}=p;
  const pitch=a+(down-a)*hit,elbow=b+(curl-b)*hit+.078*Math.sin(4*t)*(1-hit);
  const base=[0,0,0],pin=[Math.sin(pitch)*l,Math.cos(pitch)*l,0];
  const end=[pin[0]+Math.sin(elbow)*r,pin[1]+Math.cos(elbow)*r,0];
  surface(m,finish.metal,()=>m.group(.23,.209,.016,-pan-.642*hit,()=>{
    for(const [u,v] of [[base,pin],[pin,end]]){
      m.rod(...u,...v,.067,shade(c,.784),6);
      for(const d of sides)m.rod(u[0],u[1],d*.041,v[0],v[1],d*.041,.042,c,6);
    }
    undyed(m,()=>{
      if(!m.coarse){
        piston(m,[.091,-.034,0],[pin[0]+.036,pin[1]-.061,0]);
        piston(m,[pin[0]*.633,pin[1]*.633,.097],[pin[0]*.24+end[0]*.76,pin[1]*.24+end[1]*.76,.097]);
      }
      for(const [x,y] of [base,pin,end]){
        m.rod(x,y,-.094,x,y,.094,.066,iron,9);
        m.rod(x,y,-.096,x,y,.096,.046,rim,9);
        m.rod(x,y,-.101,x,y,.101,.028,steel,6);
      }
      m.group(...end,.181,()=>tool(m,p,k),1,-.119-.433*hit);
    });
  }));
  undyed(m,()=>{
    for(const d of sides)m.group(.209*d,.201,.264,.646*d,()=>{
      for(let j=-1;j<=1;j++)m.group(j*.042,0,0,0,()=>m.block(0,0,0,.03,.077,.05,iron,.006),1,0,-.347*d);
    });
  });
}
