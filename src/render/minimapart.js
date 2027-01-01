// The minimap's look: the ground in the colours of the painted ground
// textures (so it reads as the same pastel world, not a grey board), and
// what each creature shows as. Drawn by the UI's renderMinimap (ui.js); the
// terrain is painted once into a one-pixel-per-tile picture, so only these
// colour lookups and the dots are per-refresh work.
import { TERRAIN } from '../data/terrain.js';
import { paintMinimapArt, drawMinimapDecor, decorBuildings, decorNature } from './mapPaint.js';
import { mapPaintBusy, requestMapPaint } from './mapWorker.js';
export { ART_RGB, ART_INK, paintMinimapArt, drawMinimapDecor } from './mapPaint.js';
import { clearGameTimer, requestGameIdle } from '../core/loop-controller.js';
import { questNpcIds } from './worldlabels.js';

// Each terrain's colour: the average of its painted ground texture
// (assets/world/ground-<name>.webp), dark grass a shade deeper as the
// renderer bakes it, so lawns, paths, plazas and water read as on screen.
export const MINIMAP_RGB = {
  [TERRAIN.GRASS]: [145, 195, 101],
  [TERRAIN.DARKGRASS]: [124, 176, 88],
  [TERRAIN.PATH]: [224, 179, 124],
  [TERRAIN.SAND]: [247, 218, 171],
  [TERRAIN.STONE]: [228, 207, 184],   // warmed like the town paving's tint (renderer.js)
  [TERRAIN.WOOD]: [187, 140, 95],
  [TERRAIN.WATER]: [90, 189, 230],
};
// Where one kind of ground meets another, the tile on the far side is shaded
// this much, a soft edge like the world's kerbs and shorelines.
const EDGE_SHADE = 0.86;

// The flat backing depends only on the tile grid. Decorated pictures also
// include mutable world objects, so this comparison cannot validate them.
export function sameMinimapTerrain(a, b) {
  if (!a || !b || (a.country ?? null) !== (b.country ?? null) || a.width !== b.width || a.height !== b.height) return false;
  const left = a.terrain, right = b.terrain, count = a.width * a.height;
  if (left?.length !== count || right?.length !== count) return false;
  if (left === right) return true;
  for (let i = 0; i < count; i++) if (left[i] !== right[i]) return false;
  return true;
}

/** Fill `d` (RGBA, width x height) with the whole map's ground. */
export function paintMinimapTerrain(world, d) {
  const w = world.width, h = world.height, grass = MINIMAP_RGB[TERRAIN.GRASS];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const t = world.terrainAt(x, y);
    const col = MINIMAP_RGB[t] || grass;
    const edge = (y > 0 && world.terrainAt(x, y - 1) !== t) || (x > 0 && world.terrainAt(x - 1, y) !== t);
    const k = edge ? EDGE_SHADE : 1;
    const i = (y * w + x) * 4;
    d[i] = col[0] * k; d[i + 1] = col[1] * k; d[i + 2] = col[2] * k; d[i + 3] = 255;
  }
}

// Dot colours: two kinds for creatures, plus the quest marker drawn on top.
export const MINIMAP_DOT = { foe: '#E5484D', friend: '#FFF4D6', quest: '#FFD24A', ink: '#22304A' };

/** How a creature shows on the minimap: 'quest' (someone a quest in hand
 *  sends you to, or a moral choice waiting), 'foe' (anything you can fight)
 *  or 'friend' (townsfolk, shopkeepers, bankers...). */
export function minimapNpcKind(game, n) {
  if (n.attackable) return 'foe';
  if (game.world?.country) return n._spawnOpts?.overseasTown ? 'quest' : 'friend';
  if (game.moralPending?.(n) || questNpcIds(game).has(n.npcId)) return 'quest';
  return 'friend';
}

/** Distant crowds share a dot per two-tile cell. Cells stay fixed to the
 *  world so the dots don't regroup as the player walks. */
export function minimapFoeClusters(idle, zoom, cache = {}) {
  if (zoom > 1 || !idle.length) return idle;
  const cells = cache.cells ||= new Map(), rows = cache.rows ||= [];
  cells.clear();
  let used = 0;
  for (const n of idle) {
    const x = Math.floor(n.x / 2), y = Math.floor(n.y / 2);
    const k = x >= 0 && x < 65536 ? y * 65536 + x : x + ',' + y;
    let c = cells.get(k);
    if (c) { c.x += n.x; c.y += n.y; c.count++; }
    else {
      c = rows[used++] ||= {};
      c.x = n.x; c.y = n.y; c.count = 1;
      cells.set(k, c);
    }
  }
  rows.length = used;
  for (const c of rows) { c.x /= c.count; c.y /= c.count; }
  return rows;
}

// One path per colour. Moving to the start of every circle keeps the
// browser from joining two separate enemies with a filled chord. Idle
// packs stay translucent even if several dots land on the same pixel.
export function drawMinimapDots(ctx, foes, dots, x0, y0, scale, contrast) {
  const tau = Math.PI * 2;
  if (foes.length) {
    ctx.globalAlpha = contrast ? .8 : .6;
    for (let layer = 0; layer < 2; layer++) {
      ctx.fillStyle = layer ? (contrast ? '#fff' : MINIMAP_DOT.foe) : MINIMAP_DOT.ink;
      ctx.beginPath();
      for (const n of foes) {
        const x = x0 + n.x * scale, y = y0 + n.y * scale;
        const r = (n.count > 1 ? 2.6 : 1.65) + (layer ? 0 : .7);
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, tau);
      }
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // Draw the target and attackers over passive packs. Keep the
  // additional white border in colour-blind mode.
  if (!dots.length) return;
  dotLayer(ctx, dots, null, MINIMAP_DOT.ink, 2.5, contrast ? 3.3 : 2.5);
  if (contrast) dotLayer(ctx, dots, 1, '#fff', 2.6);
  dotLayer(ctx, dots, 0, MINIMAP_DOT.friend, 1.6);
  dotLayer(ctx, dots, 1, contrast ? '#D6336C' : MINIMAP_DOT.foe, 1.6);
}

function dotLayer(ctx, dots, filter, colour, size, enemySize = size) {
  let any = false;
  ctx.beginPath();
  for (let i = 0; i < dots.length; i += 3) {
    const kind = dots[i + 2];
    if (filter !== null && kind !== filter) continue;
    const r = kind ? enemySize : size;
    ctx.moveTo(dots[i] + r, dots[i + 1]);
    ctx.arc(dots[i], dots[i + 1], r, 0, Math.PI * 2);
    any = true;
  }
  if (!any) return;
  ctx.fillStyle = colour;
  ctx.fill();
}

/** A white square reticle reads separately from boss badges and quest diamonds. */
export function drawMinimapTarget(ctx, x, y) {
  const r = 6.5, short = 2.5;
  ctx.beginPath();
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    ctx.moveTo(x + sx * short, y + sy * r);
    ctx.lineTo(x + sx * r, y + sy * r);
    ctx.lineTo(x + sx * r, y + sy * short);
  }
  ctx.lineJoin = 'round';
  ctx.strokeStyle = MINIMAP_DOT.ink; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.75; ctx.stroke();
}

/** A painted patch of the sticker map as a canvas, or null with no DOM (tests). */
export function bakeMinimapPatch(world, x0, y0, tw, th, R, decor = true) {
  if (typeof document === 'undefined') return null;
  const cv = document.createElement('canvas');
  cv.width = tw * R; cv.height = th * R;
  const c = cv.getContext('2d');
  if (!c) return null;
  const img = c.createImageData(cv.width, cv.height);
  paintMinimapArt(world, img.data, x0, y0, tw, th, R);
  c.putImageData(img, 0, 0);
  if (decor) drawMinimapDecor(c, world, x0, y0, tw, th, R);
  return cv;
}

// The world map's picture (the whole map at two pixels a tile) took a phone
// most of a second on its first opening. It is baked in spare moments while
// you play instead, a band of rows at a time: the same picture, since a band
// paints exactly as that part of the whole does (see the chunk test). Opening
// early shows the flat ground until the decorated picture is ready.
export const MAP_BAND_ROWS = 10, MAP_DECOR_STEP = 1500;

/** A world map bake that can go a step at a time, or null with no DOM (tests).
 *  The steps: bands of ground, then the buildings, trees and rocks over it
 *  (a slice of them a step, in the order drawMinimapDecor draws them). */
export function startMapBake(world, W, H, R) {
  if (typeof document === 'undefined') return null;
  const cv = document.createElement('canvas');
  cv.width = W * R; cv.height = H * R;
  const c = cv.getContext('2d');
  if (!c) return null;
  const objs = world.objectsIn ? [...world.objectsIn(-12, -1, W + 1, H + 12)] : [];
  let row = 0, at = 0;   // at: how far through the buildings (then the trees: past objs.length)
  const end = objs.length * 2;
  return {
    get done() { return row >= H && at >= end; },
    /** Do the next step (`rows` rows of ground, or a slice of the decor); true once all is done. */
    step(rows = MAP_BAND_ROWS, n = MAP_DECOR_STEP) {
      if (row < H) {
        const k = Math.min(rows, H - row), img = c.createImageData(W * R, k * R);
        paintMinimapArt(world, img.data, 0, row, W, k, R);
        c.putImageData(img, 0, row * R);
        row += k;
      } else if (at < objs.length) {
        const to = Math.min(objs.length, at + n);
        decorBuildings(c, objs, at, to, 0, 0, R);
        at = to;
      } else if (at < end) {
        const to = Math.min(end, at + n);
        decorNature(c, objs, at - objs.length, to - objs.length, 0, 0, W, H, R);
        at = to;
      }
      return this.done;
    },
    /** The finished picture, doing whatever is left now. */
    finish() {
      while (!this.step(H, end)) { /* the rest at once */ }
      return cv;
    },
  };
}

/** Run `bake` a band at a time when the page has a spare moment (or at the
 *  latest every so often), then hand the picture to `done`. Returns a
 *  cancellation function so a handoff can release the old world immediately. */
export function bakeInSpareTime(bake, done) {
  let pending;
  const go = () => {
    if (!bake || bake.done) return;
    if (bake.step()) done(bake.finish());
    else pending = requestGameIdle(go, { timeout: 1500 });
  };
  pending = requestGameIdle(go, { timeout: 1500 });
  return () => {
    if (!bake) return;
    bake = done = null;
    if (typeof pending === 'symbol' || typeof globalThis.requestIdleCallback !== 'function') clearGameTimer(pending);
    else globalThis.cancelIdleCallback?.(pending);
  };
}

// The minimap's ground is baked in square chunks as you walk into them, a
// few per refresh, and the most recent ones kept (a bounded cache).
export const MM_CHUNK = 16, MM_ART_PX = 8, MM_CHUNK_CAP = 96, MM_BAKES_PER_DRAW = 3;
export class MinimapChunks {
  constructor(world) {
    this.world = world;
    this.map = new Map();
    this.pending = new Set();
  }
  dispose() {
    this.world = null;
    this.pending.clear();
    for (const image of this.map.values()) image.close?.();
    this.map.clear();
  }
  store(key, image) {
    if (!this.world) { image.close?.(); return; }
    this.map.set(key, image);
    if (this.map.size > MM_CHUNK_CAP) {
      const oldest = this.map.keys().next().value;
      this.map.get(oldest)?.close?.();
      this.map.delete(oldest);
    }
  }
  /** The chunk's canvas, baking it when the budget allows; null if not yet. */
  get(cx, cy, budget) {
    if (!this.world) return null;
    const key = cx * 4096 + cy;
    let cv = this.map.get(key);
    if (cv) { this.map.delete(key); this.map.set(key, cv); return cv; }   // most recently used last
    if (budget.n <= 0 || this.pending.has(key)) return null;
    // A busy painter is temporary. Keep the underlay and retry next refresh
    // without transferring that work to the player's frame.
    if (mapPaintBusy(MM_CHUNK, MM_CHUNK, MM_ART_PX)) {
      budget.n = 0;
      return null;
    }
    budget.n--;
    const x = cx * MM_CHUNK, y = cy * MM_CHUNK;
    const asyncPaint = requestMapPaint(this.world, x, y, MM_CHUNK, MM_CHUNK, MM_ART_PX, image => {
      this.pending.delete(key);
      if (image) this.store(key, image);
    });
    if (asyncPaint) {
      this.pending.add(key);
      return null;   // the flat backing map stays visible until the bitmap lands
    }
    cv = bakeMinimapPatch(this.world, x, y, MM_CHUNK, MM_CHUNK, MM_ART_PX);
    if (cv) this.store(key, cv);
    return cv;
  }
  /** Draw the ground round (px, py) into a W-wide box at `scale` px per tile.
   *  Returns false if any chunk is still waiting to be baked. */
  draw(ctx, px, py, W, H, scale) {
    const budget = { n: MM_BAKES_PER_DRAW };
    const left = px + 0.5 - W / 2 / scale, top = py + 0.5 - H / 2 / scale;
    const c0 = Math.floor(left / MM_CHUNK), c1 = Math.floor((left + W / scale) / MM_CHUNK);
    const r0 = Math.floor(top / MM_CHUNK), r1 = Math.floor((top + H / scale) / MM_CHUNK);
    const k = scale / MM_ART_PX, side = MM_CHUNK * scale;
    let whole = true;
    for (let cy = r0; cy <= r1; cy++) for (let cx = c0; cx <= c1; cx++) {
      const cv = this.get(cx, cy, budget);
      if (!cv) { whole = false; continue; }
      ctx.drawImage(cv, (cx * MM_CHUNK - left) * scale, (cy * MM_CHUNK - top) * scale, cv.width * k, side);
    }
    return whole;
  }
}

// ---------------- Landmark badges ----------------
// Small round sticker badges for the places you look for on a map: a navy
// ring, a pastel fill and a white glyph. Each is drawn once per size and
// pixel ratio and then copied.
export const BADGE = {
  bank: { fill: '#F5B82E' }, mrt: { fill: '#FFFFFF' }, shop: { fill: '#F28CB1' },
  smith: { fill: '#F39A4A' }, fish: { fill: '#5AB4E8' }, shrine: { fill: '#A98BE6' },
  boss: { fill: '#E5484D' }, gate: { fill: '#7E5BD6' }, ferry: { fill: '#91DCDC' },
};
/** Which badge (if any) a world object wears on the minimap. */
export function minimapObjectBadge(o) {
  const t = o.def.type;
  if (t === 'bank') return 'bank';
  if (t === 'transport') return 'mrt';
  if (t === 'ferry') return 'ferry';
  if (t === 'anvil' || t === 'furnace' || t === 'range' || t === 'craft' || t === 'fletch' || t === 'herblore'
    || t === 'saw' || t === 'kiln' || t === 'build' || t === 'homebench') return 'smith';   // (Construction's stations too)
  if (t === 'shrine' || t === 'gate_shrine') return 'shrine';
  if (t === 'gate') return 'gate';
  if (t === 'stall' || t === 'hawkstall') return 'shop';   // (your hawker stall too)
  return null;
}
/** Which badge a creature wears instead of its dot: bosses and shopkeepers. */
export function minimapNpcBadge(n) {
  if (n.def?.boss && !n.temporary) return 'boss';
  if (!n.attackable && (n.def?.shop || n.def?.role === 'shop')) return 'shop';
  if (!n.attackable && n.def?.role === 'bank') return 'bank';
  return null;
}
// Badges a small (phone) minimap keeps; the rest would crowd it.
export const BADGE_ESSENTIAL = new Set(['mrt', 'ferry', 'bank', 'boss', 'shop']);
export const MINIMAP_ZOOMS = [0.75, 1, 1.5];
const MINIMAP_ZOOM_MS = 190;

export function minimapZoomAt({ from, to, start }, now, still = false) {
  const t = still ? 1 : Math.max(0, Math.min(1, (now - start) / MINIMAP_ZOOM_MS));
  return t === 1 ? to : from + (to - from) * (1 - (1 - t) ** 3);
}

function glyph(c, kind, r) {
  c.fillStyle = '#fff'; c.strokeStyle = '#22304A';
  const s = r / 6;
  c.lineWidth = 1.1 * s; c.lineJoin = 'round'; c.lineCap = 'round';
  switch (kind) {
    case 'mrt':   // the red M, as on the world map
      c.strokeStyle = '#C0392B'; c.lineWidth = 1.7 * s;
      c.beginPath(); c.moveTo(-3 * s, 2.6 * s); c.lineTo(-3 * s, -2.6 * s); c.lineTo(0, 0.8 * s); c.lineTo(3 * s, -2.6 * s); c.lineTo(3 * s, 2.6 * s); c.stroke();
      break;
    case 'bank':   // a stack of coin
      c.beginPath(); c.ellipse(0, 1.2 * s, 3.2 * s, 1.5 * s, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      c.beginPath(); c.ellipse(0, -1 * s, 3.2 * s, 1.5 * s, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      break;
    case 'ferry':
      c.beginPath(); c.moveTo(-3.7 * s, -0.5 * s); c.lineTo(3.7 * s, -0.5 * s);
      c.lineTo(2.1 * s, 2.3 * s); c.lineTo(-2.2 * s, 2.3 * s); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.rect(-1.7 * s, -2.7 * s, 3.2 * s, 2.2 * s); c.fill(); c.stroke();
      break;
    case 'shop': {   // a shopping bag
      c.beginPath(); c.rect(-2.8 * s, -1 * s, 5.6 * s, 4.2 * s); c.fill(); c.stroke();
      c.beginPath(); c.arc(0, -1 * s, 1.6 * s, Math.PI, 0); c.stroke();
      break;
    }
    case 'smith':   // a hammer
      c.save(); c.rotate(-Math.PI / 4);
      c.beginPath(); c.rect(-0.7 * s, -1 * s, 1.4 * s, 5 * s); c.fill(); c.stroke();
      c.beginPath(); c.rect(-3 * s, -3.4 * s, 6 * s, 2.6 * s); c.fill(); c.stroke();
      c.restore();
      break;
    case 'fish':
      c.beginPath(); c.ellipse(-0.6 * s, 0, 2.6 * s, 1.7 * s, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(1.6 * s, 0); c.lineTo(3.4 * s, -1.6 * s); c.lineTo(3.4 * s, 1.6 * s); c.closePath(); c.fill(); c.stroke();
      break;
    case 'shrine': case 'gate': {   // a four-point sparkle
      c.beginPath();
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, q = i % 2 ? 1.2 * s : 3.6 * s; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
      c.closePath(); c.fill(); c.stroke();
      break;
    }
    case 'boss':   // a crown
      c.beginPath(); c.moveTo(-3.2 * s, 2.4 * s); c.lineTo(-3.2 * s, -2.2 * s); c.lineTo(-1.3 * s, -0.4 * s); c.lineTo(0, -2.8 * s);
      c.lineTo(1.3 * s, -0.4 * s); c.lineTo(3.2 * s, -2.2 * s); c.lineTo(3.2 * s, 2.4 * s); c.closePath(); c.fill(); c.stroke();
      break;
  }
}

const badgeCache = new Map();
/** A badge's picture (radius `r` in map units, at pixel ratio `dpr`), or null headless. */
export function badgeSprite(kind, r, dpr = 1) {
  const key = `${kind}|${r}|${dpr}`;
  if (badgeCache.has(key)) return badgeCache.get(key);
  let cv = null;
  if (typeof document !== 'undefined' && BADGE[kind]) {
    const pad = 2, side = Math.ceil((r + pad) * 2 * dpr);
    cv = document.createElement('canvas'); cv.width = side; cv.height = side;
    const c = cv.getContext('2d');
    if (c) {
      c.scale(dpr, dpr); c.translate(r + pad, r + pad);
      c.fillStyle = 'rgba(34,48,74,0.3)';   // the sticker's drop shadow
      c.beginPath(); c.arc(0, 1.2, r, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#22304A';
      c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
      c.fillStyle = BADGE[kind].fill;
      c.beginPath(); c.arc(0, 0, r - 1.2, 0, Math.PI * 2); c.fill();
      glyph(c, kind, r - 1.2);
    }
  }
  badgeCache.set(key, cv);
  return cv;
}

// ---------------- The ring ----------------
/** The minimap's compass ring as a picture (size W, map radius `mr`): a brass
 *  rim between navy lines, a soft inner shade, and a compass on the rim (a
 *  red N tab at the top, small ticks east, south and west). Null headless. */
export function minimapRing(W, mr, dpr = 1) {
  if (typeof document === 'undefined') return null;
  const cv = document.createElement('canvas');
  cv.width = cv.height = Math.ceil(W * dpr);
  const c = cv.getContext('2d');
  if (!c) return null;
  c.scale(dpr, dpr);
  const m = W / 2, outer = m - 1.2;
  // A soft shade just inside the rim, so the map sits under the ring.
  const g = c.createRadialGradient(m, m, mr * 0.72, m, m, mr);
  g.addColorStop(0, 'rgba(34,48,74,0)'); g.addColorStop(1, 'rgba(34,48,74,0.26)');
  c.fillStyle = g;
  c.beginPath(); c.arc(m, m, mr, 0, Math.PI * 2); c.fill();
  // Brushed brass lit from the upper left, like the atlas compass.
  const brass = c.createLinearGradient(0, 0, W, W);
  brass.addColorStop(0, '#B57032');
  brass.addColorStop(.24, '#FFDA80');
  brass.addColorStop(.51, '#D79741');
  brass.addColorStop(.74, '#F8C55E');
  brass.addColorStop(1, '#824629');
  c.lineWidth = outer - mr; c.strokeStyle = brass;
  c.beginPath(); c.arc(m, m, (outer + mr) / 2, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = '#22304A';
  c.lineWidth = 2; c.beginPath(); c.arc(m, m, outer, 0, Math.PI * 2); c.stroke();
  c.lineWidth = 1.4; c.beginPath(); c.arc(m, m, mr, 0, Math.PI * 2); c.stroke();
  // Compass ticks on the rim: east, south, west.
  const rim = (outer + mr) / 2;
  c.fillStyle = '#22304A';
  for (const a of [0, Math.PI / 2, Math.PI]) {
    c.save(); c.translate(m + Math.cos(a) * rim, m + Math.sin(a) * rim); c.rotate(a);
    c.beginPath(); c.moveTo(2.6, 0); c.lineTo(-1.6, -2); c.lineTo(-1.6, 2); c.closePath(); c.fill();
    c.restore();
  }
  // North: a red tab on the rim with a white N.
  const ny = m - rim;
  c.fillStyle = '#C0392B'; c.strokeStyle = '#22304A'; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(m, ny - 8.5); c.lineTo(m + 7, ny - 1); c.lineTo(m + 5, ny + 6); c.lineTo(m - 5, ny + 6); c.lineTo(m - 7, ny - 1); c.closePath();
  c.fill(); c.stroke();
  c.fillStyle = '#FFFFFF';
  c.font = '900 9px Nunito, "Baloo 2", system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('N', m, ny + 0.8);
  // The painted compass (UI-5) goes over the tab once it has loaded; the ring
  // is kept and redrawn every frame, so a late picture still shows.
  const art = compassArt();
  const north = () => { if (art.naturalWidth) c.drawImage(art, m - 10, ny - 11, 20, 20); };
  if (art?.complete) north(); else art?.addEventListener('load', north, { once: true });
  return cv;
}
const COMPASS_ICON = 'ui-compass';   // assets/icons/, one of icons.js's PLAY_ICONS
let _compass;
const compassArt = () => {
  if (_compass === undefined) {
    _compass = typeof Image === 'function' ? new Image() : null;
    if (_compass) _compass.src = `assets/icons/${COMPASS_ICON}.webp`;
  }
  return _compass;
};

/** The point on a circle of radius `r` round the middle of a W x H map in
 *  the direction of (dx, dy): where a rim arrow for something off the map goes. */
export function rimPoint(W, H, dx, dy, r) {
  const a = Math.atan2(dy, dx);
  return { x: W / 2 + Math.cos(a) * r, y: H / 2 + Math.sin(a) * r, a };
}
