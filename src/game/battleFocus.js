import { chebyshev } from '../core/utils.js';

/** Keep an encounter bar while the player switches to its healers. */
export function bossBarOpponent(game) {
  const p = game.player, target = p.target;
  const near = game.nearbyNpcs ? game.nearbyNpcs() : game.npcs;
  // A healer can remain selected for the frame its boss disappears. Let
  // the next actual attacker take the strip as soon as the encounter ends.
  const engaged = (n) => n?.alive && (!n.mechHealer || n.mechHealer.alive) && chebyshev(n.x, n.y, p.x, p.y) <= 16 &&
    (n.target === p || target === n || target?.mechHealer === n || n.combatLatch > 0);
  const targetBoss = target?.mechHealer || (target?.def.boss ? target : null);
  return (engaged(targetBoss) ? targetBoss : null)
    || near.find(n => engaged(n) && n.def.boss)
    || (target?.attackable && engaged(target) ? target : null)
    || near.find(n => n.target === p && engaged(n) && (n.attackable ?? n.champion));
}

/** The monster at Interact focus, including an explicit selection in the field. */
export function focusedFoe(game) {
  const focus = game.interactTarget;
  return focus?.kind === 'npc' && focus.ref.alive && focus.ref.attackable ? focus.ref : null;
}

/** Identify any focused monster before combat, using the same portrait. */
export function battleBarFoe(game, guiding = false) {
  if (!game.player.alive) return null;
  const engaged = bossBarOpponent(game);
  if (engaged) return engaged;
  const nearby = focusedFoe(game);
  // A passive animal within Interact range shouldn't cover a new player's
  // next step. Keep deliberate selections and every real encounter intact.
  if (guiding && nearby && game.worldSelection?.ref !== nearby && game.player.action?.npc !== nearby
      && !nearby.def?.boss && !nearby.champion && !nearby.windup && !nearby.combatLatch
      && !game.autoBattle && !game._inCombat?.()) return null;
  return nearby;
}
