import {vapour} from '../hearthLight.js';
import {vane} from '../creatures/vanes.js';
import {contour} from '../creatures/contour.js';
import {heirloom} from './armoury.js';
import {epaulette} from './tailoring.js';
import {closedHand} from '../../preview-3d/models/hands.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {joint,shade,loop,gem,badge,bead,flame,sides,gold,brass,gleam,red,teal,cream,ice,slate,wood,pink} from './forms.js';
import {sculpture,ink,tau,snow} from './finish.js';
import {plume} from './flight.js';

export function atlas(m,p,s,chip) {
  for(const d of sides)m.group(.108*d,0,0,-d*.422,()=>{
    m.block(0,0,0,.218,.246,.051,0x332048,.011);
    m.block(0,.011,-.027,.186,.252,.041,cream,.007);
    for(const x of sides){
      m.box(x*.089,0,.028,.007,.219,.005,brass);
      m.box(0,x*.104,.028,.184,.007,.005,gold);
    }
    if(chip)return;
    for(let j=0;j<4;j++){
      const u=j*.045-.066,v=.047*Math.cos(j*7.631+d);
      badge(m,u,v,.031,j===1?.031:.016,j===1?gold:gleam,4);
      if(j)m.rod(u,v,.032,u-.045,.047*Math.cos((j-1)*7.631+d),.032,.003,gold,5);
    }
  });
  if(!chip){
    m.frustum(0,0,.051,.018,.018,.284,brass,8);
    m.frustum(0,-.121,.052,.023,.023,.038,gold,8);
  }
}
function scimitar(m,p,s,d,chip){
  m.frustum(0,-.016,0,.029,.03,.234,wood,9);
  m.ellipsoid(0,-.139,0,.044,.046,.044,gold,10,7);
  m.frustum(0,.083,0,.103,.053,.051,gold,9);
  const curve=s.goblin?.079:s.bear?.171:.156;
  const width=s.goblin?.082:s.bear?.061:.056;
  const steel=s.reef?ice:s.admiral?0x83c1e3:0xc4ccdf;
  const path=[];
  for(let j=0;j<=(chip?4:9);j++){
    const u=j/9,x=d*curve*u*u,h=.097+(s.goblin?.347:s.bear?.398:.437)*u;
    const r=width*(s.goblin?.639+.636*u:.632+.436*Math.sin(u*2.837));
    const a=[x-d*r,h,0],b=[x+d*r,h,0],c=[x+d*r*.461,h,.027],e=[x,h,-.019];
    path.push([a,b,c,e]);
    if(j){
      const [q,t,f,g]=path[j-1];
      m.quad(q,a,c,f,steel);
      m.quad(c,b,t,f,cream);
      m.quad(g,e,a,q,steel);
      m.quad(g,t,b,e,slate);
      if((s.band||s.goblin)&&j%2===1)m.ellipsoid(a[0]+d*.026,a[1],.011,.01,.012,.006,ink,7,5);
      if(s.bear){
        const pair=q=>[q[0]+d*r*.27,q[1],.012];
        m.rod(...pair(a),...pair(q),.0046,brass,5);
        if(j===3||j===6)badge(m,...pair(a),.018,gold);
      }
      if(!m.coarse&&j>1)m.rod(f[0],f[1],.028,c[0],c[1],.028,.004,gleam,5);
    }
  }
  const [a,b,c,e]=path.at(-1);
  const tip=[b[0]+d*.014,b[1]+(chip?.018:s.goblin?.041:.102),.021];
  m.tri(a,c,tip,steel);m.tri(b,c,tip,cream);m.tri(e,b,tip,steel);m.tri(a,e,tip,slate);
  m.curve([[d*.094,.072,0,.018,brass],[d*.113,.002,0,.017,gold],[d*.053,-.099,0,.019,brass],
    [0,-.127,0,.009,gold]],7);
}
function horn(m,p,chip) {
  const rim=chip?wood:gold;
  m.curve([[.066,-.057,0,.031,brass],[.017,.021,.041,.039,gold],
    [-.041,.069,.103,.054,cream],[0,.116,.216,.084,brass],[.019,.121,.259,.091,rim]],10);
  m.ellipsoid(.019,.121,.264,.067,.064,.013,ink,11,8);
  if(!chip) {
    loop(m,.018,.121,.268,.077,.077,.013,gold,15);
    for(const d of sides){
      m.sweep([[.016+.06*d,.095,.25,.021,brass],[.019+.091*d,.141,.241,.017,cream],
        [.021+.091*d,.192,.21,.009,cream],[.019+.08*d,.234,.197,.001,cream]],6,true);
    }
    m.sweep([[.03,.047,.241,.012,red],[.041,-.007,.239,.014,0x931127],
      [.065+.015*p.beat,-.105,.24,.024,red],[.033+.02*p.beat,-.156,.221,.001,red]],6,true);
  }
}
function barrel(m,p,s,chip){
  if(s.reef){
    // The large fixed finger carries the collar. The smaller finger
    // pivots open during wind-up and folds over it on contact.
    m.group(0,0,0,.262,()=>surface(m,finish.scale,()=>{
      contour(m,[[-.116,0,0,0],[-.027,.097,-.129,.115],[.107,.126,-.123,.118],
        [.183,.094,-.101,.069],[.236,.031,-.054,.036],[.24,0,0,0]],0xf04836,{n:15,belly:0x802341});
      for(const d of sides){
        m.group(.024*d,.009,.127,d*((chip?0:.413*p.prep)-.177*p.drive),()=>{
          m.curve([[.007*d,.015,.014,.056,red],[.066*d,.031,.067,.057,0xef4736],
            [.078*d,.018,.126,.039,0xc43a2d],[.049*d,-.007,.184,.023,0xff8553],
            [.016*d,-.039,.206,.003,cream]],9);
          if(!chip)for(let i=0;i<3;i++)m.curve([[d*.062,.02,.084+.031*i,.013,cream],
            [d*.017,.009,.107+.029*i,.002,cream]],6);
        },d<0?.863:1);
      }
      if(!chip)for(let j=-1;j<=1;j++)m.curve([[.052*j,.102,.032,.014,0xff8637],[.064*j,.139,.089,.004,cream]],6);
    }),1,1.058-.619*p.drive,-.139);
    return;
  }
  m.group(0,.003,.041,0,()=>{
    m.lathe([[-.161,.084,.084,gold],[-.129,.083,.083,slate],[.014,.096,.096,brass],
      [.057,.102,.102,slate],[.213,.109,.109,gold],[.254,.124,.124,brass],[.277,.117,.117,gold],
      [.277,.082,.082,ink],[.214,.082,.082,ink],[.194,0,0]],12);
    if(chip)return;
    m.curve([[0,-.083,-.081,.012,brass],[0,-.107,-.154,.011,wood],[0,-.081,-.17,.007,ink]],6);
    if(p.prep>.2)bead(m,0,-.081,-.17,.026,red);
    if(p.drive>.51){
      m.sweep([[0,.239,0,.016,red],[0,.361,0,.099,gold],[0,.564,0,.001,gleam]],9);
      for(const d of sides)bead(m,.059*d,.384,.057*d,.032,cream);
    }
  },1,1.571-.121*p.drive);
}
function clockwork(m,p,chip) {
  m.rod(0,-.036,0,0,.136,0,.022,brass,7);
  if(chip)return;
  m.group(0,.244,0,.287*p.beat,()=>{
    loop(m,0,0,0,.144,.144,.013,gold,20);
    for(const d of sides)m.group(0,0,0,p.t*d*1.721,()=>{
      loop(m,0,0,0,.127,.127,.009,d<0?gold:brass,16);
      bead(m,0,.124,0,.019,d<0?ice:pink);
    },1,d*.613);
    bead(m,0,0,0,.047,gold);
    m.frustum(0,0,0,.008,.008,.351,brass,7);
  });
}
function axe(m,p,s,chip){
  m.frustum(0,.076,0,.022,.019,.731,wood,9);
  for(const h of [-.264,.196,.398])m.frustum(0,h,0,.031,.03,.051,gold,9);
  if(chip)return;
  if(s.war){
    for(const d of sides){
      m.curve([[0,.289,0,.057,slate],[d*.107,.346,0,.062,ink],[d*.145,.407,0,.021,brass],
        [d*.116,.456,0,.003,gold]],8);
      const blade=vane(m,[
        [[d*.136,.484,0],[d*.137,.484,0]],[[d*.094,.393,0],[d*.22,.421,0]],
        [[d*.048,.357,0],[d*.245,.343,0]],[[d*.051,.29,0],[d*.241,.224,0]],
        [[d*.152,.184,0],[d*.202,.149,0]],[[d*.133,.081,0],[d*.134,.079,0]]
      ],0x555267,0xb67937,{camber:.046,vein:0x726d84});
      m.curve([0,.2,.4,.6,.8,1].map(t=>[...blade(t,1,.001),.012,cream]),6);
      m.curve([[0,.313,.041,.011,gold],[d*.099,.346,.049,.022,brass],[d*.164,.281,.051,.013,gold],[d*.183,.216,.026,.002,gleam]],6);
    }
    gem(m,0,.306,.051,.064,red);
  }else{
    const sickle=vane(m,[
      [[-.279,.021,0],[-.277,.021,0]],[[-.34,.187,0],[-.211,.183,0]],
      [[-.313,.343,0],[-.164,.291,0]],[[-.184,.478,0],[-.093,.34,0]],
      [[-.029,.491,0],[.004,.379,0]],[[.163,.422,0],[.127,.373,0]],[[.236,.326,0],[.236,.325,0]]
    ],0xbd74cb,0x603772,{camber:.039,vein:0xf2bafa});
    m.curve(Array.from({length:7},(_,i)=>[...sickle(i/6,1,.003),.01,cream]),6);
    gem(m,0,.419,.047,.071,0xd974fa);
  }
}
function candy(m,p,chip){
  m.rod(0,-.169,0,0,.263,0,.026,wood,7);
  if(chip)return;
  m.ellipsoid(0,.286,0,.158,.161,.037,red,16,9);
  loop(m,0,.286,0,.149,.153,.018,gold,18);
  for(let i=0;i<6;i++)m.group(0,.286,.035,0,()=>{
    m.curve([[0,0,0,.014,cream],[-.016,.058,.004,.026,cream],[.022,.13,-.013,.036,cream]],7);
  },1,0,i*1.047);
  bead(m,0,.286,.057,.021,gold);
}
function lantern(m,p,chip){
  loop(m,0,-.084,0,.053,.079,.012,brass,12);
  m.group(0,-.239,0,0,()=>{
    m.frustum(0,0,0,.11,.121,.173,chip?ink:0x6935a3,9);
    for(const d of sides){
      m.frustum(0,d*.079,0,.128,.128,.031,gold,9);
      m.rod(d*.101,-.081,.044,d*.101,.074,.049,.01,brass,7);
    }
    if(!chip){
      m.frustum(0,.029,.112,.016,.054,.066,pink,7);
      m.frustum(0,-.029,.112,.054,.016,.066,gleam,7);
      bead(m,0,-.126,0,.029,gold);
    }
  },1,.251*p.beat+.19*p.drive,-.288*p.prep);
}
function smoke(m,p,chip){
  // The fuse emerges from the neck, away from the captain's face.
  m.lathe([[-.014,.033,.037,ink,.054],[.024,.091,.084,wood,.051],
    [.054,.106,.094,brass,.052],[.069,.104,.095,gold,.052],[.093,.104,.092,wood,.053],
    [.142,.083,.079,0x5f2b28,.052],[.17,.041,.046,ink,.05],
    [.193,.054,.057,brass,.05],[.204,.052,.052,gold,.05],[.208,0,0,ink,.05]],12,true);
  if(chip)return;
  m.sweep([[0,.196,.05,.011,ink],[.009,.23,.068,.01,brass],[.027,.243,.052,.008,red]],6);
  m.sweep([[.027,.236,.055,.01,red],[.038,.255,.054,.019,gold],
    [.052+.012*p.beat,.311,.062,.001,cream]],7,true);
  badge(m,.027,.243,.055,.034+.011*p.beat,gold,5);
  m.group(.026,.229,.045,.046,()=>vapour(m,0,0,0,.434,.109,p.t,true),1,-.119,-.368);
}

function prop(m,p,s,d,chip){
  if(d<0||s.bear){
    if(p.form?.lair)return surface(m,finish.metal,()=>heirloom(m,p,s,d,chip));
    if(s.war||s.black)return axe(m,p,s,chip);
    if(s.bake)return candy(m,p,chip);
    if(s.mage)return clockwork(m,p,chip);
    return surface(m,finish.metal,()=>scimitar(m,p,s,d,chip));
  }
  if(s.black)return lantern(m,p,chip);
  if(s.war){
    m.block(0,.013,.057,.192,.141,.194,slate,.031);
    for(let i=-1;i<=1;i++)m.frustum(.054*i,.097,.081,.032,.004,.106,gold,7);
  }
  if(s.goblin)horn(m,p,chip);
  if(s.navy)barrel(m,p,s,chip);
  if(s.bake){
    m.frustum(0,.161,0,.116,.023,.209,cream,11);
    m.frustum(0,.276,0,.035,.009,.086,chip?wood:red,8);
  }
  if(s.band)smoke(m,p,chip);
}

export function sleeve(m,p,s,d) {
  const {c,k,drive,prep,step,beat}=p;
  const right=d>0;
  const hit=right?s.bear?Math.max(0,1-Math.abs(p.swing-.691)*4.17):s.navy?.59*drive:.036*drive:drive;
  const lift=right?.052*beat+hit*.157:prep*.234;
  const h=lift+.033*step*d+(s.black&&right?.14:s.mage&&right?.089:s.bear?-.101:s.goblin?.025:s.reef&&right?-.043:-.012);
  const x=d*(s.mage&&right?.238:s.war?.449:s.bear?.422:.371)+d*.059*prep-(right?.041:-.123)*hit;
  const z=.111+(s.mage&&right?.101:0)+.259*hit-.149*prep*(right?.259:1);
  const glove=s.war||s.black?ink:s.band?0xdb954f:c;
  const forearm=chip=>{
    const a=[d*.326,h*.453-.061,z*.451];
    m.curve([[d*.172,.113,0,.098,k],[d*.278,.103,0,.107,k],[...a,.079,k],[x,h,z,.064,glove]],9);
    epaulette(m,p,s,d,chip||p.arm);
    if(!chip){
      m.rod(x,h,z,...a,.083,s.bake?cream:s.war?slate:brass,10);
      const end=[x*.8+a[0]*.2,h*.8+a[1]*.2,z*.8+a[2]*.2];
      m.rod(x,h,z,...end,.091,s.bake?red:gold,9);
    }
  };
  if(s.band&&!right)joint(m,p,0,x,h,z,.09,forearm);
  else forearm(false);
  const strike=!right||s.bear;
  const weapon=strike&&!s.mage&&!s.bake;
  const tilt=weapon?(s.bear?.873:s.reef?.519:s.goblin?.619:.271)+hit*(s.bear?.884:1.483)-.711*prep:
    s.navy&&right?-.371*hit:s.bake?.183+hit*.927-prep*.346:.111*beat;
  const roll=weapon?-d*((s.war||s.black?.668:s.bear?.647:.351)-.31*hit+.201*prep):s.bake?-.164*d:0;
  m.group(x,h,z,d*(weapon?.193-.573*hit:.131),()=>{
    const carry=chip=>{
      m.group(0,0,0,.234*d,()=>closedHand(m,d,glove,shade(glove,1.118),
        !!(s.war||s.black||s.band||s.navy),s.mage&&right),.906,0,-d*1.459);
      if(s.mage&&right)return;
      prop(m,p,s,d,chip);
    };
    const index=right?s.war||s.black||s.mage?-1:2:1;
    const offset=s.mage?.235:s.bake?.297:s.war?.046:weapon?.287:s.reef?-.167:s.navy?.019:.146;
    if(index<0)carry(false);
    else joint(m,p,index,0,offset,right&&s.reef?.135:right&&s.navy?.218:.036,.119,carry);
  },1,tilt,roll);
}
