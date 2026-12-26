import { finishInlay } from './items/inlay.js';
import { outfitOptions } from '../game/personal.js';
import { PATTERNS } from '../data/islandlife.js';
import { ITEMS } from '../data/items.js';
import { equippedWeaponAppearance } from '../game/appearance.js';
import { CLASSES } from '../data/classRoster.js';
import { pigment } from './groves.js';

// Retain the cut of each class's outfit. Use the material of each hand for
// the blade or fittings, and the armour's metal for the shoulder plates.
const metals={
  bronze:0xc1753f,iron:0x727d96,steel:0x9eb3c7,mithril:0x4979cb,adamant:0x4f986b,rune:0x2ec4cf,
  dragon:0xda3942,obsidian:0x543b68,orichalcum:0xeb7f58,jade:0x4bd393,starmetal:0x5b73de,
  celestial:0xbb8de7,eternal:0xfaba4c,empyrean:0xb5e3ff,sunstone:0xef8f3a,tempest:0x3977dd,
  verdant:0x76ce69,eclipse:0x8137dc,aurora:0x61e4e7,aworthy:0xffcc41,
  oak:0xbe7435,willow:0x6f9161,maple:0xb9562d,yew:0x844428,magic:0x6187ca,
};
const scarves=new Map(PATTERNS.map(p=>[p.id,[...p.colours.map(c=>pigment(c)),p.art||p.id]]));
// Same order as the wardrobe's original finish, five dyes and three Games medals.
const enamels=[null,0x2cca99,0xb95af8,0xffbc28,0xd4e8f3,0xf34638,0xed793d,0x3294ec,0xff65a9];
const styles=new Map(CLASSES.map(c=>[c.weapon,c.id]));
const finishes=new Map();
export function finish(id) {
  if (!id) return null;
  if (!finishes.has(id)) {
    const item=ITEMS[id],key=(item?.fieldBase||id).split('_')[0];
    const base=metals[key]??pigment(item?.fieldTint||item?.color,null);
    if(finishes.size>=1024)finishes.delete(finishes.keys().next().value);
    finishes.set(id,finishInlay(item,base));
  }
  return finishes.get(id);
}
export function gearFor(game,cls) {
  const eq=game.equipment;
  const gear=equippedWeaponAppearance(eq,cls);
  const kit=materialKit(gear,cls,eq);
  const outfit=outfitOptions(game);
  kit.outfit=outfit.outfitClass;
  kit.costume=outfit.costume;
  kit.scarf=scarves.get(game.islandLife?.scarf);
  const enamel=outfit.weaponTint&&enamels[game.personal.finish];
  if (enamel&&gear.weaponId) {
    kit.enamel=kit.main=enamel;
    if(gear.offhandWeaponId)kit.second=enamel;
  }
  return kit;
}
export function materialKit(gear,cls,eq) {
  const {weaponId,shieldId,offhandWeaponId,dualWield}=gear;
  const type=ITEMS[weaponId]?.equip?.weaponType;
  const grip=styles.get(type)||cls;
  return {
    grip,weaponType:type,offType:ITEMS[offhandWeaponId]?.equip?.weaponType,dual:dualWield,shield:!!shieldId,armed:!!weaponId,
    main:finish(weaponId),second:finish(offhandWeaponId),guard:finish(shieldId),
    trim:finish(eq?.get('body')),cape:finish(eq?.get('cape')),helm:finish(eq?.get('head')),
  };
}
