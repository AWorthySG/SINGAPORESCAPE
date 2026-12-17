import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abilitiesFor, CLASS_TECHNIQUES } from '../src/data/abilities.js';
import { CLASSES, SECONDARY_WEAPON, starterWeapon } from '../src/data/classes.js';
import { classAttackArt } from '../src/data/classAttackArt.js';
import { getItem } from '../src/data/items.js';
import { canDualWield, starterOffhand } from '../src/game/equipment.js';
import { Game } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';
import { Player } from '../src/game/player.js';
import { HERO_CHANNELS, HERO_CLIPS, WEAPON_CLIP, blowMs, heroAnimFrame, projectileRelease,
  sampleHeroClip, strikeClock, weaponClipId } from '../src/render/heroanim.js';

// Exercise the real swing and animation clocks with a fresh actor per pose.
// No map, cooldowns or previous attack can mask a missing class animation.
function swing(cls, ability) {
  const player = new Player(10, 10);
  const weapon = starterWeapon(cls.id);
  const dual = canDualWield(weapon, cls.id);
  const shield = dual ? starterOffhand(cls.id) : null;
  const game = {
    player, jobClass: cls.id, _instantSkill: !!ability, attackInterval: () => 1,
    weaponType: () => cls.weapon, shadowCloneActive: () => false,
    equipment: { get: slot => slot === 'weapon' ? weapon : shield, isDualWielding: () => dual },
  };
  const direction = ability ? -1 : 1;
  const target = { x: player.x + direction, y: player.y };
  Game.prototype._swingToward.call(game, player, target, ability);
  assert.equal(player.swingAim?.target, target, ability);
  assert.equal(player.swingAbility, ability);

  const start = heroAnimFrame(game, 1000);
  const label = ability || cls.weapon;
  assert.equal(start.kind, 'combat', label);
  assert.equal(start.look.faceX, direction, label);
  assert.equal(start.weapon, cls.weapon, label);
  assert.equal(start.offhand, shield, label);
  const basic = weaponClipId(cls.weapon, dual);
  if (!ability) assert.equal(start.id, basic);
  const clip = HERO_CLIPS[start.id];
  assert.ok(clip.hits?.length >= (dual ? 2 : 1), label);
  const duration = blowMs(game, clip);
  const at = u => {
    const frame = heroAnimFrame(game, 1000 + u * duration);
    assert.equal(frame.attackSerial, 1, label);
    assert.ok(Math.abs(frame.u - u) < 1e-7, label);
    assert.ok(HERO_CHANNELS.every(k => Number.isFinite(frame.ch[k])), label);
    return frame;
  };
  const wind = at(Math.min(...clip.hits) * .66);
  if (ability && start.id === basic) {
    // Skills sharing a weapon clip still have their own preparation.
    const plain = sampleHeroClip(basic, wind.u, { jobClass: cls.id, weapon: cls.weapon });
    assert.notDeepEqual(wind.ch, plain.ch, label);
  }
  for (const [i, marker] of clip.hits.entries()) {
    const time = clip.shot
      ? projectileRelease(game, { attackSerial: 1, shotHand: i ? 'off' : 'main' })?.time
      : strikeClock(game)?.hitTimes[i];
    assert.equal(time, 1000 + marker * duration, label);
  }
  for (const marker of [...clip.hits].sort((a, b) => a - b)) {
    assert.notDeepEqual(at(marker).ch, wind.ch, label);
  }
}

function support(cls, skill) {
  const player = new Player(10, 10);
  const game = { player, jobClass: cls.id, equipment: { get: slot => slot === 'weapon' ? starterWeapon(cls.id) : null },
    playMs: 1200, supportPose: { id: skill.id, at: 1000 } };
  const pose = heroAnimFrame(game, 1200);
  assert.equal(pose.kind, 'pose');
  assert.equal(player.attackSerial, 0);
  assert.ok(pose.ch.raiseMain || pose.ch.bowLift || pose.ch.raiseOff, skill.name);
  game.playMs += 400;
  const rest = heroAnimFrame(game, 1600);
  for (const k of ['raiseMain', 'raiseOff', 'bowLift']) assert.equal(rest.ch[k], 0);
  game.reduceMotion = true;
  game.supportPose.at = game.playMs - 200;
  assert.deepEqual(heroAnimFrame(game, 1600).ch, rest.ch, 'reduced motion keeps the support gesture still');
}

for (const cls of CLASSES) {
  test(`${cls.id} animates basic attacks, specials and every active skill on the action bar`, () => {
    assert.ok(WEAPON_CLIP[cls.weapon], 'missing primary weapon clip');
    swing(cls, null);
    swing(cls, 'weapon_special');
    const skills = [...abilitiesFor(cls.style, cls.id), CLASS_TECHNIQUES[cls.id]];
    assert.equal(skills.length, 6);
    for (const skill of skills) {
      if (skill.kind === 'attack' || skill.strike) swing(cls, skill.id);
      else if (skill.kind !== 'passive') support(cls, skill);
    }
  });
}

test('Running Stitch damages immediately and plays its own cast through release', () => {
  const game = new Game({ wildTrees: false });
  game.newGame();
  game.chooseClass('tailor');
  const foe = new NPC('goblin', game.player.x + 1, game.player.y, 0, {});
  foe.hp = foe.maxHp = 1e6;
  game.npcs = [foe];
  game.attackNpc(foe, { swingNow: false });
  game.player.attackCooldown = 99;
  game.activateAbility('running_stitch');
  const hp = foe.hp;
  assert.ok(hp < foe.maxHp);
  const cast = heroAnimFrame(game, 1000);
  assert.equal(cast.id, 'spool_stitch');
  const release = projectileRelease(game, { attackSerial: cast.attackSerial });
  assert.equal(heroAnimFrame(game, release.time).id, cast.id);
  assert.equal(foe.hp, hp, 'the release cannot deal damage twice');
});

test('support strikes reserve protection and healing marks for their caster', () => {
  for (const { id, style, weapon } of CLASSES) {
    for (const skill of [...abilitiesFor(style, id), CLASS_TECHNIQUES[id]]) {
      if (!skill.strike) continue;
      for (const type of [weapon, SECONDARY_WEAPON[id]]) {
        const support = classAttackArt(id, skill, 'support', type);
        const impact = classAttackArt(id, skill, 'hit', type);
        assert.notEqual(impact.motif, support.motif, `${skill.id} wielding ${type}`);
        assert.ok(!['mend', 'guard', 'shieldWall', 'ward', 'lid'].includes(impact.motif), skill.id);
      }
    }
  }
});

test('Field Dressing shows the heal on the player and the equipped launcher’s impact on the foe', () => {
  const skill = abilitiesFor('ranged', 'ns_regular').find(a => a.id === 'field_dressing');
  assert.equal(classAttackArt('ns_regular', skill, 'support', 'service_carbine').motif, 'mend');
  assert.equal(classAttackArt('ns_regular', skill, 'hit', 'service_carbine').motif, 'rounds');
  assert.equal(classAttackArt('ns_regular', skill, 'hit', 'crossbow').motif, 'quarrels');
});

test('a multi-hit ordinary Special shows one cast and one impact, yielding to a simultaneous skill', () => {
  const game = new Game({ wildTrees: false });
  game.newGame();
  game.chooseClass('rogue');
  game.equipment.set('weapon', 'dragon_dagger');
  const foe = new NPC('goblin', game.player.x + 1, game.player.y, 0, {});
  foe.hp = foe.maxHp = 1e6;
  game.npcs = [foe];
  for (const skill of [null, 'backstab']) {
    game.effects.length = 0;
    const before = game.specEnergy;
    game.toggleSpec('dragon_dagger');
    if (skill) game.activateAbility(skill);
    game.doPlayerAttack(foe);
    assert.equal(game.specEnergy, before - getItem('dragon_dagger').spec.cost);
    const cues = game.effects.filter(e => e.type === 'classAttack');
    assert.deepEqual(cues.map(e => e.stage), ['cast', 'hit']);
    assert.ok(cues.every(e => e.skillId === (skill || 'weapon_special') && e.instant));
    assert.equal(cues[1].motif, 'daggers');
    assert.equal(cues[1].x, foe.renderCenter().x);
  }
});
