import { ABILITY_BY_ID } from '../../data/abilities.js';
import { CLASS_BY_ID, weaponTypeOf } from '../../data/classes.js';
import { classAttackArt } from '../../data/classAttackArt.js';
import { canDualPair } from '../../game/equipment.js';
import { drawClassAttack } from '../classAttackFx.js';
import { spellPose } from '../fxdepth.js';
import { sampleActiveSkill } from '../heroanim.js';
import { strikeLead } from '../motionkit.js';
import { arenaFlightProgress, arenaShot, arenaVolley, captureArenaHands } from './arenaFx.js';
import { drawFlight } from './flight.js';
import { applyRow, applyScreen } from '../projection.js';

// The cast cue belongs to a single exchange. Keep its hand markers and
// trail in the renderer so headless duels never have to sample a sprite.
const cache = new WeakMap();
const WINDUP_SHARE = .68;
const RECOVERY_MS = 320;

/** Sample the rival on game.playMs, the same clock as its cast cue. */
export function ghostSkillFrame(n, timeMs, calm, low) {
  const cue = n.arenaGhost?.motion, look = n.heroLook;
  if (!cue || !look || !n.alive || n.stunTicks > 0 || (cue.release == null && !n.windup)) return null;
  const lead = strikeLead(n.swingDur);
  const since = cue.release == null ? 0 : Math.max(0, timeMs - cue.release);
  if (cue.release != null && since >= lead + RECOVERY_MS) return null;

  let state = cache.get(cue);
  if (!state) {
    const { weaponId, offhandWeaponId } = look.weapon;
    const dual = canDualPair(weaponId, offhandWeaponId, look.jobClass);
    const info = { jobClass: look.jobClass, weapon: weaponTypeOf(weaponId),
      dual, offhand: dual ? offhandWeaponId : null, variant: cue.variant, strike: cue.strike, calm, low };
    // In some paired clips the far hand strikes first. Both markers must
    // stay inside the committed portion of the movement.
    const first = sampleActiveSkill(cue.id, 0, info);
    const contact = first.hits?.length ? Math.min(...first.hits) : .5;
    state = { contact, info, trace: first.trail ? { ms: RECOVERY_MS / (1 - contact) } : null };
    if (cue.strike) {
      const volley = arenaVolley(look.jobClass, info.weapon, cue.id);
      if (volley.kind) state.volley = volley;
    }
    if (CLASS_BY_ID[look.jobClass]?.style === 'magic') {
      const skill = ABILITY_BY_ID[cue.id === 'arena_guard' ? 'brace' : cue.id];
      const stage = cue.strike ? 'hit' : 'support';
      state.mark = { ...classAttackArt(look.jobClass, skill, stage, info.weapon),
        stage, key: skill?.key, size: skill?.key === 'B' ? 1.06 : .78 };
    }
    cache.set(cue, state);
  }
  const { info, contact, trace } = state;
  let u;
  if (cue.release == null) {
    // Set the feet, then slowly take up the remaining weight. No attack
    // can pass its release marker during an extended wind-up.
    const progress = Math.min(1, Math.max(0, (timeMs - cue.start) / cue.duration));
    u = WINDUP_SHARE * contact * (1 - (1 - progress) ** 2);
  } else if (since < lead) {
    // Meet the challenger’s flinch and damage number at the swing peak.
    u = contact * (WINDUP_SHARE + (1 - WINDUP_SHARE) * (since / lead) ** 2);
  } else {
    u = contact + (1 - contact) * (since - lead) / RECOVERY_MS;
  }
  info.calm = calm;
  info.low = low;
  const frame = sampleActiveSkill(cue.id, u, info);
  frame.look = { facing: n.facing, faceX: n.faceX, elevation: cue.elevation };
  frame.attackSerial = cue.variant;
  frame.trace = trace;
  if (state.volley && u >= contact) frame.launch = captureArenaHands(state.volley, frame, timeMs);
  if (state.mark && !cue.strike && u >= contact) state.mark.at ??= timeMs;
  return frame;
}

// Read the painted hand after the ghost draws. Keep each launch in world
// coordinates so the camera and both fighters can move during flight.
export function releaseGhostShots(n, game, pose, ctx, ox, oy) {
  const cue = n.arenaGhost.motion;
  const { info, volley, mark } = cache.get(cue);
  for (const [i, release] of volley.releases.entries()) {
    if (!release || release.shot) continue;
    const m = ctx.getTransform?.(), tip = volley.rodTip?.x != null ? volley.rodTip : release.hand;
    const sx = m?.a && tip.x != null ? ox + (tip.x - m.e) / m.a : pose.worldX;
    const sy = m?.d && tip.y != null ? oy + (tip.y - m.f) / m.d : pose.worldY - 8;
    const p = game.player.renderCenter();
    const thrown = volley.kind === 'shuriken' ? (i ? info.offhand : n.heroLook.weapon.weaponId) : null;
    release.shot = arenaShot(info.weapon, volley.kind, sx, sy, p.x, p.y - 8,
      p.x - pose.worldX, p.y - pose.worldY, cue.id, thrown, release);
    release.shot._launchRow = pose.worldY + 12;
    if (mark) {
      mark.at = release.at + release.shot.hitAt;
      mark.angle = Math.atan2(release.shot.ey - sy, release.shot.ex - sx);
    }
  }
}

// A second hand's shot can outlast the body's return to guard.
export function drawGhostShots(ctx, game, ox, oy, pj, detail, calm) {
  const ghost = game.arenaDuel?.ghost;
  const state = cache.get(ghost?.arenaGhost?.motion);
  if (!state?.volley && !state?.mark) return;
  const { volley, mark } = state;
  if (volley) for (const release of volley.releases) {
    if (!release?.shot) continue;
    const { at, shot } = release;
    const age = game.playMs - at;
    if (age < 0 || age >= shot.maxLife) continue;
    const t = arenaFlightProgress(shot, age);
    const pose = shot.kind === 'bolt' ? spellPose(shot, t, state.pose ||= {}) : null;
    if (pj) {
      const row = pose?.row ?? shot._launchRow + (shot.ey + 20 - shot._launchRow) * t;
      applyRow(ctx, pj, row - oy);
    }
    drawFlight(ctx, shot, t, { ox, oy, detail, calm, rodTip: volley.rodTip, pose, game });
  }
  // The hit stays where the spell landed. A ward follows its caster and
  // never sends a projectile towards the challenger.
  if (mark?.at != null && game.playMs >= mark.at && game.playMs < mark.at + 265) {
    const shot = volley?.releases[0]?.shot;
    const caster = !shot && ghost.renderCenter();
    const x = shot ? shot.ex : caster.x, y = shot ? shot.ey : caster.y - 2;
    if (pj) applyRow(ctx, pj, y + 20 - oy);
    drawClassAttack(ctx, mark, x - ox, y - oy, (game.playMs - mark.at) / 265, !detail, calm);
  }
  if (pj) applyScreen(ctx, pj);
}
