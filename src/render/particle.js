// One record shape for every particle in the game's particle list: hit
// sparks, dust and splashes at your feet, falling leaves, confetti, embers,
// ambient motes and a work beat's chips. They used to be object literals of
// eight different shapes, so the per-frame particle loop (Game.update) and the
// particle pass in the renderer read a mix of hidden classes. That made the
// loop megamorphic, and V8 boxed every number it wrote back (about 8KB of
// garbage a frame in a fight). Now every particle is a `Particle` with every
// field the loop and the renderer read, so both stay monomorphic.
//
// The neutral values read exactly as a missing field did: `drag`, `rot` and
// `spin` are 0 (only ever tested for truth, or read as `rot || 0`), and
// `shape`, `art`, `sway` and the renderer's hold-for-the-strike notes stay
// undefined (they are tested against undefined).

// Fields that hold fractions. The first record stores a fraction in each, so
// every record made after it starts with room for them (see FRACTIONAL in
// game/character.js): otherwise the first fraction re-shapes the records
// already alive part-way through play.
const FRACTIONS = ['x', 'y', 'vx', 'vy', 'g', 'drag', 'life', 'maxLife', 'size', 'rot', 'spin'];
let widened = false;

export class Particle {
  constructor() {
    this._impactSpark = false;   // an ordinary hit spark (the renderer batches these)
    this.x = 0; this.y = 0; this.vx = 0; this.vy = 0; this.g = 0; this.drag = 0;
    this.life = 0; this.maxLife = 0; this.size = 0; this.color = ''; this.add = false;
    this.shape = undefined; this.art = undefined; this.rot = 0; this.spin = 0; this.sway = undefined;
    // The renderer's notes while a particle waits for the weapon to land.
    this._showAt = undefined; this._life0 = undefined; this._x0 = undefined; this._y0 = undefined; this._vy0 = undefined;
    this.strike = null;          // a hit spark's blow, so it shows when that blow lands (game.js spawnHitSparks)
    if (!widened) {
      widened = true;
      for (const k of FRACTIONS) { this[k] = 0.5; this[k] = 0; }
    }
  }
}

/** Fill every field of `p` (new or recycled) for a fresh particle. */
export function initParticle(p, x, y, vx, vy, g, life, size, color, add, art) {
  p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.g = g; p.drag = 0;
  p.life = p.maxLife = life;
  p.size = size; p.color = color; p.add = !!add; p.art = art;
  p.shape = undefined; p.rot = 0; p.spin = 0; p.sway = undefined;
  p._showAt = p._life0 = p._x0 = p._y0 = p._vy0 = undefined;
  p.strike = null;
  return p;
}

/** A particle described by a plain object `o` (the work beats in heroanim.js),
 *  as a record: a recycled one from `pool` (combatfx.js ImpactPool) when there
 *  is one. Fields `o` leaves out read as they did when missing. */
export function particleFrom(pool, o) {
  const p = initParticle(pool ? pool.take() : new Particle(), o.x, o.y, o.vx, o.vy, o.g, o.life, o.size, o.color, o.add, o.art);
  p.maxLife = o.maxLife;
  if (o.drag) p.drag = o.drag;
  if (o.shape !== undefined) p.shape = o.shape;
  if (o.rot) p.rot = o.rot;
  if (o.spin) p.spin = o.spin;
  if (o.sway !== undefined) p.sway = o.sway;
  if (o._showAt !== undefined) p._showAt = o._showAt;
  return p;
}
