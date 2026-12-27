import { sides,tau,base,stone,steel,plaster,cream,white,brick,clay,navy,teak,wood,cedar,
  jade,sea,gold,brass,red,slate,glass,bead,blossom,rosette,roof,pillar,stairs,loop,plank } from '../ports/masonry.js';
import { surface, finish as F } from '../../preview-3d/surfaces.js';
import { mix } from '../../preview-3d/carpentry.js';
import { rail } from '../ports/trade.js';
import { dock,ripple } from '../city/shore.js';
import { bank,cottage,boardwalk } from '../city/vistas.js';
import { gardens,supertree } from '../city/bay.js';
import { plaza } from '../city/plaza.js';
import { ridge,green } from '../city/attractions.js';
import { farm,tunnel,lookout } from '../city/districts.js';
import { bird } from '../creatures/mammals.js';
import { court,gable,floors,teal,fern,lime,orange,blue,sign } from './common.js';

function memorial(m,lod,terraced=false) {
  green(m,lod,1.771,1.185);
  if(terraced){
    for(let j=0;j<7;j++) {
      const y=.209+j*.193;
      m.box(0,y*.5,-.177-j*.095,2.681-.263*j,y,1.79-.17*j,stone);
      for(const d of sides)m.ellipsoid(d*(1.236-.101*j),y,.408-j*.201,.44,.289,.427,j%2?fern:lime,7,5);
    }
    stairs(m,0,-.51,1.076,1.473,stone,10,.181);
  }else{
    court(m,lod,3.469,1.809);
    stairs(m,0,.531,1.289,.392,stone,5);
    for(const d of sides)m.group(0,0,0,0,()=>{
      for(let i=0;i<5;i++)pillar(m,d*(.332+i*.249),0,.166,1.199+.062*i,.069,white,plaster,false);
      m.group(.852*d,1.497,0,0,()=>m.box(0,0,0,1.381,.181,.759,cream),1,0,d*.238);
    });
    if(!lod)for(let j=-2;j<=2;j++)m.group(0,.161,.506*j/2,0,()=>m.box(1.088,.065,0,.231,.13,.172,cream));
  }
  const y=terraced?1.354:.272,z=terraced?-.662:.067;
  m.frustum(0,y+.922,z,.354,.122,1.807,plaster,4);
  m.frustum(0,y+.089,z,.419,.437,.173,steel,4);
}

export function beacon(m,lod) {
  ripple(m,0,0,1.712,.989,lod);
  m.frustum(0,1.733,0,.303,.172,3.337,cream,12);
  for(let i=0;i<5;i++)m.frustum(0,.499+i*.514,0,.32-i*.022,.311-i*.022,.221,red,12);
  m.frustum(0,2.669,0,.356,.886,.236,wood,15);
  m.frustum(0,2.846,0,.879,.913,.19,red,16);
  m.frustum(0,3.121,0,.661,.713,.422,teal,16);
  m.frustum(0,3.402,0,.906,.273,.198,red,16);
  for(let j=0;j<12;j++)m.group(0,0,0,j*tau/12,()=>m.box(0,3.117,.684,.056,.395,.065,cream));
  bead(m,0,3.598,0,.136,gold);
  for(const d of sides)bank(m,d*1.002,0,.661,lod);
}

export function arch(m,lod,stoneGate=false){
  green(m,lod);
  for(const s of sides) {
    const x=s*.813;
    if(stoneGate){
      m.group(s*1.188,0,.31,0,()=>plaza.stone_lion[0](m,lod),.683);
      m.box(x,.776,-.163,.471,1.571,.587,plaster);
      m.box(x,1.553,-.163,.619,.09,.677,stone);
    }else{
      pillar(m,1.24*s,-.151,.091,1.747,.114,cream,plaster);
      bead(m,1.24*s,1.918,-.151,.172,gold);
    }
    const w=stoneGate?.296:.559,c=stoneGate?teak:teal;
    for(let i=0;i<6;i++){
      const x=(i+.5)*s*w/3;
      m.rod(x,.088,0,x,1.463+.281*(1-i/6),0,.031,c,5);
    }
    m.box(w*s,.34,0,2*w,.086,.085,c);
    m.box(w*s,1.282,0,2*w,.065,.081,gold);
    m.rod(0,.157,0,2*w*s,1.318,0,.032,c,5);
  }
  for(let i=0;i<12;i++){
    const r=stoneGate?1.046:1.222;
    const p=k=>[-r*Math.cos(k*Math.PI/12),1.457+.516*Math.sin(k*Math.PI/12),-.102];
    m.rod(...p(i),...p(i+1),stoneGate?.153:.061,stoneGate?plaster:teal,7);
  }
  if(!stoneGate)loop(m,0,.776,.059,.293,.297,.044,gold,10);
}
export function trestle(m,lod,tint=slate) {
  green(m,lod,1.964,1.033);
  m.box(0,1.096,0,3.625,.203,.941,steel);
  for(const s of sides) {
    m.box(s*1.501,.531,0,.464,1.131,1.079,stone);
    const z=.446*s;
    m.box(0,1.747,z,3.651,.109,.091,tint);
    for(let i=0;i<12;i++)m.rod(-1.761+i*.293,1.199+(i%2)*.551,z,
      -1.468+i*.293,1.199+((i+1)%2)*.551,z,.054,tint,6);
    if(!lod)bank(m,1.373*s,.414,.511,lod);
  }
}

// The Lone Tree at Lakeside is an outdoor sculpture of welded steel
// pipes. Living trees around it come from woodcutting nodes in the world.
function steelTree(m,lod){
  green(m,lod);
  m.rod(.022,.043,0,.039,1.206,0,.123,wood,7);
  for(let i=0;i<5;i++)m.group(0,1.133,0,i*2.411,()=>{
    const y=.33+.17*(i%3);
    m.rod(0,0,0,.58,y,.09,.099,wood,6);
    m.rod(.58,y,.09,1.18,y+.163,.284,.073,brick,6);
    m.rod(.58,y,.09,.699,y+.706,.01,.077,wood,6);
    if(!lod)rosette(m,.399,-1,.142,.473,fern,5,.851);
  });
}
function reserve(m,lod){
  m.group(0,0,-.067,0,()=>cottage(m,lod));
  m.box(-1.664,1.284,.344,.177,2.562,.166,wood);
  for(const r of sides)m.rod(-1.619,2.229,.313,-1.619+r*.337,1.914,.319,.054,teak);
  sign(m,0,1.091,.822,1.809,.476,'WALLACE',teal);
  if(!lod)bank(m,1.292,.608,.437,lod);
}
function perch(m,lod){
  ripple(m,0,0,1.771,1.201,lod);
  dock(m,0,.578,-.248,2.726,1.153,lod);
  rail(m,0,.661,-.725,2.71,cedar,wood,false,lod);
  for(const s of sides){
    m.group(s*1.289,.661,-.171,1.571,()=>rail(m,0,0,0,1.183,wood,plaster,false,lod));
    bank(m,s*1.064,.445,.461,lod);
  }
  m.rod(.365,.461,.179,.322,1.559,.081,.051,wood,6);
  m.box(.317,1.296,.142,.727,.411,.138,teal);
}
export function kingfisher(m,t){
  m.group(.318,1.254,.067,.833,()=>bird(m,{c:blue,step:0,t:t*.342,hit:0,key:'kingfisher'}),.986);
}
function tower(m,lod) {
  green(m,lod);
  m.frustum(0,1.338,0,.386,.346,2.568,cream,12);
  for(let j=0;j<6;j++)m.group(0,0,0,j*tau/6,()=>m.box(0,1.269,.683,.127,2.303,.129,stone));
  const n=lod?25:46;
  const pt=(j,h=0)=>{
    const t=j/n,a=t*tau*2.231;
    return [Math.sin(a)*1.091,.162+t*2.338+h,Math.cos(a)*1.091];
  };
  for(let j=0;j<n;j++){
    plank(m,...pt(j),...pt(j+1),.587,.136,plaster);
    m.rod(...pt(j,.33),...pt(j+1,.33),.042,steel,5);
    m.rod(...pt(j),...pt(j,.334),.024,cream,5);
  }
  m.frustum(0,2.536,0,1.124,1.182,.139,plaster,16);
  m.frustum(0,3.028,0,1.219,.433,.237,cream,16);
  for(let j=0;j<6;j++)m.group(0,0,0,j*tau/6,()=>m.box(0,2.737,.726,.081,.547,.086,stone));
}
function fort(m,lod){
  green(m,lod);
  // Exposed remnant of Fort Tanjong Katong. Stagger the brick joints
  // around the gun emplacement, then let the broken ends step into turf.
  const p=(a,r,y)=>[Math.sin(a)*r,y,-Math.cos(a)*r];
  function course(start,end,y,h,depth,tint,top){
    const i=1.107-depth,o=1.107+depth,b=y+h;
    m.quad(p(start,i,y),p(end,i,y),p(end,i,b),p(start,i,b),tint);
    m.quad(p(start,o,y),p(start,o,b),p(end,o,b),p(end,o,y),tint);
    m.quad(p(start,i,b),p(end,i,b),p(end,o,b),p(start,o,b),top);
    for(const a of [start,end])m.quad(p(a,i,b),p(a,o,b),p(a,o,y),p(a,i,y),tint);
  }
  const count=lod?16:27,span=2.96/count;
  surface(m,F.masonry,()=>{
    for(let j=0;j<count;j++){
      const a=span*j-1.48;
      course(a,a+span,.108,.68,.153,0x874e3e,0x7b523c);
      if(!lod)for(let row=0;row<7;row++){
        const u=a+(row%2)*span*.5,b=.127+row*.095;
        const c=mix(0x994630,clay,.448+.348*Math.sin(j*5.67+row*7.59));
        course(u,u+span-.009,b,.086,.159+.012*Math.sin(j*5.361+row*3),c,c);
      }
      course(a+.004,a+span-.004,.784,.078,.193,0xb9896a,j%5?0xd6b48a:0xc7a77d);
    }
  });
  for(const s of sides){
    m.group(s*1.096,0,-.07,0,()=>{
      for(let j=0;j<5;j++){
        const h=.78-.136*j;
        m.block(0,h*.5+.06,.167*j,.315,h,.194,0xad5331,.038);
        m.block(0,h+.069,.167*j,.352,.047,.193,0xdfb887,.019);
        if(!lod)for(let k=0;k<4-j;k++)
          m.box(0,.171+k*.139,.167*j,.322,.017,.197,0xd2976f);
      }
    });
    bank(m,.903*s,.451,.427,lod);
    if(!lod)bank(m,s*.731,-.451,.235,lod);
  }
  if(!lod){
    for(const x of [-.18,.18])m.rod(x,.046,.714,x,.325,.714,.028,slate,7);
    m.group(0,.328,.711,0,()=>sign(m,0,0,0,.631,.279,'FORT',0x266364,brass),1,-.498);
  }
}
function urban(m,lod,terraces=false) {
  green(m,lod);
  if(terraces) {
    for(let x=-1;x<=1;x++)floors(m,lod,x,.159,-.691,.876,.819,3-x,2,plaster,glass,.514);
    for(let k=-2;k<=2;k++)for(let j=0;j<4;j++) {
      const x=k*.474,z=.083+j*.263;
      m.box(x,.218,z,.327,.218,.266,wood);
      m.ellipsoid(x,.346,z,.168,.124,.139,j%2?lime:fern,7,4);
    }
  }else{
    for(let j=0;j<19;j++){
      const a=j*.174;
      m.ellipsoid(1.069*Math.cos(a),.151+.641*Math.sin(a),0,.269,.203,.468,j%2?fern:lime,8,5);
    }
    m.group(0,.346,0,-1.144,()=>bird(m,{c:blue,step:0,t:0,hit:0,key:'kingfisher'}),1.246);
    for(const s of sides)for(let j=0;j<3;j++)rosette(m,s*(.731+.256*j),.113,.366,.406,jade,6,.459);
  }
}
export const parkLandmarks={
  bukit_batok:[(m,l)=>memorial(m,l,true),3.529,3.224],
  kranji_mrt:[memorial,3.599,2.119],toa_payoh:[beacon,3.474,3.798],
  bukit_brown:[(m,l)=>arch(m,l,true),3.426,2.209],telok_blangah:[ridge,4.092,2.109],
  fort_canning:[tunnel,3.421,2.71],lakeside:[steelTree,3.414,2.674],
  cashew:[trestle,3.929,1.831],hillview:[reserve,3.811,2.603],
  springleaf:[perch,3.587,2.138,1,kingfisher],napier:[arch,3.426,2.126],
  gardens:[(m,l)=>{
    m.group(.988,0,-.673,0,()=>supertree(m,l),.739);
    m.group(-.439,0,.193,.391,()=>gardens(m,l),.777);
  },4.116,2.821],
  katong_park:[fort,3.359,1.323],forest_hill:[boardwalk,3.439,1.42],
  jurong_hill:[tower,3.414,3.226],tengah_plantation:[(m,l)=>urban(m,l,true),3.412,2.386],
  tengah_park:[urban,3.414,1.566]
};
