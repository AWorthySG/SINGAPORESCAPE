import { combatPressure } from '../render/combatClarity.js';

// This is a presentation budget only. Measure what the camera can actually
// see, including people in the street during a siege. Keep the budget steady
// between volleys so turning or crossing a street can't toggle it every frame.
export function crowdBudget(scene, visible, threats) {
  const { game, small, now, heroPos } = scene;
  const { x, z } = heroPos;
  const reset = scene.crowdWorld !== game.world ||
    Math.abs(x - scene.lastCrowdX) > 12 || Math.abs(z - scene.lastCrowdZ) > 12;
  scene.crowdWorld = game.world;
  scene.lastCrowdX = x;
  scene.lastCrowdZ = z;
  const trimmed = scene.compact || small || game.fxTrim || game.lowFx || game.desktopEco;
  const limited = game.heatLevel >= 2 || game.autoRenderStep >= 1 ||
    game.graphicsProfile === 'automatic' && game.performanceStats?.hitches?.easing('pack');
  const full = game.photoMode || (game.graphicsProfile === 'ultra' && !scene.compact);
  const raid = !!game.townRaid?.pillage;
  const threshold = trimmed || limited || raid ? 12 : 20;
  const crowded = visible >= threshold || threats >= 5;
  const battle = (combatPressure(game, crowded) && (crowded || limited || raid || visible >= 8)) || threats >= 5;
  // Keep actual combat separate from a busy street and from the existing
  // effects budget. Even on Ultra, a raid can need temporary relief.
  if (reset) scene.battleUntil = -Infinity;
  if (game.townRaid || threats >= 5 || (battle && visible >= 8)) scene.battleUntil = now + 1550;
  scene.battleLoad = now < scene.battleUntil;
  const busy = battle || visible >= threshold * 2;
  const heavy = busy && (limited || threats >= (trimmed ? 7 : 10) ||
    visible >= threshold * 2 || (raid && crowded && (game.effects?.length >= 10 || threats >= 5)));

  if (reset || full) scene.busyUntil = scene.heavyUntil = -Infinity;
  if (busy && !full) scene.busyUntil = now + 1550;
  if (heavy && !full) scene.heavyUntil = now + 950;
  const level = scene.crowd = now < scene.heavyUntil ? 2 : now < scene.busyUntil ? 1 : 0;

  // Only incidental actors compete for these slots. The player, selected
  // target, damaged boss parts, dialogue and arena opponent have their own.
  const normal = game.lowFx ? 3 : trimmed ? 6 : game.photoMode ? 21 : 13;
  const slots = level === 2 ? (trimmed ? 3 : 5) : level ? (trimmed ? 4 : 8) : normal;
  // Keep measured phone load separate from the crowd signal. Feeding
  // it back into scene.crowd would keep an empty street in battle mode.
  const phone = full ? 0 : scene.renderer?.mobileLevel || 0;
  scene.actorBudget = Math.min(normal, slots, phone > 1 ? 2 : phone ? 4 : Infinity);
  // Nearby bystanders can use cached walking poses. Reserve the per-frame
  // rig work for visible strikes when a busy scene starts missing frames.
  scene.prioritizeAttacks = !!(phone || level);
  scene.idleBudget = phone > 1 || level > 1 ? 1 :
    scene.prioritizeAttacks ? Math.ceil(scene.actorBudget / 2) : scene.actorBudget;
  scene.vertexBudget = Math.min(game.lowFx ? 34000 : trimmed ? 64000 : 152000,
    level === 2 ? 55000 : level ? 94000 : Infinity,
    phone > 1 ? 32000 : phone ? 48000 : Infinity);
}
