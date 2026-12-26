import {part} from './pieces.js';
import {finds,findColour} from './inlay.js';
import {seeds,stems,flowers,roots,pod} from './botany.js';
import {bark,timber,resin} from './timber.js';
import {crystal,ore,tablet} from './stone.js';
import {shell,beads,coral,weed,glassPieces} from './shore.js';
import {quills,scales,tuft,tusk,eggs,claw,fibres} from './wilds.js';
import {catchRelative} from './bycatch.js';
import {prawn} from './lures.js';
import {bead,badge,loop,sides,tau,seedOf,shade,amber,brass,gold,teak,
  jute,pearl,slate,glass} from './materials.js';

export function honeycomb(m,id,c=0xf5a32d,pollen=false) {
  const s=seedOf(id);
  const n=pollen?4+s%4:7;
  for(let j=0;j<n;j++){
    const a=(j-1)*tau/6;
    const x=j?.231*Math.sin(a):0,y=j?.231*Math.cos(a):0;
    m.group(x,.399+y,0,0,()=>{
      const r=.133;
      const t=shade(c,.86+.107*(j%4));
      m.frustum(0,0,0,r,r,.127,jute,6);
      m.frustum(0,.061,0,r*.891,r*.877,.034,shade(t,.742),6);
      m.frustum(0,.078,0,r*.756,r*.734,.021,t,6);
      if(pollen)for(let i=0;i<4;i++){
        const b=i*2.441;
        bead(m,.059*Math.cos(b),.084,.06*Math.sin(b),.041,i%2?gold:t);
      }
    },1,1.57);
  }
  if(!pollen)m.lathe([[.013,.006,.006,amber],[.071,.061,.061,c],[.124,.043,.043,gold],[.232,.011,.011,amber]],8);
}
function caseArt(m,c){
  m.ellipsoid(0,.385,0,.221,.163,.172,c,9,5);
  for(const d of sides)for(const j of sides){
    m.curve([[.059*d,.375+.07*j,0,.093,c],[.21*d,.381+.129*j,.026,.047],
      [.274*d,.42+.218*j,.067,.017],[.31*d,.427+.318*j,.084,.011],
      [.183*d,.416+.332*j,.073,.004]]);
  }
  m.ellipsoid(0,.386,.118,.146,.099,.069,shade(c,1.321),8,4);
}
export function ceramicPiece(m,id,c,name=id) {
  const s=seedOf(id);
  const tile=/chip|tile|impression|mark|plinth|plate|mould|stone|seal/.test(name);
  if(tile){
    m.group(0,.34,0,.057,()=>{
      const n=tile&&/mark|impression|seal/.test(name)?8:4;
      m.frustum(0,0,0,.39,.363,.128,c,n);
      m.frustum(0,.069,0,.327,.314,.022,pearl,n);
      m.group(0,.079,0,0,()=>badge(m,0,0,0,.226,c,4+s%4),1,-Math.PI*.5);
      m.rod(.144,.079,-.119,.205,.084,-.224,.009,teak,4);
    },1,1.071,s%4*.129);
    return;
  }
  const ring=/ring|rim/.test(name);
  const span=ring?5.421:2.391;
  const k=ring?15:7;
  m.group(0,.134,ring?0:-.188,0,()=>{
    const pt=(j,r,y)=>[r*Math.sin((j/k-.5)*span),y,r*Math.cos((j/k-.5)*span)];
    for(let j=0;j<k;j++){
      const x=ring?.21:.378+.061*Math.sin(j*1.281+s);
      const b=ring?.21:.378+.061*Math.sin((j+1)*1.281+s);
      m.quad(pt(j,.273,0),pt(j+1,.273,0),pt(j+1,.393,b),pt(j,.393,x),c);
      m.quad(pt(j,.216,0),pt(j+1,.216,0),pt(j+1,.322,b),pt(j,.322,x),jute);
      m.quad(pt(j,.393,x),pt(j+1,.393,b),pt(j+1,.322,b),pt(j,.322,x),pearl);
      m.rod(...pt(j,.354,.71*x),...pt(j+1,.354,.71*b),.019,shade(c,.531),5);
      if(j%2)bead(m,...pt(j,.341,.531*x),.029,pearl);
    }
  },1,.204,((s%3)-1)*.189);
}
export function fragment(m,id,c,name=id) {
  const s=seedOf(id);
  if(/sherd|rim|ring|chip|impression|seal|handle|foot|scale|plate|plinth|vessel/.test(name))
    return ceramicPiece(m,id,c,name);
  if(/bead|lens|binding|cord|disc|hoard|coin|clip|lid|chain link|cash|band/.test(name)){
    const n=1+s%3;
    for(let j=0;j<n;j++)m.group(.097*(j-.5),.386+.041*j,.079*j,0,()=>{
      const lens=/bead|disc|coin|cash|lid|lens/.test(name);
      if(lens){
        m.rod(0,0,-.027,0,0,.059,.247,c,10);
        m.rod(0,0,.059,0,0,.086,.219,/lens/.test(name)?glass:shade(c,1.271),11);
        m.box(0,0,.085,.081,.081,.031,teak);
      }
      loop(m,0,0,0,.246,.261,.049,shade(c,.853),10+s%4);
      bead(m,0,-.238,.02,.064,brass);
    },1,.139+.386*j,.389);
    return;
  }
  const nail=/nail|pin|rivet|tang|sprue|tongue/.test(name);
  const width=nail?.052:.128;
  for(const d of sides)m.group(.122*d,.051,.051*d,.15*d,()=>{
    m.frustum(0,.259,0,width*.37,width,.516,c,6);
    m.frustum(0,.554,0,.141,.116,.079,shade(c,1.33),5+s%3);
    if(!nail)loop(m,0,.661,0,.104,.114,.028,brass,9);
    else m.rod(-.076,.602,0,.061,.602,0,.02,teak);
  },1,.104,-.336*d);
}
export function findArt(m,id,t=0) {
  const f=finds.get(id);
  if(!f)return;
  const {art,source}=f,c=findColour(f),s=seedOf(source),name=f.name.toLowerCase();
  if((art==='clasp'||art==='ceramic')&&part(m,name,c))return;
  switch(art){
    case 'bark':return bark(m,id,c);
    case 'driftwood':return timber(m,source,true);
    case 'resin':return resin(m,id,c);
    case 'seed':return /lea(ves|f)/.test(name)?stems(m,source,true):seeds(m,source,c);
    case 'leaf':return stems(m,source,true);
    case 'pod':return /seed|kernel|spore/.test(name)?seeds(m,id,c):pod(m,id,c);
    case 'root':return roots(m,source);
    case 'flower':return /pod/.test(name)?pod(m,id,c):/seeds/.test(name)?seeds(m,id,c):flowers(m,id,c,true);
    case 'ore':return ore(m,source,c,true);
    case 'clay':return tablet(m,source,c);
    case 'slate':case 'seaglass':return glassPieces(m,source,c);
    case 'crystal':return crystal(m,id,c,true);
    case 'goby':case 'eel':case 'silverfish':case 'stripedfish':
      if(name.includes('scale'))return scales(m,id,c);
      if(name.includes('egg case'))return caseArt(m,c);
      if(name.includes('plate'))return ceramicPiece(m,id,pearl,name);
      if(!catchRelative(m,source,t))scales(m,id,c);
      return;
    case 'shrimp':
      if(source==='raw_longfin_squid')return m.ellipsoid(0,.307,0,.353,.156,.109,pearl,10,6);
      if(source==='raw_flower_crab')return claw(m,slate);
      return m.group(.099,.262,0,0,()=>prawn(m,c));
    case 'shell':return name.includes('scale')?scales(m,id,c):shell(m,source,c,true);
    case 'sponge':return coral(m,id,c,true);
    case 'seaweed':return weed(m,id);
    case 'pearl':return beads(m,id,c,true);
    case 'hide':
      if(name.includes('antler'))return tusk(m,source,0xdeba85);
      if(/hair|bristles/.test(name))return fibres(m,id,c);
      if(/scale|scute|slough/.test(name))return scales(m,id,c);
      return tuft(m,id,c);
    case 'feather':return quills(m,id,c,true);
    case 'tooth':return tusk(m,id,c);
    case 'egg':return eggs(m,id,true);
    case 'wool':return tuft(m,source,shade(pearl,.93+.033*(s%4)));
    case 'comb':return source.includes('milk')?resin(m,id,pearl):honeycomb(m,id,c,name.includes('pollen'));
    case 'capsule':return pod(m,source,c);
    case 'ceramic':return ceramicPiece(m,source,c,name);
    case 'clasp':return fragment(m,source,c,name);
  }
}
