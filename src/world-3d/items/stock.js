// Small pieces live at their true local origin while they are being built.
// replica normalises them once, for a drop and for the interactive turntable.
import {tackleForItem} from '../../data/fishingWaters.js';
import {hasCatchModel} from '../../preview-3d/models/catches.js';
import {tone,shade,bead,pearl,gold} from './materials.js';
import {ingot,ore,jewel,crystal,tablet,ash} from './stone.js';
import {bark,timber,plankStack,resin} from './timber.js';
import {diveGear} from './diving.js';
import {toolArt} from './tools.js';
import {lureArt,baitArt} from './lures.js';

const cuts={ruby:[8,1],diamond:[12,1],emerald:[6,.813],sapphire:[9,.838],raw_jade:[7,.907]};
const supplyKinds=new Map();
function kind(id,item){
  if(!item||item.equip||item.roundKind||item.tags?.includes('ammo')||hasCatchModel(id))return '';
  if(item.tool)return item.tool==='divegear'?'dive':'tool';
  if(tackleForItem(id))return item.tags?.includes('bait')?'bait':'lure';
  if(item.tags?.includes('field_find'))return '';
  if(id==='coins')return 'coins';
  if(id.endsWith('_bar'))return 'bar';
  if(id.endsWith('_ore')||['coal','jonker_cassiterite','barelang_malachite','granite','limestone','sandstone','laterite','jasper_nodule','rhodonite_chunk'].includes(id))return 'ore';
  if(Object.hasOwn(cuts,id))return 'cut';
  if(id.startsWith('rough_')||['quartz','obsidian_shard','celestial_crystal','azurite_cluster','fluorite_prism'].includes(id))return 'crystal';
  if(/(^|_)(kaolin|clay)$/.test(id))return 'tile';
  if(id==='pearl')return 'pearl';
  if(id==='fine_ash'||id.endsWith('_ashes'))return 'ash';
  if(id.endsWith('_plank'))return 'board';
  if(['bamboo','drift_bamboo','eternal_heartwood','logs'].includes(id)||id.endsWith('_logs'))return 'log';
  if(id==='golden_bark')return 'bark';
  if(id==='damar_resin')return 'resin';
  return '';
}
export function supplyKind(id,item){
  if(!supplyKinds.has(id))supplyKinds.set(id,kind(id,item));
  return supplyKinds.get(id);
}
export function supply(m,id,item,kind,damage=0){
  const c=tone(id);
  switch(kind){
    case 'dive':return diveGear(m,id);
    case 'tool':return toolArt(m,id,item);
    case 'lure':return lureArt(m,tackleForItem(id),damage);
    case 'bait':return baitArt(m,id);
    case 'ore':return ore(m,id,c);
    case 'bar':return ingot(m,c);
    case 'cut':return jewel(m,c,...cuts[id]);
    case 'crystal':return crystal(m,id,c);
    case 'board':return plankStack(m,id);
    case 'log':return timber(m,id);
    case 'bark':return bark(m,id,c);
    case 'resin':return resin(m,id,c);
    case 'ash':return ash(m,id,c);
    case 'tile':return tablet(m,id,c);
    case 'pearl':
      m.ellipsoid(0,.302,0,.312,.328,.312,0xefdce9,14,10);
      bead(m,-.147,.478,.214,.059,pearl);
      return;
    case 'coins':
      for(let i=0;i<3;i++){
        const x=i===0?-.204:.19,z=i===0?.096:i===1?-.16:.26;
        for(let j=0;j<4-i;j++){
          const y=j*.093+.048;
          m.frustum(x,y,z,.197,.197,.084,shade(gold,.89+j*.047),12);
          m.frustum(x,y+.044,z,.167,.167,.024,0xffe170,12);
          m.box(x,y+.057,z,.092,.021,.091,0xe18a1e);
        }
      }
      return;
  }
}
