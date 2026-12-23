// Only the three district facades are siege targets. A fallen building keeps
// its footprint, so restoring it can never trap a player or cut a route.
import { TILE } from '../config.js';
import { SETTLEMENT_RAIDS } from '../data/townRaids.js';
import { gameNow } from '../core/loop-controller.js';
import { chebyshev } from '../core/utils.js';
import { findPath } from '../engine/pathfinding.js';
import { staggerFoe } from './combat.js';
import { NPC } from './npc.js';
import { rollBuildingLoot } from './buildingLoot.js';

const ROLES = ['street', 'hall', 'feature'];
const REBUILD_MS = 5 * 60 * 1000;
const SCAFFOLD_MS = 60 * 1000;
const state = hp => ({ hp, active: false, burning: false, lastHit: null, fallenAt: null, rebuilding: false });
export const siegeRemaining = (g, id) => Math.max(0, (g.siegeRuins?.[id]?.until || 0) - Date.now());

// The count is sufficient because districts always fall in order. No
// projectiles, enemies, partial HP or unclaimed cargo survive a reload.
export function readSiegeRuins(raw) {
  const ruins = {}, now = Date.now();
  for (const { id } of SETTLEMENT_RAIDS) {
    const entry = raw?.[id];
    if (!Number.isInteger(entry?.count) || entry.count < 1 || entry.count > ROLES.length ||
        !Number.isSafeInteger(entry.until) || entry.until <= now) continue;
    ruins[id] = { count: entry.count, until: Math.min(entry.until, now + REBUILD_MS) };
  }
  return ruins;
}

function facades(world, id) {
  return ROLES.map(role => world.landmarks?.find(o => o.portTown === id && o.sight === role));
}

export function refreshRuins(g, force = false) {
  if (!g.world.country) return;
  const now = Date.now();
  if (!force && !(g.world.rebuildAt <= now)) return;
  // Returning from another country may restore a parked scene whose
  // records expired while it was off screen.
  if (force) for (const obj of g.world.landmarks || []) {
    if (obj.siege && !g.siegeRuins?.[obj.portTown] && g.townRaid?.place.id !== obj.portTown) delete obj.siege;
  }
  let next = Infinity;
  for (const [id, record] of Object.entries(g.siegeRuins || {})) {
    if (g.townRaid?.pillage && g.townRaid.place.id === id) continue;
    const left = record.until - now;
    if (left <= 0) delete g.siegeRuins[id];
    if (!SETTLEMENT_RAIDS.some(place => place.id === id && place.country === g.world.country)) continue;
    for (const obj of facades(g.world, id).slice(0, record.count)) {
      if (!obj) continue;
      if (left <= 0) delete obj.siege;
      else {
        obj.siege ??= state(0);
        obj.siege.rebuilding = left <= SCAFFOLD_MS;
      }
    }
    if (left > 0) next = Math.min(next, record.until - (left > SCAFFOLD_MS ? SCAFFOLD_MS : 0));
    else if (!force) g.msg(SETTLEMENT_RAIDS.find(p => p.id === id).name + ' has rebuilt. Pillage is available again.', 'system');
  }
  g.world.rebuildAt = next;
}

export function preparePillage(g, raid) {
  const sites = facades(g.world, raid.place.id);
  if (sites.some(obj => !obj)) return false;
  raid.buildings = sites;
  raid.razed = 0;
  for (const obj of sites) obj.siege = state(100);
  return true;
}

function remember(g, raid) {
  if (!raid.razed) return;
  (g.siegeRuins ??= {})[raid.place.id] = { count: raid.razed, until: Date.now() + REBUILD_MS };
  g.saveSoon = true;
}

export function leavePillage(g, raid) {
  if (g.player.action?.type === 'siege') {
    g.player.stop();
    g.player.clearAction();
  }
  for (const obj of raid.buildings) {
    if (obj.siege.hp > 0) delete obj.siege;
    else obj.siege.active = false;
  }
  remember(g, raid);
  refreshRuins(g, true);
}

// Let the existing PvE pipeline resolve weapon rolls, projectiles, skill
// effects and cooldowns. A structure occupies one combat slot for exactly
// one district. Only its artwork and the HUD use rounded percentages.
class BuildingTarget extends NPC {
  constructor(raid, obj) {
    const { x, y } = front(obj);
    super('raid_building', x, y, 0, { definition: { noDice: true } });
    this.siegeBuilding = obj;
    this.temporary = this.townRaid = true;
    const health = Math.max(12, Math.round(raid.dps * [4, 6, 8][raid.district] * raid.rules.hp));
    const hpScale = Math.max(1, Math.ceil(health / 100000));
    this.maxHp = this.hp = Math.round(health / hpScale);
    this.def = {
      name: obj.def.name, examine: 'Attack with weapons or skills to raze this building.',
      level: raid.level, family: this.npcId, attackable: true, noDice: true, aggressive: false, dropTable: [],
      maxHp: this.maxHp, hpScale, defence: 1, attack: 0, strength: 0, maxHit: 0,
    };
    this.toolRemainder = 0;
  }

  // A hit can provoke a normal NPC. Even a taunt cannot make a building
  // chase, retaliate or count as an attacker for crowd-based skills.
  get target() { return null; }
  set target(_) {}
  tick() {
    if (this.combatLatch > 0) this.combatLatch--;
    if (this.stunTicks > 0) this.stunTicks--;
  }

  renderCenter(out) {
    const point = super.renderCenter(out);
    const obj = this.siegeBuilding;
    point.x = (obj.x + obj.def.footprint[0] / 2) * TILE;
    return point;
  }

  takeDamage(damage) {
    const site = this.siegeBuilding.siege;
    if (!this.alive || !site?.active || !this.hp || !(damage > 0)) return this.hp;
    super.takeDamage(damage);
    // The death handler owns the transition to 0% and the collapse, even
    // when a single area attack finishes both the guard and the building.
    site.hp = Math.max(1, Math.ceil(this.hp * 100 / this.maxHp));
    site.lastHit = gameNow();
    return this.hp;
  }

  damageFromTool(percent) {
    // Keep fractions from small hits so a torch still burns through 100%
    // of a low-level building in exactly the same time as a large one.
    const damage = this.maxHp * percent + this.toolRemainder;
    this.toolRemainder = damage % 100;
    this.takeDamage(Math.floor(damage / 100));
  }
}

export function openStreet(g, raid) {
  raid.structure = raid.buildings[raid.district];
  raid.structure.siege.active = true;
  raid.buildingTarget = new BuildingTarget(raid, raid.structure);
  g.npcs.push(raid.buildingTarget);
  g.hasTemps = true;
  raid.strike = null;
}

function front(obj) {
  return { x: obj.x + Math.floor(obj.def.footprint[0] / 2), y: obj.y };
}

// A siege order uses normal movement. A new movement command or attacking
// a guard replaces the order. A thrown torch keeps burning independently.
export function orderSiege(g, method) {
  const raid = g.townRaid, obj = raid?.structure, site = obj?.siege;
  if (!site?.active || !site.hp || raid.paid || !g.player.alive || raid.world !== g.world ||
      g.backgroundProgress || !['ram', 'torch'].includes(method)) return false;
  if (method === 'torch' && (site.burning || raid.strike?.method === 'torch')) return false;
  const range = method === 'ram' ? 1 : 5;
  const target = front(obj), start = g.playerTile();
  const path = findPath(g.pathCfg(), start, target, { range, maxNodes: 2400 });
  if (!path.length && chebyshev(start.x, start.y, target.x, target.y) > range) {
    g.msg('No clear approach to ' + obj.def.name + '.', 'system');
    return false;
  }
  if (g.casting) g._cancelCast();
  g.releaseAttack();
  if (g.autoBattle) g.toggleAutoBattle(false);
  const end = path.at(-1) || start;
  return g.beginAction({ type: 'siege', obj, target, range, method }, end, false, path);
}

export function siegeAction(g, action) {
  const p = g.player, raid = g.townRaid;
  const { obj, target, range, method } = action;
  if (raid?.structure !== obj || !obj.siege?.active || !p.alive || g.backgroundProgress) return p.clearAction();
  if (p.isMoving) return;
  if (chebyshev(p.x, p.y, target.x, target.y) > range) return p.clearAction();
  if (raid.strike || g.casting || g.playerStun > 0 || g.tickCount < raid.readyAt) return;
  if (method === 'torch' && obj.siege.burning) return p.clearAction();
  g._swingToward(p, target, null, true);
  const c = p.renderCenter();
  raid.strike = { method, at: gameNow(), tick: g.tickCount, x: c.x, y: c.y - 10,
    tx: (target.x + .5) * TILE, ty: (target.y + .5) * TILE - (method === 'torch' ? 38 : 8) };
  raid.readyAt = g.tickCount + (method === 'ram' ? 2 : 1);
  if (method === 'torch') p.clearAction();
}

export function tickPillage(g, raid) {
  const obj = raid.structure, site = obj.siege;
  if (!site.active) return;
  const impact = raid.strike && g.tickCount > raid.strike.tick ? raid.strike.method : null;
  if (!impact && !site.burning) return;
  if (impact) raid.strike = null;
  // Ram hits are quicker at close range. Pitch keeps eating into the
  // structure while the raider fights the guard or secures the objective.
  let damage = site.burning ? 8 : 0;
  if (impact === 'torch') { site.burning = true; damage += 12; }
  if (impact === 'ram') damage += 38 - raid.tier * 4;
  raid.buildingTarget.damageFromTool(damage);
  if (impact) {
    site.lastHit = gameNow();
    g.bus.emit('sfx', impact === 'ram' ? 'hurt:heavy' : 'ability:windup');
    if (impact === 'ram') g.addShake(1.5, 130);
  }
  if (raid.buildingTarget.hp > 0) g.bus.emit('quest');
}

export function collapseBuilding(g, raid) {
  const obj = raid.structure, site = obj.siege;
  if (g.townRaid !== raid || !site?.active || raid.buildingTarget?.hp !== 0) return;
  site.hp = 0;
  site.active = site.burning = false;
  site.fallenAt = gameNow();
  raid.strike = null;
  raid.razed++;
  remember(g, raid);
  // All killing blows converge here. Mark the building as fallen before
  // notifying loot listeners, including when a torch and a skill overlap.
  const drops = rollBuildingLoot(raid.place.id, obj.sight, raid.tier);
  const door = front(obj);
  if (drops.length) g._autoLoot(drops, door.x, door.y + 1, false, obj.def.name);
  if (g.player.action?.type === 'siege') {
    g.player.stop();
    g.player.clearAction();
  }
  const stagger = !raid.guardDown && raid.foe.hp > 0;
  if (stagger) {
    staggerFoe(raid.foe, 5);
    raid.foe.windup = 0;
    raid.foe.groundMoveUntil = g.tickCount + 5;
    raid.foe.stop();
    g.addHitsplat(raid.foe, 0, { text: 'Staggered!' });
  }
  g.addShake(3, 260);
  g.bus.emit('sfx', 'hurt:heavy');
  g.msg(obj.def.name + ' fell! ' + raid.razed + '/3 razed.' + (stagger ? ' The collapse stunned the guard for 3s.' : ''), 'combat');
}
