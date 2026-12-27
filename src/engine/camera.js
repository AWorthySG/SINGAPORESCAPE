import { TILE } from '../config.js';
import { makeProjection, worldToScreen as tiltToScreen, screenToWorld as tiltToWorld, liftedTile } from '../render/projection.js';
import { edgeLift, MAX_LEVEL, RELIEF_STEP } from '../game/relief.js';

// Camera centred on a world pixel point, with smooth follow.
const FRAME_MS = 1000 / 60;   // the follow's `smoothing` is per frame at this rate
const JUMP_PX = TILE * 3;     // a target moving further than this in one frame jumped
export const MIN_WORLD_ZOOM = .6;
export const MAX_WORLD_ZOOM = 1.8;
export const MAX_LENS_ZOOM = 1.6;
export function boundedZoom(value, max = MAX_WORLD_ZOOM) {
  if (!Number.isFinite(value)) return 1;
  const n = Math.min(max, Math.max(MIN_WORLD_ZOOM, value));
  return Math.abs(n - 1) < 1e-6 ? 1 : n;
}
export class Camera {
  constructor() {
    this.cx = 0; // world-pixel x at the centre of the viewport
    this.cy = 0;
    this.viewW = 0;
    this.viewH = 0;
    this.zoom = 1;     // screen pixels per world pixel
    this.snapped = false;
    this.vx = 0; this.vy = 0;   // the follow spring's velocity (world px per ms)
    this._tx = null; this._ty = null;   // where the target was last frame
    // The screen's own zoom (set on resize) times a small cinematic push-in
    // (fights, boss entrances; see cinematics.js). Kept apart so a resize never
    // loses the push-in and the push-in never drifts the screen's zoom.
    this.screenW = 0;
    this.screenH = 0;
    this.baseZoom = 1;
    this.zoomMul = 1;
    this.userZoom = 1;   // 2.5D world scale, independent of the HUD and cinematics
    this.lensZoom = 1;   // 3D focal length multiplier, independent of camera distance
    this.panX = this.panY = 0;
    this.dpr = 1;      // canvas pixels per CSS pixel, for the renderer's transform
    // The depth view's tilt (0 flat; the renderer eases it, see depthview.js).
    // Taps and the hover tile go through the same projection the world is drawn with.
    this.tilt = 0;
    this.reliefSlopes = false;   // WebGL shows the full east/west slope of raised ground
    this._pj = { tilt: -1 };
  }

  /** The tilted view's projection (render/projection.js), or null while flat. */
  proj() {
    if (!(this.tilt > 0)) return null;
    const pj = this._pj;
    if (pj.tilt !== this.tilt || pj.vw !== this.viewW || pj.vh !== this.viewH) makeProjection(this.tilt, this.viewW, this.viewH, pj);
    return pj;
  }

  /** Size the view to a screen of w x h CSS pixels at the given zoom: the view
   *  (viewW/viewH) is measured in world pixels, so a bigger zoom shows less. */
  resize(w, h, zoom = 1, dpr = this.dpr) {
    this.screenW = w;
    this.screenH = h;
    this.baseZoom = zoom;
    this.dpr = dpr;
    this._applyZoom();
  }

  /** Push the view in (k > 1) or back out about the screen centre. The view and
   *  both conversions below use the same zoom, so taps and the hover marker
   *  still land on the right tile mid-zoom. */
  setZoomMul(k) {
    if (k === this.zoomMul) return;
    this.zoomMul = k;
    this._applyZoom();
  }

  setUserZoom(multiplier) {
    this.userZoom = boundedZoom(multiplier);
    this._applyZoom();
  }

  get worldZoom() { return this.view3d ? this.lensZoom : this.userZoom; }
  get maxWorldZoom() { return this.view3d ? MAX_LENS_ZOOM : MAX_WORLD_ZOOM; }

  setWorldZoom(value) {
    if (this.view3d) this.lensZoom = boundedZoom(value, MAX_LENS_ZOOM);
    else this.setUserZoom(value);
  }

  // Drag by the difference between two inverse-projected points. Only the
  // camera moves, keeping hover, clicks, combat cues and HUD in agreement.
  panBy(dx, dy, world) {
    this._clampView(world);
    const oldX = this.cx, oldY = this.cy;
    const x = Math.min(TILE * 6, this.viewW * .35);
    const y = Math.min(TILE * 6, this.viewH * .35);
    this.cx += Math.max(-x, Math.min(x, this.panX + dx)) - this.panX;
    this.cy += Math.max(-y, Math.min(y, this.panY + dy)) - this.panY;
    this._clampView(world);
    this.panX += this.cx - oldX;
    this.panY += this.cy - oldY;
    if (this._tx != null) {
      this._tx += this.cx - oldX;
      this._ty += this.cy - oldY;
    }
  }

  _applyZoom() {
    this.zoom = this.baseZoom * this.zoomMul * this.userZoom;
    this.viewW = this.screenW / this.zoom;
    this.viewH = this.screenH / this.zoom;
  }

  /**
   * Follow a world-pixel target (usually the player's centre) on a critically
   * damped spring: it eases into a walk and out of a stop without overshoot,
   * and keeps the same lag behind a walking target as the old per-frame lerp
   * did (`smoothing` is still that lerp's amount per 60fps frame; 1 snaps).
   *
   * Solve the spring once over the line the target walked this frame.
   * Following the continuous path avoids variable lag on uneven phone frames
   * and costs the same after a hitch. For a teleport follow the arrival only.
   */
  follow(targetX, targetY, smoothing = 0.18, clampRect = null, dt = 1000 / 60) {
    // A jump or travel resets the offset. An ordinary step keeps it.
    if (!this.snapped || smoothing >= 1 || (this._tx != null &&
        (Math.abs(targetX + this.panX - this._tx) > JUMP_PX || Math.abs(targetY + this.panY - this._ty) > JUMP_PX))) {
      this.panX = this.panY = 0;
    }
    targetX += this.panX;
    targetY += this.panY;
    if (!this.snapped || smoothing >= 1) {
      this.cx = targetX;
      this.cy = targetY;
      this.vx = this.vy = 0;
      this.snapped = true;
    } else if (dt > 0) {
      const tau = -FRAME_MS / Math.log(1 - Math.max(1e-4, smoothing));   // the old lerp's lag (ms)
      const omega = 2 / tau;   // a critically damped spring with that lag behind a steady walk
      const px = this._tx ?? targetX, py = this._ty ?? targetY;
      const jump = Math.abs(targetX - px) > JUMP_PX || Math.abs(targetY - py) > JUMP_PX;
      const dx = jump ? 0 : targetX - px, dy = jump ? 0 : targetY - py;
      const ex = targetX - dx - this.cx, ey = targetY - dy - this.cy;
      const z = omega * dt, decay = Math.exp(-z);
      // Response to the starting gap, plus its integral for constant target
      // velocity. The series avoids subtracting nearly equal small numbers.
      const gap = z < .001 ? z * z * (.5 - z / 3 + z * z / 8) : 1 - (1 + z) * decay;
      const ramp = z < .001 ? z * z * (1 / 6 - z / 12 + z * z / 40) : 1 - (2 - (2 + z) * decay) / z;
      this.cx += ex * gap + dx * ramp + this.vx * dt * decay;
      this.cy += ey * gap + dy * ramp + this.vy * dt * decay;
      this.vx = (this.vx * (1 - z) + ex * omega * z) * decay + dx * gap / dt;
      this.vy = (this.vy * (1 - z) + ey * omega * z) * decay + dy * gap / dt;
    }
    this._tx = targetX; this._ty = targetY;
    this._clampView(clampRect);
  }

  _clampView(clampRect) {
    if (clampRect && !this.view3d) {
      // Tilted, the view reaches further up (and wider at the top) than down:
      // keep that whole shape inside the world (render/projection.js).
      const pj = this.proj();
      const halfW = pj ? pj.fw / 2 : this.viewW / 2, up = pj ? this.viewH / 2 - pj.fy0 : this.viewH / 2;
      const down = pj ? pj.fy0 + pj.fh - this.viewH / 2 : this.viewH / 2;
      const worldW = clampRect.width * TILE, worldH = clampRect.height * TILE;
      // Only clamp if the world is larger than the viewport on that axis
      // (held against an edge, the spring stops rather than winding up).
      if (worldW > halfW * 2) { const c = Math.max(halfW, Math.min(worldW - halfW, this.cx)); if (c !== this.cx) { this.cx = c; this.vx = 0; } }
      if (worldH > up + down) { const c = Math.max(up, Math.min(worldH - down, this.cy)); if (c !== this.cy) { this.cy = c; this.vy = 0; } }
    }
  }

  get originX() { return this.cx - this.viewW / 2; }
  get originY() { return this.cy - this.viewH / 2; }

  worldToScreen(wx, wy) {
    if (this.view3d) return this.view3d.worldToScreen(wx, wy);
    const pj = this.proj();
    if (pj) { const p = tiltToScreen(pj, wx, wy, this.cx, this.cy); return { x: p.x * this.zoom, y: p.y * this.zoom }; }
    return { x: (wx - this.originX) * this.zoom, y: (wy - this.originY) * this.zoom };
  }

  screenToWorld(sx, sy) {
    if (this.view3d) return this.view3d.screenToWorld(sx, sy);
    const pj = this.proj();
    if (pj) { const w = tiltToWorld(pj, sx / this.zoom, sy / this.zoom, this.cx, this.cy); return { x: w.x, y: w.y }; }
    return { x: sx / this.zoom + this.originX, y: sy / this.zoom + this.originY };
  }

  /** Convert a screen pixel to a tile coordinate. With the world's raised
   *  ground (`relief`, game/relief.js), the tile drawn there: a hilltop is
   *  drawn higher up the screen than the flat tile under the same point. */
  screenToTile(sx, sy, relief = null) {
    const w = this.screenToWorld(sx, sy);
    if (relief && !this.view3d) {
      const column = w.x / TILE, fractionX = column - Math.floor(column);
      return liftedTile(w.x, w.y, (x, y, o) => edgeLift(relief, x, y, o, fractionX, this.reliefSlopes), MAX_LEVEL * RELIEF_STEP + RELIEF_STEP, {}, TILE);
    }
    return { x: Math.floor(w.x / TILE), y: Math.floor(w.y / TILE) };
  }
}

/**
 * Critically damped spring towards `target` (the "smooth damp" used by game
 * cameras): eases in and out without overshoot, and gives the same motion at
 * any frame rate. `st` carries the velocity between calls ({ v: 0 } to start);
 * `smoothMs` is roughly the time it takes to arrive.
 */
export function smoothDamp(cur, target, st, smoothMs, dtMs) {
  const omega = 2 / Math.max(1, smoothMs);
  const x = omega * Math.max(0, dtMs);
  const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  const change = cur - target;
  const temp = (st.v + omega * change) * dtMs;
  st.v = (st.v - omega * temp) * decay;
  return target + (change + temp) * decay;
}
