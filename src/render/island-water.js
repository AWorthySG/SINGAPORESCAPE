import { TERRAIN } from '../data/world.js';
import { GROUND_CHUNK } from './island-mesh.js';
import { waterDetailPlan } from './terrainfx.js';
import { shoreReflections } from './waterdepth.js';

const CHUNK_LIMIT = 32;

// Reeds and reflections need small lists of water and shore features, not a
// copy of the old terrain canvas. Build those lists only by the camera.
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
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        if (world.terrainAt(x, y) !== TERRAIN.WATER) continue;
        const water = waterDetailPlan(world, x0, y0, x1, y1);
        const refl = shoreReflections(world, x0, y0, x1, y1);
        return { fx: { water, refl } };
      }
    }
    return null;
  }
}
