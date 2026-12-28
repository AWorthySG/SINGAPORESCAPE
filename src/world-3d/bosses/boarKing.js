// The Boar King's own hide and regalia. Granite Tusker and Sorghum Tusk keep
// the shared herd shapes. All of this is still, so herds.js caches it.
import {finish,surface} from '../../preview-3d/surfaces.js';
import {pinna} from '../../preview-3d/models/pelage.js';
import {sheet} from '../../preview-3d/modelling.js';
import {lock} from '../creatures/shapes.js';
import {sides,shade,gold,gleam,cream,red,dark} from './forms.js';
import {gaze,blush} from './finish.js';

const mane=0x4b3027,tip=0x7a5038,brass=0xc9861d;
// Spikes stand along a curve over the back, longest above the shoulders.
function bristles(m,rows,at,size){
  for(let i=0;i<rows;i++)for(let j=-1;j<=1;j++){
    if(m.coarse&&j)continue;
    const u=(i+(j?.45:0))/rows,[x,y,z,up]=at(u,j),r=size*(1-.21*u)*(j?.83:1);
    lock(m,x,y,z,j*r*.83,r*(1.02+1.13*up),-r*(1.43-.37*up),r*(m.coarse?.79:.49),i%2?mane:shade(mane,1.11),tip);
  }
}
export function kingHide(m,p,chip){
  const c=chip?shade(p.c,.821):p.c,low=shade(p.c,.83),high=shade(p.c,1.11);
  // One smooth barrel from the rump to the shoulders.
  m.group(0,.021,-.046,0,()=>m.lathe([[-.447,0,0,low],[-.421,.131,.119,low],[-.337,.262,.219,c],
    [-.197,.339,.271,c],[-.021,.367,.286,high],[.151,.351,.279,c],[.284,.287,.241,c],
    [.361,.176,.161,c],[.391,0,0,c]],28,true,true),1,1.571);
  bristles(m,chip?4:7,(u,j)=>{
    const z=.249-.609*u,q=1-((z+.046)/.447)**2;
    return [j*.071,.021+.301*Math.sqrt(Math.max(.05,q))-.031*Math.abs(j),z,1-.71*u];
  },.131);
}
export function crown(m){
  const wall=r=>(u,v)=>{
    const a=u*Math.PI*2,f=(u*5+.5)%1,peak=Math.max(0,1-Math.abs(f-.5)*2.35);
    const h=.053+.121*peak,R=r*(1+.19*v*h/.17);
    return [Math.sin(a)*R,v*h,Math.cos(a)*R];
  };
  surface(m,finish.horn,()=>{
    const n=m.coarse?20:50;
    sheet(m,wall(.139),n,3,(u,v)=>v>.9?0xffe884:v<.1?0xeaa425:0xffc935);
    sheet(m,wall(.127),n,2,brass,true);
    m.lathe([[-.021,.129,.129,brass],[-.017,.147,.147,gold],[.004,.149,.149,gleam],[.017,.147,.147,gold],[.021,.139,.139,brass]],m.coarse?14:28,true);
    for(let i=0;i<5;i++){
      const a=i*Math.PI*.4;
      m.ellipsoid(Math.sin(a)*.166,.183,Math.cos(a)*.166,.024,.024,.024,gold,10,7);
      if(!m.coarse)m.ellipsoid(Math.sin(a)*.166-.006,.191,Math.cos(a)*.166+.017,.007,.007,.005,cream,5,4);
    }
  });
  surface(m,finish.crystal,()=>{
    for(let i=0;i<5;i++){
      const a=i*Math.PI*.4,r=i?.019:.027;
      m.ellipsoid(Math.sin(a)*.148,.049,Math.cos(a)*.148,r,r*1.13,r,i?0x47b8c9:red,10,6);
    }
  });
}
export function kingFace(m,p){
  const {c}=p,high=shade(c,1.13);
  m.lathe([[-.234,0,0,c,.071],[-.213,.147,.126,c,.066],[-.139,.271,.211,high,.049],
    [-.021,.303,.254,high,.031],[.091,.277,.234,c,.013],[.181,.192,.171,c,.006],[.229,.083,.079,c],[.241,0,0]],26,true,true);
  for(const d of sides){
    m.group(d*.224,.159,-.017,d*.31,()=>{
      if(!m.coarse)pinna(m,d,.079,.083,shade(c,.94),0xf08a86,.81);
      else {m.ellipsoid(0,0,0,.079,.094,.039,c,9,6);m.ellipsoid(0,0,.027,.051,.061,.026,0xf08a86,8,5);}
    },1,-.17,-d*.63);
    gaze(m,d*.129,.014,.251,.039,1.03,dark,.45);
    blush(m,d*.219,-.047,.207,.061,.76);
  }
  // The dark crest starts between the ears and runs down the nape.
  bristles(m,3,(u,j)=>[j*.061,.216-.046*u-.021*Math.abs(j),.031-.153*u,1-.4*u],.121);
  m.group(0,.217,.051,0,()=>crown(m),1,.05);
}
// Long ivory tusks curl up past the snout.
export function kingTusks(m,chip){
  for(const d of sides){
    const path=[[d*.133,-.139,.193,.044,0xc79a63],[d*.193,-.158,.277,.057,0xf3dfb8],
      [d*.247,-.111,.341,.051,cream],[d*.262,-.019,.361,.037,cream],[d*.241,.066,.353,.021,0xfffdf0],[d*.206,.121,.331,.002,0xfffdf0]];
    if(chip&&d>0)path.splice(3);
    surface(m,finish.horn,()=>m.curve(path,m.coarse?8:16));
    if(chip&&d>0)m.ellipsoid(...path[2].slice(0,3),.049,.035,.041,0xb78652,8,5);
  }
}
