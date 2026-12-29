import { bead, badge, gold, gleam, ink, brass, leather, loop, pearl, sides, silver, steel } from '../../preview-3d/models/figure.js';
import { leaves, flower } from '../../preview-3d/models/headwear.js';
import {cane,goods} from './wares.js';
import { encounterProp } from './meeting.js';
import { speciality } from './streetVendors.js';
import { keepsake } from './keepsakes.js';
import { shade } from '../creatures/shapes.js';
import { finish,surface } from '../../preview-3d/surfaces.js';

const scarlet=0xd93d31,leaf=0x608f35,sea=0x20789b,clay=0xb25b3e,reed=0xd99548,white=0xfff7e6;
export function woven(m,r=.265) {
  if(!m.coarse)return cane(m,r);
  m.frustum(0,0,0,r*.78,r,.186,reed,12);
  for (let i=0;i<12;i++) {
    const a=i*.524;
    m.rod(r*.79*Math.sin(a),-.083,r*.79*Math.cos(a),r*Math.sin(a),.104,r*Math.cos(a),.014,brass,4);
  }
  for (const y of [-.063,0,.09]) {
    const w=r*(.915+y*1.26);
    m.frustum(0,y,0,w,w,.022,0xffce73,12);
  }
}
function jug(m,c) {
  m.lathe([[-.144,.089,.089,ink],[-.116,.102,.102,pearl],[-.01,.169,.169,c],
    [.023,.172,.172,white],[.086,.131,.131,c],[.102,.071,.071,white],
    [.167,.064,.064,c],[.181,.086,.086,c],[.196,.087,.087,ink],[.195,0,0]],12,true);
  flower(m,0,.034,.167,.066,c);
}
function jugful(m,k) {
  if (k==='pots') {
    for (let i=0;i<3;i++) m.frustum(0,.079*i,0,.109,.152,.101,i===1?brass:clay,11);
    return;
  }
  if (k==='pot'||k==='soup'||k==='mee'||k==='wok'||k==='latex'||k==='coffee') {
    const cooking=k==='pot'||k==='wok'||k==='coffee';
    m.frustum(0,0,0,.126,.239,.166,cooking?ink:k==='latex'?silver:white,12);
    m.frustum(0,.092,0,.251,.249,.031,k==='mee'?scarlet:steel,12);
    m.frustum(0,.109,0,.222,.218,.015,k==='coffee'?leather:k==='latex'?pearl:0xea9832,11);
    if (k==='latex') loop(m,0,.098,0,.23,.171,.014,steel,14);
    else for (let i=0;i<8;i++) {
      const a=i*2.4,r=.074+.01*i;
      bead(m,r*Math.cos(a),.116,r*Math.sin(a),k==='coffee'?.042:.049,
        k==='coffee'?0x543226:[leaf,pearl,0xffc649,scarlet][i%4]);
    }
    if (cooking) m.rod(.207,.061,0,.478,.17,0,.037,leather,7);
    return;
  }
  if(k==='tea'){
    m.frustum(0,0,0,.166,.161,.274,0xa55528,11);
    for(const y of [-.119,.116])m.frustum(0,y,0,.173,.171,.032,gold,12);
    m.ellipsoid(0,.151,0,.156,.039,.155,brass,9,4);
    bead(m,0,.187,0,.034,gold);
    m.block(0,.009,.163,.159,.148,.018,pearl,.009);
    flower(m,0,.013,.174,.057,scarlet);
    return;
  }
  if (k==='tiffin'||k==='plates') {
    for (let i=0;i<4;i++) m.frustum(0,i*.058,0,.168,.188,.053,k==='plates'?i%2?white:silver:i%2?gold:reed,10);
    if (k==='tiffin') loop(m,0,.197,0,.104,.098,.019,ink,11);
    return;
  }
  jug(m,k==='jar'?0xa55ea9:k==='tea'?scarlet:sea);
}
function parcels(m,k,trim) {
  if (k==='timber') {
    for (let i=0;i<3;i++) {
      const z=[-.097,.104,0][i],y=i===2?.135:-.021;
      m.rod(-.252,y,z,.252,y,z,.101,leather,9);
      for (const d of sides) m.rod(d*.253,y,z,d*.267,y,z,.085,reed,9);
    }
    for (const d of sides) m.box(d*.149,.06,0,.044,.372,.391,brass);
  } else if (k==='bricks'||k==='beam'||k==='stool') {
    if (k==='bricks') {
      for (let i=0;i<2;i++) for (const d of sides)
        m.block(d*.127-(i?.041:0),-.056+.12*i,0,.243,.111,.213,i?scarlet:clay,.013);
    } else {
      surface(m,finish.wood,()=>m.block(0,0,0,.536,.153,.241,reed,.012));
      if(k==='beam'&&!m.coarse)for(const d of sides){
        m.group(d*.268,0,0,d*Math.PI*.5,()=>{
          for(let j=0;j<3;j++)loop(m,.021,-.004,.001,.027+j*.021,.013+j*.014,
            .003,j===1?0xbb7235:0xf2c06e,12);
        });
        m.rod(.184*d,-.059,.123,.244*d,-.059,.123,.005,0xbb7235,5);
      }
      for (let i=-3;i<=3;i++) m.box(i*.062,.037,.126,.009,i%2?.058:.079,.012,brass);
      if (k==='stool') for (const d of sides) for (const f of sides)
        m.rod(.176*d,-.064,.081*f,d*.211,-.311,.106*f,.022,leather,5);
    }
  } else if (k==='ingot') {
    m.lathe([[-.079,.308,.156,steel],[.061,.231,.107,silver],[.094,.214,.09,0xe5f7ff],[.094,0,0]],6);
    badge(m,0,.002,.136,.049,gold);
  } else {
    const base=k==='box'?leather:k==='chest'?steel:0xc37636;
    m.block(0,0,0,.476,.313,.281,base);
    m.block(0,.119,0,.488,.082,.293,shade(base,1.31),.014);
    for (const d of sides) m.box(d*.144,0,0,.04,.325,.299,k==='parcel'?pearl:brass);
    m.block(0,.039,.153,.121,.087,.015,k==='parcel'?white:gold,.006);
    if (k==='toolbox') for (const d of sides) {
      m.rod(.122*d,.117,.024,.154*d,.247,0,.035,steel);
      if(d<0)m.rod(.071*d,.261,0,.238*d,.238,0,.056,silver,6);
      else {
        m.rod(.093,.301,.007,.137,.235,.007,.029,silver,5);
        m.rod(.137,.235,.007,.209,.293,.007,.03,silver,5);
      }
    }
  }
}

function produce(m,k) {
  woven(m);
  if(k==='basket'){
    m.ellipsoid(0,.147,.021,.186,.196,.048,reed,12,7);
    for(let i=-1;i<2;i++)m.ellipsoid(.033*i,.156,.065,.111,.127,.038,i===0?steel:0x6581a6,10,5);
    return;
  }
  if (k==='pineapple') {
    m.ellipsoid(0,.184,0,.118,.15,.119,gold,10,6);
    for (let i=0;i<9;i++) {
      const a=i*.698;
      bead(m,.11*Math.sin(a),.18+(i%2)*.064,.11*Math.cos(a),.029,reed);
    }
    leaves(m,0,.286,0,1.07);
  } else if (k==='fish'||k==='net') {
    m.ellipsoid(0,.141,.074,.203,.096,.097,silver,9,5);
    m.ellipsoid(0,.191,.074,.169,.063,.081,sea,8,4);
    m.tri([-.154,.143,.104],[-.258,.241,.104],[-.249,.052,.104],sea);
    bead(m,.138,.168,.149,.023,ink);
  } else if (k==='salt'||k==='sago'||k==='flour') {
    m.ellipsoid(0,.092,0,.214,.08,.214,k==='salt'?0xddefff:pearl,11,5);
    badge(m,0,.021,.253,.062,k==='sago'?gold:sea);
  } else {
    for (let i=0;i<6;i++) {
      const x=.141*Math.sin(i*1.047),z=.141*Math.cos(i*1.047);
      if (k==='leaves'||k==='shoots') leaves(m,x,.103,z,i%2?.664:1.13);
      else if (k==='flowers') flower(m,x,.142+.056*(i%2),z,.082,i%2?0xff5e78:0xffca40);
      else if (k==='reeds') m.rod(x,.066,z,x*1.5,.344+.067*(i%3),z,.016,i%2?gold:leaf,5);
      else if (k==='cakes') m.block(x,.143,z,.131,.097,.117,i%2?gleam:reed,.011);
      else if (k==='parcels'||k==='satay') {
        m.block(x,.153,z,.102,.096,.091,leaf,.016);
        m.rod(x,.151,z,x+.082,.279,z,.013,reed,5);
      } else {
        bead(m,x,.139,z,.081,k==='buns'?white:k==='spices'&&i%2?gold:scarlet);
        if (k==='apples'||k==='seeds') leaves(m,x,.193,z,.374);
      }
    }
  }
}

const food=new Set('seeds basket pineapple fish net salt sago flour leaves shoots flowers reeds cakes parcels satay apples spices buns'.split(' '));
const boxes=new Set('box parcel beam timber bricks ingot chest stool toolbox'.split(' '));
const ware=new Set('wok coffee pot soup mee latex pots jar tea vase tiffin plates'.split(' '));
export function carries(trade) {
  return food.has(trade)||boxes.has(trade)||ware.has(trade)||
    ['smallPurse','bandage','notes','aid','sealed','collection','rice','binoculars','jars','tonic','cloak','wheel','cloth','batik','abacus','lights','cub','calf','ledger','board','letter','map'].includes(trade);
}
export function cargo(m,s) {
  if(goods(m,s)||encounterProp(m,s)||speciality(m,s)||keepsake(m,s))return;
  const {trade:k,cloth,trim}=s;
  if(s.id==='life_ah_huat'){
    m.ellipsoid(0,-.051,0,.317,.054,.22,silver,14,5);
    m.ellipsoid(0,-.031,0,.277,.047,.188,pearl,14,5);
    for(let j=0;j<2;j++){
      m.block(0,.057+j*.081,0,.296,.079,.173,0xffb729,.019);
      m.block(0,.08+j*.081,.001,.283,.045,.166,0xffdd65,.016);
    }
    return;
  }
  if (food.has(k)) return produce(m,k);
  if (ware.has(k)) return jugful(m,k);
  if (boxes.has(k)) return parcels(m,k,trim);
  if (k==='wheel') {
    loop(m,0,0,0,.185,.185,.025,leather,14);
    for (let i=0;i<8;i++) m.rod(0,0,0,.244*Math.sin(i*.785),.244*Math.cos(i*.785),0,.017,reed,5);
    bead(m,0,0,.022,.054,gold);
  } else if (k==='jars'||k==='tonic') {
    m.block(0,-.102,0,.582,.046,.259,leather);
    for (let i=-1;i<2;i++) {
      const x=i*.171,c=k==='tonic'?[0x7caadb,0x83cb64,0x877edc][i+1]:[scarlet,gold,leaf][i+1];
      m.frustum(x,.003,0,.074,.079,.168,c,8);
      m.frustum(x,.103,0,.047,.053,.053,pearl,8);
      m.frustum(x,.141,0,.057,.057,.029,brass,8);
      badge(m,x,.022,.076,.038,white);
    }
  } else if (k==='binoculars') {
    for (const d of sides) {
      m.rod(.126*d,0,-.085,.129*d,0,.156,.098,ink,9);
      m.rod(.129*d,0,.159,.129*d,0,.172,.078,sea,9);
      bead(m,.129*d-.025,.021,.166,.026,silver);
    }
    m.box(0,.02,0,.247,.112,.112,steel);
  } else if (k==='calf'||k==='cub') {
    const ape=k==='cub',c=ape?0xcf5515:0xb58152,muzzle=ape?0xffbf72:0xffdda3;
    m.ellipsoid(0,-.101,0,.123,.154,.108,c,10,5);
    m.ellipsoid(0,.073,.013,.194,.176,.146,c,12,7);
    m.ellipsoid(0,.054,.114,.157,.129,.071,muzzle,11,6);
    for (const d of sides) {
      if(ape){
        bead(m,.152*d,.059,.022,.066,c);
        bead(m,.177*d,.067,.056,.036,muzzle);
        m.rod(.111*d,-.05,.006,.171*d,-.17,.117,.052,c,6);
        bead(m,.171*d,-.17,.126,.049,muzzle);
      } else {
        m.frustum(.103*d,.245,.036,.034,.005,.132,ink,6);
        m.ellipsoid(.191*d,.102,.019,.084,.039,.041,c,8,4);
        m.frustum(.073*d,-.179,.056,.047,.049,.132,c,7);
        m.frustum(.073*d,-.242,.056,.049,.052,.031,leather,7);
      }
      bead(m,.072*d,.078,.175,.023,ink);
      bead(m,.072*d-.005,.084,.193,.007,white);
    }
    if(ape){
      for(const d of sides)bead(m,d*.021,.031,.193,.009,leather);
      m.ellipsoid(0,-.003,.192,.047,.024,.014,leather,8,4);
    } else {
      m.ellipsoid(0,.013,.185,.099,.063,.054,0xffae83,9,4);
      for(const d of sides)bead(m,d*.042,.021,.233,.014,leather);
      m.frustum(0,-.11,.12,.045,.027,.067,gold,8);
    }
  } else if (k==='abacus') {
    m.block(0,0,0,.492,.286,.081,leather);
    for (let i=-2;i<=2;i++) {
      m.rod(.084*i,-.118,.064,.084*i,.118,.064,.011,brass,4);
      for (let j=0;j<3;j++) bead(m,i*.084,.071*j-.07+(i%2)*.022,.059,.033,j===2?scarlet:gold);
    }
  } else if (k==='lights') {
    loop(m,0,.031,0,.226,.148,.017,ink,13);
    for (let j=0;j<9;j++) bead(m,.221*Math.cos(j*.698),.033+.145*Math.sin(j*.698),.019,.043,j%2?gold:gleam);
  } else if (k==='batik'||k==='cloth') {
    const fabric=k==='batik'?0x117d7d:0xb53c37;
    m.block(0,0,0,.543,.389,.094,fabric,.026);
    for (let i=-2;i<=2;i++) {
      for (let j=-1;j<=1;j++) badge(m,i*.098,j*.104,.054,.041,(i+j)%2?trim:gold);
      m.rod(i*.096,-.189,0,i*.098,-.239,.021,.013,gold,4);
    }
  } else {
    if(k==='map'){
      const pt=(i,j)=>[(i-1.5)*.18,j*.151+.026*(i%2),i%2?.085:.005];
      for(let i=0;i<3;i++) {
        m.quad(pt(i,-1),pt(i+1,-1),pt(i+1,1),pt(i,1),i===1?0xffde94:0xffefba);
        const v=pt(i,0);
        m.ellipsoid(v[0]+.094,.013*(i-1),.056,.058,.082,.017,0x80b069,7,4);
      }
      for (let i=0;i<7;i++) bead(m,.058*i-.19,.051*Math.sin(i*1.086),.099,.014,leather);
      badge(m,.141,.057,.1,.048,scarlet,5);
      return;
    }
    const slate=k==='board';
    m.block(0,0,0,.482,.316,.084,slate?reed:trim,.017);
    m.block(0,0,.041,.425,.264,.029,slate?ink:pearl,.009);
    if (k==='letter') {
      for (const d of sides) m.rod(0,-.016,.068,.204*d,.116,.067,.008,brass,4);
      badge(m,0,-.014,.076,.061,scarlet,6);

    } else for (let i=-1;i<=1;i++) m.box(-.021,.075*i,.063,i===1?.222:.322,.013,.013,slate?white:ink);
  }
}
