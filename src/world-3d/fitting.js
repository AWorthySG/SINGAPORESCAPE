import {CLASS_BY_ID,CLASSES,CLASS_FOR_WEAPON,canWear,sigBarred,starterWeapon,isTome} from '../data/classes.js';
import {abilitiesFor,CLASS_TECHNIQUES} from '../data/abilities.js';
import {ITEMS} from '../data/items.js';
import {EQUIP_SLOTS,isQuiver,isTackleBox,canDualPair,offhandBlocked,starterOffhand} from '../game/equipment.js';
import {equippedWeaponAppearance} from '../game/appearance.js';
import {sampleActiveSkill,HERO_CLIPS,weaponClipId} from '../render/heroanim.js';
import {hero} from '../preview-3d/actors.js';
import {contactPose} from './beats.js';
import {materialKit} from './kit.js';

export function eligible(cls,id){
  if(!CLASS_BY_ID[cls]||!canWear(cls,id)||sigBarred(cls,id))return false;
  if(isQuiver(id))return cls==='archer'||cls==='ranger';
  if(isTackleBox(id))return cls==='fisher';
  if(isTome(id))return CLASS_BY_ID[cls].style==='magic';
  return true;
}
function modelClass(cls,id){
  const item=ITEMS[id],eq=item.equip;
  if(eligible(cls,id))return cls;
  if(item.signature?.classId)return item.signature.classId;
  if(eq.classId)return eq.classId;
  if(eq.weaponType)return CLASS_FOR_WEAPON[eq.weaponType]?.id;
  const recommended=isTome(id)?'wizard':isQuiver(id)?'archer':isTackleBox(id)?'fisher':
    ({plate:'knight',robes:'sorcerer',dancewear:'dancer',leather:'rogue',hide:'ranger'})[eq.family]||'swordsman';
  return eligible(recommended,id)?recommended:CLASSES.find(c=>eligible(c.id,id))?.id;
}

// A plain map is important. In particular, calling Equipment.set even for a
// moment would transfer hand upgrades, rebuild combat stats and notify HUDs.
export function fitting(game,id,requestedSlot){
  const item=ITEMS[id],eq=item?.equip;
  if(!eq||!EQUIP_SLOTS.includes(eq.slot)||item.tool&&!['axe','pickaxe'].includes(item.tool))return null;
  let classId=modelClass(game.jobClass,id);
  if(!classId)return null;
  let own=classId===game.jobClass;
  const slot=requestedSlot==='shield'&&eq.slot==='weapon'&&own&&canDualPair(id,game.equipment?.get('weapon'),classId)?
    'shield':eq.slot;
  if(slot==='shield'&&!eq.weaponType&&offhandBlocked(starterWeapon(classId),id,classId)){
    const alt=CLASSES.find(c=>eligible(c.id,id)&&!offhandBlocked(starterWeapon(c.id),id,c.id));
    if(!alt)return null;
    classId=alt.id;own=false;
  }
  const model=CLASS_BY_ID[classId];
  const slots=new Map();
  if(own)for(const key of EQUIP_SLOTS){
    const gear=game.equipment?.get?.(key);
    if(gear&&eligible(classId,gear))slots.set(key,gear);
  }
  const oldMain=slots.get('weapon');
  if(!oldMain||ITEMS[oldMain]?.tool||slot==='shield'&&!eq.weaponType&&offhandBlocked(oldMain,id,classId)){
    slots.set('weapon',starterWeapon(classId));
  }
  slots.set(slot,id);
  if(!own&&!slots.has('shield')&&['rogue','monk','corsair','ninja','pistoler'].includes(classId)){
    slots.set('shield',starterOffhand(classId));
  }
  const main=slots.get('weapon'),off=slots.get('shield');
  const dual=canDualPair(main,off,classId);
  if(off&&!dual&&(ITEMS[off]?.equip?.weaponType||offhandBlocked(main,off,classId)))slots.delete('shield');
  const gear=equippedWeaponAppearance({get:key=>slots.get(key),isDualWielding:()=>dual},classId);
  const kit=materialKit(gear,classId,slots);
  const work=item.tool==='pickaxe'?'mine':item.tool==='axe'?'woodcut':null;
  const vehicle=['delivery_rider','bus_captain','grab_driver'].includes(classId);
  const actions=[['idle','Stand'],['walk','Walk']];
  if(work)actions.push(['work',work==='mine'?'Mine rock':'Chop wood']);
  else{
    if(vehicle)actions.push(['ride',classId==='delivery_rider'?'Ride scooter':'Drive']);
    actions.push(['attack','Basic attack']);
    for(const move of [...abilitiesFor(model.style,classId),CLASS_TECHNIQUES[classId]]){
      if(move&&move.kind!=='passive')actions.push([move.id,move.name]);
    }
  }
  const key=slot==='shield'&&eq.weaponType?'Off hand':slot==='weapon'&&dual?'Main hand':null;
  const name=[model.name,own?'Your class':'Example class',key].filter(Boolean).join(' · ');
  const angle=slot==='cape'||isQuiver(id)||isTackleBox(id)?Math.PI-.319:slot==='weapon'?.439:-.423;
  return {classId,kit,slot,actions,work,name,item:item.name,vehicle,angle,initial:work?'work':vehicle&&slot==='weapon'?'ride':'idle'};
}

export function modelOutfit(m,s,time,tilt){
  const {classId,kit,work,vehicle,slot}=s.fit;
  const action=s.action;
  const onFoot=vehicle&&(action==='idle'||action==='walk');
  const drive=vehicle&&!onFoot;
  const walk=action==='walk'||action==='ride'?1:0;
  const attack=!(walk||action==='idle'||work);
  const skillId=attack&&action!=='attack'?action:null;
  const show=attack||action==='work';
  const cycle=skillId?2.1:1.57,variant=Math.floor(time/cycle);
  const u=show?Math.min(1,(time%cycle)/(.68*cycle)):0;
  const {weaponType:weapon,dual}=kit;
  const frame=skillId?sampleActiveSkill(skillId,u,{jobClass:classId,weapon,dual,variant}):null;
  const hits=frame?.hits||(!skillId&&HERO_CLIPS[weaponClipId(weapon,dual,variant)]?.hits);
  const pose=contactPose(u,hits||undefined,skillId);
  const cab=drive&&classId!=='delivery_rider';
  m.ellipsoid(0,-.019,0,cab?.737:.449,.019,cab?1.237:.343,0x7da093,18,4);
  s.floor=m.count;
  hero(m,{...pose,classId,time,tool:work==='woodcut'?'axe':undefined,gather:work,walk,
    travel:walk*time,kit:onFoot?{...kit,armed:false}:kit,onFoot,
    implement:work?{colour:kit.main}:undefined,skillId});
  // Keep feet and horizon in a fixed place when a sword sweeps past the
  // camera or a two-handed attack raises the weapon above the helmet.
  const long=['fisher','ranger','sniper','lancer','halberdier','gladiator','firefighter'].includes(classId);
  const mid=cab?.893:drive?.961:slot==='head'?.976:.904;
  const d=show?(long?2.856:2.486):long?2.391:2.172;
  const bottom=slot==='feet'||slot==='legs';
  const focus=slot==='head'?1.309:slot==='cape'?.555:bottom?.394:slot==='amulet'||slot==='body'?.668:.778;
  s.bounds={r:cab?2.412:drive?1.891:show?1.929:1.656,
    h:cab?2.777:drive?2.319:d,mid:(s.zoom&&!drive&&!show?focus:mid)*Math.cos(tilt)};
}
