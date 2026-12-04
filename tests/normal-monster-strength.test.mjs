import './seed.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getNpc } from '../src/data/npcs.js';
import { Game } from '../src/game/game.js';
import { CHAMPION_HP_MULT, NPC, overworldMonsterDef } from '../src/game/npc.js';

test('normal overworld monsters hit harder and regain their boosted life once per respawn', () => {
  const options = { aggressive: false, statMul: 0.95 };
  const ordinary = new NPC('wild_tarantula', 20, 20, 0, options);
  const monster = new NPC('wild_tarantula', 20, 20, 0, options, true);
  const maxHp = Math.round(ordinary.def.maxHp * 1.08);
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

test('starter life and damage stay gentle, and Champions use the ordinary baseline', () => {
  const starter = getNpc('goblin');
  assert.equal(overworldMonsterDef(starter), starter);
  const low = getNpc('wild_goblin');
  assert.equal(overworldMonsterDef(low).maxHit, low.maxHit, 'no minimum point of bonus damage');
  const boss = getNpc('reservoir_serpent');
  assert.equal(overworldMonsterDef(boss), boss);

  const base = getNpc('wild_tarantula');
  const originalRandom = Math.random;
  try {
    Math.random = () => 0.99;
    const monster = new NPC('wild_tarantula', 20, 20, 0, null, true);
    assert.equal(monster.maxHp, Math.round(base.maxHp * 1.08));
    monster.die();
    monster.respawnTimer = 1;
    Math.random = () => 0;
    monster.tick({ isNight: () => false });
    assert.equal(monster.champion, true);
    assert.equal(monster.maxHp, Math.round(base.maxHp * CHAMPION_HP_MULT));
    assert.equal(monster.def.maxHit, Math.round(base.maxHit * 1.5));
    assert.equal(overworldMonsterDef(monster.def), monster.def);
  } finally {
    Math.random = originalRandom;
  }
});

test('seeded and added overworld encounters are boosted while temporary arrivals use their usual stats', () => {
  const game = new Game();
  const id = 'wild_tarantula', base = getNpc(id);
  const seeded = game.npcs.find((n) => n.npcId === id && !n.champion && !n._spawnOpts);
  assert.ok(seeded);
  assert.equal(seeded.maxHp, Math.round(base.maxHp * 1.08));
  assert.equal(seeded.def.maxHit, Math.round(base.maxHit * 1.05));

  const added = game.spawnNpc(id, 20, 20, { overworld: true, statMul: 0.95 });
  const temporary = game.spawnNpc(id, 20, 21, { overworld: true, temporary: true, statMul: 0.95 });
  assert.equal(temporary.maxHp, Math.round(base.maxHp * 0.95));
  assert.equal(temporary.def.maxHit, Math.round(base.maxHit * 0.95));
  assert.equal(added.maxHp, Math.round(temporary.maxHp * 1.08));
  assert.equal(added.def.maxHit, Math.round(temporary.def.maxHit * 1.05));
});
