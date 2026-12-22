// Both cameras supply projected points in client pixels. Eligibility (range,
// team, cover, story protection) stays with the combat mode.
export const ATTACK_DRAG_PX = 9;

export function readTargetPriority(mode) {
  return mode === 'lowHP' || mode === 'lowPct' ? mode : 'nearest';
}

// Compare only when acquiring a new lock. Arena fighters have equal maximum
// health, so their health and percentage order are identical.
export function priorityScore(mode, foe, distance) {
  if (mode === 'lowHP') return foe.hp;
  if (mode === 'lowPct') return foe.hp / (foe.maxHp > 0 ? foe.maxHp : 100);
  return distance;
}

export function pullFraction({ x, y, dx, dy, width, height }, length) {
  // The button may be right on a screen edge. Scale the available travel
  // in this direction so a thumb can still reach the back of a group.
  const room = (start, delta, size) => delta && size > 0
    ? (delta > 0 ? size - start : -start) * length / delta : Infinity;
  const end = Math.min(119, room(x, dx, width) - 3, room(y, dy, height) - 3);
  return Math.min(1, (length - ATTACK_DRAG_PX) / Math.max(1, end - ATTACK_DRAG_PX));
}

// Drag like a second stick, or pull the pointer directly onto a visible
// enemy. Two opponents on the same bearing can be distinguished by how
// far the stick is pulled. A small bias keeps a steady thumb from flickering
// between adjacent moving enemies without making an old lock compulsory.
export function pickAttackTarget(candidates, drag, previous = null) {
  const { x, y, dx, dy, origin } = drag;
  const length = Math.hypot(dx, dy);
  if (!(length >= ATTACK_DRAG_PX)) return null;
  const pull = pullFraction(drag, length);
  let direct = null, closest = 25, best = null, score = Infinity;
  for (const target of candidates) {
    if (!(target.range >= 0 && target.range <= 1)) continue;
    if (length >= 40) {
      const gap = Math.hypot(target.x - x - dx, target.y - y - dy);
      if (gap < closest) { direct = target; closest = gap; }
    }
    const vx = target.x - origin.x, vy = target.y - origin.y;
    const distance = Math.hypot(vx, vy);
    if (!distance) continue;
    const cosine = (vx * dx + vy * dy) / (distance * length);
    if (cosine < Math.cos(Math.PI / 6)) continue;
    const error = Math.abs(target.range - pull);
    const rank = (1 - cosine) * 18 + error * .24 - (previous === target.id ? .012 : 0);
    if (rank < score) { best = target; score = rank; }
  }
  return direct || best;
}

