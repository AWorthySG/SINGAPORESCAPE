import { CROP_BY_ID, farmProgress } from '../../data/trades.js';
import { ORCHID_BY_ID } from '../../data/orchids.js';
import { orchidStage } from '../../render/orchidart.js';
import { fieldForecast } from '../../game/fieldweather.js';
import { sides, tau, gold, pearl, wood, jade, lime, red, pink,
  badge, stroke, shade, bed, plantPot, blossom, rosette, stones, leaf, seedOf, pigment } from './details.js';

const cropColors=[
  [/berry|chilli|guava|roselle|torch|rambutan|coffee|liberica|tamarillo|peach|cherry|jambu|lychee/,0xea4547],
  [/blue_pea|telang|purple|mangosteen|ube|butterfly_pea|black_rice|plum|chestnut/,0x7655b7],
  [/lotus|orchid|pink|yam|pearl|flower|champaca|ginger|starbloom|lily|senduduk/,0xff75ad],
  [/pandan|lime|sireh|almond|leaf|kangkong|fern|pea|gourd|fruit|bilimbi|soursop|breadfruit/,0x86c833],
  [/salak|tamarind|nutmeg|cacao|damar|peanut|sago|anise|chiku|cempedak|riau/,0xad532b],
  [/frost|silver|snow|mist|jasmine|moon|crystal/,0xccffff],
  [/mango|mangga|josapine|pineapple|pomelo|mangifera|ginseng|durian/,0xffc634],
];
const lit=[0x428c36,0x208455,0x43783a,0x429c63,0x388347,0x307861];
function cropStyle(id,seed) {
  const c=pigment(CROP_BY_ID[id]?.[9],cropColors.find(([match])=>match.test(id))?.[1]||[0xeb5371,0xf29737,0xf2bb40,0x88da73][seed%4]);
  const form=/rice|sesame|lemongrass|corn|grass|sago|cane/.test(id)?'cereal':
    /yam|taro|ube|ginseng|sweet_potato|peanut|tuber|potato|pumpkin|melon|gourd/.test(id)?'root':
    /josapine|pineapple|pandan/.test(id)?'spiky':
    /lily|lotus|orchid|jasmine|blossom|roselle|pea|ginger|champaca|flower|starl?bloom|senduduk|telang|vanilla/.test(id)?'flower':
    /herb|hempedu|mint|leaves|basil|bamboo|kangkong|sireh|purslane|fern|damar|manau|silverleaf|lemon_balm|misai_kucing|star_anise/.test(id)?'herb':'fruit';
  return {form,c,green:lit[seed%lit.length],seed,id};
}

export function spinedFruit(m,x,y,z,r,c,lod) {
  const shell=shade(c,.78);
  m.ellipsoid(x,y,z,r,.992*r,r,shell,8,5);
  if (!lod) for (let i=0;i<17;i++) {
    const a=i*2.4,v=i/9-.9,s=Math.sqrt(1-v*v);
    m.group(x,y,z,a,()=>m.frustum(0,r*.961,0,.336*r,0,r*.495,i%3?c:shade(c,1.28),4),1,Math.atan2(s,v));
  }
  m.rod(x,y+.69*r,z,x+.11*r,y+1.39*r,z,.126*r,wood,5);
}

function crops(m,p,ripe,lod) {
  const {form,id,green,c,seed}=p;
  const h=.51+(seed%7)*.029;
  const light=shade(green,1.46);
  if (form==='fruit') {
    const thorn=/durian|jackfruit|soursop|rambutan/.test(id);
    const berry=/berry|coffee|liberica|lychee|langsat|grape|chilli/.test(id);
    const husk=id.includes('durian')?[0x869125,0xaaaa32,0x95ae3e,0x63842b,0xc6b440][seed%5]:c;
    m.frustum(0,h*.452,0,.089,.041,h*.964,wood,7);
    const n=lod?3:5;
    for (let i=0;i<n;i++) {
      const a=(i+seed%7*.153)*tau/n,x=.282*Math.sin(a),z=.282*Math.cos(a),y=h*.722+.049*(i%3);
      m.rod(0,h*.356,0,x,y,z,.042,wood,5);
      rosette(m,x,y,z,.284,i%2?green:light,lod?3:6,-.12,.35);
      if (ripe) {
        if (thorn) spinedFruit(m,x,y-.138,z,.137,husk,lod);
        else if (berry) {
          for (let j=0;j<(lod?2:4);j++) m.ellipsoid(x+.062*Math.sin(j*2.06),y-.073-.04*j,z+.047*Math.cos(j*2.06),.051,id.includes('chilli')?.101:.057,.051,j%2?c:shade(c,.86),6,4);
        } else {
          m.ellipsoid(x,y-.119,z,.107,/pear|cacao|mangga|mango/.test(id)?.164:.1,.107,c,8,5);
          leaf(m,x,y-.022,z,a,.11,lime,.24);
        }
      }
    }
    rosette(m,0,h+.031,0,.391,green,lod?5:9,.111,.347);
    if (!lod) rosette(m,0,h+.106,0,.244,light,6,.431,.411);
  } else if (form==='cereal'||form==='spiky') {
    const n=lod?3:5;
    for (let i=0;i<n;i++) {
      const a=i*2.41,x=.262*Math.sin(a),z=.257*Math.cos(a),y=h*(.68+(i%2)*.22);
      rosette(m,x,.019,z,.263,i%2?green:light,lod?3:6,1.249,.151);
      m.rod(x,0,z,x,y,z,.02,green,5);
      if (form==='spiky'&&ripe&&!id.includes('pandan')) {
        m.ellipsoid(x,y,z,.104,.142,.097,c,7,5);
        rosette(m,x,y+.094,z,.111,green,6,.914);
        if (!lod) for (let j=0;j<5;j++) m.ellipsoid(x+.087*Math.sin(j*1.257),y,z+.087*Math.cos(j*1.257),.031,.052,.029,shade(c,.772),5,3);
      } else if (form==='cereal'&&ripe) {
        for (let j=0;j<5;j++) m.ellipsoid(x+.01*j*j,y+.077*j-.019*j*j,z,.042,.069,.041,j%2?shade(c,1.256):c,5,3);
      }
    }
  } else {
    const n=lod?3:5;
    for (let i=0;i<n;i++) {
      const a=i*2.41,x=.264*Math.sin(a),z=.248*Math.cos(a),y=h*(.68+(i%3)*.152);
      if (form==='root') {
        const pumpkin=/pumpkin|melon/.test(id);
        if (ripe) m.ellipsoid(x,.091,z,.153,pumpkin?.16:.108,.187,c,9,5);
        if (pumpkin&&ripe&&!lod) for (let k=0;k<5;k++) {
          const b=k*1.257;
          m.ellipsoid(x+.103*Math.sin(b),.11,z+.122*Math.cos(b),.093,.13,.091,c,6,4);
        }
        m.rod(x,0,z,x,.285,z,.016,green,5);
        rosette(m,x,.204,z,.221,green,4,.412,.466);
      } else {
        m.rod(x*.842,.034,z*.842,x,y,z,.016,green,5);
        for (let j=0;j<(lod?2:4);j++) leaf(m,x,y*(j+1)/5,z,a+j*2.74,.235,j%2?light:green,.624,.367);
        if (ripe&&form==='flower') blossom(m,x,y,z,.129,c,gold,lod?3:5);
        else rosette(m,x,y*.756,z,.193,light,lod?3:5,.711);
      }
    }
  }
}

function herbBed(m,o,id,stage,lod) {
  const box=o.def.type==='farm'||o.def.type==='garden';
  const seed=seedOf(id);
  if (box) {
    bed(m,1.064,1.009);
    if (stage>=2) for (let i=-1;i<=1;i++) {
      m.ellipsoid(.249*i,.137,0,.119,.058,.386,i?0x864830:0x96583a,8,4);
    }
  }
  else {
    m.ellipsoid(0,.032,0,.524,.101,.462,0x907348,9,4);
    stones(m,.435,lod?5:8,0xb39c74);
  }
  const weathered=o.depleted||o.def.type==='raincap';
  if (stage<2) {
    for (let k=-1;k<=1;k++) {
      m.ellipsoid(k*.256,.143,0,.091,.042,.321,weathered?0x758446:0x96583a,7,4);
      if (stage>0) rosette(m,k*.256,.189,k%2*.152,.156,jade,4,.79);
    }
    return;
  }
  if (o.def.type==='raincap'||id==='lingzhi') {
    for (let i=0;i<5;i++) {
      const a=i*2.4,h=.214+i%3*.068,x=.244*Math.sin(a),z=.266*Math.cos(a);
      m.frustum(x,h*.5+.073,z,.07,.047,h,pearl,7);
      m.ellipsoid(x,h+.082,z,.154,.098,.138,red,9,4);
      for (const d of sides) m.ellipsoid(x+.065*d,h+.161,z,.025,.014,.029,pearl,6,3);
    }
    return;
  }
  const scale=stage===2?.522:stage===3?.813:1;
  m.group(0,.144,0,seed%13*.493,()=>crops(m,cropStyle(id,seed),stage===4,lod),scale);
  if (!lod) {
    for (const d of sides) {
      rosette(m,d*.341,.176,.322,.146,d===1?lime:jade,4,.486);
      if (box) for (let i=0;i<4;i++) {
        m.ellipsoid(.097*(1+i)*d,.179,Math.sin(i+seed)*.346,.023,.012,.029,i%2?0xb87845:0x563127,5,3);
      }
    }
    if (stage===4&&id.includes('durian')) {
      // Show the flesh colour of the planted cultivar on the south edge.
      m.group(.211,.228,.347,.388,()=>{
        m.ellipsoid(0,0,0,.162,.117,.144,0x839528,10,5);
        m.ellipsoid(0,.058,0,.14,.072,.131,pearl,9,5);
        const pulp=pigment(CROP_BY_ID[id]?.[9],gold);
        for (const d of sides) m.ellipsoid(.054*d,.082,.016,.059,.061,.098,pulp,8,5);
      },1,.577);
    }
  }
  if (/^lantern_/.test(id)&&stage===4) {
    m.rod(-.261,.113,-.157,-.261,.991,-.157,.022,wood,5);
    m.frustum(-.261,.971,-.157,.104,.091,.066,gold,8);
    m.ellipsoid(-.261,.826,-.157,.129,.132,.122,red,8,5);
    badge(m,-.261,.826,-.025,.061,gold);
    m.frustum(-.261,.661,-.157,.039,.029,.095,gold,6);
  }
}

function orchid(m,o,stage,lod) {
  const kind=ORCHID_BY_ID[o.kind];
  const petal=pigment(kind?.petal,pearl),lip=pigment(kind?.lip,pink);
  m.block(0,.092,0,.799,.132,.653,wood);
  plantPot(m,0,.147,0,.297);
  if (!stage) return;
  rosette(m,0,.468,0,.426,0x378444,lod?5:8,.36);
  if (stage<2) return;
  const pts=[[0,.472,0],[.058,.873,.064],[-.075,1.104,.097],[-.28,1.19,0],[-.417,1.141,.083]];
  stroke(m,pts,.022,0x497231,6,true);
  for (const [x,y,z] of pts.slice(1)) {
    if (stage===3) blossom(m,x,y,z,.146,petal,lip,5);
    else m.ellipsoid(x,y,z,.054,.072,.046,0xabce4e,7,4);
  }
}

// Explicit state keys keep a new crop, hybrid, or change in readiness from
// inheriting the previous occupant's GPU buffer.
export function plot(o,game,lod) {
  const t=o.def.type;
  if (t==='orchid') {
    const stage=orchidStage(o);
    return [m=>orchid(m,o,stage,lod),1.071,[.48,.866,1.23,1.341][stage],o.kind+'/'+stage];
  }
  const farm=t==='farm';
  const id=farm?o.crop||'soil':o.objId;
  let stage=o.depleted?0:4;
  if (farm) {
    const k=farmProgress(o);
    stage=!o.crop?0:k>=1?4:k>=.5?3:k>=.15?2:1;
  } else if (t==='raincap') {
    const forecast=fieldForecast(game.playMs);
    stage=forecast.damp&&game.lastRaincapSlot!==forecast.slot?4:0;
  }
  const h=t==='raincap'&&stage===4?.563:stage===4&&id.startsWith('lantern_')?1.049:[.188,.316,.538,.778,.991][stage];
  return [m=>herbBed(m,o,id,stage,lod),1.069,h,id+'/'+stage];
}
