import {furnitureFind} from './rescues.js';
import {pantry} from './pantries.js';
import { sides, wood, cedar, teak, jute, gold, red, pink, pearl, ink, silver, glass, grape, slate, ocean,
  jade, lime, bench, crate, rosette, plantPot, blossom, badge, bead, loop, stroke, shade } from './details.js';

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
  const fabrics=id==='weavers_shelf',pot=id==='potters_reuse';
  const h=.924;
  if(!pot)for (const d of sides) m.box(.428*d,h*.552,0,.069,h*1.123,.484,wood);
  if(!pot)for (let i=0;i<(port?1:3);i++) {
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
  if(pot){
    // The discarded jar is full of clay, alongside a nested set of pots.
    m.group(-.17,0,-.032,0,()=>{
      m.lathe([[.02,0,0,teak],[.061,.226,.21,wood],[.27,.37,.33,cedar],[.608,.39,.37,wood],
        [.703,.247,.24,cedar],[.791,.211,.21,teak],[.804,.28,.269,cedar],[.871,.281,.27,wood],
        [.882,.253,.246,teak],[.821,.212,.187,slate],[.81,0,0]],13,true);
      for(let i=0;i<9;i++)bead(m,.123*Math.sin(i*2.41),.862+.077*(i%2),.113*Math.cos(i*2.41),.073,i%2?silver:slate);
    });
    m.frustum(.292,.149,.216,.157,.193,.292,jute,10);
    for(let i=0;i<3;i++)plantPot(m,.259,.32+i*.081,.201,.157);
    return;
  }
  for (let i=0;i<2;i++) for (let j=-1;j<=1;j++) {
    const x=.249*j,y=.116+i*.404;
    const hue=[jade,red,jute,grape,ocean,pink][1+j+i*3];
    if (fabrics) {
      m.rod(x,y+.132,-.156,x,y+.132,.154,.122,hue);
      m.rod(x,y+.133,.141,x,y+.133,.181,.064,jute);
      if(!lod)for(const d of sides)m.rod(x,y+.132,d*.083,x,y+.132,d*.109,.126,gold,7);
    } else {
      for (let k=0;k<(lod?2:4);k++) m.box(x-.083+.054*k,y+.144,.04,lod?.097:.048,.261+k%2*.038,.271,k%2?hue:pearl);
    }
  }
  if(fabrics){
    for(let j=-2;j<=2;j++)m.group(.169*j,.336,.297,0,()=>{
      m.box(0,0,0,.167,.533,.043,[red,pink,jade,grape,ocean][j+2]);
      for(let i=-2;i<=2;i++)m.box(i*.029,-.283,0,.013,.039,.026,jute);
      if(!lod)blossom(m,0,-.106,.026,.063,jute);
    },1,-.264);
  }else{
    m.block(.237,.174,.322,.4,.297,.232,0xb75235);
    loop(m,.237,.289,.308,.122,.129,.023,teak,10);
    m.box(.237,.232,.452,.387,.108,.041,cedar);
    bead(m,.237,.189,.481,.031,gold);
    m.frustum(-.251,.273,.371,.179,.179,.046,jute,10);
    for(let i=0;i<3;i++)m.frustum(-.251+.126*Math.sin(i*2.1),.137,.371+.126*Math.cos(i*2.1),.033,.026,.279,wood,7);
  }
}
function bakery(m,full,lod){
  for(let j=-3;j<=3;j++)m.rod(.148*j,.966,-.241,.148*j,.822,.321,.084,j%2?pearl:red,7);
  m.box(0,.431,-.178,1,.817,.124,teak);
  for (const d of sides) m.box(d*.473,.424,0,.061,.891,.426,wood);
  for (let j=0;j<3;j++) m.box(0,.076+.389*j,0,1.074,.076,.47,cedar);
  if(!full)return;
  for(let i=0;i<3;i++){
    m.rod(.452,.108,.293,.492+.061*i,.623+.089*i,.315,.066,jute,7);
    if(!lod)for(let k=0;k<4;k++)m.rod(.413+.058*i,.361+.064*k,.371,.502+.061*i,.411+.064*k,.373,.011,cedar,4);
  }
  m.frustum(.49,.151,.301,.143,.189,.287,wood,9);
  for(let j=0;j<2;j++)for(let i=-1;i<=1;i++) {
    const y=.108+.389*j,x=i*.286;
    m.ellipsoid(x,y+.122,.054,.14,.126,.18,0xd79345,9,5);
    for (const k of sides)m.rod(x-.067,y+.212,.144+k*.039,x+.063,y+.198,.125+k*.054,.017,jute,5);
    if(j)for(let k=-1;k<=1;k++)bead(m,x+.041*k,y+.142,.231,.013,pearl);
  }
}
function market(m,full,lod){
  m.block(-.074,.17,.004,.878,.309,.527,0x165249);
  for(const d of sides){
    for(let j=0;j<3;j++)m.box(-.071,.064+.137*j,.263*d,.899,.048,.027,jade);
    for(let j=0;j<9;j++)m.box(-.474+.101*j,.193,.26*d,.031,.279,.023,jade);
  }
  if(full){
    // The rim supports the front bunch. A layer of produce fills the
    // space underneath and is visible from the back of the stall.
    for(let j=0;j<6;j++){
      const x=-.384+.132*j;
      m.ellipsoid(x,.335,-.045,.106,.093,.151,j%2?0x4a963b:0x8ebb3c,lod?6:9,5);
      if(!lod)m.ellipsoid(x,.332,.146,.093,.075,.109,j%2?red:gold,8,5);
    }
    // Layer the bunches the way they sit in the original rescue crate.
    for(let i=-1;i<=1;i++){
      const x=-.311+i*.085;
      m.rod(x,.302,-.091,x+.036*i,.61,-.13,.042,pearl,7);
      m.group(x,.492,-.077,i*.181,()=>{
        const c=i?0x43923f:lime;
        m.ellipsoid(0,.107,0,.114,.204,.053,c,10,7);
        if(!lod){
          m.curve([[0,-.034,.04,.016,pearl],[0,.108,.057,.013,0xc5e782],[0,.26,.031,.003,lime]],5);
          for(const d of sides)for(let j=0;j<3;j++){
            const h=.042+.057*j;
            m.rod(0,h,.052,d*(.098-.011*j),h+.071,.034,.006,0xa2d75b,5);
          }
        }
      },1,-.418+.097*i,-.51*i);
    }
    for(const d of sides){
      m.group(.126+d*.086,.571,-.118,.204*d,()=>{
        m.ellipsoid(0,0,0,.094,.198,.116,0x6e294b,10,7);
        rosette(m,0,.173,0,.103,jade,5,.57);
        m.rod(0,.154,0,.037,.222,.006,.017,jade,6);
        if(!lod)m.ellipsoid(-.047,.043,.093,.014,.067,.016,0xc57ba7,7,4);
      },1,-.031,-.305*d);
    }
    for(let j=0;j<4;j++){
      const x=-.041+.129*(j%2),y=.438+.091*(j>>1),z=.147-.094*(j>>1);
      m.ellipsoid(x,y,z,.089,.079,.084,j%2?red:0xde3026,10,7);
      rosette(m,x,y+.081,z,.069,jade,5,.31);
      if(!lod)bead(m,x-.031,y+.036,z+.063,.013,0xffb286);
    }
    for(let j=0;j<3;j++){
      const y=.427+.042*j,z=.296-.068*j;
      m.curve([[-.469,y+.083,z-.081,.013,teak],[-.427,y+.009,z,.043,gold],
        [-.335,y-.037,z+.017,.047,0xffd238],[-.239,y-.04,z+.006,.041,gold],
        [-.169,y-.016,z-.022,.021,0xffe778],[-.161,y-.003,z-.041,.008,teak]],8);
    }
  }
  // Spring scale, enamel dial and steel tray.
  m.block(.31,.169,.252,.347,.327,.264,red);
  m.rod(.31,.191,.279,.31,.191,.414,.156,teak,12);
  m.rod(.31,.191,.413,.31,.191,.431,.134,pearl,12);
  if(!lod)for(let j=0;j<24;j++){
    const a=Math.PI*j/12,s=Math.sin(a),c=Math.cos(a),r=j%3?.112:.098;
    m.rod(.31+s*r,.191+c*r,.434,.31+s*.124,.191+c*.124,.434,.004,j%3?ink:teak,4);
  }
  m.rod(.303,.165,.443,.345,.281,.444,.008,red,5);
  bead(m,.31,.191,.445,.017,ink);
  m.group(.304,.411,.252,0,()=>m.lathe([[-.078,0,0,ink],[-.061,.117,.117,slate],
    [.003,.174,.174,slate],[.072,.232,.232,silver],[.085,.232,.232,pearl],[.084,.213,.213,pearl],
    [.059,.197,.197,slate],[.013,.129,.129,silver],[.005,0,0,slate]],lod?9:17,true));
}
export function reclaim(o,lod) {
  const id=o.objId;
  const a=/rubbish_point|e_waste|cable_bin|recycling_bin/.test(id)?recycling:salvage;
  const full=!o.depleted;
  return [m=>{
    if(furnitureFind(m,id,full,lod)||pantry(m,id,full,lod))return;
    if(id==='bakery_closing_rack')bakery(m,full,lod);
    else if(id==='wet_market_clearance')market(m,full,lod);
    else a(m,id,full,lod);
  },id.includes('rubbish_point')?1.286:1.161,a===recycling||id==='estate_giveaway'?1.182:1.065,+!!o.depleted];
}
