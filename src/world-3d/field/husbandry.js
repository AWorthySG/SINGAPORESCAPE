import { bird } from '../life/birds.js';
import { kite } from '../../preview-3d/models/kite.js';
import { FARM_BY_ID } from '../../data/kampongkeeping.js';
import { avian } from '../creatures/aviary.js';
import { pasture, groveMammal } from '../creatures/forest.js';
import { eye } from '../creatures/shapes.js';
import { wood, teak, jute, ink, red, cedar, gold, lime, jade, ocean, glass, pink, pearl, pigment,
  stones, board, rosette, sides, bead, loop, badge, blossom, plantPot } from './details.js';

function fenced(m,id,state,lod) {
  const water=id==='koi'||id==='ducks';
  const c=water?glass:lime;
  const rare=/qilin|phoenix/.test(id),r=.596;
  m.ellipsoid(0,.045,0,r,.124,.471,c,14,5);
  for (let i=0;i<10;i++) {
    const a=i*.6283,x=r*Math.sin(a),z=.472*Math.cos(a),h=.319-.113*Math.cos(a);
    m.frustum(x,h*.47,z,.042,.04,h,rare?pearl:cedar,6);
    bead(m,x,h,z,.054,rare?gold:wood);
    if (i!==0&&i!==9) {
      const b=a+.6283;
      m.rod(x,h*.78,z,r*Math.sin(b),(.319-.113*Math.cos(b))*.78,.472*Math.cos(b),.026,rare?pearl:jute,5);
    }
    if (!lod&&i%2===0) {
      rosette(m,x,.009,z,.148,jade,4);
      blossom(m,x,.116,z,.061,i%4===0?pink:pearl);
    }
  }
  m.block(0,.088,.479,.391,.152,.193,wood);
  m.box(0,.167,.473,.339,.026,.149,state===1?gold:teak);
  if (state===2) for (const d of sides) {
    if (/cow|buffalo|goat/.test(id)) {
      m.frustum(d*.099,.23,.48,.066,.053,.161,pearl,8);
      m.frustum(d*.099,.321,.48,.052,.049,.04,red,8);
    } else m.ellipsoid(.093*d,.207,.481,.069,.089,.053,pearl,8,5);
  }
}

function herd(m,id,t) {
  const c=pigment(FARM_BY_ID[id]?.color,pearl);
  const face=.247*Math.sin(t*1.825);
  const p={key:id,c,t,step:0,hit:0,windup:false};
  const bird={hens:'red_junglefowl',ducks:'ducks',peafowl:'sentosa_peafowl',argus:'great_argus',phoenix:'phoenix_chick'}[id];
  if (bird) {
    m.group(0,.141,-.029,face,()=>avian(m,{...p,key:bird}),.657);
  } else if (id==='koi') {
    for (const d of sides) {
      const a=t*.876+1.571*d;
      m.group(.251*Math.sin(a),.146,.234*Math.cos(a),a+1.57,()=>{
        m.ellipsoid(0,0,0,.078,.071,.157,pearl,8,6);
        m.ellipsoid(0,.036,.032,.068,.057,.062,0xf0773e,8,4);
        m.tri([0,0,-.118],[.088,.028,-.26],[-.088,.029,-.26],c);
        for (const a of sides) eye(m,.047*a,.029,.103,.016);
      });
    }
  } else if (id==='rabbits') {
    for (const d of sides) m.group(.183*d,.139,0,face-.276*d,()=>groveMammal(m,{...p,c:d===1?pearl:0xf4af73}),.545);
  } else {
    const key=({goats:'dairy_goat',cows:'coney_island_cow',buffalo:'water_buffalo',qilin:'celestial_qilin'})[id]||id;
    m.group(0,.143,0,face+.611,()=>pasture(m,{...p,key}),.701);
  }
}

function hive(m,o,state,lod) {
  const c=pigment(o.def.color,gold);
  m.rod(-.383,.332,0,.383,.332,0,.323,wood,10);
  for (const d of sides) {
    m.rod(.363*d,.323,0,.412*d,.323,0,.281,cedar,10);
    m.rod(.409*d,.323,0,.425*d,.323,0,.126,wood,10);
    m.rod(.306*d,0,.227,.268*d,.35,.166,.049,teak);
  }
  m.rod(0,.346,.255,0,.346,.342,.108,teak,9);
  m.rod(0,.346,.329,0,.346,.353,.069,state===2?gold:ink,9);
  for (const d of sides) {
    m.group(0,.643,.197*d,0,()=>{
      m.box(0,0,0,.952,.064,.531,cedar);
      for (let i=-3;i<=3;i++) {
        m.rod(.126*i,.021,0,.126*i,.021,.267*d,.066,i%2?jute:c,6);
      }
    },1,d*.474);
    if (state===2) m.ellipsoid(d*.171,.278,.311,.05,.086,.036,gold,7,5);
    if (!lod) {
      rosette(m,d*.33,.067,.269,.231,jade,6);
      blossom(m,d*.327,.193,.329,.073,state===2?pearl:c);
    }
  }
  m.rod(-.481,.764,0,.481,.764,0,.081,wood,8);
}
function beeFlight(m,t,state) {
  for (let i=0;i<(state===1?2:4);i++) {
    const a=i*2.097+t*3.2;
    m.group(.432*Math.sin(a),.716+.183*Math.sin(a*2+t*.72),.451*Math.cos(a),a+1.571,()=>{
      m.ellipsoid(0,0,0,.042,.042,.072,gold,6,4);
      m.rod(0,0,.012,0,0,-.012,.046,ink,6);
      for (const d of sides) m.ellipsoid(d*.038,.037+.022*Math.sin(t*35),0,.04,.017,.033,pearl,6,3);
    });
  }
}
function display(m,o,t,game) {
  const type=o.def.type;
  m.frustum(0,.791,0,.054,.036,1.582,wood,8);
  m.frustum(0,.144,0,.19,.112,.271,teak,7);
  bead(m,0,1.612,0,.068,gold);
  if (type==='birdhook') {
    m.rod(-.071,1.491,0,.472,1.491,0,.041,wood,7);
    loop(m,.328,1.412,0,.061,.078,.016,gold,8);
    if (!o.bird) return;
    m.group(.328,.719,0,.088*Math.sin(t*3),()=>{
      m.frustum(0,.032,0,.241,.239,.079,wood,12);
      m.frustum(0,.091,0,.226,.224,.036,gold,12);
      for (let i=0;i<7;i++) {
        const a=i*.898+.35,x=.228*Math.sin(a),z=.228*Math.cos(a);
        m.rod(x,.053,z,x,.442,z,.009,jute,5);
        m.rod(x,.442,z,0,.603,0,.013,gold,6);
      }
      const action=game?.player?.action;
      const i=action?.obj===o?game.songbirds.pauseOpen(action):-1;
      const state=i<0?'sing':action.answered.includes(i)?'answer':'pause';
      m.rod(-.218,.19,.071,.218,.19,.071,.015,teak);
      m.group(0,.203,.071,.28+.151*Math.sin(t*5),()=>bird(m,o.bird,t,state,false),.319);
      bead(m,0,.609,0,.05,gold);
    });
  } else if (type==='kitefield') {
    for (let i=0;i<6;i++) {
      const a=t*6+i;
      m.group(.085+i*.111,1.449-.02*i+.055*Math.sin(a),.047*Math.cos(a),0,()=>{
        m.frustum(0,0,0,.142-i*.015,.129-i*.015,.148,i%2?pearl:red,9);
      },1,0,-1.409+.218*Math.cos(a));
    }
  } else if (o.kite) m.group(0,1.262,.076,0,()=>kite(m,o.kite,.083*Math.sin(t*4),t,.17));
}
export function husbandry(o,lod,game) {
  const type=o.def.type;
  if (type==='pen') {
    const id=o.def.farm||o.animal||'hens';
    const state=!o.fed?0:o.readyLeft>0?1:2;
    return [m=>{ fenced(m,id,state,lod); if (lod) herd(m,id,0); },1.33,id==='qilin'?1.172:.913,id+'/'+state,
      lod?null:(m,t)=>herd(m,id,t)];
  }
  if (type==='hive') {
    const state=!o.frame?0:o.fillLeft>0?1:2;
    return [m=>hive(m,o,state,lod),1.074,.856,state,lod||!state?null:(m,t)=>beeFlight(m,t,state)];
  }
  if (type==='birdcorner'||type==='orchidboard') return [m=>{
    const blooming=type==='orchidboard';
    board(m,0,.786,0,1.033,.547,blooming?0x9b5d96:ocean);
    m.box(0,1.113,0,1.209,.099,.26,cedar);
    for (const d of sides) {
      m.rod(-.116,.786+d*.087,.072,.359,.786+d*.087,.072,.017,pearl);
      if (blooming) blossom(m,-.313,.811,.12,.149,pink);
      else badge(m,-.313,.818,.09,.159,gold,5);
      plantPot(m,.42*d,.03,.18,.19);
      rosette(m,.42*d,.251,.178,.21,jade);
    }
  },1.252,1.213,'board'];
  return [m=>{ if (lod) display(m,o,0,game); else stones(m,.15,5); },type==='kitefield'?1.26:1.146,1.687,o.kite||o.bird||'empty',
    lod?null:(m,t)=>display(m,o,t,game)];
}
