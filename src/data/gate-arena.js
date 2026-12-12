// Canonical Gate coordinates. The hall is shifted below the authored map,
// so saves and both versions of the overworld retain their tile indices.
const ARENA_GAP = 14;
export const ARENA = { x0: 240, y0: 394, x1: 264, y1: 410 };
export const EXIT = { x: 252, y: 394 };
export const START = { x: 252, y: 396 };
export const SHRINE = { x: 252, y: 402 };

// Each approach ends beside the Shrine and leaves the north entrance clear.
const APPROACHES = [
  ['north-west', [[240, 397], [247, 397], [247, 401], [251, 401]]],
  ['south-west', [[240, 407], [247, 407], [247, 403], [251, 403]]],
  ['south', [[252, 410], [252, 403]]],
  ['south-east', [[264, 407], [257, 407], [257, 403], [253, 403]]],
  ['north-east', [[264, 397], [257, 397], [257, 401], [253, 401]]],
];

export const SPAWN_POINTS = APPROACHES.map(([, [[x, y]]]) => ({ x, y }));

export function gateArenaLayout(mapHeight = ARENA.y0 - ARENA_GAP) {
  const offsetY = mapHeight + ARENA_GAP - ARENA.y0;
  const shift = ({ x, y }) => ({ x, y: y + offsetY });
  const lanes = APPROACHES.map(([id, turns]) => {
    let [x, y] = turns[0];
    const path = [shift({ x, y })];
    for (const [tx, ty] of turns.slice(1)) {
      const dx = Math.sign(tx - x), dy = Math.sign(ty - y);
      while (x !== tx || y !== ty) {
        x += dx;
        y += dy;
        path.push(shift({ x, y }));
      }
    }
    const dx = path[1].x - path[0].x, dy = path[1].y - path[0].y;
    // Fill inline spaces first. Large waves also use the open floor beside
    // their entrance, so all their monsters can appear without stacking.
    const staging = [0, -1, 1, -2, 2].flatMap((side) => path.slice(0, 3).map((tile) => ({
      x: tile.x - dy * side, y: tile.y + dx * side,
    })));
    return { id, path, staging };
  });
  return {
    bounds: { ...ARENA, y0: ARENA.y0 + offsetY, y1: ARENA.y1 + offsetY },
    exit: shift(EXIT), start: shift(START), shrine: shift(SHRINE),
    spawnPoints: SPAWN_POINTS.map(shift), lanes,
  };
}
