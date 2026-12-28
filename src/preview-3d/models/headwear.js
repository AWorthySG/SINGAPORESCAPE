import { hairdo } from './locks.js';
import { fieldHat } from './fieldHat.js';
import { earGuard } from './armourDetail.js';
import { finish, surface, tailoring } from '../surfaces.js';
import {mitre,wrap} from './folds.js';
import {visor,ridge,crest,headband,enchanted} from './crests.js';
import {peakCap,forageCap,weave,bikeHelmet} from './workcaps.js';
import { hood,stetson } from './millinery.js';
import { badge, bead, brass, gleam, gold, ink, leather, pearl, sides, silver, steel, stroke } from './figure.js';

const leaf=0x6caa34, pale=0xd6f360, red=0xe12236, hair=0x412431, white=0xfff8e9;
const metal=0x4a5e83, shadow=0x2e233a, navy=0x102e48;
export function flower(m,x,y,z,r,c) {
  for (let i=0;i<5;i++) {
    const a=i*1.2566;
    m.ellipsoid(x+r*.59*Math.cos(a),y+r*.59*Math.sin(a),z,r*.45,r*.43,r*.26,c,7,4);
  }
  bead(m,x,y,z+.25*r,.35*r,gold);
}
export function leaves(m,x,y,z,size=1) {
  for (const d of sides) m.group(x,y,z,0,()=>{
    m.ellipsoid(0,.07,0,.047,.102,.029,d>0?leaf:pale,7,4);
    m.rod(0,0,.029,0,.105,.029,.006,0x356728,5);
  },size,0,.3+d*.84);
}
export function glasses(m,colour) {
  for(const d of sides){
    m.group(d*.148,1.062,.343,d*.37,()=>{
      const rim=[];
      for(let i=0;i<=32;i++){
        const a=i*Math.PI/16;
        rim.push([.109*Math.sin(a),.101*Math.cos(a),.003*Math.cos(2*a),.0125,colour]);
      }
      m.sweep(rim,8);
      m.curve([[d*.108,.003,0,.013,colour],[d*.17,.009,-.064,.011],
        [d*.246,.003,-.178,.011],[d*.286,-.018,-.243,.009],
        [d*.323,-.036,-.315,.007]],7);
      m.ellipsoid(d*.107,.004,-.003,.017,.02,.015,colour,9,6);
      m.ellipsoid(d*.11,.005,.011,.007,.007,.004,gold,8,4);
      // Let the eyes show through the frames even against a bright sky.
      m.curve([[-.084,.029,.005,0,white],[-.073,.055,.008,.0045],
        [-.049,.075,.009,.005],[-.034,.082,.009,0]],5);
      m.curve([[.044,-.098,.011,0,gleam],[.067,-.08,.012,.003],
        [.079,-.064,.012,0]],5);
    });
  }
  m.curve([[-.048,1.062,.382,.012,colour],[0,1.076,.39,.011],[.048,1.062,.382,.012]],8);
}

function helm(m,id,hat,cloth,edge) {
  const plume=id==='gladiator'||id==='lancer';
  const bronze=id==='gladiator'||id==='berserker',ruby=id==='halberdier'||id==='samurai';
  const shell=id==='halberdier'?0x992741:ruby?cloth:bronze?0xe68c21:steel;
  const rim=bronze?gold:ruby?edge:silver;
  const shade=ruby?0x601431:bronze?brass:metal;
  m.lathe([[1.247,.367,.343,shade,0,-.078],[1.286,.395,.362,rim,0,-.074],
    [1.342,.382,.346,shell,0,-.054],[1.477,.314,.269,shell],[1.561,.169,.166,shell],[1.59,0,0]],24,true);
  if (hat!=='horns') for(const d of sides)earGuard(m,d,shell,rim,shade,hat==='kabuto');
  if(hat==='visor'||plume)visor(m,id);
  if(hat==='helm')ridge(m,id);
  if(plume)crest(m,id);
  if(hat==='horns')headband(m,id);
  if (hat==='horns'||hat==='kabuto') {
    for (const d of sides) {
      const horn=hat==='horns';
      if (horn) {
        m.curve([[.279*d,1.372,0,.107,0xd49458],[.439*d,1.391,0,.082,pearl],
          [.526*d,1.48,0,.068,pearl],[.514*d,1.582,0,.049,pearl],[.473*d,1.687,0,0]],10);
      } else {
        m.curve([[0,1.484,.316,.068,gold],[.158*d,1.504,.307,.06,gold],
          [.263*d,1.587,.293,.051,gold],[.296*d,1.694,.275,.032,gold],[.273*d,1.803,.267,0]],10);
        m.curve([[0,1.496,.381,.011,gleam],[.144*d,1.518,.363,.012,gleam],
          [.243*d,1.59,.344,.008,gleam],[.29*d,1.732,.3,0]],5);
      }
    }
    badge(m,0,1.421,.347,.084,gold);
    if(hat==='kabuto')bead(m,0,1.465,.371,.04,brass);
  }
}

function cap(m,id,hat,dark,main,edge) {
  if(hat==='officer')return peakCap(m,id,dark,main,edge);
  if(hat==='beret')return forageCap(m);
  if(hat==='cycle')return bikeHelmet(m,dark,main,edge);
  const conical=hat==='conical', boonie=hat==='boonie';
  const woven=hat==='straw'||conical,wide=boonie||woven||hat==='western';
  const industrial=hat==='hardhat'||hat==='rescue';
  const colour=woven?0xe9a24b:hat==='western'?0x934021:industrial?gold:
    id==='wildlife_rescuer'?0xecc16d:main;
  const brim=woven?brass:industrial?0xdf7017:dark;
  const radius=wide?.562:industrial?.435:.375;
  const depth=wide?.522:industrial?.391:.355;
  if (boonie)fieldHat(m,dark,main,edge);
  else if (hat==='western')surface(m,finish.leather,()=>stetson(m),tailoring);
  else m.lathe([[1.264,.29,.283,brim,0,-.082],[1.28,radius,depth,brim,0,-.069],
    [1.313,radius,depth,colour,0,-.069],[1.36,conical?.411:.376,conical?.375:.341,colour,0,-.044],
    [1.39,.35,.318,conical?0xfdbb58:colour],
    [1.424,conical?.299:.351,conical?.283:.311,colour],
    [1.553,conical?.123:.268,conical?.115:.24,colour],
    [1.612,0,0]],24,true);
  if (!conical && !industrial && !wide) {
    m.ellipsoid(0,1.34,.309,.317,.035,.231,brim,16,5);
    m.ellipsoid(0,1.351,.314,.317,.031,.222,edge,16,5);
  }
  if (woven) {
    weave(m,conical);
  } else if (industrial) {
    for (let i=-1;i<=1;i++) m.group(0,1.373,0,i*.645,()=>{
      m.ellipsoid(0,0,0,.039,.261,.35,0xfb9a17,11,7);
    });
    m.block(0,1.46,.322,.154,.164,.052,brim);
    badge(m,0,1.463,.357,.056,gleam);
  } else if (id==='grab_driver') {
    m.ellipsoid(0,1.502,.32,.076,.076,.028,gold);
    m.tri([-.071,1.476,.343],[0,1.369,.359],[.071,1.476,.343],gold);
    bead(m,0,1.509,.342,.04,0x065957);
    bead(m,-.009,1.518,.368,.017,0x7efbd3);
  } else if (id==='wildlife_rescuer') {
    for (const d of [-1,0,1]) bead(m,d*.043,1.509-Math.abs(d)*.028,.317,.021,ink);
    bead(m,0,1.433,.323,.036,ink);
  } else if (hat==='western') {
    m.ellipsoid(0,1.437,.325,.067,.076,.023,edge);
    badge(m,0,1.445,.352,.06,gold,5);
  }
  if (boonie||id==='durian_seller') leaves(m,-.272,1.415,.317,1.03);
}

export function headwear(m,id,[dark,main,edge,hat]) {
  if (['kabuto','helm','plume','horns','visor'].includes(hat)) return surface(m,finish.metal,()=>helm(m,id,hat,main,edge),tailoring);
  if (['officer','cap','straw','conical','hardhat','rescue','boonie','cycle','western','beret','marshal'].includes(hat))
    return cap(m,id,hat,dark,main,edge);
  if (hat==='hood') {
    hood(m,id,dark,main,edge);
  }
  if (hat==='wizard'||hat==='witch') {
    const d=hat==='wizard'?1:-1;
    m.group(0,1.366,0,0,()=>enchanted(m,hat==='witch',main,dark),1,0,-.067*d);
  }
  if (hat==='mitre') mitre(m);
  if (hat==='fez') {
    m.lathe([[1.305,.315,.309,brass,0,-.028],[1.34,.337,.321,gold,0,-.024],
      [1.402,.314,.31,main,0,-.022],[1.523,.237,.259,gold],
      [1.545,.231,.252,main],[1.673,.092,.085,main],[1.688,0,0]],20,true);
    bead(m,0,1.683,0,.059,gold);
  }
  if (hat==='turban') wrap(m,dark,main,edge);
  if (hat==='ribbon'||hat==='chef') {
    m.lathe([[1.257,.366,.336,dark,0,-.068],[1.276,.384,.355,red,0,-.065],
      [1.355,.356,.334,0xff524f,0,-.053],[1.379,.328,.311,red,0,-.043],
      [1.387,.259,.231]],26,true,true);
    bead(m,-.362,1.291,.028,.09,red);
    for(const d of sides){
      m.curve([[-.356,1.285,.025,.041,0x9b193a],[-.448,1.297+.049*d,-.021,.074,red],
        [-.522,1.315+.105*d,-.077,.051,red],[-.559,1.319+.133*d,-.112,0]],9);
      m.rod(-.413,1.291+.038*d,.059,-.509,1.315+.098*d,-.017,.009,0xff7e67,5);
    }
    if (hat==='chef') m.group(.137,1.453,-.024,0,()=>{
      m.frustum(0,.058,0,.155,.185,.142,white);
      for (const i of [-1,0,1]) m.ellipsoid(i*.106,.156-.019*Math.abs(i),0,.102,.126,.139,white,10,6);
    },1,0,-.194);
  }
  if (hat==='wreath') {
    m.ellipsoid(0,1.059,-.232,.469,.441,.268,hair,20,11);
    for(let j=-5;j<=5;j++){
      const a=.288*j,x=Math.sin(a),z=Math.cos(a),t=Math.abs(j)/5;
      const c=j%2?0x6e351d:0x602b20;
      m.curve([[.242*x,1.391,-.149*z-.023,.084,hair],[.388*x,1.159,-.336*z-.088,.111,c],
        [.421*x,.867,-.359*z-.084,.112,c],[.446*x,.55,-.397*z-.073,.092,c],
        [.49*x,.391-.065*t,-.417*z-.052,.062,hair],[.525*x,.33-.09*t,-.403*z-.071,0]],8);
      m.curve([[.45*x,1.171,-.42*z-.088,.003,0x964e2b],[.493*x,1.032,-.45*z-.084,.016,0x964e2b],
        [.557*x,.697,-.486*z-.081,0]],5);
    }
    for(const d of sides) {
      leaves(m,d*.302,1.327,.167,.875);
      leaves(m,d*.17,1.422,.154,.712);
    }
    for(let i=-3;i<=3;i++)m.group(i*.111,1.493-i*i*.015,.202-Math.abs(i)*.019,i*.271,()=>{
      flower(m,0,0,0,i?.099:.111,[white,0xffab33,0xf44175,white][Math.abs(i)]);
    },1,-.197);
  }
  if (hat==='flower'||hat==='daisy') {
    leaves(m,.232,1.368,.156,.78);
    flower(m,.247,1.386,.213,.13,hat==='flower'?0xff4789:white);
  }
  if (hat==='tricorn') {
    m.ellipsoid(0,1.397,-.053,.401,.222,.373,navy);
    const points=[[-.5,1.47,.087],[-.342,1.437,.296],[0,1.635,.376],[.342,1.437,.296],[.5,1.47,.087]];
    for (let i=1;i<points.length;i++) {
      const a=points[i-1],b=points[i],low=([x,,z])=>[x*.81,1.323,z*.963];
      m.quad(low(a),low(b),b,a,navy);
      m.rod(...a,...b,.028,gold);
    }
    headband(m,id);
    badge(m,0,1.491,.382,.058,gold);
  }
  if (hat==='circlet') {
    m.lathe([[1.27,.343,.321,brass,0,-.065],[1.285,.361,.334,gold,0,-.067],[1.344,.333,.302,gleam,0,-.061],[1.365,.324,.296]],24);
    headband(m,id);
  }
  if (hat==='sunglasses') for (const d of sides) {
    m.group(d*.133,1.393,.216,d*.324,()=>{
      m.block(0,0,0,.232,.135,.049,ink,.023);
      m.block(0,0,.028,.186,.097,.018,0x1c7395,.009);
      m.rod(-.07,-.027,.041,0,.034,.041,.009,0x9effff);
    },1,-.44);
  }
  if (hat==='visorCap') {
    m.ellipsoid(0,1.393,-.031,.353,.159,.307,0x80a81c,16,7);
    m.ellipsoid(0,1.364,.287,.322,.042,.212,0xbfe437,16,5);
    leaves(m,.214,1.418,.201,.72);
  }
  if (id==='tuition_teacher') {
    glasses(m,ink);
    m.group(.272,1.305,.087,0,()=>{
      m.frustum(0,-.009,0,.036,.037,.301,0xee8917,6);
      m.rod(-.014,-.137,.029,-.014,.094,.03,.008,gleam,5);
      m.frustum(0,.154,0,.04,.041,.067,0xf04e71,12);
      m.frustum(0,.112,0,.042,.042,.039,silver,12);
      for(const y of [.1,.123])m.frustum(0,y,0,.043,.043,.006,steel,12);
      m.frustum(0,-.181,0,.008,.035,.049,pearl,6);
    },1,0,-.424);
  }
  if (id==='kopitiam_barista') glasses(m,leather);
  hairdo(m,id,hat,edge);
}
