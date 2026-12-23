import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bossBarModel } from '../src/ui/bossbar.js';

test('level-gap XP follows the current boss and fight level even when threat is cached', () => {
  const game = { tickCount: 0, fightLevel: () => 100 };
  const foe = { hp: 10, maxHp: 10, name: 'Boss', def: { level: 200, boss: true } };
  const bonus = () => bossBarModel(game, foe, 'danger').levelXp;
  assert.equal(bonus().label, 'Level gap +100% XP');
  assert.match(bonus().detail, /fight level is 100/);
  assert.match(bonus().detail, /damaging and defeating/);
  game.fightLevel = () => 200;
  assert.equal(bonus().label, 'Level gap +0% XP');
  foe.def = { level: 2000, boss: true };
  assert.equal(bonus().label, 'Level gap +300% XP');
  foe.def = { level: 2000 };
  assert.equal(bonus(), null);
  foe.champion = true;
  assert.equal(bonus(), null);
});
