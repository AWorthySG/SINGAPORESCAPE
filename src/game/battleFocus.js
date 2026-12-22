import { chebyshev } from '../core/utils.js';

/** Keep an encounter bar while the player switches to its healers. */
export function bossBarOpponent(game) {
  const p = game.player, target = p.target;
  const near = game.nearbyNpcs ? game.nearbyNpcs() : game.npcs;
  const engaged = (n) => n?.alive && chebyshev(n.x, n.y, p.x, p.y) <= 16 &&
    (n.target === p || target === n || target?.mechHealer === n || n.combatLatch > 0);
  const targetBoss = target?.mechHealer || (target?.def.boss ? target : null);
  return (engaged(targetBoss) ? targetBoss : null)
    || near.find(n => engaged(n) && n.def.boss)
    || (target?.champion && engaged(target) ? target : null)
    || near.find(n => n.champion && engaged(n))
    || (target?.attackable && engaged(target) ? target : null)
    || near.find(n => n.target === p && engaged(n) && n.attackable);
}

/** The monster at Interact focus, including an explicit selection in the field. */
export function focusedFoe(game) {
  const focus = game.interactTarget;
  return focus?.kind === 'npc' && focus.ref.alive && focus.ref.attackable ? focus.ref : null;
}

/** Identify any focused monster before combat, using the same portrait. */
export function battleBarFoe(game) {
  if (!game.player.alive) return null;
  return bossBarOpponent(game) || focusedFoe(game);
}
