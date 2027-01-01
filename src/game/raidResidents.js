// During a pillage a resident keeps their name, picture and position. Park
// the service actor so late hits cannot damage a shopkeeper after the raid.
import { guardCover, raiseAlarm } from './raidDefence.js';
import { defenderHealth } from './raidWatch.js';
import { NPC } from './npc.js';
import { chebyshev } from '../core/utils.js';
import { findPath } from '../engine/pathfinding.js';
import { OVERSEAS_RESIDENTS } from '../data/overseasResidents.js';

class ResidentTarget extends NPC {
  constructor(g, person, raid) {
    const { name, occupation, examine } = person.def;
    const definition = {
      name, occupation, examine, level: raid.level, sprite: 'humanoid', family: person.npcId,
      ...defenderHealth(raid, 7.5, 20), defence: Math.max(1, Math.round(raid.level * .7)), maxHit: 0,
      attackable: true, noDice: true, aggressive: false, dropTable: [],
    };
    super(person.npcId, person.x, person.y, 0, { definition });
    this.game = g;
    this.raid = raid;
    this.callUntil = this.alertUntil = 0;
    this.temporary = this.townRaid = this.raidResident = true;
  }

  get protectedBy() {
    return this.alive && this.alertUntil > this.game.tickCount ? guardCover(this.raid, this) : null;
  }

  // All damaging attacks arrive here, including splashes, companions and
  // damage over time. Alert before applying even a lethal first blow.
  takeDamage(damage) {
    if (!this.alive || this.hp <= 0 || this.game.townRaid !== this.raid || !(damage > 0)) return this.hp;
    raiseAlarm(this.game, this.raid, this);
    if (this.protectedBy) {
      const reduced = damage / 2 + (this.half || 0);
      damage = Math.floor(reduced);
      this.half = reduced - damage;
    }
    return super.takeDamage(damage);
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
          g.hasLivingNpcAt(x, y)) continue;
      const path = findPath(cfg, this, { x, y }, { maxNodes: 32 });
      if (!path.length || path.length > 2) continue;
      escape = path;
      best = dist(x, y);
    }
    if (escape) this.setPath(escape);
  }
}

export function deployResidents(g, raid) {
  const index = g._npcIndex.sync();
  const eligible = n => n.alive && !n.temporary && !n.attackable &&
    OVERSEAS_RESIDENTS[n.npcId]?.settlement === raid.place.id;
  let locals;
  if (index.duplicates || index.foreign.length) locals = g.npcs.filter(eligible);
  else {
    locals = [];
    for (const id in OVERSEAS_RESIDENTS) {
      if (OVERSEAS_RESIDENTS[id].settlement !== raid.place.id) continue;
      for (const n of index.kind(id)) if (eligible(n)) locals.push(n);
    }
    locals.sort((a, b) => index.records.get(a).order - index.records.get(b).order);
  }
  raid.residents = locals.map(person => new ResidentTarget(g, person, raid));
  raid.locals = locals;
  index.remove(new Set(locals));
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
