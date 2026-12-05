import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TICK_MS } from '../src/config.js';
import { chebyshev } from '../src/core/utils.js';
import { BOSS_MECHANICS } from '../src/data/bossMechanics.js';
import { Game } from '../src/game/game.js';
import { clearMechanic, mechAbilityUsed, mechAutoFight, startMechanic, tickBossMechanics } from '../src/game/bossmech.js';
import { codexEntry } from '../src/game/codex.js';
import { mechBadge } from '../src/ui/bossbar.js';

function encounter(id) {
  const game = new Game();
  const boss = game.npcs.find((npc) => npc.npcId === id);
  assert.ok(boss, `${id} has a live lair`);
  game.npcs = [boss];
  movePlayer(game, game._nearestFree(boss.x + 1, boss.y));
  boss.target = game.player;
  return { game, boss };
}

function movePlayer(game, { x, y }) {
  const p = game.player;
  p.stopNow();
  p.x = p.tx = x;
  p.y = p.ty = y;
}

function resolveWave(game, mechanic) {
  game.tickCount = mechanic.until;
  game._resolveHazards();
  tickBossMechanics(game);
}

test('Breakwater Terrapin gives a longer, readable first interrupt and exposes its shell', () => {
  const { game, boss } = encounter('breakwater_terrapin');
  const mechanic = startMechanic(game, boss);
  assert.equal(mechanic.until - game.tickCount, BOSS_MECHANICS.breakwater_terrapin.castTicks);
  assert.equal(mechBadge(game, boss).text, 'Interrupt with a skill');
  assert.deepEqual(boss.def.ability.hazards, ['line', 'ring']);
  mechAbilityUsed(game);
  assert.equal(boss.mech, null);
  assert.match(mechBadge(game, boss).text, /25% damage/);
});

test('Needlewing Matriarch opens up only after all three healers fall', () => {
  const { game, boss } = encounter('needlewing_matriarch');
  const mechanic = startMechanic(game, boss);
  assert.equal(mechanic.adds.length, 3);
  assert.ok(mechanic.adds.every((add) => add.npcId === 'needlewing_moth' && add.mechHealer === boss));
  assert.ok(mechanic.adds.includes(mechAutoFight(game, boss)), 'auto battle prioritises the healers');
  assert.match(codexEntry(game, boss.npcId).mechanic.how, /all the healers/);
  mechanic.adds[0].hp = mechanic.adds[1].hp = 0;
  tickBossMechanics(game);
  assert.ok(!(boss.mechOpeningUntil > game.tickCount));
  assert.match(mechBadge(game, boss).text, /Defeat healers ×1/);
  mechanic.adds[2].hp = 0;
  tickBossMechanics(game);
  assert.equal(boss.mech, null);
  assert.match(mechBadge(game, boss).text, /30% damage/);
  assert.ok(!game.npcs.some((n) => n.mechHealer === boss));
});

test('Canopy Lantern exposes itself only after every green refuge is reached', () => {
  const { game, boss } = encounter('canopy_lantern');
  const stay = game.playerTile();
  const first = startMechanic(game, boss);
  assert.equal(first.waves, 2);
  // Missing even the first wave withholds the reward; reaching the last is insufficient.
  assert.ok(chebyshev(stay.x, stay.y, first.hz.safe.cx, first.hz.safe.cy) > first.hz.safe.r);
  resolveWave(game, first);
  let refuge = first.hz.safe;
  movePlayer(game, { x: refuge.cx, y: refuge.cy });
  resolveWave(game, first);
  assert.equal(boss.mech, null);
  assert.ok(!(boss.mechOpeningUntil > game.tickCount));

  boss.hp = Math.floor(boss.maxHp / 2);
  const final = startMechanic(game, boss);
  assert.equal(final.waves, 3);
  const life = game.player.hp;
  for (let wave = 1; wave <= final.waves; wave++) {
    assert.match(mechBadge(game, boss).text, new RegExp(`Refuge ${wave}/3`));
    refuge = final.hz.safe;
    movePlayer(game, { x: refuge.cx, y: refuge.cy });
    resolveWave(game, final);
  }
  assert.equal(game.player.hp, life);
  assert.equal(game.hazards.length, 0);
  assert.match(mechBadge(game, boss).text, /35% damage/);
});

test('Eclipse Archivist shortens its visible interrupt window at half life', () => {
  const { game, boss } = encounter('eclipse_archivist');
  const normal = startMechanic(game, boss);
  assert.equal(normal.dur, BOSS_MECHANICS.eclipse_archivist.castTicks * TICK_MS);
  clearMechanic(game, boss);
  boss.hp = Math.floor(boss.maxHp / 2);
  const final = startMechanic(game, boss);
  assert.equal(final.dur, BOSS_MECHANICS.eclipse_archivist.finalCastTicks * TICK_MS);
  assert.ok(final.dur < normal.dur);
  assert.match(codexEntry(game, boss.npcId).mechanic.how, /speeds up at half life/);
  mechAbilityUsed(game);
  assert.match(mechBadge(game, boss).text, /45% damage/);
  game.tickCount = boss.mechOpeningUntil;
  assert.equal(mechBadge(game, boss), null);
});
