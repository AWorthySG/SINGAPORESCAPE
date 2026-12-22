// Auto quest gathers everything a quest step needs before processing it, and
// processes it all before handing in: no rock -> furnace -> rock trips per bar.
import './seed.mjs';   // seeded Math.random: no test fails on an unlucky roll
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { clearSave } from '../src/game/save.js';
import { xpForLevel } from '../src/data/xp.js';
import { resourceLevel } from '../src/data/resourcelevels.js';

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}

function freshGame() {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.ui = new Proxy({}, { get: () => () => {} });
  game.player.hp = game.player.maxHp = 5000;   // a stray monster can't end the run early
  return game;
}

test('Set main replaces Slayer, Go overrides it and completion returns to the main quest', () => {
  const game = freshGame();
  game.quests.pillars.state = game.quests.bone_collector.state = 'active';
  game.autoSlayer();
  game.player.setAction({ type: 'questtalk', quest: 'slayer', npc: {}, target: {} });
  game.setPrimaryQuest('pillars');
  assert.equal(game.autoQuestPick(), 'pillars');
  assert.equal(game.player.action, null);
  game.inventory.add('bones', 10);
  game.questTravel('bone_collector');
  assert.equal(game.autoQuestPick(), 'bone_collector');
  game.quests.bone_collector.state = 'done';
  game.bus.emit('quest');
  assert.equal(game.autoQuestPick(), 'pillars');
});

test('a requirement on the chosen quest stops Auto Quest without switching to an easier quest', () => {
  const game = freshGame();
  game.quests.pillars.state = game.quests.island_provisions.state = 'active';
  game.skills.xp.fishing = 0;
  game.setPrimaryQuest('island_provisions');
  game.toggleAutoQuest(true);
  game._autoRun(() => game._autoQuestTick());
  assert.equal(game.autoQuest, false);
  assert.equal(game.autoQuestPick(), 'island_provisions');
  assert.match(game.questGuide(game.autoQuestPick()).text, /Reach Fishing/);
  game.setPrimaryQuest(null);
  assert.equal(game.autoQuestPick(), 'pillars');
});

test('an obsolete quest NPC cannot accept a different step or a cancelled hand-in', () => {
  const game = freshGame();
  const id = 'pillars', q = game.quests[id];
  q.state = 'active';
  const guide = game.npcs.find(n => n.npcId === 'guide');
  game._autoQuestTalk(id, guide);
  assert.equal(q.state, 'active');
  q.monument = q.obelisk = true;
  game.setPrimaryQuest(id);
  game.toggleAutoQuest(true);
  game.player.setAction({ type: 'questtalk', quest: id, npc: guide, target: guide });
  game.toggleAutoQuest(false);
  assert.equal(game.player.action, null);
  assert.equal(q.state, 'active');
});

test('a raw fish quest still asks for the same water after half the catch', () => {
  const game = freshGame();
  const line = 'rq_sungei_buloh', q = game.quests[line];
  game.skills.xp.fishing = xpForLevel(resourceLevel(30));
  q.state = 'active';
  q.step = 1;
  game.inventory.remove('raw_anchovy', game.inventory.count('raw_anchovy'));
  game.inventory.add('raw_anchovy', 3);
  const guide = game.questGuide(line);
  assert.equal(guide.fish, 'raw_anchovy');
  assert.match(guide.text, /3\/5/);
});

test('the next hunt changes species while keeping player-owned Auto Battle on', () => {
  const game = freshGame();
  const id = 'pest_control';
  game.quests[id].state = 'active';
  game.setPrimaryQuest(id);
  game.toggleAutoBattle(true);
  game.toggleAutoQuest(true);
  game._autoQuestCurrent = id;
  game._autoQuestKeepBattle = game._autoQuestFight = true;
  game._questTarget = 'goblin';
  game._autoRun(() => game._autoQuestTick());
  assert.equal(game._questTarget, 'rat');
  assert.equal(game.autoQuestId, null, 'an internal trip never becomes an explicit Go');
  game.toggleAutoQuest(false);
  assert.equal(game._questTarget, null);
  assert.equal(game.autoBattle, true);
});

/** Run auto quest on `id` until it is handed in, logging every visit: each
 *  stretch of an action type (mine, smelt, fish, cook...) and every hand-in
 *  talk with how many of `item` you held. */
function runAutoQuest(game, id, item, ticks = 4000 * 8) {
  const q = game.quests[id];
  const visits = [];        // [type, ...] one entry per unbroken stretch of that action
  const handIns = [];       // how many `item` you held at each talk with the quest giver
  const talk = game._autoQuestTalk.bind(game);
  game._autoQuestTalk = (qid, npc) => { if (qid === id) handIns.push(game.inventory.count(item)); return talk(qid, npc); };
  game.autoQuestId = id;
  game.toggleAutoQuest(true);
  let prev = null;
  for (let i = 0; i < ticks && q.state !== 'done' && game.autoQuest; i++) {
    game.update(250);
    const t = game.player.action?.type || null;
    if (t && t !== prev && t !== 'questtalk') visits.push(t);
    prev = t;
  }
  return { q, visits, handIns };
}

test('Smith\'s Apprentice guide: gathers ore for every bar still owed before the furnace', () => {
  const game = freshGame();
  game.quests.smith_apprentice.state = 'active';
  for (const id of ['iron_ore', 'coal', 'steel_bar']) game.inventory.remove(id, game.inventory.count(id));
  const g = () => game.questGuide('smith_apprentice');
  // The guide asks for Smithing first, then the level of the next missing ore.
  game.skills.xp.smithing = xpForLevel(resourceLevel(30) - 1);
  assert.equal(g().kind, 'none');
  assert.equal(g().text, `Reach Smithing ${resourceLevel(30)} to smelt steel`);
  game.skills.xp.smithing = xpForLevel(resourceLevel(30));
  assert.match(g().text, new RegExp(`^Reach Mining ${resourceLevel(15)} to mine iron`));
  game.skills.xp.mining = xpForLevel(resourceLevel(15));
  assert.equal(g().objId, 'iron_rock');
  assert.equal(g().text, 'Mine iron ore (0/8)');
  // One ore and two coal used to send you to the furnace for a single bar.
  game.inventory.add('iron_ore', 1); game.inventory.add('coal', 2);
  assert.equal(g().objId, 'iron_rock', 'one bar\'s worth is not enough: keep mining');
  game.inventory.add('iron_ore', 7);
  assert.equal(g().kind, 'none');
  assert.match(g().text, new RegExp(`^Reach Mining ${resourceLevel(30)} to mine coal`));
  game.skills.xp.mining = xpForLevel(resourceLevel(30));
  assert.equal(g().objId, 'coal_rock');
  assert.equal(g().text, 'Mine coal for the steel (2/16)');
  game.inventory.add('coal', 14);
  assert.equal(g().objId, 'furnace');
  assert.equal(g().text, 'Smelt 8 steel bars at the furnace');
  // Bars already made count: only the rest are owed.
  game.inventory.remove('iron_ore', 8); game.inventory.remove('coal', 16);
  game.inventory.add('steel_bar', 5);
  assert.equal(g().text, 'Mine iron ore (0/3)');
  game.inventory.add('iron_ore', 3); game.inventory.add('coal', 6);
  assert.equal(g().text, 'Smelt 3 steel bars at the furnace');
  game.inventory.add('steel_bar', 3);
  assert.equal(g().npcId, 'guide', 'all 8: hand in');
});

test('auto quest mines all the ore, smelts all 8 steel bars in one furnace visit, then hands in once', () => {
  const game = freshGame();
  game.skills.xp.mining = xpForLevel(resourceLevel(30));
  game.skills.xp.smithing = xpForLevel(resourceLevel(30));
  game.quests.smith_apprentice.state = 'active';
  for (const id of ['iron_ore', 'coal', 'steel_bar', 'iron_bar']) game.inventory.remove(id, game.inventory.count(id));
  const { q, visits, handIns } = runAutoQuest(game, 'smith_apprentice', 'steel_bar');
  assert.equal(q.state, 'done', `handed in (auto quest ${game.autoQuest ? 'on' : 'off'})`);
  assert.equal(visits.filter((t) => t === 'smelt').length, 1, `one furnace visit (${visits.join(', ')})`);
  const smelt = visits.indexOf('smelt');
  assert.ok(visits.slice(0, smelt).includes('mine'), 'mined first');
  assert.ok(!visits.slice(smelt + 1).includes('mine'), 'no mining after the furnace');
  assert.equal(handIns.length, 1, 'the guide was visited once');
  assert.ok(handIns[0] >= 8, `holding all 8 bars (${handIns[0]})`);
  assert.equal(game.inventory.count('iron_bar'), 0, 'no ore wasted on iron bars');
});

test('auto quest smelts only the steel it was sent for: a spare iron ore stays ore', () => {
  const game = freshGame();
  // Having all the ingredients bypasses both Mining requirements.
  game.skills.xp.smithing = xpForLevel(resourceLevel(30));
  game.quests.smith_apprentice.state = 'active';
  for (const id of ['iron_ore', 'coal', 'steel_bar', 'iron_bar']) game.inventory.remove(id, game.inventory.count(id));
  // A lucky swing left one ore over: "Do all" at the furnace would make it an iron bar.
  game.inventory.add('iron_ore', 9); game.inventory.add('coal', 16);
  assert.equal(game.questGuide('smith_apprentice').make, 'steel_bar');
  const { q } = runAutoQuest(game, 'smith_apprentice', 'steel_bar');
  assert.equal(q.state, 'done');
  assert.equal(game.inventory.count('iron_bar'), 0, 'no iron bar');
  assert.equal(game.inventory.count('iron_ore'), 1, 'the spare ore is kept');
});

test('auto quest catches all the salmon before cooking them in one go, then hands in once', () => {
  const game = freshGame();
  // Casts are timed now (six ticks each), so ten salmon take long enough for
  // Ubin's vampire bats to find you: a monster on you bars the MRT home, and
  // auto quest gives up on the hand-in. This test is about the batching.
  game.npcs = game.npcs.filter((n) => !n.def?.aggressive);
  game.skills.xp.fishing = xpForLevel(resourceLevel(30));
  game.skills.xp.cooking = xpForLevel(resourceLevel(25));
  game.quests.island_provisions.state = 'active';
  for (const id of ['raw_salmon', 'salmon']) game.inventory.remove(id, game.inventory.count(id));
  const g = game.questGuide('island_provisions');
  assert.equal(g.objId, 'ubin_quarry');
  assert.equal(g.fish, 'raw_salmon');
  assert.match(g.text, /salmon.*0\/10/);
  game.inventory.add('raw_salmon', 4);
  assert.equal(game.questGuide('island_provisions').objId, 'ubin_quarry', 'four is not ten: keep fishing');
  game.inventory.remove('raw_salmon', 4);
  const { q, visits, handIns } = runAutoQuest(game, 'island_provisions', 'salmon');
  assert.equal(q.state, 'done', `handed in (auto quest ${game.autoQuest ? 'on' : 'off'})`);
  assert.equal(visits.filter((t) => t === 'cook').length, 1, `one trip to the range (${visits.join(', ')})`);
  assert.ok(!visits.slice(visits.indexOf('cook') + 1).includes('fish'), 'no fishing after cooking');
  assert.equal(handIns.length, 1, 'the guide was visited once');
  assert.ok(handIns[0] >= 10, `holding all 10 salmon (${handIns[0]})`);   // (a big catch can land one extra)
});

test('Island Provisions requires Fishing only for missing salmon and Cooking for the range', () => {
  const game = freshGame();
  game.quests.island_provisions.state = 'active';
  game.skills.xp.fishing = xpForLevel(resourceLevel(30) - 1);
  assert.equal(game.questGuide('island_provisions').text, `Reach Fishing ${resourceLevel(30)} to catch salmon`);
  assert.notEqual(game.autoQuestPick(), 'island_provisions');
  game.inventory.add('raw_salmon', 10);
  assert.equal(game.questGuide('island_provisions').text, `Reach Cooking ${resourceLevel(25)} to cook salmon`);
  assert.notEqual(game.autoQuestPick(), 'island_provisions');
  game.skills.xp.cooking = xpForLevel(resourceLevel(25));
  assert.equal(game.questGuide('island_provisions').objId, 'range', 'salmon already caught can still be cooked');
});

test('advanced lessons wait for the resource or recipe level, but accept items already in the pack', () => {
  const game = freshGame();
  const id = 'life_skills_adv';
  game.quests.life_skills.state = 'done';
  game.startLife(id);
  const guide = () => game.questGuide(id);
  for (const [stage, skill, tier, target] of [
    [1, 'Woodcutting', 15, 'oak'], [3, 'Mining', 15, 'iron_rock'],
    [4, 'Smithing', 30, 'iron_rock'], [5, 'Fishing', 20, 'kampong_pond'], [6, 'Cooking', 15, 'range'],
  ]) {
    game.quests[id].stage = stage;
    if (stage === 6) game.inventory.add('raw_trout', 5);
    const key = skill.toLowerCase(), level = resourceLevel(tier);
    game.skills.xp[key] = xpForLevel(level - 1);
    assert.equal(guide().kind, 'none', skill);
    assert.match(guide().text, new RegExp(`^Reach ${skill} ${level} to `));
    assert.notEqual(game.autoQuestPick(), id, skill);
    game.skills.xp[key] = xpForLevel(level);
    assert.equal(guide().objId, target, skill);
  }
  game.skills.xp.cooking = 0;
  game.inventory.add('trout', 5);
  assert.equal(guide().npcId, 'skills_tutor');
});
