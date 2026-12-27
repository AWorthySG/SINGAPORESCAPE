import {hook,baitArt} from './lures.js';
import {wickLamp} from './relics.js';
import {quills,eggs} from './wilds.js';
import {jewel} from './stone.js';
import {pearl,ink,gold,wood,teak,brass,jute,sky,steel,red,jade,amber,grape,sides,
  tau,shade,bead,badge,loop,hoop,leaf,stroke} from './materials.js';

const camp=new Set(['pistol_shrimp_shell','polished_mandai_garnet','upgrade_stone','moonstone',
  'molten_glass','glass_orb','lantern','birds_nest','mark_of_grace','arrow_shaft','barbed_hooks',
  'phoenix_ember','casino_chip','kampong_feed','pest_token','hunter_bait','forager_lamp','codex_quill']);
export const campGoods=id=>camp.has(id);

function shrimpShell(m){
  for(let j=0;j<6;j++)m.group(0,.19+.067*j,-.043*j,0,()=>{
    const r=.106+j*.014,c=j%2?0xf07338:0xea925c;
    const point=(k,y,off=0)=>[Math.cos(k*.349)*r,y,Math.sin(k*.349)*r+off];
    for(let i=0;i<9;i++){
      m.quad(point(i,0),point(i+1,0),point(i+1,.126,.063),point(i,.126,.063),shade(c,1+i*.021));
      m.rod(...point(i,0),...point(i+1,0),.009,0xffc791,5);
    }
    for(const d of sides)m.rod(.111*d,.034,.06,.183*d,-.01,-.036,.011,brass);
  },1,.731);
  for(const i of [-1,0,1])m.group(.091*i,.103,.163,0,()=>m.ellipsoid(0,0,0,.066,.139,.028,0xe66d34,8,4),1,-.852,-.414*i);
}
function orb(m){
  m.ellipsoid(0,.321,0,.313,.307,.313,0x80d9e9,15,9);
  m.ellipsoid(0,.306,.036,.288,.293,.29,0x77bbd3,16,8);
  m.frustum(0,.637,0,.051,.071,.071,0xc6e6ed,10);
  hoop(m,0,.684,0,.067,.012,pearl,11);
  m.curve([[-.236,.334,.206,.018,pearl],[-.189,.491,.216,.023],[-.083,.552,.188,.013]],7);
  bead(m,.076,.486,.262,.026,pearl);
  bead(m,.144,.398,.259,.014,pearl);
}
function nest(m){
  m.frustum(0,.092,0,.213,.298,.139,wood,10);
  for(let i=0;i<7;i++){
    const y=.061+.036*i;
    m.group(0,y,0,i*.983,()=>hoop(m,0,0,0,.238+i*.023,.039,i%2?teak:brass,9),1,.064*Math.sin(i*1.512));
  }
  for(let j=0;j<18;j++){
    const p=j*tau/18;
    m.group(0,0,0,p,()=>{
      m.rod(-.031,.056,.213,.081,.31,.402,.019,j%2?0xb67743:wood,5);
      if(j%4===2)leaf(m,0,.217,.328,.621,.179,jade,.286,.251);
    });
  }
  for(let k=0;k<3;k++)m.ellipsoid(.131*Math.cos(2.094*k),.267,.124*Math.sin(2.094*k),.11,.156,.113,k?pearl:0x9dd5ce,11,6);
}
function token(m,pest){
  m.group(0,.367,0,0,()=>{
    const c=pest?gold:0xc62837;
    m.rod(0,0,-.046,0,0,.048,.339,c,18);
    for(const d of sides){
      loop(m,0,0,d*.049,.28,.28,.021,pest?brass:pearl,16);
      if(pest){
        m.ellipsoid(0,-.031,d*.067,.104,.135,.034,jade,10,5);
        bead(m,0,.106,d*.07,.06,ink);
        for(let j=-1;j<=1;j++)for(const h of sides)m.rod(.066*h,.069*j,d*.08,.17*h,.124*j,d*.083,.019,ink,5);
      }else{
        for(let i=0;i<8;i++)m.group(0,0,0,0,()=>m.box(0,.306,d*.051,.082,.059,.017,pearl),1,0,tau*i/8);
        m.ellipsoid(0,0,d*.047,.211,.209,.018,ink,14,5);
        m.group(0,0,d*.066,d>0?0:Math.PI,()=>badge(m,0,0,0,.123,gold,5));
      }
    }
  },1,-.36);
}
function food(m,grain){
  const c=grain?0xc39053:0x7f4541;
  m.lathe([[0,0,0,teak],[.029,.221,.221,c],[.18,.28,.28,c],[.314,.245,.245,c],
    [.382,.281,.281,jute],[.387,.241,.241,jute],[.301,.212,.212,teak],[.276,0,0,teak]],12,true);
  for(let i=0;i<3;i++)hoop(m,0,.291+i*.026,0,.253,.017,i===1?teak:jute,12);
  if(grain){
    for(let j=0;j<62;j++){
      const a=j*2.409,r=.218*Math.sqrt(j/62);
      bead(m,r*Math.sin(a),.414-r*.211,r*Math.cos(a),.035,[gold,0xf49b36,jute][j%3]);
    }
    for(let i=0;i<6;i++)m.group(.041*(i%2?1:-1),.067+i*.033,.261,0,()=>
      m.ellipsoid(0,0,0,.032,.053,.018,jute,6,4),1,0,i%2?-.656:.656);
  }else{
    m.group(0,.277,0,0,()=>baitArt(m,'hunter_bait'),.546);
    m.curve([[.093,.407,.07,.031,0xcf6549],[.14,.471,.184,.033],
      [.113,.318,.281,.03],[.165,.253,.311,.027],[.214,.23,.281,.024]],7);
  }
}
function lamp(m){
  m.lathe([[0,0,0,brass],[.022,.172,.141,gold],[.129,.124,.103,brass],
    [.167,.231,.144,amber],[.293,.31,.211,gold],[.336,.146,.124,brass],
    [.34,0,0,teak]],14,true);
  m.sweep([[.211,.235,0,.112,amber],[.394,.264,0,.069,gold],[.551,.396,0,.047,brass]],9);
  loop(m,-.316,.305,0,.127,.112,.023,gold,15);
  m.ellipsoid(0,.347,0,.174,.074,.141,amber,11,6);
  bead(m,0,.428,0,.041,sky);badge(m,0,.254,.21,.091,pearl,6);
  m.curve([[.549,.401,0,.023,teak],[.531,.51,0,.043,sky],[.603,.631,.01,.025],
    [.512,.731,.012,.008,pearl]],6);
}
export function campItem(m,id){
  switch(id){
    case 'pistol_shrimp_shell':shrimpShell(m);break;
    case 'polished_mandai_garnet':jewel(m,0xaa0734,9,.833);break;
    case 'upgrade_stone':
      jewel(m,0x4f35bd,6);
      for(let i=0;i<5;i++)m.group(0,.362,0,tau*i/5,()=>{
        m.rod(0,.063,.421,0,.113,.461,.027,brass);
        badge(m,0,.031,.459,.081,gold,5);
      });
      break;
    case 'moonstone':
      m.ellipsoid(0,.219,0,.361,.212,.284,0x9db9f8,14,8);
      m.ellipsoid(0,.279,0,.319,.173,.231,0xc3e6fc,14,7);
      badge(m,-.16,.34,.186,.113,pearl);
      break;
    case 'molten_glass':
      m.group(0,.299,0,0,()=>{
        m.rod(-.611,0,0,.076,0,0,.043,steel,9);
        m.ellipsoid(.137,0,0,.268,.159,.157,0xff7c16,13,7);
        m.ellipsoid(.17,.03,.049,.186,.137,.126,0xffc224,10,6);
        for(let i=0;i<4;i++)m.rod(-.62+i*.051,0,0,-.581+i*.051,0,0,.061,wood,9);
        badge(m,.127,.061,.164,.044,pearl);
      },1,0,-.311);
      break;
    case 'glass_orb':orb(m);break;
    case 'lantern':wickLamp(m,0x8b3122,0xffde54);break;
    case 'birds_nest':nest(m);break;
    case 'mark_of_grace':
      quills(m,id,pearl);
      m.rod(0,.297,-.063,0,.287,.106,.166,gold,14);
      badge(m,0,.287,.116,.118,jade,4);break;
    case 'arrow_shaft':
      for(let j=0;j<7;j++){
        const x=j?.061*Math.sin(tau*j/6):0,z=j?.061*Math.cos(tau*j/6):0;
        m.rod(x,.11+.041*(j%3),z,x,.91+.039*(j%3),z,.027,j%2?jute:wood,7);
      }
      for(const y of [.29,.781])for(let j=0;j<3;j++)hoop(m,0,y+j*.021,0,.087,.013,teak,10);
      break;
    case 'barbed_hooks':
      for(let i=0;i<3;i++)m.group((i-1)*.206,.759-i*.066,.021*i,-.416*i,
        ()=>hook(m,0,0,0,2.24,2));break;
    case 'phoenix_ember':
      m.ellipsoid(0,.236,0,.261,.232,.224,0xac3017,10,6);
      for(let i=0;i<5;i++)m.group(0,.171,0,tau*i/5,()=>{
        m.sweep([[0,0,.124,.116,red],[.102,.181,.17,.088,amber],
          [.137,.386,.104,.064,gold],[.029,.46+.073*(i%3),0,.006]],7);
      });
      badge(m,0,.237,.224,.096,gold);break;
    case 'casino_chip':token(m,false);break;
    case 'pest_token':token(m,true);break;
    case 'kampong_feed':case 'hunter_bait':food(m,id==='kampong_feed');break;
    case 'forager_lamp':lamp(m);break;
    case 'codex_quill':
      m.lathe([[0,0,0,ink],[.034,.193,.193,ink],[.191,.181,.181,grape],
        [.233,.087,.087,gold],[.303,.077,.077,ink],[.326,.097,.097,gold],[.327,0,0,ink]],10);
      m.group(0,.261,0,0,()=>quills(m,id,0x5092c3),.816,0,-.537);
      badge(m,0,.126,.18,.069,gold);break;
  }
}
