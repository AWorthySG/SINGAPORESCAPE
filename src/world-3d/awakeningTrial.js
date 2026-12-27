import { replay } from '../preview-3d/awakening/studio.js';
import { CLASS_BY_ID } from '../data/classRoster.js';
import { gearFor } from './kit.js';
import { loadedRound, isArrow } from '../game/rounds.js';
import { sampleActiveSkill } from '../render/heroanim.js';
import { arenaVolley } from '../render/skills/arenaFx.js';
import { burstSize } from '../data/rangedShots.js';

// Use the character's actual loadout for their class. A borrowed weapon
// lets a player preview all other classes without changing their character.
export function awakeningTrial(game,m,s,time,yaw,tilt,width,height) {
  const cls=s.path.cls,own=cls===game.jobClass&&game.combatMode()===s.path.style;
  if(own)s.kit??=gearFor(game,cls);
  const weapon=s.kit?.weaponType||CLASS_BY_ID[cls].weapon;
  const dual=s.kit?.dual??['rogue','corsair','pistoler','brawler','ninja','monk'].includes(cls);
  const equipped=own?game.equipment:null;
  return replay(m,s,time,yaw,tilt,width,height,(skill,id,u,variant)=>{
    const frame=sampleActiveSkill(skill.id,u,{jobClass:id,weapon,dual,variant});
    if(frame.kind!=='combat')return {frame};
    const {kind,magic}=arenaVolley(id,weapon,skill.id,own?game.player?.spell:null);
    const quiver=equipped?.ammo;
    const roundId=kind==='bullet'&&equipped?loadedRound(equipped,weapon):null;
    const ammo=kind==='arrow'&&quiver?.qty>0&&isArrow(quiver.id)?quiver.id:null;
    return {frame,shot:kind&&{kind,color:magic?.color,form:magic?.form,element:magic?.el,roundId,ammo,
      burst:burstSize(weapon,skill,dual,false)}};
  });
}
