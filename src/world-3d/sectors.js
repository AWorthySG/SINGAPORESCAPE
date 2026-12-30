import { TILE } from '../config.js';
import { RELIEF_STEP, MAX_LEVEL } from '../game/relief.js';

// The four screen edges in tile units. For example the right edge is
// depth * width / (2 * focal) - dot(right, point - eye) >= -pad.
// Take the most favourable corner of a whole section for *each* plane.
// This may admit extra objects, but cannot reject an object whose padded
// projection is visible. Allow room for water, banks and the highest ramp.
const mid = (MAX_LEVEL + 1) * RELIEF_STEP / TILE / 2;
const rise = mid + .5;
const SPAN = 8;
const SLOTS = 256;

export class CameraSectors {
  constructor() {
    this.planes = new Float64Array(5 * 4);
    this.keys = new Float64Array(SLOTS);
    this.margins = new Float64Array(SLOTS);
    this.revision = 0;
  }

  update(view) {
    const { eye, forward, up, right } = view;
    const h = view.width / (2 * view.focal), v = view.height / (2 * view.focal);
    const planes = this.planes;
    let changed = !this.revision;
    for (let i = 0; i < 5; i++) {
      const side = i < 2 ? right : up;
      const f = i < 2 ? h : i < 4 ? v : 1;
      const s = i === 4 ? 0 : (i & 1) ? 1 : -1;
      const a = forward[0] * f + side[0] * s;
      const b = forward[1] * f + side[1] * s;
      const c = forward[2] * f + side[2] * s;
      const off = (mid - eye[1]) * b - eye[0] * a - eye[2] * c + rise * Math.abs(b);
      const breadth = Math.abs(a) + Math.abs(c);
      const k = i * 4;
      if (planes[k] === a && planes[k+1] === c && planes[k+2] === off && planes[k+3] === breadth) continue;
      planes[k] = a; planes[k+1] = c; planes[k+2] = off; planes[k+3] = breadth;
      changed = true;
    }
    if (changed) {
      this.revision++;
      this.keys.fill(NaN);
    }
  }

  // Minimum screen padding required by any point in the section. Objects
  // have different radii, especially bosses and long station platforms.
  margin(x, z, half) {
    const p = this.planes;
    if (p[16]*x + p[17]*z + p[18] + p[19]*half < .0999) return Infinity;
    let pad = 0;
    for (let k = 0; k < 16; k += 4) {
      pad = Math.max(pad, -(p[k]*x + p[k+1]*z + p[k+2] + p[k+3]*half));
    }
    return pad - .0001;
  }

  outside(x, z, pad) {
    if (!this.revision) return false;
    const a = Math.floor(x / SPAN), b = Math.floor(z / SPAN);
    const slot = (a & 15) + ((b & 15) << 4);
    const key = a + b * 65536;
    if (this.keys[slot] !== key) {
      this.keys[slot] = key;
      this.margins[slot] = this.margin((a + .5) * SPAN, (b + .5) * SPAN, SPAN / 2);
    }
    return this.margins[slot] > pad;
  }
}
