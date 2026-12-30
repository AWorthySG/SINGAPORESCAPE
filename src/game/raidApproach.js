import { edgeOpen } from '../engine/pathfinding.js';

export const RESERVE_STEPS = 18;
const R = RESERVE_STEPS + 1, SIDE = 2 * R + 1;

// A barricaded waterfront can offer hundreds of empty but unreachable
// arrival squares. After a failed route, walk backwards once from every
// legal end of a pursuit, only as far as a guard is allowed to walk.
// This is an exclusion mask, not a route. The normal A* still approves
// the chosen entrance and the watch still tries the same streets in order.
export function reserveApproach(cfg, player) {
  const { width, height, grid, edges } = cfg;
  if (!grid || grid.length !== width * height ||
      !Number.isInteger(player.x) || !Number.isInteger(player.y)) return null;
  const left = player.x - R, top = player.y - R;
  const cliffs = edges?.length === grid.length ? edges : null;
  const queue = new Uint16Array(SIDE * SIDE), steps = new Uint8Array(SIDE * SIDE);
  let head = 0, tail = 0;
  for (let y = player.y - 1; y <= player.y + 1; y++) {
    for (let x = player.x - 1; x <= player.x + 1; x++) {
      if (x < 0 || x >= width || y < 0 || y >= height || grid[y * width + x] === 1) continue;
      const k = (y - top) * SIDE + x - left;
      steps[k] = 1;
      queue[tail++] = k;
    }
  }
  while (head < tail) {
    const k = queue[head++];
    if (steps[k] > RESERVE_STEPS) break;
    const x = left + k % SIDE, y = top + Math.floor(k / SIDE);
    const i = y * width + x;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const next = k + dx + dy * SIDE;
      if (steps[next] || x + dx < 0 || x + dx >= width || y + dy < 0 || y + dy >= height) continue;
      const j = i + dx + dy * width;
      if (grid[j] === 1 || (dx && dy && (grid[i + dx] === 1 || grid[i + dy * width] === 1))) continue;
      // Test the forward step from the possible entrance, even for a
      // one-way ledge. A reverse move isn't necessarily legal there.
      if (cliffs && !edgeOpen(cliffs, width, j, -dx, -dy)) continue;
      steps[next] = steps[k] + 1;
      queue[tail++] = next;
    }
  }
  return (x, y) => x >= left && y >= top && x < left + SIDE && y < top + SIDE &&
    steps[(y - top) * SIDE + x - left] > 1;
}
