// During a pillage a resident keeps their name, picture and position. Park
// the service actor so late hits cannot damage a shopkeeper after the raid.
import { NPC } from './npc.js';
import { chebyshev } from '../core/utils.js';
import { findPath } from '../engine/pathfinding.js';
import { OVERSEAS_RESIDENTS } from '../data/overseasResidents.js';

class ResidentTarget extends NPC {
  constructor(person, raid) {
    const { name, occupation, examine } = person.def;
    const health = Math.max(6, Math.round(raid.dps * 1.6 * raid.rules.hp));
    const hpScale = Math.max(1, Math.ceil(health / 100000));
    const definition = {
      name, occupation, examine, level: raid.level, sprite: 'humanoid', family: person.npcId,
      maxHp: Math.round(health / hpScale), hpScale, defence: 1, maxHit: 0,
      attackable: true, noDice: true, aggressive: false, dropTable: [],
    };
    super(person.npcId, person.x, person.y, 0, { definition });
    this.temporary = this.townRaid = this.raidResident = true;
  }

  // A taunt or a landed blow can't turn a bystander into a guard. On the
  // first hit they try to duck a couple of steps away, staying by their stall.
  get target() { return null; }
  set target(_) {}
  _combatAI(g) {
    if (this.scattered || this.stunTicks > 0 || this.hp >= this.maxHp || this.hp <= 0) return;
    this.scattered = true;
    const p = g.player, cfg = g.pathCfg();
    const dist = (x, y) => chebyshev(p.x, p.y, x, y);
    let best = dist(this.x, this.y), escape;
    for (const [dx, dy] of [[0, 2], [2, 0], [-2, 0], [0, -2], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      const x = this.x + dx, y = this.y + dy;
      if (dist(x, y) <= best || g.world.isBlocked(x, y) || g.world.objectAt(x, y) ||
          g.npcsNearTile(x, y, 0).some(n => n.alive)) continue;
      const path = findPath(cfg, this, { x, y }, { maxNodes: 32 });
      if (!path.length || path.length > 2) continue;
      escape = path;
      best = dist(x, y);
    }
    if (escape) this.setPath(escape);
  }
}

export function deployResidents(g, raid) {
  const locals = g.npcs.filter(n => n.alive && !n.temporary && !n.attackable &&
    OVERSEAS_RESIDENTS[n.npcId]?.settlement === raid.place.id);
  raid.residents = locals.map(person => new ResidentTarget(person, raid));
  raid.locals = locals;
  g._npcIndex.sync().remove(new Set(locals));
  if (locals.includes(g.worldSelection?.ref)) g.worldSelection = null;
  if (locals.includes(g.interactTarget?.ref)) g.interactTarget = null;
  g.npcs.push(...raid.residents);
  g.hasTemps = true;
}

export function restoreResidents(g, raid) {
  if (!raid.locals?.length) return;
  g.npcs.push(...raid.locals);
  g._npcIndex.sync();
  raid.locals = [];
}
