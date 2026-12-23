import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALL_BOSS_IDS } from '../src/data/npcs.js';
import { SUMMIT_JOINTS } from '../src/render/summitJoints.js';
import { FIELD_BOSS_ART } from '../src/data/fieldEncounters.js';
import { NPC } from '../src/game/npc.js';
import { partPlan, partVisual, choosePart, strikePart, finishParts } from '../src/game/bossParts.js';
import { preparePartArt, placeParts, poseLayer, posePiece } from '../src/render/bossPartArt.js';
import { BOSS_BREAK_STYLES } from '../src/render/bossBreakStyles.js';
import { BOSS_PAINT_ANCHORS } from '../src/render/bossPaintAnchors.js';
import { BOSS_ANCHORS_AK } from '../src/render/bossAnchorsAK.js';
import { BOSS_ANCHORS_LZ } from '../src/render/bossAnchorsLZ.js';
import { rigInfo } from '../src/render/sprites.js';

function fight(id) {
  const npc = new NPC(id, 2, 3), other = new NPC(id, 3, 3);
  npc.hp = npc.maxHp = 100;
  const game = { playMs: 10, player: { alive: true, x: 2, y: 2, target: npc },
    npcs: [npc, other], spawnSparkle() {}, addHitsplat() {}, msg() {} };
  const visual = () => preparePartArt(game, npc, partVisual(npc));
  return { game, npc, other, visual };
}

test('each boss painting has three anchors and each articulated target names a real layer', () => {
  for (const id of [...ALL_BOSS_IDS, ...FIELD_BOSS_ART]) {
    const summit = SUMMIT_JOINTS[id]?.slice(2);
    assert.equal((summit || BOSS_PAINT_ANCHORS[id])?.length, 3, id);
    if (FIELD_BOSS_ART.has(id)) continue;
    assert.equal(BOSS_BREAK_STYLES[id]?.length, 5, id);
    const rig = rigInfo(id);
    if (!rig || rig.kind === 'species') continue;
    const anchors = summit || BOSS_ANCHORS_AK[id] || BOSS_ANCHORS_LZ[id];
    assert.equal(anchors?.length, 3, id);
    for (const [name] of anchors) assert.ok(rig.order.includes(name), id + ' ' + name);
  }
});

test('a selected pincer follows its strike frame and rotation without drifting on repeated draws', () => {
  const { game, npc, visual } = fight('sergeant_ketam');
  assert.equal(visual(), null);
  choosePart(game, npc, 1);
  const art = visual();
  for (let i = 0; i < 2; i++) {
    const marks = placeParts(art, npc.npcId, true, 0, 0, 100, 100);
    const claw = marks[1];
    assert.notEqual(claw.homeY, claw.altY);
    poseLayer(marks, claw.layer, true, 0, 1, -1, 0, 20, 10);
    assert.equal(claw.x, 20 - claw.altY);
    assert.equal(claw.y, 10 + claw.altX);
  }
  choosePart(game, npc, 1);
  assert.equal(visual(), null);
});

test('the current painting and its last overlapping puppet piece own the sight', () => {
  const { game, npc, visual } = fight('lair_mangrove_hydra');
  choosePart(game, npc, 0);
  const art = visual();
  const marks = placeParts(art, npc.npcId, false, 0, 0, 100, 100);
  const [x, y] = BOSS_PAINT_ANCHORS[npc.npcId][0];
  posePiece(marks, 0, 0, 100, 100, 1, 2);
  posePiece(marks, x - 2, y - 2, 4, 4, 3, 5);
  assert.equal(marks[0].x, x + 3);
  assert.equal(marks[0].y, y + 5);
});

test('only the focused foe shows a sight, breaks survive a fall but never a respawn', () => {
  const { game, npc, other, visual } = fight('merlion');
  partPlan(game, npc);
  assert.equal(partVisual(npc), null);
  choosePart(game, npc, 0);
  game.player.target = other;
  assert.equal(visual(), null);
  game.player.target = npc;
  const contact = {};
  strikePart(game, npc, 25, undefined, contact);
  contact.breakCue.delay = 120;
  assert.equal(visual().active, 0);
  assert.equal(visual().marks[0].broken, false);
  game.playMs += 120;
  assert.equal(visual().marks[0].broken, true);
  assert.equal(visual().active, null);
  assert.equal(partVisual(other), null);
  choosePart(game, npc, 2);
  assert.equal(visual().active, 2);
  strikePart(game, npc, 20);
  assert.deepEqual(visual().marks.map(m => m.broken), [true, false, true]);
  npc.hp = 0;
  npc._alive = false;
  const loot = [];
  finishParts(game, npc, loot);
  finishParts(game, npc, loot);
  assert.equal(loot.length, 2);
  assert.equal(visual().plan.count, 2);
  npc.respawn();
  assert.equal(visual(), null);
});
