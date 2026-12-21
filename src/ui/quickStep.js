import { cancelGameFrame, clearGameTimer, requestGameFrame, setGameTimeout } from '../core/loop-controller.js';
import { TILE } from '../config.js';
import { onGround } from '../game/character.js';
import { planQuickStep, startQuickStep } from '../game/quickStep.js';
import { thumbDirection } from './thumbPad.js';
import { keyboardBlocked } from './keyboard.js';

const DRAG = 13;

export function bindQuickStep(game, doc = document) {
  const button = doc.getElementById('step-btn');
  if (!button) return;
  const label = button.querySelector('.step-label');
  const arrow = doc.createElement('span');
  arrow.setAttribute('aria-hidden', 'true');
  arrow.textContent = '➤';
  arrow.style.cssText = 'position:absolute;inset:7%;border-radius:50%;background:#172f42;color:#ffe087;pointer-events:none;font:900 24px/1 sans-serif;place-content:center;display:none';
  button.appendChild(arrow);
  let press, timer, frame, landing;
  const blocked = () => keyboardBlocked(game.ui, game) || game.photoMode || game.arenaDuel || game.pvpScene;
  const refresh = () => {
    const ms = Math.max(0, game.player.stepReadyAt - game.playMs);
    label.textContent = ms ? (Math.ceil(ms / 100) / 10).toFixed(1) + 's' : 'Dodge';
    button.classList.toggle('cooling', ms > 0);
    button.setAttribute('aria-disabled', ms > 0 ? 'true' : 'false');
    // Keep the simulation clock authoritative through a pause or app switch.
    timer = ms ? setGameTimeout(refresh, Math.min(100, Math.max(30, ms))) : null;
  };
  const go = (drag) => {
    if (blocked() || game.playMs < game.player.stepReadyAt) return;
    if (timer != null) clearGameTimer(timer);
    const reason = startQuickStep(game, drag);
    if (reason) {
      label.textContent = reason;
      timer = setGameTimeout(refresh, 650);
    } else {
      game.ui?.haptics?.play('press');
      refresh();
    }
  };
  game.triggerQuickStep = () => { if (!press) go(null); };
  const stopPreview = () => {
    if (frame != null) cancelGameFrame(frame);
    frame = null;
    if (landing) landing.hidden = true;
  };
  const clear = () => {
    if (!press) return;
    stopPreview();
    press = null;
    arrow.style.display = 'none';
    button.classList.remove('pressed', 'cancelled', 'aiming');
    refresh();
  };
  const preview = () => {
    frame = null;
    if (!press?.drag || blocked()) { clear(); return; }
    const { x, y } = press.drag;
    const step = planQuickStep(game, thumbDirection(game, x, y));
    if (typeof step === 'string') {
      if (landing) landing.hidden = true;
      if (label.textContent !== step) label.textContent = step;
    } else {
      if (!landing) {
        landing = doc.createElement('span');
        landing.className = 'step-preview';
        landing.setAttribute('aria-hidden', 'true');
        doc.getElementById('game-root').appendChild(landing);
      }
      const fx = game.player.fx + step.x * step.remaining, fy = game.player.fy + step.y * step.remaining;
      const c = onGround({ x: (fx + .5) * TILE, y: (fy + .5) * TILE });
      const pt = game.camera.worldToScreen(c.x, c.y);
      const unsafe = game.hazardAt(Math.round(fx), Math.round(fy));
      landing.hidden = false;
      landing.classList.toggle('unsafe', unsafe);
      landing.style.transform = 'translate(' + pt.x + 'px,' + pt.y + 'px) translate(-50%,-50%)';
      const hint = unsafe ? 'Danger' : 'Release';
      if (label.textContent !== hint) label.textContent = hint;
    }
    frame = requestGameFrame(preview);
  };
  const update = e => {
    const x = e.clientX - press.x, y = e.clientY - press.y;
    const aiming = Math.hypot(x, y) >= DRAG;
    press.dragged ||= aiming;
    press.drag = aiming ? { x, y } : null;
    arrow.style.display = aiming ? 'grid' : 'none';
    if (aiming) arrow.style.transform = 'rotate(' + Math.atan2(y, x) + 'rad)';
    button.classList.toggle('aiming', aiming);
    button.classList.toggle('cancelled', press.dragged && !aiming);
    if (!aiming) {
      stopPreview();
      label.textContent = press.dragged ? 'Cancel' : 'Dodge';
    }
  };
  button.addEventListener('pointerdown', e => {
    if (press || e.button !== 0 || blocked() || game.playMs < game.player.stepReadyAt) return;
    e.preventDefault();
    if (timer != null) clearGameTimer(timer);
    game.ui?.onDirectInput?.();
    press = { id: e.pointerId, x: e.clientX, y: e.clientY };
    button.classList.add('pressed');
    try { button.setPointerCapture(e.pointerId); } catch { /* window tracks the gesture too */ }
  });
  // Track only this thumb, even when the joystick pointer started first.
  window.addEventListener('pointermove', e => {
    if (press?.id !== e.pointerId) return;
    update(e);
    if (press.drag && frame == null) preview();
  }, { passive: true });
  window.addEventListener('pointerup', e => {
    if (press?.id !== e.pointerId) return;
    update(e);
    const { dragged, drag } = press;
    clear();
    if (!dragged || drag) go(drag && thumbDirection(game, drag.x, drag.y));
  });
  const cancel = e => { if (press?.id === e.pointerId) clear(); };
  button.addEventListener('lostpointercapture', cancel);
  window.addEventListener('pointercancel', cancel);
  window.addEventListener('blur', clear);
  doc.addEventListener('visibilitychange', clear);
  button.addEventListener('click', e => { if (e.detail === 0 && !press) go(null); });
}
