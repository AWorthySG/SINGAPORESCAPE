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
  const push = Math.hypot(x, y), dead = controls.deadZone / 100;
  if (push <= dead) { stick.x = stick.y = 0; return; }
  const travel = (push - dead) / (1 - dead) * controls.sensitivity / 100;
  const scale = (STICK_DEAD + Math.min(1, travel) * (1 - STICK_DEAD)) / push;
  stick.x = x * scale; stick.y = y * scale;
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

  _push() {
    let kx = 0, ky = 0;
    for (const k of this.keys) { const d = KEY_DIRS[k]; kx += d[0]; ky += d[1]; }
    const km = Math.hypot(kx, ky);
    if (km > 0) { kx /= km; ky /= km; }
    // Releasing one device must not stop a player still steering on another.
    if (km > 0) this.game.setMoveInput(kx, ky);
    else if (this.stick.x || this.stick.y) this.game.setMoveInput(this.stick.x, this.stick.y, true);
    else this.game.setMoveInput(this.controller.x, this.controller.y);
  }

  setController(x, y) {
    if (this.controller.x === x && this.controller.y === y) return;
    this.controller.x = x;
    this.controller.y = y;
    this._push();
  }

  // An explicit Auto command supersedes a previous keyboard direction,
  // including a key whose release was lost when focus moved to a menu.
  releaseKeys() {
    if (!this.keys.size) return;
    this.keys.clear();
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
    this.reset = reset;   // also when a PvP match takes over the keys (main.js)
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
    let active = null, origin = null, home = null, reach = 1;
    // A second touch that lands on the stick while it is steering (a thumb
    // rolling or re-planting): it takes over when the old touch lifts.
    let spare = null;
    const point = { kx: NaN, ky: NaN, x: 0, y: 0 };
    const update = (e) => {
      const kx = point.kx, ky = point.ky;
      stickVector(e.clientX - origin.x, e.clientY - origin.y, reach, point);
      if (kx !== point.kx || ky !== point.ky) {
        knob.style.transform = `translate(-50%, -50%) translate(${point.kx}px, ${point.ky}px)`;
      }
      // High-rate touchscreens can deliver several samples between draws.
      // A thumb moving within the dead zone only needs the knob updated.
      const x = this.stick.x, y = this.stick.y;
      tuneStick(point, this.game.touchControls, this.stick);
      if (x !== this.stick.x || y !== this.stick.y) this._push();
    };
    const end = () => {
      spare = null;
      if (active === null) return;
      active = null; origin = null; home = null;
      base.classList.remove('active');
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
      const { left, right, top, bottom, width, height } = home;
      reach = Math.max(24, width / 2 - 8);
      active = id;
      const fixed = this.game.touchControls?.fixedStick;
      origin = fixed ? { x: left + width / 2, y: top + height / 2 } : { x, y };
      const tx = Math.min(window.innerWidth - 4 - right, Math.max(4 - left, x - left - width / 2));
      const ty = Math.min(window.innerHeight - 4 - bottom, Math.max(4 - top, y - top - height / 2));
      base.style.transform = fixed ? '' : `translate(${tx}px, ${ty}px)`;
      try { base.setPointerCapture(id); } catch { /* the window still follows the pointer */ }
      base.classList.add('active');
      update({ clientX: x, clientY: y });
    };
    base.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      const point = { id: e.pointerId, x: e.clientX, y: e.clientY };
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
