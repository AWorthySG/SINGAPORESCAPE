import { requestGameFrame, cancelGameFrame, gameNow } from '../core/loop-controller.js';
import { clamp } from '../core/utils.js';

const MAX_ZOOM = 5;
const MOVE_MS = 190;

/** View coordinates are in map units. Projection and hit testing use CSS pixels. */
export function mapFrame(width, height, mapWidth, mapHeight, view) {
  const fit = Math.min(width / mapWidth, height / mapHeight);
  const scale = fit * view.zoom;
  const bound = (value, span, limit) => span >= limit ? limit / 2 : clamp(value, span / 2, limit - span / 2);
  const cx = bound(view.x, width / scale, mapWidth);
  const cy = bound(view.y, height / scale, mapHeight);
  const left = width / 2 - cx * scale, top = height / 2 - cy * scale;
  return { width, height, fit, scale, left, top, x: cx, y: cy, zoom: view.zoom };
}

/** A change in scale keeps the world point under the cursor or pinch in place. */
export function zoomMapAt(frame, x, y, zoom, previousX = x, previousY = y) {
  const scale = frame.fit * zoom;
  return { x: (previousX - frame.left) / frame.scale - (x - frame.width / 2) / scale,
    y: (previousY - frame.top) / frame.scale - (y - frame.height / 2) / scale, zoom };
}

/** Reserve a legible label near its pin and keep it inside the map frame. */
export function placeMapLabel(used, frame, x, y, w, h, gap, side = 'top') {
  if (w > frame.width - 8 || h > frame.height - 8) return null;
  const sides = { top: [x - w / 2, y - h - gap], bottom: [x - w / 2, y + gap],
    left: [x - w - gap, y - h / 2], right: [x + gap, y - h / 2] };
  for (const [lx, ly] of [sides[side], ...Object.values(sides)]) {
    const left = clamp(lx, 4, frame.width - w - 4), top = clamp(ly, 4, frame.height - h - 4);
    const box = { left, top, right: left + w, bottom: top + h };
    if (x >= left - 2 && x <= box.right + 2 && y >= top - 2 && y <= box.bottom + 2) continue;
    if (used.some((b) => left < b.right + 3 && box.right + 3 > b.left && top < b.bottom + 2 && box.bottom + 2 > b.top)) continue;
    used.push(box);
    return box;
  }
  return null;
}

export class MapViewport {
  constructor(el, mapWidth, mapHeight, { draw, select, still, focus, focusLabel, start }) {
    this.el = el;
    this.mapWidth = mapWidth;
    this.mapHeight = mapHeight;
    this.draw = draw;
    this.still = still;
    this.home = { x: mapWidth / 2, y: mapHeight / 2, zoom: 1 };
    this.view = { ...this.home };
    this.target = this.view;
    this.pointers = new Map();

    const bar = document.createElement('div');
    bar.className = 'map-zoom';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Map controls');
    bar.innerHTML = `
      <button type="button" data-zoom="out" aria-label="Zoom out" title="Zoom out (−)">−</button>
      <button type="button" data-zoom="fit" aria-label="Fit full map" title="Fit full map (0)">1×</button>
      <button type="button" data-zoom="in" aria-label="Zoom in" title="Zoom in (+)">+</button>
      <button type="button" data-zoom="centre"></button>`;
    el.before(bar);
    const [minus, fit, plus, centre] = bar.querySelectorAll('button');
    minus.addEventListener('click', () => this.zoom(1 / 1.45));
    plus.addEventListener('click', () => this.zoom(1.45));
    fit.addEventListener('click', () => this.move(this.home));
    centre.textContent = focusLabel;
    centre.addEventListener('click', () => {
      const point = focus();
      if (point) this.centre(point, Math.max(point.zoom ?? 2, this.target.zoom));
    });
    let lastZoom;
    this.updateControls = (view) => {
      if (lastZoom === view.zoom) return;
      lastZoom = view.zoom;
      minus.disabled = view.zoom <= 1;
      plus.disabled = view.zoom >= MAX_ZOOM;
      fit.textContent = `${Number(view.zoom.toFixed(2))}×`;
    };

    const local = (e) => {
      const r = el.getBoundingClientRect();
      return {
        x: (e.clientX - r.left) * el.offsetWidth / r.width - el.clientLeft,
        y: (e.clientY - r.top) * el.offsetHeight / r.height - el.clientTop,
      };
    };
    el.addEventListener('wheel', (e) => {
      if (!e.deltaY) return;
      e.preventDefault();
      const pixels = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientHeight : 1);
      this.zoom(Math.exp(clamp(-pixels, -240, 240) * 0.003), local(e));
    }, { passive: false });
    el.addEventListener('keydown', (e) => {
      if (e.target !== el || e.altKey || e.ctrlKey || e.metaKey) return;
      switch (e.key) {
        case '+': case '=': this.zoom(1.45); break;
        case '-': this.zoom(1 / 1.45); break;
        case '0': this.move(this.home); break;
        case 'ArrowLeft': this.pan(44, 0); break;
        case 'ArrowRight': this.pan(-44, 0); break;
        case 'ArrowUp': this.pan(0, 44); break;
        case 'ArrowDown': this.pan(0, -44); break;
        default: return;
      }
      e.preventDefault();
      e.stopPropagation();
    });
    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || this.pointers.size >= 2) return;
      // A tap during a coast stops the map without selecting a destination.
      this.stopTap = this.sliding;
      if (!this.pointers.size) {
        cancelGameFrame(this.raf);
        this.target = this.view;
        this.updateControls(this.view);
      }
      this.vx = this.vy = 0;
      this.motionAt = e.timeStamp;
      this.sliding = false;
      const p = local(e);
      this.pointers.set(e.pointerId, p);
      if (this.pointers.size !== 1) {
        this.dragging = true;
        el.setPointerCapture(e.pointerId);
      } else {
        this.start = p;
        this.dragging = false;
      }
    });
    el.addEventListener('pointermove', (e) => {
      const prev = this.pointers.get(e.pointerId);
      if (!prev) return;
      const p = local(e);
      let second;
      if (this.pointers.size > 1) {
        for (const candidate of this.pointers.values()) if (candidate !== prev) second = candidate;
      }
      this.pointers.set(e.pointerId, p);
      if (second) {
        const before = Math.hypot(prev.x - second.x, prev.y - second.y);
        const after = Math.hypot(p.x - second.x, p.y - second.y);
        const f = this.frame();
        if (before >= 2 && f) {
          const z = clamp(f.zoom * after / before, 1, MAX_ZOOM);
          this.move(zoomMapAt(f, (p.x + second.x) / 2, (p.y + second.y) / 2, z,
            (prev.x + second.x) / 2, (prev.y + second.y) / 2), false);
        }
      } else if (this.dragging || Math.hypot(p.x - this.start.x, p.y - this.start.y) >= 5) {
        this.dragging = true;
        if (!el.hasPointerCapture(e.pointerId)) el.setPointerCapture(e.pointerId);
        const dx = p.x - prev.x, dy = p.y - prev.y;
        const dt = clamp(e.timeStamp - this.motionAt, 4, 80);
        this.motionAt = e.timeStamp;
        const mix = 1 - Math.exp(-dt / 26);
        this.vx += (dx / dt - this.vx) * mix;
        this.vy += (dy / dt - this.vy) * mix;
        this.pan(dx, dy, false);
      }
    });
    const end = (e) => {
      if (!this.pointers.delete(e.pointerId)) return;
      if (this.pointers.size) {
        // Lifting the first finger ends pinching. Start any following flick
        // with fresh samples from the remaining finger.
        this.vx = this.vy = 0;
        this.motionAt = e.timeStamp;
        return;
      }
      if (e.type === 'pointerup' && e.pointerType === 'touch' && this.dragging &&
          e.timeStamp - this.motionAt < 85 && !this.still()) this.glide();
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('lostpointercapture', end);
    el.addEventListener('pointerleave', (e) => { if (!el.hasPointerCapture(e.pointerId)) end(e); });
    el.addEventListener('click', (e) => {
      if (e.detail && (this.dragging || this.stopTap)) { e.preventDefault(); e.stopImmediatePropagation(); return; }
      if (select) select(local(e), this.frame());
    }, true);
    this.resize = new ResizeObserver(() => {
      if (el.isConnected) this.refresh(); else this.destroy();
    });
    this.resize.observe(el);
    // `start`: open already at that view (as centre(start, zoom, false) would
    // put it), measuring and painting once instead of twice.
    if (start) this.view = this.target = this.frame(start) ?? start;
    this.refresh();
  }

  frame(view = this.view) {
    const { clientWidth, clientHeight } = this.el;
    return clientWidth && clientHeight ? mapFrame(clientWidth, clientHeight, this.mapWidth, this.mapHeight, view) : null;
  }

  refresh() {
    const f = this.frame();
    if (f) this.draw(f);
    this.updateControls(this.target);
  }

  centre(point, zoom, animate = true) { this.move({ x: point.x, y: point.y, zoom }, animate); }

  zoom(factor, point) {
    const f = this.frame(this.target);
    if (!f) return;
    this.move(zoomMapAt(f, point?.x ?? f.width / 2, point?.y ?? f.height / 2, clamp(f.zoom * factor, 1, MAX_ZOOM)));
  }

  pan(dx, dy, animate = true) {
    const f = this.frame(animate ? this.target : this.view);
    if (f) this.move({ x: f.x - dx / f.scale, y: f.y - dy / f.scale, zoom: f.zoom }, animate);
  }

  // Velocity is in CSS px/ms. Integrating exponential drag over each frame
  // keeps the stopping point consistent on a 30 Hz or 120 Hz display.
  glide() {
    const speed = Math.hypot(this.vx, this.vy);
    if (speed < .15 || this.view.zoom <= 1) return;
    const scale = Math.min(1, 2.6 / speed);
    let vx = this.vx * scale, vy = this.vy * scale;
    let last = gameNow();
    cancelGameFrame(this.raf);
    this.sliding = true;
    const step = time => {
      if (!this.el.isConnected || this.pointers.size || !this.sliding || this.still()) {
        this.sliding = false;
        return;
      }
      const f = this.frame(), dt = time - last;
      if (!f || dt > 120) { this.sliding = false; return; }
      last = time;
      const decay = Math.exp(-dt / 165);
      const travel = 165 * (1 - decay) / f.scale;
      const target = this.frame({ x: f.x - vx * travel, y: f.y - vy * travel, zoom: f.zoom });
      if (!target) return;
      vx = target.x === f.x && dt > 0 ? 0 : vx * decay;
      vy = target.y === f.y && dt > 0 ? 0 : vy * decay;
      this.view = this.target = target;
      this.refresh();
      if (Math.abs(vx) + Math.abs(vy) > .03) this.raf = requestGameFrame(step);
      else this.sliding = false;
    };
    this.raf = requestGameFrame(step);
  }

  move(view, animate = true) {
    this.sliding = false;
    cancelGameFrame(this.raf);
    this.target = this.frame(view) ?? view;
    if (!animate || this.still()) {
      this.view = this.target;
      // A pinch can send two streams of moves before the next paint.
      // Preserve both anchor changes, drawing only their final result.
      if (this.pointers.size) {
        this.raf = requestGameFrame(() => { if (this.el.isConnected) this.refresh(); });
      } else this.refresh();
      return;
    }
    const from = this.frame() ?? this.view, to = this.target, start = gameNow();
    const step = (now) => {
      if (!this.el.isConnected) return;
      const t = 1 - (1 - clamp((now - start) / MOVE_MS, 0, 1)) ** 3;
      const zoom = from.zoom + (to.zoom - from.zoom) * t;
      // Interpolate screen translation along with scale so a fixed zoom anchor
      // stays put during the animation as well as at its destination.
      this.view = { zoom, x: (from.x * from.zoom * (1 - t) + to.x * to.zoom * t) / zoom,
        y: (from.y * from.zoom * (1 - t) + to.y * to.zoom * t) / zoom };
      this.refresh();
      if (t < 1) this.raf = requestGameFrame(step);
    };
    this.raf = requestGameFrame(step);
  }

  destroy() {
    this.sliding = false;
    cancelGameFrame(this.raf);
    this.resize.disconnect();
    this.pointers.clear();
  }

  resume() {
    this.resize.observe(this.el);
    this.move(this.target, false);
  }
}
