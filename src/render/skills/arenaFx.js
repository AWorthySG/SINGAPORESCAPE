// The Arena uses the same hands, ammunition and job tools as a world strike.
// The board has its own camera. Express all coordinates in rig units around
// the centre of the stage and map the drawn weapon tips back from device px.
import { CLASS_BY_ID, starterWeapon } from '../../data/classes.js';
import { ABILITY_BY_ID } from '../../data/abilities.js';
import { classSpell } from '../../data/magic.js';
import { magicContact, magicShot } from '../../data/magicShots.js';
import { burstSize } from '../../data/rangedShots.js';
import { classAttackArt } from '../../data/classAttackArt.js';
import { shotFlightProgress } from '../airdepth.js';
import { drawClassAttack } from '../classAttackFx.js';
import { isProfessionShot, shotContactMs } from '../fxdepth.js';
import { drawFlight, rangedKind } from './flight.js';

// Duel decks have no selected spell. Use the move's own element where
// it names one, otherwise the first spell in that fighter's book.
const duelSpells = {
  wizard_meteor: 'fire_strike', hex: 'dark_strike', dark_pact: 'dark_strike',
  soul_siphon: 'blood_strike', chaos_storm: 'chaos_strike', sorcerer_technique: 'dark_strike',
  uplift: 'grace_strike', judgement: 'judgement_strike', burning_oath: 'bloodprice_strike',
  zealot_technique: 'ash_strike', pillar_of_flame: 'wrath_strike',
};

export function arenaVolley(cls, weapon, ability, spell) {
  const magic = CLASS_BY_ID[cls]?.style === 'magic'
    ? magicShot(weapon, typeof spell === 'string' ? classSpell(cls, spell) : spell ?? classSpell(cls, duelSpells[ability]), ability) : null;
  const kind = magic?.kind ?? rangedKind(weapon);
  return { kind, magic, releases: [], rodTip: kind === 'rod_hook' ? {} : null };
}

// Both duel views use the rig's per-hand markers. The far hand may release
// first, and each hand must be captured only once per attack.
export function captureArenaHands(volley, frame, now) {
  const { releases, kind, rodTip } = volley;
  const markers = frame.hits?.length ? frame.hits : [.5];
  const shotHands = {};
  for (let i = 0; i < markers.length; ++i) {
    if (releases[i] || frame.u < markers[i]) continue;
    const hand = { want: frame.attackSerial };
    releases[i] = { hand, at: now, dual: markers.length > 1, off: i > 0, magic: volley.magic };
    shotHands[i ? 'off' : 'main'] = hand;
  }
  if (kind) return { shotHands, rodTip, professionHand: volley.magic || isProfessionShot(volley) ? shotHands.main : null };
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

// Keep very close shots visible for several frames, including when a long
// bow overlaps the target. Continue along the original aim in that case.
export function arenaShot(weapon, kind, x, y, tx, ty, ax, ay, ability, thrown, release) {
  if (weapon === 'rifle') {
    const round = arenaRifleRound(x, y, tx, ty, ax, ay);
    round.ability = ability;
    return round;
  }
  if (!ax && !ay) ax = Math.sign(x - tx) || 1;
  const aim = Math.hypot(ax, ay);
  // A spell can fall directly onto the target even inside weapon reach.
  if (!release?.magic && (tx - x) * ax + (ty - y) * ay < aim * 4) {
    tx = x + 6 * ax / aim;
    ty = y + 6 * ay / aim;
  }
  const distance = Math.hypot(tx - x, ty - y);
  const burst = burstSize(weapon, ABILITY_BY_ID[ability], release?.dual, release?.off);
  const maxLife = kind === 'bullet' ? 104 + distance * .38 + 32 * (burst - 1) : Math.min(310, 142 + distance * .85);
  const shot = { kind, gun: weapon, x, y, ex: tx, ey: ty, maxLife, ability, thrown, burst, fan: weapon === 'shortbow',
    arc: Math.min(16, distance * .09), ...release?.magic };
  if (release?.magic) {
    // A falling blade needs the full cast time even at point-blank range.
    if (kind === 'bolt') shot.maxLife = Math.max(240, shot.maxLife);
    // A beam reaches its mark early. A thrown tool has its own short
    // landing animation after the contact, just like a world cast.
    shot.contact = magicContact(kind);
    shot.maxLife += shot.contact;
    shot.hitAt = shotContactMs(shot);
  }
  return shot;
}

// Tools whose landing is painted over several frames need both clocks.
export function arenaFlightProgress(shot, elapsed) {
  if (!shot.contact) return elapsed / shot.maxLife;
  shot.life = shot.maxLife - elapsed;
  return shotFlightProgress(shot);
}

export function arenaPlayback(cls, skill, move, attacking, spell) {
  const { style, weapon } = CLASS_BY_ID[cls];
  const close = attacking && (style === 'melee' || style === 'dance');
  const projectile = attacking && !close;
  const art = classAttackArt(cls, skill, attacking ? 'hit' : 'support', weapon);
  const mark = { ...art, key: move, stage: 'hit', weaponType: weapon, size: move === 'B' ? 1.06 : .78 };
  const volley = projectile ? arenaVolley(cls, weapon, skill.id, spell) : { releases: [] };
  const { kind, releases, rodTip } = volley;
  const thrown = kind === 'shuriken' ? starterWeapon(cls) : null;

  return {
    id: move === 'G' ? 'arena_guard' : skill.id,
    strike: attacking,
    close,
    capture(frame, now) { return captureArenaHands(volley, frame, now); },
    draw(ctx, now, x, target, facing) {
      let impact = Infinity;
      for (const release of releases) {
        if (!release) continue;
        const { hand, at } = release;
        if (!kind) {
          impact = Math.min(impact, at);
          continue;
        }
        if (!release.shot) {
          const m = ctx.getTransform?.();
          const tip = rodTip?.x != null ? rodTip : hand;
          const sx = m?.a && tip.x != null ? (tip.x - m.e) / m.a : x + facing * 16;
          const sy = m?.d && tip.y != null ? (tip.y - m.f) / m.d : -17;
          release.shot = arenaShot(weapon, kind, sx, sy, target - facing * 7, -16, facing, 0, skill.id, thrown, release);
          release.shot.color ??= art.color;
        }
        const shot = release.shot;
        // Spells stay on the target. A physical shot follows an approaching
        // vehicle only until it passes the weapon.
        if (volley.magic) shot.ex = target - facing * 7;
        else if (weapon !== 'rifle') {
          const gap = (target - shot.x) * facing - 7;
          if (gap > 4) shot.ex = target - facing * 7;
          else if ((target - x) * facing < 0) shot.maxLife = Math.min(shot.maxLife, now - at);
        }
        impact = Math.min(impact, at + (shot.hitAt ?? shot.maxLife));
        if (now < at + shot.maxLife) {
          drawFlight(ctx, shot, arenaFlightProgress(shot, now - at), { rodTip, detail: !isProfessionShot(shot) });
        }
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
