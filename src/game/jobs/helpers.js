// Use the ordinary resource, life and buff paths, even for rewards that
// arrive between the original cast and its follow-up.
import { chebyshev } from '../../core/utils.js';
import { grantProfessionPoints } from '../professionCombat.js';

export function gain({ game, target }, n) {
  if (game.player.alive) grantProfessionPoints(game, target, n);
}

export function heal({ game }, share) {
  const p = game.player, max = game.maxHp();
  if (!p.alive || p.hp >= max || !(share > 0)) return;
  const hp = Math.min(max - p.hp, Math.max(1, Math.round(max * share)));
  p.hp += hp;
  game.spawnSparkle?.(p, '#7fff8f', 5);
  game.bus.emit('hp');
}

export function cue({ game, target }, text) {
  if (game.backgroundProgress || game.skipPresentation) return;
  game.addHitsplat?.(target || game.player, 0, { text });
}

export function buff({ game, now }, id, name, ticks, mods) {
  const key = 'job_' + game.jobClass + '_' + id;
  game.stackBuffs[key] = { ...mods, id: key, name, until: now + ticks };
  game.bus.emit('ability');
}

// Preview potential extra targets. The actual splash resolver enforces the
// crowd limit. Calling _aoeSpares here would reserve aggro just by looking.
export function crowd({ game, target }, radius) {
  if (!target) return 0;
  let count = 0;
  for (const n of game.nearbyNpcs()) {
    if (n === target || !n.alive || n.hp <= 0 || !n.attackable || n.ally || n.temporaryAlly) continue;
    if (chebyshev(n.x, n.y, target.x, target.y) > radius) continue;
    if (n.target !== game.player && (n.def.fixed || n.def.boss || n.champion || game._farAbove(n))) continue;
    count++;
  }
  return count;
}
