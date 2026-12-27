import {furnitureFind} from './rescues.js';
import {pantry} from './pantries.js';
import { sides, wood, cedar, teak, jute, gold, red, pink, pearl, ink, silver, glass, grape, slate, ocean,
  jade, crate, bench, rosette, plantPot, badge, bead, loop, stroke, shade, seedOf } from './details.js';

function skip(m,c,bin,electronic) {
  for (const d of sides) {
    m.rod(d*.242,.087,-.17,d*.322,.087,-.17,.087,ink);
    m.rod(d*.321,.087,-.17,d*.334,.087,-.17,.041,silver);
  }
  m.block(0,.412,0,.561,.692,.464,c,.047);
  m.block(0,.733,0,.611,.084,.508,shade(c,.734),.028);
  if (bin) {
    m.group(0,.781,-.216,0,()=>{
      m.block(0,.013,.219,.631,.091,.516,shade(c,1.194),.042);
      m.block(0,.065,.414,.148,.052,.082,c,.011);
    },1,-.149);
    for (let j=0;j<3;j++) m.group(0,.416,.234,0,()=>{
      m.rod(-.067,.071,0,.071,.071,0,.017,pearl,5);
      m.tri([.038,.111,.01],[.13,.072,.01],[.036,.029,.01],pearl);
    },1,0,j*2.094);
  } else {
    m.block(0,.835,-.014,.548,.182,.448,c);
    m.block(0,.647,.235,.402,.137,.018,ink);
    for (const d of sides) m.box(d*.255,.641,.236,.042,.196,.032,shade(c,1.26));
    if (electronic) {
      stroke(m,[[.057,.549,.24],[-.059,.397,.24],[.061,.398,.24],[-.054,.218,.24]],.028,gold);
    } else badge(m,0,.351,.242,.118,pearl,6);
  }
}
function recycling(m,id,full,lod) {
  const hdb=id==='hdb_rubbish_point',condo=id==='condo_rubbish_point';
  if (id==='batam_cable_bin') {
    m.box(0,.209,0,.86,.39,.567,0x284d64);
    for (const d of sides) {
      m.box(0,.404,.291*d,.908,.061,.058,0xf3ba41);
      m.box(.429*d,.41,0,.056,.058,.594,jute);
      for (let i=0;i<4;i++) m.box(-.356+i*.231,.209,.294*d,.037,.352,.03,ocean);
    }
    if (full) {
      for (const d of sides) {
        m.rod(d*.149,.49,-.032,d*.322,.49,-.032,.19,d===1?red:ink);
        for (const k of sides) m.rod(.234*d+.096*k,.49,-.032,.234*d+.108*k,.49,-.032,.217,wood);
      }
      stroke(m,[[.246,.537,.11],[.249,.433,.319],[.277,.132,.318],[-.021,.058,.369],[-.256,.087,.361]],.023,0xdc763b);
      m.box(-.259,.116,.353,.104,.079,.057,silver);
    }
    return;
  }
  const e=id.includes('e_waste')||id.includes('cable');
  const blue=id.includes('blue'),bin=hdb||blue||id==='tuas_waste_depot';
  const color=hdb?0x588e3d:blue?0x317cb2:condo?0x5d6673:e?0x82549d:0xde8544;
  if (hdb||condo) {
    m.box(0,.548,-.269,1.148,1.061,.106,condo?slate:0xffe2ae);
    for (let i=0;i<4;i++) m.box(0,.11+.124*i,-.202,1.151,.115,.031,condo?ink:0x599aa3);
    m.box(.295,.875,-.208,.389,.157,.042,red);
    for (let i=0;i<3;i++) m.box(.213+.081*i,.874,-.181,.043,.094,.011,pearl);
    if (condo) {
      for (const d of sides) {
        m.rod(.519*d,.011,-.162,.519*d,1.133,-.162,.042,teak);
        m.group(0,1.143,.07+d*.209,0,()=>m.box(0,0,0,1.291,.077,.489,ocean),1,d*.291);
      }
    }
  }
  if (condo) {
    for (const d of sides) m.group(.191*d+.067,.04,-.017,0,()=>skip(m,color,false,false),.629);
    plantPot(m,-.414,.014,.142,.136);
    rosette(m,-.414,.164,.142,.239,jade,6,1.333);
  } else m.group(-.155,0,.012,-.131,()=>skip(m,color,bin,e));
  if (!full) return;
  if (hdb) {
    bench(m,.312,.294,.063,.292,.273,0xef693c);
    for (let i=0;i<4;i++) m.box(.146,.041+i*.061,.313,.421,.056,.284,i%2?pearl:0xcfb694);
    for (const d of sides) m.box(.152+.122*d,.138,.314,.019,.218,.295,wood);
  } else if (e) {
    for (const d of sides) m.group(.039+.141*d,.133,.317,0,()=>{
      m.block(0,0,0,.173,.294,.063,ink);
      m.box(0,.021,.034,.14,.196,.008,glass);
      bead(m,0,-.106,.034,.017,pearl);
    },1,-.264,.251*d);
    if (!lod) for (let i=0;i<3;i++) loop(m,.345,.108+i*.039,.187,.099,.099,.015,teak,9);
  } else {
    crate(m,.281,.013,.22,.304);
    if (!lod) for (let i=0;i<3;i++) {
      m.frustum(.212+.074*i,.358,.211,.043,.037,.114,i%2?jade:glass,7);
      m.frustum(.212+.074*i,.444,.211,.024,.024,.059,pearl,7);
    }
  }
}
function salvage(m,id,full,lod) {
  const port=id==='tuas_shipyard';
  const fabrics=id==='weavers_shelf',fix=id==='repair_corner',pot=id==='potters_reuse';
  const h=.924;
  for (const d of sides) m.box(.428*d,h*.552,0,.069,h*1.123,.484,wood);
  for (let i=0;i<(port?1:3);i++) {
    const y=.084+i*.401;
    m.box(0,y,0,.981,.069,.487,i%2?wood:cedar);
  }
  if (port) {
    m.rod(-.47,.667,0,.47,.667,0,.083,slate,8);
    if (full) {
      for (let i=0;i<9;i++) m.rod(-.328+.068*i,.667,0,-.265+.068*i,.667,0,.181,i%2?jute:cedar,11);
      loop(m,.257,.297,.321,.211,.214,.061,red,14);
      for (let i=0;i<4;i++) bead(m,.257+.207*Math.sin(i*1.571),.297+.213*Math.cos(i*1.571),.321,.068,pearl);
      stroke(m,[[-.389,.174,.319],[-.296,.089,.319],[-.178,.089,.319],[-.08,.181,.319]],.036,slate);
      m.rod(-.227,.089,.318,-.227,.45,.318,.035,slate,6);
    }
    return;
  }
  if (!full) return;
  if (fix||id.includes('move')||id.includes('bulky')) {
    m.block(.046,.681,.013,.51,.343,.233,slate);
    m.block(.046,.691,.142,.422,.258,.061,0x263752);
    m.rod(-.128,.636,.173,.048,.786,.173,.01,0x728397,5);
    crate(m,-.24,.102,0,.337);
    if (fix) loop(m,.366,.207,.311,.177,.177,.052,ink,10);
    else bench(m,.316,.287,.208,.342,.381,jade);
  } else {
    for (let i=0;i<2;i++) for (let j=-1;j<=1;j++) {
      const x=.249*j,y=.116+i*.404;
      const hue=[jade,red,jute,grape,ocean,pink][1+j+i*3];
      if (pot) plantPot(m,x,y,0,.129,hue);
      else if (fabrics) {
        m.rod(x,y+.132,-.156,x,y+.132,.154,.122,hue);
        m.rod(x,y+.133,.141,x,y+.133,.181,.064,jute);
      } else {
        for (let k=0;k<(lod?2:4);k++) m.box(x-.083+.054*k,y+.144,.04,lod?.097:.048,.261+k%2*.038,.271,k%2?hue:pearl);
      }
    }
    crate(m,.254,.006,.343,.311);
  }
}
function surplus(m,id,full,lod) {
  const pantry=id.includes('pantry')||id.includes('spice');
  const fruit=id.includes('fruit'),fish=id.includes('wet_market'),bread=id.includes('bakery');
  const seed=seedOf(id);
  if (pantry||bread) {
    if(bread)for(let j=-3;j<=3;j++)m.rod(.148*j,.966,-.241,.148*j,.822,.321,.084,j%2?pearl:red,7);
    if(bread&&full)for(let i=0;i<3;i++)m.rod(.423,.108,.256,.438+.051*i,.553+.089*i,.301,.059,jute,7);
    m.box(0,.431,-.178,1,.817,.124,teak);
    for (const d of sides) m.box(d*.473,.424,0,.061,.891,.426,wood);
    for (let j=0;j<3;j++) m.box(0,.076+.389*j,0,1.074,.076,.47,cedar);
    m.rod(-.518,.899,-.043,.518,.899,-.043,.089,red);
    badge(m,0,.913,.056,.106,gold,6);
    if (full) for (let j=0;j<2;j++) for (let i=-1;i<=1;i++) {
      const c=[0xa03933,0xeeb448,0xbb724e,0x813040,0xce6f32,0x956137][(seed+j)%6];
      const y=.108+.389*j,x=i*.286;
      if (bread) {
        m.ellipsoid(x,y+.111,0,.128,.113,.173,0xd79345,9,5);
        for (const k of sides) m.rod(x-.071,y+.206,k*.059,x+.065,y+.19,k*.059+.026,.014,jute,5);
      } else {
        m.frustum(x,y+.145,0,.112,.12,.264,c,9);
        m.frustum(x,y+.262,0,.118,.117,.043,gold,10);
        m.frustum(x,y+.137,0,.123,.124,.064,pearl,9);
        if (!lod) for (let k=0;k<3;k++) bead(m,x+.073*Math.cos(k*3),y+.076+.069*k,.095,.016,gold);
      }
    }
  } else {
    bench(m,0,.305,0,.964,.632,wood);
    for (const d of sides) m.box(0,.397,.274*d,1.007,.104,.069,jute);
    if (!full) return;
    for (let i=0;i<6;i++) {
      const x=i%3*.28-.28,z=i<3?-.16:.097;
      const c=[0xed6644,0xeda42b,0x8abe37,0xeb8b47][(seed+i)%4];
      if (fruit) {
        m.ellipsoid(x,.487,z,.131,.114,.125,c,8,5);
        rosette(m,x,.598,z,.061,jade,3);
      } else if (fish) {
        m.ellipsoid(x,.451,z,.094,.062,.193,0x6896ac,8,4);
        m.tri([x,.454,z-.132],[x-.086,.477,z-.217],[x+.086,.477,z-.216],ocean);
        bead(m,x-.046,.481,z+.131,.019,ink);
      } else {
        m.block(x,.429,z,.265,.122,.214,pearl,.021);
        m.box(x,.487,z,.23,.03,.194,c);
        m.ellipsoid(x,.494,z,.095,.052,.067,pearl,8,4);
        bead(m,x,.548,z,.036,gold);
      }
    }
  }
}
export function reclaim(o,lod) {
  const id=o.objId;
  const a=/rubbish_point|e_waste|cable_bin|recycling_bin|waste_depot/.test(id)?recycling:
    o.def.variant==='tray'?surplus:salvage;
  const full=!o.depleted;
  return [m=>{
    if(furnitureFind(m,id,full,lod)||pantry(m,id,full,lod))return;
    a(m,id,full,lod);
  },id.includes('rubbish_point')?1.286:1.161,a===recycling||id==='estate_giveaway'?1.182:1.065,+!!o.depleted];
}
