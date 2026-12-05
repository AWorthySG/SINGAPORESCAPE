// Where Archaeology's dig sites go, and the museum (world.js calls placeDigSites
// once, after the groves and quarries). One site of DIG_SITE_SIZE dig spots per
// kind, close together on open ground in its region that you can walk to from
// Kampong Glam, each with a free tile beside it to stand on; then the museum
// curator and a restoration bench in Chinatown. Its own random stream, and only
// free tiles are taken, so nothing placed before moves.
import { OBJECTS } from './objects.js';
import { DIG_SITES, DIG_SITE_SIZE, EMPYREAN_ARCHIVE } from './archaeology.js';

// Where the museum stands: the curator by Chinatown's south side, the bench beside them.
export const MUSEUM_AT = { x: 84, y: 64 };
// Two of the starter spots form a teaching trench on the museum's south lawn.
export const TEACHING_DIG_TILES = [[84, 66], [86, 66]];
export const TEACHING_DIG_ART = 'obj-kampong_ruins-1';
const ARCHIVE_TILES = [[476, 325], [479, 325], [482, 325], [477, 328], [481, 328]];

/**
 * ctx: world.js's { T, width, height, get, inB, isFree, placeObj, placeNpc, inTown, inNewTown, objects, npcSpawns, start, rand }.
 */
export function placeDigSites({ T, width: W, height: H, get, inB, isFree, placeObj, placeNpc, inTown, inNewTown, objects, npcSpawns, start, rand }) {
  const blocked = new Uint8Array(W * H), reach = new Uint8Array(W * H);
  const mark = () => { blocked.fill(0); for (const o of objects) if (OBJECTS[o.objId]?.blocking && inB(o.x, o.y)) blocked[o.y * W + o.x] = 1; };
  mark();
  // (A stack of tile numbers in a typed array: a few pairs of numbers built
  // for every tile of the map were most of the cost of this pass.)
  const q = new Int32Array(W * H);
  let n = 0;
  q[n++] = start.y * W + start.x;
  reach[q[0]] = 1;
  const visit = (nx, ny) => {
    const nk = ny * W + nx;
    if (reach[nk] || blocked[nk] || get(nx, ny) === T.WATER) return;
    reach[nk] = 1; q[n++] = nk;
  };
  while (n) {
    const k = q[--n], x = k % W, y = (k - x) / W;
    if (x + 1 < W) visit(x + 1, y);
    if (x > 0) visit(x - 1, y);
    if (y + 1 < H) visit(x, y + 1);
    if (y > 0) visit(x, y - 1);
  }
  // Where something spawns, a byte a tile (a set of ten thousand spawns was slow to ask, five times a tile).
  const npcAt = new Uint8Array(W * H);
  for (const s of npcSpawns) { const k = s.y * W + s.x; if (k >= 0 && k < npcAt.length) npcAt[k] = 1; }
  const GROUND = [T.GRASS, T.DARKGRASS, T.SAND, T.STONE];
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const walk = (x, y) => inB(x, y) && reach[y * W + x] === 1 && !npcAt[y * W + x] && isFree(x, y);
  // Two or more open sides (counted without building a list: this runs for every tile of every site).
  const twoSides = (x, y) => (walk(x + 1, y) ? 1 : 0) + (walk(x - 1, y) ? 1 : 0) + (walk(x, y + 1) ? 1 : 0) + (walk(x, y - 1) ? 1 : 0) >= 2;
  const open = (x, y) => walk(x, y) && GROUND.includes(get(x, y)) && !inTown(x, y) && !inNewTown(x, y) && twoSides(x, y);
  const teaching = TEACHING_DIG_TILES.filter(([x, y]) => walk(x, y) && GROUND.includes(get(x, y))
    && N4.filter(([dx, dy]) => walk(x + dx, y + dy)).length >= 2);
  for (const s of DIG_SITES) {
    if (s.supplemental || !s.rect) continue;   // supplemental sites are added on the finished map
    const [x0, y0, x1, y1] = s.rect, all = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (open(x, y)) all.push([x, y]);
    for (let tries = 0; tries < 300 && all.length; tries++) {
      const [cx, cy] = all[Math.floor(rand() * all.length)];
      const near = all.filter(([x, y]) => Math.max(Math.abs(x - cx), Math.abs(y - cy)) <= 4);
      if (near.length < DIG_SITE_SIZE * 3) continue;   // too cramped: look elsewhere
      let placed = 0;
      while (placed < DIG_SITE_SIZE && near.length) {
        const [x, y] = near.splice(Math.floor(rand() * near.length), 1)[0];
        if (!open(x, y)) continue;
        // Keep the same five resource nodes and the same seeded draws for later sites.
        const lesson = s.id === 'kampong_ruins' && teaching[placed - DIG_SITE_SIZE + teaching.length];
        if (lesson && placeObj(s.id, ...lesson, { art: TEACHING_DIG_ART, displayName: 'Museum teaching trench' })) placed++;
        else if (placeObj(s.id, x, y)) placed++;
      }
      break;
    }
  }
  // The museum: the curator on the nearest free tile to MUSEUM_AT, the bench beside them.
  let best = null;
  for (let r = 0; r < 8 && !best; r++) {
    for (let y = MUSEUM_AT.y - r; y <= MUSEUM_AT.y + r && !best; y++) for (let x = MUSEUM_AT.x - r; x <= MUSEUM_AT.x + r && !best; x++) {
      if (!walk(x, y) || get(x, y) === T.WATER) continue;
      const bench = N4.map(([dx, dy]) => [x + dx, y + dy]).find(([bx, by]) => walk(bx, by) && get(bx, by) !== T.WATER
        && N4.filter(([dx, dy]) => walk(bx + dx, by + dy) && (bx + dx !== x || by + dy !== y)).length >= 2);
      if (bench) best = { x, y, bench };
    }
  }
  if (best) {
    placeNpc('museum_curator', best.x, best.y, 0);
    placeObj('restoration_bench', best.bench[0], best.bench[1]);
  }
}

/** Five surveyed trenches on the clearing by the Peaks crossing. Add them
 * after wild generation so their places do not affect the established world. */
export function placeEmpyreanArchive(world) {
  for (const [ax, ay] of ARCHIVE_TILES) {
    const { x, y } = world.authoredTile({ x: ax, y: ay });
    if (!world.isBlocked(x, y) && !world.objectAt(x, y)) world.addObject(EMPYREAN_ARCHIVE, x, y);
  }
}
