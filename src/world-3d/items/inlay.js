import {APIARIES} from '../../data/beekeeping.js';
import {ORCHID_BY_ITEM} from '../../data/orchids.js';
import {FIELD_MATERIALS} from '../../data/fieldMaterials.js';
import {fieldEffect} from '../../data/fieldFittings.js';
import {ink,gold,pearl,slate,glass,teak,amber,berry,silver,brass,pink,jade,grape,sides,tau,bead,badge,loop,shade,seedOf,tone,pigment} from './materials.js';

export const finds=new Map(FIELD_MATERIALS.map(f=>[f.id,f]));
const hues={
  bark:0x8e532e,driftwood:0xbf8150,resin:amber,seed:0xd28633,leaf:jade,pod:0xc45b33,root:0xa87245,flower:pink,
  ore:slate,clay:0xd3714a,slate:0x626a87,crystal:0x73bbee,
  silverfish:0x469dd2,stripedfish:0x37aeac,goby:0xb3a059,eel:0x628650,shrimp:0xe96354,
  shell:0xffaf8e,seaglass:glass,sponge:0xf59b25,seaweed:0x439874,pearl:0xf2dfcc,
  hide:teak,feather:0x3778ab,tooth:0xf4c66d,egg:0xeec596,wool:0x9296bf,comb:0xfc982a,capsule:grape,ceramic:0x329ca4,clasp:brass,
};
const sockets={hp:0xd84e5c,defence:0x2870bd,prayer:0xc88adf,crit:0xf47425,critDmg:0xe8405c,
  haste:0x23c4af,lifesteal:berry,pierce:0x6984cf,magPct:0xac5af8,atkPct:0xeb752c,mobDmg:0x459a44,bossDmg:0x931d55};
export function findColour(find){
  if(find.art==='capsule')return pigment(ORCHID_BY_ITEM[find.source]?.petal,grape);
  if(find.art==='comb')return pigment(APIARIES.find(a=>a.honey===find.source)?.color,amber);
  const n=seedOf(find.source);
  const hue=tone(find.source,hues[find.art]);
  return shade(hue,.83+.039*(n%11));
}
function mix(a,b,w){
  const channel=k=>Math.round((a>>k&255)*(1-w)+(b>>k&255)*w);
  return (channel(16)<<16)|(channel(8)<<8)|channel(0);
}
export function finishInlay(item,base){
  if(!item?.fieldBase)return base;
  const f=finds.get(item.fieldMaterial);
  const c=f?findColour(f):brass;
  return mix(base??silver,c,.456);
}

// Locate actual metal, rather than putting the stud in the bounding-box
// centre (which can be empty air in a bow, a pair of boots or a ring).
export function setInlay(m,item){
  if(!m.count||!item?.fieldBase)return;
  const found=finds.get(item.fieldMaterial);
  const effect=found&&fieldEffect(found.id);
  const col=found?findColour(found):0x38bea7;
  const edge=sockets[effect?.stats[0]]||gold;
  const cut=found?4+seedOf(found.id)%4:4;
  const a=m.buffer,lo=[Infinity,Infinity,Infinity],hi=lo.map(n=>-n);
  for(let i=0;i<a.length;i+=9)for(let j=0;j<3;j++){
    lo[j]=Math.min(a[i+j],lo[j]);hi[j]=Math.max(a[i+j],hi[j]);
  }
  const mid=hi.map((n,i)=>(n+lo[i])*.5);
  const size=Math.max(...hi.map((n,i)=>n-lo[i]));
  const weapon=item.equip.slot==='weapon';
  let merit=Infinity,p=mid;
  for(let i=0;i<a.length;i+=27){
    const x=(a[i]+a[i+9]+a[i+18])/3;
    const y=(a[i+1]+a[i+10]+a[i+19])/3;
    const z=(a[i+2]+a[i+11]+a[i+20])/3;
    const d=(x-mid[0])**2+(y-mid[1]+size*(weapon?.056:0))**2+.563*(hi[2]-z)**2;
    if(d<merit){merit=d;p=[x,y,z];}
  }
  m.group(...p,0,()=>{
    m.rod(0,0,-.051,0,0,.023,.091,ink,cut*2);
    loop(m,0,0,.021,.089,.089,.016,gold,cut*2);
    m.rod(0,0,.012,0,0,.041,.074,edge,cut*2);
    m.ellipsoid(0,0,.051,.055,.058,.038,col,cut*2,4);
    for(const d of sides)bead(m,d*.073,.002,.043,.016,brass);
    badge(m,-.012,.018,.089,.032,pearl,cut);
    if(effect)for(let j=0;j<3;j++){
      const angle=(j-1)*tau/9;
      bead(m,.091*Math.sin(angle),-.091*Math.cos(angle),.019,.017,sockets[effect.stats[1]]||silver);
    }
  },size*(weapon?.843:1));
}
