// Touch gestures and gamepad preferences belong to this device, alongside
// the per-orientation layout. No character save changes or extra frame loop.
import { ABILITY_KEYS } from '../data/keyboard.js';
import { vehiclePassive } from '../data/abilities.js';
import { handsOn } from '../game/playbalance.js';
import { quickUse } from '../game/quickuse.js';
import { keyboardBlocked } from './keyboard.js';
import { typing } from './quickbar.js';
import { closeTopWindow } from './windowease.js';

function preference(key, fallback, changed) {
  let value = fallback;
  try {
    const stored = localStorage.getItem(key);
    if (stored !== null) value = stored === 'on';
  } catch { /* private browsing */ }
  return {
    enabled: () => value,
    toggle() {
      value = !value;
      changed?.(value);
      try { localStorage.setItem(key, value ? 'on' : 'off'); } catch { /* this visit only */ }
    },
  };
}

function swipeTabs(ui) {
  const body = document.getElementById('panel-body');
  const tabs = [...document.querySelectorAll('#panel-tabs .tab-btn')];
  let start = null;
  const cancel = () => { start = null; };
  const prefs = preference('ss_swipe_tabs', true, cancel);
  const blocked = () => !prefs.enabled() || !ui._touchLayout?.matches || ui.modal || ui._cardOpen ||
    ui.el.sidepanel.classList.contains('collapsed');
  body.addEventListener('touchstart', (event) => {
    cancel();
    if (blocked() || event.touches.length !== 1 ||
        event.target.closest('input, select, textarea, label, a, [contenteditable], [role="slider"], .st-add, [draggable="true"]')) return;
    const t = event.touches[0];
    // Leave system back gestures and local horizontal scrollers alone.
    if (t.clientX < 24 || t.clientX > window.innerWidth - 24) return;
    start = { x: t.clientX, y: t.clientY, id: t.identifier, time: event.timeStamp, view: ui._panelView };
  }, { passive: true });
  body.addEventListener('touchmove', (event) => {
    if (!start) return;
    const t = event.touches[0];
    if (event.touches.length !== 1 || Math.abs(t.clientY - start.y) > 36) cancel();
  }, { passive: true });
  body.addEventListener('touchcancel', cancel, { passive: true });
  body.addEventListener('touchend', (event) => {
    const s = start;
    cancel();
    if (!s || event.defaultPrevented || !event.cancelable || event.touches.length || blocked() ||
        ui._panelView !== s.view || event.timeStamp - s.time > 600) return;
    const t = event.changedTouches[0];
    if (t.identifier !== s.id) return;
    const dx = t.clientX - s.x, dy = t.clientY - s.y;
    if (Math.abs(dx) < Math.max(58, Math.abs(dy) * 2.5)) return;
    for (let el = event.target; el && el !== body; el = el.parentElement) {
      if (el.scrollWidth > el.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(el).overflowX)) return;
    }
    const index = tabs.findIndex(btn => btn.classList.contains('active'));
    if (index < 0) return;
    // Suppress the synthetic tap on the item the swipe started on, even
    // when the player is already on the first or last page.
    event.preventDefault();
    tabs[index - Math.sign(dx)]?.click();
  }, { passive: false });
  return prefs;
}

function controller(ui) {
  const game = ui.game;
  let movement, index = -1, buttons = 0, armed = false, idleTimer, cameraAt = 0;
  const stopIdle = () => {
    if (idleTimer != null) window.clearTimeout(idleTimer);
    idleTimer = null;
  };
  const reset = () => {
    stopIdle();
    movement?.setController(0, 0);
    index = -1;
    cameraAt = 0;
    buttons = 0;
    armed = false;
  };
  const prefs = preference('ss_standard_controller', false, reset);
  // An Auto command takes over a held direction. The pad must return to
  // neutral before the next poll can count as a fresh movement command.
  ui.releaseControllerMovement = () => {
    if (movement?.controller?.x || movement?.controller?.y) armed = false;
  };
  window.addEventListener('blur', reset);
  window.addEventListener('pagehide', reset);
  document.addEventListener('visibilitychange', reset);
  window.addEventListener('gamepaddisconnected', event => { if (event.gamepad.index === index) reset(); });
  window.addEventListener('gamepadconnected', event => {
    if (prefs.enabled() && ui.playLoop?.reason === 'idle' && event.gamepad.mapping === 'standard') ui.noteControllerInput?.();
  });
  const blocked = () => keyboardBlocked(ui, game) || game.cine?.held || game.cine?.intro || game.photoMode ||
    typing(document.activeElement);
  const skills = [4, 5, 6, 7, 11]; // LB, RB, LT, RT, right stick press

  // Browsers send no button events once the pad has paired. Only when the
  // visible game loop sleeps, use a wall-clock wake-up for an active pad.
  // Game-clock timers cannot run here. Resume and blur both end the poll.
  ui.controllerIdle = () => {
    if (idleTimer != null || index === -1 || !prefs.enabled() || ui.playLoop?.reason !== 'idle') return;
    idleTimer = window.setTimeout(() => {
      idleTimer = null;
      if (ui.playLoop?.reason !== 'idle') return;
      ui.pollController(movement, true);
      ui.controllerIdle();
    }, 100);
  };

  ui.pollController = (movepad, playing) => {
    if (idleTimer != null && ui.playLoop?.active) stopIdle();
    if (!prefs.enabled()) return;
    if (!playing || document.hidden || !document.hasFocus() || game.pvpScene?.map === 'training') {
      if (index !== -1) reset();
      return;
    }
    let devices;
    try { devices = navigator.getGamepads(); }
    catch { // Permissions Policy may deny access even when the API exists.
      prefs.toggle();
      ui._controllerSwitch?.refresh();
      game.msg('This browser has blocked controller access.', 'system');
      return;
    }
    let pad = devices[index];
    if (!pad) for (const device of devices) {
      if (device?.connected && device.mapping === 'standard') { pad = device; break; }
    }
    if (!pad?.connected || pad.mapping !== 'standard') {
      if (index !== -1) reset();
      return;
    }
    if (index !== pad.index) {
      reset();
      movement = movepad;
      index = pad.index;
    }
    let down = 0;
    for (let i = 0; i < 16; i++) if (pad.buttons[i]?.pressed) down |= 1 << i;
    let pressed = down & ~buttons;
    if (game.jobClass !== 'merchant' || game.pvpScene) pressed &= ~(1 << 10);
    // A click on the right stick has no action for a mounted class.
    if (pressed & (1 << 11) && vehiclePassive(game.jobClass)) pressed &= ~(1 << 11);
    buttons = down;
    let x = ((down >> 15) & 1) - ((down >> 14) & 1);
    let y = ((down >> 13) & 1) - ((down >> 12) & 1);
    if (!x && !y) {
      x = pad.axes[0] || 0;
      y = pad.axes[1] || 0;
      if (x * x + y * y < .04) x = y = 0;
    }
    // Reserve the click for the fifth ability. A radial dead zone lets
    // the right stick aim the camera independently of the movement stick.
    const view = !game.pvpScene && !game.aim && !game.photoMode && game.camera?.view3d;
    const rx = pad.axes[2] || 0, ry = pad.axes[3] || 0;
    const tilt = view && !(down & (1 << 11)) ? Math.hypot(rx, ry) : 0;
    const orbiting = tilt > .22;
    // A button used to pair the device or dismiss a dialog must never
    // spend an item, start a battle or steer the character on return.
    if (!armed) { armed = !down && !x && !y && !orbiting; return; }
    if (pressed || x || y || orbiting) ui.noteControllerInput?.();
    if (pressed & 2 && !typing(document.activeElement) && !game.story?.scene && !game.photoMode) {
      if (!closeTopWindow(ui) && !blocked()) game.cancelManualTravel?.();
      movement.setController(0, 0);
      armed = false;
      return;
    }
    if (blocked()) {
      movement.setController(0, 0);
      if (x || y || orbiting) armed = false;
      cameraAt = 0;
      return;
    }
    if (orbiting) {
      const now = performance.now(), elapsed = cameraAt ? Math.min(55, now - cameraAt) : 16;
      const strength = Math.pow(Math.min(1, (tilt - .22) / .78), 1.4) * elapsed / tilt;
      cameraAt = now;
      view.orbit(rx * strength * .274, ry * strength * .202);
    } else cameraAt = 0;
    const scale = Math.max(1, Math.hypot(x, y));
    movement.setController(x / scale, y / scale);
    if (!pressed) return;
    if (pressed & (1 << 9)) { ui.toggleMenu(); return; }
    handsOn(game);
    if (pressed & 1) game.interact();
    else if (pressed & 4) game.attackNearest();
    else if (pressed & 8) game.nextTarget();
    else if (pressed & (1 << 8)) quickUse(game);
    else if (pressed & (1 << 10)) game.cycleCompanionCommand();
    else {
      const skill = skills.findIndex(n => pressed & (1 << n));
      if (skill >= 0) game.activateAbilityKey(ABILITY_KEYS[skill]);
    }
  };
  return prefs;
}

export function installMobilePlay(ui) {
  ui.swipeTabs = swipeTabs(ui);
  if (typeof navigator.getGamepads === 'function') ui.controller = controller(ui);
}
