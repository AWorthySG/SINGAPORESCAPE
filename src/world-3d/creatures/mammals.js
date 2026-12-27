import {eye,shade,cheek,lock,smile,pearl,dark,rose,sides} from './shapes.js';
import { leaf as frond } from '../field/details.js';
import { bead, loop } from '../../preview-3d/models/figure.js';
export { bat,bird } from './flight.js';

const honey=0xe39e61;
function ears(m,x,y,z,r,c,inside) {
  for (const d of sides) {
    m.group(d*x,y,z,d*.247,()=>{
      m.ellipsoid(0,0,0,r,r*.979,r*.49,c,11,6);
      m.ellipsoid(0,-r*.024,r*.222,r*.74,r*.759,r*.39,inside,9,5);
      if(!m.coarse)m.ellipsoid(-.14*d*r,-.252*r,.371*r,r*.412,r*.466,r*.309,shade(inside,.785),8,5);
    });
  }
}
function monkeyHand(p,d){
  const ape=p.key==='orangutan';
  return [d*((ape?.36:.27)+.15*p.hit), (ape?.158:.269)+.13*d*p.step+.23*p.hit,.22+.281*p.hit];
}
export function monkey(m,p) {
  const {key,t,step,hit}=p;
  const ape=key==='orangutan',leaf=key==='banded_leaf_monkey',artist=key==='my_paint_langur';
  const c=ape?0xce5926:leaf?0x4c4452:artist?p.c:0xad6037;
  const k=leaf?0xebdfc3:ape?0x623c37:artist?p.k:0xffd092;
  const fur=shade(c,1.17),paw=ape?0x583130:leaf?dark:0x704033;
  const y=.67+.034*Math.sin(t*4)-.046*hit;
  const up=.024*Math.abs(step);
  m.ellipsoid(0,.358+up,.014,ape?.287:.249,.287,.224,c,13,8);
  m.ellipsoid(0,.335+up,.107,.193,.233,.158,ape?fur:k,11,7);
  if(!ape){
    const w=.061*Math.sin(t*3);
    m.curve([[0,.268,-.127,.077,c],[.067,.138,-.354,.061],[.328,.116,-.479,.054],
      [.517+w,.263,-.464,.052],[.488+w,.48,-.413,.045],[.345+w,.484,-.392,.035,fur],
      [.34+w,.403,-.378,.016]],8);
  }
  for (const d of sides) {
    const [x,a,b]=monkeyHand(p,d);
    m.curve([[d*.169,.482,.053,ape?.117:.085,c],[d*(ape?.355:.282),.38+.092*hit,.076,.085],
      [x,a,b,.061]],8);
    m.ellipsoid(x,a,b,.087,.089,.096,paw,9,6);
    if(ape&&d===1) {
      m.curve([[x,a-.098,b,.024,0x604d1b],[x+.072,a+.296,b,.026],[x+.047,1.079,.107,.021]],7);
      for(let j=0;j<7;j++)frond(m,x+.047,1.079,.107,.897*j,.523,j%2?0x9bbc27:0x64962c,-.37,.317);
    }
    if(!m.coarse)for(let i=-1;i<2;i++)m.ellipsoid(x+i*.036,a-.001,b+.069,.023,.041,.028,paw,6,4);
    const z=.119-d*.127*step;
    m.ellipsoid(d*.169,.162+up,.032,.122,.123,.139,c,10,6);
    m.ellipsoid(d*.136,.083+.055*Math.max(0,d*step),z,.102,.086,.179,paw,9,5);
  }
  m.group(0,y,.023+.031*hit,0,()=>{
    ears(m,.304,.025,.009,.128,c,ape?paw:0xfb956c);
    m.ellipsoid(0,0,0,.341,.31,.276,c,16,9);
    for(const d of sides){
      const a=d*.119;
      m.ellipsoid(a,.019,.19,.145,.178,.09,k,11,7);
      if(leaf)m.ellipsoid(a,.034,.228,.128,.122,.069,dark,10,6);
      if(leaf)m.ellipsoid(a,.033,.27,.079,.081,.036,pearl,9,5);
      eye(m,a,.037,leaf?.31:.276,.055,hit>.68);
      if(!ape)cheek(m,d*.197,-.036,.247,.048);
      if(!m.coarse||ape)for(let j=0;j<3;j++)
        lock(m,d*.234,.048-.063*j,.11,d*(.112-.021*j),ape?-.222:-.095,.008,.053,fur,c);
    }
    if(!leaf)for(let j=-2;j<=2;j++)
      lock(m,j*.043,.244,.043,j*.031,.066+(j+2)*.016,-.069,.062,c,fur);
    const muzzle=ape?0x926256:leaf?0x73635b:0xffc98e;
    m.ellipsoid(0,-.103,.227,.183,.115,.101,muzzle,12,7);
    m.ellipsoid(0,-.06,.328,.043,.022,.021,dark,8,5);
    if(ape||leaf)smile(m,0,-.145,.322,.078,.013);
    else{
      m.ellipsoid(0,-.131,.318,.071,.046+.027*hit,.019,dark,11,6);
      m.ellipsoid(0,-.149-.019*hit,.334,.05,.02+.009*hit,.01,rose,8,4);
    }
    for(let j=-1;j<2;j++)lock(m,.066*j,.228,-.022,-.082,.137-.033*j*j,-.063,.066,c,fur);
  },1,.101*hit,.031*step);
}

function tail(m,p,c,cream){
  const {t,key}=p,sway=.102*Math.sin(t*4.7);
  if(key.endsWith('rat')){
    const candy=key==='biscuit_rat';
    m.curve([[0,.271,-.393,.034,candy?pearl:0xf59886],[.045,.089,-.681,.029,candy?0xcc2445:undefined],
      [.336,.05,-.757,.026,candy?pearl:undefined],[.535,.049,-.615,.022,candy?0xcc2445:undefined],
      [.567+.42*sway,.104,-.45,.019,candy?pearl:undefined],[.509+sway,.141,-.402,.007]],7);
  }else if(key.endsWith('otter')){
    m.curve([[0,.249,-.331,.141,c],[.037,.162,-.549,.107],[.181+sway,.086,-.713,.073],
      [.303+sway,.07,-.826,.046],[.411+sway,.09,-.83,.011]],9);
  }else if(key.endsWith('civet')){
    const brown=shade(c,.596);
    m.curve([[0,.29,-.374,.128,brown],[.132,.306,-.544,.118,cream],[.248,.333,-.613,.115,brown],
      [.358,.386,-.601,.106,cream],[.429,.48,-.562,.101,brown],[.46,.588,-.498,.098,cream],
      [.443+sway*.5,.694,-.439,.09,brown],[.377+sway*.75,.776,-.407,.073,cream],[.302+sway,.805,-.402,.045],
      [.266+sway,.796,-.4,.008]],10);
  }else{
    m.curve([[0,.354,-.371,.089,c],[.132+sway,.428,-.539,.11],[.266+sway,.552,-.579,.123,cream],
      [.275+1.18*sway,.699,-.544,.09],[.199+sway,.769,-.468,.021]],10);
  }
}

const coat={
  stray_dog: [0xcb7d42,0xffdaa3],wild_dog:[0x93624b,0xffebcb],
  rat:[0xc07345,0xffd99b],field_rat:[0x956044,0xf5c798],dock_rat:[0x76605c,0xefd9c2],
  smooth_otter:[0x945139,0xffe4b9],river_otter:[0x743f2d,0xffd49a],
  civet:[0xb2876c,0xffe5ba],banded_palm_civet:[0xb05b35,0xffbe6f],orchard_civet:[0x966d50,0xfacf8a],
};
export function mammal(m,p) {
  const {t,step,hit,key}=p;
  const rat=key.endsWith('rat'),otter=key.endsWith('otter'),civet=key.endsWith('civet');
  const wild=key==='wild_dog',pup=key==='stray_dog',hound=pup||wild,candy=key==='biscuit_rat';
  const [base,k]=p.art==='dusktail_civet'?[0x983875,0xffb84f]:coat[key]||[p.c,p.k];
  const c=p.hurt>.4?shade(base,1.35):base;
  const warm=shade(c,.74),sock=civet||otter?warm:rat?rose:k;
  const h=(hound?.387:.28)+Math.abs(step)*.038;
  const head=h+(hound?.255:.141)-hit*.113;
  const reach=.356+.13*hit+.014*Math.sin(3*t);
  tail(m,p,c,k);
  if(key==='dock_rat')for(let j=0;j<3;j++)m.group(.052*j,.033+.037*j,.021,0,()=>{
    loop(m,0,0,0,.383,.512,.023,j%2?0x995121:0xcc8643,19);
  },1,1.571);
  if(key==='river_otter'||key==='orchard_civet')m.group(0,h-.11,.419,0,()=>{
    if(otter){
      m.ellipsoid(0,0,0,.22,.071,.081,0x6faec7,10,6);
      m.tri([.14,0,0],[.272,-.107,0],[.272,.118,0],0x49738d);
      bead(m,-.103,.021,.071,.021,dark);
    }else{
      bead(m,0,0,0,.143,0xffa222);
      frond(m,-.016,.096,.019,-1.53,.175,0x66a628,.726);
    }
  },1,.065,-.276);
  m.ellipsoid(0,h,-.071,.251,.245,hound?.415:.461,c,14,9);
  m.ellipsoid(0,h-.055,.07,.201,.211,.327,k,12,6);
  for (const d of sides) {
    for (const a of sides) {
      const x=d*.158,z=a*.238-.037;
      const foot=z+step*a*d*.113,up=Math.max(0,d*a*step)*.073;
      m.sweep([[x,h+.025,z,.087,c],[x,h*.591,z-.016,.084],[x,.08+up,foot,.063]],8);
      m.ellipsoid(x,.068+up,foot+.029,.089,.068,.116,sock,9,5);
      if(!m.coarse&&a===1)for(let j=-1;j<2;j++)
        m.ellipsoid(x+j*.04,.052+up,foot+.123-.012*j*j,.029,.032,.031,sock,6,4);
    }
    if(civet)for(let j=0;j<3;j++){
      m.ellipsoid(d*.234,h+.03*(j%2),-.31+j*.115,.039,.075,.038,warm,7,4);
    }
  }
  if(candy)for(let i=0;i<3;i++)m.ellipsoid(.054*i-.054,.523,.002,.027,.028,.03,pearl,6,5);
  m.group(0,head,reach,.056*Math.sin(t*3.3),()=>{
    m.ellipsoid(0,0,0,.279,.253,.246,c,16,9);
    if(rat||otter||civet)ears(m,rat?.23:.21,rat?.188:.156,-.051,rat?.146:civet?.092:.075,
      civet?warm:c,otter?warm:rose);
    for(const d of sides){
      if(pup){
        const drop=.017*Math.sin(t*5);
        m.group(.232*d,.129,-.021,d*.214,()=>{
          m.ellipsoid(0,-.058,0,.12,.187,.1,warm,12,7);
          if(!m.coarse)for(let j=-1;j<2;j++)
            lock(m,d*.049,-.097,j*.053,d*.01,-.139+j*.014,.012,.041,warm,c);
        },1,.14+step*.217,-d*(.369+drop+hit*.41));
      }else if(wild){
        m.group(d*.182,.185,-.062,0,()=>{
          m.frustum(0,0,0,.127,.021,.293,warm,9);
          m.tri([-.076,-.052,.085],[.08,-.052,.085],[0,.112,.034],rose);
        },1,0,-d*.47);
      }
      if(hound||otter)for(let i=0;i<3;i++)
        lock(m,d*.183,.045-i*.067,.093,.134*d,-.075-i*.021,-.019,.059,c,i===2?k:shade(c,1.161));
      if(civet){
        m.group(.133*d,.018,.185,0,()=>m.ellipsoid(0,0,0,.125,.095,.064,warm,11,7),1,0,.34*d);
        m.ellipsoid(.135*d,.121,.18,.072,.025,.033,k,8,4);
      }else if(hound)m.ellipsoid(.117*d,.122,.182,.059,.031,.035,k,8,4);
      eye(m,.117*d,.027,civet?.248:.217,rat?.054:.05,wild||key==='banded_palm_civet');
      cheek(m,.188*d,-.036,.178,.049);
      if(!m.coarse)for(let j=0;j<2;j++)
        lock(m,.206*d,-.033-j*.057,.087,.093*d,-.037-.041*j,-.049,.048,c,shade(c,1.166));
      m.ellipsoid(.052*d,-.083,.205,.112,.088,.12,k,11,6);
      if(!hound)for(const q of sides)m.rod(d*.096,-.091,.293,d*.298,-.073+.053*q,.328,.007,pearl,5);
    }
    m.ellipsoid(0,-.041,.315,.053,.035,.042,candy?0xd5273b:rat?rose:dark,10,6);
    if(!m.coarse)m.ellipsoid(-.012,-.033,.355,.013,.008,.009,pearl,6,4);
    if(hound||otter) {
      m.ellipsoid(0,-.134,.298,.065,.046+hit*.032,.032,dark,10,5);
      m.ellipsoid(0,-.163-.021*hit,.316,.044,.04+(hound?.017:.0)+hit*.038,.018,rose,9,5);
      if(pup)for(let i=-1;i<2;i++)lock(m,.046*i,.195,.081,.04,.095-.017*i*i,-.036,.043,c,honey);
    }else smile(m,0,-.123,.318,.073);
    if(rat&&!m.coarse)for(const d of sides)m.block(.015*d,-.146,.314,.029,.038,.024,pearl,.007);
  },1,.106*hit,.046*step);
}
