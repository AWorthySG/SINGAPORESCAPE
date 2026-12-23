// Auto Battle looks one strike ahead. A setup is worth spending a turn
// on only if the extra damage can land before the target drops.
import { EXECUTE_BELOW } from '../data/abilities.js';
import { raceOf } from '../data/races.js';
import { armourOf, weaknessOf, bossBreakMult } from './combat.js';
import { attackForecast } from './attackForecast.js';
import { previewStrike } from './worldAim.js';
import { skillCost } from './skillTiming.js';
import { takesSecondaryHit, SHORTBOW_ARROWS, SHORTBOW_ARROW_DMG, SHORTBOW_FAN_FOES, SHORTBOW_FAN_SHARE, SHORTBOW_FAN_TILES } from './volleys.js';

// Do not call _aoeSpares during planning. It records newly awakened foes.
// Convert neighbours' HP to the primary target's damage units.
function splash(game, target, move, damage) {
  const radius = move.sweep ? game.attackRange() : move.aoe || 0;
  const fan = game.weaponType() === 'shortbow' ? [] : null;
  const reach = fan ? Math.max(radius, SHORTBOW_FAN_TILES) : radius;
  if (!reach) return 0;
  const hpScale = target.def.hpScale || 1;
  const share = damage * (1 + (game.equipment.bonuses().aoe || 0) / 100);
  const origin = move.smoke || move.sweep ? game.player : target;
  let room, total = 0;
  for (const n of game._actionNpcs(origin.x, origin.y, reach)) {
    if (n === target || !n.alive || !n.attackable || n.ally || n.temporaryAlly || n.hp <= 0) continue;
    const x = n.x - origin.x, y = n.y - origin.y;
    const distance = Math.max(Math.abs(x), Math.abs(y));
    const inArea = radius && (move.smoke ? x*x + y*y <= radius*radius : distance <= radius);
    const inFan = fan && takesSecondaryHit(n) && distance <= SHORTBOW_FAN_TILES;
    if (!inArea && !inFan) continue;
    if (n.target !== game.player && !(n.townRaid && game.townRaid?.pillage)) {
      if (n.def.fixed || n.def.boss || n.champion || game._farAbove(n)) continue;
      room ??= game._autoSplashRoom();
      if (room <= 0) continue;
      room--;
    }
    const hp = n.hp * (n.def.hpScale || 1) / hpScale;
    const area = inArea ? Math.min(share, hp) : 0;
    total += area;
    if (inFan) fan.push({ distance, remaining: hp - area });
  }
  if (fan?.length) {
    // The closest two take a single side arrow per volley, even on
    // skills without a native area. Never count the same life twice.
    const side = share * SHORTBOW_FAN_SHARE / (SHORTBOW_ARROWS * SHORTBOW_ARROW_DMG);
    fan.sort((a, b) => a.distance - b.distance);
    for (const n of fan.slice(0, SHORTBOW_FAN_FOES)) total += Math.min(side, n.remaining);
  }
  return total;
}

function impact(game, target, ab, estimate) {
  const move = previewStrike(game, ab, target);
  const buff = ab.buff && !game.abilityActive(ab.id) ? ab.buff : null;
  const roll = estimate(move, buff);
  const plain = buff ? estimate(move).dmg : roll.dmg;
  let mult = 1;
  if (target.hp < target.maxHp * EXECUTE_BELOW) mult *= 1 + (move.execute || 0);
  if (move.unholy && ['undead', 'spirit', 'demon'].includes(raceOf(target.def, target.npcId))) mult *= 1 + move.unholy;
  const damage = roll.dmg * mult;
  const area = splash(game, target, move, roll.mainDmg * mult);
  const cast = game.abilityTiming(ab).castMs;
  const time = roll.motion + cast;
  // Sunder benefits the next strike. Refreshing a break that already
  // covers that strike contributes only the difference in strength.
  const old = target.sunderUntil > game.tickCount + 1 ? target.sunder : 0;
  const gain = Math.max(0, (move.sunder || 0) - (old || 0)) * bossBreakMult(target.def);
  return { ab, move, buff, plain, damage, area, time, motion: roll.motion, cost: skillCost(ab), gain };
}

/** The caller has already checked reach, SP, combat mode and auto switches.
 * Keep class setups and counters when the fight will last long enough. */
export function chooseAutoStrike(game, target, moves, priority) {
  if (moves.length < 2) return moves[0];
  const preferredKey = priority?.find(key => moves.some(a => a.key === key));
  const preferred = preferredKey && moves.find(a => a.key === preferredKey);
  if (!target.def || !target.hp || game.player.action?.npc !== target) return preferred || moves[0];
  if (preferred && game.player.hp < game.maxHp() * .5) return preferred;
  const level = game.fightLevel();
  const mode = game.combatMode();
  const estimate = attackForecast(game, {
    npc: target,
    weak: weaknessOf(target.def) === (mode === 'dance' ? 'melee' : mode),
    armour: 100 * armourOf(target.def, { champion: target.champion, fightLevel: level }),
  });
  const hp = target.hp;
  const choices = moves.map(ab => impact(game, target, ab, estimate));
  // On a short fight, a cheap kill can beat building a resource that
  // would disappear on death. A group can also justify an earlier burst.
  if (preferred && !choices.some(m => m.damage >= hp || m.area > 0)) return preferred;
  const basic = estimate(null);
  let best = null, high = -Infinity;
  for (const first of choices) {
    const direct = Math.min(hp, first.damage);
    const remaining = hp - direct;
    let follow = 0;
    if (remaining > 0) {
      // Include the next basic and the best affordable follow-up. A buff
      // attached to a strike is already active for that strike and both
      // follow-ups. A long cast delays all three.
      const buff = first.buff;
      const normal = buff ? estimate(null, buff).dmg : basic.dmg;
      const speed = 1 + (buff?.haste || 0) / (100 + game.buffMod('haste'));
      let next = 0;
      for (const second of choices) {
        if (first === second || first.cost + second.cost > game.skillPoints) continue;
        if (first.move.professionSpend && second.move.professionSpend) continue;
        const factor = buff ? estimate(second.move, buff).dmg / Math.max(1, second.plain) : 1;
        next = Math.max(next, second.damage * factor * second.motion / second.time);
      }
      follow = Math.min(remaining, (normal * speed + next) * (1 + first.gain));
    }
    // Discount the later hit because the foe can move or interrupt.
    // For equal kills, keep SP and the longer cooldown for the next fight.
    const score = (direct + first.area + .8 * follow) / first.time;
    if (score > high || (score === high && (first.cost < best.cost ||
        (first.cost === best.cost && first.ab.cd < best.ab.cd)))) {
      high = score;
      best = first;
    }
  }
  if (preferred && best && best.damage < hp && !best.area) return preferred;
  return best?.ab || preferred || moves[0];
}
