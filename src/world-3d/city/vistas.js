// Small regional landmarks. The planted trees around these anchors are
// actual woodcutting nodes managed by the world and drawn separately.
import { base,bead,blossom,brass,brick,cedar,clay,cream,corners,
  glass,gold,ink,jade,lantern,navy,panes,paver,pillar,plaster,red,roof,
  rosette,sand,sea,sides,slate,stairs,steel,stone,tau,teak,white,wood } from '../ports/masonry.js';
import { rail } from '../ports/trade.js';

import { landscape } from '../../preview-3d/landscape.js';
import { dock,piles,ripple,container } from './shore.js';
import { letters } from './letters.js';
import { street } from './street.js';
import { plaza } from './plaza.js';
import { chest } from './home.js';
import { cup } from './shops.js';

const fern=0x4f8f45,lime=0x86be38,scarlet=0xde3950,turquoise=0x39a8ad;

export function bank(m,x,z,r,lod,c=fern) {
  m.ellipsoid(x,.131,z,r,.197,r*.692,c,8,5);
  for(let j=-1;j<=1;j++){
    m.ellipsoid(x+.49*r*j,.214,z+.034*j,.51*r,.267,.435*r,j%2?lime:jade,7,4);
    if(!lod)blossom(m,x+j*.471*r,.316,z+.365*r,.085,j?scarlet:cream);
  }
}

function deckHouse(m,lod,x,z,w,y) {
  m.group(x,0,z,0,()=>{
    dock(m,0,y,0,w,w,lod);
    corners(w-.234,w-.234,(a,b)=>pillar(m,a,b,y+.052,.872,.056,cedar,teak,false));
    m.group(0,y+.939,0,0,()=>roof(m,0,w+.181,w+.181,.372,clay,brick,.92,lod));
    rail(m,0,y+.047,0,w,teak,sand,false,lod);
    for(const s of sides)m.group(s*w*.457,y+.056,0,Math.PI*.5,()=>rail(m,0,0,0,w,wood,teak,false,lod));
    if(!lod)lantern(m,0,y+.726,w*.374,.108,gold);
  });
}

function palawan(m,lod) {
  ripple(m,0,0,2.047,1.107,lod);
  m.ellipsoid(.812,.081,-.076,1.106,.213,.782,sand,12,5);
  deckHouse(m,lod,.744,-.327,1.359,1.062);
  deckHouse(m,lod,1.457,.375,.89,.417);
  for(const s of sides){
    piles(m,-1.68,.217+s*.362,.739,.107,lod);
    m.curve([[-1.68,.716,.217+s*.362,.029,teak],[-.827,.666,.057+s*.376,.027,cedar],[.201,1.493,-.222+s*.377,.029]],6);
  }
  const bridge=t=>[-1.786+2.13*t,.421-.447*Math.sin(Math.PI*t)+.709*t,.239-.481*t];
  for(let i=0;i<13;i++){
    const u=i/13,[x,y,z]=bridge(u);
    m.group(x,y,z,.219,()=>m.box(.03,0,0,.185,.079,.726,i%2?wood:cedar));
    if(i%3===1)for(const s of sides)m.rod(x,y,z+.346*s,x,y+.333,z+.346*s,.036,teak,6);
  }
  bank(m,.387,.509,.389,lod);
}
function beach(m,lod) {
  m.ellipsoid(0,.043,0,1.449,.094,.788,0x91bf56,12,4);
  m.group(0,.122,.001,0,()=>street.void_deck_bench[0](m,lod),1.158);
  for(const d of sides){
    bank(m,d*1.046,-.291,.421,lod);
    m.rod(d*.97,.092,0,d*1.114,1.362,-.266,.054,teak,7);
  }
  m.rod(-1.122,1.337,-.26,1.119,1.337,-.263,.053,wood,7);
  for(let i=-2;i<=2;i++){
    m.box(i*.473,1.376,-.259,.114,.082,1.061,wood);
    rosette(m,i*.463,1.376,-.368,.411,i%2?lime:jade,7,.358);
  }
}
function coney(m,lod){
  m.ellipsoid(0,.048,0,1.471,.12,.783,0x97bf52,12,4);
  for(const s of sides){
    m.rod(1.031*s,.134,0,1.027*s,.981,0,.088,teak,8);
    bank(m,s*1.05,.124,.364,lod);
    for(let j=0;j<3;j++)rosette(m,s*(.736+.261*j),.17,-.31,.574,j%2?fern:jade,6,1.729,.157);
  }
  m.rod(-1.181,.741,0,1.17,.752,0,.088,wood,8);
  m.rod(-1.17,.446,0,1.186,.465,0,.077,wood,7);
  m.block(0,1.004,0,1.813,.423,.159,0x284f44);
  if(!lod)letters(m,0,1.012,.094,1.543,.187,'CONEY ISLAND',white);
}

export function lookout(m,lod){
  for(const d of sides)bank(m,d*.764,.066,.574,lod);
  for(let i=0;i<3;i++) {
    const y=.131+.911*i;
    m.group(0,y,0,i%2?Math.PI:0,()=>{
      corners(1.145,.94,(x,z)=>pillar(m,x,z,.02,.92,.064,wood,teak,false));
      m.box(0,.07,0,1.513,.128,1.311,cedar);
      rail(m,0,.117,-.503,1.214,wood,sand,false,lod);
      if(i===2)rail(m,0,.104,.593,1.23,teak,sand,false,lod);
      else for(let j=0;j<7;j++){
        const x=j*.166-.518,h=.128+j*.139;
        m.box(x,h,.499,.172,.08,.526,cedar);
        if(!lod)m.rod(x,h,.751,x,h+.333,.751,.016,sand,4);
      }
      if(i!==2)m.rod(-.528,.469,.751,.529,1.302,.751,.028,wood,6);
    });
  }
  roof(m,2.939,1.691,1.629,.46,clay,wood,.834,lod);
}
export function bandstand(m,lod,stilt=false){
  const c=stilt?wood:white,r=stilt?teak:sea;
  if(stilt)dock(m,0,.464,0,2.477,1.887,lod);
  else {
    base(m,2.482,1.926,paver);
    m.frustum(0,.31,0,1.183,1.124,.263,cream,8);
    stairs(m,0,1.087,.878,.397,paver,3,.134);
  }
  const n=stilt?4:8;
  for(let i=0;i<n;i++)m.group(0,.456,0,tau*(i+.5)/n,()=>{
    pillar(m,0,1.03,0,1.363,.076,c,stilt?sand:plaster);
    if(!lod)m.rod(0,.98,1.034,0,1.306,.718,.039,c,6);
  });
  for(let i=1;i<n;i++)m.group(0,.474,0,tau*i/n,()=>{
    rail(m,0,0,1.03*Math.cos(Math.PI/n),2.06*Math.sin(Math.PI/n),c,stilt?wood:plaster,false,lod);
  });
  if(stilt)roof(m,1.844,2.686,2.03,.633,0xa79c88,teak,.661,lod);
  else {
    m.frustum(0,2.154,0,1.387,.109,.734,r,8);
    for(let i=0;i<8;i++)m.group(0,1.817,0,i*tau/8,()=>m.rod(0,0,1.37,0,.697,.099,.031,cream,6));
    m.frustum(0,1.805,0,1.407,1.407,.09,white,8);
    bead(m,0,2.527,0,.103,gold);
    for(const s of sides)bank(m,1.196*s,.401,.472,lod);
  }
}
function reef(m,lod){
  ripple(m,0,0,1.551,.966,lod);
  m.ellipsoid(0,.128,0,1.383,.202,.693,0xe7af5c,10,5);
  for(let i=0;i<6;i++){
    const x=i*.412-1.041,y=.298+.117*Math.sin(i*2.61);
    m.ellipsoid(x,y,-.181,.354,.299,.363,i%2?stone:paver,7,4);
    if(!lod)rosette(m,x,y+.112,.136,.328,jade,5,.657);
  }
  bank(m,-.374,-.368,.422,lod);
}
export function cottage(m,lod){
  base(m,3.329,1.927);
  m.box(-.409,.837,-.126,1.968,1.326,1.135,cream);
  for(const x of [-1.027,-.612,-.114]) {
    const door=x>-.4;
    panes(m,x,door?.706:.889,.463,.291,door?1.103:.691,door?wood:jade,brick,lod);
    if(door)bead(m,x+.087,.541,.519,.038,gold);
  }
  corners(2.768,1.351,(x,z)=>pillar(m,x,z,.132,1.38,.066,wood,teak,false));
  roof(m,1.524,3.187,1.783,.64,clay,brick,.11,lod);
  m.group(.881,.171,.19,0,()=>street.bay_bench[0](m,lod),.641);
  m.frustum(-1.647,1.104,.367,.064,.056,2.293,slate,8);
  for(let i=0;i<5;i++)m.frustum(-1.647,.397+i*.342,.366,.069,.069,.178,white,8);
  m.rod(-1.651,2.042,.369,-1.067,2.326,.369,.071,red,7);
  bead(m,-1.64,2.073,.354,.102,ink);
  bank(m,1.332,.657,.307,lod);
  bank(m,-1.269,.641,.307,lod);
}

export function pod(m,lod) {
  dock(m,0,.487,0,2.143,1.494,lod);
  m.group(0,.451,0,0,()=>{
    m.lathe([[0,.857,.722,wood],[.334,1.03,.837,teak],[.688,1.074,.867,ink],
      [1.121,.951,.746,cedar],[1.429,.744,.631,wood],[1.736,.478,.403,cedar],[2,.147,.164,wood],[2.239,.024,.026]],14,true);
    for(let j=0;j<12;j++)m.group(0,0,0,j*tau/12,()=>{
      const scale=.802+.214*Math.abs(Math.sin(j*tau/12));
      m.curve([[0,.048,.817*scale,.063,plaster],[0,.513,1.111*scale,.053,cedar],
        [0,1.19,.953*scale,.063,cedar],[0,1.697,.597*scale,.066,plaster],[0,2.274,.016,.027]],7);
    });
    for(let j=-1;j<=1;j++)m.group(0,.901,0,.39*j,()=>{
      m.box(0,0,.846,.298,.294,.085,navy);
      m.box(0,.187,.891,.361,.076,.104,sand);
    });
    rail(m,0,.136,.968,1.746,wood,sand,true,lod);
  });
  for(const d of sides)bank(m,1.055*d,.012,.534,lod);
}
export function boardwalk(m,lod) {
  m.group(0,0,0,.447,()=>{
    dock(m,0,.35,0,2.921,1.13,lod);
    for(const d of sides) {
      rail(m,0,.405,d*.451,2.87,wood,sand,false,lod);
      bank(m,d*1.124,0,.661,lod);
    }
    if(!lod)for(let i=-2;i<=2;i++){
      const x=i*.484,z=.689*(i%2?1:-1);
      rosette(m,x,.129,z,.424,jade,7,1.16);
      for(let j=-1;j<=1;j++)m.rod(x+.086*j,.116,z,x+.173*j,.796+.139*Math.cos(j+i),z,.024,plaster,5);
    }
  });
}
export function freight(m,lod) {
  base(m,3.219,1.887);
  for(let i=-1;i<=1;i++)for(let j=0;j<(i===1?2:3);j++)
    m.group( .952*i,.162+j*.578,0,Math.PI/2,()=>{
      container(m,0,0,0,1.514,.579,.891,[red,gold,sea,glass,brick,clay][(j+2*i+3)%6],lod);
    });
  if(!lod)for(let i=-5;i<=5;i++)m.box(.261*i,.131,.951,.249,.126,.061,i%2?gold:ink);
}
export function sail(m,lod) {
  m.frustum(0,.216,0,1.217,1.251,.446,wood,16);
  m.frustum(0,.502,0,1.303,1.313,.158,cedar,16);
  for(let j=0;j<12;j++)m.group(0,.558,0,tau*j/12,()=>{
    rail(m,0,0,1.219,.674,white,sand,false,true);
  });
  const a=[-1.124,2.369,-.144],b=[1.106,1.836,-.173],c=[.177,1.437,.965];
  for(const p of [a,b,c])m.rod(p[0],.521,p[2],p[0],p[1]+.083,p[2],.051,white,7);
  const middle=[0,1.607,.172];
  for(const [u,v] of [[a,b],[b,c],[c,a]]){
    m.tri(u,v,middle,turquoise);
    m.rod(...u,...v,.027,jade,6);
  }
  bank(m,-1.047,.503,.617,lod);
  bank(m,.921,-.554,.548,lod);
}

export const vistaModels={
  palawan:[palawan,4.111,2.626], 'changi-shade':[beach,2.901,1.812],coney:[coney,2.937,1.447],
  'chek-jawa':[lookout,2.836,3.472],'st-johns':[(m,l)=>bandstand(m,l,true),2.844,2.561],
  hantu:[reef,3.19,.908],'rail-cottage':[cottage,3.501,2.348],macritchie:[bandstand,3.352,2.691],
  'buloh-pod':[pod,3.123,2.78],'jurong-rasau':[boardwalk,3.38,1.315],
  'tuas-containers':[freight,3.322,1.936],'punggol-lookout':[sail,3.21,2.57],
};

function errand(m,o,lod){
  if(o.scene==='rift-fixture'){
    if(!o.ward)return plaza.ghost_lantern[0](m,lod);
    m.frustum(0,.094,0,.449,.412,.171,slate,7);
    m.frustum(0,.203,0,.348,.386,.067,gold,7);
    for(let j=0;j<3;j++)m.group(0,.262,0,j*tau/3,()=>{
      m.frustum(0,.201,.174,.122,.104,.418,turquoise,5);
      m.frustum(0,.519,.174,.114,0,.229,0x8dffe6,5);
    });
  } else if(o.scene==='pagoda-gathering'){
    plaza.lantern_post[0](m,lod);
    m.group(-.282,0,.412,0,()=>street.kopitiam_stool[0](m,lod),.768);
  } else if(o.scene==='jetty-chest'){
    m.group(0,0,0,o.complete?0:.24,()=>chest(m,wood,o.complete?brass:steel,o.complete?gold:stone,o.complete));
    if(!o.complete)m.rod(-.387,.132,.484,.216,.784,.481,.058,wood,5);
  } else {
    const garden=o.scene==='garden-tea';
    if(!o.mounted)street.bay_bench[0](m,lod);
    m.box(.116,.466,.081,.574,.053,.289,garden?jade:brick);
    for(const d of sides)cup(m,.09+.124*d,.502,.104,cream,false);
    if(garden)m.group(.876,0,.181,0,()=>plaza.orchid_planter[0](m,lod),.662);
  }
}

export function vista(o,lod) {
  const key=o.art?.startsWith('obj-region-')&&o.art.slice(11);
  if(key&&vistaModels[key]) {
    const [bake,w,h]=vistaModels[key];
    return [m=>landscape(m,'town',()=>bake(m,lod)),w,h,1,'vista/'+key+'/'+Number(lod)];
  }
  if(o.scene) {
    const style=[o.scene,!!o.mounted,!!o.complete,!!o.ward,+lod].join('/');
    return [m=>landscape(m,'town',()=>errand(m,o,lod)),1.362,o.scene==='rift-fixture'?1.618:1.255,1,style];
  }
}
