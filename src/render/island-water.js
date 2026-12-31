import { TILE } from '../config.js';
import { TERRAIN } from '../data/world.js';
import { GROUND_CHUNK } from './island-mesh.js';
import { growBox, naturalStone, tileHash, waterDetailPlan } from './terrainfx.js';
import { shoreReflections } from './waterdepth.js';
import { regionalShoreStyle } from './region-ground.js';

const CHUNK_LIMIT = 32;
const DEFAULT_FOAM = { foam: '#daf3e4', opacity: .34 };
// Start corner and tangent of each clockwise tile edge. Its left-hand
// perpendicular points to land, and its right-hand one points into the water.
const SHORE_SIDES = [[0, 0, 1, 0], [1, 0, 0, 1], [1, 1, -1, 0], [0, 1, 0, -1]];

// Cache compact lists of reeds, reflections and shore edges near the camera.
export class IslandWater {
  constructor() {
    this.cache = new Map();
    this.inView = [];
    this.visibleCount = 0;
  }

  _reset(world) {
    if (this.world !== world || this.terrain !== world.terrain) {
      this.cache.clear();
      this.world = world;
      this.terrain = world.terrain;
      this.columns = Math.ceil(world.width / GROUND_CHUNK);
      this.visibleCount = 0;
      this.cx0 = undefined;
      this.inView.length = 0;
      this.hasShore = false;
    }
  }

  _prune() {
    const limit = Math.max(CHUNK_LIMIT, this.visibleCount);
    while (this.cache.size > limit) this.cache.delete(this.cache.keys().next().value);
  }

  warm(world, cx, cy, index) {
    this._reset(world);
    if (index >= CHUNK_LIMIT - this.visibleCount) return false;
    const key = cy * this.columns + cx;
    if (this.cache.has(key)) return false;
    this.cache.set(key, this.build(world, cx * GROUND_CHUNK, cy * GROUND_CHUNK));
    this._prune();
    return true;
  }

  visible(world, x0, y0, x1, y1) {
    this._reset(world);
    const out = this.inView;
    const span = GROUND_CHUNK;
    const cx0 = Math.floor(x0 / span), cx1 = Math.floor(x1 / span);
    const cy0 = Math.floor(y0 / span), cy1 = Math.floor(y1 / span);
    // Ripples animate independently of the shoreline plan. Most frames
    // cover the same chunks, even while the player walks along a river.
    if (cx0 === this.cx0 && cx1 === this.cx1 && cy0 === this.cy0 && cy1 === this.cy1) return out;
    out.length = 0;
    this.hasShore = false;
    this.visibleCount = Math.max(0, cx1 - cx0 + 1) * Math.max(0, cy1 - cy0 + 1);
    for (let cy = cy0; cy <= cy1; cy++) {
      for (let cx = cx0; cx <= cx1; cx++) {
        const key = cy * this.columns + cx;
        let chunk = this.cache.get(key);
        if (chunk === undefined) chunk = this.build(world, cx * span, cy * span);
        else this.cache.delete(key);
        this.cache.set(key, chunk);
        if (chunk) {
          out.push(chunk);
          if (chunk.fx.shore.length || chunk.banks.length) this.hasShore = true;
        }
      }
    }
    this._prune();
    this.cx0 = cx0; this.cx1 = cx1; this.cy0 = cy0; this.cy1 = cy1;
    return out;
  }

  build(world, x0, y0) {
    const x1 = Math.min(world.width, x0 + GROUND_CHUNK);
    const y1 = Math.min(world.height, y0 + GROUND_CHUNK);
    const foam = [], banks = [];
    let wet = false;
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        if (world.terrainAt(x, y) !== TERRAIN.WATER) continue;
        wet = true;
        for (const [sx, sy, dx, dy] of SHORE_SIDES) {
          const lx = x + dy, ly = y - dx;
          if (lx < 0 || lx >= world.width || ly < 0 || ly >= world.height) continue;
          const land = world.terrainAt(lx, ly);
          if (land === TERRAIN.WATER) continue;
          if (land === TERRAIN.WOOD || (land === TERRAIN.STONE && !naturalStone(world, lx, ly))) {
            const seed = tileHash(x, y, 165);
            banks.push({ x: (x + sx) * TILE - (dy > 0 ? 3 : dx < 0 ? TILE : 0),
              y: (y + sy) * TILE - (dx < 0 ? 3 : dy < 0 ? TILE : 0),
              across: !!dx, far: dx < 0 || dy > 0, start: 3 + seed * 7, length: 9 + seed * 10 });
          }
          const style = regionalShoreStyle(world, world.zoneAt?.(lx, ly), lx, ly);
          if (style?.opacity === 0) continue;
          foam.push({ x: (x + sx) * TILE, y: (y + sy) * TILE, dx, dy, ...(style && { style }) });
        }
      }
    }
    if (!wet) return null;
    const water = waterDetailPlan(world, x0, y0, x1, y1);
    const refl = shoreReflections(world, x0, y0, x1, y1);
    return { fx: { water, refl, shore: foam }, banks };
  }

  // Docks retain the original broken highlights above the GPU swell. Only
  // inspect the exposed edges cached at chunk creation, even on a wide bay.
  drawBanks(ctx, ox, oy, vw, vh, box) {
    for (const chunk of this.inView) {
      for (const edge of chunk.banks) {
        const x = edge.x - ox, y = edge.y - oy;
        if (x < -TILE || y < -TILE || x > vw || y > vh) continue;
        const { across, far, start, length } = edge;
        const w = across ? TILE : 3, h = across ? 3 : TILE;
        ctx.fillStyle = 'rgba(24,57,69,0.18)';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = 'rgba(179,224,218,0.29)';
        if (across) ctx.fillRect(x + start, y + (far ? 0 : 2), length, .8);
        else ctx.fillRect(x + (far ? 0 : 2), y + start, .8, length);
        growBox(box, x, y, w, h);
      }
    }
  }

  /** One foam stroke per visible shore style when the water raster refreshes. */
  drawFoam(ctx, ox, oy, vw, vh, timeMs, still, box) {
    const groups = new Map();
    for (const { fx } of this.inView) {
      for (const edge of fx.shore) {
        const x = edge.x - ox, y = edge.y - oy;
        if (x < -TILE || y < -TILE || x > vw + TILE || y > vh + TILE) continue;
        const style = edge.style || DEFAULT_FOAM;
        const group = groups.get(style);
        if (group) group.push(edge);
        else groups.set(style, [edge]);
      }
    }
    if (!groups.size) return;
    const time = still ? 0 : timeMs * .002;
    const alpha = ctx.globalAlpha ?? 1;
    ctx.save();
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    for (const [style, edges] of groups) {
      ctx.beginPath();
      for (const edge of edges) {
        const x = edge.x - ox, y = edge.y - oy, { dx, dy } = edge;
        const inset = 2.8, swell = 1.4 + Math.sin(time - edge.x * .037 - edge.y * .029) * 1.3;
        const sx = x - dy * inset, sy = y + dx * inset;
        if (box) growBox(box, Math.min(x, x + dx * TILE) - 6, Math.min(y, y + dy * TILE) - 6,
          Math.abs(dx) * TILE + 12, Math.abs(dy) * TILE + 12);
        ctx.moveTo(sx + dx * 1.5, sy + dy * 1.5);
        ctx.quadraticCurveTo(sx + dx * TILE / 2 - dy * swell, sy + dy * TILE / 2 + dx * swell,
          sx + dx * (TILE - 1.5), sy + dy * (TILE - 1.5));
      }
      ctx.strokeStyle = style.foam;
      ctx.globalAlpha = alpha * style.opacity;
      ctx.stroke();
    }
    ctx.restore();
  }
}
