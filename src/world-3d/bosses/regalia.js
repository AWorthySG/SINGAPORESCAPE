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
  const curve=s.goblin?.131:s.bear?.118:.156;
  const width=s.goblin?.083:s.bear?.046:.056;
  const steel=s.reef?ice:s.admiral?0x83c1e3:0xc4ccdf;
  const path=[];
  for(let j=0;j<=(chip?4:9);j++){
    const u=j/9,x=d*curve*u*u,h=.097+.436*u,r=width*(.632+.436*Math.sin(u*2.837));
    const a=[x-d*r,h,0],b=[x+d*r,h,0],c=[x+d*r*.461,h,.027],e=[x,h,-.019];
    path.push([a,b,c,e]);
    if(j){
      const [q,t,f,g]=path[j-1];
      m.quad(q,a,c,f,steel);
      m.quad(c,b,t,f,cream);
      m.quad(g,e,a,q,steel);
      m.quad(g,t,b,e,slate);
      if(s.band||s.goblin)m.ellipsoid(...a,.009,.011,.016,ink,7,5);
      if(!m.coarse&&j>1)m.rod(f[0],f[1],.028,c[0],c[1],.028,.004,gleam,5);
    }
  }
  const [a,b,c,e]=path.at(-1);
  const tip=[b[0]+d*.014,b[1]+(chip?.018:.102),.021];
  m.tri(a,c,tip,steel);m.tri(b,c,tip,cream);m.tri(e,b,tip,steel);m.tri(a,e,tip,slate);
  m.curve([[d*.094,.072,0,.018,brass],[d*.113,.002,0,.017,gold],[d*.053,-.099,0,.019,brass],
    [0,-.127,0,.009,gold]],7);
}
function horn(m,p,chip) {
  const rim=chip?wood:gold;
  m.curve([[.066,-.057,0,.031,brass],[.017,.021,.041,.039,gold],
    [-.041,.069,.103,.054,cream],[0,.116,.216,.084,brass],[.019,.121,.259,.091,rim]],10);
  m.ellipsoid(.019,.121,.264,.067,.064,.013,ink,11,8);
  if(!chip)loop(m,.018,.121,.268,.077,.077,.013,gold,15);
}
function barrel(m,p,s,chip){
  if(s.reef){
    for(const d of sides)m.curve([[0,0,.036,.084,red],[d*.061,.017,.141,.059,0xff5225],
      [d*.061,.062,.232,.046,red],[d*(.012+p.prep*.061),.071,.273,.009,cream]],9);
    if(!chip)flame(m,0,.074,.039,.108,gold,p.t);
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
      m.sweep([[d*.163,.421,.011,.007,cream],[d*.174,.302,0,.059,slate],[d*.171,.193,0,.034,0xf0e4bb],
        [d*.104,.114,0,.004,cream]],8);
      m.rod(d*.071,.329,.013,d*.151,.281,.021,.029,gold,8);
    }
    gem(m,0,.306,.051,.064,red);
  }else{
    const t=[[-.244,.164,.019],[-.268,.363,0],[-.081,.466,.011],[.133,.417,.002],[.249,.346,0]];
    m.curve(t.map((v,i)=>[...v,[.002,.046,.065,.026,.002][i],0xf2bafa]),10);
    m.curve(t.map(([x,y,z],i)=>[x,y+.037,z+.016,[.003,.017,.028,.016,.001][i],cream]),8);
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
  m.ellipsoid(0,.079,.04,.091,.109,.104,wood,11,7);
  m.frustum(0,.161,.046,.067,.053,.041,brass,10);
  if(!chip)for(let i=0;i<6;i++){
    const u=(i/6+p.t*.673)%1,r=.032+.061*u;
    m.ellipsoid(-.126*u+.036*Math.sin(u*8),.183+.36*u,.047+.053*u,r,r*.93,r,i%2?0xc4c0bc:0xeadecf,9,6);
  }
}

function prop(m,p,s,d,chip){
  if(d<0||s.bear){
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
  const h=lift+.033*step*d+(s.black&&right?.14:s.mage&&right?.089:-.012);
  const x=d*(s.mage&&right?.238:.371)+d*.059*prep-(right?.041:-.123)*hit;
  const z=.111+(s.mage&&right?.101:0)+.259*hit-.149*prep*(right?.259:1);
  const glove=s.war||s.black?ink:s.band?0xdb954f:c;
  const forearm=chip=>{
    const a=[d*.326,h*.453-.061,z*.451];
    m.curve([[d*.172,.113,0,.098,k],[d*.278,.103,0,.107,k],[...a,.079,k],[x,h,z,.064,glove]],9);
    m.ellipsoid(.233*d,.131,.015,.125,.103,.124,s.war?slate:s.bake?c:k,11,7);
    if(!chip){
      m.rod(x,h,z,...a,.083,s.bake?cream:s.war?slate:brass,10);
      const end=[x*.8+a[0]*.2,h*.8+a[1]*.2,z*.8+a[2]*.2];
      m.rod(x,h,z,...end,.091,s.bake?red:gold,9);
      if(s.war||s.navy||s.bear||s.goblin){
        m.ellipsoid(d*.248,.173,.02,.123,.064,.121,s.goblin?cream:gold,10,6);
        for(let j=-1;j<=1;j++){
          if(s.war||s.bear)m.frustum(d*(.257+.062*j),.248,0,.044,.003,.137,cream,7);
          else m.frustum(d*(.233+.053*j),.127,.129,.017,.016,.091,s.goblin?cream:gold,7);
        }
      }
    }
  };
  if(s.band&&!right)joint(m,p,0,x,h,z,.09,forearm);
  else forearm(false);
  const strike=!right||s.bear;
  const weapon=strike&&!s.mage&&!s.bake;
  const tilt=weapon?.271+hit*1.483-.711*prep:
    s.navy&&right?-.371*hit:s.bake?.183+hit*.927-prep*.346:.111*beat;
  const roll=weapon?-d*(.351-.31*hit+.201*prep):s.bake?-.164*d:0;
  m.group(x,h,z,d*(weapon?.362-.731*hit:.131),()=>{
    const carry=chip=>{
      m.group(0,0,0,.234*d,()=>closedHand(m,d,glove,shade(glove,1.118),
        !!(s.war||s.black||s.band||s.navy),s.mage&&right),.906,0,-d*1.459);
      if(s.mage&&right)return;
      prop(m,p,s,d,chip);
    };
    const index=right?s.war||s.black||s.mage?-1:2:1;
    const offset=s.mage?.235:s.bake?.297:s.war?.046:weapon?.287:s.navy?.019:.146;
    if(index<0)carry(false);
    else joint(m,p,index,0,offset,right&&s.navy?.218:.036,.119,carry);
  },1,tilt,roll);
}
