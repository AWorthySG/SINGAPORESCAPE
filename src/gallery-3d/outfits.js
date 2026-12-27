import { ITEMS } from '../data/items.js';
import { starterWeapon, CLASS_BY_ID } from '../data/classes.js';
import { starterOffhand, canDualPair, offhandBlocked } from '../game/equipment.js';
import { equippedWeaponAppearance } from '../game/appearance.js';
import { materialKit } from '../world-3d/kit.js';
import { eligible } from '../world-3d/fitting.js';
import { collections } from './catalogue.js';

export const slots={head:'Head',cape:'Cape',amulet:'Neck',body:'Body',weapon:'Main hand',shield:'Other hand',
  legs:'Legs',feet:'Feet',hands:'Hands',ring:'Ring'};
function starting(cls){
  const first=starterWeapon(cls),second=starterOffhand(cls);
  const gear={weapon:first};
  if(first&&second&&canDualPair(first,second,cls))gear.shield=second;
  return gear;
}
function possible(cls,slot,primary,item){
  if(!item?.equip||item.tool)return false;
  const {id}=item;
  // The class's paired hand can carry the same weapon or a compatible
  // second type. Empty jewellery and armour slots use the class costume.
  if(!eligible(cls,id))return false;
  if(slot==='shield'){
    if(item.equip.slot==='weapon')return !!canDualPair(primary,id,cls);
    return item.equip.slot==='shield'&&!offhandBlocked(primary,id,cls);
  }
  return item.equip.slot===slot && (slot!=='weapon'||!!item.equip.weaponType);
}
function compatible(cls,slot,main,id) {
  const it=ITEMS[id];
  return it&&possible(cls,slot,main,{id,tool:it.tool,equip:it.equip});
}
export function optionsFor(model,slot,pattern=''){
  const matches=[];
  for(const row of collections.get('armour')){
    if(pattern&&!row.search.includes(pattern))continue;
    const cls=model.classId;
    if(compatible(cls,slot,model.clothes.weapon,row.id))matches.push(row);
  }
  return matches;
}
// Reconstruct every saved outfit from known IDs. No references to the
// player's real inventory or equipment ever cross into the gallery.
export function dress(model,source){
  const id=model.classId;
  const gear=starting(id);
  for(const slot of ['weapon',...Object.keys(slots).filter(s=>s!=='weapon')]){
    const choice=source?.[slot];
    if(compatible(id,slot,gear.weapon,choice))gear[slot]=choice;
    else if(slot==='shield'&&choice===null)delete gear.shield;
  }
  if(gear.shield&&!compatible(id,'shield',gear.weapon,gear.shield))delete gear.shield;
  const eq={get:slot=>gear[slot],isDualWielding:()=>!!(gear.shield&&canDualPair(gear.weapon,gear.shield,id))};
  const look=equippedWeaponAppearance(eq,id);
  model.kit=materialKit(look,id,eq);
  model.clothes=gear;
  model.saved={...gear,shield:gear.shield||null};
  model.kit.weaponType??=CLASS_BY_ID[id].weapon;
  return model;
}
