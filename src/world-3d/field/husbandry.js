import {canvasShade} from '../../preview-3d/carpentry.js';
import {margin} from './habitats.js';
import {trough,wattle} from './smallholding.js';
import {hive} from './apiaries.js';
import {enclosure} from './pens.js';
import { bird } from '../life/birds.js';
import { kite } from '../../preview-3d/models/kite.js';
import { FARM_BY_ID } from '../../data/kampongkeeping.js';
import { avian } from '../creatures/aviary.js';
import { pasture, groveMammal } from '../creatures/forest.js';
import { eye } from '../creatures/shapes.js';
import { wood, teak, jute, ink, red, cedar, gold, lime, jade, ocean, grape, glass, pink, pearl, pigment,
  stones, board, rosette, sides, bead, loop, blossom, plantPot } from './details.js';

function fenced(m,id,state,lod,home) {
  const water=id==='koi'||id==='ducks';
  const c=water?glass:id==='phoenix'?0x9e3d1e:id==='buffalo'||id==='hens'||id==='argus'?0xd9a256:lime;
  const rare=/qilin|phoenix/.test(id),r=.596;
  margin(m,r,.471,.146,c,water,lod);
  enclosure(m,id,home,lod);
  if(!water&&id!=='phoenix')for (let i=0;i<10;i++) {
    const a=i*.6283,x=r*Math.sin(a),z=.472*Math.cos(a),h=.319-.113*Math.cos(a);
    m.frustum(x,h*.47,z,.042,.04,h,rare?pearl:cedar,6);
    m.frustum(x,h,z,.044,.043,.039,rare?gold:jute,8);
    m.frustum(x,h+.027,z,.039,.034,.023,rare?pearl:wood,8);
    if (i!==0&&i!==9) {
      const b=a+.6283;
      wattle(m,r,a,b,h,.319-.113*Math.cos(b),rare,lod);
    }
    if (!lod&&i%2===0) {
      rosette(m,x,.009,z,.148,jade,4);
      blossom(m,x,.116,z,.061,i%4===0?pink:pearl);
    }
  }
  trough(m,state,water,lod);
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

function beeFlight(m,t,state) {
  for (let i=0;i<(state===1?2:4);i++) {
    const a=i*2.097+t*3.2;
    m.group(.432*Math.sin(a),.716+.183*Math.sin(a*2+t*.72),.451*Math.cos(a),a+1.571,()=>{
      m.ellipsoid(0,0,0,.042,.042,.072,gold,6,4);
      m.rod(0,0,.012,0,0,-.012,.046,ink,6);
      for (const d of sides) m.ellipsoid(d*.038,.037+.022*Math.sin(t*35),0,.04,.017,.033,pearl,6,3);
    },1.285);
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
    m.rod(0,1.224,0,.224,1.49,0,.026,cedar,6);
    m.frustum(-.137,.145,.133,.169,.083,.258,grape,9);
    m.frustum(-.137,.047,.133,.159,.159,.03,gold,9);
    m.group(.328,.719,0,.088*Math.sin(t*3),()=>{
      m.frustum(0,.032,0,.241,.239,.079,wood,12);
      m.frustum(0,.091,0,.226,.224,.036,gold,12);
      const n=m.coarse===2?7:13;
      for (let i=0;i<n;i++) {
        const a=i*2*Math.PI/n+.35,x=.228*Math.sin(a),z=.228*Math.cos(a);
        m.rod(x,.053,z,x,.442,z,.009,jute,5);
        m.sweep([[x,.442,z,.011,jute],[x*.775,.554,z*.775,.012,gold],[0,.603,0,.008,gold]],5,true);
      }
      for(const h of [.181,.436])m.group(0,h,0,0,()=>loop(m,0,0,0,.227,.227,.012,wood,n),1,1.571);
      m.rod(-.218,.19,.071,.218,.19,.071,.015,teak);
      m.frustum(.142,.134,.083,.051,.069,.079,jade,8);
      bead(m,0,.609,0,.05,gold);
      if(!o.bird)return;
      const action=game?.player?.action;
      const i=action?.obj===o?game.songbirds.pauseOpen(action):-1;
      const state=i<0?'sing':action.answered.includes(i)?'answer':'pause';
      m.group(0,.203,.071,.28+.151*Math.sin(t*5),()=>bird(m,o.bird,t,state,false),.319);
    });
  } else if (type==='kitefield') {
    m.rod(.104,.147,.031,.294,.147,.031,.098,cedar,8);
    for(const x of [.111,.285])m.rod(x,.147,.031,x+.027,.147,.031,.137,wood,9);
    for (let i=0;i<6;i++) {
      const a=t*6+i;
      m.group(.085+i*.111,1.449-.02*i+.055*Math.sin(a),.047*Math.cos(a),0,()=>{
        m.frustum(0,0,0,.142-i*.015,.129-i*.015,.148,i%2?pearl:red,9);
      },1,0,-1.409+.218*Math.cos(a));
    }
  } else {
    m.rod(0,1.519,0,.254,1.519,0,.033,cedar,6);
    loop(m,.208,1.439,0,.046,.059,.013,ink,7);
    if(o.kite)m.group(0,1.262,.076,0,()=>kite(m,o.kite,.083*Math.sin(t*4),t,.17));
  }
}
export function husbandry(o,lod,game) {
  const type=o.def.type;
  if (type==='pen') {
    const id=o.def.farm||o.animal||'hens';
    const state=!o.fed?0:o.readyLeft>0?1:2;
    return [m=>{ fenced(m,id,state,lod,o.objId==='home_pen'); if (lod) herd(m,id,0); },1.33,id==='qilin'?1.172:1.011,id+'/'+state,
      lod?null:(m,t)=>herd(m,id,t)];
  }
  if (type==='hive') {
    const state=!o.frame?0:o.fillLeft>0?1:2;
    return [m=>hive(m,o,state,lod),1.14,1.046,state,lod||!state?null:(m,t)=>beeFlight(m,t,state)];
  }
  if (type==='birdcorner'||type==='orchidboard') return [m=>{
    const blooming=type==='orchidboard';
    board(m,0,.786,0,1.033,.547,blooming?0xf5d398:0xffdd9c);
    if(blooming){
      canvasShade(m,0,1.221,-.122,1.216,.358,.124,9,0x448027,lime,lod);
    }else{
      m.ellipsoid(0,1.091,0,.461,.154,.038,cedar,10,4);
      m.rod(-.422,.596,.081,.045,.747,.081,.021,wood,6);
      m.ellipsoid(-.215,.791,.091,.159,.081,.054,ocean,9,5);
      m.ellipsoid(-.12,.862,.091,.077,.078,.06,jade,9,4);
      m.ellipsoid(-.105,.879,.142,.017,.016,.013,ink,6,3);
      m.rod(-.062,.847,.109,.01,.844,.111,.019,gold,5);
    }
    m.box(0,blooming?1.061:1.113,0,1.209,.067,.161,cedar);
    for (const d of sides) {
      if (blooming) {
        blossom(m,-.313,.811,.12,.149,pink);
        m.box(.139+.132*d,.801,.068,.206,.251,.019,pearl);
        blossom(m,.139+.132*d,.818,.089,.067,d>0?grape:pink);
      }else{
        const x=.239+d*.094,y=.794+d*.043;
        m.rod(x,y,.09,x,y+.101,.09,.016,ink);
        m.ellipsoid(x-.029,y,.09,.046,.035,.019,ink,6,4);
      }
      plantPot(m,.42*d,.03,.18,.19);
      rosette(m,.42*d,.251,.178,.21,jade);
    }
  },1.252,1.213,'board'];
  return [m=>{ if (lod) display(m,o,0,game); else stones(m,.15,5); },type==='kitefield'?1.26:1.146,1.687,o.kite||o.bird||'empty',
    lod?null:(m,t)=>display(m,o,t,game)];
}
