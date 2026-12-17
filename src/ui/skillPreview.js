// A player can study a move without equipping another class, using an
// ability, spending supplies, or starting a fight. Use the world renderer
// directly so scrubbing backwards never creates gameplay events.
import { requestGameFrame } from '../core/loop-controller.js';
import { ABILITY_BY_ID } from '../data/abilities.js';
import { burstSize } from '../data/rangedShots.js';
import { CLASS_BY_ID, starterWeapon, weaponTypeOf } from '../data/classes.js';
import { canDualWield, starterOffhand } from '../game/equipment.js';
import { equippedWeaponAppearance } from '../game/appearance.js';
import { isArrow, loadedRound } from '../game/rounds.js';
import { SHORTBOW_ARROWS } from '../game/volleys.js';
import { sampleActiveSkill } from '../render/heroanim.js';
import { itemIconImage } from '../render/icons.js';
import { drawFlight, rangedKind } from '../render/skills/flight.js';
import { drawShadow, drawPlayer } from '../render/sprites.js';
import { drawRide } from '../render/vehicleRide.js';
import { heroReady, prefersReducedMotion } from './title.js';

function loadout(game, cls, skill) {
  if (game.jobClass === cls && game.currentAbilities().includes(skill)) {
    return equippedWeaponAppearance(game.equipment, cls);
  }
  const weaponId = starterWeapon(cls);
  const dualWield = canDualWield(weaponId, cls);
  return { hasWeapon: true, weaponId, dualWield, offhandWeaponId: dualWield ? starterOffhand(cls) : null };
}

function preview(button, game, skill, cls) {
  const view = document.createElement('span');
  view.className = 'skill-view';
  view.innerHTML = '<canvas width="640" height="320" aria-hidden="true"></canvas>'
    + '<span><button type="button">Pause</button><input type="range" min="0" max="1000" step="1" aria-label="Animation position"></span>';
  button.after(view);
  const canvas = view.querySelector('canvas'), ctx = canvas.getContext('2d');
  const control = view.querySelector('button'), slider = view.querySelector('input');
  const gear = loadout(game, cls, skill);
  const info = { jobClass: cls, weapon: weaponTypeOf(gear.weaponId), dual: gear.dualWield,
    offhand: gear.offhandWeaponId, variant: 0 };
  const opts = { ...gear, jobClass: cls, weaponType: CLASS_BY_ID[cls].style, fx: 1,
    gait: { phase: 0, move: 0, turn: 0, run: false } };
  const first = sampleActiveSkill(skill.id, 0, info);
  const peak = first.hits?.length ? Math.min(...first.hits) : .5;
  const kind = first.kind === 'combat' && first.hits?.length && rangedKind(info.weapon);
  const scale = 4.4, originX = kind ? 162 : 282, originY = 253;
  const equipped = game.jobClass === cls ? game.equipment : null;
  const roundId = kind === 'bullet' && equipped ? loadedRound(equipped, info.weapon) : null;
  const quiver = equipped?.ammo;
  const ammo = kind === 'arrow' && quiver?.qty > 0 && isArrow(quiver.id) ? quiver.id : null;
  const rodTip = kind === 'rod_hook' ? {} : null;
  const releases = [];
  const duration = skill.ride ? 1800 : 1250;
  let playing = !(game.reduceMotion || prefersReducedMotion());
  let u = playing ? 0 : peak, last = null, pending = false;

  // The slider can jump straight to recovery. Sample each hand at its
  // actual release marker before clearing the canvas for the requested
  // pose. No combat events or supply changes are needed for a replay.
  function capture(index, marker, span) {
    const hand = { want: 1 }, tool = {};
    const anim = sampleActiveSkill(skill.id, marker, info);
    anim.attackSerial = hand.want;
    ctx.setTransform(scale, 0, 0, scale, originX, originY);
    drawPlayer(ctx, 0, -15, { ...opts, anim, time: marker * duration, swingK: marker,
      shotHands: { [index ? 'off' : 'main']: hand }, professionHand: tool, rodTip });
    const tip = rodTip?.x != null ? rodTip : hand.serial === hand.want ? hand : tool;
    if (tip.x == null) return null;
    const x = (tip.x - originX) / scale, y = (tip.y - originY) / scale;
    const ex = (canvas.width - originX) / scale + 20;
    const ey = kind === 'bullet' ? y : -17;
    const count = info.weapon === 'shortbow' ? SHORTBOW_ARROWS : 1;
    return Array.from({ length: count }, (_, i) => ({
      kind, gun: info.weapon, ability: skill.id, roundId, ammo, crossbow: info.weapon === 'crossbow',
      burst: burstSize(info.weapon, skill, info.dual, index > 0),
      thrown: kind === 'shuriken' ? (index ? gear.offhandWeaponId : gear.weaponId) : null, fromCaster: true,
      x, y, ex, ey: ey + (i - (count - 1) / 2) * 15, arc: Math.min(9, (ex - x) * .075),
      // The hook starts at the release point. The line follows the live tip.
      rodX: x, rodY: y, maxLife: span * duration,
    }));
  }

  function draw() {
    const anim = sampleActiveSkill(skill.id, u, info);
    const time = u * duration;
    if (kind) {
      // Paired clips may lead with the far hand. Keep the weapon's own
      // marker order and leave time to finish both flights before replay.
      anim.hits.forEach((marker, index) => {
        const span = Math.min(kind === 'bullet' ? .26 : .39, 1 - marker);
        if (u >= marker && u < marker + span) releases[index] ??= capture(index, marker, span);
      });
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (skill.ride) {
      const x = 193 + 255 * u;
      drawShadow(ctx, x, 257, cls === 'bus_captain' ? 142 : 74, 13);
      drawRide(ctx, cls, x, 257, 174, 1, time);
    } else {
      ctx.setTransform(scale, 0, 0, scale, originX, originY);
      drawShadow(ctx, 0, 0, 11, 4);
      drawPlayer(ctx, 0, -15, { ...opts, anim, time, rodTip, swingK: anim.kind === 'combat' ? u : -1 });
      releases.forEach((shots, index) => {
        if (!shots) return;
        const t = (u - anim.hits[index]) * duration / shots[0].maxLife;
        if (t < 0 || t >= 1) return;
        for (const shot of shots) {
          shot.life = (1 - t) * shot.maxLife;
          drawFlight(ctx, shot, t, { rodTip });
        }
      });
    }
    slider.value = String(Math.round(1000 * u));
    const label = playing ? 'Pause' : u >= 1 ? 'Replay' : 'Play';
    if (control.textContent !== label) control.textContent = label;
  }

  function tick(now) {
    pending = false;
    if (!view.isConnected) return;
    if (!view.getClientRects().length) {
      playing = false;
      control.textContent = 'Play';
      return;
    }
    if (!heroReady(cls)) return paintSoon();
    if (playing && last != null) {
      u = Math.min(1, u + Math.min(75, now - last) / duration);
      if (u >= 1) playing = false;
    }
    last = now;
    draw();
    if (playing) paintSoon();
  }
  function paintSoon() {
    if (!pending) { pending = true; requestGameFrame(tick); }
  }
  slider.oninput = () => {
    playing = false;
    u = Number(slider.value) / 1000;
    paintSoon();
  };
  control.onclick = () => {
    if (!playing && u >= 1) { u = 0; info.variant++; releases.length = 0; }
    playing = !playing;
    last = null;
    paintSoon();
  };
  // On a still frame there is no subsequent draw to pick up a late
  // weapon image. Listen on each actual image, not on the canvas.
  for (const id of [gear.weaponId, gear.offhandWeaponId, gear.shieldId]) {
    const img = id && itemIconImage(id);
    if (img && !img.complete) img.addEventListener('load', () => { releases.length = 0; paintSoon(); }, { once: true });
  }
  paintSoon();
}

export function bindSkillPreviews(container, game) {
  container.addEventListener('click', e => {
    const button = e.target.closest('[data-preview-skill]');
    if (!button || !container.contains(button)) return;
    const skill = ABILITY_BY_ID[button.dataset.previewSkill], cls = button.dataset.previewClass;
    if (!skill || !CLASS_BY_ID[cls]) return;
    const open = container.querySelector('[data-preview-skill][aria-expanded="true"]');
    if (open) {
      if (open.nextElementSibling?.classList.contains('skill-view')) open.nextElementSibling.remove();
      open.setAttribute('aria-expanded', 'false');
      open.setAttribute('aria-label', 'Preview ' + ABILITY_BY_ID[open.dataset.previewSkill].name);
      open.textContent = 'Preview';
    }
    if (open === button) return;
    button.textContent = 'Close preview';
    button.setAttribute('aria-label', 'Close preview of ' + skill.name);
    button.setAttribute('aria-expanded', 'true');
    preview(button, game, skill, cls);
  });
}
