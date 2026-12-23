import { chebyshev } from '../core/utils.js';
import { WATCH_NAMES, WATCH_ROLES, watchId } from '../data/raidWatch.js';
import { EXPEDITION_TIERS } from '../data/expeditions.js';
import { findPath } from '../engine/pathfinding.js';
import { NPC } from './npc.js';

// Start each patrol on a reachable street by its own post. Never overlap
// the arrival square, a permanent resident, a workstation or another post.
function patrolTile(g, raid, post) {
  const { town } = raid;
  const x0 = post.x + Math.floor((post.def.footprint?.[0] || 1) / 2), y0 = post.y + 1;
  const cfg = g.pathCfg();
  for (let r = 0; r <= 5; r++) {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      const x = x0 + dx, y = y0 + dy;
      const distance = chebyshev(x, y, town.x, town.y);
      if (distance < 5 || distance > 19 || g.world.isBlocked(x, y) || g.world.objectAt(x, y)) continue;
      if (g.player.x === x && g.player.y === y || g.npcsNearTile(x, y, 0).some(n => n.alive)) continue;
      if (findPath(cfg, town, { x, y }, { maxNodes: 2400 }).length) return { x, y };
    }
  }
  return null;
}

// Temporary humans use ordinary melee pursuit, telegraphs and parries. They
// share the raid's snapshot of gear and level, never its boss abilities.
export function deployWatch(g, raid) {
  raid.watch = [];
  const { place, buildings, rules, level } = raid;
  for (const [i, role] of WATCH_ROLES.entries()) {
    const post = buildings.find(b => b.sight === role.post);
    const at = post && patrolTile(g, raid, post);
    if (!at) continue;
    const id = watchId(place.id, role);
    const name = WATCH_NAMES[place.id][i] + ' · ' + role.name;
    const effective = Math.max(8, Math.round(raid.dps * role.life * rules.hp));
    const hpScale = Math.max(1, Math.ceil(effective / 100000));
    const maxHp = Math.round(effective / hpScale);
    const power = Math.max(1, Math.round(level * (.6 + .08 * raid.tier)));
    const maxHit = Math.max(1, Math.round(raid.life * role.hit * rules.hit / EXPEDITION_TIERS[0].hit));
    const definition = {
      name, examine: role.tip, sprite: 'humanoid', family: id, color: '#32496b', scale: 1.25,
      level, maxHp, hpScale, attack: power, strength: power, defence: Math.max(1, Math.round(level * role.armour)),
      maxHit, attackSpeed: role.speed, noDice: true, attackable: true, aggressive: true,
      aggroRange: role.key === 'scout' ? 4 : 3, ignoreLevelGate: true, dropTable: [],
    };
    const guard = new NPC(id, at.x, at.y, 1, { definition });
    guard.heavyEvery = role.heavy;
    guard.temporary = guard.townRaid = guard.raidWatch = true;
    guard.wanderCooldown += i * 2;
    g.npcs.push(guard);
    raid.watch.push(guard);
  }
  g.hasTemps = true;
}

// A player crossing town should meet fresh patrols, without dragging
// the first one all the way through the other two neighbourhoods.
export function tickWatch(g, raid) {
  for (const guard of raid.watch) {
    if (!guard.alive || !guard.target) continue;
    const { x, y } = guard.target;
    if (chebyshev(x, y, guard.spawnX, guard.spawnY) <= 9 || chebyshev(x, y, guard.x, guard.y) <= 2) continue;
    guard.stopNow();
    guard.windup = guard.telegraph = 0;
    guard._abandonChase(g);
  }
}
