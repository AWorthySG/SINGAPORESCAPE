import { STICK_DEAD } from './player.js';
import { noteStep } from './battleTiming.js';

// A short physical step. It never grants invulnerability, rolls a dodge
// chance or awards Agility XP. The hazard system judges the actual landing.
export const STEP_COOLDOWN_MS = 3500;
const REACH = 2;
const SPEED = REACH / 190;

export function stepBlocked(g) {
  return !g.player.alive || g.playerRoot > 0 || g.playerStun > 0 || g.casting ||
    g.arenaDuel || g.pvpScene || g.story?.scene || g.ui?.modal || g.photoMode || g.backgroundProgress ||
    (g.player.action && g.player.action.type !== 'attack');
}

// The preview and the actual step use the same sweep. Recompute on release
// because the player can keep moving and the world can change underfoot.
export function planQuickStep(g, drag = null) {
  const p = g.player;
  if (stepBlocked(g)) return g.casting ? 'Casting' : 'Blocked';
  if (g.playMs < p.stepReadyAt || p.quickStep) return 'Wait';
  const foe = g._classAbilityTarget() || g.nearbyNpcs().find(n => n.alive && n.target === p);
  const hazard = !foe && g.hazards?.find(h => Math.abs(h.cx - p.x) <= h.r + 1 && Math.abs(h.cy - p.y) <= h.r + 1);
  if (!foe && !hazard && !g.waves?.active) return 'No foe';
  let { x, y } = drag || g.moveInput;
  if (!drag && Math.hypot(x, y) < STICK_DEAD) {
    x = foe ? p.fx - foe.x : hazard ? p.fx - hazard.cx : 0;
    y = foe ? p.fy - foe.y : hazard ? p.fy - hazard.cy : 0;
    if (!x && !y) { x = -p.facing.dx; y = -p.facing.dy; }
  }
  const length = Math.hypot(x, y);
  if (!Number.isFinite(length) || !length) return 'Aim';
  x /= length; y /= length;
  // Use the same swept footprint as walking, including intermediate ledges
  // and corners. Allow a shorter step up to an obstacle, never past it.
  let remaining = REACH;
  while (remaining >= .5 && !p._clear(p.fx, p.fy, p.fx + x * remaining, p.fy + y * remaining)) remaining -= .25;
  if (remaining < .5) return 'Blocked';
  return { x, y, remaining };
}

/** Return a short button hint on failure. Only a valid step spends time. */
export function startQuickStep(g, drag = null) {
  const step = planQuickStep(g, drag);
  if (typeof step === 'string') return step;
  const p = g.player;
  noteStep(g);
  g._stopAutoBattleForMove(true, true);
  p.stopNow();
  p.quickStep = { ...step, speed: Math.max(SPEED, p.speed()) };
  p.moving = true;
  p.stepReadyAt = g.playMs + STEP_COOLDOWN_MS;
  // Let the player stay clear through an incoming hit before a melee
  // chase resumes. A fresh attack selection overrides this pause.
  if (p.action) p.action.stepHoldUntil = g.playMs + 800;
  g.bus.emit('sfx', 'ability:dodge');
  return null;
}
