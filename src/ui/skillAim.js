import { cancelGameFrame, requestGameFrame } from '../core/loop-controller.js';
import { hudFlag } from './hudflags.js';
import { keyboardBlocked } from './keyboard.js';
import { thumbDirection } from './thumbPad.js';

const DRAG = 9; // Same dead zone as the live arena, in CSS pixels.

// Some skill buttons are within a thumb's width of the edge. Even there,
// pulling a ground skill towards the edge must be able to reach its last tile.
function fraction(win, press, d) {
  const room = (start, delta, edge) => delta ? (delta > 0 ? edge - start : -start) * d / delta : Infinity;
  const travel = Math.min(110, room(press.x, press.dx, win.innerWidth) - DRAG - 3,
    room(press.y, press.dy, win.innerHeight) - DRAG - 3);
  return Math.min(1, (d - DRAG) / Math.max(1, travel));
}

function selected(game) {
  if (game.worldSelection?.kind === 'npc') return game.worldSelection.ref;
  const action = game.player.action;
  return action?.type === 'attack' ? action.npc : null;
}

/** A tap follows the enemy under the ring. One finger can steer while another
 *  holds or aims a skill. Only the finger that started the skill can fire it. */
export function bindSkillAim(ui, btn, ab, doc = document) {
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

  function track(e) {
    const { clientX: x, clientY: y } = e;
    press.dx = x - press.x;
    press.dy = y - press.y;
    const d = Math.hypot(press.dx, press.dy);
    if (d >= DRAG) press.dragged = true;
    if (!press.dragged) return;
    const r = cancel?.getBoundingClientRect();
    press.cancel = d < DRAG || !!(r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom);
    cancel?.classList.toggle('hot', press.cancel);
  }

  function preview() {
    const { dx, dy, dragged, picked } = press;
    const d = Math.hypot(dx, dy);
    const dir = dragged && d >= DRAG ? thumbDirection(game, dx, dy) : null;
    const aim = game.previewSkill(ab.id, dir, dir ? fraction(win, press, d) : 0, picked);
    return press.cancel ? { ...aim, cancel: true } : aim;
  }

  // Recompute on the game clock even when the finger is stationary, so a
  // moving enemy and the camera stay in sync with the release preview.
  function paint() {
    frame = null;
    if (!press || !playable()) { clear(); return; }
    game.aim = preview();
    frame = requestGameFrame(paint);
  }

  btn.addEventListener('pointerdown', e => {
    if (e.button > 0 || ui._cancelSkillAim || !playable()) return;
    e.preventDefault();
    ui.hideTooltip();
    ui._cancelSkillAim = clear;
    press = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0, picked: selected(game),
      cls: game.jobClass, weapon: game.equipment?.get('weapon') };
    btn.classList.add('aiming');
    cancel?.classList.remove('hidden');
    hudFlag('aim-on', !!cancel);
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
  function move(e) { if (owns(e)) track(e); }
  function lift(e) {
    if (!owns(e)) return;
    track(e); // A quick flick can land between two paints.
    const aim = !press.cancel && playable() && preview();
    clear();
    if (aim) game.releaseSkill(ab.id, aim);
  }
  function abort(e) { if (owns(e)) clear(); }
  btn.addEventListener('pointermove', move);
  btn.addEventListener('pointerup', lift);
  btn.addEventListener('pointercancel', abort);
  btn.addEventListener('lostpointercapture', abort);
  btn.addEventListener('click', e => {
    if (e.detail === 0 && !e.pointerType && !ui._cancelSkillAim && playable()) {
      game.releaseSkill(ab.id, game.previewSkill(ab.id, null, 0, selected(game)));
    }
  });
}

