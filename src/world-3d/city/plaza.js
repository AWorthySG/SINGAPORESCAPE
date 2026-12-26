import {
  badge,bead,blossom,brass,brick,cedar,clay,cream,glass,gold,ink,jade,
  lantern,loop,navy,paver,plaster,red,roof,rosette,sand,sea,sides,slate,
  steel,stone,tau,teak,templeRoof,white,wood,
} from '../ports/masonry.js';
import { stroke } from '../../preview-3d/models/figure.js';
import { cup } from './shops.js';
import { stool } from './street.js';
import { umbrella } from './shore.js';

const pink=0xf3478d,leaf=0x76b72e,violet=0x9143cb,lilac=0xdf83eb,sky=0x6ce0ea,
  water=0x39b9dd,tangerine=0xff8a31,copper=0xbe704e,stoneGold=0xd0a886;

function tile(m,x,y,z,r,c,lod) {
  m.box(x,y,z,r,r,.034,cream);
  m.box(x,y,z+.017,r*.9,r*.9,.021,c);
  if(lod)return;
  for(const i of sides)for(const j of sides)
    m.ellipsoid(x+r*.175*i,y+r*.175*j,z+.04,r*.128,r*.127,.021,white,5,3);
  bead(m,x,y,z+.049,r*.092,gold);
}

function glazed(m,lod) {
  m.lathe([[.012,0,0,teak],[.013,.265,.265,wood],[.124,.351,.351,0x9c4532],
    [.363,.417,.417,0x90352d],[.592,.387,.387,0xc0603a],[.727,.286,.286,teak],
    [.799,.252,.252,copper],[.861,.294,.294,teak],[.888,.289,.289,copper],
    [.884,.235,.235,teak],[.728,.226,.226,ink],[.694,0,0]],16,true);
  for(const d of sides)m.group(0,0,0,d<0?0:Math.PI,()=>{
    const path=[];
    for(let j=0;j<=11;j++){
      const a=j*.219-1.176;
      path.push([.42*Math.sin(a),.419+.088*Math.sin(2.9*a),.419*Math.cos(a)]);
    }
    stroke(m,path,.033,gold,5);
    if(!lod){
      for(let j=0;j<6;j++){
        const [x,y,z]=path[1+j];
        m.tri([x-.042,y,z],[x+.045,y+.079,z+.017],[x+.036,y,z+.033],gold);
      }
      m.ellipsoid(.38,.391,.197,.11,.071,.093,plaster,7,4);
      bead(m,.367,.424,.26,.019,ink);
    }
  });
}
function censer(m,lod) {
  for(let i=0;i<3;i++)m.group(0,0,0,tau*i/3,()=>{
    m.rod(0,.038,.278,0,.22,.173,.061,brass,6);
    bead(m,0,.047,.277,.054,gold);
  });
  m.ellipsoid(0,.341,0,.389,.271,.356,brass,12,6);
  m.frustum(0,.525,0,.334,.41,.149,gold,13);
  m.frustum(0,.606,0,.334,.344,.017,teak,13);
  for(const d of sides)loop(m,.364*d,.51,.018,.116,.129,.032,gold,10);
  if(!lod)blossom(m,0,.324,.349,.081,gold);
  for(let j=-1;j<=1;j++){
    const x=j*.086;
    m.rod(x,.593,0,x*1.344,1.104,.051,.018,red,5);
    m.rod(x*1.344,1.104,.051,x*1.484,1.193,.045,.018,stone,4);
    bead(m,x*1.484,1.191,.045,.024,tangerine);
  }
}
function smoke(m,t) {
  for(let i=0;i<3;i++){
    const u=(t*.796+i/3)%1,r=.057*(1-u);
    m.ellipsoid(Math.sin(t*3+u*5)*.101,1.256+.435*u,-u*.151,r,.089*(1-u),r,0xe1deca,6,4);
  }
}
function littleShrine(m,lod) {
  m.block(0,.068,0,.458,.136,.491,stone);
  m.box(0,.412,0,.148,.641,.157,brick);
  m.block(0,.682,0,.856,.135,.651,clay);
  m.box(0,1.017,-.127,.791,.68,.342,brick);
  m.box(0,.995,.047,.676,.546,.032,teak);
  for(const d of sides) {
    m.frustum(.336*d,1.012,.258,.053,.053,.611,red,8);
    m.frustum(.339*d,.928,.26,.061,.061,.209,gold,8);
  }
  templeRoof(m,1.363,1.03,.811,.298,red,gold,lod);
  m.frustum(-.183,.823,.184,.057,.057,.164,cream,7);
  m.frustum(-.183,.979,.184,.051,0,.164,gold,6);
  bead(m,.124,.839,.177,.106,tangerine);
  badge(m,.069,1.11,.087,.121,gold,6);
}

function stoneGuard(m,lod,wall=false) {
  const c=wall?0xb28c6a:0xcba395,trim=wall?stone:0x8d7379;
  if(wall) {
    m.ellipsoid(0,.54,-.112,.623,.589,.314,trim,9,5);
    for(let i=-2;i<=2;i++)m.ellipsoid(i*.234,.092,-.034,.192,.117,.22,i%2?c:stone,7,4);
    rosette(m,-.412,.226,.164,.227,jade,5);
  }else{
    m.block(0,.108,0,1.029,.184,.72,trim);
    m.block(0,.219,0,1.061,.079,.769,c);
    if(!lod)for(let i=-2;i<=2;i++)badge(m,i*.174,.124,.371,.072,gold);
    bead(m,.31,.413,.315,.183,plaster);
  }
  m.group(0,wall?-.102:0,wall?.146:0,wall?.631:0,()=>{
    m.ellipsoid(0,.61,-.091,.31,.366,.281,c,9,6);
    for(const d of sides){
      m.ellipsoid(.181*d,.475,.124,.115,.203,.134,trim,8,4);
      m.ellipsoid(.214*d,.367+(d>0?.152:0),.246,.152,.099,.121,c,8,5);
    }
    m.ellipsoid(0,.963,0,.384,.344,.321,c,10,7);
    for(let i=0;i<10;i++){
      const a=i*tau/10;
      const x=.323*Math.sin(a),y=.959+.312*Math.cos(a);
      bead(m,x,y,.002,.122,trim);
      if(!lod)bead(m,x,y,.094,.061,c);
    }
    for(const d of sides){
      m.ellipsoid(.077*d,.862,.26,.123,.102,.131,plaster,8,4);
      bead(m,.143*d,.991,.28,.049,ink);
      m.rod(.062*d,1.041,.31,.235*d,1.081,.252,.034,trim,6);
    }
    m.ellipsoid(0,.913,.374,.071,.053,.06,trim,7,4);
    m.frustum(0,.684,.214,.097,.113,.062,gold,8);
  });
}
function pillar(m,lod){
  m.block(0,.11,0,.834,.204,.779,stone);
  m.block(0,.278,0,.736,.144,.709,stoneGold);
  m.frustum(0,.621,0,.302,.27,.618,paver,8);
  m.group(.014,.917,0,.229,()=>m.frustum(0,0,0,.25,.276,.201,stoneGold,8),1,.176,.302);
  m.frustum(0,.431,0,.344,.327,.086,stone,8);
  for(let i=0;i<6;i++){
    const a=i*.52-1.554;
    rosette(m,.338*Math.sin(a),.335+i*.118,.321*Math.cos(a),lod?.124:.187,i%2?jade:leaf,4,.627);
  }
  if(!lod)for(let i=0;i<3;i++)badge(m,0,.578+.119*i,.281,.053,plaster);
}
function stand(m,c=red){
  m.frustum(0,.091,0,.184,.166,.174,slate,8);
  m.frustum(0,.877,0,.066,.048,1.697,c,8);
  for(const y of [.211,.367,1.461,1.676])m.frustum(0,y,0,.084,.088,.048,gold,8);
  bead(m,0,1.785,0,.098,c);
}
function fixture(m,lod,c=red,tree=false){
  stand(m,tree?sea:c);
  const n=tree?5:2;
  for(let i=0;i<n;i++)m.group(0,1.557,0,i*tau/n+1.571,()=>{
    const tint=tree?[gold,red,mint,rose,0xab84fc][i]:red;
    m.curve([[0,0,0,.029,tree?jade:teak],[0,.176,.203,.037,tree?sea:wood],
      [0,.137,.458,.032,tree?sea:wood],[0,.038,.483,.023]],6);
    lantern(m,0,-.134-(i%2)*.091,.488,.121,tint);
    if(!lod)bead(m,0,.125,.477,.052,gold);
  });
  if(!tree)lantern(m,0,1.371,.18,.154,red);
}
const mint=0x92d895,rose=0xef7391;
function lamp(m,lod,ghost=false,cloud=false){
  const c=ghost?wood:cloud?sea:navy;
  m.block(-.228,.067,0,.332,.139,.368,stone);
  m.curve([[-.24,.136,0,.077,c],[-.267,1.009,0,.056,c],[-.213,1.444,0,.053,c],
    [-.11,1.597,0,.051,c],[.251,1.592,0,.055,c],[.297,1.379,0,.034]],7);
  for(const y of [.212,.777,1.326])m.frustum(-.253,y,0,.091,.086,.071,gold,7);
  const hue=ghost?0x6defb2:cloud?0xe6ffc4:0xff8d42;
  lantern(m,.286,1.214,0,.192,hue);
  m.frustum(.286,1.453,0,.254,.097,.119,c,8);
  if(!lod) {
    for(let j=-1;j<=1;j++)m.frustum(.286,1.221+.089*j,0,.192-.017*Math.abs(j),.192-.017*Math.abs(j),.012,cream,10);
    rosette(m,-.313,.147,0,.213,leaf,5,.73);
  }
}
function altar(m,lod) {
  for(const x of sides)for(const z of sides)m.box(x*.421,.189,z*.241,.097,.382,.094,teak);
  m.block(0,.367,0,1.096,.113,.691,wood);
  m.box(0,.442,0,.519,.039,.73,red);
  m.box(0,.311,.354,.519,.279,.037,red);
  m.box(0,.212,.382,.536,.053,.047,gold);
  m.group(-.103,.464,-.1,0,()=>censer(m,lod),.396);
  for(let j=0;j<3;j++)bead(m,-.374+.062*j,.496+.027*(j%2),.142,.079,j===1?red:tangerine);
  m.frustum(.346,.53,.067,.056,.064,.286,cream,7);
  m.frustum(.346,.727,.067,.061,0,.147,gold,6);
  m.frustum(.117,.508,.217,.082,.127,.092,navy,9);
  m.ellipsoid(.117,.561,.217,.121,.062,.12,white,8,4);
}

function jardin(m,lod,kind='tile') {
  const tileBox=kind==='tile',bird=kind==='bird',orchid=kind==='orchid';
  if(tileBox){
    m.block(0,.211,0,1.317,.401,.659,clay);
    for(let i=-2;i<=2;i++)for(const s of sides)
      m.group(0,0,0,s<0?0:Math.PI,()=>tile(m,i*.241,.205,.335,.239,i%2?sea:clay,lod));
    for(const h of [.07,.373])m.block(0,h,0,1.371,.069,.753,plaster);
  }else {
    m.frustum(0,.129,0,.409,.459,.234,stone,orchid||bird?12:4);
    m.frustum(0,.242,0,.48,.479,.086,plaster,orchid||bird?12:4);
    m.frustum(0,.301,0,.434,.442,.061,teak,orchid||bird?12:4);
  }
  if(bird) {
    m.ellipsoid(.042,.59,0,.418,.307,.287,jade,10,6);
    m.ellipsoid(-.233,.921,0,.245,.213,.222,leaf,9,6);
    m.ellipsoid(.08,.631,.196,.269,.177,.122,leaf,9,5);
    m.group(-.457,.886,.033,0,()=>m.frustum(0,0,0,.087,0,.159,tangerine,5),1,0,1.571);
    bead(m,-.343,.958,.188,.029,ink);
    m.ellipsoid(.409,.716,0,.142,.165,.102,leaf,7,4);
    if(!lod)for(let i=-2;i<=2;i++)blossom(m,.136*i,.336,.278,.081,i%2?pink:white);
    return;
  }
  const r=tileBox?.371:.267;
  for(let j=-1;j<=1;j++){
    const x=j*r,y=tileBox?.404:.31;
    const h=tileBox?.638:orchid?.858:.932;
    m.rod(0,y,.012,x,h,0,.037,orchid?jade:wood,5);
    rosette(m,x*.89,tileBox?h-.138:orchid?y:h-.121,.02,.289,jade,lod?4:7,.536);
    if(orchid)m.rod(x,h-.137,0,x*1.192,h+.056,.129,.021,leaf,5);
    for(let i=0;i<(lod?1:3);i++){
      const a=i*2.133+j,r=tileBox?.123:.089;
      blossom(m,x+Math.sin(a)*r,h+r*Math.cos(a)-.067*Math.abs(j),.163+Math.sin(j*3+i)*r,
        tileBox?.148:orchid?.138:.115,tileBox||orchid?(i===1?rose:pink):white);
    }
  }
}
function fountain(m,lod,ornate=false) {
  const r=ornate?.984:.665,n=ornate?10:14,h=ornate?.386:.262;
  m.frustum(0,h*.5,0,r*.98,r,h,ornate?sea:stone,n);
  for(const y of [.064,h])m.frustum(0,y,0,r*1.031,r*1.033,.082,ornate?gold:paver,n);
  m.frustum(0,h+.057,0,r*.866,r*.865,.044,water,n);
  for(let j=0;j<n;j++)m.group(0,0,0,(j+.5)*tau/n,()=>{
    if(ornate) {
      tile(m,0,h*.53,r*.948,.274,j%2?red:sea,lod);
      tile(m,-.301,h*.53,r*.915,.275,j%2?sea:clay,lod);
    }
    m.box(0,h+.054,r*.915,r*6.032/n,.073,.126,ornate?cream:plaster);
  });
  if(!ornate)return;
  m.lathe([[.389,.316,.316,plaster],[.519,.294,.294,cream],[.607,.173,.173,sea],
    [.751,.128,.128,plaster],[.819,.19,.19,clay],[.992,.482,.482,gold],
    [1.035,.489,.489,white],[1.078,.45,.45,water],[1.089,0,0]],12,true);
  m.ellipsoid(0,1.216,0,.164,.206,.158,gold,9,6);
  rosette(m,0,1.348,0,.213,jade,6,.777);
  for(let j=0;j<6;j++)m.group(0,0,0,j*tau/6,()=>{
    m.curve([[0,1.046,.371,.026,sky],[0,1.043,.499,.032,water],
      [0,.88,.604,.029,sky],[0,.472,.682,.022]],5);
  });
}
function flow(m,t,ornate=false) {
  const y=ornate?.46:.341,r=ornate?.681:.382;
  for(let j=0;j<(ornate?6:4);j++)m.group(0,y,0,j*tau/(ornate?6:4),()=>{
    const u=(t*1.673+j*.126)%1;
    if(!ornate){
      m.curve([[0,0,0,.043,water],[0,.397,.053,.049,sky],
        [0,.533,.199,.036,sky],[0,.462,.346,.029,water],[0,.311,.371,.015]],6);
      bead(m,0,.279-.243*u*u,r,.048-u*.021,sky);
    }else bead(m,0,.578-.54*u*u,r-.192*(1-u)**2,.044,sky);
    m.group(0,.037,r,0,()=>loop(m,0,0,0,.141*u,.134*u,.012,white,8),1,1.57);
  });
}
function table(m,lod) {
  m.group(0,0,0,0,()=>umbrella(m,jade,lod),1.28);
  m.frustum(0,.344,0,.133,.117,.682,steel,8);
  m.frustum(0,.704,0,.49,.49,.097,cream,14);
  m.frustum(0,.675,0,.509,.509,.03,navy,14);
  for(const d of sides){
    m.group(d*.586,0,.301,0,()=>stool(m),.829);
    cup(m,d*.22,.75,-.013,white,true);
  }
  m.frustum(0,.776,.227,.124,.163,.045,sea,10);
  for(let j=-1;j<=1;j++)m.box(.083*j,.821,.225,.08,.072,.147,j===0?pink:mint);
}
function crystal(m,lod) {
  for(let i=0;i<8;i++){
    const a=tau*i/8;
    m.ellipsoid(.346*Math.sin(a),.102,.335*Math.cos(a),.179,.149,.163,i%2?slate:0x513455,6,4);
  }
  for(let i=-1;i<=1;i++)m.group(.241*i,.06,.034*i,i*.472,()=>{
    const h=i===0?1.183:.674;
    m.frustum(0,h*.368,0,.159,.197,h*.739,violet,5);
    m.frustum(0,h*.836,0,.197,0,h*.301,lilac,5);
    if(!lod)m.rod(.117,.241,.126,.117,h*.737,.147,.014,pink,4);
  },1,0,-.301*i);
}
function standFire(m,lod){
  for(let i=0;i<3;i++)m.group(0,0,0,tau*i/3,()=>{
    m.rod(0,.056,.343,0,.437,.207,.066,slate,6);
    m.frustum(0,.045,.345,.107,.071,.08,ink,6);
    if(!lod)loop(m,0,.381,.337,.094,.114,.026,steel,9);
  });
  m.frustum(0,.397,0,.266,.405,.294,slate,10);
  m.frustum(0,.564,0,.443,.453,.076,ink,10);
  m.frustum(0,.614,0,.373,.391,.036,violet,10);
  for(let i=0;i<8;i++)m.group(0,0,0,tau*i/8,()=>badge(m,0,.444,.354,.083,lilac),1,.323);
}
function flicker(m,t){
  for(let i=0;i<5;i++)m.group(0,.608,0,i*tau/5,()=>{
    const h=.544+.241*Math.sin(5.119*t+2.22*i);
    m.curve([[0,0,.174,.144,violet],[.05,h*.367,.117,.116,lilac],
      [-.03,h*.78,.117,.066,0xfed1ff],[.092,h,.087,.003]],7);
  });
}
function mural(m,lod) {
  for(const d of sides){
    m.frustum(d*.728,.678,0,.043,.047,1.361,sea,7);
    m.box(d*.729,.081,0,.163,.166,.159,paver);
  }
  m.block(0,.867,0,1.508,.933,.125,jade);
  m.box(0,.856,.061,1.393,.812,.043,sky);
  m.box(0,.582,.076,1.394,.222,.028,sand);
  roof(m,1.388,1.711,.48,.137,clay,brick,.128,lod);
  bead(m,-.444,1.078,.064,.108,gold);
  for(let j=0;j<4;j++){
    const x=.387-.291*j,h=.567-.066*j;
    m.box(x,.537+h*.5,.102,.27,h,.039,[cream,pink,plaster,white][j]);
    m.box(x,.529+h,.122,.287,.064,.049,brick);
    m.box(x,.642,.142,.098,.214,.029,sea);
    if(!lod)for(const d of sides)m.box(x+.067*d,.594+h*.576,.142,.081,.098,.034,navy);
  }
  m.group(.742,0,.137,0,()=>jardin(m,lod,'orchid'),.497);
}

function cagePole(m,lod){
  stand(m,wood);
  m.rod(-.653,1.628,0,.649,1.628,0,.043,cedar,7);
  for(let i=-1;i<=1;i++)m.group(.466*i,.862+.212*Math.abs(i),i?.009:.237,0,()=>{
    m.rod(0,.401,0,0,.769-.219*Math.abs(i),0,.016,brass,5);
    m.frustum(0,0,0,.186,.19,.047,teak,9);
    m.frustum(0,.367,0,.183,.033,.161,gold,9);
    for(let j=0;j<9;j++)m.group(0,0,0,j*tau/9,()=>m.rod(0,0,.169,0,.301,.169,.009,brass,4));
    m.ellipsoid(0,.113,0,.085,.082,.051,i?leaf:glass,8,4);
    bead(m,.051,.174,.02,.057,i?gold:navy);
    if(!lod){
      bead(m,.068,.188,.072,.016,ink);
      m.tri([.093,.187,.034],[.147,.161,.026],[.085,.151,.051],red);
    }
  });
  m.rod(0,1.616,0,0,1.629,.266,.038,cedar,6);
}
function pole(m){
  for(const d of sides){
    m.frustum(d*.719,.741,0,.047,.041,1.467,steel,7);
    m.frustum(d*.719,.087,0,.109,.113,.136,stone,8);
  }
  m.rod(-.833,1.351,0,.839,1.351,0,.031,wood,6);
}
function clothes(m,t){
  for(let i=0;i<3;i++){
    const x=(i-1)*.433,c=[pink,white,sea][i],h=i===0?.461:.638;
    const point=(j,s)=>[x+s*.168,1.361-h*j*.25,Math.sin(t*2.271+j*.572+i)*j*.044];
    for(let j=0;j<4;j++)m.quad(point(j,-1),point(j,1),point(j+1,1),point(j+1,-1),i===2&&j===2?white:c);
    for(const s of sides)m.box(x+.12*s,1.351,.021,.036,.093,.076,cedar);
  }
}
function flagStand(m) {
  stand(m,brass);
  bead(m,0,1.729,0,.078,red);
}
function pennants(m,t){
  for(let j=0;j<3;j++)for(let i=0;i<4;i++) {
    const point=(k,v)=>[k*.242,1.684-.391*j-v*.274+.083*Math.sin(2*t-.677*k+.23*j)*k*.25,
      .116*Math.sin(3*t+.86*k+j*.614)*k*.25];
    m.quad(point(i,0),point(i,1),point(i+1,1),point(i+1,0),[red,cream,leaf,plaster,sky,violet,gold][(i+2*j)%7]);
  }
}
function string(m) {
  m.rod(-.916,1.953,0,0,1.891,0,.014,teak,5);
  m.rod(0,1.891,0,.916,1.953,0,.014,teak,5);
}
function bob(m,t){
  m.group(0,1.891,0,t*.2,()=>{
    m.rod(0,0,0,0,-.166,0,.021,gold);
    lantern(m,0,-.373,0,.211,red);
    for(const d of sides)m.frustum(0,-.374+.11*d,0,.187,.189,.027,gold,10);
  },1,.186*Math.sin(t*1.79),.196*Math.cos(t*1.51));
}

export const plaza={
  lamp:[lamp,.881,1.659],dragon_jar:[glazed,.87,.913],incense_urn:[censer,1.019,1.247,1,smoke],
  roadside_shrine:[littleShrine,1.063,1.77],stone_lion:[stoneGuard,1.076,1.464],
  lantern_post:[fixture,1.243,1.881],planter_box:[(m,l)=>jardin(m,l,'white'),1.066,1.14],
  orchid_planter:[(m,l)=>jardin(m,l,'orchid'),1.088,1.146],topiary:[(m,l)=>jardin(m,l,'bird'),1.07,1.168],
  fountain_small:[fountain,1.373,.933,1,flow],broken_pillar:[pillar,.866,1.143],
  lion_stone:[(m,l)=>stoneGuard(m,l,true),1.347,1.286],prayer_flags:[flagStand,1.131,1.914,1,pennants],
  cloud_lantern:[(m,l)=>lamp(m,l,false,true),.918,1.717],rift_crystal:[crystal,1.063,1.316],
  void_brazier:[standFire,.987,1.449,1,flicker],ghost_lantern:[(m,l)=>lamp(m,l,true),.964,1.651],
  offering_table:[altar,1.104,.99],
  peranakan_fountain:[(m,l)=>fountain(m,l,true),2.06,1.669,1,(m,t)=>flow(m,t,true)],
  kopitiam_parasol:[table,1.813,2.193],lantern_tree:[(m,l)=>fixture(m,l,red,true),1.343,1.912],
  tiled_planter:[jardin,1.42,.992],mural_board:[mural,1.937,1.571],
  birdcage_pole:[cagePole,1.37,1.917],laundry_pole:[pole,1.746,1.577,1,clothes],
  five_foot_lantern:[string,.557,1.989,1,bob],
};
