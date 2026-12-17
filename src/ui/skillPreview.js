// A player can study a move without equipping another class, using an
// ability, spending supplies, or starting a fight. Use the world renderer
// directly so scrubbing backwards never creates gameplay events.
import { requestGameFrame } from '../core/loop-controller.js';
import { ABILITY_BY_ID } from '../data/abilities.js';
import { CLASS_BY_ID, starterWeapon, weaponTypeOf } from '../data/classes.js';
import { canDualWield, starterOffhand } from '../game/equipment.js';
import { equippedWeaponAppearance } from '../game/appearance.js';
import { loadedRound } from '../game/rounds.js';
import { sampleActiveSkill } from '../render/heroanim.js';
import { itemIconImage } from '../render/icons.js';
import { drawRoundFlight } from '../render/roundFx.js';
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
  const rifle = info.weapon === 'rifle' && first.kind === 'combat';
  const scale = 4.4, originX = rifle ? 162 : 282, originY = 253;
  const roundId = rifle && game.jobClass === cls ? loadedRound(game.equipment, 'rifle') : null;
  let bullet = null;
  const duration = skill.ride ? 1800 : 1250;
  let playing = !(game.reduceMotion || prefersReducedMotion());
  let u = playing ? 0 : peak, last = null, pending = false;

  // The slider can jump straight to recoil. Capture the barrel on the
  // actual release pose once, before clearing the canvas for the requested
  // frame. This is read-only and never calls the combat or ammo handlers.
  function rifleFlight() {
    const main = { want: 1 };
    const anim = sampleActiveSkill(skill.id, peak, info);
    anim.attackSerial = main.want;
    ctx.setTransform(scale, 0, 0, scale, originX, originY);
    drawPlayer(ctx, 0, -15, { ...opts, anim, time: peak * duration, swingK: peak, shotHands: { main } });
    if (main.serial !== main.want) return null;
    const x = (main.x - originX) / scale, y = (main.y - originY) / scale;
    return { gun: 'rifle', roundId, fromCaster: true, x, y, ex: (canvas.width - originX) / scale + 20, ey: y };
  }

  function draw() {
    const anim = sampleActiveSkill(skill.id, u, info);
    const time = u * duration;
    const flight = (u - peak) / .26;
    const inFlight = rifle && flight >= 0 && flight < 1;
    if (inFlight) bullet ??= rifleFlight();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (skill.ride) {
      const x = 193 + 255 * u;
      drawShadow(ctx, x, 257, cls === 'bus_captain' ? 142 : 74, 13);
      drawRide(ctx, cls, x, 257, 174, 1, time);
    } else {
      ctx.setTransform(scale, 0, 0, scale, originX, originY);
      drawShadow(ctx, 0, 0, 11, 4);
      drawPlayer(ctx, 0, -15, { ...opts, anim, time, swingK: anim.kind === 'combat' ? u : -1 });
      if (inFlight && bullet) {
        const x = bullet.x + (bullet.ex - bullet.x) * flight;
        drawRoundFlight(ctx, bullet, flight, x, bullet.y, true, false);
      }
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
    if (!playing && u >= 1) { u = 0; info.variant++; }
    playing = !playing;
    last = null;
    paintSoon();
  };
  // On a still frame there is no subsequent draw to pick up a late
  // weapon image. Listen on each actual image, not on the canvas.
  for (const id of [gear.weaponId, gear.offhandWeaponId, gear.shieldId]) {
    const img = id && itemIconImage(id);
    if (img && !img.complete) img.addEventListener('load', () => { bullet = null; paintSoon(); }, { once: true });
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
