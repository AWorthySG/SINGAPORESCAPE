import { cancelGameFrame, requestGameFrame } from '../core/loop-controller.js';
import { STICK_DEAD } from '../game/player.js';

// Direct movement input: an on-screen joystick (touch and mouse) plus
// W/A/S/D and the arrow keys. Both feed one analogue vector into
// game.setMoveInput(x, y), with x/y in -1..1 (screen axes, +y = down).
const KEY_DIRS = {
  w: [0, -1], arrowup: [0, -1],
  s: [0, 1], arrowdown: [0, 1],
  a: [-1, 0], arrowleft: [-1, 0],
  d: [1, 0], arrowright: [1, 0],
};

/** Joystick maths: a thumb offset (dx, dy) in px from where the touch landed,
 *  and the stick's reach in px, to the knob's offset (clamped to the reach) and
 *  the analogue vector (-1..1 each way). Pure, so it can be tested headlessly. */
export function stickVector(dx, dy, reach, out = {}) {
  const d = Math.hypot(dx, dy);
  if (!(reach > 0) || d === 0) {
    out.kx = out.ky = out.x = out.y = 0;
    return out;
  }
  const s = d > reach ? reach / d : 1;
  out.kx = dx * s; out.ky = dy * s;
  out.x = out.kx / reach; out.y = out.ky / reach;
  return out;
}

// Remap only the physical thumb travel. Keep the knob under the thumb and
// feed the existing movement curve, which caps speed for all input methods.
function tuneStick({ x, y }, controls, stick) {
  if (!controls) { stick.x = x; stick.y = y; return; }
  const push = Math.hypot(x, y), dead = (controls.deadZone ?? 10) / 100;
  if (push <= dead) { stick.x = stick.y = 0; return; }
  const travel = (push - dead) / (1 - dead) * (controls.sensitivity ?? 110) / 100;
  const scale = (STICK_DEAD + Math.min(1, travel) * (1 - STICK_DEAD)) / push;
  stick.x = x * scale; stick.y = y * scale;
}

// Use one thumb response in the adventure and live duels. Carry a floating
// origin along on a long swipe so reversing doesn't require retracing it.
export function sampleThumb(origin, e, reach, fixed, controls, stick, point) {
  const dx = e.clientX - origin.x, dy = e.clientY - origin.y;
  const d = Math.hypot(dx, dy);
  const carry = !fixed && d > reach * 1.12;
  if (carry) {
    origin.x += dx * (1 - reach * 1.12 / d);
    origin.y += dy * (1 - reach * 1.12 / d);
  }
  stickVector(e.clientX - origin.x, e.clientY - origin.y, reach, point);
  tuneStick(point, controls, stick);
  return carry;
}

export class MovePad {
  constructor(game, root = document.getElementById('game-root'), canUseKeys = () => true) {
    this.game = game;
    this.keys = new Set();
    this.stick = { x: 0, y: 0 };
    this.controller = { x: 0, y: 0 };
    this._buildJoystick(root);
    this._bindKeys(canUseKeys);
  }

  // Reproject held input as the player turns the 3D camera.
  refreshDirection() { this._push(); }

  _push() {
    let kx = 0, ky = 0;
    for (const k of this.keys) { const d = KEY_DIRS[k]; kx += d[0]; ky += d[1]; }
    const km = Math.hypot(kx, ky);
    if (km > 0) { kx /= km; ky /= km; }
    // Releasing one device must not stop a player still steering on another.
    const touch = !km && !!(this.stick.x || this.stick.y);
    const v = km ? { x: kx, y: ky } : touch ? this.stick : this.controller;
    const view = !this.game.pvpScene && this.game.camera?.view3d;
    const dir = view ? view.direction(v.x, v.y) : v;
    this.game.setMoveInput(dir.x, dir.y, touch);
  }

  setController(x, y) {
    if (this.controller.x === x && this.controller.y === y) return;
    this.controller.x = x;
    this.controller.y = y;
    this._push();
  }

  _bindKeys(canUseKeys) {
    const typing = (e) => {
      const t = e.target;
      return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
    };
    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      if (!KEY_DIRS[k] || e.defaultPrevented || e.isComposing || typing(e) || e.ctrlKey || e.metaKey || e.altKey || !canUseKeys()) return;
      if (k.startsWith('arrow')) e.preventDefault();   // don't scroll the page
      if (!e.repeat && !this.keys.has(k)) { this.keys.add(k); this._push(); }
    });
    window.addEventListener('keyup', (e) => {
      const k = e.key.toLowerCase();
      if (this.keys.delete(k)) this._push();
    });
    // Releasing keys (or a thumb) while the page is unfocused or hidden (an
    // iPad notification, Control Centre, the app switcher) would leave them
    // "stuck"; the joystick also recentres its knob.
    const reset = () => {
      this.keys.clear();
      this.controller.x = this.controller.y = 0;
      this._resetStick?.();
      this.stick.x = this.stick.y = 0;
      this._push();
    };
    this.reset = reset;   // also for explicit Auto starts and entering PvP
    window.addEventListener('blur', reset);
    window.addEventListener('pagehide', reset);
    if (window.screen?.orientation?.addEventListener) window.screen.orientation.addEventListener('change', reset);
    else window.addEventListener('orientationchange', reset);
    document.addEventListener('visibilitychange', () => { if (document.hidden) reset(); });
  }

  _buildJoystick(root) {
    if (!root) return;
    const base = document.createElement('div');
    base.id = 'joystick';
    base.setAttribute('aria-label', 'Movement joystick');
    const knob = document.createElement('div');
    knob.id = 'joystick-knob';
    const direction = document.createElement('span');
    direction.className = 'stick-bearing';
    direction.setAttribute('aria-hidden', 'true');
    base.appendChild(direction);
    base.appendChild(knob);
    root.appendChild(base);
    this.el = base;

    // A floating stick: the vector is measured from where the thumb lands, not
    // from the base's centre, so a fresh touch always starts still and a thumb
    // landing off-centre doesn't send the player running. The base slides to
    // sit under the thumb, and its touch area reaches past the drawn ring.
    // Moves and lifts are followed on the window, by pointer id, so the stick
    // keeps steering if the thumb slides off it or pointer capture is lost,
    // and a second finger (Attack, a skill, a palm) never takes it over.
    let active = null, origin = null, home = null, reach = 1, fixed = false;
    const ground = Symbol('ground thumb');
    const centre = () => {
      if (fixed) { base.style.transform = ''; return; }
      const { left, right, top, bottom, width, height } = home;
      const tx = Math.min(window.innerWidth - 4 - right, Math.max(4 - left, origin.x - left - width / 2));
      const ty = Math.min(window.innerHeight - 4 - bottom, Math.max(4 - top, origin.y - top - height / 2));
      base.style.transform = `translate(${tx}px, ${ty}px)`;
    };
    // A second touch that lands on the stick while it is steering (a thumb
    // rolling or re-planting): it takes over when the old touch lifts.
    let spare = null;
    const point = { kx: NaN, ky: NaN, x: 0, y: 0 };
    // Keep every sample for steering and the floating origin. Several
    // samples may arrive before a phone can display a single knob position.
    const mobile = this.game.deviceProfile?.detected === 'phone';
    let frame = null, moved = false, run = false, steering = false;
    let drawnX = 0, drawnY = 0;
    const cancelPaint = () => {
      if (frame != null) cancelGameFrame(frame);
      frame = null;
    };
    const paint = () => {
      frame = null;
      if (active === null) return;
      if (moved) { centre(); moved = false; }
      const strength = Math.hypot(this.stick.x, this.stick.y);
      const running = strength >= STICK_DEAD + .6 * (1 - STICK_DEAD);
      if (drawnX !== point.kx || drawnY !== point.ky) {
        drawnX = point.kx; drawnY = point.ky;
        knob.style.transform = `translate(-50%, -50%) translate(${drawnX}px, ${drawnY}px)`;
        if (strength) direction.style.transform = `rotate(${Math.atan2(point.y, point.x) + Math.PI / 2}rad)`;
      }
      if (steering !== !!strength) {
        steering = !!strength;
        if (steering) base.classList.add('steering'); else base.classList.remove('steering');
      }
      if (run !== running) {
        run = running;
        if (run) base.classList.add('running'); else base.classList.remove('running');
      }
    };
    const update = (e, immediate = false) => {
      const x = this.stick.x, y = this.stick.y;
      if (sampleThumb(origin, e, reach, fixed, this.game.touchControls, this.stick, point)) moved = true;
      if (x !== this.stick.x || y !== this.stick.y) this._push();
      if (!mobile || immediate) paint();
      else if (frame == null) frame = requestGameFrame(paint);
    };
    const end = () => {
      spare = null;
      if (active === null) return;
      cancelPaint();
      drawnX = drawnY = 0;
      moved = run = steering = false;
      active = null; origin = null; home = null;
      base.classList.remove('active', 'steering', 'running');
      base.style.transform = '';
      knob.style.transform = 'translate(-50%, -50%)';
      this.stick.x = this.stick.y = 0;
      point.kx = point.ky = 0;
      this._push();
    };
    this._resetStick = end;
    const place = ({ id, x, y }) => {
      home ||= base.getBoundingClientRect();
      // Reuse the resting bounds on handoff: the current ring is already
      // translated and may be a long way from the new thumb.
      const { left, top, width, height } = home;
      reach = Math.max(24, width / 2 - 8);
      active = id;
      fixed = !!this.game.touchControls?.fixedStick;
      origin = fixed ? { x: left + width / 2, y: top + height / 2 } : { x, y };
      cancelPaint();
      moved = true;
      if (id !== ground) try { base.setPointerCapture(id); } catch { /* the window still follows the pointer */ }
      base.classList.add('active');
      update({ clientX: x, clientY: y }, true);
    };
    // A drag on open ground near a floating joystick can start a run. The
    // canvas retains the touch ID so another finger can still aim or orbit.
    this.startGroundStick = (x, y) => {
      if (active !== null || this.game.touchControls?.fixedStick || this.game.pvpScene) return false;
      const rect = base.getBoundingClientRect();
      if (!rect.width || !rect.height) return false;
      const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
      const left = cx < window.innerWidth / 2;
      const beside = left ? x < window.innerWidth * .44 : x > window.innerWidth * .56;
      if (!beside || Math.abs(y - cy) > Math.max(rect.height * 1.5, window.innerHeight * .26)) return false;
      home = rect;
      place({ id: ground, x, y });
      return true;
    };
    this.groundMove = touch => { if (active === ground) update(touch); };
    this.groundEnd = () => { if (active === ground) end(); };
    base.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      const point = { id: e.pointerId, x: e.clientX, y: e.clientY };
      if (active === ground) return;
      if (active !== null && !e.isPrimary) {
        if (spare === null && e.pointerType === 'touch') spare = point;
        return;
      }
      // A new primary press also recovers from a lift the browser never sent.
      spare = null;
      place(point);
    });
    window.addEventListener('pointermove', (e) => {
      if (e.pointerId === active) update(e);
      else if (spare && e.pointerId === spare.id) { spare.x = e.clientX; spare.y = e.clientY; }
    }, { passive: true });
    // A normal lift can hand off to a thumb already on the stick. Cancel
    // stops the gesture outright, for example when the OS takes the touch.
    window.addEventListener('pointerup', (e) => {
      if (e.pointerId === active && spare) {
        const next = spare;
        spare = null;
        place(next);
      } else if (e.pointerId === active) end();
      else if (e.pointerId === spare?.id) spare = null;
    });
    window.addEventListener('pointercancel', (e) => {
      if (e.pointerId === active) end();
      else if (e.pointerId === spare?.id) spare = null;
    });
  }
}
