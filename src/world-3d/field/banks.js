import {undergrowth} from './verge.js';
import {crag} from '../creatures/masonry.js';
import {finish as F,surface} from '../../preview-3d/surfaces.js';
import {mix} from '../../preview-3d/carpentry.js';
import {wood,teak,jute,cedar,slate,pearl,gold,red,jade,glass,rosette,blossom} from './details.js';

// The residents circle within .35 of the centre. Anchor the rod and the
// nets on the outer shelf. The distinctive plants and gear on this bank
// are part of the cached model and stay out of the moving fishing school.
const stone=0x807779,leaf=0x628835;
function rock(m,x,z,r,h,c=stone){
  surface(m,F.mineral,()=>crag(m,x,.007,z,r,h,.864*r,c,1.317+x*5.9));
}
function sprig(m,kind,x,y,z,scale,a=.137){
  surface(m,F.foliage,()=>m.group(x,y,z,a,()=>undergrowth[kind](m),scale));
}
function creel(m,x,z,lod){
  // A tapered split-cane basket with bound ribs and a bowed handle.
  m.group(x,.054,z,-.473,()=>{
    surface(m,F.cane,()=>{
      m.lathe([[0,.086,.066,teak],[.043,.113,.092,cedar],[.156,.109,.079,jute],
        [.178,.129,.097,wood],[.19,.126,.094,jute],[.19,.102,.073,teak],
        [.139,.095,.065,teak],[.132,0,0,teak]],lod?7:12,true);
      if(!lod)for(let j=0;j<8;j++){
        const a=j*Math.PI/4,dx=Math.sin(a),dz=Math.cos(a);
        m.rod(.096*dx,.018,.069*dz,.121*dx,.171,.09*dz,.007,jute,4);
      }
      m.curve([[-.124,.156,0,.011,wood],[-.121,.227,0,.011,jute],[0,.311,0,.013],
        [.117,.23,0,.011],[.121,.161,0,.012,wood]],5);
    });
  });
}
function reeds(m,x,z,lod,r=.67){
  if(!lod)return sprig(m,'reed',x,0,z,r);
  for(let i=-1;i<=1;i++){
    const u=.122*i;
    m.tri([x+u*.127,0,z],[x+u*.147+.029,.118,z-.02],[x+u,.464*r,z+.023],jade);
  }
}
function pontoon(m,lod,tint,industrial=false){
  m.group(-.456,0,-.119,-.339,()=>{
    surface(m,industrial?F.zinc:F.timber,()=>{
      m.box(0,.031,0,.286,.11,.631,industrial?slate:teak);
      const n=lod?3:6;
      for(let j=0;j<n;j++)m.box(0,.099,(j+.5-n*.5)*.626/n,.315,.058,.625/n-.007,
        industrial?(j%2?gold:0x363749):j%2?cedar:wood);
      // A cleat and a short mooring pin.
      m.frustum(-.029,.192,.203,.062,.053,.124,tint,7);
      m.rod(-.107,.252,.203,.046,.252,.203,.028,tint,7);
      if(!lod)for(let j=0;j<3;j++)m.frustum(-.029,.155+.025*j,.203,.071,.068,.023,jute,8);
    });
    m.box(-.012,.174,-.193,.202,.126,.177,tint);
    m.box(-.012,.246,-.193,.216,.049,.189,pearl);
    m.box(-.012,.242,-.091,.037,.066,.024,teak);
  });
}
function branch(m,x,z,r,c,lod){
  surface(m,F.glaze,()=>m.group(x,.016,z,.29,()=>{
    for(let j=-1;j<2;j++){
      const h=.289-.076*j*j,s=j*.096;
      m.sweep([[0,0,0,.055,c],[s*.676,h*.418,s*.322,.028,c],
        [s,h*.856,-.024,.021,mix(c,pearl,.37)],[s,h,-.031,.009,pearl]],6,true);
      if(!lod)for(const d of [-1,1]){
        const tone=mix(c,pearl,d<0?.123:.49);
        m.sweep([[s*.812,h*.579,0,.016,c],[s+.043*d,h*.698,.016,.017,tone],
          [s+.061*d,h+.017*d,.021,.006,pearl]],5,true);
      }
    }
  },r));
}

export function banks(m,art,lod){
  const base=()=>rock(m,-.462,-.146,.141,.09);
  const lily=(x,z,k=1)=>sprig(m,'lily_flower',x,.023,z,k);
  switch(art){
    case 'kampong_pond':
      base();creel(m,-.499,-.005,lod);lily(.293,-.369,.813);break;
    case 'macritchie_reservoir':
      base();rock(m,-.319,-.341,.127,.114,0x544944);
      rosette(m,-.336,.079,-.367,.263,leaf,lod?4:7,.931);
      if(!lod)sprig(m,'flower_white',-.491,.076,-.146,.694);
      sprig(m,'lily_pad',.261,.02,.331,.541);break;
    case 'ubin_quarry':
      base();rock(m,-.351,-.327,.176,.194);
      rock(m,-.214,-.456,.126,.305,0x6e6765);
      rock(m,-.046,-.483,.121,.102,0xb58b5d);
      if(!lod)sprig(m,'tuft',-.236,.17,-.374,1.18);break;
    case 'ubin_coast':
      rock(m,-.475,.098,.117,.081);creel(m,-.466,.097,lod);
      if(!lod)reeds(m,.257,-.421,lod,.497);
      break;
    case 'marina_reservoir':pontoon(m,lod,0x237f89);break;
    case 'marina_coast':pontoon(m,lod,0x3b7092);break;
    case 'coney_pond':
      base();reeds(m,-.409,-.269,lod,.813);reeds(m,-.147,-.448,lod,.647);
      sprig(m,'lily_pad',.303,.022,-.313,.617);break;
    case 'coney_coast':
      rock(m,-.431,-.146,.18,.09,0xe3a66d);
      rock(m,-.316,-.328,.123,.071,0xf6cc97);
      m.group(-.303,.096,-.321,.416,()=>undergrowth.shell(m),.847,-.735);
      if(!lod)sprig(m,'tuft',-.53,.067,-.061,.742);break;
    case 'gardens_lakes':
      base();lily(-.368,-.28,.986);lily(.08,-.477,.728);
      if(!lod)lily(.256,.342,.48);break;
    case 'kranji_reservoir':
      base();reeds(m,-.247,-.378,lod,.796);creel(m,-.472,.002,lod);
      break;
    case 'punggol_waterway':
      pontoon(m,lod,0xbf5240);reeds(m,-.131,-.476,lod,.655);break;
    case 'mandai_streams':
      base();rock(m,-.246,-.387,.167,.15,0x73784b);
      rosette(m,-.332,.122,-.346,.273,0x277e48,lod?4:8,.842);
      if(!lod)blossom(m,-.302,.197,-.386,.099,red);
      break;
    case 'sungei_buloh':
      for(const d of [-1,1]){
        rock(m,d*.427,-.184,.137,.063,0x6a573f);
        reeds(m,d*.264,-.373,lod,d>0?.606:.488);
      }break;
    case 'sentosa_coast':
      rock(m,-.441,-.17,.156,.082,0xf2c688);
      branch(m,-.321,-.338,.849,0xe85161,lod);
      if(!lod)branch(m,-.186,-.432,.634,0xf8a22b,lod);break;
    case 'changi_coast':
      pontoon(m,lod,wood);creel(m,-.156,-.448,lod);
      m.frustum(-.156,.026,-.448,.094,.1,.109,wood,8);
      break;
    case 'hantu_lagoon':
      base();branch(m,-.344,-.341,1.28,0x9c509d,lod);
      branch(m,-.185,-.442,.771,0xff7765,lod);break;
    case 'southern_islands':
      rock(m,-.416,-.092,.142,.091,0x478284);
      branch(m,-.446,-.069,1.1,0xed5550,lod);
      branch(m,-.378,-.254,.791,0x854678,lod);break;
    case 'tuas_harbour':pontoon(m,lod,slate,true);break;
    case 'shadow_pools':
      for(let i=-1;i<=1;i++)m.group(-.437+.041*i*i,0,.129*i,.413,()=>{
        m.lathe([[0,.071,.071,0x37214d],[.167-i*i*.024,.076,.071,0x7b4799],
          [.329-i*i*.081,.007,.007,glass]],5);
      },1,.104,.27+.311*i);
      break;
  }
}
