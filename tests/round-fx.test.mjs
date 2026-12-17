import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS } from '../src/data/items.js';
import { roundLook } from '../src/data/roundLooks.js';
import { skillXpForLevel } from '../src/data/xp.js';
import { Game } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';
import { heroAnimFrame, projectileRelease } from '../src/render/heroanim.js';
import { Renderer } from '../src/render/renderer.js';
import { arenaRifleRound } from '../src/render/skills/arenaFx.js';
import { drawRoundFlight, drawRoundIcon, drawRoundImpact } from '../src/render/roundFx.js';

// Pistol and rifle rounds of one metal or effect share a look (roundLooks.js),
// so the distinct looks are the plain shot and each rifle round.
const rounds = [null, ...Object.values(ITEMS).filter(i => i.roundKind === 'rifle').map(i => i.id)];
const pistolRound = id => id.replace(/_rounds$/, '_pistol_rounds');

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

function flight(roundId, gun, distance = 180, calm = true) {
  const ctx = canvas();
  drawRoundFlight(ctx, { roundId, gun, x: 0, y: 0, ex: distance, ey: 0 }, .8, distance * .8, 0, !calm, calm);
  return ctx;
}

// In flight a shot is its gun's side profile in the round's colours (#1189);
// the round's own contour shows on the HUD and at contact, even in calm,
// reduced effects combat, and its patterned trail shows with full effects.
test('every round has its own contour at contact, its own colours in flight and its own trail', () => {
  assert.equal(roundLook('bronze_arrow'), roundLook(null));
  assert.equal(roundLook('constructor'), roundLook(null));
  for (const id of rounds.slice(1)) assert.equal(roundLook(pistolRound(id)), roundLook(id), id);
  const profiles = new Map();
  for (const gun of ['pistol', 'rifle', 'service_carbine']) {
    const heads = new Set(), colours = new Set(), outlines = new Set(), trails = new Set();
    for (const roundId of rounds) {
      const look = roundLook(roundId);
      const shot = flight(roundId, gun);
      const icon = canvas(), arrival = canvas();
      drawRoundIcon(icon, roundId, 0, 0, 16);
      drawRoundImpact(arrival, { gun, roundId }, .3, 0, 0, false, true);
      assert.equal(shot.fills[0].colour, look.colour);
      assert.deepEqual(arrival.fills, icon.fills);
      heads.add(JSON.stringify(arrival.fills[0].path));
      colours.add(JSON.stringify(shot.fills.map(f => f.colour)));
      outlines.add(JSON.stringify(shot.strokes.at(-1).path));
      trails.add(JSON.stringify(flight(roundId, gun, 180, false).strokes[0].path));
    }
    assert.equal(heads.size, rounds.length, gun);
    assert.equal(colours.size, rounds.length, gun);
    assert.equal(trails.size, rounds.length, gun);
    assert.equal(outlines.size, 1, `${gun}: one side profile for every round`);
    profiles.set(gun, [...outlines][0]);
  }
  assert.notEqual(profiles.get('pistol'), profiles.get('rifle'), 'a pistol round is short, a rifle round long');
});

test('tracers follow the shot length, with a compact pistol burst and a longer rifle trail', () => {
  const tail = gun => -flight('frost_rounds', gun).fills[0].path[0][0];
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
    // Pistolers fire their own family of rounds.
    const own = id => cls === 'pistoler' ? pistolRound(id) : id;
    game.equipment.setAmmo(own('frost_rounds'), 1);
    game.inventory.add(own('empyrean_rounds'), 20);
    // Ranged 100 unlocks chance perks that a roll of 0 would also set off:
    // Rapid Fire would add a second main-hand shot before the off-hand one.
    const perkMods = game.perkMods.bind(game);
    game.perkMods = style => ({ ...perkMods(style), extra: 0, splash: 0, stun: 0 });
    const random = Math.random;
    Math.random = () => 0; // Spend the last round and trigger frost.
    try { game.doPlayerAttack(foe); } finally { Math.random = random; }
    const [main, follow] = game.effects.filter(e => e.kind === 'bullet');
    assert.ok(foe.slowTicks > 0);
    assert.equal(game.equipment.ammo.id, own('empyrean_rounds'));
    assert.equal(main.roundId, own('frost_rounds'));
    assert.ok(main.landed);
    if (cls === 'pistoler') {
      assert.equal(follow.shotHand, 'off');
      assert.equal(follow.roundId, own('empyrean_rounds'));
      assert.ok(follow.landed);
    } else {
      assert.equal(follow.roundId, main.roundId);
      assert.equal(follow.landed, false);
    }
    const impacts = () => game.effects.filter(e => e.type === 'roundImpact');
    assert.equal(impacts().length, 0);
    game.equipment.setAmmo(own('jade_rounds'), 100);
    Object.assign(main, { life: 8, _launched: true, _pointBlank: true });
    Object.assign(follow, { life: 10, _launched: true });
    game.hitStop = 0;
    game.player.attackCooldown = 100;
    game.update(16);
    assert.deepEqual(impacts().map(e => e.roundId), cls === 'pistoler'
      ? [own('frost_rounds'), own('empyrean_rounds')] : [own('frost_rounds')]);
    const [first] = impacts();
    assert.equal(first.life, first.maxLife - 8);
    assert.deepEqual([first.x, first.y], [main.ex, main.ey]);
    assert.ok(!first._pointBlank);
  });
}

test('Quickdraw deals immediate damage and sends a round from each pistol on its own release', () => {
  const { game, foe } = duel('pistoler');
  game.equipment.setAmmo('rune_pistol_rounds', 100);
  game.activateAbility('quickdraw');
  assert.ok(foe.hp < foe.maxHp);
  const hp = foe.hp;
  const shots = game.effects.filter(e => e.type === 'projectile' && e.gun === 'pistol');
  const marks = () => game.effects.filter(e => e.type === 'roundImpact');
  assert.deepEqual(shots.map(shot => shot.shotHand), ['main', 'off']);
  assert.ok(shots.every(shot => shot.roundId === 'rune_pistol_rounds' && shot.landed));
  assert.equal(marks().length, 0);
  const view = Object.assign(Object.create(Renderer.prototype), { game });
  heroAnimFrame(game, 1000);
  view._holdForStrike(1000);
  assert.notEqual(shots[0]._showAt, shots[1]._showAt);
  for (const shot of shots) {
    assert.equal(shot._showAt, projectileRelease(game, shot).time);
    assert.ok(!shot._launched);
  }
  view._holdForStrike(Math.max(...shots.map(shot => shot._showAt)));
  assert.ok(shots.every(shot => shot._launched));
  game.hitStop = 0;
  game.player.attackCooldown = 100;
  game.update(Math.max(...shots.map(shot => shot.maxLife)));
  assert.deepEqual(marks().map(e => e.roundId), ['rune_pistol_rounds', 'rune_pistol_rounds']);
  assert.equal(foe.hp, hp);
});

test('Arena rifle rounds cross the target in either direction, even when the muzzle already overlaps', () => {
  for (const facing of [-1, 1]) {
    const near = arenaRifleRound(facing * 30, -16, facing * 25, -16, facing, 0);
    assert.equal(near.hitAt, 0);
    assert.ok(near.maxLife > 0 && (near.ex - near.x) * facing > 0);
    const far = arenaRifleRound(0, -20, facing * 65, -12, facing, 0);
    assert.ok(far.hitAt > 0 && far.hitAt < far.maxLife);
    assert.ok(Math.abs(far.ex * far.hitAt / far.maxLife - facing * 65) < 1e-6);
    assert.ok(Math.abs(far.y + (far.ey - far.y) * far.hitAt / far.maxLife + 12) < 1e-6);
  }
});

test('Deadshot deals damage immediately and fires one visible rifle round through the target', () => {
  const { game, foe } = duel('sniper');
  const perks = game.perkMods.bind(game);
  game.perkMods = style => ({ ...perks(style), extra: 0 });
  game.equipment.setAmmo('rune_rounds', 100);
  const impacts = () => game.effects.filter(e => e.type === 'roundImpact');
  let reports = 0;
  game.bus.on('sfx', cue => { if (cue === 'atk:rifle') reports++; });

  game.activateAbility('deadshot');
  assert.ok(foe.hp < foe.maxHp);
  const hp = foe.hp;
  const shots = game.effects.filter(e => e.type === 'projectile' && e.gun === 'rifle');
  assert.equal(shots.length, 2);
  const [shot, continuation] = shots;
  assert.ok(shot.fromCaster && shot.landed && shot.shotHand === 'main');
  assert.equal(continuation.follows, shot);
  assert.equal(continuation.landed, false);
  assert.equal(impacts().length, 0);

  // Switching ammo while aiming cannot recolour either segment or spend
  // another round when the renderer reaches the release marker.
  game.equipment.setAmmo('jade_rounds', 100);
  const view = Object.assign(Object.create(Renderer.prototype), { game });
  heroAnimFrame(game, 1000);
  view._holdForStrike(1000);
  const release = projectileRelease(game, shot).time;
  assert.ok(release > 1000);
  assert.equal(shot._showAt, release);
  assert.equal(continuation._showAt, release + shot.maxLife);
  assert.equal(reports, 0);
  view._holdForStrike(release);
  assert.equal(view._shotHands.shots[0], shot);
  assert.equal(reports, 1);
  assert.deepEqual(shots.map(e => e.roundId), ['rune_rounds', 'rune_rounds']);

  game.hitStop = 0;
  game.player.attackCooldown = 100;
  game.update(shot.maxLife / 2);
  view._holdForStrike(release + shot.maxLife / 2);
  assert.equal(impacts().length, 0);
  assert.ok(!continuation._launched);
  game.update(shot.maxLife / 2);
  view._holdForStrike(continuation._showAt);
  assert.ok(continuation._launched);
  assert.equal(reports, 1);
  assert.deepEqual(impacts().map(e => e.roundId), ['rune_rounds']);
  assert.equal(game.equipment.ammo.qty, 100);
  assert.equal(foe.hp, hp, 'the animated impact does not apply damage again');
});
