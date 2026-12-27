import { clearGameTimer, requestGameFrame, setGameTimeout } from '../core/loop-controller.js';

// Mouse / touch / keyboard input. Reports screen-space coordinates; the game
// translates those into world/UI interactions.
export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.mx = 0;
    this.my = 0;
    this.inside = false;
    this.handlers = { left: null, right: null, move: null, key: null };
    this._touchAt = -1e9;

    // A fast mouse can deliver several positions before a single paint.
    // Keep only the latest coordinates, never a DOM event or a queue of moves.
    let scheduled = false;
    const paintMove = () => {
      scheduled = false;
      if (!this._pendingMove) return;
      this._pendingMove = false;
      this._position();
      this.handlers.move?.(this.mx, this.my);
    };
    const queueMove = () => {
      this._pendingMove = true;
      if (!scheduled) { scheduled = true; requestGameFrame(paintMove); }
    };
    const invalidate = () => {
      this._rect = null;
      if (this.inside && this._clientX != null) queueMove();
    };
    window.addEventListener('scroll', invalidate, { passive: true, capture: true });
    for (const type of ['resize', 'orientationchange', 'pageshow']) window.addEventListener(type, invalidate);
    window.document?.addEventListener?.('fullscreenchange', invalidate);
    for (const type of ['resize', 'scroll']) window.visualViewport?.addEventListener?.(type, invalidate);
    if (window.ResizeObserver) new window.ResizeObserver(invalidate).observe(canvas);
    canvas.addEventListener('mousemove', (e) => {
      this._clientX = e.clientX;
      this._clientY = e.clientY;
      queueMove();
    }, { passive: true });
    canvas.addEventListener('mouseenter', (e) => {
      this.inside = true;
      this._clientX = e.clientX;
      this._clientY = e.clientY;
      invalidate();
    });
    canvas.addEventListener('mouseleave', () => { this.inside = this._pendingMove = false; });

    canvas.addEventListener('mousedown', (e) => {
      // A tap already ran the left handler on touchstart; skip the mousedown
      // the browser makes up from it, so each tap acts once.
      if (e.timeStamp - this._touchAt < 800) return;
      this._setMouse(e);
      if (e.button === 0) this.handlers.left?.(this.mx, this.my, e);
      else if (e.button === 2) this.handlers.right?.(this.mx, this.my, e);
    });

    canvas.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      // A long touch previews an actor. Don't also open the mouse menu.
      if (e.pointerType === 'touch' || this.touchId != null) return;
      this._setMouse(e);
      this.handlers.right?.(this.mx, this.my, e);
    });

    // Only count fingers that began on this canvas. The joystick and a
    // held skill button are independent, even during a pinch on the world.
    let pair = null, pending = null, timer = null, looking = null, steering = null;
    const fieldTouches = e => Array.from(e.targetTouches || e.touches || [])
      .filter(t => t.identifier !== steering);
    const stopLook = () => {
      looking?.view.release?.();
      pair?.view?.release?.();
      looking = pair = null;
    };
    const forget = () => {
      if (timer != null) clearGameTimer(timer);
      timer = pending = null;
    };
    const tap = () => {
      const saved = pending;
      forget();
      if (saved && this.touchId === saved.id && this.cameraGesture?.() === saved.view)
        this.handlers.left?.(saved.x, saved.y, { type: 'touchstart' });
    };
    const position = (touches, view) => {
      const a = touches[0], b = touches[1];
      return { x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2,
        span: Math.max(24, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)),
        first: a.identifier, second: b.identifier, view };
    };
    canvas.addEventListener('touchstart', (e) => {
      const touches = fieldTouches(e);
      const touch = e.changedTouches?.[0] || touches[0];
      if (!touch) return;
      const view = this.cameraGesture?.();
      if (this.touchId != null) this.handlers.contact?.('touchcancel', this.mx, this.my);
      forget();
      this._touchAt = e.timeStamp;
      if (pair || (view && touches.length >= 2)) {
        this.touchId = null;
        stopLook();
        pair = touches.length === 2 ? position(touches, view) : {view};
        return;
      }
      this.touchId = touch.identifier;
      this._setMouse(touch);
      if (view && touches.length === 1) {
        // Capture the original hit, even if the player moves under the other
        // thumb. Empty ground stays uncommitted until lift or an actual drag.
        const ground = this.openGround?.(this.mx, this.my) === true;
        pending = { x: this.mx, y: this.my, cx: touch.clientX, cy: touch.clientY,
          id: touch.identifier, view, ground };
        if (!ground) timer = setGameTimeout(tap, 84);
      } else this.handlers.left?.(this.mx, this.my, e);
    }, { passive: true });

    // Match the finger which started on the world, independent of a thumb
    // holding the joystick or a combat button. Never block page scrolling.
    const contact = event => {
      const moving = event.type === 'touchmove';
      if (steering != null) {
        const thumb = Array.from(event.changedTouches).find(t => t.identifier === steering);
        if (thumb) {
          this._touchAt = event.timeStamp;
          // A second thumb can hold a skill to aim without dropping movement.
          if (moving && this.canSteer?.()) this.pad?.groundMove?.(thumb);
          else { this.pad?.groundEnd?.(); steering = null; }
        }
      }
      if (pair) {
        const list = fieldTouches(event);
        const view = this.cameraGesture?.();
        this._touchAt = event.timeStamp;
        if (!list.length) stopLook();
        else if (list.length !== 2 || !view || pair.view !== view) pair = {view: pair.view};
        else {
          const next = position(list, view);
          if (pair.first === next.first && pair.second === next.second && event.type === 'touchmove') {
            // A pinch often shifts the midpoint as one thumb moves first.
            // Keep its original bearing and tilt. Two fingers travelling
            // together still pan or orbit the world.
            const start = next.start = pair.start || pair;
            const spanChange = Math.abs(next.span - start.span);
            const travel = Math.hypot(next.x - start.x, next.y - start.y);
            next.mode = pair.mode;
            if (!next.mode) {
              if (spanChange >= 4 && spanChange >= travel * .65) next.mode = 'pinch';
              else if (travel >= 8) next.mode = 'pan';
            }
            const last = pair.mode ? pair : start;
            if (next.mode === 'pinch' && this.pinchWorld) this.pinchWorld(next.span / last.span);
            else if (next.mode === 'pan') view.transform(next.x - last.x, next.y - last.y, 1);
            else if (next.mode === 'pinch') view.transform(0, 0, last.span / next.span);
          }
          pair = next;
        }
        return;
      }
      if (this.touchId == null) return;
      for (let i = 0; i < event.changedTouches.length; i++) {
        const touch = event.changedTouches[i];
        if (touch.identifier !== this.touchId) continue;
        const end = !moving;
        if (looking) {
          if (end || this.cameraGesture?.() !== looking.view) {
            this._touchAt = event.timeStamp;
            this.touchId = null;
            stopLook();
          } else {
            looking.view.transform(touch.clientX - looking.x, touch.clientY - looking.y, 1);
            looking.x = touch.clientX;
            looking.y = touch.clientY;
          }
          return;
        }
        if (pending) {
          const { view, ground, cx, cy } = pending;
          const dx = touch.clientX - cx, dy = touch.clientY - cy;
          const dragged = Math.hypot(dx, dy) >= (ground ? 9 : 6);
          if (event.type === 'touchcancel' || view !== this.cameraGesture?.()) {
            forget(); this.touchId = null; this._touchAt = event.timeStamp; return;
          }
          if (ground && dragged) {
            // Never turn a completed swipe into an accidental walk.
            if (end) { forget(); this.touchId = null; this._touchAt = event.timeStamp; return; }
            if (steering == null && this.pad?.startGroundStick?.(cx, cy)) {
              steering = this.touchId; this.touchId = null;
              forget();
              this.pad.groundMove(touch);
              return;
            }
            if (this.canLook?.()) {
              forget();
              looking = { view, x: touch.clientX, y: touch.clientY };
              view.transform(dx, dy, 1);
              return;
            }
          }
          if (end || dragged) tap();
          else continue;
        }
        if (end) {
          this._touchAt = event.timeStamp;
          this.touchId = null;
        }
        if (this.handlers.contact) {
          this._setMouse(touch);
          this.handlers.contact(event.type, this.mx, this.my);
        }
        break;
      }
    };
    for (const type of ['touchmove', 'touchend', 'touchcancel']) {
      canvas.addEventListener(type, contact, { passive: true });
    }
    this.cancelWorldTouches = () => {
      forget(); stopLook();
      if (steering != null) this.pad?.groundEnd?.();
      if (this.touchId != null) this.handlers.contact?.('touchcancel', this.mx, this.my);
      steering = null;
      this.touchId = this._rect = null;
      this._pendingMove = false;
    };
    window.addEventListener('blur', this.cancelWorldTouches);
    window.addEventListener('pagehide', this.cancelWorldTouches);
    window.addEventListener('orientationchange', this.cancelWorldTouches);
    window.document?.addEventListener?.('visibilitychange', () => { if (document.hidden) this.cancelWorldTouches(); });
    window.addEventListener('focus', invalidate);

    window.addEventListener('keydown', (e) => {
      // Ground-aim shortcuts may arrive between a move and its paint.
      if (this.inside && this._clientX != null && (!e.repeat || this._pendingMove)) this._position(true);
      this.handlers.key?.(e);
    });
  }

  _setMouse(e) {
    // Clicks and touch contacts supersede a queued hover and use live bounds.
    this._pendingMove = false;
    this._clientX = e.clientX;
    this._clientY = e.clientY;
    this._position(true);
  }

  _position(fresh = false) {
    if (fresh || !this._rect) this._rect = this.canvas.getBoundingClientRect();
    this.mx = this._clientX - this._rect.left;
    this.my = this._clientY - this._rect.top;
  }

  onLeftClick(fn) { this.handlers.left = fn; }
  onRightClick(fn) { this.handlers.right = fn; }
  onMove(fn) { this.handlers.move = fn; }
  onKey(fn) { this.handlers.key = fn; }
}

/** iPhone Safari scrolls the whole page up when the keyboard opens for a text
 *  box (the account form, a search box) and sometimes leaves it there after the
 *  keyboard closes, or keeps a slight zoom from a pinch that slipped through.
 *  The game still looks right, but every tap then lands a few pixels off, so
 *  buttons only answered a press just above them. Whenever no text box is in
 *  use, put the page back: scrolled to the top and at 100% zoom. */
export function guardPageShift(win = globalThis.window) {
  const doc = win?.document;
  if (!doc?.addEventListener || typeof win.scrollTo !== 'function') return;
  const typing = () => { const el = doc.activeElement; return !!el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName); };
  let busy = false;
  const reset = () => {
    if (typing() || busy) return;
    busy = true;
    try {
      // (Safari may report no scroll at all and still hold the visual viewport
      // off the top after the keyboard, so this runs whenever it's called.)
      const vv0 = win.visualViewport;
      if (win.scrollX || win.scrollY || (vv0 && (vv0.offsetTop || vv0.offsetLeft))) win.scrollTo(0, 0);
      for (const el of [doc.scrollingElement, doc.documentElement, doc.body]) if (el && (el.scrollTop || el.scrollLeft)) { el.scrollTop = 0; el.scrollLeft = 0; }
      // A leftover pinch zoom: nudging the viewport tag makes Safari snap back to 100%.
      const vv = win.visualViewport, meta = doc.querySelector('meta[name="viewport"]');
      if (vv && vv.scale > 1.01 && meta) {
        const c = meta.getAttribute('content');
        meta.setAttribute('content', c.replace(/maximum-scale=[\d.]+/, 'maximum-scale=1.01'));
        setGameTimeout(() => meta.setAttribute('content', c), 50);
      }
    } finally { busy = false; }
  };
  // Safari emits scroll and resize bursts as the keyboard and toolbar slide.
  // Repair the offset once when they settle instead of on every animation step.
  let timer;
  const schedule = (delay) => {
    if (timer != null) clearGameTimer(timer);
    timer = setGameTimeout(() => { timer = null; reset(); }, delay);
  };
  const settle = () => schedule(80);
  doc.addEventListener('focusout', settle, true);
  win.addEventListener('scroll', settle, { passive: true });
  win.visualViewport?.addEventListener?.('resize', settle);
  win.visualViewport?.addEventListener?.('scroll', settle);
  win.addEventListener('orientationchange', () => schedule(300));
  doc.addEventListener('visibilitychange', () => { if (!doc.hidden) settle(); });
  return reset;
}

// Controls you tap fast and often. A quick second tap on them must never zoom.
// A live skill on the second thumb already fires on release. A synthetic
// click here would press it again and cancel a deliberately queued combo.
const PLAY_SURFACE = '#game-canvas, #joystick, #attack-btn, #interact-btn, #target-btn, #step-btn, .ability-btn, .lb-skill, .lb-stick, .lb-field canvas, .camp-stick, .camp-action, .camp-move';

/** iPad / iPhone Safari ignores user-scalable=no, so a quick double tap or a
 *  two-finger press can zoom the whole game mid-fight. The CSS touch-action
 *  rules do most of the work; this is the belt and braces for WebKit: no pinch
 *  gestures, no double-click zoom, and a quick second tap on the play surface
 *  is swallowed (those controls act on pointerdown, so nothing is lost; buttons
 *  that act on click are left alone so a quick second tap still clicks). */
export function guardTouchZoom(doc = globalThis.document) {
  if (!doc?.addEventListener) return;
  const stop = (e) => { if (e.cancelable) e.preventDefault(); };
  const active = { passive: false };
  const playGesture = (e) => { if (e.target?.closest?.(PLAY_SURFACE)) stop(e); };
  doc.addEventListener('gesturestart', playGesture, active);
  doc.addEventListener('gesturechange', playGesture, active);
  doc.addEventListener('dblclick', playGesture, active);
  // Keep cancellable touchmove handlers off the page and scrolling panels.
  // The controls themselves already use touch-action: none.
  const win = doc.defaultView || globalThis.window;
  if (win && ('GestureEvent' in win || 'ongesturestart' in win)) {
    doc.getElementById?.('game-canvas')?.addEventListener('touchmove', (e) => {
      if (e.touches?.length > 1 && typeof e.scale === 'number' && e.scale !== 1) stop(e);
    }, active);
  }
  let lastEnd = -1e9;
  doc.addEventListener('touchend', (e) => {
    const quick = e.timeStamp - lastEnd < 300;
    lastEnd = e.timeStamp;
    if (quick && e.target?.closest?.(PLAY_SURFACE)) stop(e);
  }, active);
}

/** A tap only becomes a 'click' when it is the only touch on screen, so with a
 *  thumb on the joystick (or Attack held) a second finger tapping a panel tab,
 *  a bag slot or the special orb did nothing. Quick, still second-finger taps
 *  are turned into clicks here. The play-surface controls act on pointer
 *  events already; a long press is left to the touch card, and a real click
 *  the browser might still send for the same tap is dropped. */
export function clickSecondFingerTaps(doc = globalThis.document) {
  if (!doc?.addEventListener) return;
  const downs = new Map();
  let made = null;
  doc.addEventListener('pointerdown', (e) => {
    // A new touch means any click after this belongs to it, not to the tap we
    // clicked for: forget that one, so a quick ordinary tap on the same tab or
    // slot (the browser never sent a click for the second-finger tap) isn't
    // taken for its duplicate and dropped.
    made = null;
    if (e.pointerType !== 'touch' || e.isPrimary) return;
    downs.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.timeStamp, el: e.target });
  }, true);
  doc.addEventListener('pointercancel', (e) => downs.delete(e.pointerId), true);
  doc.addEventListener('pointerup', (e) => {
    const d = downs.get(e.pointerId);
    if (!d) return;
    downs.delete(e.pointerId);
    // The finger often lands on a tab's SVG icon (or a path in it), which has
    // no click(): click the nearest HTML element around it instead, so the
    // click still bubbles up to the tab's listener.
    let el = d.el;
    while (el && typeof el.click !== 'function') el = el.parentElement;
    if (!el?.isConnected || el.closest?.(PLAY_SURFACE)) return;
    if (e.timeStamp - d.t > 400 || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 12) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
    made = { el, t: e.timeStamp };
    el.click();
  }, true);
  doc.addEventListener('click', (e) => {
    if (e.isTrusted && made && (e.target === made.el || made.el.contains?.(e.target)) && e.timeStamp - made.t < 500) {
      e.stopImmediatePropagation(); e.preventDefault();
    }
    if (e.isTrusted) made = null;
  }, true);
}
