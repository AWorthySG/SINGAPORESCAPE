import { combatPressure } from '../render/combatClarity.js';

// This is a presentation budget only. Measure what the camera can actually
// see, including people in the street during a siege. Keep the budget steady
// between volleys so turning or crossing a street can't toggle it every frame.
export function crowdBudget(scene, visible, threats) {
  const { game, small, now, heroPos } = scene;
  const { x, z } = heroPos;
  const reset = game.photoMode || scene.crowdWorld !== game.world ||
    Math.abs(x - scene.lastCrowdX) > 12 || Math.abs(z - scene.lastCrowdZ) > 12;
  scene.crowdWorld = game.world;
  scene.lastCrowdX = x;
  scene.lastCrowdZ = z;
  const trimmed = small || game.fxTrim || game.lowFx || game.desktopEco;
  const limited = game.heatLevel >= 2 || game.autoRenderStep >= 1 ||
    game.graphicsProfile === 'automatic' && game.performanceStats?.hitches?.easing('pack');
  const ultra = !limited && game.graphicsProfile === 'ultra';
  const raid = !!game.townRaid?.pillage;
  const threshold = ultra ? 36 : trimmed || limited || raid ? 12 : 20;
  const crowded = visible >= threshold || threats >= (ultra ? 10 : 5);
  const battle = combatPressure(game, crowded) && (crowded || limited || raid || visible >= 8) || threats >= (ultra ? 10 : 5);
  const busy = battle || visible >= threshold * 2;
  const heavy = busy && !ultra && (limited || threats >= (trimmed ? 7 : 10) ||
    visible >= threshold * 2 || raid && crowded && (game.effects?.length >= 10 || threats >= 5));

  if (reset) scene.busyUntil = scene.heavyUntil = -Infinity;
  if (busy && !game.photoMode) scene.busyUntil = now + 1550;
  if (heavy && !game.photoMode) scene.heavyUntil = now + 950;
  const level = scene.crowd = game.photoMode ? 0 : now < scene.heavyUntil ? 2 : now < scene.busyUntil ? 1 : 0;

  // Only incidental actors compete for these slots. The player, selected
  // target, damaged boss parts, dialogue and arena opponent have their own.
  const normal = game.lowFx ? 3 : trimmed ? 6 : game.photoMode ? 21 : 13;
  const slots = level === 2 ? (trimmed ? 3 : 5) : level && !ultra ? (trimmed ? 4 : 8) : normal;
  scene.actorBudget = Math.min(normal, slots);
  scene.vertexBudget = Math.min(game.lowFx ? 34000 : trimmed ? 64000 : 152000,
    level === 2 ? 55000 : level && !ultra ? 94000 : Infinity);
}
