import { ORCHID_BY_ID } from '../../data/orchids.js';
import { leaf, plantPot, bead, badge, sides, stroke, shade, pigment, pearl, gold, wood, jade, tau } from '../field/details.js';

// Habit, flower, count, corolla radius, aerial root colour, number of sprays.
// Lower tiers keep the distinguishing features of their wild relatives.
const habit={
  pigeon_orchid:['reed','dove',5,.118,0x549f55,2],
  bamboo_orchid:['reed','reed',3,.141,0x6dba49,2],
  kampong_sunrise:['reed','frill',4,.153,0x88b643,2],
  spider_orchid:['arc','spider',3,.219,0x628832,1],
  dancing_lady:['fan','skirt',5,.099,0x94bb46,2],
  kopi_blush:['fan','slipper',4,.133,0x958239,2],
  moth_orchid:['arc','moth',4,.173,0x238346,1],
  pandan_dream:['reed','moth',4,.153,0x76aa39,2],
  tiger_orchid:['fan','spots',3,.204,0x427d35,2],
  blue_vanda:['tower','check',5,.156,0x29836c,1],
  peranakan_jewel:['arc','check',4,.181,0x259171,1],
  slipper_orchid:['reed','slipper',2,.201,0x6d8539,2],
  monsoon_lace:['fan','frill',4,.137,0x40785b,2],
  foxtail_orchid:['drop','dove',8,.096,0x388646,2],
  straits_dawn:['drop','moth',6,.124,0x73a338,2],
  moonlit_vanda:['tower','moth',5,.165,0x3a7784,1],
  lantern_glow:['drop','slipper',5,.133,0x317f46,2],
  starfall_orchid:['drop','star',7,.112,0x2a8b6c,2],
  garden_city_star:['tower','star',5,.17,0x51a167,2],
  jade_orchid:['arc','wax',4,.172,0x2c8364,1],
  rain_tree_song:['fan','dove',4,.142,0x327230,3],
  rift_orchid:['tower','spider',4,.194,0x555a8f,1],
  harbour_lights:['fan','star',4,.142,0x246c68,2],
  eternal_orchid:['arc','frill',4,.183,0x398951,1],
  temasek_gold:['tower','spots',4,.17,0x409963,2],
  evergreen_isle:['arc','wax',4,.154,0x217756,3],
};

function fan(m,width,len,cupped,kind,petal,lip,full) {
  const pointed=kind==='star'||kind==='spider'||kind==='reed';
  const lacy=kind==='frill';
  const at=t=>{
    const wave=kind==='spider'?.127*Math.sin(t*4.18):0;
    const breadth=pointed?Math.sin(t*Math.PI)**.838*(1.034-.44*t):
      Math.pow(Math.sin(t*Math.PI),.486)*(.626+.758*t);
    return [wave,t*len,cupped*(1-Math.cos(t*1.813)),width*breadth*(lacy&&t>.661?.73:1)];
  };
  const segments=full?6:3;
  const fold=(i,side)=>{
    const u=i/segments,[x,y,z,w]=at(u);
    const frill=lacy&&side?.067*Math.sin(13*u):0;
    return [x+side*w,y+frill,z+Math.abs(side)*(.129*w+frill)];
  };
  for(const d of sides) {
    const tint=d<0?shade(petal,.882):petal;
    for(let i=0;i<segments;i++) {
      const tone=kind==='check'&&i%3===1?shade(petal,.798):i===0?shade(tint,.764):tint;
      m.quad(fold(i,0),fold(i,d),fold(i+1,d),fold(i+1,0),tone);
    }
    if(!full)continue;
    if(kind==='spots')for(const f of [.35,.61,.795]){
      const [x,y,z,w]=at(f);
      m.ellipsoid(x+d*w*.476,y,z+.036,w*.191,.056,.029,lip,6,3);
    }
    if(kind==='check') {
      const marks=[.316,.505,.698].map(f=>{
        const [x,y,z,w]=at(f);
        return [x+d*w*.48,y,z+.035];
      });
      stroke(m,marks,.024,lip,4);
    }
  }
}
function orchidFlower(m,kind,col,lip,full) {
  const thin=kind==='spider',star=kind==='star';
  const broad=kind==='wax'||kind==='moth';
  const slipper=kind==='slipper',lady=kind==='skirt';
  // Three sepals behind, two upper petals in front and a shaped lower lip.
  for(const k of [-1,0,1]){
    const a=k*2.16;
    m.group(0,0,-.068,0,()=>{
      fan(m,thin?.124:star?.199:slipper?.358:.324,k||!slipper?1:1.083,thin?.285:.167,kind,col,lip,full);
    },1,k?.075:-.151,a);
  }
  for(const d of sides){
    m.group(0,0,.058,0,()=>{
      fan(m,thin?.091:star?.174:broad?.512:slipper?.136:.383,thin?1.13:slipper?1.162:.931,
        broad?.166:.24,kind,col,lip,full);
    },1,.186,d*(slipper?1.676:1.183));
  }
  if(slipper){
    m.ellipsoid(0,-.302,.322,.285,.37,.291,lip,10,5);
    m.ellipsoid(0,-.13,.494,.194,.119,.117,shade(lip,.574),8,4);
    m.rod(-.164,-.053,.557,.164,-.053,.557,.043,col,6);
  }else{
    const c=lady?col:lip;
    for(const d of sides)m.group(0,-.239,.296,0,()=>{
      m.ellipsoid(.138*d,-.123,0,lady?.352:.213,lady?.498:.271,.119,c,8,5);
    },1,.117,d*.296);
    m.ellipsoid(0,-.081,.343,.167,.232,.199,lady?lip:shade(lip,.917),9,5);
  }
  bead(m,0,.026,.513,.129,gold);
  bead(m,0,.112,.524,.089,pearl);
}

function spray(m,shape,kind,n,r,c,lip,bud,lod,s,t) {
  const at=u=>{
    const wave=.058*Math.sin(u*14.3+s);
    const bend=.039*Math.sin(t*2.11+s)*u;
    switch(shape) {
      case 'reed':return [.191*u+bend,.465+.806*u,.051*u];
      case 'tower':return [.117*Math.sin(u*2.93)+bend,.456+.831*u,.083*u];
      case 'arc':return [u*u*.687-.154*u+bend,.47+.86*Math.sin(u*1.889),.083*u];
      case 'drop':return [.479*Math.sin(u*1.875)+bend,.471+.817*Math.sin(u*2.584),.118*u];
      default:return [u*.533+bend,.468+.74*u,.091*u+wave];
    }
  };
  const path=Array.from({length:8},(_,k)=>at(k/7));
  stroke(m,path,.017,0x497231,5);
  const count=lod?Math.min(n,4):n;
  for(let i=0;i<count;i++) {
    const u=1-(i/Math.max(count-1,1))*(shape==='drop'?.435:shape==='reed'?.365:.527);
    const [x,y,z]=at(u),d=i%2?1:-1;
    const face=shape==='drop'?d*.676:shape==='tower'?d*.875:d*.477;
    const bloom=[x+r*d*.637,y+r*(i===0?.147:-.114),z+.038];
    m.rod(x,y,z,...bloom,.014,jade,5);
    if(bud)m.ellipsoid(...bloom,.045,.071,.042,i===0?shade(c,.86):0xa8cf52,7,4);
    else m.group(...bloom,face,()=>orchidFlower(m,kind,c,lip,!lod),
      r*(i?1:.914),-.207+.124*Math.sin(i*4),.205*d);
  }
}
export function orchid(m,o,stage,lod,time=0) {
  const def=ORCHID_BY_ID[o.kind];
  const [shape,kind,n,r,foliage,spikes]=habit[o.kind]||habit.pigeon_orchid;
  const petal=pigment(def?.petal,pearl),lip=pigment(def?.lip,0xf87d98);
  m.block(0,.082,0,.757,.12,.669,wood,.049);
  m.block(0,.139,0,.708,.061,.612,0xdb9253,.026);
  plantPot(m,0,.157,0,.281,def?.hybrid?0x226d77:0xd36443);
  if(!stage)return;
  if(!lod) {
    m.frustum(0,.217,0,.216,.224,.029,gold,16);
    for(let j=0;j<9;j++)m.group(0,.29,0,tau*j/9,()=>badge(m,0,0,.237,.037,def?.hybrid?gold:pearl,4),1,-.242);
  }
  for(let j=0;j<(lod?5:9);j++) {
    const reed=shape==='reed'||shape==='tower';
    leaf(m,0,.465,0,j*2.396,(reed?.414:.513)*(1-.109*(j%3)),shade(foliage,1-.09*(j%3)),
      (reed?.618:.287)+.244*(j%2),reed?.119:.253);
  }
  if(stage<2)return;
  for(let i=0;i<(lod?1:spikes);i++){
    m.group(0,0,i*-.031,i===1?Math.PI-.397:i===2?1.482:-.218,()=>{
      spray(m,shape,kind,n,r,petal,lip,stage===2,lod,i,time);
    },i?i===1?.902:.867:1,0,i?.022:shape==='tower'?.059:0);
  }
}

export function orchidBench(m,s,t) {
  const parents=ORCHID_BY_ID[s.id]?.parents;
  if(s.cross&&parents)for(const d of [-1,1]){
    m.group(d*.915,.007,-.14,-.433*d,()=>orchid(m,{kind:parents[d<0?0:1]},3,false,t),.745);
    // The three brass tags show the direction of the cross from either side.
    for(let i=0;i<3;i++)badge(m,d*(.455+i*.093),.178,.287,.038-i*.006,gold,4);
  }
  orchid(m,{kind:s.id},s.stage,false,t);
  s.bounds={r:s.cross?1.41:.686,mid:.756,h:1.813};
}

// Loose cut sprays retain the lip, sepal pattern and habit of the exact
// cultivar in the nursery. Seedlings travel in a small wrapped root plug.
export function orchidStock(m,id,seedling,time=0){
  const def=ORCHID_BY_ID[id];
  if(!def)return;
  const [shape,kind,n,r,foliage]=habit[id]||habit.pigeon_orchid;
  const petal=pigment(def.petal,pearl),lip=pigment(def.lip,0xe55236);
  if(seedling){
    m.frustum(0,.161,0,.121,.193,.305,wood,9);
    m.frustum(0,.301,0,.199,.206,.071,0xe9bd7a,9);
    m.frustum(0,.338,0,.17,.171,.037,0x452a2c,9);
    for(let j=0;j<6;j++){
      leaf(m,0,.344,0,j*2.39,.4-j*.026,shade(foliage,1-.058*j),.891+.414*(j%2),shape==='reed'?.14:.273);
    }
    m.rod(.104,.332,-.094,.232,.747,-.167,.017,wood);
    m.block(.217,.68,-.142,.158,.184,.036,petal,.017);
    badge(m,.217,.678,-.121,.062,lip);
    return;
  }
  const a=shape==='reed'||shape==='tower'?.066:.267;
  m.group(-.139,.017,0,-.274,()=>{
    for(const d of sides){
      m.rod(.014*d,0,.02*d,0,.466,0,.02,foliage,6);
      leaf(m,0,.237,0,d*1.676,.307,shade(foliage,1+.108*d),1.108,.187);
    }
    m.frustum(0,.177,0,.054,.052,.081,lip);
    m.ellipsoid(0,.181,.061,.036,.038,.035,gold,7,4);
    for(const d of sides)m.ellipsoid(.07*d,.181,.051,.064,.031,.029,petal,7,4);
    spray(m,shape,kind,n,r,petal,lip,false,false,0,time);
  },.854,0,-a*.313);
}
