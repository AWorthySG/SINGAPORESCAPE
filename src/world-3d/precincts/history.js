// Historic landmarks shown in the station guide. The motifs continue
// around the sides and over the ridges so they work with a free camera.
import { base,corners,cream,white,plaster,teak,cedar,wood,brass,steel,slate,stone,glass,navy,jade,
  sea,brick,clay,gold,red,sides,tau,archWindow,panes,templeRoof,roof,lantern,bead,pillar,
  loop,dial,stairs,plank,blossom } from '../ports/masonry.js';
import { rail,hull } from '../ports/trade.js';
import { cycle } from '../ports/quarters.js';
import { temple } from '../city/parks.js';
import { heritage } from '../city/heritage.js';
import { ripple,dock } from '../city/shore.js';
import { plaza } from '../city/plaza.js';
import { clockTower } from '../city/attractions.js';
import { bank,cottage } from '../city/vistas.js';
import { stands } from './arenas.js';
import { court,floors,gateway,gable,sign,pastelRow,sky,blue,teal,peach,pink,violet,lime,orange } from './common.js';

function stained(m,x,y,z,r,lod) {
  m.ellipsoid(x,y,z,r,r,.046,teal,11,6);
  loop(m,x,y,z+.026,r,r,.038,plaster,14);
  if(!lod)for(let j=0;j<8;j++){
    const a=j*tau/8;
    bead(m,x+.563*r*Math.cos(a),y+.562*r*Math.sin(a),z+.043,r*.234,j%2?sky:red);
  }
  bead(m,x,y,z+.058,r*.26,gold);
}
export function church(m,lod,twin=false){
  court(m,lod);
  m.box(0,1.023,-.172,2.862,1.74,1.33,cream);
  roof(m,1.894,3.063,1.521,.553,twin?steel:clay,wood,.288,lod);
  m.box(0,1.159,.176,1.677,2.033,1.217,white);
  gable(m,lod,0,2.134,.219,1.858,1.38,1.012,clay,white,wood);
  stained(m,0,2.181,.954,.316,lod);
  if(twin) {
    for(let j=-1;j<=1;j++)archWindow(m,j*.469,.281,.811,.364,1.223,j?teal:wood,brass,false,lod);
  }else{
    archWindow(m,0,.211,.817,.878,1.326,wood,brass,true,lod);
    m.box(0,3.298,.891,.057,.537,.059,teak);
    m.box(0,3.386,.891,.362,.067,.06,teak);
  }
  stairs(m,0,.832,1.119,.211,stone,3,.102);
  for(const d of sides){
    const x=d*1.248;
    if(twin){
      m.box(x,1.265,.326,.662,2.203,.806,plaster);
      m.box(x,2.037,.351,.738,.076,.944,white);
      m.frustum(x,2.913,.337,.519,0,1.091,navy,4);
      archWindow(m,x,1.508,.734,.298,.669,blue,white,true,lod);
      m.box(x,3.521,.334,.053,.381,.051,gold);
      m.box(x,3.572,.333,.237,.056,.064,gold);
    }
    archWindow(m,x,.383,twin?.746:.507,.376,.921,glass,teak,false,lod);
    if(!lod)for(let i=-1;i<=1;i++)m.box(1.447*d,1.042,-.176+i*.391,.067,.735,.192,blue);
  }
}

function colonial(m,lod,id) {
  const black=id==='mount_pleasant',large=id==='sembawang',tile=black?0x413536:clay;
  const h=large||black?2.336:1.771;
  court(m,lod);
  m.group(0,0,-.163,0,()=>{
    m.box(0,(h+.154)*.5,0,2.979,h-.157,1.446,black?white:plaster);
    roof(m,h,3.346,1.814,.827,tile,teak,.31,lod);
    for(const d of sides) {
      for(let i=-1;i<=1;i++) {
        const x=1.083*i;
        if(large||black)panes(m,x,h-.445,.743,.625,.569,black?glass:jade,teak,lod);
        if(!lod)panes(m,x,.934,-.738,.584,.961,glass,white,lod);
      }
      for(const k of sides)m.box(1.417*d,h*.5+.088,.776*k,.11,h-.132,.119,teak);
      archWindow(m,1.093*d,.334,.756,.533,.899,teal,cream,false,lod);
    }
    m.box(0,.694,.802,.593,1.144,.189,teak);
    gable(m,lod,0,h-.132,.438,1.721,1.131,.966,tile,cream,teak);
    for(const d of sides)m.rod(.747*d,h-.12,1.047,0,h+.61,1.044,.061,teak,6);
    m.box(0,h+.251,1.019,.079,.783,.068,teak);
    for(const d of sides)pillar(m,.629*d,1.013,.179,h-.288,.067,black?teak:white,gold,false);
    if(large){
      m.box(0,1.357,.936,1.97,.113,.413,plaster);
      rail(m,0,1.364,1.137,1.919,wood,brass,false,lod);
    }
  });
  stairs(m,0,.836,1.147,.283);
  if(black)for(const d of sides)bank(m,1.12*d,.811,.496,lod);
}

function police(m,lod){
  ripple(m,0,.381,1.992,1.138,lod);
  m.box(0,.314,-.298,3.518,.401,1.396,cream);
  for(let i=-1;i<=1;i++){
    const n=i?4:5;
    m.box(i*1.099,.513+n*.268,-.302,1.071,n*.542,1.251,cream);
    for(let j=0;j<n;j++){
      for(let k=-1;k<=1;k++)m.box(1.101*i+.315*k,.763+.529*j,.342,.253,.417,.061,
        [red,orange,lime,blue,violet][j]);
      m.box(i*1.099,1.017+j*.531,-.299,1.113,.057,1.371,white);
    }
  }
  m.group(0,.074,.863,0,()=>{
    hull(m,0,0,0,.806,brick,lod);
    m.box(0,.386,0,.887,.237,.334,plaster);
    roof(m,.539,1.137,.61,.263,teak,white,.178,lod);
  });
}
export function colonnade(m,lod,key) {
  const hotel=key==='raffles_place',station=key==='cantonment',civic=key==='city_hall';
  if(hotel)ripple(m,0,.41,2.007,1.509,lod);
  base(m,3.753,1.953);
  floors(m,lod,0,.17,-.334,3.297,1.065,civic?5:4,7,cream,teal,.576);
  m.box(0,.489,.479,3.408,.458,.669,stone);
  const n=station?4:hotel?6:8;
  const h=civic?2.699:2.316;
  for(let j=0;j<n;j++) {
    const x=(j/(n-1)-.5)*3.089;
    pillar(m,x,.651,.593,h-.493,.104,cream,plaster);
    if(station&&j<n-1)archWindow(m,x+.509,.756,.259,.732,1.564,teal,wood,false,lod);
    else if(hotel&&j%2===0)m.box(x+.287,1.803,.519,.134,.931,.072,red);
  }
  m.box(0,h+.213,.23,3.691,.244,1.238,plaster);
  if(hotel) {
    sign(m,0,h+.384,.842,2.569,.349,'THE FULLERTON',teak);
    hull(m,0,.119,1.281,.688,wood,lod);
  }else stairs(m,0,.789,1.737,.559,stone,5,.115);
  if(civic)m.ellipsoid(.73,h+.414,-.117,.561,.577,.556,steel,12,7);
  else if(station)m.box(0,2.753,-.054,1.763,.427,1.23,white);
}
export function templeHall(m,lod,key) {
  const multi=key==='chinatown',gate=key==='haw_par_villa',campus=key==='peng_kang_hill';
  const roofTone=key==='bright_hill'?gold:gate?jade:key==='telok_ayer'?sea:campus?clay:slate;
  court(m,lod);
  if(gate){
    for(const s of sides){
      m.box(.875*s,.991,0,.317,1.787,.901,red);
      m.group(s*1.208,0,.58,0,()=>plaza.stone_lion[0](m,lod),.51);
    }
    templeRoof(m,1.681,2.971,1.658,.478,jade,gold,lod);
    templeRoof(m,2.191,2.126,1.38,.373,sea,gold,lod);
    sign(m,0,1.633,.831,1.273,.411,'H P V',teal);
    return;
  }
  const n=multi?3:2;
  for(let i=0;i<n;i++){
    const w=3.244-i*.517,d=1.911-i*.292,y=.174+1.089*i;
    m.box(0,y+.521,0,w*.76,1.011,d*.718,i===0?brick:red);
    for(let j=-2;j<=2;j++){
      const x=j*w*.142;
      m.box(x,y+.512,d*.372,w*.118,.718,.076,i?teal:wood);
      if(!lod)for(const s of sides)m.box(x+s*w*.035,y+.531,d*.396,.024,.532,.051,gold);
    }
    for(const s of sides)pillar(m,s*w*.348,d*.382,y,.907,.093,i?red:gold,cream);
    templeRoof(m,y+.936,w,d,.465,roofTone,gold,lod);
  }
  for(const d of sides)lantern(m,d*.873,.824,.89,.124,red);
  if(campus){
    m.box(0,1.374,.797,1.103,2.258,.511,cream);
    m.group(0,2.463,.797,0,()=>templeRoof(m,0,1.671,.97,.492,clay,gold,lod));
    for(const s of sides)m.box(s*.231,1.471,1.083,.296,1.81,.051,teak);
  }
  stairs(m,0,.927,1.147,.374);
}

function gopuram(m,lod){
  court(m,lod);
  m.box(0,.63,0,3.028,.949,1.318,plaster);
  archWindow(m,0,.157,.687,.664,.859,teak,cream,true,lod);
  for(const s of sides)m.frustum(1.208*s,1.238,0,.362,.088,.442,gold,9);
  for(let j=0;j<6;j++) {
    const n=9-j,w=2.304-.207*j,y=1.12+j*.333;
    m.box(0,y+.139,0,w,.332,1.391-.121*j,[teal,blue,violet][j%3]);
    m.box(0,y,0,w+.116,.085,1.536-.118*j,gold);
    for(let i=0;i<n;i++){
      const x=(i/(n-1)-.5)*w*.88,z=.694-j*.059;
      m.frustum(x,y+.122,z,.092,.064,.162,[red,sky,orange,pink][(i+j)%4],7);
      if(!lod)bead(m,x,y+.237,z,.068,plaster);
    }
  }
  for(let j=-2;j<=2;j++)bead(m,j*.239,3.181,0,.123,gold);
}
function village(m,lod) {
  court(m,lod);
  for(const d of sides){
    m.group(.793*d,.041,-.264*d,0,()=>{
      m.box(0,.742,0,1.478,1.145,1.188,wood);
      m.box(.301,.709,.611,.422,.941,.086,teak);
      panes(m,-.323,.839,.608,.438,.461,gold,cream,lod);
      roof(m,1.389,1.621,1.381,.511,d>0?slate:cedar,teak,.074,lod);
    });
    m.box(d*1.387,1.147,.487,.091,2.201,.09,teak);
  }
  for(let j=0;j<7;j++){
    const x=-1.373+.394*j;
    const y=k=>2.219-.386*Math.sin(k*Math.PI/7);
    m.rod(x,y(j),.487,x+.394,y(j+1),.487,.021,teak,5);
    if(j%2)m.box(x+.179,1.692,.481,.276,.358,.047,[gold,sky,red][(j-1)/2]);
  }
  if(!lod)cycle(m,.504,.147,.77);
}
function airport(m,lod) {
  court(m,lod);
  floors(m,lod,0,.165,-.316,3.271,1.134,3,7,cream,blue,.518);
  m.frustum(0,1.326,0,.692,.691,2.549,teal,12);
  for(let j=0;j<10;j++)m.group(0,0,0,j*tau/10,()=>m.box(0,1.876,.69,.077,1.349,.124,plaster));
  m.frustum(0,2.649,0,.741,.778,.133,white,12);
  m.frustum(0,2.954,0,.532,.612,.494,navy,12);
  m.frustum(0,3.222,0,.697,.703,.127,steel,12);
  m.rod(0,3.23,0,0,3.704,0,.026,wood,6);
  archWindow(m,0,.177,.716,.679,1.008,wood,cream,true,lod);
}

function depot(m,lod,warehouse=false) {
  if(warehouse){
    ripple(m,0,.343,2.072,1.444,lod);
    dock(m,0,.311,0,3.702,1.702,lod);
    for(let i=-1;i<=1;i++) {
      const x=i*1.143;
      m.box(x,1.134,-.166,1.128,1.489,1.431,white);
      for(const d of sides)panes(m,x+d*.21,1.044,.58,.353,1.169,teal,plaster,lod);
      gable(m,lod,x,1.863,-.165,1.162,1.724,.595,clay,white,brick);
      bead(m,x,2.084,.712,.117,glass);
    }
    hull(m,.124,.093,1.106,.632,brick,lod);
    return;
  }
  court(m,lod);
  for(let j=-1;j<=1;j++){
    const y=j?2.264:2.884;
    floors(m,lod,j*1.074,.09,j?-.159:0,1.039,1.39,3,2,cream,teal,y/3);
  }
  gateway(m,lod,0,.677,.89,1.113);
  sign(m,0,1.751,.728,.997,.373,'FORD',blue,cream);
}
function townHall(m,lod) {
  court(m,lod);
  for(const s of sides)m.group(s*.81,0,-.146,-.34*s,()=>{
    floors(m,lod,0,.361,0,1.662,1.347,4,5,plaster,teal,.526,'curtain');
  });
  m.box(0,1.538,-.316,.679,3.097,1.13,wood);
  sign(m,0,2.899,.263,1.022,.496,'00-00',teak,plaster,gold);
  m.box(0,3.262,-.35,.531,.261,.73,stone);
  stairs(m,0,.506,1.051,.464,stone,6);
}
const villas=['sembawang','mountbatten','mount_pleasant'];
const halls=['chinatown','haw_par_villa','telok_ayer','bright_hill','peng_kang_hill'];
export const history={
  ...Object.fromEntries(villas.map(id=>[id,[(m,l)=>colonial(m,l,id),3.842,3.271]])),
  ...Object.fromEntries(halls.map(id=>[id,[(m,l)=>templeHall(m,l,id),3.922,id==='chinatown'?3.816:2.998]])),
  novena:[(m,l)=>church(m,l,true),3.841,3.794],hong_kah:[church,3.869,3.59],
  somerset:[(m,l)=>pastelRow(m,l,[peach,sky,plaster],false,clay),3.878,2.872],
  raffles_place:[(m,l)=>colonnade(m,l,'raffles_place'),4.054,2.946],
  clarke_quay:[police,4.082,3.314],little_india:[(m,l)=>{
    pastelRow(m,l,[sky,pink,peach],true,red,true);
    for(let j=-4;j<=4;j++)m.box(.316*j,1.221,.837,.296,.116,.061,[jade,red,gold][(j+4)%3]);
    if(!l)cycle(m,.701,.167,.911);
  },3.87,2.984],farrer_park:[gopuram,3.867,3.337],buangkok:[village,3.893,2.341],
  cantonment:[(m,l)=>colonnade(m,l,'cantonment'),3.833,3.049],
  bendemeer:[(m,l)=>{
    floors(m,l,0,.122,0,3.136,1.671,3,6,cream,teal,.684);
    gateway(m,l,0,.882);sign(m,0,1.329,1.059,2.046,.386,'HARDWARE',teal);
    court(m,l);
  },3.823,2.397],
  eunos:[(m,l)=>{
    court(m,l);
    for(let i=-3;i<=3;i++)pillar(m,i*.451,0,.133,1.308,.061,wood,teak,false);
    gable(m,l,0,1.353,0,3.493,1.808,1.239,clay,cream,teak);
    for(const d of sides)m.rod(1.361*d,1.356,.938,-.51*d,2.956,.94,.069,brass,6);
  },3.898,3.039],kallang:[airport,3.832,3.768],
  outram_park:[clockTower,3.681,3.821],tiong_bahru:heritage.tb_flats,
  hume:[depot,3.823,3.161],king_albert_park:[(m,l)=>{
    cottage(m,l);sign(m,-.436,1.362,.608,1.74,.373,'BUKIT TIMAH',teak);
    if(!l)for(let i=-5;i<=5;i++)m.box(i*.277,.163,1.144,.103,.081,.637,wood);
    for(const d of sides)m.box(0,.232,1.136+d*.214,3.488,.061,.052,steel);
  },3.57,2.553],
  havelock:[(m,l)=>depot(m,l,true),4.171,2.541],
  tanjong_katong:heritage.jc_terrace,jurong_town_hall:[townHall,3.876,3.441],
  turf_city:[(m,l)=>{
    stands(m,l,'yio_chu_kang');
    floors(m,l,0,1.728,-.981,3.166,.863,2,7,white,teal,.519);
    m.box(0,2.984,-.962,3.411,.12,1.224,jade);
  },3.851,3.127]
};
