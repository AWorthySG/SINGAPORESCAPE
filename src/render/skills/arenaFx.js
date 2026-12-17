// The Arena uses the same hands, ammunition and job tools as a world strike.
// The board has its own camera. Express all coordinates in rig units around
// the centre of the stage and map the drawn weapon tips back from device px.
import { CLASS_BY_ID } from '../../data/classes.js';
import { classAttackArt } from '../../data/classAttackArt.js';
import { drawClassAttack } from '../classAttackFx.js';
import { drawProfessionShot } from '../professionShots.js';
import { drawRoundFlight } from '../roundFx.js';
import { drawArrowFlight } from '../arrowflight.js';

const tools = {
  casting_rod: 'rod_hook', thread_spool: 'sewing_needle', workbook: 'quiz_paper',
  first_aid_kit: 'treatment_pack', flower_basket: 'flower_petals', calculator: 'pitch_slip',
  laser_pointer: 'laser_dot', rescue_hose: 'water_jet', rescue_net: 'rescue_mesh',
  selfie_stick: 'ring_flash', laptop: 'pitch_deck', flash_camera: 'camera_flash',
  signal_paddle: 'platform_signal', parking_coupon_book: 'parking_coupon',
};

function kindOf(weapon) {
  if (tools[weapon]) return tools[weapon];
  if (weapon === 'shortbow' || weapon === 'longbow') return 'arrow';
  if (weapon === 'pistol' || weapon === 'rifle' || weapon === 'service_carbine') return 'bullet';
  return 'motif';
}

// Arena hits have already been resolved. Trace a single visual round past
// the opponent, even if the barrel already reaches through their sprite.
// At point-blank range continue along the aim instead of turning backwards.
export function arenaRifleRound(x, y, tx, ty, aimX, aimY) {
  const dx = tx - x, dy = ty - y;
  // Two fighters can occupy the same world tile. Use the muzzle side.
  if (!aimX && !aimY) aimX = Math.sign(x - tx) || 1;
  const aimLength = Math.hypot(aimX, aimY);
  const forward = (dx * aimX + dy * aimY) / aimLength;
  const reach = forward > 10 ? Math.hypot(dx, dy) : 0;
  const ux = reach ? dx / reach : aimX / aimLength;
  const uy = reach ? dy / reach : aimY / aimLength;
  const length = reach + 48, maxLife = 144 + reach * .5;
  return { kind: 'bullet', gun: 'rifle', x, y, ex: x + ux * length, ey: y + uy * length,
    maxLife, hitAt: maxLife * reach / length };
}

function flight(shot, ctx, t, mark, rodTip) {
  const x = shot.x + t * (shot.ex - shot.x), y = shot.y + t * (shot.ey - shot.y);
  if (shot.kind === 'arrow') drawArrowFlight(ctx, shot, t, 0, 0, true, false);
  else if (shot.kind === 'bullet') drawRoundFlight(ctx, shot, t, x, y, true, false);
  else if (shot.kind === 'motif') {
    // The class emblem travels with the cast. Tilt it into a shallow arc
    // for hand-thrown coins and stars, keep a spell on a straight line.
    const toss = shot.gun === 'cane' || shot.gun === 'shuriken';
    ctx.save();
    ctx.translate(x, y - (toss ? Math.sin(t * Math.PI) * 5 : 0));
    if (toss) ctx.rotate(t * Math.PI * 2);
    ctx.scale(.52, .52);
    drawClassAttack(ctx, mark, 0, -6, .24, true);
    ctx.restore();
  } else {
    shot.life = shot.maxLife * (1 - t);
    drawProfessionShot(ctx, shot, 0, 0, { rodTip, accents: false });
  }
}

export function arenaPlayback(cls, skill, move, attacking) {
  const { style, weapon } = CLASS_BY_ID[cls];
  const close = attacking && (style === 'melee' || style === 'dance');
  const projectile = attacking && !close;
  const art = classAttackArt(cls, skill, attacking ? 'hit' : 'support', weapon);
  const mark = { ...art, key: move, stage: 'hit', weaponType: weapon, size: move === 'B' ? 1.06 : .78 };
  const kind = kindOf(weapon);
  const releases = [];
  const rodTip = kind === 'rod_hook' && projectile ? {} : null;

  return {
    id: move === 'G' ? 'arena_guard' : skill.id,
    strike: attacking,
    close,
    // Called just before the rig draws. Each hand is sampled only on its
    // own release frame, including an off-hand lead on an alternating pair.
    capture(frame, now) {
      const markers = frame.hits?.length ? frame.hits : [.5];
      const shotHands = {};
      let professionHand;
      for (let i = 0; i < markers.length; ++i) {
        if (releases[i] || frame.u < markers[i]) continue;
        const hand = { want: frame.attackSerial };
        releases[i] = { hand, at: now };
        if (projectile) {
          shotHands[i === 0 ? 'main' : 'off'] = hand;
          if (!i && tools[weapon]) professionHand = hand;
        }
      }
      if (projectile) return { shotHands, professionHand, rodTip };
    },
    draw(ctx, now, x, target, facing) {
      let impact = Infinity;
      for (const release of releases) {
        if (!release) continue;
        const { hand, at } = release;
        if (!projectile) {
          impact = Math.min(impact, at);
          continue;
        }
        if (!release.shot) {
          const m = ctx.getTransform();
          const tip = rodTip?.x != null ? rodTip : hand;
          const sx = tip.x != null ? (tip.x - m.e) / m.a : x + facing * 16;
          const sy = tip.y != null ? (tip.y - m.f) / m.d : -17;
          if (weapon === 'rifle') {
            release.shot = arenaRifleRound(sx, sy, target, -16, facing, 0);
          } else {
            const remaining = (target - sx) * facing - 7;
            const maxLife = remaining <= 1 ? 0 : (kind === 'bullet' ? 62 + remaining * .62 : 84 + remaining * 1.2);
            release.shot = { kind, x: sx, y: sy, maxLife, color: art.color, ability: skill.id,
              gun: weapon, arc: Math.min(8, Math.max(0, remaining) * .09) };
          }
        }
        const shot = release.shot;
        if (weapon !== 'rifle') {
          shot.ex = target - facing * 7;
          shot.ey = -16;
          // A charging vehicle can reach the shooter before flight ends.
          if ((shot.ex - shot.x) * facing <= 0) shot.maxLife = Math.min(shot.maxLife, now - at);
        }
        impact = Math.min(impact, at + (shot.hitAt ?? shot.maxLife));
        if (now < at + shot.maxLife) flight(shot, ctx, (now - at) / shot.maxLife, mark, rodTip);
      }
      // One compact skill mark per exchange, even for a pair of releases.
      const age = (now - impact) / 265;
      if (age >= 0 && age < 1) {
        mark.angle = facing > 0 ? 0 : Math.PI;
        drawClassAttack(ctx, mark, attacking ? target - facing * 10 : x - facing * 14,
          attacking ? -20 : -32, age, true);
      }
    },
  };
}
