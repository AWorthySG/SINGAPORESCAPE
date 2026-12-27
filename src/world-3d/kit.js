import { patternFor, overpaint } from './items/patterns.js';
import { outfitOptions, OUTFITS } from '../game/personal.js';
import { PATTERNS } from '../data/islandlife.js';
import { ITEMS } from '../data/items.js';
import { equippedWeaponAppearance } from '../game/appearance.js';
import { CLASSES } from '../data/classRoster.js';
import { pigment } from './groves.js';

// Retain the cut of each class's outfit. Use the material of each hand for
// the blade or fittings, and the armour's metal for the shoulder plates.
const scarves=new Map(PATTERNS.map(p=>[p.id,[...p.colours.map(c=>pigment(c)),p.art||p.id]]));
// Same order as the wardrobe's original finish, five dyes and three Games medals.
const enamels=[null,0x2cca99,0xb95af8,0xffbc28,0xd4e8f3,0xf34638,0xed793d,0x3294ec,0xff65a9];
const styles=new Map(CLASSES.map(c=>[c.weapon,c.id]));
styles.set('fan','dancer');
styles.set('monk_gloves','monk');
export function finish(id) {
  return patternFor(id)?.c??pigment(ITEMS[id]?.color,null);
}
export function gearFor(game,cls) {
  const eq=game.equipment;
  const gear=equippedWeaponAppearance(eq,cls);
  const kit=materialKit(gear,cls,eq);
  const outfit=outfitOptions(game);
  return finishKit(gear,kit,outfit.costume,outfit.weaponTint?game.personal.finish:0,game.islandLife?.scarf);
}
export function finishKit(gear,kit,costume,finishIndex,scarf) {
  kit.outfit=OUTFITS[costume]?.[1];
  kit.costume=costume;
  kit.scarf=scarves.get(scarf);
  const enamel=enamels[finishIndex];
  if (enamel&&gear.weaponId) {
    kit.enamel=kit.main=enamel;
    kit.pattern=overpaint(kit.pattern,enamel);
    if(gear.offhandWeaponId){
      kit.second=enamel;
      kit.otherPattern=overpaint(kit.otherPattern,enamel);
    }
  }
  return kit;
}
export function materialKit(gear,cls,eq) {
  const {weaponId,shieldId,offhandWeaponId,dualWield}=gear;
  const type=ITEMS[weaponId]?.equip?.weaponType;
  const grip=styles.get(type)||cls;
  const auxiliary=patternFor(shieldId||(!offhandWeaponId&&eq?.get('shield')));
  const hasShield=!!(shieldId&&auxiliary&&!auxiliary.tome&&!auxiliary.box&&!auxiliary.quiver);
  return {
    grip,weaponType:type,offType:ITEMS[offhandWeaponId]?.equip?.weaponType,dual:dualWield??!!offhandWeaponId,shield:hasShield,armed:!!weaponId,
    main:finish(weaponId),second:finish(offhandWeaponId),guard:finish(shieldId),
    pattern:patternFor(weaponId),otherPattern:patternFor(offhandWeaponId),
    guardPattern:auxiliary,
    mail:patternFor(eq?.get('body')),helmPattern:patternFor(eq?.get('head')),
    cloak:patternFor(eq?.get('cape')),bracers:patternFor(eq?.get('hands')),
    footwear:patternFor(eq?.get('feet')),greaves:patternFor(eq?.get('legs')),
    pendant:patternFor(eq?.get('amulet')),signet:patternFor(eq?.get('ring')),
    trim:finish(eq?.get('body')),cape:finish(eq?.get('cape')),helm:finish(eq?.get('head')),
  };
}
