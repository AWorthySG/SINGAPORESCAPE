import { TILE } from '../config.js';
import { TERRAIN } from '../data/world.js';
import { hasPuddle, puddleCentre } from '../render/weather.js';

// The ground remembers where you walked: soft footprints in sand, mud and wet
// paths that fade over half a minute, and rings spreading on the water when a
// foot comes down at the shore, on the tidal flats or in a rain puddle.
// Purely cosmetic. footfx.js reports each step here; the renderer draws the
// marks into the ground layer (render/groundmarks.js), so they tilt with it.
//
// Everything lives in fixed-size ring buffers (typed arrays), so walking all
// day never allocates: a new mark simply overwrites the oldest one.

export const PRINT_CAP = 64;      // footprints remembered (each step leaves two)
export const RIPPLE_CAP = 16;     // water rings at once
export const RIPPLE_LIFE_MS = 1100;

/** What kind of print a ground takes (0 = none). */
export const PRINT = { NONE: 0, SAND: 1, MUD: 2, WET: 3 };
// How long each kind lasts: sand keeps a crisp print longest, mud nearly as
// long, a wet path's print is soon smoothed over by the rain.
export const PRINT_LIFE_MS = [0, 36000, 40000, 22000];

// Wetness (Weather.wet, 0..1) above which an earth path is soft enough to print.
export const WET_PRINTS = 0.2;
// ...and above which the rain puddles are deep enough to ripple.
export const WET_PUDDLES = 0.22;

/**
 * The print a step leaves. `terrain` is the tile's ground, `wet` how wet the
 * ground is, `flat` whether the tile is a tidal flat (water at high tide,
 * mud you can cross at low tide).
 */
export function printKind(terrain, wet = 0, flat = false) {
  if (flat || terrain === TERRAIN.WATER) return PRINT.MUD;
  if (terrain === TERRAIN.SAND) return PRINT.SAND;
  // Earth paths go soft in the rain (and stay so while they dry); paving,
  // boardwalks and grass never take a print.
  if (terrain === TERRAIN.PATH && wet >= WET_PRINTS) return PRINT.WET;
  return PRINT.NONE;
}

/** How visible a print is `age` ms after it was made: solid at first, then a slow fade. */
export function printFade(age, kind) {
  const life = PRINT_LIFE_MS[kind] || 0;
  if (!life || age < 0 || age >= life) return 0;
  const k = age / life;
  if (k < 0.55) return 1;
  const u = (k - 0.55) / 0.45;
  return 1 - u * u * (3 - 2 * u);
}

export class GroundMarks {
  constructor() {
    // Prints: centre (world px), heading (radians), when made (playMs), kind.
    this.px = new Float32Array(PRINT_CAP); this.py = new Float32Array(PRINT_CAP);
    this.pa = new Float32Array(PRINT_CAP); this.pt = new Float64Array(PRINT_CAP);
    this.pk = new Uint8Array(PRINT_CAP);
    this.pHead = 0;
    // Ripples: centre (world px), size, when made.
    this.rx = new Float32Array(RIPPLE_CAP); this.ry = new Float32Array(RIPPLE_CAP);
    this.rs = new Float32Array(RIPPLE_CAP); this.rt = new Float64Array(RIPPLE_CAP);
    this.rHead = 0;
    this.rLive = new Uint8Array(RIPPLE_CAP);
    // Set by the renderer each frame from the weather (headless they stay dry).
    this.wet = 0;
    this.puddles = false;   // whether puddles are drawn (not on small screens)
  }

  addPrint(x, y, angle, kind, now) {
    if (!kind) return;
    const i = this.pHead;
    this.px[i] = x; this.py[i] = y; this.pa[i] = angle; this.pt[i] = now; this.pk[i] = kind;
    this.pHead = (i + 1) % PRINT_CAP;
  }

  addRipple(x, y, size, now) {
    const i = this.rHead;
    this.rx[i] = x; this.ry[i] = y; this.rs[i] = size; this.rt[i] = now; this.rLive[i] = 1;
    this.rHead = (i + 1) % RIPPLE_CAP;
  }

  /** Prints still visible at `now`. */
  livePrints(now) {
    let n = 0;
    for (let i = 0; i < PRINT_CAP; i++) if (this.pk[i] && printFade(now - this.pt[i], this.pk[i]) > 0) n++;
    return n;
  }

  /** Ripples still spreading at `now`. */
  liveRipples(now) {
    let n = 0;
    for (let i = 0; i < RIPPLE_CAP; i++) if (this.rLive[i] && now - this.rt[i] < RIPPLE_LIFE_MS) n++;
    return n;
  }

  clearRipples() { this.rLive.fill(0); }
}

const SIDES = [[0, -1], [-1, 0], [1, 0], [0, 1]];

/**
 * A character `who` has just landed on its tile (x, y), coming from (fromX, fromY).
 * Leaves a pair of prints if the ground takes them, and rings on the water if
 * the foot came down in it or right beside it. `opts.prints` false skips the
 * prints (small monsters); `opts.ripples` false skips the rings (low graphics).
 * Returns true when the step met water (so footfx can splash).
 */
export function stepMarks(world, marks, who, fromX, fromY, now, opts = {}) {
  const x = who.x, y = who.y;
  if (world.boardwalkAt?.(x, y)) return false;   // the step lands on the deck above the water
  let dx = x - fromX, dy = y - fromY;
  if ((!dx && !dy) || Math.abs(dx) > 1 || Math.abs(dy) > 1) { dx = who.facing?.dx || 0; dy = who.facing?.dy || 1; }
  const t = world.terrainAt(x, y);
  const route = world.tidalRoute;
  const flat = !!route?.open && t === TERRAIN.WATER && route.tiles.some((r) => r.x === x && r.y === y);
  const scale = who.def?.scale || 1;
  // Feet stand a little below the tile's middle; on the narrow causeway of the
  // tidal flats keep the prints on the mud strip.
  const mx = x * TILE + TILE / 2, my = y * TILE + TILE / 2;
  const cx = mx, cy = my + (flat ? 5 : who.def?.boss ? 10 : 10 * scale);
  if (opts.prints !== false) {
    const kind = printKind(t, marks.wet, flat);
    if (kind) {
      // Two prints a step: left foot a little behind, right a little ahead,
      // either side of the line of travel.
      const a = Math.atan2(dy, dx), len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = dy / len, sx = -uy * 4.6 * scale, sy = ux * 4.6 * scale, f = 6 * scale;
      marks.addPrint(cx - ux * f + sx, cy - uy * f * 0.62 + sy * 0.62, a, kind, now);
      marks.addPrint(cx + ux * f - sx, cy + uy * f * 0.62 - sy * 0.62, a, kind, now);
    }
  }
  let wet = false;
  if (opts.ripples !== false) {
    if (flat || t === TERRAIN.WATER) {
      // Wading the flats: rings on the shallows either side of the strip,
      // first one side then the other as you go.
      const side = (x + y) & 1 ? 1 : -1, ax = Math.abs(dx) >= Math.abs(dy);
      marks.addRipple(mx + (ax ? 0 : side * TILE * 0.62), my + (ax ? side * TILE * 0.62 : 0), 1.15 * scale, now);
      wet = true;
    } else if (marks.puddles && marks.wet >= WET_PUDDLES && hasPuddle(world, x, y)) {
      // Splashing through a rain puddle: rings from its middle.
      const c = puddleCentre(x, y);
      marks.addRipple(c.x, c.y, 0.75, now);
      wet = true;
    } else {
      // Walking the shore: the first water beside you takes a ring at the edge.
      for (const [ox, oy] of SIDES) {
        const tx = x + ox, ty = y + oy;
        if (world.terrainAt(tx, ty) !== TERRAIN.WATER || world.inBounds?.(tx, ty) === false || world.boardwalkAt?.(tx, ty)) continue;
        marks.addRipple(mx + ox * TILE * 0.78, my + oy * TILE * 0.8, 0.9 * scale, now);
        wet = true;
        break;
      }
    }
  }
  return wet;
}
