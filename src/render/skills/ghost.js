import { weaponTypeOf } from '../../data/classes.js';
import { canDualPair } from '../../game/equipment.js';
import { sampleActiveSkill } from '../heroanim.js';
import { strikeLead } from '../motionkit.js';
import { arenaRifleRound } from './arenaFx.js';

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
  if (info.weapon === 'rifle' && cue.strike && u >= contact) {
    frame.rifle = state.rifle ??= { main: { want: cue.variant } };
    if (!frame.rifle.shot) frame.shotHands = frame.rifle;
  }
  return frame;
}

// Freeze the ghost's muzzle and aim on release. The player and the camera
// are free to move while this cosmetic shot crosses the world.
export function ghostRifleFlight(rifle, game, pose, ctx, ox, oy) {
  if (!rifle.shot) {
    const hand = rifle.main, matrix = ctx.getTransform?.();
    if (hand.serial !== hand.want || !matrix?.a || !matrix.d) return null;
    const x = ox + (hand.x - matrix.e) / matrix.a, y = oy + (hand.y - matrix.f) / matrix.d;
    const p = game.player.renderCenter();
    rifle.shot = arenaRifleRound(x, y, p.x, p.y - 8, p.x - pose.worldX, p.y - pose.worldY);
    rifle.shot.start = game.playMs;
    rifle.shot.row = pose.worldY + 12;
  }
  const shot = rifle.shot;
  shot.t = (game.playMs - shot.start) / shot.maxLife;
  return shot.t < 1 ? shot : null;
}
