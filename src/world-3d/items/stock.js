// Small pieces live at their true local origin while they are being built.
// replica normalises them once, for a drop and for the interactive turntable.
import {tackleForItem} from '../../data/fishingWaters.js';
import {collection} from './collections.js';
import {MONSOON_RELICS} from '../../data/monsoonRelics.js';
import {monsoonRelic} from './relics.js';
import {carved,woodenBird,souvenir} from './carvings.js';
import {chartType,casket,scroll} from './treasure.js';
import {excavated,antiquity} from './antiquities.js';
import {campGoods,campItem} from './camp.js';
import {pinnacle,highTier} from './pinnacle.js';
import {light} from '../winter/lights.js';
import {dessert} from '../winter/bakery.js';
import {folded} from '../winter/paper.js';
import {parcel} from '../winter/parcels.js';
import {ornament} from '../winter/ornaments.js';
import {fromPantry,pantry} from '../kitchen/pantry.js';
import {sweet,hasSweet} from '../kitchen/sweets.js';
import {isBrew,drinkWare} from '../kitchen/teahouse.js';
import {grilled,joint,grill} from '../kitchen/grill.js';
import {hasCatchModel} from '../../preview-3d/models/catches.js';
import {tone,shade,bead,pearl,gold} from './materials.js';
import {ingot,ore,jewel,crystal,tablet,ash} from './stone.js';
import {bark,timber,plankStack,resin} from './timber.js';
import {diveGear} from './diving.js';
import {toolArt} from './tools.js';
import {lureArt,baitArt} from './lures.js';
import {collected,collectible} from './collectibles.js';
import {findArt} from './finds.js';
import {wildItem} from './wilds.js';
import {coral,glassPieces,beads,shell,weed} from './shore.js';
import {harvest,harvested} from './harvest.js';
import {reclaimed} from './recoveries.js';
import {pottery,ceramic} from './pottery.js';
import {paperCraft} from './folds.js';
import {sheet,fibre,paperKind} from './paper.js';
import {bottled,bottle} from './apothecary.js';
import {durian} from './durian.js';
import {seeds} from './botany.js';
import {rune,seal} from './sigils.js';
import {gadgetArt} from './machines.js';
import {nails,components,fieldBox} from './workshop.js';

const cuts={ruby:[8,1],diamond:[12,1],emerald:[6,.813],sapphire:[9,.838],raw_jade:[7,.907]};
const supplyKinds=new Map();
function kind(id,item){
  if(!item||item.equip||item.roundKind||item.tags?.includes('ammo')||id.startsWith('raw_')&&hasCatchModel(id))return '';
  const piece=collectible(id,item);
  if(piece)return piece;
  if(Object.hasOwn(MONSOON_RELICS,id))return 'bossrelic';
  if(chartType(id))return chartType(id);
  if(pinnacle(id))return 'pinnacle';
  if(campGoods(id))return 'camp';
  if(excavated(id))return 'antique';
  if(carved(id))return 'carved';
  if(id==='bamboo_decoy')return 'decoy';
  if(item.parade)return 'bulb';
  if(item.christmasGift)return 'gift';
  if(item.christmas && collection(id)?.role==='treat')return 'dessert';
  if(item.christmas && collection(id)?.role==='paper')return 'card';
  if(item.christmas && collection(id)?.role==='ornament')return 'ornament';
  if(bottled(id,item))return 'bottle';
  if(hasSweet(id))return 'sweet';
  if(isBrew(id,item))return 'brew';
  if(grilled(id))return 'catchmeal';
  if(/^(raw_chicken|raw_quail|raw_venison|raw_boar_meat|venison|boar_steak|crunchy_drumstick|cooked_chicken|honey_glazed_chicken)$/.test(id))return 'joint';
  if(item.glyph||item.charm)return 'seal';
  if(item.tags?.includes('rune'))return 'rune';
  if(item.tags?.includes('ash'))return 'ash';
  if(id==='brick')return 'tile';
  if(id==='arcane_shard'||id==='rune_essence')return 'crystal';
  if(item.gadget)return 'gadget';
  if(id==='repair_kit')return 'repair';
  if(id.endsWith('_nails'))return 'nails';
  if(id.endsWith('_cogs')||item.tags?.includes('parts'))return 'parts';
  if(item.tool)return item.tool==='divegear'?'dive':'tool';
  if(tackleForItem(id))return item.tags?.includes('bait')?'bait':'lure';
  if(id==='rescue_durian'||(item.tags?.includes('crop')&&id.endsWith('durian')))return 'durian';
  if(ceramic(id))return 'pottery';
  const paper=paperKind(id);
  if(paper)return paper;
  if(harvested(id))return 'harvest';
  if(fromPantry(id))return 'pantry';
  if(id==='bread'||item.tags?.includes('rescued'))return 'reclaimed';
  if(item.tags?.includes('field_find'))return 'find';
  if(item.tags?.some(tag=>tag==='bone'||tag==='hide')||
    /^(feather|egg|duck_egg|boar_tusk|hornbill_casque|qilin_mane|pangolin_scales|colugo_fur|tiger_whisker|garuda_plume|naga_scale|sunbird_feather|wool|angora_wool|cloud_fleece|peacock_feather|phoenix_down|simurgh_pinions|argus_plume|siak_plume|stork_plume)$/.test(id))return 'wild';
  if(item.tags?.includes('seed'))return 'seed';
  if(['seashell','oyster_shell','cowrie_shell','mother_of_pearl','abyssal_nacre','moon_shell','abalone_shell','eternal_conch','empyrean_nacre'].includes(id))return 'shell';
  if(['seed_pearl','lustrous_pearl','golden_pearl','perfect_pearl'].includes(id))return 'beads';
  if(['sea_glass','star_glass','prism_glass','penyengat_sea_glass'].includes(id))return 'glass';
  if(['sea_lettuce','sea_grapes','kombu_frond'].includes(id))return 'weed';
  if(id==='coral_fragment'||id.endsWith('_coral'))return 'coral';
  if(id==='coins')return 'coins';
  if(id.endsWith('_bar'))return 'bar';
  if(id.endsWith('_ore')||['coal','jonker_cassiterite','barelang_malachite','shale','quartzite','granite','limestone','sandstone','laterite','jasper_nodule','rhodonite_chunk'].includes(id))return 'ore';
  if(Object.hasOwn(cuts,id))return 'cut';
  if(id.startsWith('rough_')||['sea_sapphire','quartz','obsidian_shard','celestial_crystal','azurite_cluster','fluorite_prism'].includes(id))return 'crystal';
  if(/(^|_)(kaolin|clay)$/.test(id))return 'tile';
  if(id==='pearl')return 'pearl';
  if(id==='fine_ash'||id==='glaze_ash'||id.endsWith('_ashes'))return 'ash';
  if(id==='plank'||id.endsWith('_plank'))return 'board';
  if(['bamboo','drift_bamboo','eternal_heartwood','mulberry_log','logs'].includes(id)||id.endsWith('_logs'))return 'log';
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
    case 'dish':case 'kite':case 'orchid':case 'furniture':case 'relic':return collected(m,id,item,kind);
    case 'bossrelic':return monsoonRelic(m,id);
    case 'scroll':return scroll(m,id);
    case 'casket':return casket(m,id);
    case 'pinnacle':return highTier(m,id);
    case 'camp':return campItem(m,id);
    case 'antique':return antiquity(m,id);
    case 'carved':return souvenir(m,id);
    case 'decoy':return woodenBird(m,true);
    case 'bulb':return light(m,id);
    case 'dessert':return dessert(m,collection(id));
    case 'card':return folded(m,collection(id));
    case 'gift':return parcel(m,collection(id));
    case 'ornament':return ornament(m,collection(id));
    case 'seal':return seal(m,item.glyph||item.charm);
    case 'bottle':return bottle(m,id,item);
    case 'pantry':return pantry(m,id);
    case 'sweet':return sweet(m,id);
    case 'brew':return drinkWare(m,id,item);
    case 'catchmeal':return grill(m,id,item);
    case 'joint':return joint(m,id);
    case 'reclaimed':return reclaimed(m,id);
    case 'pottery':return pottery(m,id);
    case 'fold':return paperCraft(m,id);
    case 'sheet':return sheet(m,id);
    case 'thread':return fibre(m,id,item);
    case 'harvest':return harvest(m,id);
    case 'durian':return durian(m,id);
    case 'rune':return rune(m,id);
    case 'gadget':return gadgetArt(m,item.gadget,.751);
    case 'parts':return components(m,id);
    case 'nails':return nails(m,id);
    case 'repair':return fieldBox(m,0xc55045);
    case 'find':return findArt(m,id);
    case 'wild':return wildItem(m,id);
    case 'seed':return seeds(m,id,c,true);
    case 'shell':return shell(m,id);
    case 'beads':return beads(m,id);
    case 'glass':return glassPieces(m,id,c);
    case 'weed':return weed(m,id);
    case 'coral':return coral(m,id);
    case 'dive':return diveGear(m,id);
    case 'tool':return toolArt(m,id,item);
    case 'lure':return lureArt(m,tackleForItem(id),damage);
    case 'bait':return baitArt(m,id);
    case 'ore':return ore(m,id,c);
    case 'bar':return ingot(m,c);
    case 'cut':return jewel(m,c,...cuts[id]);
    case 'crystal':return crystal(m,id,id==='rune_essence'?0xbc87ee:c);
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
