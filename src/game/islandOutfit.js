// Only the look of an equipped piece crosses the presentation channel.
// The key is independent of where an item sits in a release's catalogue.
// Unknown, colliding and wrong-slot models are ignored by the receiver.
import { ITEMS } from '../data/items.js';
import { PATTERNS } from '../data/islandlife.js';
import { OUTFITS, FINISHES, outfitOptions } from './personal.js';
import { ABILITY_BY_ID, abilitiesFor, CLASS_TECHNIQUES } from '../data/abilities.js';
import { CLASS_BY_ID } from '../data/classRoster.js';
import { equippedWeaponAppearance } from './appearance.js';
import { canDualPair, offhandBlocked } from './equipment.js';

const slots=['weapon','shield','body','head','legs','hands','feet','cape','amulet','ring'];
const cues=['Z','X','C','V','B','T'];
const palette=new Map();
let index;
function visualKey(id){
  if(!id||!Object.hasOwn(ITEMS,id)||!ITEMS[id]?.equip)return 0;
  // A fieldwork bonus isn't visible on the character. Always send the
  // underlying artwork for a reworked piece.
  const base=ITEMS[id].fieldBase||id;
  if(palette.has(base))return palette.get(base);
  let code=811;
  for(let i=0;i<base.length;i++)code=(Math.imul(code,131)+base.charCodeAt(i))>>>0;
  const key=code||1;
  palette.set(base,key);
  return key;
}
function catalogue(){
  if(index)return index;
  index=new Map();
  for(const [id,item] of Object.entries(ITEMS)){
    if(!item.equip||item.fieldBase)continue;
    const code=visualKey(id);
    index.set(code,index.has(code)?null:id);
  }
  return index;
}
export function islandOutfit(game){
  const pack=slots.map(slot=>visualKey(game.equipment?.get?.(slot)));
  const outfit=outfitOptions(game);
  const scarf=PATTERNS.findIndex(row=>row.id===game.islandLife?.scarf);
  pack.push(outfit.costume||0,outfit.weaponTint?game.personal.finish:0,scarf+1);
  return pack;
}
export function readOutfit(pack){
  if(!Array.isArray(pack)||pack.length!==slots.length+3)return;
  const table=catalogue(),equipment=new Map();
  for(const [i,slot] of slots.entries()){
    const code=pack[i];
    if(!code)continue;
    const id=table.get(code);
    if(!id)continue;
    const item=ITEMS[id]?.equip;
    if((item?.slot===slot||slot==='shield'&&item?.slot==='weapon')&&!ITEMS[id].tool)equipment.set(slot,id);
  }
  const outfit=OUTFITS[pack[10]]?pack[10]:0;
  const finish=FINISHES[pack[11]]?pack[11]:0;
  return {equipment,outfit,finish,scarf:PATTERNS[pack[12]-1]?.id};
}

// Slot and a coarse fraction of one visible motion. The original attack,
// target, position of a monster, clocks and damage are never included.
export function animationCue(frame){
  const skill=ABILITY_BY_ID[frame?.ability||frame?.supportId];
  if(!skill||skill.kind==='passive')return 0;
  const index=cues.indexOf(skill.alternate?'T':skill.key);
  const u=frame.ability?frame.u:frame.supportProgress;
  if(index<0||!Number.isFinite(u))return 0;
  return 1+index*8+Math.floor(7.999*Math.min(1,Math.max(0,u)));
}
export function cueOf(n){
  return n>0?{key:cues[(n-1)>>3],progress:((n-1)%8)/8}:null;
}

// Both renderers resolve the same optional packet. Only IDs from the local
// catalogue can become props. No inventory or character state is changed.
export function sharedAppearance(peer) {
  if (!peer?.wear) return;
  const look = readOutfit(peer.wear);
  if (!look) return;
  const { equipment } = look;
  const a = equipment.get('weapon'), b = equipment.get('shield');
  if (b && (ITEMS[b]?.equip?.weaponType ? !canDualPair(a, b, peer.cls) : offhandBlocked(a, b, peer.cls))) {
    equipment.delete('shield');
  }
  const gear = equippedWeaponAppearance(equipment, peer.cls);
  gear.dualWield = !!gear.offhandWeaponId;
  return { ...look, gear, weapon: ITEMS[a]?.equip?.weaponType,
    outfitClass: OUTFITS[look.outfit]?.[1], weaponTint: FINISHES[look.finish]?.[1] };
}

const movesByClass = new Map();
export function sharedMove(peer) {
  if (!peer.cue || peer.cueAge > .55 || !Object.hasOwn(CLASS_BY_ID, peer.cls)) return;
  const cue = cueOf(peer.cue);
  if (!cue?.key) return;
  let moves = movesByClass.get(peer.cls);
  if (!moves) {
    const cls = CLASS_BY_ID[peer.cls];
    moves = new Map(abilitiesFor(cls.style, cls.id).map(skill => [skill.key, skill]));
    moves.set('T', CLASS_TECHNIQUES[cls.id]);
    movesByClass.set(peer.cls, moves);
  }
  const skill = moves.get(cue.key);
  if (!skill || skill.kind === 'passive') return;
  return { skill, u: Math.min(.999, cue.progress + Math.min(.124, (peer.cueAge || 0) * 1.12)) };
}
