import { chebyshev } from '../core/utils.js';
import { WATCH_NAMES, WATCH_ROLES, watchId } from '../data/raidWatch.js';
import { EXPEDITION_TIERS, PILLAGE_DEFENDER_HP } from '../data/expeditions.js';
import { findPath } from '../engine/pathfinding.js';
import { NPC } from './npc.js';
import { reserveApproach, RESERVE_STEPS } from './raidApproach.js';

// Street guards, the watch and residents share the same difficulty snapshot.
// Scale the minimum too, before large HP pools and incoming hits are compressed.
export function defenderHealth(raid, seconds, minimum) {
  const base = Math.max(minimum, Math.round(raid.dps * seconds * raid.rules.hp));
  const health = raid.pillage ? Math.round(base * PILLAGE_DEFENDER_HP) : base;
  const hpScale = Math.max(1, Math.ceil(health / 100000));
  return { maxHp: Math.round(health / hpScale), hpScale };
}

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

// Each wave leader has a different tell. Reuse the normal ground warning,
// dodge and damage pipeline, including cancellation when the leader falls.
const techniques = {
  scout: { name: 'Pursuit cut', pattern: 'tracking', delay: 4 },
  boat: { name: 'Mooring strike', pattern: 'single', delay: 2 },
  warden: { name: 'Shield sweep', pattern: 'nova', delay: 3 },
};
const distance = (a, b) => chebyshev(a.x, a.y, b.x, b.y);
export const standing = n => n?.alive && n.hp > 0;
export function covers(guard, person) {
  return standing(guard) && !guard.stunTicks && distance(guard, person) <= 3;
}

// A responder runs to the caller first. Against a distant marksman one
// guard stays to cover the retreat while the other closes on the attacker.
class Patrol extends NPC {
  respond(g, person, escort) {
    this.respondingTo = person;
    this.escort = escort;
    this.respondUntil = g.tickCount + 22;
    this.target = g.player;
    this.lastTargetTile = null;
    this.repathCooldown = this.aggroRetry = 0;
    this.stop();
  }

  _combatAI(g) {
    const caller = this.respondingTo;
    if (caller && (!standing(caller) || g.tickCount >= this.respondUntil)) {
      this.respondingTo = null;
      this.stop();
      this.lastTargetTile = null;
    }
    if (this.reinforcement || this.respondingTo) this.target = g.player;
    if (this.stunTicks > 0) {
      this.stop();
      return;
    }
    if (this.respondingTo && !this.isAdjacentTo(g.player)) {
      if (distance(this, caller) > 3) {
        // Repath only when the caller moves. If a route closes, engage
        // the attacker instead of becoming stuck behind the stall.
        if (this.isMoving && this.aidX === caller.x && this.aidY === caller.y && this.path.length) return;
        const path = findPath(g.pathCfg(), this.stepTile(), caller, { range: 2, maxNodes: 2400 });
        if (path.length) {
          this.aidX = caller.x;
          this.aidY = caller.y;
          this.setPath(path, true);
          this.lastTargetTile = null;
          return;
        }
      } else if (this.escort && g.tickCount < this.respondUntil - 6) {
        this.stop();
        this.lastTargetTile = null;
        return;
      }
      this.respondingTo = null;
      this.stop();
      this.lastTargetTile = null;
    }
    // Delay melee during the tell. Do not stack multiple street warnings
    // or fire through a parry, a stun or an active attack wind-up.
    const move = this.def.groundMove;
    if (move && this.attackCooldown <= 0 && !this.windup && g.tickCount >= this.techniqueAt &&
        distance(this, g.player) <= (move.pattern === 'nova' ? 1 : 7) &&
        !g.hazards.some(h => h.npc?.townRaid)) {
      this.stop();
      this.techniqueAt = g.tickCount + 13;
      this.attackCooldown = move.delay + 1;
      this.groundMoveUntil = g.tickCount + move.delay;
      g.monsterHazard(this);
      return;
    }
    // Spread around a cornered player instead of stacking four sprites
    // on one tile. Leave an unshared melee position alone.
    if (!this.isMoving && this.isAdjacentTo(g.player) && !this.windup &&
        g.npcsNearTile(this.x, this.y, 0).some(n => n !== this && n.townRaid && standing(n))) {
      const at = g.player;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
        const x = at.x + dx, y = at.y + dy;
        if (chebyshev(x, y, this.x, this.y) !== 1 || g.world.isBlocked(x, y) ||
            g.npcsNearTile(x, y, 0).some(n => n.alive) ||
            g.townRaid.watch.some(n => n.alive && (n.tx === x && n.ty === y || n.path[0]?.x === x && n.path[0].y === y))) continue;
        const path = findPath(g.pathCfg(), this, { x, y }, { maxNodes: 8 });
        if (path.length === 1) {
          this.setPath(path);
          return;
        }
      }
    }
    if (!this.isMoving) this.lastTargetTile = null;
    super._combatAI(g);
  }
}

function postGuard(g, raid, role, at, wave = 0, slot = 0) {
  const { place, rules, level } = raid;
  const id = watchId(place.id, role);
  const i = WATCH_ROLES.indexOf(role);
  const name = wave ? 'Wave ' + wave + (slot ? ' · ' : ' leader · ') + role.name : WATCH_NAMES[place.id][i] + ' · ' + role.name;
  const seconds = role.life * (1 + wave * .1) * (wave ? 1 + raid.heat * .1 : 1);
  const { maxHp, hpScale } = defenderHealth(raid, seconds, 24);
  const power = Math.max(1, Math.round(level * (1.15 + .15 * raid.tier + .1 * wave)));
  const maxHit = Math.max(1, Math.round(raid.life * role.hit * rules.hit / EXPEDITION_TIERS[0].hit));
  const definition = {
    name, examine: role.tip, sprite: 'humanoid', family: id, color: '#32496b', scale: 1.25,
    level, maxHp, hpScale, attack: power, strength: power, defence: Math.max(1, Math.round(level * role.armour)),
    maxHit, attackSpeed: role.speed, noDice: true, attackable: true, aggressive: true,
    aggroRange: role.key === 'scout' ? 6 : 5, ignoreLevelGate: true, dropTable: [],
  };
  const guard = new Patrol(id, at.x, at.y, wave ? 0 : 1, { definition });
  guard.heavyEvery = role.heavy;
  guard.temporary = guard.townRaid = guard.raidWatch = true;
  guard.wanderCooldown += i * 2;
  guard.stepMul = role.key === 'scout' ? .77 : 1.05;
  guard.reinforcement = wave > 0;
  if (wave) {
    if (!slot) {
      guard.leaderAt = g.tickCount;
      guard.def.groundMove = techniques[role.key];
      guard.techniqueAt = g.tickCount + 2;
    }
    guard.arrivedUntil = g.tickCount + 5;
    guard.target = g.player;
    guard.attackCooldown = 2 + slot;
    guard.spawnT = 320;
  }
  g.npcs.push(guard);
  raid.watch.push(guard);
  g.hasTemps = true;
  return guard;
}

export function deployWatch(g, raid) {
  for (const role of WATCH_ROLES) {
    const post = raid.buildings.find(b => b.sight === role.post);
    const at = post && patrolTile(g, raid, post);
    if (at) postGuard(g, raid, role, at);
  }
}

// Enter from different sides on real streets. Keep the spawn inside the
// playable radius, in reach of the player, away from the next street boss.
export function deployReserve(g, raid, wave, slot, arrivals = {}) {
  const { town } = raid, cfg = g.pathCfg();
  const role = WATCH_ROLES[(wave + slot) % WATCH_ROLES.length];
  const side = (wave + slot) % 4;
  const radius = raid.pillage ? 21 : 14;
  for (const r of [8, 7, 6, 5, 4, 3, 2]) {
    for (let turn = 0; turn < 4; turn++) {
      for (let j = 0; j < r * 2; j++) {
        const u = j % 2 ? (j + 1) / 2 : -j / 2;
        const s = (side + turn) % 4;
        const x = g.player.x + (s === 0 ? r : s === 1 ? -u : s === 2 ? -r : u);
        const y = g.player.y + (s === 0 ? u : s === 1 ? r : s === 2 ? -u : -r);
        if (arrivals.reachable && !arrivals.reachable(x, y)) continue;
        if (chebyshev(x, y, town.x, town.y) > radius || !g.world.inBounds(x, y) ||
            g.world.isBlocked(x, y) || g.world.objectAt(x, y)) continue;
        if ((Math.abs(x - town.x) === 6 && y === town.y) || (x === town.x && y === town.y + 3)) continue;
        if (g.npcsNearTile(x, y, 0).some(n => n.alive)) continue;
        const path = findPath(cfg, { x, y }, g.player, { reachAdjacent: true, maxNodes: 2400 });
        if (path.length && path.length <= RESERVE_STEPS) return postGuard(g, raid, role, { x, y }, wave, slot);
        if (arrivals.reachable === undefined) arrivals.reachable = reserveApproach(cfg, g.player);
      }
    }
  }
  return null;
}

export function tickWatch(g, raid) {
  for (const guard of raid.watch) {
    if (!guard.alive || !guard.target || guard.reinforcement || guard.respondingTo || guard.respondUntil > g.tickCount) continue;
    const { x, y } = guard.target;
    if (chebyshev(x, y, guard.spawnX, guard.spawnY) <= 9 || chebyshev(x, y, guard.x, guard.y) <= 2) continue;
    guard.stopNow();
    guard.windup = guard.telegraph = 0;
    guard._abandonChase(g);
  }
}
