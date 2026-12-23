// PvE balance report. One JSON record per class and level, with the actual
// gear worn. Optional positional arguments: shard index, shard count, seed, levels...
// node tools/balance/rotationDps.mjs > class-dps.jsonl
// Set DPS_CLASSES to a comma-separated list to revisit particular kits.
import { setupClass, CLASS_IDS } from './classlab.mjs';
import { NPC } from '../../src/game/npc.js';
import { classDamageFactor } from '../../src/game/classDamage.js';
import { CLASS_BY_ID } from '../../src/data/classes.js';
import { seedRandom } from './common.mjs';

const baseSeed = 20261219;
const [shard = 0, shards = 1, seed = baseSeed, ...requested] = process.argv.slice(2).map(Number);
const levels = requested.length ? requested : [50, 100, 400, 1000, 10000];
const selected = process.env.DPS_CLASSES?.split(',');
const roster = selected ? CLASS_IDS.filter(id => selected.includes(id)) : CLASS_IDS;
const seconds = 90;
// Each lane spends equal time on each style weakness. Change only the
// dummy's armour/race profile, keeping resources and rotations in progress.
const profiles = {
  single: ['beast', 'fowl', 'undead'],
  boss: ['drake', 'humanoid', 'scorpion'],
  pack: ['mantis', 'reptile', 'demon'],
};

function lane(cls, level, kind, rng) {
  const g = setupClass(cls, level, seed, 'legacy', { matched: true });
  const p = g.player;
  g.skipPresentation = true;
  g.autoBattle = true;
  // A self-damaging class should not retreat from a harmless dummy just
  // because its intentionally huge HP gives it an infinite time to kill.
  g._autoFlee = () => false;
  Object.assign(g.autoCfg, { abilities: true, combos: true, burst: false, priority: false, eatAt: 0 });
  let finishes = 0, boosted = 0;
  const commit = g._commitSkill.bind(g);
  g._commitSkill = (...args) => {
    const last = g.manualCombo;
    commit(...args);
    if (g.manualCombo !== last && g.manualCombo?.stage === 'finish') {
      finishes++;
      if (g.manualCombo.boosted) boosted++;
    }
  };
  const distance = Math.min(g.attackRange(), ['magic', 'ranged'].includes(g.combatMode()) ? 3 : 1);
  const offsets = kind === 'pack' ? [[0, 0], [1, 0], [0, 1], [0, -1], [1, 1]] : [[0, 0]];
  const targets = offsets.map(([dx, dy]) => {
    const n = new NPC('goblin', p.x + distance + dx, p.y + dy, 0, { aggressive: false });
    n.champion = false;
    n.def = { ...n.def, level, maxHp: 1e14, hpScale: 1, maxHit: 0, boss: kind === 'boss' };
    n.hp = n.maxHp = n.def.maxHp;
    n.target = p;
    // A stationary target. Keep temporary control effects temporary.
    n.tick = () => {
      if (n.stunTicks > 0) n.stunTicks--;
      if (n.slowTicks > 0) n.slowTicks--;
      if (n.attackCooldown > 0) n.attackCooldown--;
    };
    return n;
  });
  g.npcs = targets;
  seedRandom(rng);
  const kit = { ...g.equipment.slots, ammo: g.equipment.ammo?.id };
  const damage = () => targets.reduce((sum, n) => sum + n.maxHp - n.hp, 0);
  const segments = [];
  const sequence = profiles[kind];
  // Across three consecutive seeds each matchup gets one opening burst.
  for (let i = 0; i < sequence.length; i++) {
    const sprite = sequence[(i + Math.abs(seed - baseSeed)) % sequence.length];
    for (const n of targets) n.def.sprite = sprite;
    if (!segments.length) {
      g.attackNpc(targets[0], { swingNow: false });
      p.action.pickedAttack = true;
    }
    const before = damage();
    const duration = seconds / sequence.length;
    // Advance the real action scheduler, including post-basic opportunities.
    for (let frame = 0; frame < duration * 20; frame++) g.update(50);
    segments.push((damage() - before) / duration);
  }
  const bonusPct = Math.round(100 * (classDamageFactor(g, g.combatMode(), targets[0].def) - 1));
  return { kit, bonusPct, segments, dps: damage() / seconds, finishes, boosted };
}

for (const level of levels) {
  for (const [idx, cls] of roster.entries()) {
    if (idx % shards !== shard) continue;
    const record = { cls, name: CLASS_BY_ID[cls].name, level, seed, seconds };
    for (const [index, kind] of Object.keys(profiles).entries()) {
      const result = lane(cls, level, kind, seed + index * 7919);
      record.kit ??= result.kit;
      record.bonusPct = result.bonusPct;
      record[kind] = result.dps;
      record[kind + 'Segments'] = result.segments;
      record[kind + 'Finishes'] = result.finishes;
      record[kind + 'Boosted'] = result.boosted;
    }
    console.log(JSON.stringify(record));
  }
}
