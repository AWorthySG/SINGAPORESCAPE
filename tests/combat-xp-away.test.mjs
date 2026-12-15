import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SKILL_XP_REVISION } from '../src/data/xp.js';
import { advanceAway, validSave } from '../src/game/away.js';
import { Game } from '../src/game/game.js';
import { snapshot } from '../src/game/save.js';
import { Skills } from '../src/game/skillset.js';

test('parked revision 1 jobs keep working without earning a second copy of migrated XP', () => {
  const game = new Game();
  game.newGame();
  game.jobClass = 'swordsman';
  game.pendingStyleChoice = false;
  game.backgroundEnabled = game.awayEnabled = true;
  game.inventory.add('logs', 3);
  assert.ok(game.startFiremaking('logs', 3));
  const data = JSON.parse(JSON.stringify(snapshot(game)));
  assert.equal(validSave(data), true);
  data.skillXpRevision = 1;
  data.skills.attack = data.skills.strength = 8_500_000;
  const restored = new Skills(null);
  restored.loadSave(data);
  assert.notEqual(restored.xp.attack, data.skills.attack);
  assert.equal(validSave(data), false, 'old clients must update before handing over a new job');
  for (const skillXpRevision of [undefined, 0, '1', SKILL_XP_REVISION + 1]) {
    assert.equal(advanceAway({ ...data, skillXpRevision }, 6000), null);
  }
  assert.equal(advanceAway({ ...data, skills: { ...data.skills, attack: -1 } }, 6000), null);

  const result = advanceAway(data, 6000, { deadline: Date.now() + 30000 });
  assert.ok(result);
  assert.equal(result.save.skillXpRevision, SKILL_XP_REVISION);
  assert.equal(result.save.skills.attack, restored.xp.attack);
  assert.equal(result.save.skills.strength, restored.xp.strength);
  assert.equal(result.xp.attack, undefined);
  assert.equal(result.xp.strength, undefined);
  assert.ok(result.xp.firemaking > 0);
  assert.equal(result.xp.firemaking, result.save.skills.firemaking - restored.xp.firemaking);
  assert.equal(data.skillXpRevision, 1, 'the stored checkpoint stays untouched until the server commits');
});
