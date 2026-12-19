// A PvP match is fought on its own battleground, away from the world. While
// one is on, game.pvpScene is set: Game.update does nothing (no ticks, no
// monsters, no buffs or auto battle), the background replay has no work,
// world shortcuts are blocked and main.js stops drawing the world. Leaving
// puts the player back exactly where they stood. The UI side (the travel
// card and the full-screen board) is src/ui/pvpScene.js.

/** Set the world aside for a match. Returns the scene record (the same one
 *  if a match is already on). `info` is { practice, format, map }. */
export function enterPvpScene(game, info = {}) {
  if (game.pvpScene) return game.pvpScene;
  const p = game.player;
  // Let go of anything held in the world: a held attack, the joystick and
  // the keys would otherwise carry on the moment the world comes back.
  game.releaseAttack?.();
  if (p) p.stick = null;
  game.pvpScene = {
    practice: !!info.practice,
    format: info.format || '1v1',
    map: info.map || 'battleground',
    left: p ? { x: p.x, y: p.y, hp: p.hp, alive: p.alive } : null,
    tick: game.tickCount,
    playMs: game.playMs,
  };
  game.bus?.emit?.('pvpscene', true);
  return game.pvpScene;
}

/** Bring the world back. Nothing ran while the match was on, so the player
 *  is where they left; the position is still put back in case anything
 *  outside the tick nudged it. Returns the finished scene record or null. */
export function leavePvpScene(game) {
  const scene = game.pvpScene;
  if (!scene) return null;
  game.pvpScene = null;
  const p = game.player, at = scene.left;
  if (p && at && p.alive === at.alive && (p.x !== at.x || p.y !== at.y)) {
    p.x = at.x;
    p.y = at.y;
    p.path = [];
  }
  game.bus?.emit?.('pvpscene', false);
  return scene;
}
