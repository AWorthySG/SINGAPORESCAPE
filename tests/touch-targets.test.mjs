import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';

function scene(lockBoss = false) {
  const boss = { x: 6, y: 5, alive: true, attackable: true, def: { boss: true } };
  const other = { x: 6, y: 5, alive: true, attackable: true, def: {} };
  const spot = { x: 6, y: 5, def: { verb: 'Fish' } };
  const roster = [boss, other];
  const game = Object.assign(Object.create(Game.prototype), {
    player: { x: 5, y: 5, alive: true, path: [], action: null },
    world: { objectAt: () => spot },
    moveInput: { x: 0, y: 0 }, touchControls: { lockBoss },
    playMs: 1, tickCount: 1, nearbyNpcs: () => roster,
  });
  return { game, boss, other, spot, roster };
}

test('a touch choice selects exactly one actor or node without activating it', () => {
  const { game, boss, other, spot } = scene();
  for (const [kind, ref] of [['npc', other], ['npc', boss], ['obj', spot]]) {
    assert.equal(game.selectTouchTarget({ kind, ref }), true);
    assert.equal(game.selectedWorldTarget().ref, ref);
    assert.equal(game.player.action, null);
    assert.deepEqual(game.player.path, []);
    game._pulseAction({ kind, ref });
    assert.equal(game.selectedWorldTarget(), null);
  }
});

test('a choice cannot be redirected to a replacement on the same tile', () => {
  const { game, other, spot, roster } = scene();
  roster.pop();
  assert.equal(game.selectTouchTarget({ kind: 'npc', ref: other }), false);
  assert.equal(game.selectTouchTarget({ kind: 'obj', ref: { ...spot } }), false);
  spot.depleted = true;
  assert.equal(game.selectTouchTarget({ kind: 'obj', ref: spot }), false);
  assert.equal(game.selectedWorldTarget(), null);
});

test('boss lock keeps deliberate attacks focused until a switch or removal', () => {
  const { game, boss, other, roster } = scene(true);
  const target = { kind: 'npc', ref: boss };
  game.selectTouchTarget(target);
  game._pulseAction(target);
  assert.equal(game._pickedFoe(), boss);
  game._pulseAction({ kind: 'npc', ref: other });
  assert.equal(game.selectedWorldTarget(), null);
  game.selectTouchTarget(target);
  game.selectedWorldTarget();
  roster.shift();
  game.tickCount++;
  assert.equal(game.selectedWorldTarget(), null);
});

test('boss lock releases on defeat, leaving reach, or disabling the setting', () => {
  for (const release of [
    (_game, boss) => { boss.alive = false; },
    (_game, boss) => { boss.x = 50; },
    game => { game.touchControls.lockBoss = false; },
  ]) {
    const { game, boss } = scene(true);
    assert.equal(game.selectTouchTarget({ kind: 'npc', ref: boss }), true);
    release(game, boss);
    assert.equal(game.selectedWorldTarget(), null);
  }
});
