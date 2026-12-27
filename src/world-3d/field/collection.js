import { mix,courses,facing,windowLight } from '../../preview-3d/carpentry.js';
import { finish as F,surface } from '../../preview-3d/surfaces.js';
import { letters } from '../city/letters.js';
import { slate,pearl,ink,red,silver,gold,sides,loop } from './details.js';

function symbol(m,z) {
  for(let i=0;i<3;i++)m.group(0,.446,z,0,()=>{
    const arrow=[-.043,.068,0],tip=[.097,.065,0];
    m.quad([-.067,.052,0],[.045,.052,0],[.045,.081,0],[-.046,.081,0],pearl);
    m.tri([.034,.116,.001],tip,[.037,.021,.001],pearl);
    m.quad(arrow,[-.065,.052,0],[-.096,.017,0],[-.057,.017,0],pearl);
  },1.143,0,i*2.094395);
}

export function wheeled(m,c,bin,electronic,lod){
  const dark=mix(c,ink,.418),bright=mix(c,pearl,.226),steel=electronic?0x794c88:slate;
  surface(m,bin?F.render:F.zinc,()=>{
    courses(m,0,0,[[.058,.457,.369,.062,dark],[.091,.487,.394,.053,c],
      [.682,.552,.462,.047,c],[.708,.562,.477,.048,dark],[.732,.607,.508,.053,c],
      [.776,.602,.507,.048,bright],[.792,.551,.477,.038,dark]]);
    if(bin){
      m.group(0,.775,-.228,0,()=>{
        courses(m,0,.223,[[0,.631,.512,.071,dark],[.027,.629,.512,.063,c],[.066,.613,.496,.061,bright],
          [.098,.535,.414,.067,bright],[.118,.441,.331,.07,c]]);
        for(const d of sides){
          m.rod(d*.206,.099,.09,d*.206,.099,.341,.023,bright,6);
          m.box(d*.074,.047,.499,.032,.064,.083,dark);
        }
        m.rod(-.096,.051,.533,.096,.051,.533,.021,bright,9);
      },1,-.073);
    }else{
      courses(m,0,-.008,[[.709,.543,.465,.051,steel],[.873,.541,.393,.043,c],
        [.932,.48,.332,.051,bright],[.943,.422,.301,.058,c]]);
    }
    for(const d of sides){
      for(let j=0;j<3;j++){
        const z=j*.145-.145;
        if(!lod)m.rod(d*.237,.098,z,d*.278,.699,z,.009,bright,5);
      }
      m.rod(d*.224,.1,-.138,d*.336,.1,-.138,.098,ink,13);
      m.rod(d*.335,.1,-.138,d*.346,.1,-.138,.056,silver,10);
      m.rod(d*.345,.1,-.138,d*.351,.1,-.138,.024,slate,9);
    }
  });
  if(bin)return symbol(m,.233);
  m.group(0,.818,.21,0,()=>{
    m.block(0,0,.014,.459,.156,.047,dark,.011);
    m.box(0,.004,.043,.399,.102,.014,ink);
    for(const d of sides)m.rod(.212*d,-.061,.041,.212*d,-.061,.054,.011,pearl,6);
  },1,-.291);
  if(electronic){
    m.quad([.009,.603,.24],[.099,.603,.24],[.007,.448,.24],[-.101,.429,.24],gold);
    m.tri([-.097,.443,.24],[.096,.471,.24],[-.083,.219,.24],gold);
    if(!lod)for(const d of sides)for(let j=0;j<3;j++)m.box(d*.273,.532+.054*j,0,.012,.023,.211,ink);
  }else symbol(m,.236);
}

export function frontage(m,condo,lod){
  m.block(0,.541,-.278,1.148,1.061,.094,condo?slate:0xebc388,.044);
  if(condo){
    for(const d of sides){
      m.rod(.528*d,.015,-.151,.528*d,1.103,-.151,.041,ink,9);
      m.rod(.524*d,.716,-.146,.524*d,1.032,.246,.023,slate,7);
    }
    for(let i=0;i<12;i++)m.box(0,.102+i*.081,-.218,1.049,.067,.047,i%2?0x4e5561:0x2c3748);
    m.block(0,.924,-.171,.638,.099,.058,ink);
    facing(m,0,.924,-.139,.561,.059,0xffdc82);
    const arch=t=>[-.337+t*.769,.992+.159*Math.sin(Math.PI*t)-.074*t];
    for(let j=0,n=lod?4:11;j<n;j++){
      const [z,h]=arch(j/n),[t,k]=arch((j+1)/n);
      surface(m,F.glazing,()=>{
        m.quad([-.626,h,z],[.626,h,z],[.626,k,t],[-.626,k,t],j%4===0?0x6bb9a7:0x2b8784);
      });
      for(const x of [-.626,-.219,.219,.626])m.rod(x,h,z,x,k,t,.017,slate,5);
    }
    m.rod(-.639,.92,.437,.639,.92,.437,.022,ink,7);
  }else{
    const n=lod?4:7;
    surface(m,F.tile,()=>{
      for(let j=0;j<n;j++)for(let i=0;i<7;i++) {
        const w=1.121/n;
        m.block(w*(j-(n-1)/2),.097+.147*i,-.215,w-.006,.14,.041,i<3?0x429d9a:i===3?0x8fcabe:i%2?0xffefbf:0xffdfab,.006);
      }
    });
    m.block(.305,.863,-.161,.394,.209,.068,0x8a231e);
    m.box(.305,.865,-.117,.366,.186,.027,red);
    letters(m,.303,.863,-.096,.267,.114,'128',pearl);
  }
}

export function stool(m,x,z){
  m.group(x,0,z,0,()=>{
    for(const d of sides)for(const f of sides)m.rod(d*.134,.023,f*.119,d*.094,.328,f*.081,.035,red,6);
    courses(m,0,0,[[.286,.286,.271,.039,0xb33625],[.323,.295,.272,.041,red],
      [.346,.273,.262,.037,0xff8c48]],2);
    for(const d of sides)m.box(0,.137,.099*d,.237,.026,.032,red);
  });
}
export function fan(m,x,y,z,lod){
  m.group(x,y,z,0,()=>{
    m.rod(0,0,-.098,0,0,.014,.083,slate,11);
    for(let i=0;i<3;i++)m.group(0,0,0,0,()=>{
      m.ellipsoid(.054,.099,.021,.073,.121,.011,0x5eabc7,9,4);
    },1,-.084,-i*2.094);
    surface(m,F.zinc,()=>{
      for(const r of [.231,.161,.088])loop(m,0,0,.066-r*.122,r,r,r===.231?.014:.006,silver,21);
      for(let i=0,n=lod?10:21;i<n;i++){
        m.rod(0,0,.072,.226*Math.sin(i*6.283/n),.226*Math.cos(i*6.283/n),.038,.005,silver,4);
      }
      m.ellipsoid(0,0,.081,.056,.054,.026,gold,8,4);
    });
  });
}

export function packed(m,w,h,d,lod){
  if(lod)return;
  facing(m,-.199*w,.451*h,d*.54,.403*w,.314*h,pearl);
  for(let j=-2;j<=2;j++)facing(m,(-.199+j*.064)*w,.462*h,d*.56,.027*w,.181*h,j%2?slate:ink);
  for(const x of sides)m.box(x*w*.444,h*.5,d*.5,.014,h*.908,.012,0xda9652);
}

export function notebooks(m,x,y,z){
  m.group(x,y,z,0,()=>{
    m.block(0,0,0,.39,.046,.243,0x6b2145,.014);
    m.box(.008,.014,.008,.375,.037,.227,pearl);
    m.box(0,.047,0,.39,.024,.247,0xaa2751);
    m.rod(-.173,.057,-.081,-.173,.057,.082,.006,gold,4);
  });
}
export function laptop(m){
  m.block(-.193,.574,.061,.396,.031,.334,slate,.009);
  m.box(-.193,.592,.007,.37,.009,.164,ink);
  for(let i=-3;i<=3;i++)for(let j=-1;j<=1;j++)m.box(-.193+i*.049,.602,j*.049,.037,.009,.034,silver);
  m.group(-.193,.564,-.092,0,()=>{
    m.block(0,.136,0,.391,.286,.031,ink);
    windowLight(m,0,.139,.019,.346,.233,0x196582);
  },1,-.152);
}
