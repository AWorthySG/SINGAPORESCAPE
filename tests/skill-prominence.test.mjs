import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ABILITY_BY_ID, AWORTHY_RESOLVE, CLASS_TECHNIQUES, abilitiesFor } from '../src/data/abilities.js';
import { CLASSES, SECONDARY_WEAPON } from '../src/data/classes.js';
import { classSkillCue, landClassSkill, noteAbility } from '../src/render/juice.js';
import { drawClassAttack } from '../src/render/classAttackFx.js';

const target = { renderCenter: () => ({ x: 64, y: 32 }) };
function scene(jobClass, weapon) {
  return {
    jobClass, weaponType: () => weapon, effects: [], _instantSkill: true,
    player: { renderCenter: () => ({ x: 32, y: 32 }), attackSerial: 4 },
  };
}

// Record just the geometry. Colour and opacity must not be the only cues.
function geometry(effect, age, trim, calm) {
  const operations = [];
  const ctx = { globalAlpha: 1 };
  for (const name of ['save', 'restore', 'translate', 'rotate', 'scale', 'beginPath',
    'moveTo', 'lineTo', 'closePath', 'ellipse', 'stroke', 'fill']) {
    ctx[name] = (...args) => operations.push([name, ...args]);
  }
  drawClassAttack(ctx, effect, 0, 0, age, trim, calm);
  return operations;
}

test('each action bar and technique has distinct silhouettes even in crowded, reduced-motion fights', () => {
  for (const { id, style, weapon } of CLASSES) {
    for (const type of [weapon, SECONDARY_WEAPON[id]].filter(Boolean)) {
      const game = scene(id, type);
      const skills = [...abilitiesFor(style, id), CLASS_TECHNIQUES[id], AWORTHY_RESOLVE].filter(a => a.kind !== 'passive');
      const silhouettes = new Set();
      for (const skill of skills) {
        classSkillCue(game, skill, skill.kind === 'attack' ? 'cast' : 'support', target);
        const effect = game.effects.pop();
        assert.ok(effect.flourish, skill.id);
        const pose = geometry(effect, .21, true, true);
        assert.deepEqual(pose, geometry(effect, .69, true, true), skill.id);
        assert.notDeepEqual(geometry(effect, .21, false, false), geometry(effect, .69, false, false), skill.id);
        silhouettes.add(JSON.stringify(pose));
        assert.deepEqual(geometry(effect, 1, true, false), []);
      }
      assert.equal(silhouettes.size, skills.length, id + '/' + type);
    }
  }
});

test('gold glints follow the finishing strike and respect reduced effects', () => {
  const skill = ABILITY_BY_ID.riposte;
  const game = scene('swordsman', 'sword');
  game.playMs = 300;
  game.manualCombo = { stage: 'finish', at: game.playMs, skill, boosted: true };
  classSkillCue(game, skill, 'hit', target);
  game.playMs++;
  classSkillCue(game, skill, 'hit', target);
  const [finish, repeat] = game.effects;
  assert.equal(finish.comboFinish, 'boosted');
  assert.equal(repeat.comboFinish, null);
  assert.notDeepEqual(geometry(finish, .2, false, false), geometry(repeat, .2, false, false));
  for (const [trim, calm] of [[false, true], [true, false]]) {
    assert.deepEqual(geometry(finish, .2, trim, calm), geometry(repeat, .2, trim, calm));
  }
});

test('multihit skills have one immediate caster mark and one matching impact on the first landed hit', () => {
  for (const [job, weapon, skills] of [
    ['ninja', 'shuriken', ['shadow_stars', 'thousand_blades']],
    ['pistoler', 'pistol', ['quickdraw', 'bullet_hell']],
  ]) {
    const game = scene(job, weapon);
    for (const id of skills) {
      noteAbility(game, ABILITY_BY_ID[id], target);
      landClassSkill(game, target, 0);
      assert.equal(game.effects.length, 1);
      landClassSkill(game, target, 18);
      landClassSkill(game, target, 18);
      const [cast, hit] = game.effects;
      assert.deepEqual(game.effects.map(e => e.stage), ['cast', 'hit']);
      assert.ok(game.effects.every(e => e.instant && e._showAt === 0 && e.skillId === id));
      assert.equal(cast.flourish, hit.flourish);
      assert.equal(cast.x, 32);
      assert.equal(hit.x, 64);
      assert.notDeepEqual(geometry(hit, .12, true, false), geometry(hit, .64, true, false));
      game.effects.length = 0;
    }
  }
});

test('support strikes separate healing and damage, while plain attacks and background progress stay quiet', () => {
  const game = scene('ns_regular', 'service_carbine');
  const heal = ABILITY_BY_ID.field_dressing;
  classSkillCue(game, heal, 'support');
  noteAbility(game, heal, target);
  landClassSkill(game, target, 24);
  assert.deepEqual(game.effects.map(e => [e.stage, e.motif]), [['support', 'mend'], ['hit', 'rounds']]);
  assert.notEqual(game.effects[0].flourish, game.effects[1].flourish);
  game.effects.length = 0;
  noteAbility(game, null, target);
  landClassSkill(game, target, 5);
  game.backgroundProgress = true;
  classSkillCue(game, heal, 'support');
  noteAbility(game, ABILITY_BY_ID.quickdraw, target);
  landClassSkill(game, target, 20);
  assert.deepEqual(game.effects, []);
});
