// Shophouse streets are placed on walkable backdrop anchors, five tiles
// apart. Keep the verandas shallow so the workshops stay in the foreground.
import {
  archWindow,base,bead,blossom,brick,cedar,clay,cream,glass,gold,ink,
  jade,lantern,navy,panes,pillar,plantPot,plaster,red,roof,sand,sea,
  shade,sides,slate,stairs,steel,teak,white,wood,tau,
} from '../ports/masonry.js';
import { awning,basket } from '../ports/trade.js';
import { letters } from './letters.js';

const mint=0x80cdac,peach=0xf79677,gilt=0xffce6c,petal=0xed6093,green=0x5a973f;
function pot(m,x,y,z,r,lod,c=petal) {
  plantPot(m,x,y,z,r,wood);
  m.ellipsoid(x,y+r*1.65,z,r*1.23,r*1.12,r,green,7,4);
  if(lod)return;
  for(let i=-1;i<=1;i++)blossom(m,x+i*.71*r,y+(1.99-.24*Math.abs(i))*r,z+r*.81,r*.501,c);
}
function louvre(m,x,y,z,w,h,c,lod) {
  m.box(x,y,z,w,h,.053,shade(c,.62));
  if(!lod) {
    for(let j=-2;j<=2;j++)
      m.box(x,y+j*h*.181,z+.027,w*.929,h*.106,.039,c);
    for(const d of sides)m.box(x+d*w*.423,y,z+.028,.034,h,.039,c);
  }
}
function flatSunshade(m,y,h,r,c){
  m.box(-.287,y,0,2.436,h,r*2,c);
  m.frustum(.929,y,0,r,r,h,c,22);
}
function flats(m,lod) {
  base(m,3.59,1.79);
  flatSunshade(m,1.69,3.051,.723,cream);
  for(let i=0;i<3;i++){
    const y=.211+i;
    for(const s of sides){
      m.group(0,y,0,s===1?0:Math.PI,()=>{
        for(const dx of [-1.12,.22,.79]){
          const x=s*dx;
          panes(m,x,.428,.723,.433,.579,navy,jade,lod);
          if(!lod)m.box(x,.288,.764,.416,.02,.048,plaster);
        }
      });
    }
    for(let j=1;j<=5;j++)m.group(.929,y,0,Math.PI*j/6,()=>{
      panes(m,0,.413,.721,.299,.56,navy,jade,lod);
    });
    flatSunshade(m,y+.819,.079,.858,0xe0b495);
    flatSunshade(m,y+.886,.114,.875,white);
    for(const d of sides){
      for(let j=0;j<2;j++)m.box(-1.512,y+.425,(.331*j+.141)*d,.047,.537,.247,sea);
      m.box(-.627,y+.5,.748*d,.097,1.039,.167,0xf3cca0);
    }
    if(!lod){
      m.box(.395,y+.188,.803,.856,.204,.209,cream);
      for(let j=-2;j<=2;j++){
        const x=.391+j*.144;
        m.ellipsoid(x,y+.297,.867,.147,.109,.134,j%2?green:jade,7,4);
        bead(m,x,y+.349,.965,.061,i===1?gold:petal);
      }
    }
  }
  for(let j=0;j<3;j++)m.box(-.848+j*.186,1.751,.897,.114,3.226,.171,white);
  m.group(-.372,3.238,0,0,()=>roof(m,0,2.351,1.424,.367,clay,brick,.13,lod));
  m.frustum(.903,3.238,0,.834,.844,.159,cream,20);
  for(const d of sides) pot(m,d*1.32,.143,.833,.128,lod,d>0?gold:petal);
}
function roundMarket(m,lod) {
  const n=18;
  for (const [y,r,h,c] of [[.09,1.731,.18,slate],[.169,1.714,.068,white],[.67,1.304,1,teak],
    [1.15,1.516,.204,white],[1.274,1.59,.103,red],[1.357,1.562,.087,cream],
    [1.708,1.382,.689,steel],[2.099,1.582,.175,white],[2.162,1.612,.059,red],
    [2.3,1.437,.276,cream],[2.53,1.481,.316,slate],[2.744,1.921,.081,white]])m.frustum(0,y,0,r,r,h,c,n);
  m.frustum(0,2.57,0,1.471,1.927,.325,steel,n);
  m.frustum(0,2.855,0,1.875,.681,.19,0xc8cac4,n);
  for(let j=0;j<n;j++)m.group(0,0,0,tau*j/n,()=>{
    if(j%2===1){
      m.frustum(0,.656,1.423,.089,.103,1.015,cream,8);
      m.frustum(0,.293,1.423,.111,.106,.318,brick,8);
      m.box(0,1.736,1.39,.061,.713,.066,white);
    } else {
      m.box(0,.756,1.314,.51,.798,.035,navy);
      if(j!==0){
        m.box(0,.391,1.374,.682,.354,.319,cedar);
        basket(m,.114,.566,1.438,.154,j%3?gold:jade,lod);
        basket(m,-.184,.566,1.442,.144,j%3?red:peach,lod);
      }
    }
    for(let k=0;k<(lod?2:5);k++)m.box(0,1.464+(lod?.404:.117)*k,1.414,.513,.044,.106,0xc6bda8);
    if(!lod)m.rod(0,2.362,1.371,0,2.699,1.879,.022,navy,5);
  });
  m.box(0,1.193,1.633,1.354,.268,.066,brick);
  if(!lod)letters(m,0,1.192,1.672,1.19,.176,'TIONG BAHRU',white);
}
function bakehouse(m,lod) {
  base(m,2.876,2.069);
  m.box(0,1.445,-.114,2.423,2.576,1.432,white);
  for(const s of sides){
    pillar(m,1.144*s,.711,.142,1.339,.078,white,cream,false);
    pot(m,s*1.148,.169,.926,.166,lod,gold);
    m.group(s*1.215,0,-.114,s*1.571,()=>{
      for(let j=-1;j<=1;j++)louvre(m,j*.392,2.043,.018,.319,.716,jade,lod);
      panes(m,0,.828,.012,.876,.845,teak,plaster,lod);
    });
  }
  m.box(0,1.348,.622,2.46,.11,.153,plaster);
  m.box(0,.799,.64,2.036,1.244,.11,teak);
  for(const x of [-.614,-.061,.626]){
    const door=x>.4;
    panes(m,x,door?.758:.836,.714,door?.61:.461,door?1.12:.716,door?wood:ink,cedar,lod);
    if(door)bead(m,x+.181,.708,.813,.041,gold);
    else for(let j=0;j<2;j++){
      m.box(x,.545+.298*j,.777,.489,.071,.196,cedar);
      for(const s of sides){
        m.ellipsoid(x+s*.106,.643+.298*j,.787,.097,.075,.078,gold,7,4);
        if(!lod)m.rod(x+s*.106,.716+.298*j,.729,x+s*.106,.716+.298*j,.837,.015,cream,5);
      }
    }
    const center=x<-.4?-.752:x>.4?.752:0;
    archWindow(m,center,1.741,.606,.464,.584,sea,cedar,false,lod);
    for(const s of sides)louvre(m,center+s*.247,1.984,.742,.106,.521,jade,lod);
  }
  awning(m,0,1.505,.613,2.343,.623,jade,lod);
  m.box(0,2.533,.631,1.424,.242,.106,cream);
  if(!lod) letters(m,0,2.533,.689,1.259,.148,'BAKERY',teak);
  m.box(1.428,2.164,.603,.714,.065,.088,ink);
  m.rod(1.539,2.161,.609,1.539,1.973,.608,.024,ink);
  m.block(1.526,1.858,.608,.488,.318,.081,cedar);
  m.ellipsoid(1.526,1.856,.665,.172,.076,.056,gold,9,5);
  roof(m,2.793,2.746,1.968,.531,clay,brick,.461,lod);
}

function terrace(m,lod) {
  base(m,4.241,2.146);
  const walls=[0xf58ba2,mint,0xffbd60],shutters=[0xb54263,sea,0xaf5128];
  for(let j=0;j<3;j++)m.group((j-1)*1.357,0,0,0,()=>{
    const wall=walls[j],trim=shutters[j];
    m.box(0,1.337,-.163,1.355,2.38,1.513,wall);
    m.box(0,1.974,.698,1.349,1.142,.416,wall);
    m.box(0,1.373,.75,1.347,.167,.55,white);
    for(const d of sides){
      pillar(m,.582*d,.919,.159,1.165,.082,wall,white,false);
      m.box(.598*d,2.114,.945,.072,1.325,.137,white);
      m.box(.596*d,2.657,.951,.141,.211,.209,plaster);
      m.frustum(.596*d,2.892,.937,.073,.009,.279,white,6);
      archWindow(m,.246*d,1.798,.907,.407,.647,sea,white,false,lod);
      louvre(m,.246*d,1.977,.943,.312,.358,trim,lod);
      archWindow(m,.223*d,1.641,-.935,.369,.609,navy,white,false,true);
      if(!lod){
        blossom(m,.227*d,1.627,.949,.078,j===1?petal:jade);
        m.box(.582*d,.474,.997,.172,.201,.028,trim);
        m.box(.582*d,.479,1.013,.112,.123,.018,white);
        m.frustum(.578*d,1.18,.912,.133,.124,.104,white,6);
      }
    }
    archWindow(m,0,.198,.615,.604,1.002,teak,cream,true,lod);
    m.box(0,.534,.666,.058,.683,.044,trim);
    stairs(m,0,.699,.621,.218,0xc19176,3,.115);
    for(const y of [1.498,2.504,2.631])m.box(0,y,.939,1.344,.055,.121,white);
    roof(m,2.634,1.353,2.033,.427,clay,brick,.03,lod);
    if(!lod)pot(m,.411,.151,.952,.097,lod,jade);
  });
}
function corner(m,lod) {
  base(m,3.081,2.159,brick);
  const n=8,r=1.28;
  for(let i=0;i<3;i++){
    const y=.165+i*.959;
    m.frustum(0,y+.482,0,r,r,.967,i?0xd8332b:brick,n);
    m.frustum(0,y+.913,0,r+.079,r+.071,.109,0xf05c3c,n);
    m.frustum(0,y+.985,0,r+.092,r+.096,.047,gilt,n);
    for(let j=0;j<n;j++)m.group(0,y,0,(j+.5)*tau/n,()=>{
      const col=i?0x1d6457:teak;
      archWindow(m,0,.082,1.189,.638,.678,col,gold,!i,lod);
      if(i&&!lod) {
        for(const s of sides)louvre(m,s*.173,.352,1.232,.289,.467,jade,false);
        m.box(0,.073,1.246,.751,.078,.105,plaster);
      }
      pillar(m,-.471,1.217,0,.901,.06,0xef4938,gilt);
      if(!lod&&i===1&&j%2===0)lantern(m,.419,-.079,1.344,.119,red);
    });
  }
  m.frustum(0,3.262,0,1.471,.39,.407,brick,n);
  m.frustum(0,3.064,0,1.471,1.471,.099,red,n);
  for(let j=0;j<n;j++)m.group(0,0,0,j*tau/n,()=>{
    m.rod(0,3.094,1.469,0,3.503,.367,.039,clay,6);
  });
  m.frustum(0,3.492,0,.411,.376,.092,clay,n);
  for(const d of sides)pot(m,d*1.213,.174,.844,.183,lod);
}
function dumplings(m,lod){
  const sage=0x75c09f;
  base(m,2.652,2.019);
  m.box(0,1.397,-.072,2.325,2.511,1.516,sage);
  m.box(0,.787,.72,1.931,1.282,.081,teak);
  m.box(0,.897,.771,1.792,.961,.036,ink);
  m.box(0,.337,.856,1.814,.364,.321,wood);
  m.box(0,.513,.887,1.826,.073,.382,gold);
  for(let j=-3;j<=3;j++){
    const y=1.135-.067*Math.cos(j*1.537);
    m.rod(j*.213,1.461,.87,j*.213,y,.87,.014,plaster,4);
    m.frustum(j*.213,y-.034,.87,.129,.006,.209,j%3?jade:green,4);
    m.frustum(j*.213,y-.175,.87,.049,.117,.111,sand,4);
    if(!lod){
      for(let i=0;i<3;i++)
        m.box(j*.226,.581+.035*i,.921,.192,.035,.179,[white,petal,mint][i]);
    }
  }
  for(const s of sides){
    pillar(m,s*1.077,.809,.153,2.712,.105,cream,sage,false);
    pot(m,s*1.064,.157,.959,.148,lod,gold);
    for(let i=0;i<6;i++) {
      const y=.534+.342*i;
      m.box(s*1.077,y,.921,.16,.161,.04,sea);
      if(!lod)blossom(m,s*1.077,y,.95,.067,i%2?peach:plaster);
    }
    m.group(1.171*s,0,0,s*Math.PI*.5,()=>{
      panes(m,0,1.989,.008,.896,.623,sea,cream,lod);
      panes(m,0,.867,.011,.646,.656,teak,plaster,lod);
    });
  }
  for(const x of [-.631,0,.631]) {
    archWindow(m,x,1.95,.7,.481,.572,navy,cream,false,lod);
    louvre(m,x,2.114,.732,.39,.316,jade,lod);
  }
  for(const y of [1.356,1.852,2.559]) m.box(0,y,.775,2.486,.113,.212,cream);
  m.block(0,1.607,.879,1.632,.397,.174,0x123d3e);
  if(!lod){
    letters(m,0,1.614,.971,1.444,.194,'KIM CHOO',gilt);
    for(const d of sides)lantern(m,d*.884,1.24,1.028,.126,red);
  }
  roof(m,2.739,2.548,1.939,.363,clay,brick,.127,lod);
}
function hub(m,lod){
  base(m,3.856,2.736);
  const n=22;
  m.frustum(0,.481,0,1.37,1.39,.642,sea,n);
  const panel=0x2a657c,cap=0xe9ae82;
  for(let i=0;i<5;i++){
    const y=.818+.57*i,r=1.565;
    m.frustum(0,y+.241,0,r,r,.561,panel,n);
    for(let j=0;j<n;j++)m.group(0,y,0,(j+.5)*tau/n,()=>{
      m.box(0,.195,1.548,.397,.356,.024,(j+i)%3?0x528ca2:glass);
      if(!lod) m.box(0,.199,1.579,.026,.38,.037,navy);
    });
    m.frustum(0,y+.424,0,1.667,1.621,.124,cap,n);
    m.frustum(0,y+.485,0,1.644,1.649,.059,white,n);
  }
  for(let j=-1;j<=1;j++){
    m.box(.637*j,2.376,j===0?1.657:1.521,.133,3.282,.172,0xf39978);
    if(!lod)m.box(.637*j,2.381,j===0?1.747:1.611,.038,3.257,.03,cream);
  }
  m.frustum(0,3.69,0,1.617,1.312,.182,cream,n);
  m.frustum(0,3.885,0,1.088,1.089,.246,steel,n);
  m.frustum(0,4.047,0,1.316,1.281,.099,white,n);
  for(let i=0;i<13;i++){
    const a=(i-6)*.173,x=Math.sin(a)*1.34,h=.423*Math.cos(a)+3.97;
    m.box(x,h,1.117,.25,.084,1.431,0xb4bcb5);
    m.box(x,h-.073,1.813,.245,.105,.068,cream);
  }
  m.block(0,.406,1.357,1.641,.592,.567,navy);
  m.box(0,.753,1.455,1.973,.237,.516,teak);
  if(!lod)letters(m,0,.743,1.723,1.377,.163,'HDB HUB',gold);
  for(let i=-2;i<=2;i++)m.box(.309*i,.41,1.658,.263,.481,.032,i%2?glass:sea);
  for(const s of sides)pot(m,1.196*s,.163,1.25,.227,lod,0xea703a);
}
function library(m,lod){
  base(m,3.853,2.619);
  m.box(0,1.585,-.14,3.443,2.94,1.813,0xa5293e);
  for(const s of sides){
    m.group(0,0,s===1?0:-.279,s>0?0:Math.PI,()=>{
      for(const y of [1.372,2.103]){
        m.box(0,y,.773,3.102,.36,.047,navy);
        for(let j=-6;j<=6;j++)m.box(j*.226,y,.801,.19,.304,.038,j%2?0x456378:0x637d87);
      }
      for(const x of [-1.619,-.814,.814,1.619])pillar(m,x,.866,.146,2.541,.079,white,cream,false);
      for(const y of [.931,1.676,2.396])m.box(0,y,.799,3.439,.079,.106,0xce3c47);
    });
    m.group(1.716*s,0,-.111,1.571*s,()=>{
      for(const y of [1.342,2.013])panes(m,0,y,.035,1.489,.39,navy,steel,lod);
    });
    pot(m,1.417*s,.151,1.151,.218,lod);
  }
  stairs(m,0,.955,1.922,.304,slate,4,.092);
  m.box(0,.602,.793,1.797,.863,.117,ink);
  for(let i=-2;i<=2;i++)m.box(i*.292,.601,.863,.252,.558,.064,i%2?navy:glass);
  m.block(0,1.008,1.033,1.95,.11,.673,plaster);
  m.block(0,2.842,-.088,3.619,.744,2.118,cream);
  for(const s of sides) {
    for(let j=0;j<5;j++)m.box((.598+j*.222)*s,2.833,.978,.076,.256,.039,teak);
    m.group(.172*s,2.87,.989,-s*.261,()=>{
      m.box(0,0,0,.331,.367,.048,0x2a5fac);
      m.box(0,.018,.033,.247,.294,.034,white);
    },1,0,s*.235);
  }
  m.box(0,3.241,-.088,3.716,.087,2.224,white);
}

export const heritage={
  tb_flats:[flats,3.638,3.637],tb_market:[roundMarket,3.89,3.026],tb_bakery:[bakehouse,3.281,3.379],
  jc_terrace:[terrace,4.229,3.173],jc_corner:[corner,3.066,3.59],jc_kim_choo:[dumplings,2.61,3.161],
  tp_hub:[hub,3.849,4.411],tp_library:[library,3.849,3.269],
};
