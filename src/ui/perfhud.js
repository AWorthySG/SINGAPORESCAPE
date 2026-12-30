// Settings > Show performance: a small readout at the edge of the screen, so a
// player can screenshot what is slow on their own phone (Safari on an iPhone
// has no profiler to hand). It shows, over the last few seconds: frames per
// second, median and worst-5% time between world draws, and visible hitches;
// time spent updating, drawing and running the rest of the game loop; the
// slowest update and draw; the canvas's resolution and how far it
// was scaled down; whether the slow-frame trim and low graphics are on; how
// many creatures are drawn and how many monsters are alive nearby; the bag's
// size; the chat's lines per second; and menu opening times through the next
// paint opportunity. With WebGL terrain it also shows, a frame on average,
// how long copying WebGL's picture of the ground into the 2D canvas takes and
// how long the ground-effects layer's upload takes; that layer's size and
// tier (full, or capped for slow frames); the canvas's size in megapixels;
// Automatic's step; and the graphics chip's name, so a screenshot from a real
// phone or laptop says whether the copy is worth avoiding there. What is left
// of a frame goes on the browser's own painting and waiting, and on the little
// script that runs outside the game loop: HUD redraws put off to an animation
// frame of their own (ui.js _soon, the bag, the notice lane) and timers, a few
// per cent of the script in a test fight.
//
// main.js only loads this module once the setting is on, then calls frame()
// once a frame. Off, it costs nothing (the ground's copy and upload are only
// timed while it is on); on, a few clock reads a frame, and the
// words change at most twice a second. It only reads the game, never changes it.
import { requestGameFrame } from '../core/loop-controller.js';
import { GRAPHICS_PRESETS } from '../render/phonePerformance.js';
import { worldCreatureScale } from '../render/creatureanim.js';
import { TILE } from '../config.js';
import { now } from '../core/utils.js';

export const WINDOW_MS = 5000;   // the figures cover the last five seconds
export const REFRESH_MS = 500;   // ...and the words change at most twice a second
const PAUSE_MS = 2000;           // a gap this long is a hidden tab, not a slow frame
const HITCH_MS = 80;             // visible even when playing at a stable 30 fps
const CAP = 1024;                // frames kept: five seconds even at 120fps
const MENU_CAP = 32;

/** The q-th quantile (0..1) of an ascending list, by nearest rank: 0.5 is the
 *  median, 0.95 the time only the slowest 5% of frames go over. */
export function quantile(sorted, q) {
  const n = sorted.length;
  if (!n) return 0;
  return sorted[Math.min(n - 1, Math.max(0, Math.ceil(q * n) - 1))];
}

/** Figures for a run of frames: `gaps` is the time between frames (ms), and
 *  for each frame `upd`, `ren` and `work` the ms in the game's update, in the
 *  renderer, and in all of the frame's script (those two, the minimap and the
 *  rest). The slowest update and drawing say which of them made the slow
 *  frames (a game tick's kills and loot, say). Null for no frames. */
export function frameFigures(gaps, upd, ren, work) {
  const n = gaps.length;
  if (!n) return null;
  let total = 0, u = 0, r = 0, w = 0, uMax = 0, rMax = 0, hitches = 0;
  for (let i = 0; i < n; i++) {
    total += gaps[i]; u += upd[i]; r += ren[i]; w += work[i];
    if (gaps[i] >= HITCH_MS) hitches++;
    if (upd[i] > uMax) uMax = upd[i];
    if (ren[i] > rMax) rMax = ren[i];
  }
  const sorted = Float64Array.from(gaps).sort();
  return {
    frames: n, fps: total > 0 ? n * 1000 / total : 0, frameMs: total / n,
    p50: quantile(sorted, 0.5), p95: quantile(sorted, 0.95), upd: u / n, ren: r / n, work: w / n, updMax: uMax, renMax: rMax,
    longest: sorted[n - 1], hitches,
  };
}

/** How many creatures are drawn (alive or keeling over, and in the camera's
 *  view, with the renderer's room for big ones) and how many monsters are
 *  alive, among `npcs` (the ones near the player). */
export function creatureCounts(npcs, cam) {
  let drawn = 0, alive = 0;
  const ox = cam.originX, oy = cam.originY, vw = cam.viewW, vh = cam.viewH;
  for (const n of npcs) {
    if (n.attackable && !n.ally) alive++;
    if (!n.alive && !(n.deathT > 0)) continue;
    const pad = 48 * worldCreatureScale(n.def);
    const cx = n.x * TILE + TILE / 2 - ox, cy = n.y * TILE + TILE / 2 - oy;
    if (cx >= -pad && cy >= -pad && cx <= vw + pad && cy <= vh + pad) drawn++;
  }
  return { drawn, alive };
}

/** Filled slots in the bag, and its size (it grows as it fills). */
export function bagCounts(inv) {
  const slots = inv?.slots || [];
  let used = 0;
  for (const s of slots) if (s) used++;
  return { used, size: slots.length };
}

/** Lines a second from [lines, ms] pairs, one pair per refresh. */
export function perSecond(hist) {
  let n = 0, ms = 0;
  for (const [k, d] of hist) { n += k; ms += d; }
  return ms > 0 ? n * 1000 / ms : 0;
}

const ms = (x) => (x >= 100 ? String(Math.round(x)) : x.toFixed(1));
const mpx = (px) => (px / 1e6).toFixed(2);

/** The ground's copy (WebGL's picture into the 2D canvas) and the upload of
 *  its effects layer, as ms a frame averaged over a run of frames, and the
 *  slowest copy. Null for no frames. */
export function groundTimes(copy, upload) {
  const n = copy.length;
  if (!n) return null;
  let c = 0, u = 0, copyMax = 0;
  for (let i = 0; i < n; i++) {
    c += copy[i]; u += upload[i];
    if (copy[i] > copyMax) copyMax = copy[i];
  }
  return { copy: c / n, copyMax, upload: u / n };
}

/** A graphics chip's name short enough for one line: ANGLE's wrapper and
 *  Direct3D's shader details dropped, and cut to `max` characters. */
export function gpuLabel(name, max = 44) {
  if (typeof name !== 'string' || !name.trim()) return 'unknown';
  let s = name.trim();
  const angle = /^ANGLE \((.*)\)$/.exec(s);
  if (angle) s = angle[1];
  s = s.replace(/, Unspecified Version$/, '').replace(/ Direct3D.*$/, '').replace(/\s+/g, ' ');
  return s.length > max ? s.slice(0, max - 1) + '…' : s;
}

/** The ground's lines: copy and upload times and the effects layer (with
 *  WebGL terrain), the canvas on a phone's short readout (the long one has
 *  its own line), and the graphics chip. */
export function groundLines(g, compact = false) {
  const lines = [];
  if (g.webgl) {
    const t = g.times;
    if (t) lines.push(`${compact ? 'Ground copy' : 'ground copy'} ${ms(t.copy)} · max ${ms(t.copyMax)} · upload ${ms(t.upload)} ms`);
    lines.push(`${compact ? 'Layer' : 'ground layer'} ${g.layerPx ? `${mpx(g.layerPx)} Mpx ${g.tier || ''}`.trim() : 'off (flat view)'}`);
  }
  if (compact) {
    lines.push(`Canvas ${mpx(g.canvasPx)} Mpx @${g.dpr.toFixed(2)}x${g.profile === 'automatic' ? ' · step ' + g.step : ''}`);
  }
  lines.push('GPU ' + gpuLabel(g.gpu, compact ? 30 : 44));
  return lines;
}

export function menuFigures(samples) {
  return [...samples].filter(([, times]) => times.length).map(([name, times]) => {
    const sorted = [...times].sort((a, b) => a - b);
    return { name, count: times.length, p50: quantile(sorted, 0.5), p95: quantile(sorted, 0.95) };
  });
}

/** The readout's lines, from PerfHud.figures(). */
export function perfText(f) {
  const lines = [];
  if (f.frames) {
    lines.push(`${f.fps.toFixed(1)} fps · frame p50 ${ms(f.p50)} · p95 ${ms(f.p95)}`);
    lines.push(`script ${f.work.toFixed(1)} of ${ms(f.frameMs)} ms a frame`);
    lines.push(`upd ${f.upd.toFixed(1)} · draw ${f.ren.toFixed(1)} · rest ${Math.max(0, f.work - f.upd - f.ren).toFixed(1)}`);
    lines.push(`slowest upd ${ms(f.updMax)} · draw ${ms(f.renMax)}`);
    if (f.longest != null) lines.push(`longest frame ${ms(f.longest)} ms · ${f.hitches} at ${HITCH_MS}+ ms`);
  } else lines.push('measuring…');
  lines.push(`canvas ${f.canvasW}×${f.canvasH} · ${mpx(f.canvasW * f.canvasH)} Mpx · ${f.dpr.toFixed(2)} of ${+f.deviceDpr.toFixed(2)}x`);
  const quality = f.world3d ? '3D' : f.performanceDepth ? 'Performance 2.5D' : `low gfx ${f.low ? 'on' : 'off'}`;
  const step = f.profile === 'automatic' ? ` · auto step ${f.step | 0}` : '';
  lines.push(`res ${Math.round(f.autoScale * 100)}% · trim ${f.trim ? 'on' : 'off'} · ${quality}${step}`);
  if (f.profile && GRAPHICS_PRESETS[f.profile]) {
    const target = f.targetHz ? f.targetHz + ' fps target' : 'native refresh';
    lines.push(GRAPHICS_PRESETS[f.profile] + ' · ' + target);
  } else if (f.batteryFrameRate) lines.push('Battery mode · 30 fps world draw cap');
  if (typeof f.webglTerrain === 'boolean') lines.push(f.webglTerrain ? 'Terrain · WebGL' : 'Terrain · Canvas fallback');
  if (f.webglTerrain && f.batchedGroundSprites > 0) lines.push(`Ground artwork · ${f.batchedGroundSprites} tiles batched`);
  if (f.world3d) lines.push(`3D · ${f.world3d.pages} terrain sections · ${f.world3d.crowd} crowd load`);
  if (f.ground) lines.push(...groundLines(f.ground));
  lines.push(`mobs ${f.drawn} drawn · ${f.alive} alive near`);
  lines.push(`bag ${f.bagUsed}/${f.bagSize} · chat ${f.chat.toFixed(1)} lines/s`);
  if (f.menus?.length) lines.push('Menu opening (ms, p50 / p95)', ...f.menus.map(({ name, count, p50, p95 }) =>
    `${name} ${ms(p50)} / ${ms(p95)} · ${count} opens`));
  return lines.join('\n');
}

export class PerfHud {
  /** `scale()` gives main.js's resolution step for slow frames (autoScale);
   *  `island()` and `depth()` the renderer's IslandGround and DepthView, whose
   *  ground copy and upload it times while it is on. Without a page (the
   *  tests) it keeps its words in `text` alone. */
  constructor(game, canvas, scale = () => 1, usesWebGLTerrain = () => undefined, groundSpriteCount = () => 0,
    island = () => null, depth = () => null, world3d = () => null) {
    this.game = game;
    this.canvas = canvas;
    this.scale = scale;
    this.usesWebGLTerrain = usesWebGLTerrain;
    this.groundSpriteCount = groundSpriteCount;
    this.island = island;
    this.depth = depth;
    this.world3d = world3d;
    const ground = island();
    if (ground) { ground.timing = true; ground.copyMs = ground.uploadMs = 0; }
    // The last CAP frames, a ring: when each was, its gap, and its timings.
    this.at = new Float64Array(CAP); this.gap = new Float64Array(CAP);
    this.upd = new Float64Array(CAP); this.ren = new Float64Array(CAP); this.work = new Float64Array(CAP);
    this.copy = new Float64Array(CAP); this.upload = new Float64Array(CAP);
    this.count = 0; this.head = 0; this.lastT = 0;
    // Room to copy the last five seconds out in order at each refresh.
    this._win = Array.from({ length: 6 }, () => new Float64Array(CAP));
    this.shownAt = -1;
    // Chat lines the game sends (game.msg), counted between refreshes.
    this.chatLines = 0;
    this.chatHist = [];
    this.menuSamples = new Map();
    this.menuVersion = 0;
    this._unchat = game.bus?.on('chat', () => { this.chatLines++; });
    this.text = 'measuring…';
    this.el = this.node = null;
    if (typeof document !== 'undefined') {
      const el = this.el = document.createElement('div');
      el.className = 'perf-hud';
      el.setAttribute('aria-hidden', 'true');
      this.node = el.appendChild(document.createTextNode(this.text));
      (document.getElementById('game-root') || document.body).appendChild(el);
    }
  }

  /** The second frame follows the first opportunity to paint the open menu. */
  menuOpen(name, visible, start = now()) {
    if (typeof requestAnimationFrame !== 'function') return;
    const version = ++this.menuVersion;
    requestGameFrame(() => requestGameFrame(() => {
      if (this.menuVersion !== version || globalThis.document?.hidden || !visible()) return;
      const duration = now() - start;
      if (duration < 0 || duration >= PAUSE_MS) return;
      const times = this.menuSamples.get(name) || [];
      if (!this.menuSamples.has(name)) this.menuSamples.set(name, times);
      times.push(duration);
      if (times.length > MENU_CAP) times.shift();
    }));
  }

  /** One frame that started at `t` (main.js's clock) and spent `upd` ms in
   *  game.update() and `ren` in renderer.render(); `work` is all of its
   *  script, read here, as the last thing the frame does. */
  frame(t, upd, ren, work = now() - t) {
    const gap = this.lastT ? t - this.lastT : 0;
    this.lastT = t;
    const [copy, upload] = this._takeGround();
    if (gap > 0 && gap < PAUSE_MS) {
      const i = this.head;
      this.at[i] = t; this.gap[i] = gap; this.upd[i] = upd; this.ren[i] = ren; this.work[i] = work;
      this.copy[i] = copy; this.upload[i] = upload;
      this.head = (i + 1) % CAP;
      if (this.count < CAP) this.count++;
    }
    // Back from a hidden tab: the chat's lines a second shouldn't count the time away.
    if (this.shownAt < 0 || gap >= PAUSE_MS) this.shownAt = t;
    else if (t - this.shownAt >= REFRESH_MS) this.refresh(t);
  }

  /** A hidden tab or intentionally resting world should never count as a hitch. */
  resetFrameGap() { this.lastT = 0; this._takeGround(); }

  /** The ground's copy and upload ms since the last frame, and start again. */
  _takeGround() {
    const ground = this.island();
    const out = this._groundPair ||= [0, 0];
    out[0] = ground?.copyMs || 0; out[1] = ground?.uploadMs || 0;
    if (ground) ground.copyMs = ground.uploadMs = 0;
    return out;
  }

  /** The ground's figures for groundLines(), or null without a renderer. */
  _ground(times) {
    const ground = this.island();
    if (!ground) return null;
    const game = this.game, c = this.canvas;
    return {
      webgl: !!this.usesWebGLTerrain(), times, layerPx: ground.layerPx || 0, tier: this.depth()?.tier || '',
      canvasPx: (c?.width || 0) * (c?.height || 0), dpr: game.camera?.dpr || 1,
      profile: game.graphicsProfile, step: game.autoRenderStep | 0, gpu: ground.gpuName,
    };
  }

  /** Work the figures out and change the words. */
  refresh(t) {
    this.chatHist.push([this.chatLines, t - this.shownAt]);
    if (this.chatHist.length > WINDOW_MS / REFRESH_MS) this.chatHist.shift();
    this.chatLines = 0;
    this.shownAt = t;
    const stats = this.game.performanceStats;
    const input = stats?.inputs?.latest;
    const save = stats?.saves?.latest;
    if (this.game.deviceProfile?.active === 'phone') {
      // The small overlay is a glance during play. Leave the full details
      // and expensive inventory / creature census to the dashboard.
      let count = 0, interval = 0, peak = 0, draw = 0, update = 0, copy = 0, copyMax = 0, upload = 0;
      for (let i = this.head; count < this.count; count++) {
        i = (i + CAP - 1) % CAP;
        if (this.at[i] < t - WINDOW_MS) break;
        interval += this.gap[i];
        peak = Math.max(peak, this.gap[i]);
        draw += this.ren[i];
        update += this.upd[i];
        copy += this.copy[i]; upload += this.upload[i];
        copyMax = Math.max(copyMax, this.copy[i]);
      }
      const scene = this.world3d();
      const ground = scene ? null : this._ground(count ? { copy: copy / count, copyMax, upload: upload / count } : null);
      this.text = count ? [
        Math.round(1000 * count / interval) + ' FPS · peak ' + ms(peak) + ' ms',
        'Draw ' + ms(draw / count) + ' · update ' + ms(update / count) + ' ms',
        'Input ' + (input == null ? '—' : ms(input)) + ' · save ' + (save == null ? '—' : ms(save)) + ' ms',
        ...(scene ? ['3D · ' + scene.actors + ' actors · ' + scene.pages + ' sections', 'Crowd load · ' + scene.crowd +
          (scene.width && scene.height ? ' · ' + scene.width + '×' + scene.height : '')]
          : ground ? groundLines(ground, true) : []),
      ].join('\n') : 'Measuring…';
    } else {
      this.text = perfText(this.figures(t));
      if (input != null) this.text += '\nLast input to draw · ' + ms(input) + ' ms';
      if (save != null) this.text += '\nLast save · ' + ms(save) + ' ms';
    }
    if (this.node) this.node.data = this.text;
  }

  /** Everything the readout shows, as of `t`. */
  figures(t) {
    const [g, u, r, w, cp, up] = this._win;
    let n = 0;
    for (let k = 0, i = this.head; k < this.count; k++) {
      i = (i + CAP - 1) % CAP;
      if (this.at[i] < t - WINDOW_MS) break;
      g[n] = this.gap[i]; u[n] = this.upd[i]; r[n] = this.ren[i]; w[n] = this.work[i];
      cp[n] = this.copy[i]; up[n] = this.upload[i]; n++;
    }
    const game = this.game, cam = game.camera, c = this.canvas;
    // The renderer has just asked for the same nearby list this frame, so this only reads it.
    const world3d = this.world3d();
    const counts = creatureCounts(game.nearbyNpcs?.() || [], cam);
    const bag = bagCounts(game.inventory);
    return {
      ...(frameFigures(g.subarray(0, n), u.subarray(0, n), r.subarray(0, n), w.subarray(0, n)) || { frames: 0 }),
      canvasW: c?.width || 0, canvasH: c?.height || 0, dpr: cam?.dpr || 1,
      deviceDpr: typeof devicePixelRatio === 'number' ? devicePixelRatio : 1, autoScale: this.scale(),
      world3d, webglTerrain: world3d ? true : this.usesWebGLTerrain(),
      batchedGroundSprites: world3d ? 0 : this.groundSpriteCount(),
      profile: game.graphicsProfile, step: game.autoRenderStep | 0, targetHz: game.worldFrameTarget,
      trim: !!game.fxTrim, low: !!game.lowFx, performanceDepth: !!game.performanceDepth, batteryFrameRate: !!game.batteryFrameRate,
      drawn: world3d?.actors ?? counts.drawn, alive: counts.alive,
      bagUsed: bag.used, bagSize: bag.size, chat: perSecond(this.chatHist),
      menus: menuFigures(this.menuSamples),
      ground: world3d ? null : this._ground(groundTimes(cp.subarray(0, n), up.subarray(0, n))),
    };
  }

  /** Take the readout off the screen and stop counting. */
  remove() {
    const ground = this.island();
    if (ground) { ground.timing = false; ground.copyMs = ground.uploadMs = 0; }
    this.menuVersion++;
    this._unchat?.();
    this._unchat = null;
    this.el?.remove();
    this.el = this.node = null;
  }
}
