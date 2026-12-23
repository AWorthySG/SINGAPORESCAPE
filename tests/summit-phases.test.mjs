import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getNpc, SUMMIT_BOSS_IDS } from '../src/data/npcs.js';
import { SUMMIT_PHASES } from '../src/data/summitCombat.js';
import { SUMMIT_WAKES } from '../src/render/summitArt.js';
import { bossArt, bossPortraitSrc, portraitFor, rigParts } from '../src/render/sprites.js';
import { SUMMIT_JOINTS } from '../src/render/summitJoints.js';
import { NPC } from '../src/game/npc.js';
import { bossPhase } from '../src/game/bossPhases.js';
import { tickBossMechanics } from '../src/game/bossmech.js';

test('every Summit boss uses its own full painting, close-up and moving parts', () => {
  const paintings = bossArt();
  assert.deepEqual(Object.keys(SUMMIT_JOINTS).sort(), [...SUMMIT_BOSS_IDS].sort());
  for (const id of SUMMIT_BOSS_IDS) {
    const portrait = portraitFor(id, getNpc(id));
    assert.ok(paintings.has(id), id);
    assert.equal(portrait.src.split('?')[0], 'assets/creatures/bosses/' + id + '.webp');
    assert.equal(portrait.tint, null);
    assert.equal(bossPortraitSrc(id).split('?')[0], 'assets/creatures/boss-portraits/' + id + '.webp');
    assert.deepEqual(rigParts(id).sort(), ['base', 'head', 'limb']);
  }
});

test('every Summit boss has its own pair of ground accents', () => {
  assert.deepEqual(Object.keys(SUMMIT_WAKES).sort(), [...SUMMIT_BOSS_IDS].sort());
  const shapes = SUMMIT_BOSS_IDS.map(id => JSON.stringify(SUMMIT_WAKES[id].slice(0, 2)));
  assert.equal(new Set(shapes).size, SUMMIT_BOSS_IDS.length);
});

test('each Summit fight changes the counter and signature at every HP threshold', () => {
  assert.equal(SUMMIT_BOSS_IDS.length, 42);
  let last = 9999;
  for (const id of SUMMIT_BOSS_IDS) {
    const npc = new NPC(id, 2, 3);
    assert.ok(npc.def.level > last, id);
    last = npc.def.level;
    const stages = SUMMIT_PHASES[id];
    const count = last > 80000 ? 4 : 3;
    assert.equal(stages.length, count);
    assert.equal(stages[0].at, 100);
    assert.equal(new Set(stages.map(s => s.name)).size, count);
    assert.equal(new Set(stages.map(s => s.ability.name)).size, count);
    npc.maxHp = npc.hp = 1000;
    for (const [i, stage] of stages.entries()) {
      assert.ok(stage.hint && stage.at > 0 && stage.ability.fx.length && stage.ability.hazards.length, id);
      if (stage.mechanic.type === 'adds') assert.ok(getNpc(stage.mechanic.id).attackable, id);
      if (i) {
        assert.ok(stage.at < stages[i - 1].at, id);
        assert.notEqual(stage.mechanic.type, stages[i - 1].mechanic.type, id);
        npc.hp = 10 * stage.at + 1;
        assert.equal(bossPhase(npc).number, i);
        npc.takeDamage(1);
      }
      assert.equal(bossPhase(npc).number, i + 1);
      assert.equal(bossPhase(npc).nextAt, stages[i + 1]?.at ?? null);
    }
    npc.hp = npc.maxHp;
    assert.equal(bossPhase(npc).number, count, 'healing cannot repeat a phase');
    npc.respawn();
    assert.equal(bossPhase(npc).number, 1);
  }
  assert.equal(last, 120000);
  assert.equal(bossPhase(new NPC('jade_dragon', 2, 3)), null);
});

test('burst damage retires only this boss’s cast and telegraphs, without double transitions', () => {
  const n = new NPC('granite_tusker', 2, 3);
  const other = new NPC('granite_tusker', 4, 3);
  const player = { alive: true, x: 2, y: 2 };
  const log = [];
  const game = { player, tickCount: 8, nearbyNpcs: () => [n], _mechActive: new Set([n]),
    hazards: [{ npc: n }, { npc: other }], bus: { emit() {} }, msg(t) { log.push(t); },
    spawnSparkle() {}, addHitsplat() {} };
  n.target = player;
  n.mech = { type: 'cast', until: game.tickCount };
  n.mechOpeningUntil = 12;
  n.takeDamage(Math.floor(n.maxHp * .85));
  tickBossMechanics(game);
  assert.equal(n.phaseNumber, 3);
  assert.equal(n.mech, null);
  assert.equal(n.mechOpeningUntil, 12);
  assert.equal(game.hazards.length, 1);
  assert.equal(game.hazards[0].npc, other);
  assert.equal(bossPhase(other).number, 1);
  game.tickCount++;
  tickBossMechanics(game);
  assert.equal(log.length, 1);
  assert.ok(n._mechCd > 0);
});
