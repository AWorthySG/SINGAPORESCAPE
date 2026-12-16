import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS } from '../src/data/items.js';
import { roundLook } from '../src/data/roundLooks.js';
import { skillXpForLevel } from '../src/data/xp.js';
import { Game } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';
import { drawRoundFlight, drawRoundIcon, drawRoundImpact } from '../src/render/roundFx.js';

const rounds = [null, ...Object.values(ITEMS).filter(i => i.roundStr > 0).map(i => i.id)];

// Record the paths separately from their paint. The marks must still be
// distinguishable without colour, glow, class accents or moving particles.
function canvas() {
  let path = [];
  return {
    globalAlpha: 1, strokes: [], fills: [],
    save() {}, restore() {}, translate() {}, rotate() {}, scale() {}, closePath() {},
    beginPath() { path = []; },
    moveTo(x, y) { path.push([x, y]); },
    lineTo(x, y) { path.push([x, y]); },
    stroke() { this.strokes.push({ path, colour: this.strokeStyle }); },
    fill() { this.fills.push({ path, colour: this.fillStyle }); },
  };
}

function flight(roundId, gun, distance = 180) {
  const ctx = canvas();
  drawRoundFlight(ctx, { roundId, gun, x: 0, y: 0, ex: distance, ey: 0 }, .8, distance * .8, 0, false, true);
  return ctx;
}

test('every round has its own contour and trail in calm, reduced effects combat', () => {
  assert.equal(roundLook('bronze_arrow'), roundLook(null));
  assert.equal(roundLook('constructor'), roundLook(null));
  for (const gun of ['pistol', 'rifle', 'service_carbine']) {
    const heads = new Set(), trails = new Set();
    for (const roundId of rounds) {
      const look = roundLook(roundId);
      const shot = flight(roundId, gun);
      const icon = canvas(), arrival = canvas();
      drawRoundIcon(icon, roundId, 0, 0, 16);
      drawRoundImpact(arrival, { gun, roundId }, .3, 0, 0, false, true);
      assert.equal(shot.fills[0].colour, look.colour);
      assert.deepEqual(shot.fills, icon.fills);
      assert.deepEqual(arrival.fills, icon.fills);
      heads.add(JSON.stringify(shot.fills[0].path));
      trails.add(JSON.stringify(shot.strokes[0].path));
    }
    assert.equal(heads.size, rounds.length, gun);
    assert.equal(trails.size, rounds.length, gun);
  }
});

test('tracers follow the shot length, with a compact pistol burst and a longer rifle trail', () => {
  const tail = gun => -flight('frost_rounds', gun).strokes[0].path[0][0];
  assert.ok(tail('pistol') < tail('service_carbine'));
  assert.ok(tail('service_carbine') < tail('rifle'));
  const point = flight('shock_rounds', 'pistol', 0);
  assert.equal(point.fills[0].colour, roundLook('shock_rounds').colour);
  const miss = canvas();
  drawRoundImpact(miss, { roundId: 'shock_rounds', landed: false }, 0, 0, 0, true, false);
  assert.equal(miss.fills.length, 0);
});

function duel(cls) {
  const game = new Game({ wildTrees: false });
  game.newGame();
  game.chooseClass(cls);
  game.skills.xp.ranged = skillXpForLevel(game.skills, 'ranged', 100);
  const foe = new NPC('rat', game.player.x + 1, game.player.y, 0);
  foe.hp = foe.maxHp = 1e6;
  game.npcs = [foe];
  game.autoBattle = false;
  game.attackNpc(foe, { swingNow: false });
  game.player.attackCooldown = 100;
  game.effects.length = 0;
  game._critHit = () => ({ dmg: 2, crit: false });
  return { game, foe };
}

for (const cls of ['pistoler', 'sniper']) {
  test(cls + ' keeps the fired round through a reload, including point-blank contact', () => {
    const { game, foe } = duel(cls);
    game.equipment.setAmmo('frost_rounds', 1);
    game.inventory.add('empyrean_rounds', 20);
    // Ranged 100 unlocks chance perks that a roll of 0 would also set off:
    // Quiver Master would save the last frost round, so nothing reloads, and
    // Rapid Fire would add a second main-hand shot before the off-hand one.
    const perkMods = game.perkMods.bind(game);
    game.perkMods = style => ({ ...perkMods(style), arrowSave: 0, extra: 0, splash: 0, stun: 0 });
    const random = Math.random;
    Math.random = () => 0; // Spend the last round and trigger frost.
    try { game.doPlayerAttack(foe); } finally { Math.random = random; }
    const [main, follow] = game.effects.filter(e => e.kind === 'bullet');
    assert.ok(foe.slowTicks > 0);
    assert.equal(game.equipment.ammo.id, 'empyrean_rounds');
    assert.equal(main.roundId, 'frost_rounds');
    assert.ok(main.landed);
    if (cls === 'pistoler') {
      assert.equal(follow.shotHand, 'off');
      assert.equal(follow.roundId, 'empyrean_rounds');
      assert.ok(follow.landed);
    } else {
      assert.equal(follow.roundId, main.roundId);
      assert.equal(follow.landed, false);
    }
    const impacts = () => game.effects.filter(e => e.type === 'roundImpact');
    assert.equal(impacts().length, 0);
    game.equipment.setAmmo('jade_rounds', 100);
    Object.assign(main, { life: 8, _launched: true, _pointBlank: true });
    Object.assign(follow, { life: 10, _launched: true });
    game.hitStop = 0;
    game.player.attackCooldown = 100;
    game.update(16);
    assert.deepEqual(impacts().map(e => e.roundId), cls === 'pistoler'
      ? ['frost_rounds', 'empyrean_rounds'] : ['frost_rounds']);
    const [first] = impacts();
    assert.equal(first.life, first.maxLife - 8);
    assert.deepEqual([first.x, first.y], [main.ex, main.ey]);
    assert.ok(!first._pointBlank);
  });
}

test('Quickdraw shows a single immediate mark without delaying skill damage', () => {
  const { game, foe } = duel('pistoler');
  game.equipment.setAmmo('rune_rounds', 100);
  game.activateAbility('quickdraw');
  assert.ok(foe.hp < foe.maxHp);
  assert.ok(!game.effects.some(e => e.type === 'projectile'));
  const marks = game.effects.filter(e => e.type === 'roundImpact');
  assert.deepEqual(marks.map(e => e.roundId), ['rune_rounds']);
  assert.ok(marks[0].instant && marks[0]._showAt === 0);
});
