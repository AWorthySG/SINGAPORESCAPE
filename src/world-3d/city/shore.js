import { base, sides, corners, tau, gold, brass, cream, wood, teak, jade, sea, red, white, glass, plank,
  sand, navy, brick, clay, steel, stone, slate, shade, roof, bead, badge, lantern, loop, crate, cedar,
  panes, pillar, archWindow, blossom } from '../ports/masonry.js';
import { rail, cask, hull } from '../ports/trade.js';
import { letters } from './letters.js';
const blue=0x255b9d,rope=0xe0ae62,turquoise=0x08aaba;
export function ripple(m,x,z,w,d,lod=false) {
  m.ellipsoid(x,.034,z,w,.049,d,0x2bacca,lod?9:16,4);
  for(let i=0;i<6;i++){
    const a=tau*i/6;
    m.ellipsoid(x+w*.704*Math.sin(a),.074,z+d*.694*Math.cos(a),w*.132,.018,d*.043,0xa3eded,7,4);
  }
}
export function piles(m,x,z,y,r=.09,lod=false) {
  m.frustum(x,y*.5-.043,z,r,r*.949,y+.103,teak,9);
  m.frustum(x,y-.035,z,r*.965,r*.952,.224,cedar,9);
  m.frustum(x,y+.086,z,r*.916,r*.804,.019,sand,9);
  for(let i=0;i<(lod?1:3);i++)m.frustum(x,y-.178+i*.046,z,r+.022,r+.021,.041,rope,9);
}
export function dock(m,x,y,z,w,d,lod,corner=false) {
  const count=lod?5:9;
  if(corner){
    m.box(x,y-.053,z+.201*d,w,.123,d*.59,teak);
    m.box(x+w*.263,y-.053,z-.288*d,w*.431,.121,d*.412,teak);
  }else m.box(x,y-.053,z,w,.123,d,teak);
  for(let j=0;j<count;j++) {
    const a=j/count;
    const len=corner?d*(j<Math.ceil(count*.5)?.588:1):d;
    m.box(x+w*(a-.5+.5/count),y+.035,z+(d-len)*.5,w/count-.011,.097,len,j%2?wood:cedar);
  }
  corners(w-.082,d-.061,(a,b,i,j)=>piles(m,x+a,z+b+(i<0&&j<0&&corner?d*.387:0),y+.151,.084,lod));
}
function ferry(m,lod) {
  dock(m,0,.209,.034,1.754,1.706,lod);
  const tone=0x30605a;
  corners(1.379,.993,(x,z)=>{
    pillar(m,x,z-.154,.21,1.202,.077,tone,brass,false);
    m.box(x,.607,z-.154,.151,.737,.166,wood);
    if(!lod) m.rod(x,.981,z-.156,x*.617,1.342,z-.15,.038,sand,7);
  });
  for(const s of sides){
    m.group(.681*s,.251,-.146,s*1.57,()=>rail(m,0,.151,.018,1.026,tone,cream,false,lod));
    if(!lod)lantern(m,.513*s,1.051,.289,.089,0xff9a30);
  }
  m.box(-.441,.626,-.264,.507,.677,.342,wood);
  m.box(-.442,.93,-.216,.54,.078,.507,brass);
  m.box(-.439,1.128,-.243,.451,.295,.066,glass);
  roof(m,1.39,1.961,1.567,.46,clay,tone,.321,lod);
  for(let j=0;j<3;j++){
    m.box(.019,.169+.051*j,.851-j*.111,.671,.056,.121,j%2?wood:cedar);
    m.rod(.415,1.461+j*.044,.582,.71,1.461+j*.044,.582,.023,brass);
  }
  m.block(0,1.49,.813,.911,.283,.122,tone,.059);
  m.rod(0,1.732,.641,0,1.732,.782,.119,cream,12);
  if(!lod){
    m.rod(0,1.729,.794,.057,1.788,.797,.011,navy);
    m.rod(0,1.729,.794,-.043,1.797,.797,.011,navy);
  }
  letters(m,0,1.502,.884,.759,.182,'FERRY',white);
}
export function sampan(m,lod,t=0) {
  m.group(0,.069+.036*Math.sin(1.185*t),0,0,()=>{
    hull(m,0,0,0,.916,red,lod);
    for(const s of sides) {
      m.rod(-.761,.29,.248*s,.724,.29,.248*s,.036,gold,6);
      m.ellipsoid(-.667,.222,.238*s,.131,.102,.036,cream,8,4);
      bead(m,-.692,.224,.264*s,.048,navy);
    }
    const steps=lod?4:8;
    const pt=(x,a)=>[x,.431+.36*Math.sin(a),.372*Math.cos(a)];
    for(let i=0;i<steps;i++){
      const u=Math.PI*i/steps,v=Math.PI*(i+1)/steps;
      m.quad(pt(-.179,u),pt(.729,u),pt(.729,v),pt(-.179,v),i%2?rope:sand);
      for(const x of [-.189,.729])m.rod(...pt(x,u),...pt(x,v),.034,teak,5);
    }
    for(const x of [-.188,.728])for(const d of sides)m.rod(x,.151,.239*d,x,.464,.365*d,.039,teak,6);
    m.rod(-.12,.514,.323,.679,.148,.755,.038,wood,6);
    m.ellipsoid(.717,.134,.761,.168,.041,.096,cedar,8,4);
  },1,.036*Math.sin(t*1.818),.033*Math.cos(t*1.366));
}
function net(m,lod) {
  for(const d of sides)piles(m,d*.62,0,1.252,.081,lod);
  const pt=(j,k)=>[j*.145,.432+.042*j*j+k*.138,.121*Math.cos(j*.39)];
  for(let j=-4;j<=4;j++){
    for(let k=0;k<=4;k++) {
      if(j<4)m.rod(...pt(j,k),...pt(j+1,k),k===4?.031:.014,k===4?rope:steel,5);
      if(k<4&&(!lod||j%2===0))m.rod(...pt(j,k),...pt(j,k+1),.013,slate,4);
    }
    if(j%3===0)bead(m,...pt(j,1),.086,clay);
  }
}
export function kelong(m,lod) {
  ripple(m,0,0,2.087,1.573,lod);
  dock(m,0,.719,-.012,3.298,2.156,lod);
  m.box(-.603,1.417,-.154,1.776,1.238,1.309,cedar);
  for(let i=-4;i<=4;i++)m.box(-.597+.183*i,1.423,.523,.159,1.167,.078,i%2?wood:cedar);
  for(const d of sides) {
    m.box(-.602+.417*d,1.446,.583,.38,.579,.058,navy);
    m.box(-.599+.417*d,1.452,.62,.292,.421,.051,glass);
  }
  m.group(-.605,0,-.129,0,()=>roof(m,2.038,2.119,1.763,.793,brass,wood,.098,lod));
  for(const d of sides)rail(m,-.662,.889,d*.98,1.646,wood,cream,false,lod);
  piles(m,.831,-.569,2.476,.104,lod);
  m.rod(.841,1.883,-.557,1.747,2.379,-.351,.074,wood,7);
  m.rod(.839,2.382,-.557,1.739,2.368,-.353,.027,rope,5);
  if(!lod)m.group(-.386,.132,1.262,.045,()=>hull(m,0,0,0,.556,blue,true));
  cask(m,.713,.789,.73,.184);
  crate(m,1.102,.803,.493,.493);
}
function hoist(m,t){
  const y=1.207+.314*Math.sin(t*.81);
  m.rod(1.741,2.336,-.361,1.732,y+.414,-.361,.023,teak,5);
  m.group(1.732,y,-.361,0,()=>{
    m.frustum(0,.156,0,.104,.291,.287,glass,8);
    for(let i=0;i<6;i++) {
      const x=.308*Math.sin(tau*i/6),z=.308*Math.cos(tau*i/6);
      m.rod(x,.289,z,0,.541,0,.018,rope,5);
      m.rod(x,.289,z,0,0,0,.018,navy,5);
    }
  });
}
export function lifeguard(m,lod) {
  corners(1.027,.936,(x,z)=>{
    pillar(m,x,z,.033,2.197,.063,clay,cream);
    m.rod(x,.153,z,-x,1.014,z,.047,teak,6);
  });
  m.box(0,1.062,0,1.528,.143,1.247,wood);
  m.box(0,1.641,-.119,.808,.987,.646,white);
  panes(m,0,1.772,.223,.641,.49,glass,red,lod);
  for(const d of sides){
    rail(m,0,1.183,d*.569,1.377,red,white,false,lod);
    m.group(.679*d,1.181,0,1.571*d,()=>rail(m,0,0,0,1.098,red,white,false,lod));
  }
  roof(m,2.152,1.478,1.332,.39,red,brick,.892,lod);
  loop(m,-.34,1.337,.662,.211,.218,.054,cream,12);
  for(const d of sides){
    m.box(-.335+.217*d,1.333,.681,.08,.121,.094,red);
    m.rod(.451+d*.218,1.192,.606,.451+d*.218,.052,1.149,.061,clay,6);
  }
  for(let i=0;i<5;i++)m.box(.463,.203+.183*i,1.107-.085*i,.411,.057,.134,cream);
  m.rod(.551,1.929,0,.551,2.887,0,.024,navy,6);
  m.box(.841,2.693,0,.544,.243,.043,red);
  m.box(.843,2.861,0,.546,.128,.041,gold);
}

export function umbrella(m,c,lod=false) {
  m.frustum(0,.766,0,.047,.034,1.53,teak,7);
  const n=12;
  const pt=(i,r,y)=>[r*Math.sin(i*tau/n),y,r*Math.cos(i*tau/n)];
  for(let j=0;j<n;j++) {
    const tint=j%2?c:c===sea?gold:white;
    const a=pt(j,.693,1.288),b=pt(j+1,.693,1.288),u=pt(j,.397,1.517),v=pt(j+1,.397,1.517);
    m.quad(a,b,v,u,tint);m.tri(u,v,[0,1.612,0],tint);
    m.quad(a,pt(j,.693,1.181),pt(j+1,.693,1.181),b,tint);
    if(!lod)m.rod(...a,...u,.013,cream,4);
  }
  bead(m,0,1.62,0,.073,brass);
}
function strand(m,c,lod){
  umbrella(m,c,lod);
  if(c===sea){
    m.block(.378,.165,.213,.534,.291,.364,blue);
    m.box(.378,.326,.21,.552,.092,.371,white);
    m.box(.379,.242,.417,.108,.109,.046,cream);
  }else for(let i=0;i<5;i++)m.box(.396,.041,.349-.149*i,.593,.064,.143,i%2?white:red);
}
function lounger(m) {
  for(const s of sides){
    m.rod(.329*s,.047,.51,.329*s,1.16,-.401,.036,wood,7);
    m.rod(.329*s,.047,-.421,.329*s,.362,.573,.041,wood,7);
    bead(m,.336*s,.309,.283,.054,brass);
  }
  for(let i=-2;i<=2;i++){
    const x=i*.127;
    plank(m,x,.269,.181,x,1.096,-.343,.125,.041,i%2?white:blue);
    plank(m,x,.269,.181,x,.369,.526,.125,.041,i%2?white:blue);
  }
}
function surf(m,lod) {
  for(const s of sides)m.box(.604*s,.463,0,.08,.921,.084,teak);
  for(let j=-1;j<=1;j++)m.group(.382*j,0,-.037*j,0,()=>{
    const c=j===-1?red:j?turquoise:gold;
    m.lathe([[.029,0,0,c],[.145,.12,.061,c],[.71,.176,.082,c],[1.253,.108,.053,c],[1.52,0,0]],10,true);
    if(j===-1)blossom(m,0,.961,.072,.142,white);
    else for(let k=0;k<3;k++)m.rod(-.139,.683+k*.171,.067,.141,.802+k*.171,.057,.028,white,5);
  });
  m.box(0,.273,.091,1.302,.091,.069,wood);
}
export function container(m,x,y,z,w,h,d,c,lod) {
  m.box(x,y+h*.5,z,w,h,d,c);
  for(const b of sides){
    for(const s of sides) {
      m.box(x+w*.494*s,y+h*.5,z+b*d*.501,.042,h+.038,.052,shade(c,.617));
      m.box(x,y+h*.5+s*h*.451,z+b*d*.504,w,.064,.041,shade(c,1.269));
    }
    if(!lod)for(let j=-3;j<=3;j++)m.box(x+w*.121*j,y+h*.5,z+b*d*.501,.051,h*.801,.036,shade(c,.729));
  }
}
export function crane(m,lod) {
  for(const s of sides){
    m.box(-.419,.069,.809*s,1.672,.134,.233,steel);
    for(const d of sides){
      const x=-.419+.592*d;
      m.box(x,.191,.808*s,.307,.203,.316,navy);
      m.rod(x,.274,s*.807,-.419+.396*d,2.532,s*.476,.102,red,6);
      m.rod(x,.809,s*.696,-.419-.542*d,.809,s*.696,.049,red,6);
      m.rod(x,2.332,s*.473,-.417,3.066,0,.037,red,5);
    }
    m.box(.012,2.397,.44*s,3.206,.253,.132,0xe49022);
    for(let j=-4;j<=4;j++)m.rod(j*.33-.167,2.277,.503*s,j*.33+.156,2.487,.503*s,.028,red,5);
    m.rod(s*1.541,2.391,.436*s,-.401,3.052,0,.038,slate,5);
  }
  m.box(-.281,2.364,0,2.363,.137,.928,red);
  m.box(-1.123,2.057,.457,.621,.507,.447,gold);
  panes(m,-1.115,2.029,.681,.513,.361,glass,navy,lod);
  m.frustum(-.414,2.712,0,.158,.077,.824,red,7);
  if(!lod)for(let j=0;j<10;j++)m.box(-1.075+j*.018,.418+.177*j,.811-j*.024,.281,.029,.073,cream);
  container(m,-.521,.103,-.099,1.118,.671,.573,jade,lod);
}
export function loading(m,t) {
  const x=.951+.367*Math.cos(t*.656),y=.747+.369*Math.sin(t*1.311);
  m.box(x,2.209,0,.453,.161,.832,navy);
  for(const d of sides)m.rod(x+.176*d,2.235,0,x+.427*d,y+.586,0,.018,slate,5);
  m.box(x,y+.617,0,.993,.101,.523,gold);
  container(m,x,y,0,.992,.557,.518,blue,false);
}
function steelwork(m,id,lod) {
  if(id==='oil_drums'){
    for(let i=-1;i<=1;i++){
      const x=i*.281,z=.115*Math.abs(i),y=i?.037:.566;
      m.frustum(x,y+.309,z,.261,.261,.622,i===1?red:blue,9);
      for(let j=0;j<3;j++)m.frustum(x,y+.023+j*.289,z,.277,.277,.048,steel,9);
      m.frustum(x+.12,y+.638,z,.046,.042,.062,sand,9);
      if(!lod)badge(m,x,y+.437,z+.261,.093,0xc46d24,6);
    }
  }else if(id==='mooring_bollard'){
    m.box(0,.079,0,.91,.171,.724,slate);
    m.frustum(0,.343,0,.236,.204,.466,steel,9);
    m.frustum(0,.576,0,.372,.373,.156,navy,10);
    for(let j=0;j<2;j++)m.frustum(0,.219+.091*j,0,.274,.275,.081,rope,11);
    m.rod(.117,.267,.19,.671,.088,.521,.044,sand,6);
  }else if(id==='sandbag_wall'){
    for(let i=-1;i<=1;i++)for(let j=0;j<3;j++)m.ellipsoid(.418*i+.089*(j%2),.157+.216*j,.036*i*j,.292,.159,.197,
      j===1?0xb38342:sand,7,4);
  }else {
    corners(.584,.584,(x,z)=>{
      m.box(x,.463,z,.092,.906,.097,wood);
      m.rod(x,.091,z,-x,.781,z,.032,teak,5);
    });
    m.frustum(0,1.141,0,.492,.491,.801,0xb06332,14);
    m.ellipsoid(0,1.566,0,.487,.219,.486,brick,12,5);
    for(let j=0;j<3;j++)m.frustum(0,.749+.382*j,0,.508,.511,.069,steel,12);
    for(const a of sides)m.box(.421+a*.107,.819,.478,.043,1.612,.059,teak);
    for(let i=0;i<6;i++)m.box(.419,.209+i*.24,.478,.257,.051,.04,steel);
  }
}
const shore={
  kelong:[kelong,4.143,2.91,1,hoist],
  lifeguard_tower:[lifeguard,2.018,2.97],
  gantry_crane:[crane,3.309,3.17,1,loading],
  kelong_net:[net,1.241,1.144,.852],
  boardwalk:[(m,lod)=>dock(m,0,.214,0,1.012,1.011,lod),1.03,.412],
  boardwalk_corner:[(m,lod)=>dock(m,0,.22,0,1.032,1.027,lod,true),1.03,.416],
  kelong_stilts:[(m,lod)=>{
    ripple(m,0,0,.681,.441,lod);
    for(let j=-1;j<=1;j++)piles(m,j*.337,j*j*.233,1.212-.473*Math.abs(j)+j*.163,.135,lod);
  },1.247,1.186,.945],
  buoy_pile:[m=>{
    for(let j=-1;j<=1;j++){
      const x=j*.263,y=j?.257:.632,c=j>0?cream:clay;
      bead(m,x,y,0,.241,c);
      m.frustum(x,y,0,.251,.252,.077,c===cream?red:white,9);
      loop(m,x,y+.229,0,.067,.06,.025,navy,7);
    }
    for(let j=0;j<3;j++)m.frustum(.336,.033+j*.067,.293,.194,.194,.063,rope,9);
  },1.148,.996],
  beach_umbrella_red:[(m,lod)=>strand(m,red,lod),1.462,1.691],
  beach_umbrella_teal:[(m,lod)=>strand(m,sea,lod),1.462,1.691],
  deck_chair:[lounger,.788,1.169],
  surf_rack:[surf,1.291,1.527],
  ferry_landing:[ferry,1.964,1.926],
  sampan:[(m,lod)=>ripple(m,0,0,1.17,.545,lod),1.906,.747,.824,(m,t)=>sampan(m,false,t)],
};
for(const [id,w,h] of [['oil_drums',1.1,1.244],['mooring_bollard',.938,.683],
  ['sandbag_wall',1.372,.804],['rusty_tank',1.116,1.847]])shore[id]=[(m,lod)=>steelwork(m,id,lod),w,h];

export function shoreModel(o,lod) {
  const id=o.art==='obj-sampan'?'sampan':o.objId,spec=shore[id];
  if(!spec)return;
  const [bake,w,h,scale=1,motion]=spec;
  return [m=>{bake(m,lod);if(lod&&motion)motion(m,0);},w,h,scale,id+'/'+Number(lod),lod?null:motion];
}
