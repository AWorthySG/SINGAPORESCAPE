// Driving uses the player's existing path, steering and wall collision. A cast
// without a target pays immediately and saves the opener for first contact.
import { combatXp } from './combat.js';

export function startVehicleRide(game, ab, target) {
  const p = game.player;
  p.vehicleRide = {
    ...ab.ride, cls: ab.cls, id: ab.id, name: ab.name, until: game.tickCount + ab.ride.ticks,
    pending: target ? null : ab, opening: target, hit: new Set(), track: [],
  };
  if (target) p.vehicleRide.hit.add(target);
}

export function endVehicleRide(game) {
  if (!game.player.vehicleRide) return;
  game.player.vehicleRide = null;
  game.bus.emit('ability');
}

export function checkVehicleRide(game) {
  const p = game.player, ride = p.vehicleRide;
  if (ride && (game.tickCount >= ride.until || !p.alive || p.hp <= 0 || game.jobClass !== ride.cls
      || game.playerStun > 0 || game.playerRoot > 0 || p.x !== p._lx || p.y !== p._ly || game.combatMode() !== 'melee')) {
    endVehicleRide(game);
  }
}

// Auto battle can turn toward another attacker, but never leave weapon
// reach, cross a hazard or go looking for a new camp while driving.
export function vehicleStep(game, target) {
  const p = game.player, ride = p.vehicleRide;
  if (!ride || !target.alive || p.isMoving || game._driving || game._dodging) return null;
  const others = game._actionNpcs(p.x, p.y, 4).filter(n => n.target === p && n.alive && n.hp > 0
    && n.attackable && !n.ally && !n.temporaryAlly && !ride.hit.has(n)
    && Math.abs(n.x - p.x) <= 4 && Math.abs(n.y - p.y) <= 4);
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  return game.classTacticalStep(target, next => {
    let score = distance(p, target) - distance(next, target);
    for (const n of others) {
      const gain = distance(p, n) - distance(next, n);
      if (gain > 0) score = Math.max(score, gain + 2);
    }
    return score;
  });
}

// Use the complete route taken this frame, including turns and corner
// slides. A fast ride can pass right through a target between two frames.
export function vehicleContacts(game) {
  const p = game.player, ride = p.vehicleRide;
  const { track, radius, hit } = ride;
  for (let i = 2; i < track.length; i += 2) {
    const ax = track[i - 2], ay = track[i - 1], dx = track[i] - ax, dy = track[i + 1] - ay;
    const length2 = dx * dx + dy * dy;
    if (length2 < 1e-12) continue;
    const reach = Math.ceil(Math.sqrt(length2) / 2 + radius + 1);
    for (const n of game._actionNpcs(ax + dx / 2, ay + dy / 2, reach)) {
      if (!n.alive || n.hp <= 0 || hit.has(n) || !n.attackable || n.ally || n.temporaryAlly) continue;
      const x = n.moving ? n.x + (n.tx - n.x) * n.progress : n.x;
      const y = n.moving ? n.y + (n.ty - n.y) * n.progress : n.y;
      const k = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / length2));
      const cx = ax + dx * k, cy = ay + dy * k;
      if (Math.hypot(x - cx, y - cy) > radius || !p._clear(cx, cy, x, y)) continue;
      // Respect the same boss protection and crowd cap as other area attacks.
      if (n !== p.target && game._aoeSpares(n)) continue;
      if (ride.pending) {
        ride.opening = n;
        game.doPlayerAttack(n);
      } else {
        hit.add(n);
        const c = game._aoeCrit(game._aoeShare(ride.damage, ride.source, n), true, ride.crit);
        const d = Math.min(n.hp, c.dmg);
        game._damageFoeFromAttack(n, d);
        game.addHitsplat(n, d, { aoe: true, tint: ride.tint, critX: c.critX });
        game.spawnHitSparks(n, ride.tint);
        for (const xp of combatXp(p.style, d)) game.skills.addXp(xp.skill, xp.xp * game.combatXpMult());
        if (!n.target) n.target = p;
        if (n.hp <= 0) game.killNpc(n);
      }
      if (p.vehicleRide !== ride) return;
    }
  }
  track.length = 0;
}
