import { sides,tau,base,cream,white,wood,teak,brass,plaster,slate,red,clay,steel,stone,sea,
  navy,gold,glass,jade,bead,plank,loop,roof,rosette,blossom,panes,lantern } from '../ports/masonry.js';
import { hull,rail } from '../ports/trade.js';
import { cycle } from '../ports/quarters.js';
import { bank,lookout,bandstand } from '../city/vistas.js';
import { ripple,dock } from '../city/shore.js';
import { eye } from '../creatures/shapes.js';
import { span } from '../city/parks.js';
import { bayModels } from '../city/bay.js';
import { districtModels,lotus } from '../city/districts.js';
import { plaza } from '../city/plaza.js';
import { trestle,kingfisher } from './reserves.js';
import { floors,gateway,blue,lime,teal,orange,fern,sky } from './common.js';

export function pools(m,lod) {
  ripple(m,0,0,1.944,1.201,lod);
  for(const s of sides) {
    bank(m,s*1.441,-.315,.427,lod);
    if(lod)continue;
    for(let i=0;i<3;i++){
      const x=s*(1.043-.238*i),z=.563+.176*Math.sin(i*1.416);
      m.ellipsoid(x,.127,z,.167,.026,.148,jade,8,4);
      if(i!==1)blossom(m,x,.163,z,.104,i===0?0xe04979:white);
    }
  }
}
function outcrop(m,lod,gate=false) {
  pools(m,lod);
  const pigment=gate?0xb97942:steel;
  for(let i=-2;i<=2;i++) {
    const height=gate?i===0?1.971:.913-.174*Math.abs(i):[1.043,1.669,2.249,2.087,1.358][i+2];
    m.group(i*.47,.027,gate?-.036:-.381,i*.828,()=>{
      m.lathe([[0,.693,.566,pigment],[height*.463,.559,.412,gate?brass:stone],
        [height*.855,.395,.352,pigment,.037,0,gate?.214:-.088],
        [height,.301,.269,gate?plaster:slate,.047,0,.14],
        [height+.07,0,0]],6);
      if(!gate)m.ellipsoid(0,height+.057,0,.398,.223,.35,i%2?lime:fern,7,4);
    });
  }
  if(gate)m.group(.129,1.837,0,.224,()=>m.block(0,.327,0,.642,.998,.552,brass,.124),1,0,-.466);
}

function fowl(m,x,y,z,c=white,leg=false) {
  m.group(x,y,z,-.848,()=>{
    if(leg)for(const d of sides)m.rod(.092*d,-.063,0,.105*d,-.741,.07,.027,slate,5);
    m.ellipsoid(0,.029,0,.279,.217,.518,c,10,6);
    for(const s of sides)m.ellipsoid(s*.209,.119,-.062,.13,.136,.334,c,8,6);
    m.curve([[0,.064,.233,.107,c],[0,.361,.322,.091],[0,.731,.19,.073],[0,.927,.272,.089],[0,.917,.421,.067]],8);
    m.ellipsoid(0,.908,.343,.126,.136,.146,c,8,6);
    m.rod(0,.868,.412,0,.816,leg?.831:.585,.051,orange,7);
    for(const s of sides)eye(m,s*.094,.957,.396,.032);
  });
}
function herons(m,lod){
  pools(m,lod);
  for(const d of sides) {
    m.group(.771*d,0,-.697,.169*d,()=>floors(m,lod,0,.146,0,1.128,.756,5,3,cream,glass,.46));
    m.group(.386*d,.631,.317,.282*d,()=>fowl(m,0,0,0,white,true),.792);
  }
}
function eco(m,lod,estate=false){
  pools(m,lod);
  if(estate){
    for(const s of sides) {
      floors(m,lod,s*.543,.154,-.593,.892,.631,s>0?6:4,2,plaster,glass,.416);
      bead(m,1.004*s,.177,.359,.109,red);
    }
    fowl(m,0,.317,.29);
  }else m.group(0,.297,-.133,0,()=>fowl(m,0,0,0,navy),1.413);
}

function blossomPod(m,lod) {
  pools(m,lod);
  m.group(0,.259,-.171,0,()=>{
    const plum=0x94225a;
    for(let i=1;i<10;i++)m.group(0,0,0,i*tau/10,()=>{
      m.ellipsoid(0,.692,.517,.343,.737,.474,i%2?plum:0xe05372,9,6);
    });
    m.frustum(0,.04,0,.968,.959,.154,wood,12);
    rosette(m,0,1.294,0,.784,jade,7,.729);
    loop(m,0,.523,.763,.291,.467,.064,gold,15);
    bead(m,0,.531,.713,.133,orange);
  });
  m.group(0,0,.947,.321,()=>dock(m,0,.272,0,.617,1.167,lod));
}

function jetty(m,lod,id) {
  pools(m,lod);
  const buildings=id==='woodlands',rod=id==='bayshore',lodge=id==='pandan_reservoir';
  if(buildings)for(const s of sides)floors(m,lod,.813*s,.127,-.654,1.309,.781,4+(s>0),3,cream,glass,.46);
  if(!rod){
    const x=lodge?-.759:buildings?-.714:0;
    m.group(x,0,-.361,0,()=>{
      dock(m,0,.511,0,lodge?1.88:2.628,1.064,lod);
      for(const s of sides){
        m.box(s*.77,1.097,0,.113,1.056,.117,teak);
        if(!lod)lantern(m,.574*s,1.396,0,.089,gold);
      }
      roof(m,1.529,lodge?1.96:2.329,1.447,.544,lodge?gold:teal,wood,.318,lod);
      rail(m,0,.557,-.492,1.972,teak,brass,false,lod);
    });
  }
  const angle=buildings?-.271:rod?.54:0;
  m.group(rod?0:.124,0,rod?0:.809,angle,()=>{
    dock(m,0,.457,0,.782,rod?2.712:1.407,lod);
    for(const s of sides) {
      m.group(s*.361,.524,0,1.571,()=>rail(m,0,0,0,rod?2.694:1.378,wood,brass,false,lod));
      if(rod){
        m.rod(.31*s,.578,s*.681,1.12*s,1.761,.357*s,.023,teak,5);
        m.rod(1.12*s,1.761,.357*s,1.14*s,.093,.341*s,.009,steel,4);
        bead(m,1.146*s,.123,.349*s,.06,red);
      }
    }
  });
  if(!rod&&!lodge)loop(m,-.527,.818,.657,.189,.186,.052,red,12);
  if(lodge)m.group(.843,.119,.348,.266,()=>hull(m,0,0,0,.796,clay,lod));
}

function races(m,lod) {
  pools(m,lod);
  hull(m,0,.116,0,1.316,red,lod);
  m.group(1.224,.639,0,1.204,()=>{
    m.ellipsoid(0,.197,.041,.293,.331,.26,orange,9,5);
    m.ellipsoid(0,.133,.238,.205,.142,.266,gold,8,5);
    for(const d of sides){
      eye(m,.143*d,.28,.231,.081);
      m.rod(.098*d,.371,.01,d*.234,.781,-.166,.049,red,6);
    }
  });
  for(let j=-1;j<=1;j++){
    const x=j*.574;
    m.box(x,.547,0,.184,.072,.757,plaster);
    m.frustum(x,.671,0,.159,.167,.233,red,9);
    m.frustum(x,.823,0,.185,.182,.059,blue,9);
  }
}
function oars(m,t){
  for(let j=-1;j<=1;j++)for(const s of sides){
    const x=j*.574,a=t*3.46;
    m.group(x,.748,s*.33,0,()=>{
      m.rod(0,0,0,0,-.533,.654*s,.039,teak,6);
      m.ellipsoid(0,-.563,.67*s,.066,.168,.145,gold,7,5);
    },1,.235*Math.cos(a)*s,.491*Math.sin(a));
  }
}

export function cableBridge(m,lod,steelFrame=false){
  pools(m,lod);
  dock(m,0,.487,0,3.196,.851,lod);
  for(const s of sides){
    const c=steelFrame?gold:blue;
    rail(m,0,.571,.426*s,3.163,c,cream,false,lod);
    if(steelFrame) {
      m.rod(-1.536,1.351,.413*s,1.496,1.898,.41*s,.094,c,6);
      for(let i=0;i<=10;i++) {
        const x=-1.523+.302*i;
        m.rod(x,.557,.421*s,x,1.376+i*.052,.419*s,.048,c,6);
        if(i<10)m.rod(x,.581,.428*s,x+.301,1.424+i*.053,.43*s,.035,red,6);
      }
    }else{
      m.curve([[-1.747,.496,.431*s,.035,gold],[-1.123,2.213,.369*s,.046],
        [0,1.147,.424*s,.039],[1.123,2.213,.369*s,.047],[1.747,.496,.431*s,.045]],7);
      for(const d of sides){
        m.rod(1.122*d,.161,.519*s,1.125*d,2.304,.334*s,.095,blue,7);
        m.rod(1.113*d,2.071,.336*s,1.116*d,2.071,0,.071,cream,6);
      }
      for(let j=-3;j<=3;j++){
        const u=j*.276;
        m.rod(u,.748,.419*s,u,1.142+.891*u*u,.417*s,.018,white,5);
      }
    }
  }
}
export function sweep(m,lod) {
  const n=lod?13:24;
  const point=(i,d)=>{
    const u=i/n,a=u*tau,r=1.11+d*.49;
    return [r*Math.cos(a),.149+u*1.697,.746*r*Math.sin(a)];
  };
  pools(m,lod);
  m.frustum(0,.584,0,.747,.821,.907,teal,18);
  m.frustum(0,1.158,0,.938,.91,.354,lime,18);
  for(let i=0;i<n;i++){
    const a=point(i,1),b=point(i+1,1),c=point(i+1,-1),d=point(i,-1);
    m.quad(a,b,c,d,fern);
    m.rod(...a,...b,.082,white,6);
    m.rod(...c,...d,.059,white,6);
    if(i>n*.4)m.rod(a[0],.135,a[2],...a,.065,cream,6);
  }
  for(const d of sides){
    m.rod(.144+d*.419,1.407,-.35,.731*d,2.348,-.124,.018,navy,5);
    m.group(d*.756,2.384,-.123,0,()=>m.box(0,0,0,.311,.427,.088,d>0?red:gold),1,0,.702);
  }
}

function mirrored(m,lod,dome=false){
  pools(m,lod);
  for(const d of sides)floors(m,lod,d*.81,.187,-.568,1.483,.862,dome?3:(d>0?5:4),4,
    d>0?steel:plaster,glass,.499,'curtain');
  if(dome) {
    m.ellipsoid(0,1.107,.014,1.143,.938,.885,sky,14,8);
    m.frustum(0,.971,.014,1.079,1.113,.172,cream,16);
    m.group(0,.07,.582,0,()=>hull(m,0,0,0,.759,red,lod));
  }else m.group(0,.071,.497,0,()=>plaza.fountain_small[0](m,lod));
}
function canal(m,lod,id){
  pools(m,lod);
  if(id==='kembangan') {
    m.group(0,-.205,0,0,()=>span(m,lod),.711);
    m.group(.405,1.036,-.143,0,()=>cycle(m,0,0,0,false,red),.924,0,-.398);
  }else {
    floors(m,lod,.817,.101,-.762,1.282,.703,4,3,cream,glass,.481);
    m.rod(-.967,.105,-.186,-.714,1.574,-.067,.052,teak,6);
    m.box(-.736,1.312,-.067,.723,.123,.31,wood);
    m.group(-1.041,.001,-.06,0,()=>kingfisher(m,2.531),.953);
    m.group(0,.007,.751,.086,()=>m.box(0,.138,0,2.289,.117,.578,plaster));
  }
}
const piers=['woodlands','woodlands_north','bayshore','pandan_reservoir'];
export const waterways={
  ...Object.fromEntries(piers.map(id=>[id,[(m,l)=>jetty(m,l,id),3.944,id==='woodlands'?2.672:2.199]])),
  bukit_gombak:[outcrop,3.921,2.694],marsiling:[(m,l)=>{pools(m,l);m.group(0,0,0,0,()=>bandstand(m,l,true),.863);},3.883,2.214],
  khatib:[(m,l)=>cableBridge(m,l,true),3.963,2.056],woodleigh:[(m,l)=>eco(m,l,true),3.99,2.873],
  sengkang:[blossomPod,3.969,2.212],esplanade:bayModels.spiky_dome_theatre,promenade:bayModels.observation_wheel,
  botanic_gardens:[eco,3.947,1.883],labrador_park:[(m,l)=>outcrop(m,l,true),3.874,2.786],
  bayfront:[lotus,3.766,3.404],geylang_bahru:[herons,3.963,2.682],
  bedok_reservoir:[races,3.976,1.529,1,oars],
  xilin:[mirrored,3.92,2.929,1,(m,t)=>m.group(0,.071,.497,0,()=>plaza.fountain_small[4](m,t))],
  pasir_ris:[(m,l)=>{pools(m,l);lookout(m,l);},3.958,3.484],
  kembangan:[(m,l)=>canal(m,l,'kembangan'),3.938,1.931],
  chinese_garden:districtModels['district-jurong-forest'],
  joo_koon:[(m,l)=>mirrored(m,l,true),3.941,2.129],yew_tee_village:[canal,3.972,2.234],
  marina_south:[sweep,3.962,2.722],tanjong_rhu:[cableBridge,3.914,2.363],
  riviera:[(m,l)=>{ripple(m,0,0,2.019,1.233,l);trestle(m,l,red);},4.132,1.945]
};
