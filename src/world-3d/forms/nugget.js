import {surface,finish} from '../../preview-3d/surfaces.js';
import {rigid} from '../../preview-3d/models/figure.js';
import {iris,gold,dark,sides,pearl,shade} from '../creatures/shapes.js';
import {contour,rosette,marking} from '../creatures/contour.js';
import {toes,foldedLeg} from '../creatures/amphibian.js';

const foot=0xf67d0b,brow=0xce5904,yellow=0xffcc17,cream=0xffec8f;
function quartz(m,r,h,tone){
  surface(m,finish.crystal,()=>{
    m.frustum(0,.259*h,0,.812*r,r,.69*h,tone,6);
    m.frustum(0,.802*h,0,r,.181*r,.397*h,shade(tone,1.211),6);
    if(!m.coarse){
      m.rod(-.374*r,.321*h,.754*r,-.481*r,.592*h,.838*r,r*.087,pearl,5);
      m.ellipsoid(-.361*r,.714*h,.612*r,r*.181,r*.228,r*.121,cream,6,4);
    }
  });
}
function nuggets(m){
  const skin=contour(m,[[-.426,0,-.039,-.039],[-.373,.129,-.111,.061],
    [-.223,.189,-.145,.177],[-.091,.221,-.141,.204],[.041,.23,-.122,.196],
    [.171,.176,-.061,.137],[.228,0,.073,.073]],0xee8b0e,
    {n:20,belly:0xffda4c,back:yellow});
  for(let j=-2;j<=2;j++){
    const a=j*.337;
    for(let i=0;i<4;i++){
      const z=-.314+.097*i+.017*Math.cos(j*2.189);
      const pos=skin(z,a,.003);
      const r=.041+.019*Math.sin(i*.914+1.019);
      const h=.141+.036*Math.sin(j*11+i*1.621)-.017*Math.abs(j);
      m.group(...pos.slice(0,3),.332*j,()=>quartz(m,r,h,j%2?gold:0xfd8d13),1,-.21+.061*i,-a*.94);
    }
  }
  for(const d of sides)for(let j=0;j<5;j++){
    const z=.081-j*.074;
    const [x,y,b]=skin(z,d*(1.11+.194*(j%2)));
    m.ellipsoid(x,y,b,.034,.024,.041,gold,8,5);
    rosette(m,skin,z,d*1.46,.017,.091,cream);
  }
}

function head(m){
  const skin=contour(m,[[-.179,0,.042,.042],[-.093,.161,-.069,.106],
    [.002,.231,-.11,.122],[.091,.246,-.097,.086],[.182,.184,-.091,.049],
    [.268,.117,-.061,.018],[.314,0,-.022,-.022]],yellow,
    {n:20,bib:-.183,belly:cream,back:0xffab06});
  for(const d of sides){
    marking(m,skin,[[.276,d*1.488,.001],[.123,d*1.735,.009],[.037,d*1.913,.009],
      [-.049,d*1.617,.003]],brow);
    m.ellipsoid(.059*d,.012,.259,.012,.008,.009,brow,8,4);
    m.group(.161*d,.067,.124,.481*d,()=>{
      contour(m,[[-.193,0,-.027,-.027],[-.103,.064,-.059,.063],[-.036,.11,-.096,.106],
        [.051,.083,-.078,.076],[.082,0,.011,.011]],foot,{back:yellow,belly:gold,n:14});
      m.ellipsoid(0,0,.016,.09,.092,.087,brow,11,6);
      iris(m,0,.004,.077,.072,0xff921b,pearl,.737);
      m.curve([[-.128*d,.002,.106,.016,0x944016],[-.048*d,.044,.123,.026,0xb74c11],
        [.061*d,.093,.08,.038,yellow],[.109*d,.163,.022,.003,foot]],9);
      m.curve([[-.132*d,.011,.103,.016,0xffba06],[-.043*d,.071,.103,.032,gold],
        [.056*d,.123,.047,.043,yellow],[.109*d,.163,.022,.002,cream]],7);
    });
    m.curve([[.01*d,-.026,.308,.004,dark],[.121*d,-.019,.263,.006,brow],
      [.211*d,-.023,.154,.007,dark],[.244*d,-.017,.077,.001,foot]],6);
  }
}

export function prospect(m,p){
  const {drive,step,prep,beat}=p;
  const hop=.191*Math.sin(p.swing*Math.PI)+Math.abs(step)*.156;
  const floor=.019*beat-.043*prep;
  m.group(0,.227+hop,.192*drive,0,()=>{
    m.group(0,floor,0,0,()=>{
      rigid(m,'nuggets/back',nuggets,m.coarse);
      m.group(0,.099,.171,0,()=>rigid(m,'nuggets/head',head,m.coarse),1,-.021-.119*prep);
      m.ellipsoid(0,-.006,.208,.194,.079+.042*prep,.138,cream,16,8);
      m.ellipsoid(0,.071,.468,.057,.011+.021*drive,.011,dark,10,4);
      if(drive>.023)m.curve([[0,.071,.471,.021,0xfa7571],[.014,.097,.472+.301*drive,.027,0xe74266],
        [.027,.107,.474+.523*drive,.034,0xf9686c]],7);
    });
    for(const d of sides){
      m.group(0,-.213,-.077,-d*.076,()=>foldedLeg(m,d,yellow,foot,drive,.18+.493*drive),.937);
      const x=d*(.327+.086*drive),z=.276+.167*drive,v=-.181+.085*Math.max(0,d*step);
      m.curve([[.131*d,.041+floor,.116,.062,foot],[.237*d,-.047+floor,.061,.07,yellow],
        [.289*d,-.117,.106,.046,0xffc12d],[x,v,z,.031,foot]],8);
      m.group(x,v,z,.279*d,()=>toes(m,0,0,0,d,foot,true),1.192);
    }
  },1,.079*drive);
}
