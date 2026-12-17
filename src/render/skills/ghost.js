import { weaponTypeOf } from '../../data/classes.js';
import { canDualPair } from '../../game/equipment.js';
import { sampleActiveSkill } from '../heroanim.js';
import { strikeLead } from '../motionkit.js';
import { arenaShot, captureArenaHands } from './arenaFx.js';
import { drawFlight, rangedKind } from './flight.js';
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
    const kind = cue.strike && rangedKind(info.weapon);
    if (kind) state.volley = { kind, releases: [], rodTip: kind === 'rod_hook' ? {} : null };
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
  return frame;
}

// Read the painted hand after the ghost draws. Keep each launch in world
// coordinates so the camera and both fighters can move during flight.
export function releaseGhostShots(n, game, pose, ctx, ox, oy) {
  const cue = n.arenaGhost.motion;
  const { info, volley } = cache.get(cue);
  for (const [i, release] of volley.releases.entries()) {
    if (!release || release.shot) continue;
    const m = ctx.getTransform?.(), tip = volley.rodTip?.x != null ? volley.rodTip : release.hand;
    const sx = m?.a && tip.x != null ? ox + (tip.x - m.e) / m.a : pose.worldX;
    const sy = m?.d && tip.y != null ? oy + (tip.y - m.f) / m.d : pose.worldY - 8;
    const p = game.player.renderCenter();
    const thrown = volley.kind === 'shuriken' ? (i ? info.offhand : n.heroLook.weapon.weaponId) : null;
    release.shot = arenaShot(info.weapon, volley.kind, sx, sy, p.x, p.y - 8,
      p.x - pose.worldX, p.y - pose.worldY, cue.id, thrown, release);
    release.shot.row = pose.worldY + 12;
  }
}

// A second hand's shot can outlast the body's return to guard.
export function drawGhostShots(ctx, game, ox, oy, pj, detail, calm) {
  const volley = cache.get(game.arenaDuel?.ghost?.arenaGhost?.motion)?.volley;
  if (!volley) return;
  for (const release of volley.releases) {
    if (!release?.shot) continue;
    const { at, shot } = release;
    const t = (game.playMs - at) / shot.maxLife;
    if (t < 0 || t >= 1) continue;
    if (pj) applyRow(ctx, pj, shot.row + (shot.ey + 20 - shot.row) * t - oy);
    drawFlight(ctx, shot, t, { ox, oy, detail, calm, rodTip: volley.rodTip });
  }
  if (pj) applyScreen(ctx, pj);
}
