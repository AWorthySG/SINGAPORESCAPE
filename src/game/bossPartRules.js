import { TICK_MS } from '../config.js';

// The battle card, hit resolution and field guide share the same rules.
// Indices are stable even when the boss uses different anatomy.
export const ARMOUR = 0, WEAPON = 1, SOURCE = 2;
export const PART_COSTS = [0.25, 0.20, 0.15];
export const FOLLOW_MS = 4800;
export const FOLLOW_BOOST = 1.5;
export const OPEN_BOOST = 2;
export const COUNTER_BOOST = 3;
export const PIERCE = 12;
export const BLOW_REDUCTION = 25;
export const BROKEN_PIERCE = 20;
export const DISARM_REDUCTION = 40;
export const BREACH_BONUS = 12;
export const STAGGER_TICKS = 4;

const offBalance = { name: 'Off balance', effect: '+' + BROKEN_PIERCE + '% total armour pierce and ' + STAGGER_TICKS * TICK_MS / 1000 + 's stagger',
  pierce: BROKEN_PIERCE, stagger: STAGGER_TICKS };
const breach = { name: 'Breach', effect: '+' + BREACH_BONUS + '% direct damage', damage: BREACH_BONUS };
const disarm = { name: 'Disarmed', effect: '−' + DISARM_REDUCTION + '% damage from blows in total', reduction: DISARM_REDUCTION };

export function breakPair(first, second) {
  if (first == null || second == null || first === second) return null;
  if (first === ARMOUR || second === ARMOUR) return first === WEAPON || second === WEAPON ? offBalance : breach;
  return disarm;
}


// The live hit and the gallery's preview evaluate one snapshot of the same
// conditions. Only softenBlow may spend a charge after a blow connects.
export function bonusActive(npc, plan, part) {
  return part.broken && part.bonus && part.charges !== 0 &&
    (!part.bonus.when || part.bonus.when(npc, plan.player));
}

export function partModifier(npc, plan, stat) {
  if (!plan?.count) return 0;
  let amount = 0;
  if (stat === 'pierce' && plan.parts[ARMOUR].broken) amount = plan.combo?.pierce ?? PIERCE;
  if (stat === 'reduction' && plan.parts[WEAPON].broken) amount = plan.combo?.reduction ?? BLOW_REDUCTION;
  if (stat === 'damage') amount = plan.combo?.damage || 0;
  for (const part of plan.parts) {
    if (part.bonus?.[stat] && bonusActive(npc, plan, part)) amount += part.bonus[stat];
  }
  return amount;
}
