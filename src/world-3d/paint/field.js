import { lifePaint } from './life.js';
import { painted } from './palette.js';

// Match worldArtKey's precedence. In particular a port and a Singapore node
// may have the same object ID and drops but quite different illustrations.
export function fieldArt(o) {
  const id=o.objId,type=o.def?.type;
  if(o.art?.startsWith('overseas/worksites/')){
    if(type==='tree'&&o.depleted)return 'port_stump';
    return 'port_'+o.art.slice(19);
  }
  if(type==='tree'&&o.depleted)return 'stump_'+id;
  if(type==='farm'&&o.crop)return 'crop_'+o.crop;
  if(o.worldEvent&&(type==='rock'||!o.weatherSite&&!o.depleted&&(type==='fishing'||type==='tree')))return 'event_'+type;
  if(o.art==='obj-palm'||o.art==='obj-leaning_palm')return o.art.slice(4);
  return id;
}
export function paintSite(m,o,draw) {
  return painted(m,lifePaint[fieldArt(o)]||lifePaint[o.objId],draw);
}

// A workshop or building descriptor has a scale at index 3. A field has
// no scale. Keep the animation separate from the reusable static surface.
export function illustrate(o,spec,building=false) {
  if(!spec)return spec;
  const key=fieldArt(o);
  const palette=lifePaint[key]||lifePaint[o.objId];
  if(!palette)return spec;
  const i=building?4:3,bake=spec[0],move=spec[i+1];
  const result=spec.slice();
  result[0]=m=>painted(m,palette,()=>bake(m));
  result[i]=key+'/'+(spec[i]??'');
  if(move)result[i+1]=(m,t,...args)=>painted(m,palette,()=>move(m,t,...args));
  return result;
}
