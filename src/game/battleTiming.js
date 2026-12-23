// Only a direct input arms a reaction. All deadlines use simulation time.
// A counter adds power to the next real blow, preserving the normal hand,
// ammo, skill and attack-recovery rules, including when a skill is queued.
import { TICK_MS } from '../config.js';
import { classAccent } from '../data/classColours.js';
import { inHazard, mechAbilityUsed, MECH_RANGE } from './bossmech.js';
import { staggerFoe } from './combat.js';

export const PERFECT_MS = 480;
export const PARRY_MS = 560;
export const COUNTER_MS = 2100;
export const ARMED_COUNTER_MS = 3500;
const MELEE_COUNTER = 1.7;
const RANGED_COUNTER = 1.6;

// The same deadlines drive input, the on-screen bar and the practice drill.
export function reactionWindow(kind) {
  if (kind === 'guard') return PARRY_MS;
  if (kind === 'counter') return COUNTER_MS;
  return PERFECT_MS;
}

export const DODGE_COUNTER_MS = 240;
export const DODGE_SLOW_TICKS = 4;
const GUARD_MS = 3000;
const answerable = g => g.player?.alive && g.jobClass && !g.backgroundProgress && !g.skipPresentation &&
  !g.arenaDuel && !g.pvpScene && !g.story?.scene && !g.playerStun && !g.photoMode;
const active = (g, foe) => foe?.alive && foe.target === g.player && !foe.ally && !foe.arenaGhost;
const adjacent = (g, foe) => active(g, foe) && Math.max(Math.abs(foe.x - g.player.x), Math.abs(foe.y - g.player.y)) <= 1;
function incoming(g, n) {
  if (!adjacent(g, n) || n.attackCooldown > 1 || n.groundMoveUntil > g.tickCount + 1) return false;
  // A wind-up takes the place of a normal swing. Prompt on the actual
  // strike, not the tick when the monster is about to start charging.
  const every = n.champion ? 3 : n.heavyEvery;
  if (!n.windup && every > 0 && n.heavyCount + 1 >= every) return false;
  return !n.def?.boss || !(n.aoeCooldown <= 1 || n.mech?.type === 'cast');
}

export function reactionStyle(g) {
  if (g.jobClass === 'bus_captain') return ['Brake', 'Ram', MELEE_COUNTER];
  if (g.jobClass === 'grab_driver') return ['Veer', 'Overtake', MELEE_COUNTER];
  if (g.jobClass === 'delivery_rider') return ['Swerve', 'Sling', MELEE_COUNTER];
  if (g.jobClass === 'samurai') return ['Deflect', 'Riposte', MELEE_COUNTER];
  if (g.jobClass === 'sniper') return ['Slip', 'Re-aim', RANGED_COUNTER];
  if (g.jobClass === 'pistoler') return ['Weave', 'Return fire', RANGED_COUNTER];
  switch (g.combatMode()) {
    case 'magic': return ['Ward', 'Rebound', RANGED_COUNTER];
    case 'ranged': return ['Slip', 'Return fire', RANGED_COUNTER];
    case 'dance': return ['Turn', 'Encore', RANGED_COUNTER];
    default: return ['Parry', 'Counter', MELEE_COUNTER];
  }
}

function foeDue(g) {
  const p = g.player;
  if (incoming(g, p.target)) return p.target;
  return (g._actionNpcs?.(p.x, p.y, 1) || []).find(n => incoming(g, n));
}

// Read when the tick changes and again on input. A ground marker has to
// be dodged physically, standing in it with a sword up never clears it.
export function reactionCue(g) {
  if (!answerable(g) || g.casting) return null;
  const p = g.player, now = g.playMs, c = g.counterOffer;
  if (c && c.until > now && c.cls === g.jobClass && c.foe.alive) {
    return { kind: 'counter', foe: c.foe, label: reactionStyle(g)[1], left: c.until - now };
  }
  if (g.guardReadyAt > now || p.quickStep) return null;
  for (const foe of g._mechActive || []) {
    const m = foe.mech;
    if (active(g, foe) && m?.type === 'cast' && m.until === g.tickCount + 1 &&
        Math.max(Math.abs(foe.x - p.x), Math.abs(foe.y - p.y)) <= MECH_RANGE) {
      return { kind: 'interrupt', foe, label: 'Interrupt', left: TICK_MS - g.tickAcc };
    }
  }
  const foe = foeDue(g);
  if (foe) return { kind: 'guard', foe, label: reactionStyle(g)[0], left: TICK_MS - g.tickAcc };
  return null;
}

function flash(g, at, text, sound, bright = false) {
  const paint = classAccent(g.jobClass);
  const color = paint?.light || '#fff5aa';
  g.addHitsplat?.(at, 0, { text, tint: color, noMerge: true });
  g.bus.emit('sfx', sound);
  g.spawnSparkle?.(at, color, bright ? 15 : 7);
  const c = at.renderCenter?.();
  if (!c || !g.effects || g.reduceMotion) return;
  for (let i = 0; i < (bright ? 2 : 1); i++) {
    const life = 360 + 160 * i;
    g.effects.push({ type: 'ring', x: c.x, y: c.y - 8, r0: 4, r1: 32 + i * 25, life, maxLife: life,
      color: i ? '#ffcb55' : paint?.colour || color });
  }
}

export function react(g) {
  if (g.ui?.modal) return false;
  const cue = reactionCue(g);
  if (!cue || cue.left <= 0) return false;
  const { foe, kind } = cue, now = g.playMs;
  if (kind === 'counter') {
    g.counterOffer = null;
    g.armedCounter = { foe, cls: g.jobClass, until: now + ARMED_COUNTER_MS };
    if (foe.def?.boss || foe.champion) g.bus.emit('boss-parts');
    if (g.player.target !== foe) g.attackNpc(foe);
    g.msg('Counter armed against ' + foe.name + ' for ' + ARMED_COUNTER_MS / 1000 + 's.', 'combat');
    return true;
  }
  if (cue.left > reactionWindow(kind)) return false;
  g.guardReadyAt = now + GUARD_MS;
  if (kind === 'interrupt') {
    mechAbilityUsed(g, foe);
    flash(g, g.player, 'Cast broken!', 'ability:interrupt');
  } else {
    g.timedGuard = { foe, cls: g.jobClass, tick: g.tickCount + 1 };
    flash(g, g.player, cue.label, 'ability:block');
  }
  return true;
}

export function catchBlow(g, foe) {
  const guard = g.timedGuard;
  if (!guard || guard.foe !== foe || guard.cls !== g.jobClass || guard.tick !== g.tickCount || !answerable(g)) return false;
  g.timedGuard = null;
  const recovery = Math.max(2, (foe.def?.attackSpeed || 4) - 2);
  staggerFoe(foe, recovery + 2);
  g.counterOffer = { foe, cls: g.jobClass, until: g.playMs + COUNTER_MS };
  flash(g, foe, 'Staggered!', 'ability:block');
  g.bus.emit('reaction');
  return true;
}

export function counterDamage(g, foe, damage) {
  const c = g.armedCounter;
  if (!c || c.foe !== foe || c.cls !== g.jobClass || c.until <= g.playMs || !answerable(g)) return damage;
  g.armedCounter = null;
  if (foe.def?.boss || foe.champion) g.bus.emit('boss-parts');
  const [, label, mult] = reactionStyle(g);
  flash(g, foe, label + ' ×' + mult, 'ability:interrupt', true);
  return Math.max(1, Math.round(damage * mult));
}

// Remember only a blow that was actually threatening the player at release.
// Walking after the fact, travelling across the map or auto-dodging does
// not count. The game still tests the actual tile when the attack lands.
export function noteStep(g) {
  const left = TICK_MS - g.tickAcc;
  if (!answerable(g) || !(left > 0 && left <= PERFECT_MS) || g.timedGuard?.tick > g.tickCount) return;
  const p = g.player, tick = g.tickCount + 1;
  // Include neighbouring markers too. A step from one red square into
  // another firing at the same time must not grant a counter.
  const danger = g.hazards?.filter(h => h.fireTick === tick && h.npc?.alive) || [];
  const foe = foeDue(g);
  if (foe || danger.some(h => inHazard(h, p.x, p.y))) {
    g.timedStep = { foe, danger, tick, x: p.x, y: p.y, late: left <= DODGE_COUNTER_MS };
  }
}

export function finishResponseTick(g) {
  const now = g.playMs;
  if (g.timedGuard?.tick <= g.tickCount) g.timedGuard = null;
  if (g.counterOffer?.until <= now || g.counterOffer?.foe.alive === false) g.counterOffer = null;
  if (g.armedCounter?.until <= now || g.armedCounter?.foe.alive === false) g.armedCounter = null;
  const s = g.timedStep;
  if (!s || s.tick > g.tickCount) return;
  g.timedStep = null;
  if (!answerable(g) || s.tick !== g.tickCount) return;
  const p = g.player, delta = Math.max(Math.abs(p.x - s.x), Math.abs(p.y - s.y));
  if (!delta || delta > 3) return;
  if (s.danger.some(h => h.npc.alive && inHazard(h, p.x, p.y))) return;
  const escaped = active(g, s.foe) && !adjacent(g, s.foe);
  const foe = escaped ? s.foe : s.danger.find(h => h.npc.alive && inHazard(h, s.x, s.y))?.npc;
  if (!foe) return;
  g.stackBuffs.perfectDodge = { id: 'perfectDodge', name: 'Perfect dodge', until: g.tickCount + 5, crit: 0.15 };
  flash(g, p, s.late ? 'Last-second dodge!' : 'Perfect dodge!', 'ability:dodge', s.late);
  // The player must still tap the counter and land a blow on the foe
  // they evaded. Don't redirect an already-committed parry counter.
  if (s.late && !foe.ally && !foe.arenaGhost) {
    g._slowFoe?.(foe, DODGE_SLOW_TICKS);
    if (!g.armedCounter && !g.counterOffer) {
      g.counterOffer = { foe, cls: g.jobClass, until: now + COUNTER_MS };
      g.bus.emit('reaction');
    }
  }
  g.bus.emit('ability');
}

// The final skill must satisfy its own class-specific branch AND fire in
// the first two seconds. Give a short follow-through, without another hit.
export function perfectFinish(g, skill) {
  if (!answerable(g) || !g.stackBuffs) return;
  const mode = g.combatMode();
  const reward = mode === 'magic' ? { pierce: 15 } : mode === 'ranged' ? { crit: .12 } :
    mode === 'dance' ? { haste: 20 } : { dmg: .12 };
  g.stackBuffs.perfectFinish = { id: 'perfectFinish', name: 'Perfect finish', until: g.tickCount + 6, ...reward };
  flash(g, g.player, 'Perfect!', 'ability:interrupt', true);
  g.msg('Perfect ' + skill + ' · ' + (reward.pierce ? '+15% armour pierce' : reward.crit ? '+12% crit chance' :
    reward.haste ? '+20% attack speed' : '+12% damage') + ' for 3.6s.', 'combat');
}

export function clearResponses(g) {
  g.counterOffer = g.armedCounter = g.timedGuard = g.timedStep = null;
  delete g.stackBuffs.perfectDodge;
  delete g.stackBuffs.perfectFinish;
}
