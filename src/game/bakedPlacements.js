// Seeded placements, worked out once at publish time.
//
// Building the Singapore world (Game._createWorld) runs a few dozen placement
// steps after the prepared terrain: field encounters and their habitats, the
// training sites, the wild trees, the town annexes, the island trades and so
// on. Nearly all of their time goes on searching the map for ground (flood
// fills, danger maps, ring searches), and every answer depends only on the
// seeded map and the steps before it. So tools/prepare-island.mjs builds the
// world once while publishing, with a recorder attached, and keeps each
// search's answer in the prepared island JSON (`placements`). On a player's
// device the same steps run again with those answers and skip the searches:
// everything a step changes still happens through its own code, in the same
// order, so the world comes out exactly as if it had been searched.
// tests/baked-placements.test.mjs builds Singapore both ways and compares them.
//
// A step uses this as:
//   const step = placementStep(world, 'name');
//   if (!step.replaying) { ...set up what only the search needs... }
//   const at = step.pick(() => search());          // a pure search's answer
//   step.run(() => decideAndApply(), (list) => apply(list));   // search and change together
//
// Kept safe:
//  - Without a recording (tests, `npm start`, an unprepared island) every step
//    just searches, as before.
//  - The recording names PLACEMENT_VERSION and a fingerprint of the terrain
//    it was made on, and each step keeps a fingerprint of the world it started
//    from (its objects, spawns and towns). A recording from another version or
//    terrain is ignored, and a step whose world differs on the device searches
//    for itself instead. Bump PLACEMENT_VERSION when what a step records
//    changes shape; the publish build rewrites the recording anyway.
//  - A recording that ran short (it never should) gives "nothing found"
//    rather than failing, and finishPlacements reports it.
//  - Anything a search leaves behind that other code reads later (a cache, a
//    flood fill) must be left behind when replaying too: habitats.js makes its
//    water and cover maps, trainingSites.js keeps what its flood fills need.

// Version 3 appends the monsoon hunts and harvest sites.
// Version 4 appends Lantern Market plants after the existing harvest sites.
// Version 5 adds sharing racks, pottery digs and coastal reefs after the earlier sites.
export const PLACEMENT_VERSION = 5;

const RECORD = 1, REPLAY = 2;
const books = new WeakMap();   // world -> { mode, steps, seen, uses, report }

/** Before a world's placement steps: record their answers (publish build)... */
export function recordPlacements(world) {
  books.set(world, { mode: RECORD, terrain: terrainFingerprint(world.terrain), steps: {}, seen: new Map(), uses: new Map(), report: null });
}

/** ...or replay a recording from the prepared island. Returns whether it is usable. */
export function replayPlacements(world, baked) {
  if (!baked || baked.version !== PLACEMENT_VERSION || !baked.steps || typeof baked.steps !== 'object') return false;
  if (baked.terrain !== terrainFingerprint(world.terrain)) return false;
  books.set(world, { mode: REPLAY, steps: baked.steps, seen: new Map(), uses: new Map(), report: { replayed: [], searched: [], short: [] } });
  return true;
}

/** After the last step. Recording: the placements to publish. Replaying: what
 *  was replayed, what had to search again, and any step whose answers ran
 *  short or were left over. Otherwise null. */
export function finishPlacements(world) {
  const book = books.get(world);
  books.delete(world);
  if (!book) return null;
  if (book.mode === RECORD) {
    const steps = {};
    for (const [name, step] of book.seen) steps[name] = { fp: step.fp, values: step.values };
    return { version: PLACEMENT_VERSION, terrain: book.terrain, steps };
  }
  for (const [name, step] of book.seen) {
    if (step.mode !== REPLAY) continue;
    if (step.short || step.at !== step.values.length) book.report.short.push(name);
  }
  return book.report;
}

// Without a book every step searches: one shared, stateless step.
const SEARCH = {
  replaying: false,
  run: (compute) => compute(),
  pick: (search) => search(),
};

class Step {
  constructor(mode, fp, values) {
    this.mode = mode;
    this.fp = fp;
    this.values = values;
    this.at = 0;
    this.short = false;
  }

  get replaying() { return this.mode === REPLAY; }

  /** Searching: compute() decides (and may change the world as it goes) and
   *  returns a JSON value describing what it did, which is recorded.
   *  Replaying: that value is handed to replay(), which makes the same changes. */
  run(compute, replay) {
    if (this.mode === REPLAY) {
      let value = null;
      if (this.at < this.values.length) value = this.values[this.at++];
      else this.short = true;
      if (replay) replay(value);
      return value;
    }
    const value = compute();
    if (this.mode === RECORD) this.values.push(value === undefined ? null : value);
    return value;
  }

  /** A pure search's answer (a JSON value: a tile number, a list, or null). */
  pick(search) {
    return this.run(search);
  }
}

/** The step called `name` for this world (a name used again is numbered). */
export function placementStep(world, name) {
  const book = world && books.get(world);
  if (!book) return SEARCH;
  const count = book.uses.get(name) || 0;
  book.uses.set(name, count + 1);
  const key = count ? `${name}#${count}` : name;
  const fp = worldFingerprint(world);
  let step;
  if (book.mode === RECORD) step = new Step(RECORD, fp, []);
  else {
    const baked = book.steps[key];
    const usable = baked && baked.fp === fp && Array.isArray(baked.values);
    step = usable ? new Step(REPLAY, fp, baked.values) : new Step(0, fp, null);
    (usable ? book.report.replayed : book.report.searched).push(key);
  }
  book.seen.set(key, step);
  return step;
}

/** A tile's number (y * width + x), or null for none. */
export const tileOf = (world, p) => (p ? p.y * world.width + p.x : null);
/** The tile a number names. */
export const tileAt = (world, i) => ({ x: i % world.width, y: Math.floor(i / world.width) });

// FNV-1a over 32-bit values.
const FNV = 0x811c9dc5;
const mixed = (h, v) => Math.imul(h ^ (v | 0), 16777619);

/** A cheap 32-bit summary of what the placement steps read, besides the
 *  terrain: every object's kind and tile, every spawn and the town rectangles.
 *  (The terrain is summed once, as the recording starts: the steps only paint
 *  town lanes on it, which follow from the objects.) */
export function worldFingerprint(world) {
  let h = FNV;
  const mix = (v) => { h = mixed(h, v); };
  const objects = world.objects || [];
  mix(objects.length);
  for (const o of objects) {
    const id = o.objId || '';
    mix(o.x); mix(o.y); mix(id.length); mix(id.charCodeAt(0)); mix(id.charCodeAt(id.length - 1));
  }
  const spawns = world.npcSpawns || [];
  mix(spawns.length);
  for (const s of spawns) {
    const id = s.npcId || '';
    mix(s.x); mix(s.y); mix(id.length); mix(id.charCodeAt(0)); mix(id.charCodeAt(id.length - 1));
    mix(s.wander); mix(s.opts?.aggressive === false ? 1 : 0);
  }
  for (const rect of world.towns || []) for (const v of rect) mix(v);
  return h >>> 0;
}

/** The same for a terrain grid, four tiles at a time (little-endian, however the bytes are held). */
export function terrainFingerprint(t) {
  if (!t) return 0;
  let h = mixed(FNV, t.length);
  const n = t.length >> 2;
  if (t.byteOffset % 4 === 0 && t.BYTES_PER_ELEMENT === 1) {
    const words = new Int32Array(t.buffer, t.byteOffset, n);
    for (let i = 0; i < n; i++) h = Math.imul(h ^ words[i], 16777619);
  } else {
    for (let i = 0; i < n; i++) h = Math.imul(h ^ (t[4 * i] | t[4 * i + 1] << 8 | t[4 * i + 2] << 16 | t[4 * i + 3] << 24), 16777619);
  }
  for (let i = n * 4; i < t.length; i++) h = mixed(h, t[i]);
  return h >>> 0;
}
