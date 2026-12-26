import {bestTool} from '../../game/tools.js';
import {lureCondition} from '../../game/lureWear.js';
import {TACKLE} from '../../data/fishingWaters.js';
import {itemShape} from '../replica.js';
import {tone} from './materials.js';

// The tool in hand follows the gameplay selection, even when a higher
// support tier contributes a bonus to a different tool on a fishing trip.
const jobs={mine:'pickaxe',woodcut:'axe',excavate:'trowel',dive:'divegear',dive_surface:'divegear'};
const fishing={rod:'rod',net:'net',cage:'lobster_pot',harpoon:'harpoon'};
const finishes={divegear:0x2496ba,net:0xd18b59,lobster_pot:0x96603e,harpoon:0x9cb3bc,rod:0xcd8746};
export function workingGear(game,work,prop) {
  if(!work)return;
  const tag=jobs[work]||(work.startsWith('fish_')&&fishing[work.split('_')[1]]);
  if(!tag)return;
  const id=bestTool(game,tag)||prop;
  const gear={id,colour:id?tone(id,finishes[tag]??0xc57b40):undefined};
  if(tag==='rod'){
    const key=game.fishingTackle||'grub',rig=TACKLE[key];
    if(rig?.itemId&&game.inventory.count(rig.itemId)){
      const damage=lureCondition(game,key)?.grade||0;
      gear.hook=itemShape(rig.itemId,damage);
    }
  }
  return gear;
}
