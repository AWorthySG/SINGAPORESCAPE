import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { weaponsOfType } from '../src/data/classes.js';
import { Game } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';
import { HERO_CLIPS, blowMs, heroAnimFrame } from '../src/render/heroanim.js';

function fight(cls) {
  const game = new Game({ wildTrees: false });
  game.newGame();
  game.chooseClass(cls);
  const foe = new NPC('rat', game.player.x + 1, game.player.y, 0);
  foe.hp = foe.maxHp = 1e6;
  game.npcs = [foe];
  game.attackNpc(foe, { swingNow: false });
  game.player.attackCooldown = 99;
  return { game, foe };
}

function hit(game, foe, fire) {
  const { hp } = foe, { attackSerial } = game.player;
  game.effects.length = 0;
  fire();
  assert.ok(foe.hp < hp, 'damage is resolved before the first animation frame');
  const numbers = game.effects.filter(e => e.type === 'hitsplat' && e.entity === foe && e.dmg > 0);
  assert.ok(numbers.length && numbers.every(e => e._showAt === 0));
  assert.equal(game.player.attackSerial, attackSerial + 1, 'one swing for the whole attack');
  assert.equal(game.player.swingAim.target, foe);
}

for (const auto of [false, true]) {
  test(`Paladin Smite shows its swing during ${auto ? 'Auto Battle' : 'manual combat'}`, () => {
    const { game, foe } = fight('paladin');
    if (auto) {
      game.autoBattle = game.autoCfg.abilities = true;
      for (const ab of game.currentAbilities()) if (ab.id !== 'smite') game.abilityCd[ab.id] = 10;
      game.player.attackCooldown = 0;
    }
    hit(game, foe, () => auto ? game._combatBeat(0) : game.activateAbility('smite'));
    assert.ok(game.abilityCd.smite > 0);
    const start = heroAnimFrame(game, 1000);
    assert.equal(start.id, 'smash_light');
    const clip = HERO_CLIPS[start.id];
    const contact = heroAnimFrame(game, 1000 + blowMs(game, clip) * clip.hits[0]);
    assert.ok(contact.ch.sword > start.ch.sword && contact.ch.strike > .9);
  });
}

for (const [cls, clipId] of [
  ['rogue', 'stab_dual'], ['monk', 'fist_dual'], ['brawler', 'flurry'],
  ['corsair', 'scim_dual'], ['ninja', 'throw_dual'], ['pistoler', 'pistols'],
]) {
  test(`${cls} shows both hands on a single active attack`, () => {
    const { game, foe } = fight(cls);
    if (cls === 'monk') {
      const gloves = weaponsOfType('monk_gloves')[0];
      game.equipment.set('weapon', gloves);
      game.equipment.set('shield', gloves);
    }
    assert.equal(game.equipment.isDualWielding(), cls !== 'brawler');
    hit(game, foe, () => game.activateAbilityKey('Z'));
    const start = heroAnimFrame(game, 1000);
    assert.equal(start.id, clipId);
    const duration = blowMs(game, HERO_CLIPS[clipId]);
    const pistol = cls === 'pistoler';
    const contact = hand => heroAnimFrame(game, 1000 + duration * (start.hits[hand] + (pistol ? .06 : 0)));
    const main = contact(0);
    assert.ok(main.ch[pistol ? 'release' : 'strike'] > .9);
    if (cls === 'rogue') {
      // A different skill can land while the far hand is still winding up.
      hit(game, foe, () => game.activateAbility('vanish'));
      const next = heroAnimFrame(game, 1000 + duration * start.hits[0] + 1);
      assert.equal(next.attackSerial, start.attackSerial, 'the first motion finishes both hands');
    }
    const off = contact(1);
    assert.equal(off.attackSerial, start.attackSerial);
    assert.ok(off.ch[pistol ? 'kick2' : 'strike2'] > .9);
  });
}
