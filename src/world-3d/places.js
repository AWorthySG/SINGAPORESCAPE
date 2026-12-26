import { mosque, shophouse, arch } from '../preview-3d/architecture.js';
import { lamp, planter, fountain } from '../preview-3d/garden.js';
import { archway, mascot } from './city/gates.js';
import { marketplace } from './city/market.js';
import { street, streetFit } from './city/street.js';
import { plaza } from './city/plaza.js';
import { heritage } from './city/heritage.js';
import { parkModels } from './city/parks.js';
import { bayModels } from './city/bay.js';
import { shoreModel } from './city/shore.js';
import { shopModel } from './city/shops.js';
import { furniture } from './city/home.js';

const cream=0xffedc5,plaster=0xffcf89,brass=0xd8892c,gold=0xffc447,teal=0x228587,
  blue=0x376183,glass=0x629cbb,ink=0x253348,tiles=0xcf5035,red=0x9e3b39,
  wood=0x995132,teak=0x582f2b,metal=0x728394,stone=0xb3aba4;
const sides=[-1,1];
const upper=(m,y,w,d,tone)=>{
  for (let i=0;i<6;i++) {
    const u=i/6;
    m.box(0,y+u*.57,0,w-u*.81,.116,d*(1-u),i%2?tone:tiles);
  }
  m.box(0,y+.61,0,w-.64,.12,.16,red);
};
function flats(m) {
  m.box(0,.085,0,3.96,.17,1.96,stone);
  for (let i=0;i<6;i++) {
    const y=.49+i*.663;
    m.box(0,y,0,3.74,.68,1.71,i%3===0?plaster:cream);
    m.box(0,y+.30,0,3.85,.066,1.8,i<2?teal:0xe67e57);
    for (const d of sides) {
      for (let k=0;k<7;k++) {
        const x=(k-3)*.49;
        m.box(x,y,d*.874,.398,.362,.063,k===3?0x397d7f:blue);
        m.box(x,y+.039,d*.91,.335,.205,.021,(k+i)%4?glass:plaster);
        m.box(x,y,d*.935,.024,.362,.016,cream);
        m.box(x,y-.193,d*.921,.411,.04,.128,stone);
        if (i>0&&(i+k*3)%7===0) {
          m.rod(x,y-.104,d*.958,x+.071,y-.104,d*1.386,.019,metal,5);
          m.box(x+.067,y-.172,d*1.17,.026,.29,.3,[tiles,gold,blue][i%3]);
        }
      }
      m.box(d*1.88,y,0,.045,.45,.71,blue);
      m.box(d*1.92,y+.03,0,.045,.32,.58,glass);
    }
  }
  m.box(0,4.24,0,3.96,.19,1.992,0xc4bac3);
  m.box(0,4.43,0,1.11,.26,.86,teal);
  for (const d of sides) {
    m.box(d*1.24,4.48,0,.454,.358,.63,cream);
    m.box(d*1.24,4.68,0,.531,.075,.75,blue);
  }
}
function lighthouse(m) {
  m.lathe([[0,.69,.69,stone],[.23,.58,.58,cream],[1.1,.482,.482,0xde4034],
    [1.69,.432,.432,cream],[2.39,.34,.34,ink],[2.52,.536,.536,ink],[2.56,.38,.38,gold],
    [3.11,.38,.38,ink],[3.18,.515,.515,tiles],[3.54,.095,.095,ink],[3.7,0,0]],14);
  for (let i=0;i<10;i++) m.group(0,0,0,.6283*i,()=>{
    m.box(0,2.831,.379,.048,.565,.05,ink);
    if (i%2) m.box(0,1.956,.386,.176,.318,.064,blue);
  });
  m.box(0,.54,.542,.365,.71,.085,teak);
}
function pavilion(m) {
  m.block(0,.14,0,2.83,.28,2.67,stone,.09);
  for (let i=0;i<2;i++) {
    const y=.21+i*1.19,r=1.03-i*.361;
    for (const a of sides) for (const b of sides) {
      m.frustum(a*r,y+.51,b*r,.098,.092,1.07,red,9);
      m.frustum(a*r,y+.98,b*r,.145,.118,.148,gold,9);
    }
    m.box(0,y+.971,0,2*r+.31,.116,2*r+.31,0x184858);
    for (let j=0;j<5;j++) {
      const w=(2*r+.786)*(1-j/7);
      m.box(0,y+1.078+j*.102,0,w,.112,w,j%2?teal:0x216b75);
    }
    for (const a of sides) for (const b of sides) {
      m.rod(a*r,y+1.123,b*r,a*(r+.476),y+1.31,b*(r+.476),.052,gold,6);
    }
  }
  m.frustum(0,3.134,0,.227,.041,.405,gold,9);
}
function hall(m,market) {
  m.box(0,.092,0,4,.184,2.98,stone);
  for (const a of sides) for (let i=-1;i<=1;i++) {
    m.box(1.7*a,.93,i*1.182,.186,1.82,.183,market?teal:tiles);
    m.box(i*1.202,.566,a*.806,1.117,.84,.792,[red,wood,teal][i+1]);
    m.box(i*1.202,.974,a*.806,1.13,.106,.84,cream);
    for (let k=0;k<4;k++) m.ellipsoid(i*1.2+(k-1.5)*.236,1.117,a*.925,.132,.114,.128,
      market?[0x729a32,0xe05427,gold,0x7ea02a][k]:metal,7,4);
  }
  m.box(0,1.738,0,3.9,.21,2.84,plaster);
  upper(m,1.851,4.102,3.05,market?teal:red);
  m.box(0,1.65,1.451,2.224,.387,.06,teal);
  for (let j=0;j<3;j++) m.group((j-1)*.65,1.645,1.491,0,()=>{
    m.box(0,0,0,.238,.238,.082,gold);
  },1,0,Math.PI/4);
}
function stilt(m) {
  for (const a of sides) for (const b of sides) m.box(a*.99,.455,b*.888,.15,.92,.151,teak);
  m.box(0,.88,0,2.708,.175,2.61,wood);
  m.box(0,1.599,-.281,2.393,1.422,1.87,0xd29247);
  for (const a of sides) {
    m.box(a*.75,1.675,.677,.46,.539,.055,teal);
    m.box(a*.75,1.639,.706,.04,.531,.045,cream);
    m.box(a*1.12,1.554,1.186,.092,1.31,.09,wood);
    m.box(a*.913,1.273,1.22,.805,.084,.072,teal);
  }
  m.box(0,1.492,.66,.602,1.151,.084,teak);
  for (let i=0;i<4;i++) m.box(0,.819-i*.205,1.25+i*.208,.916,.21,.28,wood);
  upper(m,2.204,2.831,2.738,0x9c5d3a);
}
function vault(m) {
  m.block(0,.391,0,1.04,.772,.717,0x23534a,.076);
  m.block(0,.481,0,1.055,.414,.729,0x329177,.05);
  for (const d of sides) {
    m.box(.364*d,.431,0,.107,.845,.743,brass);
    m.box(.367*d,.772,0,.127,.121,.781,gold);
    m.box(.36*d,1.024,-.166,.072,.511,.062,wood);
  }
  m.block(0,.86,0,1.16,.148,.917,plaster,.029);
  m.block(0,1.295,-.165,1.149,.481,.162,brass);
  m.box(0,1.295,-.06,1.066,.391,.064,0x24486a);
  m.group(0,1.29,0,0,()=>{
    m.frustum(0,0,0,.156,.156,.062,gold,12);
    m.frustum(0,.033,0,.09,.092,.018,brass,10);
  },1,Math.PI/2);
  for (let i=0;i<3;i++) m.frustum(.282,.951+i*.046,.148,.111,.111,.047,gold,9);
  m.block(0,.526,.404,.203,.184,.076,gold);
  m.box(0,.516,.45,.045,.062,.03,ink);
}
function forge(m) {
  m.frustum(0,.187,0,.45,.374,.373,wood,9);
  m.frustum(0,.32,0,.395,.396,.092,ink,9);
  m.block(0,.456,0,.664,.168,.474,metal);
  m.box(.034,.575,0,.296,.344,.27,blue);
  m.block(.029,.749,0,.813,.211,.416,0x92aab5);
  m.group(-.533,.766,0,0,()=>m.frustum(0,0,0,.179,.021,.351,metal,7),1,0,1.57);
  m.rod(.12,.87,.045,.411,.92,.458,.053,wood,6);
  m.block(.08,.946,0,.247,.139,.172,ink);
}
function brazier(m) {
  m.frustum(0,.384,0,.462,.481,.766,red,10);
  for (let i=0;i<6;i++) m.frustum(0,.079+i*.116,0,.477,.481,.047,wood,10);
  m.frustum(0,.925,0,.516,.279,.417,0x914439,10);
  m.frustum(0,1.3,0,.219,.202,.423,teak,9);
  m.frustum(0,1.486,0,.266,.254,.085,brass,9);
  m.block(0,.433,.432,.657,.684,.145,ink,.064);
  m.block(0,.407,.502,.51,.487,.05,0xfc6326,.053);
  for (let i=-1;i<=1;i++) m.frustum(i*.13,.328,.543,.11,0,i?.245:.412,gold,6);
}
function table(m) {
  m.frustum(0,.296,0,.172,.126,.56,0x47697c,8);
  m.frustum(0,.591,0,.486,.486,.106,cream,12);
  m.frustum(0,.571,0,.5,.5,.047,teal,12);
  m.frustum(-.105,.742,0,.083,.109,.204,0xfffbf5,8);
  m.frustum(-.105,.849,0,.092,.092,.016,teak,8);
  m.box(.212,.68,.028,.208,.059,.19,plaster);
}
function shrine(m) {
  for (let i=0;i<3;i++) m.frustum(0,.078+i*.134,0,.638-i*.095,.623-i*.095,.145,i===1?gold:cream,8);
  m.block(0,1.015,0,.918,1.43,.484,0x375475,.1);
  m.block(0,1.05,.26,.866,1.291,.129,teal,.063);
  m.box(0,1.06,.359,.139,.883,.102,gold);
  m.box(0,1.266,.359,.559,.139,.102,gold);
}
const structures={
  golden_dome_hall:[mosque,4.32,3.45,.424],
  shophouse_row_mint:[m=>shophouse(m,0),2.98,3.44,.681],
  shophouse_row_peach:[m=>shophouse(m,1),2.98,3.44,.681],
  shophouse_row_butter:[m=>shophouse(m,2),2.98,3.44,.681],
  shophouse_row_lilac:[m=>shophouse(m,3),2.98,3.44,.681],
  hdb_block:[flats,3.96,4.72], lighthouse:[lighthouse,1.36,3.7],
  hawker_centre:[m=>hall(m,false),4,2.55],wet_market:[m=>hall(m,true),4,2.55],
  celestial_pavilion:[pavilion,2.85,3.4],stilt_house:[stilt,2.89,2.9],
  temasek_gate:[arch,3.96,3.4,.8],
  heritage_lamp:[lamp,.41,2.17,.801],
  bougainvillea_pot:[planter,1.167,.7,.655],kopitiam_table:[table,1,.862],
  bank_booth:[vault,1.126,1.54],shrine:[shrine,1.22,1.77],fountain:[fountain,3,1.66],
};
export function place(o,lod=false,game=null) {
  const id=o.objId,t=o.def.type;
  const market=shoreModel(o,lod)||marketplace(o,lod,game);
  if(market)return market;
  if(t==='foodcounter')return shopModel(o,lod);
  if(id.startsWith('home_'))return furniture(o,game,lod);
  if(t==='gate'||t==='gate_shrine')return archway(id,game,lod);
  if(id==='mascot_statue')return [m=>mascot(m,lod),1.46,1.894,1,id+'/'+Number(lod)];
  const civic=bayModels[id]||parkModels[id]||heritage[id]||street[id]||plaza[id];
  if (civic){
    const [draw,w,h,s=1,move]=civic;
    const fit=street[id]&&streetFit(o,game?.world);
    const selected=fit?.[1]||draw,variant=id+'/'+Number(lod)+(fit?'/'+(fit[2]||'ns'):'');
    return [m=>{
      if(fit?.[0])m.group(0,0,0,fit[0],()=>selected(m,lod));
      else selected(m,lod);
      if(lod&&move)move(m,0);
    },w,h,s,variant,lod?null:move];
  }
  if (structures[id]) return structures[id];
  if (t==='anvil') return [forge,1.36,.98];
  if (t==='furnace'||t==='kiln') return [brazier,1.13,1.52];
  return null;
}
export function fallen(m,w,d,rebuild) {
  m.box(0,.067,0,w-.111,.152,d-.13,0x85736e);
  for (let i=0;i<16;i++) {
    const x=.2*((i*7)%5-2)*w,z=.17*((i*3)%5-2)*d;
    m.group(x,.19+.056*(i%5),z,i,()=>m.block(0,0,0,.4+.138*(i%3),.24,.338,
      [teak,red,stone,wood,0x514347][i%5],.036),1,i*.32);
  }
  if (rebuild) for (const s of sides) {
    for (const u of sides) m.box(s*.409*w,1,u*.465*d,.093,2,.093,wood);
    for (const h of [.77,1.6]) m.box(0,h,s*.465*d,w*.922,.097,.138,plaster);
    m.rod(s*.409*w,0,s*.46*d,-s*.409*w,1.67,s*.46*d,.068,brass);
  }
}
