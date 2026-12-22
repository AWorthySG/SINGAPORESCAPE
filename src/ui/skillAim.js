import { cancelGameFrame, requestGameFrame } from '../core/loop-controller.js';
import { ATTACK_DRAG_PX as DRAG, pullFraction } from '../core/attackTarget.js';
import { hudFlag } from './hudflags.js';
import { keyboardBlocked } from './keyboard.js';
import { thumbDirection } from './thumbPad.js';

function selected(game) {
  if (game.worldSelection?.kind === 'npc') return game.worldSelection.ref;
  const action = game.player.action;
  return action?.type === 'attack' ? action.npc : null;
}

export function bindSkillAim(ui, btn, ab, doc = document) {
  const game = ui.game;
  bindAimGesture(ui, btn, doc, {
    preview(press) {
      const { dx, dy, dragged, picked } = press;
      const d = Math.hypot(dx, dy);
      const dir = dragged && d >= DRAG ? thumbDirection(game, dx, dy) : null;
      return game.previewSkill(ab.id, dir, dir ? pullFraction(press, d) : 0, picked);
    },
    release(press, aim) {
      if (!press) aim = game.previewSkill(ab.id, null, 0, selected(game));
      if (aim) game.releaseSkill(ab.id, aim);
    },
  });
}

/** One thumb can steer while another aims. Attack has a stationary hold
 *  action until its first drag. Skills start previewing immediately. */
export function bindAimGesture(ui, btn, doc, { beginHold, preview, release }) {
  const game = ui.game, win = doc.defaultView;
  const root = doc.getElementById('game-root'), cancel = doc.getElementById('aim-cancel');
  let press, frame;
  const owns = e => press && e.pointerId === press.id;
  const playable = () => btn.isConnected && !doc.hidden && !root?.inert && !game.backgroundProgress
    && !game.photoMode && game.player.alive && !keyboardBlocked(ui, game)
    && (!press || (press.cls === game.jobClass && press.weapon === game.equipment?.get('weapon')));

  function clear() {
    if (!press) return;
    const { id } = press;
    press.stopHold?.();
    press = null;
    if (frame != null) cancelGameFrame(frame);
    frame = null;
    game.aim = null;
    ui._cancelSkillAim = null;
    btn.classList.remove('aiming');
    cancel?.classList.add('hidden');
    cancel?.classList.remove('hot');
    hudFlag('aim-on', false);
    win.removeEventListener('blur', clear);
    win.removeEventListener('keydown', escape, true);
    win.removeEventListener('pointerup', lift, true);
    win.removeEventListener('pointercancel', abort, true);
    win.removeEventListener('pointermove', move, true);
    doc.removeEventListener('visibilitychange', clear);
    if (btn.hasPointerCapture?.(id)) btn.releasePointerCapture(id);
  }

  function escape(e) {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    e.stopPropagation();
    clear();
  }

  function showAim() {
    press.stopHold?.();
    press.stopHold = null;
    btn.classList.add('aiming');
    cancel?.classList.remove('hidden');
    hudFlag('aim-on', !!cancel);
  }

  function track(e) {
    const { clientX: x, clientY: y } = e;
    press.dx = x - press.x;
    press.dy = y - press.y;
    const d = Math.hypot(press.dx, press.dy);
    if (d >= DRAG && !press.dragged) {
      press.dragged = true;
      if (press.stopHold) showAim();
    }
    if (!press.dragged) return;
    const r = cancel?.getBoundingClientRect();
    press.cancel = d < DRAG || !!(r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom);
    cancel?.classList.toggle('hot', press.cancel);
  }

  function updateAim() {
    const aim = preview(press);
    game.aim = press.cancel ? { ...aim, cancel: true } : aim;
  }

  // Recompute on the game clock even when the finger is stationary, so a
  // moving enemy and the camera stay in sync with the release preview.
  function paint() {
    frame = null;
    if (!press || !playable()) { clear(); return; }
    if (!press.stopHold) updateAim();
    frame = requestGameFrame(paint);
  }

  btn.addEventListener('pointerdown', e => {
    if (e.button > 0 || ui._cancelSkillAim || !playable()) return;
    e.preventDefault();
    ui.hideTooltip?.();
    ui._cancelSkillAim = clear;
    press = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0, picked: selected(game),
      width: win.innerWidth, height: win.innerHeight, cls: game.jobClass, weapon: game.equipment?.get('weapon') };
    if (beginHold) press.stopHold = beginHold(press, playable);
    else showAim();
    win.addEventListener('blur', clear);
    win.addEventListener('keydown', escape, true);
    doc.addEventListener('visibilitychange', clear);
    try { btn.setPointerCapture(e.pointerId); } catch {
      // Some webviews refuse capture. Still catch a release outside the bar.
      win.addEventListener('pointermove', move, true);
      win.addEventListener('pointerup', lift, true);
      win.addEventListener('pointercancel', abort, true);
    }
    paint();
  });
  function move(e) {
    if (!owns(e)) return;
    const holding = !!press.stopHold;
    track(e);
    if (holding && press.dragged) updateAim();
  }
  function lift(e) {
    if (!owns(e)) return;
    track(e); // A quick flick can land between two paints.
    const gesture = press;
    const commit = !gesture.cancel && playable();
    const aim = commit && !gesture.stopHold ? preview(gesture, true) : null;
    clear();
    if (commit) release(gesture, aim);
  }
  function abort(e) { if (owns(e)) clear(); }
  btn.addEventListener('pointermove', move);
  btn.addEventListener('pointerup', lift);
  btn.addEventListener('pointercancel', abort);
  btn.addEventListener('lostpointercapture', abort);
  btn.addEventListener('click', e => {
    if (e.detail === 0 && !e.pointerType && !ui._cancelSkillAim && playable()) {
      release(null, null);
    }
  });
}

