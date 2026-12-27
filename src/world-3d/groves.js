import { plant } from '../preview-3d/models/groves/index.js';
import { habit,originalSpecies } from '../preview-3d/models/groves/species.js';
// Field silhouettes based on the resource illustrations. Different habits
// (buttress roots, hanging fronds, fans, culms, tiers of horizontal branches)
// make a grove readable from the side, from behind and from overhead.
const TAU=Math.PI*2;
export function seedOf(key) {
  let a=27;
  for (const c of key) a=(Math.imul(a,31)+c.charCodeAt(0))|0;
  return a>>>0;
}
export function pigment(hex,fallback=0xb9b6bd) {
  return typeof hex==='string'&&/^#[\da-f]{6}$/i.test(hex)?parseInt(hex.slice(1),16):fallback;
}
export const growth=habit;
export const grove=plant;

export function outcrop(m,o,lod) {
  const id=o.objId,seed=seedOf(id);
  const clay=/clay|ochre/.test(id),spark=/gem|rune|crystal|quartz|star|rift|void|jade|moon/.test(id);
  const base=clay?0xac633e:seed%2?0x727589:0x696577;
  const ore=pigment(o.def.ore||o.def.color,0xe3ac54);
  for (let i=0;i<4;i++) {
    const a=2.4*i,r=i?.332:0;
    m.group(Math.sin(a)*r,0,Math.cos(a)*r,a,()=>{
      const h=o.depleted?.16:i===0?.622:(.24+.06*i);
      const w=i===0?.413:.268;
      m.lathe([[0,w*.86,w,0x47394f],[h*.62,w,w*.86,base],
        [h*.9,w*.67,w*.74,clay?0xc77e41:0x9997a3],[h,w*.39,w*.39,base],[h,0,0]],5);
      if (o.depleted) return;
      if (spark) {
        m.group(0,h*.665,0,0,()=>{
          m.lathe([[0,.091,.112,ore],[.318,.132,.096,0xbcebe8],[.48,0,0]],5);
        },i?.7:1,i?.42:-.11);
      } else {
        for (let j=0;j<(lod?1:3);j++)
          m.ellipsoid((j-1)*.124,h*(j===1?.91:.71),w*(j===1?.48:.68),.12,.098,.075,ore,5,3);
      }
    });
  }
}

export function shoal(m,o,t) {
  for (let i=0;i<3;i++) {
    const a=t*1.34+i*2.09;
    m.group(Math.sin(a)*.294,.028+.019*Math.sin(a*3),Math.cos(a)*.294,a+1.571,()=>{
      const color=[0x1c6d89,0x32b1b8,0xff9964][(seedOf(o.objId)+i)%3];
      m.ellipsoid(0,0,0,.062,.061,.136,color,7,4);
      m.tri([0,0,-.095],[.068,.03,-.193],[-.052,.015,-.191],color);
      m.ellipsoid(-.047,.03,.058,.017,.016,.016,0x1f3544,4,3);
    });
  }
  for (let i=0;i<2;i++) {
    const u=(t*.58+i*.5)%1,r=.12+u*.433;
    for (let j=0;j<12;j++) {
      if (j===4||j===10) continue;
      const a=j*TAU/12;
      m.rod(Math.sin(a)*r,.01,Math.cos(a)*r,Math.sin(a+.51)*r,.01,Math.cos(a+.51)*r,.024*(1-u)+.005,0xc4f9ed,4);
    }
  }
}

export function growthKey(o) {
  if(o.art?.includes('palm'))return o.art.includes('nipa')?'nipa_palm':o.art.includes('coconut')?'coconut_palm':'palm';
  if(originalSpecies(o.objId)||o.objId.includes('trumpet'))return o.objId;
  return o.def.borrow||o.objId;
}
