import { test } from 'node:test';
import assert from 'node:assert/strict';
import { battleBarFoe, bossBarModel } from '../src/ui/bossbar.js';

test('level-gap XP follows the current monster and fight level even when threat is cached', () => {
  const game = { tickCount: 0, fightLevel: () => 100 };
  const foe = { hp: 10, maxHp: 10, name: 'Boss', def: { level: 200, boss: true } };
  const bonus = () => bossBarModel(game, foe, 'danger').levelXp;
  assert.equal(bonus().label, 'Level gap +100% XP');
  assert.match(bonus().detail, /fight level is 100/);
  assert.match(bonus().detail, /damaging and defeating/);
  game.fightLevel = () => 200;
  assert.equal(bonus(), null, 'no level-gap badge without a bonus');
  foe.def = { level: 2000, boss: true };
  assert.equal(bonus().label, 'Level gap +300% XP');
  foe.def = { level: 600 };
  assert.equal(bonus().label, 'Level gap +133.3% XP');
  foe.champion = true;
  assert.equal(bonus().label, 'Level gap +133.3% XP');
  foe.def = {};
  assert.equal(bonus(), null);
});

test('focusing an ordinary monster previews its XP bonus before attacking', () => {
  const foe = { x: 1, y: 0, name: 'Goblin', alive: true, attackable: true, hp: 10, maxHp: 10, def: { level: 125 } };
  const game = {
    player: { x: 0, y: 0, alive: true }, npcs: [foe], fightLevel: () => 100,
    interactTarget: { kind: 'npc', ref: foe },
  };
  const model = bossBarModel(game, battleBarFoe(game));
  assert.equal(model.kind, 'normal');
  assert.equal(model.levelXp.label, 'Level gap +25% XP');
  assert.match(model.levelXp.detail, /damaging and defeating Goblin \(Lv 125\)/);
  assert.equal(model.selectedXp, null);
});

test('the opening guide can hide passive proximity without hiding a selection or an attacker', () => {
  const player = { x: 0, y: 0, alive: true };
  const hen = { x: 1, y: 0, alive: true, attackable: true, def: { level: 1 } };
  const game = { player, npcs: [hen], interactTarget: { kind: 'npc', ref: hen } };
  assert.equal(battleBarFoe(game, true), null);
  assert.equal(battleBarFoe(game), hen);
  game.worldSelection = game.interactTarget;
  assert.equal(battleBarFoe(game, true), hen);
  game.worldSelection = null;
  hen.target = player;
  assert.equal(battleBarFoe(game, true), hen);
});

test('a pinned boss and the selected monster each show their own bonus until the target falls', () => {
  const player = { x: 0, y: 0, alive: true };
  const boss = { x: 1, y: 0, hp: 10, maxHp: 10, alive: true, name: 'Boss', target: player, def: { level: 200, boss: true } };
  const mob = { x: 2, y: 0, hp: 5, maxHp: 5, alive: true, attackable: true, name: 'Boar', def: { level: 150 } };
  const game = { tickCount: 0, fightLevel: () => 100, player, npcs: [boss, mob] };
  player.target = mob;
  const bar = () => bossBarModel(game, battleBarFoe(game));
  assert.equal(bar().levelXp.label, 'Level gap +100% XP');
  assert.equal(bar().selectedXp.label, 'Boar +50% XP');
  assert.match(bar().selectedXp.detail, /defeating Boar/);
  mob.hp = 0;
  assert.equal(bar().selectedXp, null);
  player.target = boss;
  assert.equal(bar().selectedXp, null);
});

test('raid enemies advertise cargo instead of a level-based damage or kill bonus', () => {
  const game = { tickCount: 0, fightLevel: () => 50 };
  const foe = { hp: 10, maxHp: 10, name: 'Guardian', def: { level: 500, boss: true }, townRaid: true };
  const badge = bossBarModel(game, foe).levelXp;
  assert.equal(badge.label, 'Raid · Cargo');
  assert.match(badge.detail, /no damage or kill XP/);
});
