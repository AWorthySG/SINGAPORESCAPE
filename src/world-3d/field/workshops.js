import { trimBench, kopitiam, press, sundries, inlay } from './sundries.js';
import { kite } from '../../preview-3d/models/kite.js';
import { badge, bead, board, bench, leaf, blossom, loop, plantPot, rosette, sides, sidesOf, stroke, tau,
  gold, pearl, ink, jade, jute, pink, grape, red, teak, wood, cedar, silver, slate, glass, ocean, lime,
  sand, terracotta, stones, shade } from './details.js';

function bottle(m,x,y,z,c) {
  m.ellipsoid(x,y+.099,z,.102,.106,.101,c,10,5);
  m.frustum(x,y+.219,z,.049,.032,.113,0xbdf2eb,8);
  m.frustum(x,y+.288,z,.05,.05,.062,cedar,8);
  bead(m,x-.031,y+.139,z+.084,.024,pearl);
}
function cog(m,x,y,z,r,n=8) {
  loop(m,x,y,z,r*.697,r*.697,r*.229,gold,n);
  for (let i=0;i<n;i++) m.group(x,y,z,0,()=>{
    m.box(0,r,0,r*.336,r*.345,r*.424,gold);
  },1,0,i*tau/n);
}
function pot(m,x,y,z,c,s=.175) {
  m.ellipsoid(x,y+s*.731,z,s,s*.789,s,c,11,7);
  m.frustum(x,y+1.441*s,z,.56*s,.71*s,.31*s,shade(c,1.16),12);
  m.frustum(x,y+1.611*s,z,.56*s,.55*s,.021*s,teak,10);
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
    } else {
      vice(m,.404,y,-.077);
      for (const d of sides) m.block(-.329,y+.076,-.127+.108*d,.424,.16,.188,jute);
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
    stroke(m,[[-.211,.992,-.256],[.018,.821,-.25],[.29,.821,-.25],[.522,.992,-.256]],.031,wood,7,true);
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
  if(!tea)m.box(0,1.108,-.273,1.278,.087,.327,wood);
  const y=.593;
  if (pottery) {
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
    for (let i=-1;i<=1;i++) pot(m,.334*i,1.152,-.287,[ocean,terracotta,pearl][i+1],.131);
    m.frustum(0,.146,.479,.231,.213,.181,jute,12);
    m.frustum(0,.066,.478,.213,.22,.07,wood,11);
  } else if (tea) {
    for (let i=-1;i<=1;i++) {
      m.frustum(.31*i,.747,-.096,.097,.091,.253,[red,jade,glass][i+1],10);
      m.frustum(.31*i,.888,-.096,.103,.106,.049,gold,10);
      if (!lod) badge(m,.31*i,.766,.001,.068,pearl);
    }
    kopitiam(m,coffee,lod);
    for (const d of sides) {
      const x=.245+d*.131;
      m.frustum(x,.656,.189,.072,.105,.124,pearl,10);
      m.frustum(x,.722,.189,.089,.091,.006,coffee?teak:jade,10);
    }
    m.box(0,.25,.223,.831,.33,.072,jute);
    if(!lod){
      m.rod(-.557,1.146,-.065,.396,1.146,-.065,.022,wood,7);
      for(const d of sides)blossom(m,.241*d,.251,.319,.103,coffee?0xffba54:pink);
      m.group(-.332,.302,.106,0,()=>loop(m,0,0,0,.173,.149,.026,gold,12));
    }
    for (let i=-2;i<=2;i++) m.box(i*.165,.25,.276,.031,.342,.026,wood);
  } else if (id==='kueh_steamer') {
    for(let i=-4;i<=4;i++)m.rod(.137*i,1.171,-.271,.137*i,.986,.207,.083,i%2?pink:0xffdbdf,7);
    m.ellipsoid(0,1.127,.13,.224,.102,.046,gold,9,5);
    for(let i=-1;i<=1;i++)m.ellipsoid(i*.092,1.124,.17,.051,.059,.031,i?pink:pearl,7,4);
    m.box(0,.301,.224,.876,.296,.069,0xb72f6e);
    for (const d of sides) {
      const x=.251*d;
      for (let i=0;i<(d===1?2:1);i++) {
        m.frustum(x,y+.083+i*.142,.023,.222,.231,.137,jute,13);
        m.frustum(x,y+.136+i*.142,.023,.235,.239,.034,wood,13);
      }
      if (d<0) for (let i=0;i<4;i++) {
        const a=i*1.571;
        for (let j=0;j<3;j++) m.box(x+.098*Math.sin(a),.762+j*.034,.017+.095*Math.cos(a),.091,.034,.083,[pink,pearl,lime][j]);
      }
      else m.frustum(x,.957,.022,.243,.062,.141,cedar,13);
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
  m.block(0,.301,0,1.194,.555,.74,slate);
  m.box(0,.577,0,1.199,.08,.796,silver);
  for (const d of sides) {
    m.rod(d*.383,.545,-.223,d*.383,1.077,-.223,.04,wood,7);
    for (let i=0;i<3;i++) m.box(d*.419,.129+i*.158,.387,.307,.129,.044,i%2?cedar:terracotta);
  }
  m.rod(-.476,1.047,-.223,.476,1.047,-.223,.035,teak);
  m.rod(-.217,1.041,-.223,-.217,.837,-.223,.017,silver);
  m.rod(-.217,.846,-.19,-.217,.846,-.25,.102,ink,10);
  m.block(0,.213,.376,.514,.218,.093,ink);
  m.ellipsoid(0,.285,.378,.261,.19,.057,ink,9,4);
  for(let j=0;j<=6;j++){
    const a=j*.524;
    m.group(.271*Math.cos(a),.259+.192*Math.sin(a),.413,0,()=>m.block(0,0,0,.087,.12,.069,0x9b7663,.013),1,0,a);
  }
  plantPot(m,.479,.042,.398,.142,terracotta);
  for(let i=0;i<3;i++)m.rod(.473,.109,.401,.389+i*.071,.413,.334,.012,cedar,5);
  m.frustum(.104,.717,.087,.19,.271,.203,ink,14);
  m.frustum(.104,.812,.087,.244,.254,.034,terracotta,12);
  m.rod(.342,.762,.087,.579,.833,.085,.032,teak);
  for (let i=-1;i<2;i++) bead(m,.103+i*.106,.84,.09+i*.037,.048,i?lime:gold);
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
      const bend=.07*Math.cos(t*4.1+i);
      m.sweep([[0,0,0,.096,0xff6922],[bend*.317,h*.266,0,.124,0xff9f24],[-bend*.45,h*.57,0,.073,0xff6922],[bend,h,.019,.002,0xf33c1b]],8);
      m.sweep([[0,0,.081,.074,gold],[.027,h*.261,.087,.067,0xffdf39],[-bend*.691,h*.622,.064,.003,gold]],7);
    },big?1.383:1,0,i*-.244+.185*Math.sin(t*6.2));
  }
}
function saw(m) {
  bench(m,0,.433,0,1.198,.728,cedar);
  m.box(0,.541,0,.503,.053,.733,teak);
  for(let i=0;i<3;i++){
    m.block(-.399,.579+i*.076,.057,.293,.071,.413,i%2?cedar:jute,.017);
    m.block(.398,.599+i*.057,.061,.261,.052,.454,i%2?wood:cedar,.016);
    for(let j=0;j<5;j++)m.ellipsoid(.06*j-.153,.041+i*.014,.433-.07*i,.071,.041,.046,jute,6,3);
  }
  for (const d of sides) {
    m.box(.374*d,.608,0,.311,.192,.683,jute);
    m.box(.374*d,.707,0,.321,.026,.687,wood);
  }
  m.rod(-.649,.499,0,.654,.499,0,.055,slate,8);
  for (let j=-2;j<=2;j++) m.ellipsoid(j*.101,.036,.339,.131,.069,.132,jute,5,3);
}
function disc(m,t) {
  m.rod(-.046,.607,.009,.046,.607,.009,.255,silver,16);
  for (let i=0;i<16;i++) m.group(0,.609,.009,0,()=>{
    m.box(0,.257,0,.059,.067,.074,slate);
  },1,i*tau/16+t*3.6);
  m.group(.641,.494,0,0,()=>{
    m.box(0,.071,0,.042,.243,.068,slate);
    m.rod(0,.19,0,.103,.19,0,.037,wood);
  },1,t*3.6);
}

function loom(m) {
  for (const d of sides) {
    for (const a of sides) m.rod(.427*d,1.146,0,.427*d,.043,a*.376,.044,wood,6);
    m.rod(-.526,.646+d*.482,-d*.159+.181,.529,.646+d*.482,-d*.159+.181,.062,cedar,8);
  }
  m.group(0,.651,.179,0,()=>{
    m.box(0,0,0,.674,1.037,.04,0xb52856);
    for (const d of sides) m.box(.279*d,0,.022,.027,1.009,.012,jute);
    for(let i=-1;i<2;i++) {
      blossom(m,0,i*.282,.04,.127,i?jute:gold,0xb62652,6);
      for(const d of sides)m.group(.144*d,i*.276,.037,0,()=>leaf(m,0,0,0,.99*d,.157,gold,.883),1,-.91);
    }
    for (const d of sides) for (let i=-2;i<=2;i++) m.ellipsoid(.196*d,.211*i,.032,.031,.057,.018,pink,6,4);
  },1,-.321);
  m.rod(-.5,.138,.443,-.113,.138,.443,.091,grape,9);
}
function concert(m) {
  m.block(0,.166,0,1.399,.273,.883,wood);
  m.box(0,.302,0,1.452,.059,.924,jute);
  m.box(0,.183,.442,.757,.171,.033,ocean);
  for (let i=-1;i<=1;i++) badge(m,i*.131,.19,.459,.076,gold);
  m.group(-.192,.365,0,0,()=>{
    m.ellipsoid(0,.224,0,.258,.229,.087,cedar,12,7);
    m.ellipsoid(0,.392,0,.193,.206,.082,gold,10,5);
    m.rod(0,.342,0,0,.342,.102,.076,teak,9);
    m.box(0,.728,.016,.098,.575,.102,wood);
    m.block(0,1.059,0,.154,.169,.086,teak);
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
  stroke(m,[[-.482,.417,-.409],[0,.292,-.411],[.482,.417,-.411]],.026,jute);
  m.rod(-.477,.422,-.411,-.477,1.206,-.411,.029,gold);
  m.tri([-.476,1.181,-.411],[-.476,.809,-.411],[.063,1.004,-.411],ocean);
  badge(m,-.32,1.013,-.405,.082,gold,5);
  m.group(.144,.184,.183,0,()=>{
    for (let i=0;i<3;i++) loop(m,0,0,-i*.044,.19,.19,.026,jute,10);
  },1,1.571);
}
function enchant(m) {
  m.frustum(0,.091,0,.376,.341,.167,teak,11);
  m.frustum(0,.312,0,.121,.179,.394,wood,10);
  m.frustum(0,.528,0,.482,.508,.099,cedar,16);
  m.frustum(0,.585,0,.451,.449,.034,grape,18);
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
    stones(m,.362,8);
    for (const d of sides) m.rod(-.272,.126,.183*d,.272,.124,-.183*d,.067,wood);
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
