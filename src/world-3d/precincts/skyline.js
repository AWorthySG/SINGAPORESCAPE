import { sides,tau,base,cream,white,teak,wood,plaster,stone,steel,navy,slate,glass,gold,
  sand,brick,clay,sea,jade,red,bead,plank,loop,dome,roof,pillar,archWindow,stairs,panes } from '../ports/masonry.js';
import { cycle } from '../ports/quarters.js';
import { rail,hull } from '../ports/trade.js';
import { terrace,vehicle,shelter } from '../city/estates.js';
import { ripple } from '../city/shore.js';
import { bank } from '../city/vistas.js';
import { clockTower } from '../city/attractions.js';
import { colonnade } from './history.js';
import { train } from '../rail/platform.js';
import { court,sign,floors,gateway,gable,sky,lime,fern,blue,pink,orange,teal } from './common.js';

function science(m,lod) {
  court(m,lod,3.827,2.566);
  m.frustum(0,.418,0,1.428,1.431,.546,teal,16);
  m.ellipsoid(0,.663,0,1.501,1.563,1.281,sky,16,10);
  for(let i=0;i<12;i++)m.group(0,.676,0,i*tau/12,()=>{
    const k=Math.hypot(1.494*Math.sin(i*tau/12),1.298*Math.cos(i*tau/12));
    for(let j=0;j<6;j++){
      const p=u=>[0,1.569*Math.sin(u*.2618),k*Math.cos(u*.2618)];
      m.rod(...p(j),...p(j+1),.031,steel,5);
    }
  });
  for(let j=0;j<4;j++) {
    const a=j*.363;
    m.group(0,.684+1.558*Math.sin(a),0,0,()=>loop(m,0,0,0,1.521*Math.cos(a),1.304*Math.cos(a),.031,white,18),1,1.571);
  }
  gateway(m,lod,-.107,1.271,.889,.711);
  m.box(1.056,1.027,1.021,1.011,1.049,.187,clay);
  for(let j=0;j<3;j++)m.group(1.051,1.022,1.123,0,()=>loop(m,0,0,0,.427,.163,.021,cream,12),1,0,j*1.047);
  bead(m,1.041,1.019,1.14,.082,gold);
}
function museum(m,lod) {
  court(m,lod);
  floors(m,lod,0,.142,-.208,3.027,1.436,2,6,plaster,teal,.658);
  roof(m,1.633,3.37,1.748,.43,clay,brick,.251,lod);
  m.frustum(0,2.024,-.151,.704,.726,.692,cream,15);
  dome(m,0,2.207,-.145,.797,sea,gold);
  for(let i=0;i<4;i++)pillar(m,(i-1.5)*.425,.741,.276,1.396,.081,white,cream);
  gable(m,lod,0,1.627,.64,1.93,.788,.528,gold,cream,wood);
  stairs(m,0,.747,1.616,.315,stone,4,.107);
}
function studios(m,lod) {
  court(m,lod);
  floors(m,lod,0,.151,-.157,3.224,1.448,3,6,cream,blue,.529);
  for(const d of sides) {
    m.rod(.937+d*.423,1.775,-.317,.941,3.246,-.317,.054,red,7);
    for(let i=0;i<4;i++)m.rod(.937+d*(.411-.084*i),1.771+.318*i,-.317,
      .937-d*(.338-.081*i),2.081+.318*i,-.317,.026,red,5);
  }
  m.rod(.942,3.166,-.317,.94,3.643,-.317,.023,steel,7);
  bead(m,.94,3.621,-.317,.086,orange);
  gateway(m,lod,-.378,.583);
  m.frustum(-.58,2.033,0,.113,.124,.579,steel,7);
}
function dish(m,t){
  m.group(-.581,2.212,0,t*.443,()=>{
    m.group(0,0,0,0,()=>{
      m.lathe([[0,.041,.041,slate],[.083,.42,.42,steel],[.222,.711,.711,cream],[.238,.721,.721,white],
        [.21,.592,.592,cream],[.088,.071,.071,white],[.087,0,0]],13);
      m.rod(0,.096,0,0,.626,0,.031,steel,6);
      bead(m,0,.617,0,.071,navy);
    },1,.706);
  });
}
export function terraceCampus(m,lod,hospital=false) {
  court(m,lod);
  for(let j=-1;j<=1;j++){
    const x=j*1.07,n=j===0?7:5;
    if(hospital)terrace(m,lod,x,-.163,1.118,1.339,n,j?glass:teal,cream);
    else floors(m,lod,x,.118,-.243,1.041,1.26,n,3,cream,glass,.481);
    for(const d of sides)m.ellipsoid(x+d*.209,.333+n*.48,.092,.253,.111,.269,jade,8,4);
  }
  gateway(m,lod,0,.573,1.089,.93);
  if(hospital)m.group(.127,.065,1.022,.101,()=>vehicle(m,lod,false,gold,'W'),.626);
}
function course(m,lod){
  court(m,lod,3.814,2.274);
  floors(m,lod,0,.14,-.603,2.706,.811,3,5,cream,glass,.5);
  for(let i=0;i<12;i++){
    const a=j=>[Math.cos(j*tau/12)*1.291,.246,.298+Math.sin(j*tau/12)*.681];
    plank(m,...a(i),...a(i+1),.569,.067,slate);
    if(i%2===0)m.frustum(1.122*Math.cos(i*tau/12),.369,.298+.509*Math.sin(i*tau/12),.074,.023,.19,orange,6);
  }
  m.box(-.429,.709,.143,.062,1.022,.069,steel);
  m.box(-.429,1.067,.153,.229,.644,.164,navy);
  for(let j=-1;j<=1;j++)bead(m,-.429,1.074-.194*j,.236,.066,[red,gold,jade][j+1]);
}
function learner(m,t) {
  const a=t*.906;
  m.group(1.279*Math.sin(a),.189,.291+.692*Math.cos(a),Math.atan2(.692*Math.sin(a),1.279*Math.cos(a)),
    ()=>vehicle(m,false,true,orange),.506);
}

function library(m,lod) {
  court(m,lod);
  floors(m,lod,0,.158,-.119,3.192,1.487,3,6,cream,glass,.62);
  for(let j=-1;j<=1;j++){
    const x=j*1.073;
    gable(m,lod,x,2.114,-.113,1.114,1.784,.609,red,cream,teak);
    panes(m,x,2.198,.782,.496,.242,sky,cream,lod);
  }
  for(const s of sides)m.group(.384*s,.427,1.043,-.277*s,()=>{
    m.box(0,0,0,.779,.891,.211,teak);
    m.box(0,0,.127,.727,.838,.117,white);
    if(!lod)for(let j=-2;j<=2;j++)m.box(0,j*.133,.193,.551,.034,.015,steel);
  });
}

export function gardenRibbon(m,lod,cross=false) {
  court(m,lod);
  floors(m,lod,0,.135,-.32,2.837,1.382,3,6,teal,sky,.514,'curtain');
  for(const s of sides){
    const p=i=>{
      const u=i/14;
      const h=cross?1.32+1.07*s*(2*u-1)+.52*Math.sin(u*Math.PI):1.196+.819*s+.801*(1-Math.cos(u*Math.PI*1.162))*.477;
      return [(u-.5)*3.404,h,.413+s*.231];
    };
    for(let i=0;i<14;i++){
      plank(m,...p(i),...p(i+1),.791,.171,fern);
      const a=p(i),b=p(i+1);
      a[2]+=.384;b[2]+=.384;
      m.rod(...a,...b,.077,cream,6);
      if(!lod&&i%2===1)m.ellipsoid(a[0],a[1]+.136,a[2]-.19,.22,.118,.207,lime,8,5);
    }
  }
  gateway(m,lod,0,.427);
}

function junction(m,lod){
  court(m,lod);
  for(const d of sides)m.group(0,0,0,.541*d,()=>{
    const y=d>0?2.011:1.189;
    for(const s of sides)pillar(m,s*1.186,0,.154,y,.112,stone,cream);
    m.box(0,y,0,3.87,.237,.787,cream);
    for(const s of sides)m.box(0,y+.111,s*.349,3.891,.124,.107,slate);
  });
}
export const civic={
  jurong_east:[science,3.934,2.391],dhoby_ghaut:[museum,3.872,3.519],
  city_hall:[(m,l)=>colonnade(m,l,'city_hall'),3.826,3.695],
  caldecott:[studios,3.869,3.768,1,dish],
  prince_edward_road:[(m,l)=>{
    terraceCampus(m,l);
    m.group(0,1.807,.599,.211,()=>m.box(0,0,0,3.178,.633,.461,orange),1,0,.223);
    sign(m,0,1.691,.944,1.796,.467,'SCCC',teal);
  },3.821,3.797],
  ubi:[course,3.917,1.926,1,learner],
  lavender:[(m,l)=>{
    court(m,l);floors(m,l,0,.163,-.138,2.782,1.464,5,5,cream,glass,.51,'curtain');
    shelter(m,l,0,.618,3.12,1.026,1.107,sky);
    sign(m,-.486,.619,.867,1.286,.521,'ICA');
  },3.829,2.927],
  queenstown:[library,3.832,2.793],woodlands_south:[(m,l)=>terraceCampus(m,l,true),3.884,3.866],
  founders_memorial:[gardenRibbon,3.871,3.021],bahar_junction:[junction,3.891,2.938,1,(m,t)=>{
    m.group(0,1.324,0,.541,()=>train(m,{kind:'passing',line:teal,lod:false,seed:2},t),.887);
  }]
};

export function sands(m,lod){
  ripple(m,0,0,2.047,1.233,lod);
  for(let i=-1;i<=1;i++) {
    const x=1.042*i;
    for(const s of sides)m.group(x,1.502,s*.118,0,()=>{
      m.box(0,0,0,.832,2.821,.384,teal);
      for(let k=-4;k<=4;k++)m.box(0,k*.287,.21*s,.731,.245,.033,glass);
      for(const k of sides)m.box(.413*k,0,0,.089,2.866,.495,cream);
    },1,-.217*s);
  }
  m.ellipsoid(-.129,2.976,0,2.119,.291,.72,cream,19,7);
  m.ellipsoid(-.154,3.131,0,1.896,.174,.646,fern,18,6);
  m.ellipsoid(.044,3.276,.282,1.365,.06,.182,sky,16,5);
  for(let j=-4;j<=4;j++)m.ellipsoid(.347*j,3.235,-.177,.198,.194,.212,j%2?jade:lime,7,4);
  hull(m,.619,.109,.916,.586,red,lod);
}
function mile(m,lod){
  court(m,lod,3.881,2.593);
  for(let j=0;j<7;j++){
    const y=.193+j*.426,z=.583-j*.179;
    m.box(0,y+.189,z-.458,3.226,.446,1.046,plaster);
    m.box(0,y+.197,z+.079,3.137,.292,.071,teal);
    m.box(0,y+.389,z+.093,3.343,.086,.266,white);
    if(!lod)for(let i=-4;i<=4;i++){
      m.box(.333*i,y+.167,z+.141,.064,.292,.143,wood);
      if((i+j)%3===0)m.ellipsoid(i*.337,y+.436,z+.124,.116,.081,.084,fern,7,4);
    }
  }
  for(const d of sides){
    const x=1.671*d;
    m.tri([x,.169,-1.063],[x,.169,.887],[x,3.149,-1.058],clay);
    m.rod(x,.184,.884,x,3.154,-1.044,.063,plaster,7);
  }
  gateway(m,lod,0,.721,1.024,.83,teal);
}

export function duo(m,lod,arts=false){
  court(m,lod);
  for(const s of sides){
    const bottom=s*.751,top=s*(arts?1.071:.899);
    const h=s===1?3.394:2.899;
    m.group(bottom,.164,.012,-.255*s,()=>{
      for(let i=0;i<6;i++){
        const y=i*h/6,x=(top-bottom)*i/6+Math.sin(i*.552)*s*.17;
        m.box(x,y+h/12,0,1.186,h/6+.031,1.39,arts?teal:blue);
        for(const d of sides)m.box(x+d*.571,y+h/12,0,.079,h/6+.024,1.474,arts?gold:plaster);
        if(!arts){
          for(let j=-1;j<=1;j++){
            const a=x+.314*j,b=y+h/12+(j===0?.07:-.053);
            loop(m,a,b,.707,.179,.204,.022,cream,6);
          }
        }else{
          m.box(x,y+.028,.704,1.128,.054,.064,glass);
          if(!lod)m.box(x,y+h/12,.711,.054,h/6,.073,gold);
        }
        if(i===5)m.box(x,h+.053,0,1.303,.12,1.482,arts?gold:cream);
      }
    });
  }
  if(arts) {
    m.box(0,.698,.051,1.025,1.072,.83,white);
    for(let k=0;k<3;k++)m.box(0,k*.361+.297,.519,1.071-.142*k,.115,.343,slate);
  }else{
    gateway(m,lod,0,.621);
    bank(m,0,1.056,.479,lod);
  }
}

function skyline(m,lod,id){
  const lake=id==='jurong_lake_district',balcony=id==='tengah',round=id==='one_north';
  if(lake)ripple(m,0,0,1.972,1.322,lod);
  else court(m,lod,3.807,2.366);
  for(let i=-1;i<=1;i++) {
    const n=i===0?7:i>0?6:id==='great_world'?6:4;
    const x=1.082*i,z=(lake?-.431:-.147)-.144*Math.abs(i);
    if(round||balcony){
      terrace(m,lod,x,z,1.136,1.307,n,glass,balcony?plaster:steel,round);
    }else m.group(x,0,z,.133*i,()=>{
      floors(m,lod,0,.152,0,1.069,1.256,n,3,lake?gold:cream,i?blue:sky,.494,'curtain');
    });
  }
  if(lake){
    hull(m,.415,.063,.746,.52,teal,lod);
    m.tri([.412,.351,.701],[.431,1.157,.727],[.779,.356,.713],cream);
  }else if(round){
    m.ellipsoid(.186,1.148,.583,.917,.598,.68,sky,14,8);
    for(let j=0;j<4;j++)m.group(.177,1.145,.581,j*.785,()=>loop(m,0,0,0,.862,.587,.031,white,13));
  }else if(id==='tanjong_pagar'){
    for(const s of sides)m.box(s*1.324,.684,.771,.112,1.16,.126,wood);
    for(let j=-3;j<=3;j++) {
      const x=.463*j;
      for(const s of sides)m.rod(x,1.364,.621,x+.232*s,1.03,.978,.048,white,6);
    }
    m.box(0,1.39,.672,3.166,.071,.818,sky);
  }else{
    gateway(m,lod,0,.609);
    if(balcony&&!lod)cycle(m,-.686,.186,.962);
    if(id==='great_world')sign(m,0,1.139,.914,2.287,.466,'GREAT WORLD',teak);
  }
}
export const towers={
  marina_bay:[sands,4.368,3.532],nicoll_highway:[mile,3.966,3.311],
  bugis:[duo,3.977,3.761],
  ...Object.fromEntries(['one_north','downtown','tanjong_pagar','great_world','tengah','jurong_lake_district']
    .map(id=>[id,[(m,l)=>skyline(m,l,id),3.949,3.918]]))
};

function hive(m,lod){
  court(m,lod,3.939,2.586);
  for(let i=0;i<6;i++){
    const front=i>2,x=1.138*(i%3-1),z=front?.469:-.564,r=front?.559:.636,n=6+(!front?1:0)-(i%3===1?0:1);
    for(let j=0;j<n;j++){
      m.frustum(x,.328+j*.509,z,r*.805,r*.92,.383,teal,11);
      m.frustum(x,.514+j*.509,z,r*.883,r,.311,sand,11);
      m.frustum(x,.684+j*.509,z,r,r,.059,plaster,11);
      if(!lod)for(let k=-2;k<=2;k++)m.box(x+k*.183,.281+j*.509,z+r*.794,.024,.176,.026,gold);
    }
    m.frustum(x,.221+n*.509,z,r*.568,r*.58,.03,slate,11);
  }
}

function curveCampus(m,lod){
  court(m,lod);
  for(let j=0;j<4;j++){
    const y=.228+j*.682;
    const p=(i,h,z)=>[-1.621+i*.237,y+h,z+.221*Math.sin(i*.419)];
    for(let i=0;i<14;i++){
      m.quad(p(i,0,.492),p(i+1,0,.492),p(i+1,.681,.492),p(i,.681,.492),teal);
      m.quad(p(i,.681,.492),p(i+1,.681,.492),p(i+1,.68,-.814),p(i,.681,-.814),plaster);
      m.rod(...p(i,.679,.506),...p(i+1,.679,.506),.092,cream,6);
    }
    m.box(0,y+.284,-.273,3.267,.694,1.045,glass);
    if(!lod)for(let k=-2;k<=2;k++)m.ellipsoid(.422*k,y+.779,.541+.213*Math.cos(k*1.19),.233,.1,.15,lime,6,4);
  }
}

function campus(m,lod,id) {
  const poly=id==='tampines_west',hospital=id==='kent_ridge',bridge=id==='dover'||id==='maju';
  const modern=id==='punggol_coast'||id==='bencoolen';
  const hall=id==='stevens'||id==='bartley';
  const tile=id==='bartley'?teal:clay;
  court(m,lod,3.816,2.419);
  const levels=bridge||poly?4:5;
  for(const s of sides){
    m.group(.803*s,0,-.464,modern?s*.121:0,()=>{
      floors(m,lod,0,.164,0,1.604,1.032,levels,4,poly?plaster:cream,hall?teal:glass,.469,modern?'curtain':'bay');
      if(hall)roof(m,2.679,1.817,1.227,.393,tile,wood,.18,lod);
      if(modern)for(let k=-2;k<=2;k++)m.box(.334*k,1.513,.547,.057,2.177,.093,plaster);
    });
  }
  if(bridge){
    for(const d of sides)pillar(m,d*.923,.522,.139,1.161,.082,steel,cream,false);
    if(id==='dover') {
      sign(m,-.647,2.081,.139,1.02,.553,'SP',red,cream);
      for(const d of sides)m.ellipsoid(d*.716,1.631,.463,.751,.422,.531,0xc1c9d2,11,6);
      m.box(0,1.366,.456,2.896,.148,.949,white);
      for(let i=0;i<7;i++)m.box(-1.411+.136*i,.266+i*.163,.884,.148,.178,.616,glass);
    }else{
      m.group(0,0,.512,.142,()=>shelter(m,lod,0,0,3.367,.988,1.328,plaster));
      cycle(m,0,.128,.777,false,red);
    }
    return;
  }
  if(hall){
    const y=id==='stevens'?2.384:2.051;
    m.box(0,y/2+.089,.068,1.222,y,.906,cream);
    archWindow(m,0,.284,.547,.778,1.268,teal,plaster,true,lod);
    gable(m,lod,0,y+.077,.11,1.559,1.289,.757,tile,white,teak);
    if(id==='bartley')m.group(0,y+.331,.783,0,()=>{
      for(let j=0;j<5;j++)m.group(0,0,0,0,()=>m.tri([0,.259,.014],[-.103,0,.014],[.103,0,.014],gold),1,0,j*tau/5);
    });
    else loop(m,0,y+.321,.787,.159,.156,.043,teal,13);
    stairs(m,0,.672,.827,.333);
    return;
  }
  if(id==='bras_basah'){
    m.group(0,.452,.638,0,()=>{
      m.box(0,0,0,2.956,.152,1.183,blue);
      for(let j=-3;j<=3;j++)m.box(j*.413,.09,0,.042,.054,1.204,cream);
      for(let k=-1;k<=1;k++)m.box(0,.091,k*.474,3.043,.041,.058,cream);
    },1,.338);
  }else if(hospital){
    gateway(m,lod,0,.412,1.214,1.486);
    m.box(0,1.693,.564,1.23,1.147,.193,cream);
    m.box(0,1.688,.676,.309,.927,.084,teal);
    m.box(0,1.686,.676,.956,.323,.084,teal);
    m.group(.987,.099,.74,.218,()=>vehicle(m,lod,false,white,'H'),.529);
  }else if(poly){
    gable(m,lod,0,1.138,.332,2.693,1.242,.632,brick,cream,clay);
    gateway(m,lod,0,.504,1.893,1.027,red);
    for(const s of sides)pillar(m,1.163*s,.774,.142,1.086,.057,red,gold);
    sign(m,0,1.384,.98,.886,.333,'TP',red);
  }else if(modern){
    floors(m,lod,0,.794,.514,2.978,.673,2,6,plaster,glass,.409,'curtain');
    for(const s of sides)m.box(s*1.11,.467,.547,.109,.667,.113,steel);
    if(id==='punggol_coast'){
      sign(m,.833,1.249,.878,.944,.561,'SIT',red);
      cycle(m,-.622,.16,.921,false,red);
    }else for(let i=-3;i<=3;i++)m.ellipsoid(i*.417,1.784,.599,.226,.172,.296,i%2?lime:fern,7,5);
  }
}
const classes=['punggol_coast','bras_basah','bartley','kent_ridge','stevens','bencoolen','tampines_west','dover','maju'];
export const campuses={
  ...Object.fromEntries(classes.map(id=>[id,[(m,l)=>campus(m,l,id),3.857,
    id==='bartley'||id==='stevens'?3.317:id==='tampines_west'||id==='maju'?2.307:2.853]])),
  rochor:[(m,l)=>duo(m,l,true),4.247,3.839],upper_changi:[curveCampus,3.841,3.218],
  tan_kah_kee:[(m,l)=>clockTower(m,l,white,clay),3.658,3.841],nanyang_gateway:[hive,3.927,3.987],
  nanyang_crescent:[(m,l)=>gardenRibbon(m,l,true),3.886,2.781]
};
