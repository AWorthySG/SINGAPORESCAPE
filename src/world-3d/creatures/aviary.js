import {talons,mantle as back} from './primaries.js';
import {vane} from './detail.js';
import {batikSunbird,koel} from './song.js';
import {feathers,wingSet,tailFan,headMark} from './plumage.js';
// Tucked coverts, long primaries and the tail are separate from the breast.
// Walking species can raise their wings without lifting off the floor.
import { eye, cheek, swoop, shade, pearl, dark, gold, sides } from './shapes.js';
import { blossom, leaf } from '../field/details.js';
import { bead } from '../../preview-3d/models/figure.js';

const obsidian=0x40354f;
function plume(m,x,y,z,a,b,length,w,c,tip,eyeSpot=false) {
  m.group(x,y,z,0,()=>{
    m.ellipsoid(0,length*.494,0,w,length*.527,w*.464,c,8,4);
    m.rod(0,.021,.013,0,length*.786,.023,.012,tip,5);
    m.ellipsoid(0,length*.834,.02,w*.761,length*.154,w*.377,tip,7,4);
    if (eyeSpot) {
      m.ellipsoid(0,length*.833,.039,w*.485,length*.111,.025,0xf0c22c,7,4);
      for (const d of sides) {
        m.ellipsoid(0,length*.842,.043*d,w*.31,length*.071,.028,0x124b86,7,4);
        bead(m,.006,length*.856,.066*d,.017,0x8ce4e9);
      }
    }
  },1,b,a);
}

function fannedTail(m,key,y,hit,t) {
  const fancy=key.includes('peafowl');
  const tilt=-.26+.062*Math.sin(t*3)-hit*.47;
  m.group(0,y,-.2,0,()=>{
    for (let i=-6;i<=6;i++) {
      const col=fancy?0x289e94:0xd66736;
      plume(m,0,0,-.056+.004*i*i,i*.218,0,.753+.087*Math.cos(i*.46),.119,
        i%2?col:shade(col,.759),fancy?0x71bd42:0xffb52e,true);
    }
  },1,tilt);
}

export function avian(m,p) {
  const {key,t,hit,step}=p;
  if(key==='batik_sunbird')return batikSunbird(m,p);
  if(key==='asian_koel')return koel(m,p);
  const owl=/_owl|owlet|screech/.test(key),long=/stork|heron|crane|cassowary/.test(key);
  const fan=/peafowl|argus/.test(key),swift=/tern|petrel|eagle|kite|sunbird|firebird|garuda/.test(key);
  const hen=/junglefowl|phoenix|firebird|garuda/.test(key);
  const sun=key.includes('sunbird'),eagle=/eagle|garuda|kite/.test(key);
  const duck=key==='ducks',cassowary=key.includes("cassowary");
  const tuft=hen&&key!=='red_junglefowl'||fan||owl||cassowary;
  const color=p.art==='galecrest_tern'?[0x5666aa,0x9280d1,0xffecd9,0x9dabe3,0x219fbe,0xd47434]:feathers[key];
  const snow=/heron|stork|eagle|tern/.test(key);
  const mantle=color?color[0]:key==='great_argus'?0xac5630:key==='sentosa_peafowl'?0x1574af:
    key==='phoenix_chick'?0xf47a2b:key==='javan_myna'?0x4b425d:p.c;
  const head=color?color[1]:owl?shade(mantle,1.126):snow?0xfff3de:cassowary?0x308cd7:mantle;
  const belly=p.belly??color?.[2]??(sun?gold:fan?shade(mantle,1.31):pearl);
  const wing=p.plume??color?.[3]??(snow?0x475176:fan?0x148275:shade(mantle,.74));
  const h=(long?.493:swift?.576:.32)+Math.abs(step)*.046-.042*hit+(swift?.084*Math.sin(t*6):0);
  const reach=.134*hit;
  const stretch=p.windup?.058:0;
  const tip=color?color[4]:hen||fan?gold:snow?0x8ebef4:shade(wing,1.55);
  const bill=long&&!cassowary?.381:sun?.278:eagle?.176:duck?.164:.101;
  if (fan) fannedTail(m,key,h-.142,hit,t);
  else if(!tailFan(m,p,h))for (let i=-1;i<=1;i++) plume(m,i*.054,h-.053,-.168,.176*i,-(hen?.867:1.744),hen?.437:swift?.479:.328,.077,hen?0xd3412a:wing,tip);
  m.ellipsoid(0,h,-.021,.243,.238,.319,mantle,11,6);
  back(m,h,.243,.238,.319,mantle,shade(mantle,1.089));
  m.ellipsoid(0,h-.059,.118,.186,.181,.212,belly,10,6);
  for (const d of sides) {
    const stride=d*step;
    const foot=swift?h-.217:.049+Math.max(0,stride)*.121;
    const z=.022+stride*.106;
    const leg=color?color[5]:long&&!eagle?0xd25e58:gold;
    if(!m.coarse){
      talons(m,d,h,foot,z,leg,swift);
      continue;
    }
    m.rod(.094*d,h-.095,-.012,.094*d,foot,z,.027,leg,6);
    for (const n of sides) m.rod(.094*d,foot,z,.094*d+.031*n,foot-.014,z+.098,.026,leg,5);
  }
  wingSet(m,p,h,swift,wing,tip);
  if(key==='crimson_sunbird'||key==='chinaberry_finch'){
    m.group(0,h-.229,.094,0,()=>{
      m.rod(-.201,0,0,.198,.013,0,.018,0x7f5624,6);
      leaf(m,.039,0,0,1.23,.211,0x70ad27,.266);
      if(sun)blossom(m,-.094,.01,.056,.104,0xf25877,gold);
      else for(let i=0;i<3;i++)bead(m,-.082-.044*i,.022,.016,.048,i===1?gold:0xe4452b);
    });
  }
  if(!m.coarse)for(let i=-2;i<=2;i++){
    const d=i*.059;
    const tint=owl?shade(wing,1.314):shade(belly,.81);
    m.curve([[d-.035,h-.107,.289-i*i*.013,.011,tint],[d,h-.144,.302-i*i*.017,.016],
      [d+.034,h-.114,.293-i*i*.013,.006]],5);
  }
  if(key==='rock_pigeon'||key==='kingcup_sunbird'){
    for(const d of sides)for(let j=0;j<3;j++){
      const c=key==='rock_pigeon'?(j===1?0x9447b0:0x40ae82):belly;
      m.ellipsoid(.061*d*j,h+.047+.018*j,.295-.034*j,.063,.054,.038,c,8,5);
    }
  }
  if(owl)for(let i=-1;i<=1;i++) m.ellipsoid(i*.073,h-.118,.301-i*i*.02,.021,.052,.014,wing,7,4);
  const height=h+(long?.407:fan?.344:owl?.227:.193)+stretch-hit*(long?.218:.131);
  const z=(owl?.12:fan||long?.226:.201)+reach;
  const neckColor=fan?mantle:head;
  if (fan||long) {
    m.curve([[0,h,.128,.117,mantle],[0,h+.17,.211,.123,neckColor],
      [0,h+.212+.13*stretch,.157,.096,neckColor],[0,height-.091,z-.074,.074,neckColor],
      [0,height,z,.098,neckColor]],10);
    m.ellipsoid(0,h+.136,.181,.129,.224,.126,neckColor,9,6);
    if (cassowary) for (const d of sides) m.ellipsoid(.069*d,h+.169,.292,.049,.096,.046,0xdf3352,8,5);
  }
  const r=owl?.284:long||fan?.163:.204;
  m.group(0,height,z,.062*Math.sin(t*2.358),()=>{
    m.ellipsoid(0,0,0,r,r*.923,r*.933,head,12,7);
    for (const d of sides) {
      if (owl) {
        m.ellipsoid(.101*d,.004,.159,.153,.182,.122,pearl,10,5);
        m.ellipsoid(.103*d,.018,.243,.086,.101,.043,gold,9,6);
        eye(m,.104*d,.025,.274,.067);
        if (key==='celadon_screech'||key==='watchtower_owl') m.rod(.005*d,.081,.281,.216*d,.157,.163,.034,wing,6);
        else m.ellipsoid(.247*d,.026,-.045,.072,.106,.111,belly,8,5);
        if (key.includes("screech")||key==="watchtower_owl") plume(m,.146*d,.108,-.014,-.719*d,-.218,.204,.077,head,tip);
      } else {
        if (snow||fan) m.ellipsoid(r*.526*d,.019,r*.687,r*.373,.074,.044,fan?pearl:0xf6c5a5,8,4);
        eye(m,r*.502*d,.024,r*.892,fan?.032:.038,eagle||hen);
        if(/plover|pitta/.test(key))bead(m,d*r*.478,.041,r*.892+.031,.015,pearl);
        cheek(m,r*.692*d,-.034,r*.668,.037);
      }
    }
    headMark(m,key);
    if(!m.coarse)for(const d of sides)m.group(d*r*.744,-.037,-r*.415,2.143*d,()=>{
      for(let j=0;j<4;j++)vane(m,.034*(j-1.5),.059-.023*j,.018,
        .043,r*.399,head,shade(head,1.188),.21*d,-.031);
    });
    if(p.art==='galecrest_tern'||key==='grey_heron'||key==='house_crow'||key==='garuda_fledgling'){
      for(let j=-1;j<=1;j++)m.curve([[.04*j,r*.66,.056,.042,head],
        [.072*j,r*.994,-.06,.046,wing],[.091*j,r*1.194,-.169,.032,tip],
        [.092*j,r*1.01,-.291+Math.abs(j)*.053,.004]],6);
    }
    const face=owl?.25:r*.876;
    if(/myna|crow/.test(key)){
      const bill=key==='house_crow'?0x3a384d:gold;
      m.ellipsoid(0,-.03,face+.017,.071,.051,.064,0x6f2443,8,5);
      for(const d of sides)m.group(0,-.034+d*.032,face,0,()=>{
        m.sweep([[0,0,-.017,.056,bill],[0,0,.06,.042],[0,-.009,.116,.003]],8);
      },1,-d*(.244+.37*hit));
    }else if (sun||eagle) {
      swoop(m,[[0,-.019,face],[0,0,face+.078],[0,-.041,face+bill*.863],[0,-.089,face+bill]],sun?.025:.062,sun||key==='white_bellied_sea_eagle'?obsidian:gold);
    } else {
      const w=duck?.1:long?.052:.061;
      m.group(0,-.036,face+.473*bill,0,()=>{
        if (duck) m.ellipsoid(0,0,0,w,.032,bill*.723,gold,8,5);
        else m.frustum(0,0,0,w,.005,bill+.022,owl?0xd77e19:key==='rock_pigeon'?dark:gold,7);
      },1,owl?1.93:1.613);
    }
    if (cassowary) m.ellipsoid(0,.176,.028,.054,.094,.098,0xcc8a49,8,6);
    else if (tuft&&!owl) for (let i=-1;i<=1;i++) {
      const end=[i*.087,r*(fan?1.67:1.296),-.077-i*.041];
      m.rod(0,r*.731,0,...end,fan?.014:.043,fan?dark:0xeb4930,6);
      bead(m,...end,.039,fan?tip:gold);
    }
  },1,hit*.312,.076*Math.sin(t*3.274));
}
