// The Life skills shortcuts (game/quickbar.js startLifeSkill, ui/quickbar.js
// openLife): a grid of every life skill on the quick bar, where one tap goes to
// the best spot for your level and starts the skill.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { QB_ACTIONS, LIFE_SHORTCUTS, startLifeSkill, lifeShortcutHint, lifeShortcutPlan, lifeCommandLabel, runQuickAction } from '../src/game/quickbar.js';
import { bestGatherNode, bestGatherPick, bestSource, topGatherSource } from '../src/game/whatnext.js';
import { TRAIN_SKILLS, trainingFor } from '../src/game/foryou.js';
import { gatherSources } from '../src/game/skillguide.js';
import { zoneLevel } from '../src/data/world.js';
import { xpForLevel } from '../src/data/xp.js';
import { resourceLevel } from '../src/data/resourcelevels.js';
import { QuickBar } from '../src/ui/quickbar.js';
import { LIFE_PERK_SKILLS } from '../src/game/lifeperks.js';

const quietUi = () => new Proxy({}, { get: () => () => {} });
function fresh() {
  const g = new Game();
  g.ui = quietUi();
  g.said = [];
  const msg = g.msg.bind(g);
  g.msg = (t, c) => { g.said.push(t); return msg(t, c); };
  return g;
}
/** Play on until the player has nothing left to do (or `ticks` run out). */
function settle(g, ticks = 400) {
  for (let i = 0; i < ticks && (g.player.action || g.player.isMoving); i++) g.update(600);
}

test('every life skill has a shortcut, in the grid, on the quick bar and in the search', () => {
  for (const s of [...LIFE_PERK_SKILLS, 'agility', 'slayer']) assert.ok(LIFE_SHORTCUTS.includes(s), s);
  for (const s of LIFE_SHORTCUTS) {
    assert.equal(QB_ACTIONS[`life:${s}`]?.group, 'Life skills', s);
    assert.deepEqual(QB_ACTIONS[`life:${s}`].icon, { skill: s });
  }
  assert.equal(QB_ACTIONS['win:life']?.label, 'Life skills', 'the grid itself can sit in a slot');
  let opened = 0;
  runQuickAction(new Game(), 'win:life', { openLifeSkills: () => opened++ });
  assert.equal(opened, 1);
});

test('gathering: walks to the best node you can work and starts on it, with auto gather on', () => {
  const g = fresh();
  assert.equal(startLifeSkill(g, 'woodcutting'), false, 'no axe: nothing to go to');
  assert.match(g.said.at(-1), /nothing for Woodcutting/);
  g.inventory.add('bronze_axe', 1);
  g.toggleAutoBattle(true);
  assert.ok(startLifeSkill(g, 'woodcutting'));
  assert.equal(g.autoBattle, false, 'skilling, not fighting');
  assert.equal(g.autoGather, true, 'it carries on when the tree runs dry');
  assert.equal(g.player.action?.type, 'woodcut');
  assert.equal(g.player.action.obj.objId, 'tree', 'the tree a new character can chop');
  assert.match(lifeShortcutHint(g, 'woodcutting'), /\(lvl 1\)/);
  assert.equal(g.autoGatherBest, 'woodcutting', 'and keeps to the best you can gather');
  // (The nearest may be a street palm: an ordinary tree that keeps its own name.)
  assert.equal(g.autoGatherStatus(), `Best Woodcutting: ${g.player.action.obj.def.name}`);
  // A choice from another skill leaves this one in best-source mode.
  const h = fresh();
  h.inventory.add('bronze_pickaxe', 1);
  h.gatherPicks.add('tree');
  assert.ok(startLifeSkill(h, 'mining'));
  assert.deepEqual([h.autoGather, h.autoGatherBest, h.player.action?.type], [true, 'mining', 'mine']);
});

test('the shortcut previews and starts the selected kinds for that skill, including lower tiers', () => {
  const g = fresh();
  g.skills.xp.mining = xpForLevel(resourceLevel(30));
  g.inventory.add('bronze_pickaxe', 1);
  g.toggleGatherPick(['tin_rock', 'tree', 'copper_rock']);
  g.setGatherRange('mining', 0);   // this shortcut starts from town
  assert.equal(lifeShortcutHint(g, 'mining'), 'Tin rock · Copper rock');
  assert.ok(runQuickAction(g, 'go:mining'));
  assert.ok(['tin_rock', 'copper_rock'].includes(g.player.action?.obj?.objId));
  assert.ok(runQuickAction(g, 'life:mining'));
  assert.equal(g.autoGather, true);
  assert.equal(g.autoGatherBest, null);
  assert.equal(g._autoLife?.picks, 'mining');
  assert.ok(['tin_rock', 'copper_rock'].includes(g._autoLife.objId));
  assert.deepEqual([...g.gatherPicks], ['tin_rock', 'tree', 'copper_rock']);
});

test('the best you can: auto gather never drops to a lesser node and waits for the best to grow back; only a tap goes further for it', () => {
  const g = fresh();
  g.npcs = g.npcs.filter((n) => !n.def?.attackable);   // no monsters: every far bamboo stands within some one's reach (tests/bestgather.test.mjs)
  g.inventory.add('bronze_axe', 1);
  g.skills.xp.woodcutting = xpForLevel(resourceLevel(8));   // bamboo is the best, ordinary trees all round
  assert.ok(startLifeSkill(g, 'woodcutting'));
  assert.equal(g.player.action.obj.objId, 'bamboo');
  const p = g.playerTile(), d = (o) => Math.max(Math.abs(o.x - p.x), Math.abs(o.y - p.y));
  const bamboo = g.world.objects.filter((o) => o.objId === 'bamboo');
  // Every bamboo nearby cut down: wait for it to grow back, never an ordinary tree beside you.
  for (const o of bamboo) if (d(o) <= 30) o.depleted = true;
  assert.ok(g.world.objects.some((o) => o.objId === 'tree' && !o.depleted && d(o) <= 30), 'ordinary trees stand nearby');
  assert.equal(g._nextGatherNode('bamboo'), null, 'it waits for the bamboo');
  assert.equal(bestGatherNode(g, 'woodcutting'), null, 'and never goes far by itself');
  // A tap takes you to the nearest standing one, however far.
  const far = bestGatherPick(g, 'woodcutting').obj;
  assert.equal(far.objId, 'bamboo');
  assert.ok(!far.depleted && d(far) > 30, `the nearest standing bamboo, further off (${d(far)} tiles)`);
  // After a manual bamboo pick, nearby trees of other kinds leave the choice alone.
  g.autoGatherBest = null;
  assert.equal(g._nextGatherNode('bamboo'), null);
});

test('the best you can: a level that opens a better source moves you up to it', () => {
  const g = fresh();
  g.inventory.add('bronze_axe', 1);
  const bamboo = resourceLevel(8);
  g.skills.xp.woodcutting = xpForLevel(bamboo) - 1;   // ordinary trees are still the best
  g.skills.timeMult = () => 0.01;   // a trickle of XP, so the levels come one at a time
  assert.ok(startLifeSkill(g, 'woodcutting'));
  assert.equal(g.player.action.obj.objId, 'tree');
  // Chop until bamboo opens: auto gather moves up to it.
  let moved = null;
  for (let i = 0; i < 300 && !moved; i++) {
    g.update(600);
    const o = g.player.action?.obj;
    if (o && o.objId !== 'tree') moved = o;
  }
  assert.equal(g.skills.level('woodcutting'), bamboo, 'levelled up');
  assert.ok(moved, 'and moved up from the ordinary trees');
  assert.equal(moved.objId, topGatherSource(g, 'woodcutting').objIds[0], 'to the best your level allows');
  assert.equal(moved.objId, 'bamboo');
  assert.equal(g.autoGatherStatus(), 'Best Woodcutting: Bamboo');
  // The next level opens nothing new: no word and no move. One line for the move up,
  // and none of plain auto gather's "takes turns" (the mode never takes turns).
  g.skills.xp.woodcutting = xpForLevel(bamboo + 1) - 1;
  for (let i = 0; i < 300 && g.skills.level('woodcutting') <= bamboo; i++) g.update(600);
  assert.equal(g.skills.level('woodcutting'), bamboo + 1);
  assert.equal(g.player.action?.obj?.objId, 'bamboo');
  assert.equal(g.said.filter((m) => /^Auto gather moves up to the /.test(m)).length, 1);
  assert.ok(!g.said.some((m) => /takes turns|is open now/.test(m)));
});

test('the best you can never takes you into the Wilderness or a region far above your fighting level', () => {
  const g = fresh();
  g.npcs = g.npcs.filter((n) => !n.def?.attackable);   // the regions alone here (the monsters' own reach: tests/bestgather.test.mjs)
  g.inventory.add('bronze_axe', 1);
  const fight = g.fightLevel();
  const safe = (o) => { const z = g.world.zoneAt(o.x, o.y); return !z || (!z.wilderness && zoneLevel(z) <= fight + 10); };
  // Meranti grow only in Mandai Rainforest, moonlit kapok only in
  // Temasek Ruins and on Pulau Hantu in the Wilderness: a new fighter is taken to
  // the best that grows somewhere safe (seraya in Bukit Timah, chengal by
  // MacRitchie Reservoir), and the mode is after no more than that.
  for (const [tier, want] of [[130, 'seraya_tree'], [250, 'chengal_tree']]) {
    const lvl = resourceLevel(tier);
    g.skills.xp.woodcutting = xpForLevel(lvl);
    const best = gatherSources().filter((s) => s.skill === 'woodcutting' && s.level <= lvl).at(-1);
    assert.ok(g.world.objects.filter((o) => best.objIds.includes(o.objId)).every((o) => !safe(o)), `${best.name} grows only in danger`);
    const pick = bestGatherPick(g, 'woodcutting');
    assert.ok(pick && safe(pick.obj), `${pick?.obj.objId} at ${pick?.obj.x},${pick?.obj.y} is safe for a fighting level ${fight}`);
    assert.equal(pick.src.key, want);
    assert.equal(topGatherSource(g, 'woodcutting'), pick.src);
  }
});

test('the best you can ends when you gather another skill yourself', () => {
  const g = fresh();
  g.inventory.add('bronze_axe', 1); g.inventory.add('bronze_pickaxe', 1);
  assert.ok(startLifeSkill(g, 'woodcutting'));
  const rock = g.world.objects.filter((o) => o.objId === 'copper_rock').sort((a, b) =>
    Math.max(Math.abs(a.x - g.player.x), Math.abs(a.y - g.player.y)) - Math.max(Math.abs(b.x - g.player.x), Math.abs(b.y - g.player.y)))[0];
  assert.ok(g.goToObject(rock));
  settle(g, 100);
  assert.ok(g.inventory.count('copper_ore') > 0, 'mined');
  assert.equal(g.autoGatherBest, null);
  assert.equal(g.autoGather, true, 'plain auto gather carries on');
});

test('making: walks to the nearest station and makes everything you can there', () => {
  const g = fresh();
  assert.equal(lifeShortcutHint(g, 'cooking'), 'Nothing to make yet');
  assert.equal(startLifeSkill(g, 'cooking'), false);
  assert.match(g.said.at(-1), /nothing you can cook/);
  g.inventory.add('raw_chicken', 3);
  assert.equal(lifeShortcutHint(g, 'cooking'), 'Make everything you can');
  assert.ok(startLifeSkill(g, 'cooking'));
  assert.equal(g.player.action?.all, 'cook', 'a "Cook all"');
  assert.ok(['range', 'fire'].includes(g.player.action.obj.def.type));
  settle(g);
  assert.equal(g.inventory.count('raw_chicken'), 0, 'all three cooked (or burnt) once there');
  // Smithing: ore goes to the furnace first; bars, with a hammer, to the anvil.
  const s = fresh();
  s.inventory.add('copper_ore', 1); s.inventory.add('tin_ore', 1);
  assert.ok(startLifeSkill(s, 'smithing'));
  assert.deepEqual([s.player.action?.all, s.player.action.obj.def.type], ['smelt', 'furnace']);
  const t = fresh();
  t.inventory.add('hammer', 1); t.inventory.add('bronze_bar', 5);
  assert.ok(startLifeSkill(t, 'smithing'));
  assert.deepEqual([t.player.action?.all, t.player.action.obj.def.type], ['smith', 'anvil']);
  const n = fresh();
  assert.equal(startLifeSkill(n, 'fletching'), false);
  assert.match(n.said.at(-1), /nothing you can fletch/);
});

test('firemaking: asks how many logs go on the fire, or lights them all with no window to ask in', () => {
  const g = fresh();
  assert.equal(lifeShortcutHint(g, 'firemaking'), 'No logs to burn');
  g.inventory.add('tinderbox', 1); g.inventory.add('logs', 3);
  assert.equal(lifeShortcutHint(g, 'firemaking'), 'Light a fire from your logs');
  let asked = 0;
  assert.ok(startLifeSkill(g, 'firemaking', { askFireLogs: () => asked++ }));
  assert.equal(asked, 1, 'the fire window: how many logs, or all of them');
  assert.ok(startLifeSkill(g, 'firemaking', null));
  assert.equal(g.player.action?.type, 'firemake');
  settle(g, 20);
  assert.equal(g.inventory.count('logs'), 0, 'all three on one fire');
});

test('Community Gardening gathers without seeds and follows selected beds while planted crops grow', () => {
  const g = fresh();
  assert.deepEqual(LIFE_SHORTCUTS.filter((s) => s === 'farming' || s === 'community_gardening'), ['farming']);
  assert.equal(QB_ACTIONS['life:farming'].label, 'Start: Community Gardening');
  assert.equal(lifeCommandLabel(g, 'farming'), 'Gather');
  assert.equal(lifeShortcutPlan(g, 'farming').action, 'Start gathering');
  assert.ok(runQuickAction(g, 'life:farming'));
  assert.equal(g.player.action?.type, 'garden');
  assert.equal(g.autoGatherBest, 'farming');

  const h = fresh();
  h.inventory.add('chilli_seed', 1);
  for (const patch of h.world.objects.filter((o) => o.def?.type === 'farm')) {
    patch.crop = 'chilli';
    patch.growLeft = 10;
  }
  h.gatherPicks.add('tree');
  h.gatherPicks.add('coconut_garden');
  h.setGatherRange('farming', 0);
  assert.match(lifeShortcutHint(h, 'farming'), /Coconut and rice garden/);
  assert.ok(startLifeSkill(h, 'farming'));
  assert.equal(h._autoLife?.objId, 'coconut_garden');
  assert.equal(h._autoLife?.picks, 'farming');
  assert.deepEqual([...h.gatherPicks], ['tree', 'coconut_garden']);
  assert.equal(h.inventory.count('chilli_seed'), 1);
});

test('Community Gardening recommends repeatable shared beds and Go respects a chosen bed', () => {
  const g = fresh();
  assert.deepEqual(TRAIN_SKILLS.filter((s) => s === 'farming' || s === 'community_gardening'), ['farming']);
  const training = trainingFor(g, 'farming');
  assert.deepEqual(training.flatMap((r) => r.objIds).sort(), ['coconut_garden', 'coffee_garden']);
  assert.ok(training.every((r) => !r.rough && r.xph > 0));
  assert.equal(bestSource(g, 'farming').obj.def.type, 'garden');
  g.gatherPicks.add('coconut_garden');
  assert.ok(runQuickAction(g, 'go:farming'));
  assert.equal(g.player.action?.obj?.objId, 'coconut_garden');
});

test('Community Gardening prioritises ripe crops, then an empty patch with a usable seed', () => {
  const g = fresh();
  g.gatherPicks.add('coffee_garden');
  g.inventory.add('chilli_seed', 2);
  assert.equal(lifeShortcutHint(g, 'farming'), 'Plant your seeds');
  assert.equal(lifeCommandLabel(g, 'farming'), 'Plant seeds');
  assert.ok(startLifeSkill(g, 'farming'));
  assert.equal(g.player.action?.type, 'farm');
  // A crop ready to pick wins, even a patch further away.
  const p = g.playerTile();
  const patches = g.world.objects.filter((o) => o.def?.type === 'farm').sort((a, b) => ((b.x - p.x) ** 2 + (b.y - p.y) ** 2) - ((a.x - p.x) ** 2 + (a.y - p.y) ** 2));
  const far = patches[0];
  far.crop = 'chilli'; far.growLeft = 0;
  assert.equal(lifeShortcutHint(g, 'farming'), 'A crop is ready to pick');
  assert.equal(lifeCommandLabel(g, 'farming'), 'Harvest crop');
  assert.ok(startLifeSkill(g, 'farming'));
  assert.equal(g.player.action.obj, far);
  assert.ok(g.gatherPicks.has('coffee_garden'));
});

test('slayer, thieving and agility: off to Rajan for a task, or the best spot', () => {
  const g = fresh();
  assert.ok(startLifeSkill(g, 'slayer'));
  assert.equal(g.player.action?.type, 'talk');
  assert.equal(g.player.action.npc.npcId, 'slayer_master');
  const h = fresh();
  assert.ok(startLifeSkill(h, 'agility'));
  assert.ok(h.player.action || h.player.isMoving, 'on the way to a course');
});

test('the Life skills button opens the grid: every skill, its level and what a tap does', () => {
  const g = fresh();
  let title = '', body = null;
  // (The window wires its Training plan button by querySelector.)
  const ui = { game: g, openModal: (t, draw) => { title = t; body = { innerHTML: '', querySelectorAll: () => [], querySelector: (s) => (s === '[data-training-plan]' ? {} : null) }; draw(body); }, closeModal() {} };
  const bar = new QuickBar(ui);
  assert.equal(typeof ui.openLifeSkills, 'function');
  ui.openLifeSkills();
  assert.equal(title, 'Life skills');
  for (const s of LIFE_SHORTCUTS) assert.ok(body.innerHTML.includes(`data-life="${s}"`), s);
  assert.ok(body.innerHTML.includes('Nothing to make yet'));
  assert.doesNotMatch(body.innerHTML, />Go<\/span>/);
  assert.match(body.innerHTML, /For Bronze bar<\/strong>Bring Copper ore ×1 · Tin ore ×1/);
  assert.match(body.innerHTML, />Open guide<\/span>/);
  assert.ok(bar);
});

test('Life skills previews the first automatic recipe and counts only the inputs it will use', () => {
  const game = fresh();
  game.makeQty = 1;   // the amount for manual station actions does not limit Make all
  game.inventory.add('raw_chicken', 3);
  game.inventory.add('copper_ore', 5);
  game.inventory.add('tin_ore', 2);
  game.inventory.add('bronze_bar', 1);
  game.inventory.add('hammer', 1);
  const body = { innerHTML: '', querySelectorAll: () => [], querySelector: (s) => (s === '[data-training-plan]' ? {} : null) };
  new QuickBar({ game, openModal: (title, draw) => draw(body) }).openLife();
  const card = (skill) => body.innerHTML.split(`data-life="${skill}"`)[1].split('</button>')[0];
  assert.match(card('cooking'), /Cooked chicken · 3 batches<\/strong>Raw chicken ×3/);
  assert.match(card('smithing'), /Bronze bar · 2 batches<\/strong>Copper ore ×2 · Tin ore ×2/);
  assert.match(card('smithing'), />Make all<\/span>/);
  assert.equal(game.inventory.count('tin_ore'), 2, 'previews do not consume materials');
  assert.equal(game.makeQty, 1);
});

test('Life skill actions follow the current tools, guide, log quantity and crop state', () => {
  const game = fresh();
  const action = (s) => lifeShortcutPlan(game, s).action;
  assert.equal(action('woodcutting'), 'See requirements');
  game.inventory.add('bronze_axe', 1);
  assert.equal(action('woodcutting'), 'Start gathering');
  for (const s of ['sailing', 'photography', 'textile_arts', 'music']) assert.equal(action(s), 'Open guide');
  game.inventory.add('tinderbox', 1);
  game.inventory.add('logs', 1);
  assert.equal(action('firemaking'), 'Light fire');
  game.inventory.add('logs', 2);
  assert.equal(action('firemaking'), 'Choose logs');
  assert.equal(lifeShortcutPlan(game, 'firemaking').detail, '3 logs to burn');
  game.inventory.add('chilli_seed', 2);
  assert.equal(action('farming'), 'Plant seeds');
  const farm = game.world.objects.find((o) => o.def?.type === 'farm');
  farm.crop = 'chilli';
  farm.growLeft = 0;
  assert.equal(action('farming'), 'Harvest crop');
  assert.equal(lifeShortcutPlan(game, 'farming').detail, 'Chilli');
  game.inventory.add('kampong_feed', 4);
  assert.equal(action('kampong_keeping'), 'Feed animals');
  assert.equal(lifeShortcutPlan(game, 'kampong_keeping').detail, 'Kampong feed ×4');
  game.inventory.add('kangkong', 3);
  assert.equal(lifeShortcutPlan(game, 'kampong_keeping').detail, 'Kangkong ×3', 'hens choose their treat before plain feed');
});
