import { bossAnatomy } from '../data/bossAnatomy.js';
import { bossPartBonuses } from '../data/bossPartBonuses.js';
import { supplyAtLevel } from '../data/dropEquipment.js';
import { lootTier, rewardLevel } from '../data/combatDrops.js';
import { PART_COSTS, PIERCE, BLOW_REDUCTION } from './bossPartRules.js';

// A gallery or bestiary visit must never touch a live target's break plan.
// Resolve the same material substitution and bonus without creating a fight.
export function partInfo(id,def,maxHp=def.maxHp) {
  const body = bossAnatomy(id, def);
  const bonuses = bossPartBonuses(id, def);
  const boss = !!def.boss;
  const tier = lootTier(rewardLevel(def), boss);
  const signature = boss && (def.ability || def.mechanic);
  const block = def.summit ? 'Block next signature attack'
    : signature ? 'Block next ' + (def.ability?.name || def.mechanic || 'special')
    : boss ? 'Block next blow' : 'Block next heavy blow';
  const effects = ['+' + PIERCE + '% armour pierce', '−' + BLOW_REDUCTION + '% damage from blows', block];
  const parts = PART_COSTS.map((fraction, i) => {
    const material = body[2 * i + 1];
    const item = supplyAtLevel(material, tier) || 'bones';
    const bonus = bonuses?.[i];
    return { name: body[2 * i], item, effect: effects[i], bonus, charges: bonus?.charges,
      fraction, need: Math.ceil(maxHp * fraction), damage: 0, broken: false };
  });
  return { parts, boss, signature: !!signature, limit: boss ? 2 : 1 };
}
