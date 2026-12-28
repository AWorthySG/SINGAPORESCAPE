import {pinna} from '../../preview-3d/models/pelage.js';
import {gather,tailCurl,mane} from './rummage.js';
import {otters} from './riverbank.js';
import {macaque as sittingMacaque} from './macaque.js';
import {eye,shade,cheek,lock,smile,pearl,dark,rose,sides} from './shapes.js';
import { leaf as frond } from '../field/details.js';
import { bead } from '../../preview-3d/models/figure.js';
export { bat,bird } from './flight.js';

const honey=0xe39e61;
function ears(m,x,y,z,r,c,inside) {
  for (const d of sides) {
    m.group(d*x,y,z,d*.247,()=>{
      if(!m.coarse)return pinna(m,d,r,r*.983,c,inside);
      m.ellipsoid(0,0,0,r,r*.979,r*.49,c,11,6);
      m.ellipsoid(0,-r*.024,r*.222,r*.74,r*.759,r*.39,inside,9,5);
    });
  }
}
function monkeyHand(p,d){
  const ape=p.key==='orangutan';
  return [d*((ape?.36:.27)+.15*p.hit), (ape?.158:.269)+.13*d*p.step+.23*p.hit,.22+.281*p.hit];
}
export function monkey(m,p) {
  if(p.key==='macaque')return sittingMacaque(m,p);
  const {key,t,step,hit}=p;
  const ape=key==='orangutan',leaf=key==='banded_leaf_monkey',artist=key==='my_paint_langur';
  const c=ape?0xe66a23:leaf?0x726982:artist?p.c:0xbf6e28;
  const k=leaf?0xe6dfd7:ape?0x885047:artist?p.k:0xffc381;
  const fur=shade(c,1.234),paw=ape?0xaa5741:leaf?dark:artist?0x704033:0xf2a461;
  const macaque=key==='macaque';
  const y=.67+.034*Math.sin(t*4)-.046*hit;
  const up=.024*Math.abs(step);
  m.ellipsoid(0,.358+up,.014,ape?.287:.249,.287,.224,c,13,8);
  m.ellipsoid(0,.335+up,.107,.193,.233,.158,ape?fur:k,11,7);
  if(!ape){
    const w=.061*Math.sin(t*3);
    m.curve([[0,.268,-.127,.081,c],[.063,.127,-.32,.076,c],[.27,.127,-.441,.071,c],
      [.424+w,.281,-.414,.064,c],[.457+w,.511,-.37,.067,fur],[.361+w,.626,-.329,.072,c],
      [.261+w,.61,-.32,.059,fur],[.231+w,.549,-.278,.041,c],[.26+w,.517,-.231,.008,c]],9);
  }
  for (const d of sides) {
    const [x,a,b]=macaque||leaf?[d*.139+.118*hit*d,.072+.086*Math.max(d*step,0)+.286*hit,.251+.078*d*step+.232*hit]:monkeyHand(p,d);
    if(!m.coarse||ape)for(let i=0;i<3;i++){
      const z=.068-.093*i;
      lock(m,d*.17,.439,z,.072*d,-.168,-.098,.066,c,fur);
      lock(m,d*.103,.423,z-.042,.084*d,-.154,-.117,.074,fur,c);
    }
    m.curve([[d*.169,.482,.053,ape?.117:.085,c],[d*(ape?.355:.282),.38+.092*hit,.076,.085],
      [x,a,b,.061]],8);
    m.ellipsoid(x,a,b,.087,.073,.096,paw,10,6);
    if(leaf)m.rod(x,a+.05,b-.018,x+.021*d,a+.111,b-.037,.075,pearl,8);
    if(ape)for(let i=0;i<3;i++)
      lock(m,x,.357-.058*i,.097,.073*d,-.154,.051,.076,c,0xff9138);
    if(ape&&d===1) {
      m.curve([[x,a-.098,b,.024,0x604d1b],[x+.072,a+.296,b,.026],[x+.047,1.079,.107,.021]],7);
      m.rod(x+.047,1.079,.107,.048,1.198,.034,.014,0x408b21,6);
      m.ellipsoid(.026,1.181,.01,.46,.072,.346,0x6c9b22,14,6);
      for(let j=0;j<7;j++){
        const a=j*.897;
        m.group(.024,1.223,.02,a,()=>{
          const r=.389+.078*Math.abs(Math.sin(a));
          m.curve([[0,0,0,.011,0x467223],[0,.004,.14,.043,0xa5cc21],
            [0,-.044,r*.76,.077,0x81ae15],[0,-.147,r,.002,0x457317]],7);
        });
      }
    }
    if(!m.coarse)for(let i=-1;i<2;i++)m.ellipsoid(x+i*.036,a-.001,b+.069,.023,.041,.028,paw,6,4);
    const z=.119-d*.127*step;
    m.ellipsoid(d*.169,.162+up,.032,.128,.143,.161,c,10,6);
    m.ellipsoid(d*(macaque||leaf?.221:.139),.071+.055*Math.max(0,d*step),z-(macaque||leaf?.041:0),.092,.067,.142,paw,9,5);
  }
  m.group(0,y,(artist?.023:.071)+.031*hit,0,()=>{
    if(!leaf)ears(m,.304,.025,.009,.128,c,ape?paw:0xfb956c);
    m.ellipsoid(0,0,0,.341,.31,.276,c,16,9);
    for(const d of sides){
      const a=d*.119;
      m.ellipsoid(a,.019,.19,.145,.178,.09,k,11,7);
      if(macaque)m.ellipsoid(d*.139,-.066,.198,.139,.119,.086,0xffbb7c,11,7);
      if(leaf)m.ellipsoid(a,.034,.228,.128,.122,.069,c,10,6);
      if(leaf)m.ellipsoid(a,.033,.27,.079,.081,.036,pearl,9,5);
      eye(m,a,.032,leaf?.31:.276,leaf?.061:.048,hit>.68,0x81442a);
      if(macaque||leaf){
        m.curve([[.053*d,.102,.264,.009,dark],[.093*d,.122,.276,.021,dark],
          [.164*d,.158,.238,.016,0x4a2921],[.19*d,.149,.214,.004,c]],7);
      }
      if(!ape)cheek(m,d*.191,-.038,macaque?.274:.257,.062);
      if(!m.coarse||ape)for(let j=0;j<3;j++)
        lock(m,d*.234,.048-.063*j,.11,d*(.143-.021*j),ape?-.222:leaf?.052:-.091,-.028,.057,leaf&&j>0?pearl:fur,c);
    }
    if(ape)for(let j=-2;j<=2;j++)lock(m,j*.043,.224,.043,j*.031,.066+(j+2)*.016,-.069,.062,c,fur);
    const muzzle=ape?0xb77d65:leaf?0xaca1aa:0xffc98e;
    m.ellipsoid(0,-.103,.227,.183,.115,.101,muzzle,12,7);
    if(macaque)for(const d of sides)bead(m,d*.019,-.044,.316,.011,0x682c28);
    else m.ellipsoid(0,-.06,.328,.043,.022,.021,dark,8,5);
    if(ape||leaf)smile(m,0,-.145,.322,.078,.013);
    else{
      m.ellipsoid(0,-.116,.318,.084,.061+.021*hit,.023,0x58142a,12,7);
      m.ellipsoid(0,-.147-.017*hit,.331,.052,.027+.007*hit,.014,rose,9,5);
      m.curve([[-.091,-.068,.312,.01,dark],[-.072,-.081,.332,.012,dark],
        [0,-.089,.342,.014,0x301429],[.067,-.081,.336,.014,dark],[.091,-.068,.312,.007,dark]],7);
      m.ellipsoid(0,-.062,.333,.078,.018,.016,muzzle,9,5);
      for(const d of sides)m.frustum(.051*d,-.096,.343,.001,.014,.034,pearl,7);
    }
    for(let j=-1;j<2;j++){
      m.curve([[j*.063,.139,.077,.05,c],[.084*j,.254,.058,.078,fur],
        [j*.097-.032,.313,-.07,.049,c],[j*.088-.092,.367-j*j*.04,-.207,.001,fur]],8);
    }
  },1,.101*hit,.031*step);
}

function tail(m,p,c,cream){
  const {t,key}=p,sway=.102*Math.sin(t*4.7);
  if(key==='rat'||key==='dock_rat'||key==='field_rat'||key==='wild_dog'||key==='stray_dog')return tailCurl(m,p,c,cream);
  if(key.endsWith('rat')){
    const candy=key==='biscuit_rat';
    m.curve([[0,.271,-.393,.034,candy?pearl:0xf59886],[.045,.089,-.681,.029,candy?0xcc2445:undefined],
      [.336,.05,-.757,.026,candy?pearl:undefined],[.535,.049,-.615,.022,candy?0xcc2445:undefined],
      [.567+.42*sway,.104,-.45,.019,candy?pearl:undefined],[.509+sway,.141,-.402,.007]],7);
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
  stray_dog: [0xcb7d42,0xffdaa3],wild_dog:[0xe18c39,0xffebcb],
  rat:[0xc07345,0xffd99b],field_rat:[0x956044,0xf5c798],dock_rat:[0x76605c,0xefd9c2],
  civet:[0xb2876c,0xffe5ba],banded_palm_civet:[0xb05b35,0xffbe6f],orchard_civet:[0x966d50,0xfacf8a],
};
export function mammal(m,p) {
  const {t,step,hit,key}=p;
  if(key==='river_otter'||key==='smooth_otter')return otters(m,p);
  const rat=key.endsWith('rat'),civet=key.endsWith('civet');
  const wild=key==='wild_dog',pup=key==='stray_dog',hound=pup||wild,candy=key==='biscuit_rat';
  const [base,k]=p.art==='dusktail_civet'?[0x983875,0xffb84f]:coat[key]||[p.c,p.k];
  const c=p.hurt>.4?shade(base,1.35):base;
  const warm=shade(c,.74),sock=wild?dark:civet?warm:rat?rose:k;
  const sitting=key==='field_rat'||key==='dock_rat';
  const h=(hound?.387:.28)+Math.abs(step)*.038;
  const head=h+(hound?.255:sitting?.277:.141)-hit*.113;
  const reach=(sitting?.174:.356)+.13*hit+.014*Math.sin(3*t);
  tail(m,p,c,k);
  if(sitting)gather(m,p,c,k,h);
  else{
    if(key==='orchard_civet')m.group(0,h-.11,.419,0,()=>{
      bead(m,0,0,0,.143,0xffa222);
      frond(m,-.016,.096,.019,-1.53,.175,0x66a628,.726);
    },1,.065,-.276);
    m.ellipsoid(0,h,-.071,.251,.245,hound?.415:.461,c,14,9);
    m.ellipsoid(0,h-.055,.07,.201,.211,.327,k,12,6);
    for (const d of sides) {
      if(hound)mane(m,d,c,k,h);
      for (const a of sides) {
        const x=d*.158,z=a*.238-.037;
        const foot=z+step*a*d*.113,up=Math.max(0,d*a*step)*.073;
        m.curve([[x,h+.025,z,.096,c],[x,h*.611,z-.031,.092,c],
          [x,.127+up,foot-.014,.059,c],[x,.069+up,foot,.063,sock]],8);
        m.ellipsoid(x,.068+up,foot+.029,.089,.068,.116,sock,9,5);
        if(!m.coarse&&a===1)for(let j=-1;j<2;j++)
          m.ellipsoid(x+j*.04,.052+up,foot+.123-.012*j*j,.029,.032,.031,sock,6,4);
      }
      if(civet)for(let j=0;j<3;j++){
        m.ellipsoid(d*.234,h+.03*(j%2),-.31+j*.115,.039,.075,.038,warm,7,4);
      }
    }
  }
  if(candy)for(let i=0;i<3;i++)m.ellipsoid(.054*i-.054,.523,.002,.027,.028,.03,pearl,6,5);
  m.group(0,head,reach,.056*Math.sin(t*3.3),()=>{
    m.ellipsoid(0,0,0,.279,.253,.246,c,16,9);
    if(rat||civet)ears(m,rat?.23:.21,rat?.188:.156,-.051,rat?.146:civet?.092:.075,
      civet?warm:c,rose);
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
      if(hound)for(let i=0;i<3;i++)
        lock(m,d*.183,.045-i*.067,.093,.134*d,-.075-i*.021,-.019,.059,c,i===2?k:shade(c,1.161));
      if(civet){
        m.group(.133*d,.018,.185,0,()=>m.ellipsoid(0,0,0,.125,.095,.064,warm,11,7),1,0,.34*d);
        m.ellipsoid(.135*d,.121,.18,.072,.025,.033,k,8,4);
      }else if(hound)m.ellipsoid(.117*d,.122,.182,.059,.031,.035,k,8,4);
      eye(m,.117*d,.027,civet?.248:.217,rat?.054:.05,wild||key==='rat'||key==='banded_palm_civet',civet?0xa77538:0x552e2a);
      cheek(m,.188*d,-.036,.188,wild?.066:.052);
      if(!m.coarse)for(let j=0;j<2;j++)
        lock(m,.206*d,-.033-j*.057,.087,.093*d,-.037-.041*j,-.049,.048,c,shade(c,1.166));
      m.ellipsoid(.052*d,-.083,.205,.112,.088,.12,k,11,6);
      if(!hound)for(let j=-1;j<=1;j++)m.curve([[d*.086,-.079,.306,.006,dark],
        [d*.209,-.046+.039*j,.32,.006,rat?pearl:dark],
        [d*.312,-.102+.069*j,.269,.002,rat?pearl:dark]],6);
    }
    m.ellipsoid(0,-.041,.315,.053,.035,.042,candy?0xd5273b:rat?rose:dark,10,6);
    if(!m.coarse)m.ellipsoid(-.012,-.033,.355,.013,.008,.009,pearl,6,4);
    if(pup||civet) {
      m.ellipsoid(0,-.134,.298,.065,.046+hit*.032,.032,dark,10,5);
      m.ellipsoid(0,-.163-.021*hit,.316,.044,.057+hit*.038,.018,rose,9,5);
      if(pup)for(let i=-1;i<2;i++)lock(m,.046*i,.195,.081,.04,.095-.017*i*i,-.036,.043,c,honey);
    }else smile(m,0,-.123,.318,.073);
    if(rat&&!m.coarse)for(const d of sides)m.block(.015*d,-.146,.314,.029,.038,.024,pearl,.007);
  },1,.106*hit,.046*step);
}
