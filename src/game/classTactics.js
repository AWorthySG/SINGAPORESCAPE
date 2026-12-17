import { registerJobTactics } from './jobs/index.js';
import { chebyshev } from '../core/utils.js';
import { edgeOpen } from '../engine/pathfinding.js';
import { fisherPlaystyle, samuraiPlaystyle } from './counterAndLine.js';
import { marshalPlaystyle, photographerPlaystyle } from './photoAndQueue.js';
import { sorcererPlaystyle, wizardPlaystyle } from './runeAndCurse.js';

const styles = new Map([
  ['samurai', samuraiPlaystyle],
  ['fisher', fisherPlaystyle],
  ['event_photographer', photographerPlaystyle],
  ['queue_marshal', marshalPlaystyle],
  ['wizard', wizardPlaystyle],
  ['sorcerer', sorcererPlaystyle],
]);
registerJobTactics(styles);

export const classPlaystyle = (game) => styles.get(game.jobClass);

/** Pick a single legal step that preserves the fight and avoids telegraphs. */
export function tacticalStep(game, target, score) {
  const { world, player } = game;
  const range = game.attackRange();
  const { x, y } = player;
  if (game.hazardAt(x, y)) return null;
  const edges = world.cliffEdges;
  let best = null, bestScore = 0;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    if (!dx && !dy) continue;
    const next = { x: x + dx, y: y + dy };
    const distance = chebyshev(next.x, next.y, target.x, target.y);
    if (distance < 1 || distance > range || world.isBlocked(next.x, next.y) || game.hazardAt(next.x, next.y)) continue;
    if (dx && dy && (world.isBlocked(x + dx, y) || world.isBlocked(x, y + dy))) continue;
    if (edges && !edgeOpen(edges, world.width, y * world.width + x, dx, dy)) continue;
    const weight = score(next);
    if (weight > bestScore) { best = next; bestScore = weight; }
  }
  return best;
}
