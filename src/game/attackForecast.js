import { COMBAT_BEAT_MS } from '../config.js';
import { glyphMod } from './enchanting.js';
import { ELEMENTS } from '../data/magic.js';
import { extraStrikeBonus } from '../data/perks.js';
import { activeStrikeDamage, armourMult, ARMOUR_CAP, bossBreakMult, expectedCritMultiplier, hexStacks, hitRollMin,
  skillDamageBoost, ultimateHitScale, WEAKNESS_BONUS } from './combat.js';
import { autoAttackPower, weaponMotionMs } from './attackPace.js';
import { critNow, maxHitNow } from './statsheet.js';
import { hasStrikeMutation } from './skillMutations.js';

function rollMean(max, strong) {
  return (max + (strong ? Math.ceil(max / 2) : hitRollMin(max))) / 2;
}

// Gear, matching blessings and class bonuses come from the same functions as
// the Stats panel. A neutral dummy has no race, posture or special boss traits.
export function attackForecast(view, target) {
  // Use the encounter's own NPC. Broken parts are tracked by identity.
  const npc = target.npc;
  const hit = maxHitNow(view, { boss: target.boss, npc, rhythm: npc ? view.danceRhythm : 0 });
  const { mode, spell, arrows } = hit;
  const main = view.equipment.bonuses('main');
  const bonus = extraStrikeBonus(view.perkMods(mode).extra, main.extra);
  const magic = mode === 'magic', el = ELEMENTS[spell?.element];
  const interval = hit.beats * COMBAT_BEAT_MS;
  const power = autoAttackPower(view.rawAttackInterval(spell), view.baseAttackInterval(spell));
  const armour = Math.max(0, Math.min(ARMOUR_CAP, target.armour / 100));
  const sharedPierce = view.buffMod('pierce') + glyphMod(view, 'sunder') + (el?.pierce || 0);
  // A live max hit already includes the foe's resistance, armour,
  // weakness, mastery, part breaks and HP scale. Apply only the change
  // from extra pierce. The simulator instead supplies a neutral dummy.
  const scale = (gear, pierce = 0) => {
    if (npc && !pierce) return 1;
    const current = gear.pierce + sharedPierce;
    const after = armourMult(armour, current + pierce, target.weak);
    return npc ? after / armourMult(armour, current, target.weak)
      : after * (target.weak ? WEAKNESS_BONUS.dmg : 1);
  };
  const vulnerability = npc ? (1 + hexStacks(npc, view.tickCount) * ELEMENTS.dark.hex.per / 100)
    * (1 + (npc.sunderUntil > view.tickCount ? (npc.sunder || 0) * bossBreakMult(npc.def) : 0)) : 1;
  const dmgBuff = view.buffMod('critDmg');
  const natural = critNow(view, mode).total;
  const offChance = hit.off ? critNow(view, mode, 'off').total : 0;
  let offDmg = 0, offGap = 0;
  if (hit.off) {
    const gear = view.equipment.bonuses('off');
    const max = Math.max(1, Math.round(hit.off * scale(gear)));
    offGap = max - (view.weaponType() === 'pistol' ? 1 : hitRollMin(max));
    offDmg = rollMean(max, false) * expectedCritMultiplier(offChance, gear.critDmg + dmgBuff);
  }
  const basic = Math.max(1, Math.round(hit.max * scale(main)));
  // Reuse the same attacker snapshot across candidates. Only per-skill
  // effects change between forecasts. No hit rolls or resources are consumed.
  const activeDamage = 1 + view.buffMod('dmg');
  return (strike, buff) => {
    const boosted = natural + (buff?.crit || 0);
    const chance = strike?.crit ? Math.max(1, boosted) : boosted;
    const crit = expectedCritMultiplier(chance, main.critDmg + dmgBuff + (buff?.critDmg || 0));
    const offHits = hit.off ? (hasStrikeMutation(strike, 'crossfire') && view.weaponType() === 'pistol' ? 3 : 1) : 0;
    const baseMax = strike ? hit.max * scale(main, (strike.pierce || 0) + (buff?.pierce || 0)) * (strike.dmgMul || 1) / power
      : buff?.pierce ? hit.max * scale(main, buff.pierce) : basic;
    const chaos = el?.chaos;
    const damage = extra => {
      // A magic echo copies the final hit. Physical bonus strikes roll individually.
      const max = Math.max(1, Math.round(baseMax * ultimateHitScale(strike, extra)));
      const mean = rollMean(max, strike?.guaranteed) * (chaos ? (chaos.min + chaos.max) / 2 : 1);
      const blows = magic ? 1 : ((strike?.hits || 1) + extra) * arrows;
      const boost = strike ? skillDamageBoost(max, basic * arrows + offGap, blows, strike.guaranteed, chaos) : 0;
      const perHit = strike ? activeStrikeDamage(mean + boost, { ability: strike }) : mean;
      if (hasStrikeMutation(strike, 'execution')) {
        // The sixth shot and all later extra shots use the same capped boost.
        let burst = 0;
        for (let i = 0; i < Math.min(5, blows); i++) burst += Math.round(perHit * (1 + .16 * i));
        return (burst + Math.max(0, blows - 5) * Math.round(perHit * 1.8)) * crit;
      }
      return perHit * crit * (magic ? 1 + extra : blows);
    };
    // The skill damage floor depends on the integer number of hits. Average
    // the two possible outcomes after resolving the floor for each.
    const low = damage(bonus.guaranteed);
    const mainDamage = low + (bonus.chance ? (damage(bonus.guaranteed + 1) - low) * bonus.chance : 0);
    const count = ((magic ? 1 : strike?.hits || 1) + bonus.average) * arrows;
    const crits = count * Math.min(1, chance) + offHits * Math.min(1, offChance);
    const motion = weaponMotionMs(Math.max(strike ? 260 : 120, Math.min(300, interval * .9)), interval,
      magic || mode === 'ranged', view.weaponType() === 'rifle');
    const mult = vulnerability * (1 + (buff?.dmg || 0) / activeDamage);
    const dmg = (mainDamage + offHits * offDmg * (strike?.postRollMult ?? 1)) * mult;
    return { dmg, mainDmg: mainDamage * mult, hits: count + offHits, crits, interval, motion, chance, extra: bonus.average };
  };
}
