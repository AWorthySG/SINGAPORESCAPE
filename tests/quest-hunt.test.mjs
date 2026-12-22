import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';
import { REGION_LINES } from '../src/data/regionQuests.js';

function gameForHunt() {
  const store = new Map();
  globalThis.localStorage = {
    getItem: key => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: key => store.delete(key),
  };
  const g = new Game();
  g.start();
  g.chooseStartingStyle('melee');
  g.npcs = [];
  g.autoQuest = true;
  Object.assign(g.autoCfg, { target: 'goblin', priority: 'only', bosses: false });
  return g;
}

test('named quest hunt reacquires Ayam Jago rather than ordinary chickens', () => {
  const g = gameForHunt(), p = g.player;
  const id = 'rq_kampong_glam';
  const line = REGION_LINES.find(l => l.id === id);
  Object.assign(g.quests[id], { state: 'active', step: line.steps.findIndex(s => s.kind === 'foe') });
  const ordinary = new NPC('chicken', p.x - 1, p.y, 0, {});
  g.npcs.push(ordinary);
  const named = g.questGuide(id).npc;
  named.x = named.tx = p.x + 1;
  named.y = named.ty = p.y;
  named.def = { ...named.def, level: 1 };
  named.hp = named.maxHp = 1e6;
  assert.ok(g.questTravel(id));
  assert.equal(g._questWants(ordinary), false);
  assert.equal(g._autoPickTarget(), named);

  // Recovery after an interruption needs the same identity across the map.
  named.x = named.tx = p.x + 4;
  g._nearestFree = (x, y) => ({ x, y });
  let destination;
  g.travelToTile = t => { destination = t; return true; };
  assert.ok(g._autoHeadToQuestHunt());
  assert.deepEqual(destination, { x: named.x, y: named.y });
  named.alive = false;
  assert.equal(g._autoPickTarget(), null);
  assert.equal(g._autoHeadToQuestHunt(), false);
  ordinary.target = p;
  assert.equal(g._autoPickTarget(), ordinary, 'still answers an attacker');
});

test('a hunt temporarily takes precedence over Auto Battle preferences', () => {
  const g = gameForHunt(), p = g.player;
  const rat = new NPC('rat', p.x + 1, p.y, 0, {});
  rat.def = { ...rat.def, level: 1 };
  g.npcs.push(rat);
  g._autoQuestFight = true;
  g._questTarget = rat.npcId;
  assert.equal(g._autoPickTarget(), rat);
  g._questTarget = null;
  g._questFamily = rat.def.family;
  assert.equal(g._autoPickTarget(), rat);
  g._questFamily = null;
  assert.equal(g._autoPickTarget(), rat, 'a generic hunt can choose ordinary creatures');
  assert.equal(g._autoSeekBoss(), false);
  g._autoQuestFight = false;
  g.autoQuest = false;
  assert.equal(g._autoPickTarget(), null);
  assert.equal(g.autoCfg.target, 'goblin');
  assert.equal(g.autoCfg.priority, 'only');
});

test('a boss quest can find its next boss with ordinary boss hunting disabled', () => {
  const g = gameForHunt(), p = g.player;
  const boss = new NPC('goblin_warchief', p.x + 1, p.y, 0, {});
  g.npcs.push(new NPC('goblin', p.x - 1, p.y, 0, {}), boss);
  g._autoQuestFight = g._questBoss = true;
  g.autoCfg.priority = false;
  g._autoCanBeat = () => true;
  assert.equal(g._autoPickTarget(), boss);
  boss.x = boss.tx = p.x + 30;
  g.travelToTile = n => n === boss;
  assert.ok(g._autoSeekBoss());
  assert.equal(g.autoCfg.bosses, false);
  assert.equal(g.autoCfg.priority, false);
});
