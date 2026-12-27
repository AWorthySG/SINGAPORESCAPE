// World skills use tile reach, including both diagonal corners. The same
// point, actor and area feed the preview and the release of a gesture.
import { chebyshev } from '../core/utils.js';
import { TILE } from '../config.js';
import { pickAttackTarget, priorityScore } from '../core/attackTarget.js';
import { classSpell, ELEMENTS, AOE_RADIUS } from '../data/magic.js';
import { FISHER_SPLASH_TILES, LONGBOW_PIERCE_TILES, LONGBOW_PIERCE_WIDTH, SHORTBOW_FAN_TILES, RICOCHET } from './volleys.js';
import { professionStrike, professionPoints } from './professionCombat.js';
import { classPlaystyle } from './classTactics.js';
import { mutatedAbility } from './skillMutations.js';

export function withinReach(p, npc, reach) {
  return !!npc?.alive && npc.attackable && !npc.ally && !npc.temporaryAlly && npc.hp > 0
    && chebyshev(p.x, p.y, npc.x, npc.y) <= reach;
}

function attackCandidate(g, npc, reach) {
  const p = g.player;
  return withinReach(p, npc, reach) && (!npc.def.fixed || npc.target === p || npc === p.target
    || (g.worldSelection?.kind === 'npc' && g.worldSelection.ref === npc));
}

function screenPoint(camera, actor) {
  if (camera.view3d) return camera.view3d.actorPoint(actor);
  const point = actor.renderCenter();
  return camera.worldToScreen(point.x, point.y);
}

function visible(camera, point) {
  return point.x >= 0 && point.x <= camera.screenW && point.y >= 0 && point.y <= camera.screenH;
}

// Aim in the same projection as the visible creatures. A tilted camera can
// change both the angle and the spacing of two enemies in the same row.
export function worldAttackAim(g, drag, previous) {
  const { player: p, camera } = g, reach = g.attackRange();
  const { dx, dy, left = 0, top = 0 } = drag;
  const centre = screenPoint(camera, p);
  const origin = { x: centre.x + left, y: centre.y + top };
  const candidates = [];
  // A still thumb tracks the highlighted actor. If that actor is lost,
  // require fresh movement before picking someone standing behind it.
  const nearby = drag.follow ? (g.hasNpc(drag.follow) ? [drag.follow] : []) : g._actionNpcs(p.x, p.y, reach);
  for (const n of nearby) {
    if (!attackCandidate(g, n, reach)) continue;
    const at = screenPoint(camera, n);
    if (!visible(camera, at)) continue;
    const range = chebyshev(p.x, p.y, n.x, n.y) / reach;
    candidates.push({ id: n, x: at.x + left, y: at.y + top, range });
    // A facade is several tiles wide. Each tile is a handle on the same
    // lock, so touching the roof never creates extra combat targets.
    if (n.siegeBuilding && !drag.follow) {
      const tile = camera.screenToTile(drag.x + dx - left, drag.y + dy - top, g.world.relief);
      if (camera.view3d?.pick(drag.x + dx - left, drag.y + dy - top)?.ref === n.siegeBuilding
          || (g.world.inBounds(tile.x, tile.y) && g.world.objectAt(tile.x, tile.y) === n.siegeBuilding)) {
        candidates.push({ id: n, x: drag.x + dx, y: drag.y + dy, range });
      }
      for (const [x, y] of g.world.footprint(n.siegeBuilding)) {
        const point = camera.worldToScreen((x + .5) * TILE, (y + .5) * TILE);
        if (visible(camera, point)) candidates.push({ id: n, x: point.x + left, y: point.y + top, range });
      }
    }
  }
  const pick = drag.follow ? candidates[0] : pickAttackTarget(candidates, { ...drag, origin }, previous);
  const foe = pick?.id ?? null;
  const from = p.renderCenter();
  const to = foe ? foe.renderCenter() : camera.screenToWorld(centre.x + dx, centre.y + dy);
  // Restore the real row on ramps, and keep a missed skyward drag pointing
  // along the player's thumb instead of the out-of-map sentinel tile.
  const dyWorld = to.y - from.y + (camera.view3d ? (to.lift || 0) - (from.lift || 0) : 0);
  const len = Math.hypot(to.x - from.x, dyWorld) || 1;
  const direction = camera.view3d && !foe ? camera.view3d.aimDirection(dx,dy)
    : { x: (to.x - from.x) / len, y: dyWorld / len };
  return { skill: true, basic: true, reach, radius: 0, spot: null, foe, invalid: !foe,
    dir: direction,
    weapon: g.equipment.get('weapon'), cls: g.jobClass };
}

// Never substitute the next nearest monster for a missing selection.
export function validAttackPick(g, aim) {
  return !!aim?.basic && !aim.invalid && !aim.cancel && g.player.alive && !g.pvpScene
    && !g.backgroundProgress && !g.ui?.modal && !g.photoMode && !g.story?.scene
    && aim.cls === g.jobClass && aim.weapon === g.equipment.get('weapon')
    && attackCandidate(g, aim.foe, g.attackRange()) && g.hasNpc(aim.foe)
    && visible(g.camera, screenPoint(g.camera, aim.foe));
}

function cosine(dx, dy, dir) {
  return dx || dy ? (dx * dir.x + dy * dir.y) / Math.hypot(dx, dy) : 1;
}

// Preview and queued release both accept a direction through any occupied
// tile. Weapon reach and the actual damage still use one combat anchor.
function alignment(g, n, dir) {
  const p = g.player;
  let best = cosine(n.x - p.x, n.y - p.y, dir);
  if (n.siegeBuilding) {
    for (const [x, y] of g.world.footprint(n.siegeBuilding)) {
      best = Math.max(best, cosine(x - p.x, y - p.y, dir));
    }
  }
  return best;
}
const MIN_ALIGNMENT = Math.cos(Math.PI / 6);

// A tap tracks one actor. A queued drag must still point at that actor.
export function aimStillValid(g, aim) {
  const { foe, ground, spot, manual, dir, radius } = aim;
  if (aim.cancel || aim.invalid || aim.cls !== g.jobClass || aim.weapon !== g.equipment.get('weapon')) return false;
  if (!foe) return aim.self;
  const p = g.player, reach = g.attackRange();
  if (!withinReach(p, foe, reach) || !g.hasNpc(foe)) return false;
  if (ground) return chebyshev(p.x, p.y, spot.x, spot.y) <= reach && chebyshev(foe.x, foe.y, spot.x, spot.y) <= radius;
  return !manual || alignment(g, foe, dir) >= MIN_ALIGNMENT;
}

// Never acquire an unengaged story boss implicitly. Manual picks can
// target one, as can a skill aimed at the boss you're already fighting.
export function worldFoe(game, reach, dir = null, spot = null, radius = 0, automatic = false) {
  const p = game.player;
  const level = automatic ? game.fightLevel() : 0;
  let best = null, score = Infinity, nearest = Infinity;
  for (const n of game._actionNpcs(p.x, p.y, reach)) {
    if (!withinReach(p, n, reach)) continue;
    if (n.def.fixed && n.target !== p && n !== p.target) continue;
    if (automatic && n.target !== p && (n.def.boss || n.champion || game._farAbove(n, level))) continue;
    const dx = n.x - p.x, dy = n.y - p.y, distance = Math.hypot(dx, dy);
    let rank = distance;
    if (spot) {
      const offset = chebyshev(n.x, n.y, spot.x, spot.y);
      if (offset > radius) continue;
      rank = offset * (2 * reach + 1) + distance;
    } else if (dir) {
      const cos = alignment(game, n, dir);
      if (cos < MIN_ALIGNMENT) continue;
      // Prefer a precise line over a close bystander. Break ties by range.
      rank += 12 * reach * (1 - cos);
    } else {
      rank = priorityScore(p.targetPriority, n, distance);
    }
    if (rank < score || (rank === score && distance < nearest)) {
      best = n; score = rank; nearest = distance;
    }
  }
  return best;
}

export function aimTile(p, reach, dir, fraction) {
  const edge = reach / (Math.max(Math.abs(dir.x), Math.abs(dir.y)) || 1);
  const length = Math.max(1, Math.min(1, Math.max(0, fraction)) * edge);
  return { x: Math.round(p.x + dir.x * length), y: Math.round(p.y + dir.y * length) };
}

// Share the same read-only move for aiming and Auto Battle. Never use
// prepare() here, since that can consume class resources or a counter.
export function previewStrike(g, ab, foe) {
  let move = ab.strike ? { id: ab.id, kind: 'attack', ...ab.strike } : ab;
  if (move.smoke) return move;
  if (foe) move = classPlaystyle(g)?.previewStrike?.(g, foe, move) ?? move;
  if (move.professionSpend || move.compound) {
    const state = g.professionCombat;
    const age = state?.target === foe ? g.tickCount - (state.since ?? g.tickCount) : 0;
    move = professionStrike(move, move.professionSpend ? professionPoints(g, foe) : 0, age);
  }
  return mutatedAbility(g, move, foe);
}

function strikeArea(g, ab, foe) {
  return previewStrike(g, ab, foe).aoe || 0;
}

export function worldAim(g, ab, dir, fraction, pressedTarget) {
  const p = g.player, manual = !!dir;
  const self = ab.kind !== 'attack' && !ab.strike;
  const base = { skill: true, id: ab.id, weapon: g.equipment.get('weapon'), cls: g.jobClass,
    manual, self, reach: 0, radius: 0, dir: null, spot: null, foe: null };
  if (self) return base;

  const reach = g.attackRange(), type = g.weaponType();
  const ground = !!ab.groundAim && manual, round = !!ab.strike?.smoke;
  const picked = !manual && (pressedTarget || (g.worldSelection?.kind === 'npc' && g.worldSelection.ref) || p.target);
  let spot = ground ? g.aimSpot(dir, fraction) : null;
  let radius = ground ? strikeArea(g, ab, null) : 0;
  const building = spot && g.townRaid?.pillage && g.world.inBounds(spot.x, spot.y)
    && g.world.objectAt(spot.x, spot.y)?.siege?.target;
  if (building && withinReach(p, building, reach)) {
    spot = { x: building.x, y: building.y };
  }
  const foe = picked ? (withinReach(p, picked, reach) && g.hasNpc(picked) ? picked : null)
    : worldFoe(g, reach, dir, spot, radius);
  if (!foe && !manual && ab.strike && !picked) {
    return { ...base, self: true, round, radius: round ? ab.strike.aoe : 0, spot: round ? { x: p.x, y: p.y } : null };
  }
  if (!ground) radius = strikeArea(g, ab, foe);
  const dx = foe ? foe.x - p.x : p.facing?.dx || 0;
  const dy = foe ? foe.y - p.y : p.facing?.dy || 0;
  const distance = Math.hypot(dx, dy);
  if (!dir) dir = distance ? { x: dx / distance, y: dy / distance } : { x: 0, y: 1 };
  let pierce = null, cleave = 0;
  const mode = g.combatMode();
  if (mode === 'melee') {
    ({ pierce, cleave } = g.meleeArea(type));
  } else if (mode === 'magic') {
    const spell = classSpell(g.jobClass, p.spell);
    radius = Math.max(radius, ELEMENTS[spell.element]?.aoeRadius || AOE_RADIUS);
  } else if (type === 'casting_rod' && g.jobClass === 'fisher' && !radius) {
    radius = FISHER_SPLASH_TILES;
  } else if (type === 'rifle') {
    pierce = g.rifleArea();
  } else if (type === 'longbow') {
    pierce = { start: .5, end: LONGBOW_PIERCE_TILES + .5, width: LONGBOW_PIERCE_WIDTH + .01 };
  }
  // Fans and bounces select a limited number of secondary targets.
  const secondary = type === 'shortbow' ? SHORTBOW_FAN_TILES : RICOCHET[type] ? 3 : 0;
  if (round) spot = { x: p.x, y: p.y };
  else if (!spot && (radius || secondary || (!foe && (cleave || pierce)))) spot = foe ? { x: foe.x, y: foe.y } : g.aimSpot(dir, 1);
  // A guard/heal with an incidental strike can still be used on its own.
  const invalid = !foe && (manual || ab.kind === 'attack' || !!picked);
  return { ...base, reach, dir, foe, spot, radius, ground, round, invalid,
    sweep: !!(ab.strike || ab).sweep, pierce, cleave, secondary };
}

