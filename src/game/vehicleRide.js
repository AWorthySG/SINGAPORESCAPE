// A steering ram is a normal attack. Only touch enemies already fighting
// this driver, so travelling to a shop or gathering spot cannot start a fight.
// The rider deals damage with the bag, never by passing through a monster.
export function steeringRam(game, fromX, fromY) {
  const p = game.player;
  if (!p.stick || !p.autoRetaliate || !p.alive || game.playerStun > 0 || game.playerRoot > 0
      || p.attackCooldown > 1e-9 || game._retreatingFromAutoBattle || game._fleeing
      || game.casting || game._attackMotion || game.armedAbility || game._strikeAb || game.queuedAbility || game.specArmed) return;
  if (p.action && p.action.type !== 'attack') return;
  const selected = p.action?.npc, range = game.attackRange();
  // Let the selected enemy take priority whenever the driver can reach it.
  if (selected?.alive && Math.max(Math.abs(selected.x - p.x), Math.abs(selected.y - p.y)) <= range) return;
  const dx = p.fx - fromX, dy = p.fy - fromY;
  const length = Math.hypot(dx, dy);
  if (length < 1e-6) return;
  let nearest = null, first = Infinity;
  // Sweep only the portion still in melee range. A slow frame or a warp
  // must never land a remote hit or let one input bypass weapon recovery.
  for (const n of game._actionNpcs(p.x, p.y, 3)) {
    if (n.target !== p || !n.alive || n.hp <= 0 || !n.attackable || n.ally || n.temporaryAlly) continue;
    if (Math.max(Math.abs(n.x - p.x), Math.abs(n.y - p.y)) > range) continue;
    const x = n.moving ? n.x + (n.tx - n.x) * n.progress : n.x;
    const y = n.moving ? n.y + (n.ty - n.y) * n.progress : n.y;
    const along = ((x - fromX) * dx + (y - fromY) * dy) / length;
    if (along <= 0 || along >= first || along > length + 1.2) continue;
    if (Math.abs((x - fromX) * dy - (y - fromY) * dx) > length * .8 || !p._clear(p.fx, p.fy, x, y)) continue;
    first = along;
    nearest = n;
  }
  if (nearest) game.doPlayerAttack(nearest);
}
