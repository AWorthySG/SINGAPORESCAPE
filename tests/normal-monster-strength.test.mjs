import './seed.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getNpc } from '../src/data/npcs.js';
import { Game } from '../src/game/game.js';
import { CHAMPION_HP_MULT, NORMAL_MONSTER_HP_MULT, NPC, normalMonsterDef } from '../src/game/npc.js';

test('normal overworld monsters hit harder and regain their boosted life once per respawn', () => {
  const options = { aggressive: false, statMul: 0.95 };
  const baseHp = Math.round(getNpc('wild_tarantula').maxHp * options.statMul);
  const ordinary = new NPC('wild_tarantula', 20, 20, 0, options);
  const monster = new NPC('wild_tarantula', 20, 20, 0, options, true);
  assert.equal(NORMAL_MONSTER_HP_MULT, 1.5);
  assert.equal(ordinary.maxHp, Math.round(baseHp * 1.5));
  const maxHp = Math.round(Math.round(baseHp * 1.08) * 1.5);
  const maxHit = Math.round(ordinary.def.maxHit * 1.05);
  assert.ok(maxHp > ordinary.def.maxHp && maxHit > ordinary.def.maxHit);
  assert.deepEqual(monster.def, { ...ordinary.def, maxHp, maxHit }, 'only the two combat values increase');
  assert.equal(monster.hp, maxHp);
  monster.takeDamage(42);
  monster.die();
  monster.respawn();
  assert.equal(monster.maxHp, maxHp);
  assert.equal(monster.hp, maxHp);
  assert.equal(monster.def.maxHit, maxHit);
  assert.equal(monster.def.aggressive, false, 'a tamed spawn stays tamed');
});

test('starter monsters gain life without extra damage, and champions use the species baseline', () => {
  const starter = getNpc('goblin');
  assert.deepEqual(normalMonsterDef(starter, true), { ...starter, maxHp: Math.round(starter.maxHp * 1.5) });
  const low = getNpc('wild_goblin');
  assert.equal(normalMonsterDef(low, true).maxHit, low.maxHit, 'no minimum point of bonus damage');
  const boss = getNpc('reservoir_serpent');
  assert.equal(normalMonsterDef(boss, true), boss);
  const townsperson = getNpc('villager');
  assert.equal(normalMonsterDef(townsperson, true), townsperson);

  const base = getNpc('wild_tarantula');
  const originalRandom = Math.random;
  try {
    Math.random = () => 0.99;
    const monster = new NPC('wild_tarantula', 20, 20, 0, null, true);
    assert.equal(monster.maxHp, Math.round(Math.round(base.maxHp * 1.08) * 1.5));
    monster.die();
    monster.respawnTimer = 1;
    Math.random = () => 0;
    monster.tick({ isNight: () => false });
    assert.equal(monster.champion, true);
    assert.equal(monster.maxHp, Math.round(base.maxHp * CHAMPION_HP_MULT));
    assert.equal(monster.def.maxHit, Math.round(base.maxHit * 1.5));
    assert.equal(normalMonsterDef(monster.def, true), monster.def);
  } finally {
    Math.random = originalRandom;
  }
});

test('seeded, added and temporary encounters gain life, and only overworld encounters gain attack damage', () => {
  const game = new Game();
  const id = 'wild_tarantula', base = getNpc(id);
  const seeded = game.npcs.find((n) => n.npcId === id && !n.champion && !n._spawnOpts);
  assert.ok(seeded);
  const local = game.regionalMonsters.get(game.world.zoneAt(seeded.spawnX, seeded.spawnY).name).get(id);
  assert.deepEqual(seeded.def, normalMonsterDef(local, true));

  const added = game.spawnNpc(id, 20, 20, { overworld: true, statMul: 0.95 });
  const temporary = game.spawnNpc(id, 20, 21, { overworld: true, temporary: true, statMul: 0.95 });
  const spawnHp = Math.round(base.maxHp * 0.95);
  assert.equal(temporary.maxHp, Math.round(spawnHp * 1.5));
  assert.equal(temporary.def.maxHit, Math.round(base.maxHit * 0.95));
  assert.equal(added.maxHp, Math.round(Math.round(spawnHp * 1.08) * 1.5));
  assert.equal(added.def.maxHit, Math.round(temporary.def.maxHit * 1.05));
});

test('champion promotion can use the baseline assigned by an instance or event', () => {
  const id = 'wild_tarantula';
  const monster = new NPC(id, 20, 20, 0, {});
  const encounter = { ...getNpc(id), maxHp: 47, maxHit: 6 };
  monster.def = normalMonsterDef(encounter);
  monster.makeChampion(encounter);
  assert.equal(monster.maxHp, Math.round(encounter.maxHp * CHAMPION_HP_MULT));
  assert.equal(monster.hp, monster.maxHp);
  assert.equal(monster.def.maxHit, 9);
});
