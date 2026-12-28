import { trimBench, kopitiam, press, sundries, inlay } from './sundries.js';
import { kite } from '../../preview-3d/models/kite.js';
import { badge, bead, board, bench, leaf, blossom, loop, plantPot, rosette, sides, sidesOf, stroke, tau,
  gold, pearl, ink, jade, jute, pink, grape, red, teak, wood, cedar, silver, slate, glass, ocean, lime,
  sand, terracotta, stones, shade } from './details.js';

import {vessel as pot,flask as bottle,cup,steamer,teaTin,textile,latheBench,flywheel as disc,wheel} from './studio.js';
import {canvasShade,courses} from '../../preview-3d/carpentry.js';
import {surface,finish as F} from '../../preview-3d/surfaces.js';
import {arch,embers,pan} from './hearth.js';

function cog(m,x,y,z,r,n=8) {
  loop(m,x,y,z,r*.697,r*.697,r*.229,gold,n);
  for (let i=0;i<n;i++) m.group(x,y,z,0,()=>{
    m.box(0,r,0,r*.336,r*.345,r*.424,gold);
  },1,0,i*tau/n);
}
function blade(m,x,y,z) {
  m.group(x,y,z,0,()=>{
    m.block(0,0,0,.55,.031,.156,silver,.012);
    for (let i=0;i<8;i++) m.tri([-.25+.06*i,0,.063],[-.22+.06*i,0,.127],[-.19+.06*i,0,.063],silver);
    m.block(.331,0,0,.172,.059,.202,gold);
    m.box(.344,.032,0,.071,.012,.117,teak);
  },1,.25,.028);
}
function vice(m,x,y,z) {
  m.block(x,y+.103,z,.246,.204,.21,slate);
  for (const d of sides) m.box(x,y+.216,z+d*.096,.259,.061,.047,silver);
  m.rod(x,y+.109,z,x,y+.109,z+.172,.039,silver,7);
  m.rod(x,y+.011,z+.151,x,y+.207,z+.151,.011,ink,6);
}
function tools(m,o,lod) {
  const type=o.def.type;
  const y=.584;
  bench(m,0,y-.069,0,1.224,.746);
  if(!lod)trimBench(m,y-.069,1.224,.746);
  sundries(m,type,lod);
  m.box(0,.179,0,.942,.062,.426,teak);
  if(type==='homebench'){
    board(m,0,.863,-.286,1.104,.501,cedar);
    for(let i=-2;i<=2;i++){
      m.rod(i*.157,.738,-.208,i*.157,1.029,-.208,.024,i%2?teak:silver,6);
      m.block(i*.157,.996,-.207,i%2?.119:.074,.076,.091,slate,.019);
    }
    m.frustum(-.441,.681,.091,.086,.111,.196,ocean,9);
    m.block(0,.33,.042,.862,.309,.468,0x266884);
    m.block(0,.344,.288,.711,.236,.044,0x4e9bab);
    bead(m,0,.339,.324,.033,ink);
    plantPot(m,.431,.591,.018,.161,pink);
    rosette(m,.439,.743,.024,.206,jade,7,.698);
    m.block(0,.624,.119,.428,.061,.23,jute);
  } else if (type==='craft'||type==='build') {
    if (type!=='craft') {
      m.frustum(-.347,y+.247,-.078,.191,.177,.081,cedar);
      for (let i=0;i<3;i++) m.rod(-.356,y+.227,-.073,-.354+.167*Math.sin(i*2.094),y-.006,-.077+.176*Math.cos(i*2.094),.031,wood,6);
      blade(m,.174,y+.054,.055);
      m.block(.327,y+.082,-.216,.311,.149,.141,red);
      m.block(.327,y+.16,-.216,.271,.009,.101,teak);
      if(!lod)for(let j=0;j<5;j++)m.rod(.233+.044*j,y+.134,-.214,.251+.036*j,y+.18+j%2*.044,-.22,.012,silver,5);
    } else {
      vice(m,.404,y,-.077);
      for (const d of sides) {
        const z=-.127+.108*d;
        m.rod(-.528,y+.093,z,-.134,y+.093,z,.096,d>0?jute:0xb7835c,13);
        for(let j=0;j<4;j++)m.rod(-.132,y+.093,z,-.131+.004*j,y+.093,z,.091-.021*j,j%2?wood:jute,13);
        m.rod(-.34,y+.093,z,-.302,y+.093,z,.102,teak,13);
      }
      m.box(-.041,y+.009,.176,.464,.017,.236,pearl);
    }
    m.rod(-.414,y+.038,.276,.034,y+.038,.192,.026,wood);
    m.block(-.411,y+.048,.273,.116,.081,.188,slate);
    m.block(.039,.299,.081,.762,.184,.467,wood);
    bead(m,.039,.296,.321,.039,gold);
  } else if (type==='fletch') {
    plantPot(m,-.433,y,-.062,.155,wood);
    for (let i=-1;i<=1;i++) {
      m.rod(-.433,y+.119,-.062,-.433+i*.084,y+.492,-.076,.017,jute,5);
      m.ellipsoid(-.433+i*.076,y+.459,-.076,.042,.081,.024,red,7,4);
      m.rod(-.094,y+.066,.01+i*.098,.361,y+.066,.012+i*.098,.016,jute,5);
      m.rod(.261,y+.066,.01+i*.098,.371,y+.066,.012+i*.098,.032,red,5);
    }
    for (const d of sides) m.rod(.151+.339*d,y,-.241,.151+.339*d,y+.387,-.241,.034,wood,6);
    m.curve([[-.211,.992,-.256,.018,jute],[-.103,.861,-.252,.024,wood],[.053,.808,-.25,.032,cedar],
      [.238,.808,-.25,.032,cedar],[.406,.869,-.253,.024,wood],[.522,.992,-.256,.018,jute]],8);
    m.rod(-.211,.992,-.256,.522,.992,-.256,.008,pearl,5);
  } else if (type==='tinker') {
    board(m,.074,.829,-.291,.966,.509,wood);
    vice(m,-.344,y,.146);
    cog(m,-.369,.937,-.184,.121);
    if (!lod) cog(m,-.201,.866,-.184,.074);
    m.block(.343,.706,.094,.31,.246,.167,gold);
    m.rod(.259,.708,.12,.259,.708,.197,.076,ink,9);
    m.rod(.441,.786,.091,.382,1.036,.062,.012,silver,5);
    for (let i=0;i<4;i++) m.frustum(.016,y+.03+i*.047,.135,.064,.071,.031,slate,8);
    for (let i=0;i<3;i++) m.rod(-.037+i*.113,.804,-.202,-.051+i*.116,1.034,-.203,.023,i===2?red:silver,6);
    m.block(0,.308,.294,.536,.116,.368,cedar);
    cog(m,.047,.388,.259,.062,6);
  } else if (type==='herblore') {
    plantPot(m,-.364,y,0,.157,slate);
    m.rod(-.38,y+.091,.014,-.257,y+.417,-.033,.038,silver);
    bottle(m,-.012,y,-.072,glass);
    for (const d of sides) {
      rosette(m,.352,y+.053,.101*d,.244,jade,6,.746);
      blossom(m,.392,y+.224,.147*d,.096,d===1?pearl:grape);
      bottle(m,.173*d,.21,0,d===1?lime:pink);
    }
  } else if (type==='restore') {
    pot(m,-.214,y,-.026,terracotta,.267);
    for(let i=0;i<3;i++)m.frustum(-.214,y+.106+.044*i,-.026,.268,.268,.013,i===1?jute:wood,13);
    m.box(.279,y+.023,.031,.338,.026,.521,pearl);
    m.rod(.283,y+.053,-.202,.283,y+.053,.197,.028,teak);
    m.rod(.283,y+.053,.133,.283,y+.053,.221,.05,jute);
  } else if (type==='waubench') {
    m.group(0,y+.193,-.146,0,()=>kite(m,'wau_bulan',-.184),.918,-.671);
    for (const d of sides) {
      m.rod(-.379,y+.053,.146+d*.063,.123,y+.055,.144+d*.063,.039,d===1?gold:red);
      m.frustum(.413,y+.082,.139,.097,.081,.182,jute,9);
      m.frustum(.413,y+.104,.137,.092,.096,.073,grape,9);
    }
  }
}

function shop(m,id,lod) {
  const tea=id==='tea_counter'||id==='kopi_counter',pottery=id==='pottery_wheel';
  const coffee=id==='kopi_counter';
  bench(m,0,.511,0,1.238,.745,tea?wood:cedar);
  if(!lod)trimBench(m,.511,1.238,.745);
  board(m,0,.821,-.273,1.106,.483,teak);
  if(!tea&&id!=='kueh_steamer')m.box(0,1.108,-.273,1.278,.087,.327,wood);
  const y=.593;
  if (pottery) {
    wheel(m,lod);
    m.frustum(0,y+.034,.062,.296,.292,.062,slate,16);
    m.frustum(0,.41,.003,.168,.166,.289,wood,9);
    m.frustum(0,.11,.077,.311,.302,.083,cedar,12);
    m.box(.511,.492,.244,.179,.501,.041,red);
    for(let j=0;j<3;j++)badge(m,.511,.319+.134*j,.273,.049,gold,4);
    m.frustum(0,y+.086,.062,.273,.272,.044,sand,16);
    for (const d of sides) {
      pot(m,.418*d,y,.012,d>0?terracotta:grape,.139);
      for(let j=0;j<4;j++)m.rod(-.431+.041*j,y+.069,-.037,-.497+j*.065,.931+(j%2)*.068,.016,.012,j%2?cedar:gold,5);
      m.frustum(.424*d,.689,.012,.148,.148,.024,jute,11);
    }
    if(!lod){
      for(let i=-1;i<=1;i++)inlay(m,.334*i,1.268,-.157,.122,i>0?ocean:gold);
      for(let i=0;i<7;i++)m.frustum(0,.084+i*.019,.479,.231,.234,.007,0xcf742b,12);
    }
    for (let i=-1;i<=1;i++) pot(m,.334*i,1.152,-.287,[ocean,terracotta,pearl][i+1],.131,lod?0:5+i);
    m.frustum(0,.146,.479,.231,.213,.181,jute,12);
    m.frustum(0,.066,.478,.213,.22,.07,wood,11);
  } else if (tea) {
    for (let i=-1;i<=1;i++) {
      teaTin(m,.304*i,.604,-.097,coffee?[teak,red,wood][i+1]:[red,jade,glass][i+1],lod);
    }
    kopitiam(m,coffee,lod);
    for (const d of sides) {
      const x=.245+d*.131;
      cup(m,x,.608,.189,coffee?teak:jade,coffee?red:jade);
    }
    m.box(0,.25,.223,.831,.33,.072,coffee?0xb65227:0xdfeaa6);
    if(coffee)canvasShade(m,0,1.36,-.273,1.176,.552,.124,9,0x994528,0xffdfac,lod);
    if(!lod){
      m.rod(-.557,1.146,-.065,.396,1.146,-.065,.022,wood,7);
      for(const d of sides)blossom(m,.241*d,.251,.319,.103,coffee?0xffba54:pink);
      m.group(-.332,.302,.106,0,()=>loop(m,0,0,0,.173,.149,.026,gold,12));
    }
    for (let i=-2;i<=2;i++) m.box(i*.165,.25,.276,.031,.342,.026,wood);
  } else if (id==='kueh_steamer') {
    canvasShade(m,0,1.169,-.304,1.311,.568,.137,9,pink,0xffeadb,lod);
    m.ellipsoid(0,1.127,.13,.224,.102,.046,gold,9,5);
    for(let i=-1;i<=1;i++)m.ellipsoid(i*.092,1.124,.17,.051,.059,.031,i?pink:pearl,7,4);
    m.box(0,.301,.224,.876,.296,.069,0xb72f6e);
    for (const d of sides) {
      const x=.251*d;
      steamer(m,x,y,.023,false,lod);
      if(d>0)steamer(m,x,y+.143,.023,true,lod);
      if (d<0) for (let i=0;i<4;i++) {
        const a=i*1.571;
        for (let j=0;j<3;j++) m.box(x+.098*Math.sin(a),.762+j*.034,.017+.095*Math.cos(a),.091,.034,.083,[pink,pearl,lime][j]);
      }
    }
  } else {
    press(m,lod);
    for (let i=-1;i<=1;i++) m.box(i*.299,.879,-.185,.238,.343,.033,pearl);
    for (let i=0;i<5;i++) m.box(-.072,y+.017+i*.028,.093,.649,.023,.392,i%2?pearl:0xf9d19c);
    m.rod(-.467,y+.158,.079,.329,y+.158,.079,.067,wood,8);
    m.frustum(.428,.668,.122,.094,.116,.174,ocean,9);
  }
}

function range(m) {
  surface(m,F.masonry,()=>{
    courses(m,0,0,[[.024,1.156,.744,.062,0x533731],[.087,1.188,.768,.068,0x754939],
      [.487,1.157,.739,.062,0x452935],[.531,1.183,.774,.053,0xab7551]],3);
    for(const d of sides)for(let i=-1;i<=1;i++)for(let j=0;j<3;j++){
      m.block(d*.569,.131+j*.157,i*.237,.067,.148,.222,i%2?0x9a5737:0xb77642,.013);
    }
  });
  surface(m,F.zinc,()=>courses(m,0,0,[[.513,1.241,.803,.067,0x635b68],[.572,1.255,.816,.053,silver],
    [.601,1.244,.794,.051,slate]],3));
  for (const d of sides) {
    m.rod(d*.383,.545,-.223,d*.383,1.077,-.223,.04,wood,7);
    for (let i=0;i<3;i++) m.box(d*.419,.129+i*.158,.387,.307,.129,.044,i%2?cedar:terracotta);
  }
  m.rod(-.476,1.047,-.223,.476,1.047,-.223,.035,teak);
  m.rod(-.217,1.041,-.223,-.217,.837,-.223,.017,silver);
  m.rod(-.217,.846,-.19,-.217,.846,-.25,.102,ink,10);
  arch(m,.351,.216,.254,m.coarse===2,0xa36542);
  plantPot(m,.479,.042,.398,.142,terracotta);
  for(let i=0;i<3;i++)m.rod(.473,.109,.401,.389+i*.071,.413,.334,.012,cedar,5);
  pan(m,.104,.609,.087,.264);
  m.rod(.342,.762,.087,.579,.833,.085,.032,teak);
}
function steam(m,t) {
  for (let i=0;i<3;i++) {
    const a=(t*.78+i/3)%1;
    const r=.024+.038*Math.sin(a*Math.PI);
    m.ellipsoid(.101+.075*Math.sin(a*4+i),.894+.427*a,.121,r,.046,r,0xffeed9,6,4);
  }
}
function flame(m,t,big=false) {
  for (let i=-1;i<2;i++) {
    const h=(big?.41:.212)*(.935+.301*Math.sin(i*4+t*10));
    m.group(.12*i,big?.093:.146,big?.044:.442,0,()=>{
      const bend=.084*Math.cos(t*4.1+i);
      m.sweep([[0,0,0,.082,0xff6922],[bend*.317,h*.266,0,.107,0xff9f24],[-bend*.45,h*.57,0,.063,0xff6922],[-bend*.177,h*.779,.011,.032,0xff7311],[bend,h,.019,.002,0xf33c1b]],8,true);
      m.sweep([[0,0,.081,.074,gold],[.027,h*.261,.087,.067,0xffdf39],[-bend*.691,h*.622,.064,.003,gold]],7,true);
    },big?1.383:1,0,i*-.244+.185*Math.sin(t*6.2));
  }
}
function saw(m) {
  bench(m,0,.433,0,1.198,.728,cedar);
  m.box(0,.541,0,.503,.053,.733,teak);
  latheBench(m,m.coarse===2);
  m.rod(-.643,.499,0,.64,.499,0,.049,slate,8);
}

function loom(m) {
  for (const d of sides) {
    const y=.646+d*.482,z=-d*.159+.181;
    surface(m,F.timber,()=>{
      for (const a of sides) m.rod(.427*d,1.146,0,.427*d,.043,a*.376,.044,wood,9);
      m.rod(-.526,y,z,.529,y,z,.062,cedar,14);
      if(!m.coarse){
        m.rod(.427*d,.31,-.285,.427*d,.31,.285,.026,teak,7);
        m.rod(.427*d,.036,-.412,.427*d,.036,.406,.047,teak,7);
      }
    });
    if(!m.coarse)surface(m,F.bronze,()=>{
      for(const side of sides){
        m.rod(.371*side,y,z,.399*side,y,z,.07,gold,13);
        m.rod(.494*side,y,z,.53*side,y,z,.067,0xac6a26,13);
        m.rod(.529*side,y,z,.561*side,y,z,.031,gold,7);
      }
    });
  }
  textile(m,m.coarse===2);
}
function concert(m) {
  surface(m,F.timber,()=>{
    courses(m,0,0,[[.034,1.312,.761,.122,teak],[.056,1.39,.818,.087,wood],[.248,1.403,.878,.046,cedar],
      [.266,1.446,.911,.061,jute],[.299,1.444,.912,.052,wood]],4);
    for(let i=-3;i<=3;i++)m.block(0,.315,.129*i,1.433,.045,.125,i%2?0xecaa4e:0xf1bd6a,.011);
  });
  m.box(0,.183,.442,.757,.171,.033,ocean);
  for (let i=-1;i<=1;i++) badge(m,i*.131,.19,.459,.076,gold);
  m.group(-.192,.365,0,0,()=>{
    m.ellipsoid(0,.224,0,.258,.229,.087,cedar,12,7);
    m.ellipsoid(0,.392,0,.193,.206,.082,gold,10,5);
    m.rod(0,.342,0,0,.342,.102,.076,teak,9);
    m.box(0,.728,.016,.098,.575,.102,wood);
    m.block(0,1.059,0,.154,.169,.086,teak);
    for(let i=-1;i<=1;i++)m.rod(.104,1.059+i*.051,0,-.104,1.059+i*.051,0,.016,silver,6);
    for(let j=0;j<7;j++)m.box(0,.611+.049*j,.068,.098,.007,.006,jute);
    for (let i=-1;i<=1;i++) m.rod(i*.021,.143,.084,i*.021,1.052,.058,.005,pearl,4);
    m.box(0,.163,.104,.192,.031,.019,teak);
  },1,-.088,-.219);
  m.block(.403,.383,.179,.402,.124,.363,teak);
  m.box(.401,.456,.071,.363,.029,.189,jade);
  for (const d of sides) m.frustum(.413+.095*d,.484,.089,.058,.058,.022,gold,9);
}
function jetty(m) {
  for (let i=-2;i<=2;i++) m.box(0,.107,.21*i,1.218,.12,.204,i%2?wood:cedar);
  sidesOf((a,b)=>m.frustum(.481*a,.268,.412*b,.099,.091,.563,wood,9));
  for (const d of sides) {
    for (let j=0;j<3;j++) m.frustum(.481*d,.398+j*.041,-.41,.107,.107,.036,jute,10);
    m.rod(.482*d,.371,-.415,.482*d,.371,.409,.027,jute,5);
  }
  m.curve([[-.482,.417,-.409,.027,jute],[-.254,.336,-.405,.028,jute],[0,.301,-.411,.028,jute],
    [.244,.329,-.411,.026,jute],[.482,.417,-.411,.027,jute]],7);
  sidesOf((a,b)=>{
    const x=.481*a,z=.412*b;
    for(let j=0;j<3;j++)m.frustum(x,.553+j*.006,z,.086-.023*j,.082-.025*j,.015,j%2?cedar:jute,11);
    m.frustum(x,.213,z,.109,.107,.04,slate,10);
  });
  m.rod(-.477,.422,-.411,-.477,1.206,-.411,.029,gold);
  surface(m,F.cloth,()=>{
    const flag=(v,d)=>[-.476+v*.544,1.002+d*.188*(1-v)+.017*Math.sin(5*v),
      -.411+.079*Math.sin(5.61*v)];
    for(let j=0;j<9;j++){
      const t=j/9,q=(j+1)/9;
      m.quad(flag(t,-1),flag(t,1),flag(q,1),flag(q,-1),j%5===0?0x2d8992:ocean);
      m.rod(...flag(t,1),...flag(q,1),.009,jute,4);
    }
  });
  badge(m,-.32,1.013,-.323,.082,gold,5);
  m.group(.144,.184,.183,0,()=>{
    for (let i=0;i<3;i++) loop(m,0,0,-i*.044,.19,.19,.026,jute,10);
  },1,1.571);
}
function enchant(m) {
  surface(m,F.timber,()=>m.lathe([[.01,.357,.357,teak],[.05,.389,.389,wood],
    [.09,.389,.389,cedar],[.128,.294,.294,teak],[.151,.231,.231,wood],
    [.172,.148,.148,wood],[.263,.112,.112,teak],[.336,.162,.162,wood],
    [.397,.141,.141,cedar],[.453,.226,.226,teak],[.488,.382,.382,wood]],18,true,true));
  m.frustum(0,.528,0,.482,.508,.099,cedar,16);
  m.frustum(0,.585,0,.451,.449,.034,grape,18);
  m.group(0,.612,0,0,()=>loop(m,0,0,0,.352,.352,.009,0xf6a853,22),1,Math.PI/2);
  m.frustum(-.182,.682,-.038,.126,.077,.166,gold,8);
  m.block(.198,.661,.032,.252,.092,.312,pearl,.027);
  m.box(.199,.715,.028,.259,.02,.319,0x9356b8);
  m.group(.199,.733,.027,0,()=>badge(m,0,0,0,.082,pink,5),1,-1.57);
  for(const d of sides)m.frustum(0,.292+.157*d,0,.161,.163,.034,gold,12);
  for (let i=0;i<8;i++) {
    const x=.403*Math.sin(i*.785),z=.403*Math.cos(i*.785);
    m.group(x,.616,z,i*.785,()=>badge(m,0,0,0,.051,gold),1,-1.57);
  }
}
function crystal(m,t) {
  m.group(-.181,.973+.071*Math.sin(t*3),-.041,t*.83,()=>{
    m.frustum(0,-.081,0,.01,.126,.233,0xcc77ee,5);
    m.frustum(0,.113,0,.126,.008,.186,0x978bff,5);
  });
  for (let j=0;j<3;j++) bead(m,-.182+.166*Math.sin(2.094*j+t),.912+j*.083,-.037+.166*Math.cos(2.094*j+t),.031,gold);
}

export function workshop(o,lod,operating) {
  const id=o.objId,type=o.def.type;
  const live=operating&&!lod;
  if (type==='fire') return [m=>{
    embers(m,lod);
    if (lod) flame(m,0,true);
  },.967,.827,0,lod?null:(m,t)=>flame(m,t,true)];
  if (type==='range') return [m=>{range(m);if (lod) flame(m,0);},1.291,1.108,0,lod?null:(m,t)=>{
    flame(m,t); steam(m,t);
  }];
  if (type==='saw') return [m=>{saw(m); if (!live) disc(m,0);},1.363,.922,+live,live?disc:null];
  if (type==='islandsite') {
    if (id==='busker_stage') return [concert,1.45,1.523,0];
    if (id==='sailing_landing') return [jetty,1.381,1.221,0];
    return [loom,1.127,1.228,0];
  }
  if (type==='enchant') return [m=>{enchant(m); if (lod) crystal(m,0);},1.076,1.251,0,lod?null:crystal];
  if (type==='islandworkshop') {
    const pottery=id==='pottery_wheel';
    return [m=>shop(m,id,lod),1.284,pottery?1.394:id==='tea_counter'||id==='kopi_counter'?1.464:1.211,0,lod?null:pottery?(live?(m,t)=>{
      m.group(0,.692,.064,t*4,()=>{ pot(m,0,0,0,terracotta,.175); badge(m,0,.164,.166,.044,pearl,6); });
    }:null):id!=='paper_press'?steam:null];
  }
  return [m=>tools(m,o,lod),1.263,1.16,0];
}
