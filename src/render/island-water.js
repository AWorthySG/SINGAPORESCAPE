import { TILE } from '../config.js';
import { TERRAIN } from '../data/world.js';
import { GROUND_CHUNK } from './island-mesh.js';
import { waterDetailPlan } from './terrainfx.js';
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
  }

  visible(world, x0, y0, x1, y1) {
    if (this.world !== world || this.terrain !== world.terrain) {
      this.cache.clear();
      this.world = world;
      this.terrain = world.terrain;
    }

    const out = this.inView;
    out.length = 0;
    const span = GROUND_CHUNK;
    for (let cy = Math.floor(y0 / span); cy <= Math.floor(y1 / span); cy++) {
      for (let cx = Math.floor(x0 / span); cx <= Math.floor(x1 / span); cx++) {
        const key = cy * Math.ceil(world.width / span) + cx;
        let chunk = this.cache.get(key);
        if (chunk === undefined) chunk = this.build(world, cx * span, cy * span);
        else this.cache.delete(key);
        this.cache.set(key, chunk);
        if (chunk) out.push(chunk);
      }
    }
    while (this.cache.size > CHUNK_LIMIT) this.cache.delete(this.cache.keys().next().value);
    return out;
  }

  build(world, x0, y0) {
    const x1 = Math.min(world.width, x0 + GROUND_CHUNK);
    const y1 = Math.min(world.height, y0 + GROUND_CHUNK);
    const foam = [];
    let wet = false;
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        if (world.terrainAt(x, y) !== TERRAIN.WATER) continue;
        wet = true;
        for (const [sx, sy, dx, dy] of SHORE_SIDES) {
          const lx = x + dy, ly = y - dx;
          if (lx < 0 || lx >= world.width || ly < 0 || ly >= world.height || world.terrainAt(lx, ly) === TERRAIN.WATER) continue;
          const style = regionalShoreStyle(world, world.zoneAt?.(lx, ly), lx, ly);
          if (style?.opacity === 0) continue;
          foam.push({ x: (x + sx) * TILE, y: (y + sy) * TILE, dx, dy, ...(style && { style }) });
        }
      }
    }
    if (!wet) return null;
    const water = waterDetailPlan(world, x0, y0, x1, y1);
    const refl = shoreReflections(world, x0, y0, x1, y1);
    return { fx: { water, refl, shore: foam } };
  }

  /** One foam stroke per visible shore style when the water raster refreshes. */
  drawFoam(ctx, ox, oy, vw, vh, timeMs, still) {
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
