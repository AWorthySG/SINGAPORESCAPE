// Auto battle's flow from one fight to the next (used by game.js
// _autoBattleTick and _pickTargetNow). Two small rules, measured with
// tools/balance/autobattle.mjs:
//
//   - A foe in reach that is hitting you is answered before auto battle walks
//     off to anything that isn't fighting you, when it is half beaten, far above
//     you, or you are hurt; otherwise it waits while "Bosses & champions first"
//     has its way. (Left biting, a level 121 spider killed a new Lancer on its
//     way to a champion goblin.) A half-beaten foe is also finished before
//     turning to a champion that has turned up beside it. The pick and the mid-fight checks
//     now make the same call. They didn't: the pick went for the far champion,
//     the next tick turned back to the monster biting you, then off again (and
//     a Rogue left a hornbill on a sixth of its life to run twelve tiles to a
//     champion rat).
//   - The next foe is lined up while the current one is nearly beaten, so the
//     renderer can mark it and the pick made when the kill lands sticks to it
//     (a near-tie no longer flips to a different monster than the one shown).
//   - Auto battle and auto quest never take you into a region far above you,
//     and walk you out of one you find yourself in. An unattended level 57
//     Archer on auto quest took the MRT to Tuas Docklands (monsters level
//     1739+) for coal, ran from an Eternal Wraith there in circles, then out
//     through the Southern Islands (691+); other runs died there.
import { chebyshev } from '../core/utils.js';
import { zoneLevel } from '../data/world.js';

export const NEXT_STICK = 2;   // tiles of walk a fresh pick gives up to keep the foe already marked as next
const NEXT_AT = 0.5;           // the next foe is lined up once the current one is below this share of its life...
const NEXT_EVERY = 4;          // ...and looked at again every few ticks (each look is a whole target pick)
const FINISH_AT = 0.5;         // a foe in reach below this share of its life is finished first
const HURT_AT = 0.6;           // below this share of your own life, whatever is hitting you is answered first
const PINNED = 5000;           // what a target that isn't fighting you, out of reach, falls behind by

/** A pick's candidates ({ n, score, tier }): when one of them is attacking you
 *  from within reach and is half beaten, every one that isn't attacking you and
 *  is out of reach drops behind it. Not in the Endless Gate (its waves have
 *  their own order). */
export function favourAttackersInReach(game, cands, range) {
  if (game.waves?.active || cands.length < 2) return;
  const p = game.player, reach = Math.max(1, range);
  if (!cands.some((c) => c.n.target === p && chebyshev(p.x, p.y, c.n.x, c.n.y) <= reach && mustAnswer(game, c.n))) return;
  for (const c of cands) {
    if (c.n.target === p || chebyshev(p.x, p.y, c.n.x, c.n.y) <= reach) continue;
    c.score += PINNED; c.tier += PINNED;
  }
}

/** Mid-fight, once a tick: line up the foe auto battle will turn to when this
 *  one falls (game.autoNextFoe), or clear it while the fight has a way to go. */
export function lineUpNext(game, tgt) {
  if (!tgt?.alive || game.waves?.active || tgt.hp > (tgt.maxHp || 1) * NEXT_AT) { game.autoNextFoe = null; return; }
  const cur = game.autoNextFoe;
  if (cur && cur.alive && cur !== tgt && game.tickCount < game._autoNextAt) return;
  game._autoNextAt = game.tickCount + NEXT_EVERY;
  game._pickSkip = tgt;
  try { game.autoNextFoe = game._autoPickTarget(); } finally { game._pickSkip = null; }
}

/** Is this foe (in reach and half beaten) worth finishing before turning to a
 *  champion or boss, or walking off to anything else? */
export const finishFirst = (tgt, inRange) => inRange && tgt.hp <= (tgt.maxHp || 1) * FINISH_AT;

/** A region far above you: its monsters start at twice your fighting level
 *  and at least 40 levels over it. (The Wilderness and instances have rules of
 *  their own elsewhere.) */
export function deadlyZone(game, z) {
  if (!z || z.wilderness || z.instance) return false;
  const lvl = zoneLevel(z), fight = game.fightLevel?.() || 1;
  return lvl > Math.max(fight * 2, fight + 40);
}

/** Is (x, y) in a region far above you? */
export const deadlyAt = (game, x, y) => deadlyZone(game, game.world.zoneAt?.(x, y));

/** Auto battle / auto quest, once a tick: standing in a region far above you,
 *  head out (on foot, or by MRT or ferry where that is the way) to the nearest
 *  ground that isn't, instead of fighting or running in circles there. True
 *  while it is doing so (the rest of auto battle and auto quest sit it out). */
export function leaveDeadly(game) {
  const p = game.player;
  if (!p.alive || game.waves?.active || !deadlyAt(game, p.x, p.y)) { game._leaving = null; return false; }
  const l = game._leaving;
  if (l && p.isMoving && game.tickCount < l.until) return true;   // on the way out
  // Only passing through, on the way to somewhere safe (or to a station to
  // ride out from): keep going, without stopping to fight.
  const end = p.path?.[p.path.length - 1];
  if (!l && !game._fleeing && p.isMoving && end && !deadlyAt(game, end.x, end.y)) return true;
  if (l && game.tickCount < l.retry) return true;                  // (no way out found just now: try again shortly)
  const to = nearestSafe(game, p.x, p.y);
  game._autoLast = null; game._autoFight = null; game.autoNextFoe = null;
  p.clearAction();
  const ok = !!to && game.walkToFar(to);
  game._leaving = { until: game.tickCount + 60, retry: game.tickCount + (ok ? 0 : 5) };
  if (ok && !l) game.msg('Auto battle: the monsters here are far too strong for you, so you head back out.', 'system');
  return true;
}

/** The nearest open tile (ring by ring, every other tile) in a region that is
 *  neither far above you nor the Wilderness. */
function nearestSafe(game, x0, y0) {
  const W = game.world;
  for (let r = 2; r < Math.max(W.width, W.height); r += 2) {
    let best = null, bd = Infinity;
    for (let dy = -r; dy <= r; dy += 2) for (let dx = -r; dx <= r; dx += 2) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      const x = x0 + dx, y = y0 + dy;
      if (!W.inBounds(x, y) || W.isBlocked(x, y)) continue;
      const z = W.zoneAt?.(x, y);
      if (z?.wilderness || z?.instance || deadlyZone(game, z)) continue;
      const d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = { x, y }; }
    }
    if (best) return best;
  }
  return null;
}

/** A monster hitting you from within reach that must be dealt with before a
 *  champion or boss auto battle has picked: half beaten, far above you, or
 *  you're hurt. */
export function mustAnswer(game, n) {
  const p = game.player;
  return finishFirst(n, true) || p.hp < game.maxHp() * HURT_AT || !!game._farAbove?.(n);
}
