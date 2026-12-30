import { finish, surface } from '../../preview-3d/surfaces.js';
import { skull,lowerJaw } from '../creatures/saurian.js';
import { leaf as blade,blossom } from '../field/details.js';
import { vaneTip } from '../creatures/vanes.js';
import { vane } from '../creatures/detail.js';
import { bloomHead,mangroveRoots } from './mangroveBloom.js';
import { throat } from './belly.js';
import {coilSkin} from './scutes.js';
import {sculpture} from './finish.js';
import { rig,joint,sides,shade,gold,wood } from './forms.js';

const leaf=0xd5eb4d,green=0x78ad26,light=0xf3fb83,rind=0x386644;
const flax=0xfde887,root=0xcc793e;
const tau=2*Math.PI;
function knot(m,a,z,d){
  surface(m,finish.wood,()=>rootKnot(m,a,z,d));
}
function rootKnot(m,a,z,d){
  const bend=.051*d;
  m.curve([[a*.61,.204,z-.262,.039,wood],[a,.335,z-.22,.027,wood],[a,.386,z-.162,.038,root],[a,.336,z-.042,.046,root],
    [a+bend,.22,z,.032,root],[a-.005,.107,z+.021,.021,wood],
    [a+.015,.039,z+.048,.012,wood]],9);
  m.curve([[a+bend,.221,z,.032,root],[a+d*.111,.158,z-.037,.025,root],
    [a+d*.143,.064,z-.051,.021,wood],[a+d*.181,.033,z-.047,.006,wood]],7);
  if(!m.coarse){
    // Slender feeder roots branch away from the same bend as the prop roots.
    m.curve([[a+.013,.137,z+.018,.013,wood],[a-.042*d,.101,z+.056,.009,root],
      [a-.07*d,.045,z+.051,.006,wood],[a-.09*d,.032,z+.073,.001]],7);
    m.curve([[a+d*.122,.123,z-.041,.011,wood],[a+d*.16,.09,z-.02,.007,root],
      [a+d*.156,.043,z-.008,.002]],6);
    m.group(a,.352,z-.039,d*.414,()=>{
      for(const k of sides)m.curve([[0,0,0,.012,rind],[.037*k,.034,.023,.022,green],
        [.071*k,.06,.009,.016,leaf],[.085*k,.056,.016,.002,light]],8);
    });
  }
  m.curve([[a,.386,z-.137,.011,gold],[a,.318,z+.001,.01,0xf7b346],
    [a+bend,.216,z+.026,.007,root],[a,.142,z+.043,.001,wood]],5);
}
function coil(m,chipped){
  // The narrowing outer tail crosses under the second loop and then rises
  // into the shoulders. Vary both height and radius to avoid stacked rings.
  const rows=[],steps=m.coarse?42:112;
  for(let i=0;i<=steps;i++){
    const t=i/steps,a=(2.077*t-.389)*tau;
    const r=.114*Math.min(1,.015+t*7.2)*(.987+.05*Math.sin(2*a));
    const spread=.537-.349*t+.023*Math.cos(2*a+.86);
    const x=spread*Math.sin(a),z=spread*.866*Math.cos(a)-.051;
    const y=.007+r+.212*Math.max(0,1.622*t-.624)+.008*Math.sin(3*a)*t;
    const hue=t<.538?0x518227:0x68982a;
    rows.push([x,y,z,r,hue]);
  }
  coilSkin(m,rows,flax,chipped);
  for(const d of sides){
    knot(m,d*.273,.441,d);
    if(!chipped&&d<0)knot(m,.036,.524,d);
    m.group(0,.019,0,d*2.247,()=>knot(m,d*.207,.365,d),.856);
  }
}
function base(m,p,chipped){
  if(p.art==='lair_mangrove_hydra')return mangroveRoots(m,chipped);
  sculpture(m,'hydra/coil/'+chipped,q=>coil(q,chipped));
}

function vine(m,p,broken,index){
  const wave=.021*Math.sin(4*p.t+index*2);
  const d=index||1;
  // A different stage of growth on each head. Torn bases remain on
  // the joint when the crown breaks. Every shoot bends with the head.
  surface(m,finish.leaf,()=>{
    for(let j=-2;j<=2;j++){
      const s=Math.abs(j),h=broken?.094:.268-.019*s;
      blade(m,j*.041,.079,-.029,Math.PI-.476*j,h,j%2?0x428441:0x99c924,
        .628-.244*s+wave,.269);
    }
    if(broken)return;
    const x=d*.122,y=(index?.197:.259)+wave;
    m.curve([[-x*.52,.092,-.04,.019,rind],[-x*.837,y-.018,-.051,.027,green],
      [0,y+.014,-.026,.035,leaf],[x*.746,y-.023,.034,.023,green],
      [x*.719,y-.059,.063,.014,leaf],[x*.411,y-.071,.066,.002,light]],8);
    if(index===0)blossom(m,-.079,.189,.039,.074,0xff7d45,0xffef6e);
    else blade(m,0,y,-.013,d, .181,index<0?leaf:green,index<0?.37:.11,.294);
    if(m.coarse)return;
    for(const side of sides){
      const root=.201*side,sway=wave*side;
      // Hanging propagules curl back towards the moving neck.
      m.curve([[root*.591,.094,-.087,.015,rind],[root,.046,-.109,.012,green],
        [root*1.065+sway,-.056,-.142,.009,leaf],
        [root*.942+sway,-.132,-.118,.013,green],[root*.825,-.188,-.096,.001,light]],6);
      blade(m,root,.041,-.105,side*1.771,.143,0x558e36,.295,.369);
    }
  });
}

function shield(m,skin){
  skull(m,'mangrove',skin,leaf,flax);
  if(!m.coarse)for(const d of sides){
    m.group(.131*d,.025,-.057,d*1.929,()=>{
      for(let j=0;j<4;j++)vane(m,d*(.032*j-.033),.032+.014*j,-.007,
        .039,.111-.012*j,j===1?leaf:green,leaf,.283*d,.036);
    });
  }
}

function head(m,p,index){
  const centre=index===0;
  const noise=Math.sin(p.t*(p.rage?4.84:3.94)+index*2.2);
  const bite=Math.max(0,1-Math.abs(p.swing-.54-index*.088)*4.969)*(p.maim?.487:1);
  const orchard=p.art==='lair_mangrove_hydra';
  const lean=bite*.262+.043*noise-.071*p.prep;
  const x=index*((orchard?.383:.438)+.042*p.prep)+noise*.037;
  const y=(centre?orchard?.951:1.045:.703-index*(orchard?.066:.057))+.044*noise-.102*bite+.021*p.prep;
  const z=(centre?-.037:.116)-.056*index+lean;
  const skin=shade(p.c,centre?1.083:1.008);
  const arch=index*(orchard?.156:.214)+.074*noise;
  const level=t=>.291+(y-.291)*t;
  const neck=[
    [index*.066,.199,-.108,.122,rind],[index*.111,.291,-.051,.121,green],
    [x*.481-arch*.203,level(.251),z*.197-.071,.104+.009*noise,green],
    [x*.791+arch*.034,level(.518),z*.481-.101,.094+.008*bite,green],
    [x*.97+arch*.188,level(.742),z*.834-.131,.081+.011*bite,green],
    [x+arch*.119,level(.917),z-.093,.08,skin],[x,y,z-.028,.091,skin],
  ];
  surface(m,finish.scale,()=>throat(m,neck,flax,orchard||m.coarse?null:(row,i,n)=>{
    if(i<4||i>n-4||i%3!==0)return;
    // The pale front plates have an ochre lip, the darker sides carry
    // short fins which flare as each head draws back independently.
    const band=row.slice(9,16).map(([x,y,z,u,v,w],j)=>[
      x+.001*u,y+.001*v,z+.001*w,.001+.002*Math.sin(j*Math.PI/6),0xab762c]);
    m.sweep(band,4);
    if(p.spent||i%6!==0)return;
    for(const d of sides){
      const [x,y,z,dx,dy,dz]=row[12+6*d];
      const s=.063+.039*p.prep+.012*Math.sin(noise+i);
      vaneTip(m,[x-.007*dx,y-.012,z-.007*dz],
        [x+s*.66*dx,y+s*(.23+dy),z-.032],
        [x+s*dx,y+s*(.66+dy),z-.078],
        [0,.024,.018],i===6?green:leaf,rind,[d,0,0]);
    }
  }));
  // The lateral leaves ride separate swallowing muscles on each neck.
  if(!p.spent)for(let j=2;j<=4;j++){
    const [v,w,z0,r]=neck[j];
    const side=index||1;
    m.group(v,w,z0-r*.51,side*.473,()=>{
      blade(m,.041*side,.013,-.011,2.064*side,(orchard?.168:.136)-.013*(j-2),
        orchard?p.k:j%2?rind:leaf,.421,.261);
    });
  }
  m.group(x,y,z,(orchard?.417:.349-.142*bite)*index+.096*noise,()=>{
    if(orchard)return bloomHead(m,p,bite,centre);
    sculpture(m,'hydra/head/'+skin,q=>shield(q,skin));
    const mouth=broken=>lowerJaw(m,'mangrove',skin,flax,bite,{broken,fork:bite*.132});
    if(centre){
      joint(m,p,1,0,-.058-.051*bite,.213,.094,mouth);
      joint(m,p,2,-.015,.161,-.063,.091,chip=>vine(m,p,chip,index));
    }else{
      mouth(p.maim);
      vine(m,p,p.spent,index);
    }
  },centre?1.209:1.036,(orchard?-.119:-.089)+.201*bite-.152*p.prep,index*.112+.034*noise);
}
function hydra(m,p){
  joint(m,p,0,.179,.253,.281,.149,chip=>base(m,p,chip));
  for(const i of [0,-1,1])head(m,p,i);
}
export const mangroveHydra=rig(hydra,1.222,1.188,green,leaf,light);
