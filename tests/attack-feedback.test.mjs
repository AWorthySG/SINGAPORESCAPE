import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';
import { skillXpForLevel } from '../src/data/xp.js';
import { heroAnimFrame, strikeClock } from '../src/render/heroanim.js';
import { Renderer } from '../src/render/renderer.js';

function duel(cls) {
  const game = new Game({ wildTrees: false });
  game.newGame();
  game.chooseClass(cls);
  for (const skill of ['attack', 'ranged']) game.skills.xp[skill] = skillXpForLevel(game.skills, skill, 100);
  const foe = new NPC('rat', game.player.x + 1, game.player.y, 0);
  foe.hp = foe.maxHp = 1e6;
  game.npcs = [foe];
  game.attackNpc(foe, { swingNow: false });
  // Two plain hits always merge, independently of the rolls.
  game._critHit = () => ({ dmg: 1, crit: false });
  const view = { game };
  const hold = now => Renderer.prototype._holdForStrike.call(view, now);
  const flash = now => Renderer.prototype._heldHurt.call(view, foe, now);
  return { game, foe, hold, flash };
}

test('both pistol orders land a merged number, sparks and pooled impacts on their own bullet arrivals', () => {
  const { game, foe, hold, flash } = duel('pistoler');
  for (const [start, first] of [[1000, 'main'], [2000, 'off']]) {
    game.effects.length = game.particles.length = 0;
    game.cfx.clear();
    foe.hurt = game.player.attackCooldown = 0;
    const hp = foe.hp;
    game.doPlayerAttack(foe);
    assert.ok(foe.hp < hp, 'damage precedes animation');
    heroAnimFrame(game, start);
    assert.equal(flash(start), 0, 'no flash before the first rendering pass');
    hold(start);
    const shots = game.effects.filter(e => e.kind === 'bullet');
    assert.equal(shots.length, 2);
    const arrival = shot => shot._showAt + shot.maxLife;
    shots.sort((a, b) => arrival(a) - arrival(b));
    assert.equal(shots[0].shotHand, first);
    const number = game.effects.find(e => e.type === 'hitsplat' && e.entity === foe && e.dmg);
    assert.equal(number.hits, 2);
    assert.equal(number._showAt, arrival(shots[0]));
    const slots = game.cfx.slots.slice(0, game.cfx.live);
    for (const shot of shots) {
      assert.equal(shot.target, foe);
      assert.ok(game.particles.some(p => p._impactSpark && p._showAt === arrival(shot)));
      assert.ok(slots.some(s => s.delay === arrival(shot) - start));
    }
    hold(arrival(shots[0]));
    assert.ok(flash(arrival(shots[0])) > 0);
    assert.equal(number.dmg - number._heldDmg, 1);
    assert.equal(number.hits - number._heldHits, 1);
    hold(arrival(shots[1]));
    assert.equal(number._bumpAt, arrival(shots[1]));
    assert.equal(number._heldDmg, 0);
    assert.equal(number._heldHits, 0);
  }
});

test('a finishing first shot leaves the other item in guard', () => {
  const { game, foe } = duel('pistoler');
  foe.hp = 1;
  game.player.attackCooldown = 0;
  game.doPlayerAttack(foe);
  const frame = heroAnimFrame(game, 1000);
  assert.equal(frame.id, 'pistol_one');
  assert.equal(frame.hits.length, 1);
  assert.deepEqual(game.effects.filter(e => e.kind === 'bullet').map(e => e.shotHand), ['main']);
});

test('dual slashes and sparks keep their hand markers when unrelated numbers occur first', () => {
  const { game, foe, hold } = duel('corsair');
  game.addHitsplat(foe, 0, { text: 'Other' });
  game.doPlayerAttack(foe);
  heroAnimFrame(game, 1000);
  hold(1000);
  const slashes = game.effects.filter(e => e.type === 'slash');
  assert.equal(slashes.length, 2);
  const { hitTimes } = strikeClock(game);
  assert.deepEqual(slashes.map(e => e._showAt), hitTimes);
  for (const at of hitTimes) assert.ok(game.particles.some(p => p._impactSpark && p._showAt === at));
  assert.equal(game.effects.find(e => e.text === 'Other')._showAt, 0);
});

test('auto battle reveals all pending hits on death and clears them on label reuse', () => {
  const { game, foe, hold } = duel('pistoler');
  game.autoBattle = true;
  game.autoCfg.abilities = false;
  game.player.attackCooldown = 0;
  game._combatBeat(0);
  heroAnimFrame(game, 1000);
  hold(1000);
  const number = game.effects.find(e => e.type === 'hitsplat' && e.entity === foe && e.dmg);
  assert.equal(number._heldHits, 2);
  foe.hp = 0;
  hold(1010);
  assert.equal(number._showAt, 1010);
  assert.equal(number._heldHits, 0);
  assert.equal(number._heldDmg, 0);
  game.effects.splice(game.effects.indexOf(number), 1);
  game._impacts.release(number);
  const next = game._impacts.label(foe, 5, {}, undefined, 800, 0);
  assert.equal(next, number);
  assert.equal(next._strikes, null);
  assert.equal(next._showAt, undefined);
});
