import {facing,windowLight,mix} from '../../preview-3d/carpentry.js';
import {surface,finish as F,illuminated} from '../../preview-3d/surfaces.js';
import {letters} from '../city/letters.js';
import {border} from '../city/borders.js';
import {cream,cedar,clay,ink,sea,white,jade,glass,brass,brick,slate,navy,steel,gold,teak,wood,sand,sides,panes,bead} from './masonry.js';

// Business names on the fascias are fictional. Each pair faces out onto
// its own five-foot way, with a service alley behind the shutters.
const names=[
  ['KEDAI KOPI','ROTI'],['REMPAH','KUIH'],['BATIK','KOPI'],['WARUNG','TOKO'],['IKAN','SAGU']
];
function fascia(m,p,d,c){
  const i=p.index,side=d>0?1:0,tile=i===2||i===4,high=i===2?1.277:1.248;
  const x=0,z=tile&&i===2&&!p.village?1.22:1.401;
  const accent=i===1?gold:i===3?white:cream;
  const dark=mix(c,navy,.535);
  m.group(x,high,z,0,()=>{
    m.box(0,0,0,1.254,.202,.063,dark);
    surface(m,F.glaze,()=>{
      facing(m,0,0,.032,1.194,.173,accent);
      facing(m,0,0,.036,1.149,.145,c);
      letters(m,0,0,.043,1.071,.119,names[i][side],accent);
    });
    if(p.lod)return;
    for(const a of sides) {
      m.box(.451*a,0,-.149,.048,.045,.271,teak);
      m.box(.631*a,0,0,.053,.224,.074,brass);
      bead(m,.631*a,0,.052,.024,gold);
    }
    surface(m,illuminated.strip,()=>facing(m,0,-.095,-.061,.977,.026,0xffe3b2));
  },1,-.227);
}
function loaves(m,lod){
  for(let j=-2;j<=2;j++)m.group(.201*j,.531,1.196,.14,()=>{
    m.ellipsoid(0,.056,0,.094,.078,.146,j%2?0xd57227:0xe4973c,8,5);
    if(!lod)for(let k=-1;k<=1;k++)m.rod(-.052,.123,k*.053-.012,.052,.123,k*.053+.012,.009,0xffe1a0,4);
  });
}

function cups(m,lod,c){
  for(let j=-1;j<=1;j++)m.group(.304*j,.531,1.213,0,()=>{
    m.frustum(0,.013,0,.088,.118,.026,cream,9);
    m.frustum(0,.052,0,.073,.081,.062,c,9);
    m.frustum(0,.085,0,.082,.083,.023,white,9);
    m.frustum(0,.098,0,.066,.068,.012,ink,9);
    if(!lod)m.rod(.074,.073,0,.11,.071,0,.019,white,6);
  });
}
function batik(m,lod){
  for(let j=-2;j<=2;j++)m.group(.197*j,.963,1.119,0,()=>{
    const c=[sea,gold,brick,navy,jade][j+2];
    const at=(u,v,z=0)=>[.189*(u-.5),-v*.55+.07*(j%2)*v,.014*Math.sin(9.56*u+v)+.02*v+z];
    const rows=lod?3:8;
    for(let k=0;k<rows;k++)for(let i=0;i<6;i++){
      const x=i/6,y=k/rows;
      m.quad(at(x,y),at(x+1/6,y),at(x+1/6,y+1/rows),at(x,y+1/rows),k===rows-1?gold:
        mix(c,i%2?ink:white,.122));
      if(i%3===1&&k%2===0&&!lod){
        m.quad(at(x+.085,y+.006,.007),at(x+.227,y+.063,.007),at(x+.085,y+.123,.007),at(x-.061,y+.063,.007),cream);
      }
    }
  });
  m.rod(-.544,.966,1.117,.539,.966,1.117,.024,brass,6);
}

export function wares(m,p,d){
  const {index:i,lod}=p;
  if(i===2&&!p.village&&d<0){
    m.box(0,.364,1.219,1.171,.391,.274,wood);
    m.box(0,.553,1.219,1.208,.043,.313,teak);
    return batik(m,lod);
  }
  if(i===2&&!p.village){
    m.box(0,.385,.988,1.204,.457,.19,teak);
    m.box(0,.608,1.03,1.261,.056,.304,wood);
    m.group(0,.089,-.174,0,()=>cups(m,lod,jade));
    return;
  }
  m.box(0,.389,1.174,1.164,.271,.331,wood);
  m.box(0,.527,1.173,1.186,.042,.365,i===4?steel:teak);
  if(!lod)for(let j=-3;j<=3;j++)m.box(j*.154,.391,1.348,.139,.181,.016,cedar);
  if((i===0||i===3)&&d<0)return cups(m,lod,i===0?jade:clay);
  if(i===0||i===2)return loaves(m,lod);
  if(i===1&&d>0){
    for(let j=-2;j<=2;j++)for(let k=0;k<3;k++)
      m.box(j*.199,.581+.063*k,1.197,.159,.062,.201,[jade,cream,j%2?0xff995c:0xf67291][k]);
  }else if(i===4&&d<0){
    m.box(0,.563,1.18,1.061,.057,.296,0xbdd8d6);
    for(let j=-2;j<=2;j++)m.group(.193*j,.621,1.186,-.37,()=>{
      m.ellipsoid(0,0,0,.068,.052,.126,j%2?glass:0x7c9ba7,7,4);
      for(const a of sides)m.tri([0,.016,-.054],[.071*a,0,-.196],[0,.01,-.151],sea);
      m.ellipsoid(-.024,.036,.073,.013,.017,.014,ink,5,3);
    });
  }else{
    for(let j=-1;j<=1;j++)m.group(.324*j,.537,1.186,0,()=>{
      const tin=i===3,flour=i===4;
      m.frustum(0,.073,0,.117,.131,.152,tin?j%2?navy:brick:sand,9);
      m.frustum(0,.138,0,.137,.138,.039,teak,9);
      m.frustum(0,.197,0,.128,tin?.129:flour?.063:.009,.092,tin?gold:flour?cream:[0xdb4f1c,0xd58d27,brick][j+1],9);
    });
  }
}

function vent(m,x,y,z,w,c,lod){
  const col=mix(c,navy,.452);
  m.box(x,y,z,w,.191,.045,cream);
  facing(m,x,y,z+.025,w-.037,.143,col);
  if(!lod)for(let j=-1;j<=1;j++)m.box(x,y+.046*j,z+.038,w-.069,.023,.021,c);
}
function backDoor(m,d,paint,lod){
  const x=.302*d;
  const deep=mix(teak,navy,.439);
  surface(m,F.timber,()=>{
    m.box(x,.613,.933,.713,.903,.081,deep);
    for(const s of sides){
      const u=x+s*.163;
      m.box(u,.601,.981,.313,.874,.044,paint);
      facing(m,u,.42,1.004,.241,.411,deep);
      facing(m,u,.42,1.007,.211,.359,mix(paint,teak,.192));
      windowLight(m,u,.837,1.009,.231,.275,0x3b7885,!lod);
      if(!lod){
        for(let j=-1;j<=1;j++)m.box(u,.852+j*.078,1.021,.226,.017,.022,cream);
        bead(m,x+.058*s,.565,1.027,.024,gold);
      }
    }
    m.box(x,.171,1.028,.821,.091,.197,sand);
    m.box(x,1.102,.98,.843,.09,.171,teak);
    m.box(x,1.137,.989,.889,.031,.188,cream);
  });
}
function cornice(m,p,d,c){
  // The Penang row has a scalloped plaster parapet. Keep the main roof
  // ridge lower than the three rosettes in the front silhouette.
  const at=x=>2.45+.327*Math.cos(x*1.726)**4+.129*Math.cos(x*4.21)**6;
  for(let j=0;j<14;j++){
    const a=j*.126-.882,b=a+.126;
    const y=at(a),h=at(b);
    m.quad([a,2.263,.973],[b,2.263,.973],[b,h,.973],[a,y,.973],c);
    m.quad([a,y,.973],[b,h,.973],[b,h,.823],[a,y,.823],white);
    m.quad([a,y,.823],[b,h,.823],[b,2.263,.823],[a,2.263,.823],brick);
    if(!p.lod)m.rod(a,y,.975,b,h,.975,.024,cream,5);
  }
  for(let j=-1;j<=1;j++){
    const x=j*.603,y=j?2.414:2.615;
    const r=j?.096:.142;
    m.rod(x,y,.975,x,y,1.01,r,cream,10);
    m.rod(x,y,1.012,x,y,1.027,r*.786,d<0?jade:brick,10);
    for(let i=0;i<6;i++) {
      const a=i*1.047;
      m.tri([x,y,1.051],[x+r*.73*Math.sin(a),y+r*.73*Math.cos(a),1.027],
        [x+r*.342*Math.sin(a+.52),y+r*.342*Math.cos(a+.52),1.044],gold);
    }
  }
  m.box(0,2.328,1.008,1.762,.049,.173,white);
}

function roofPlant(m,d,lod){
  m.group(.286*d,3.536,-.34,0,()=>{
    m.box(0,.119,0,.637,.251,.641,steel);
    m.box(0,.257,0,.676,.043,.67,cream);
    m.frustum(0,.286,0,.256,.237,.023,slate,12);
    m.frustum(0,.304,0,.058,.052,.033,steel,8);
    for(let j=0;j<6;j++)m.group(0,0,0,j*1.047,()=>{
      m.tri([0,.311,.051],[.084,.305,.201],[-.075,.3,.139],glass);
    });
    if(!lod)for(const s of sides){
      for(let j=0;j<4;j++)m.box(0,.052+j*.044,.323*s,.532,.023,.016,navy);
      m.box(.316*s,.103,0,.031,.17,.563,cream);
    }
  });
  for(let j=0;j<2;j++)m.group(-.412*d,3.629,.137+j*.367,0,()=>{
    m.box(0,0,0,.679,.041,.317,steel);
    m.box(0,.023,0,.642,.012,.288,navy);
    if(!lod)for(let k=-1;k<=1;k++)m.box(.166*k,.032,0,.012,.004,.289,glass);
    for(const a of sides)m.box(.26*a,-.046,0,.027,.105,.038,slate);
  },1,.219);
}

export function fiveFootWay(m,p,d,wall){
  const {index:i,lod}=p;
  const sign=i===3?navy:i===1?brick:i===2?0x163e46:d<0?0x18486b:0x27452e;
  const door=i===3?0x38537d:i===1?0x2a7366:i===4?0x7a3328:teak;
  fascia(m,p,d,sign);
  m.group(0,0,0,Math.PI,()=>{
    backDoor(m,d,door,lod);
    panes(m,-.48*d,.681,.927,.494,.454,glass,cream,lod);
    vent(m,-.48*d,1.029,.932,.561,sign,lod);
    m.box(-.483*d,.276,1.039,.517,.223,.237,brick);
    if(!lod)border(m,-.487*d,.389,1.042,.573,.212,false,d>0?0xff9c2c:0xff5876);
    m.box(-.791*d,.669,.951,.047,1.047,.042,slate);
  });
  m.group(.885*d,0,0,Math.PI*.5*d,()=>{
    for(const a of sides){
      panes(m,.387*a,.697,.017,.453,.611,a>0?teak:glass,white,lod);
      m.box(.397*a,1.058,.073,.518,.07,.153,door);
      if(!lod){
        m.box(.384*a,.373,.077,.541,.059,.162,sand);
        for(let j=0;j<4;j++)facing(m,.386*a-.224+.149*j,.253,.053,.139,.113,j%2?white:sign);
      }
    }
    m.box(0,1.141,.006,.113,2.071,.1,wall);
  });
  if(i===2&&!p.village)cornice(m,p,d,wall);
  if(i===3)roofPlant(m,d,lod);
  if(lod)return;
  // Patterned ceramic skirting and an iron rain conductor on each end.
  m.rod(d*.871,.199,.984,d*.871,i===3?3.435:2.379,.984,.022,steel,6);
  m.rod(d*.871,.215,.984,d*.871,.159,1.086,.022,slate,6);
  for(const s of sides) {
    const x=.757*s;
    m.box(x,.367,1.195,.177,.389,.169,cream);
    for(let j=0;j<3;j++)facing(m,x,.246+j*.122,1.283,.131,.099,j%2?door:wall);
  }
  if(i===1||i===4){
    border(m,0,1.382,.993,1.26,.104,false,i===1?0xfe91ad:0xfde896);
    m.box(0,1.351,1.016,1.326,.08,.143,door);
  }
}
