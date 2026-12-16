// Skill unlocks (10/25/50/75/99), the skill chains between life skills, the
// kampong home in Kranji, and the Hunter snare for older saves.
import './seed.mjs';
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { Inventory } from '../src/game/inventory.js';
import { saveGame, loadGame, clearSave } from '../src/game/save.js';
import { xpForLevel, MAX_LEVEL, LIFE_MAX_LEVEL } from '../src/data/xp.js';
import { resourceLevel, resourceTier, workshopLevel, workshopTier } from '../src/data/resourcelevels.js';
import { SKILL_UNLOCKS, UNLOCK_LEVELS, UNLOCKS, GATHER_KINDS, WORKSHOP_UNLOCK_SKILLS } from '../src/data/unlocks.js';
import { LIFE_PERK_SKILLS } from '../src/game/lifeperks.js';
import { actionSkill, unlockFxAt, unlockLadder, runSkillAction, skillTeleport, growTicks, afterFireLit, unlockTipText, unlockGrowth } from '../src/game/skillunlocks.js';
import { unlockLadderHTML } from '../src/ui/skillguideui.js';
import { STATION_BY_ID } from '../src/data/transport.js';
import { resolveCraft, resolveDish, resolveSmith, resolveRecipe, resolveFish } from '../src/game/skilling.js';
import { CRAFT } from '../src/data/crafting.js';
import { DISHES } from '../src/data/cooking.js';
import { SMITH } from '../src/data/smithing.js';
import { CROP_BY_ID, FLETCH, POTIONS, farmProgress } from '../src/data/trades.js';
import { ITEMS } from '../src/data/items.js';
import { recipesFor, itemEntry } from '../src/game/skillguide.js';
import { itemIconSVG } from '../src/render/icons.js';
import { drawObjectSprite } from '../src/render/sprites.js';
import { HOME_PRICE, HOME_UPGRADES } from '../src/game/home.js';
import { chebyshev } from '../src/core/utils.js';

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
// A UI stub: every method is a no-op, but banners are recorded.
function uiStub(banners) {
  return new Proxy({}, { get: (_, k) => (k === 'showBanner' ? (html) => banners.push(html) : () => {}) });
}
function newGame() {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g = new Game();
  g.start();
  g.chooseStartingStyle?.('melee');
  return g;
}
const setLevel = (g, s, l) => { g.skills.xp[s] = xpForLevel(l); };
beforeEach(() => { UNLOCKS.on = true; });   // seed.mjs switches them off for the other test files

// ---------------- Unlocks ----------------

test('life skill ladders stay in level order, with fixed perks and spaced recipe unlocks', () => {
  for (const s of LIFE_PERK_SKILLS) {
    const ladder = SKILL_UNLOCKS[s];
    assert.ok(ladder.every((u, i) => !i || u.level > ladder[i - 1].level), `${s} sorted`);
    // (Anvil and crafting-table recipes are on the workshop scale, unlocks.js.)
    const [toLevel, toTier] = WORKSHOP_UNLOCK_SKILLS.has(s) ? [workshopLevel, workshopTier] : [resourceLevel, resourceTier];
    const tiers = ladder.map((u) => u.recipe ? toTier(u.level) : u.level);
    assert.deepEqual(tiers.sort((a, b) => a - b), UNLOCK_LEVELS, s);
    for (const u of SKILL_UNLOCKS[s]) assert.ok(u.fx || u.teleport || u.recipe, `${s} ${u.level} does something`);
    for (const u of SKILL_UNLOCKS[s]) if (u.teleport) assert.ok(STATION_BY_ID[u.teleport], `${s} teleport ${u.teleport}`);
    for (const u of SKILL_UNLOCKS[s]) if (u.recipe) {
      assert.ok(ITEMS[u.recipe], u.recipe);
      assert.equal(u.level, toLevel(toTier(u.level)), u.recipe);
      assert.ok(recipesFor(s).some((r) => r.output?.id === u.recipe && r.level === u.level), `${s} has a level ${u.level} recipe for ${u.recipe}`);
    }
  }
  assert.deepEqual(unlockFxAt('woodcutting', 9), {});
  assert.deepEqual(unlockFxAt('woodcutting', 25), { double: 0.05, quick: 0.05 });
  assert.equal(unlockLadder('mining', 50).filter((u) => u.unlocked).length, 3);
  assert.match(unlockTipText('mining', 30), /3 of 5|2 of 5/);
});

test('Community Gardening has one Kranji teleport and separate unlocks for seeded patches and shared beds', () => {
  const gardening = actionSkill({ type: 'garden' });
  assert.equal(gardening, 'farming');
  assert.ok(GATHER_KINDS.has('garden'));
  assert.deepEqual(SKILL_UNLOCKS[gardening].filter((u) => u.teleport).map((u) => u.teleport), ['kranji']);
  assert.deepEqual(unlockFxAt(gardening, 99), { double: .35, grow: .25 });
  assert.deepEqual(unlockFxAt(gardening, 75, 'garden'), { double: .05, keep: .10, quick: .05 });
  assert.deepEqual(unlockFxAt(gardening, 99, 'garden'), { double: .05 + .10, keep: .20, quick: .05 });
});

test('a shared bed uses its own double chance without using a seed drill', () => {
  const game = {
    skills: { level: () => 99 }, inventory: new Inventory(), msg() {},
    tinkering: { addFx() { assert.fail('applied the seed drill'); }, wearGadget() { assert.fail('wore out the seed drill'); } },
  };
  const pick = () => runSkillAction(game, { type: 'garden', obj: { def: { gives: 'chilli' } } }, () => {
    game.inventory.add('chilli', 1);
    return false;
  });
  game._unlockSeed = 4096;   // first roll about 26%, between the two double chances
  pick();
  assert.equal(game.inventory.count('chilli'), 1);
  game._unlockSeed = 1;   // first roll below either chance
  pick();
  assert.equal(game.inventory.count('chilli'), 3);
});

test('the kopi counter and kueh steamer use workshop bonuses', () => {
  for (const skill of ['kopi_brewing', 'kueh_making']) {
    assert.deepEqual(unlockFxAt(actionSkill({ type: 'recipe', skill }), 25), { save: .05, quick: .05 });
    assert.equal(SKILL_UNLOCKS[skill].find((u) => u.level === 50).teleport, 'kampong_glam');
  }
});

test('reaching an unlock level announces it with a banner', () => {
  const g = newGame();
  const banners = [];
  g.ui = uiStub(banners);
  g.skills.xp.woodcutting = xpForLevel(10) - 0.5;
  g.skills.addXp('woodcutting', 1);
  assert.equal(g.skills.level('woodcutting'), 10);
  assert.ok(banners.some((b) => b.includes('Sturdy swing')), 'the level 10 unlock gets a banner');
});

test('double yields only come with the unlock', () => {
  const g = newGame();
  const gather = (n) => {
    g.inventory.clear();
    for (let i = 0; i < n; i++) runSkillAction(g, { type: 'woodcut' }, () => { g.inventory.add('logs', 1); return true; });
    return g.inventory.count('logs');
  };
  setLevel(g, 'woodcutting', 5);
  assert.equal(gather(25), 25, 'no unlock, no doubles');
  setLevel(g, 'woodcutting', 99);
  const got = gather(25);
  assert.ok(got > 25, `doubles at 99 (${got})`);
});

test('quick actions run the action twice; makes keep inputs; nodes hold', () => {
  const g = newGame();
  setLevel(g, 'cooking', 99); setLevel(g, 'mining', 99);
  // Quick: more resolver calls than actions.
  let calls = 0;
  for (let i = 0; i < 200; i++) runSkillAction(g, { type: 'cook' }, () => { calls++; return true; });
  assert.ok(calls > 200, `cooked twice sometimes (${calls})`);
  // Save: some raw fish come back.
  g.inventory.clear();
  g.inventory.add('raw_anchovy', 25);
  for (let i = 0; i < 25; i++) runSkillAction(g, { type: 'cook' }, () => { g.inventory.remove('raw_anchovy', 1); g.inventory.add('anchovy', 1); return false; });
  assert.ok(g.inventory.count('anchovy') >= 25);
  assert.ok(g.inventory.count('raw_anchovy') >= 1, 'kept fish are still in the bag');
  // Keep: a rock that would run dry sometimes holds.
  let held = 0;
  for (let i = 0; i < 40; i++) {
    const obj = { depleted: false, respawnTimer: 0, def: { type: 'rock' } };
    const going = runSkillAction(g, { type: 'mine', obj }, () => { obj.depleted = true; obj.respawnTimer = 9; return false; });
    if (!obj.depleted) { held++; assert.equal(going, true); }
  }
  assert.ok(held > 0 && held < 40, `some rocks hold (${held})`);
});

test('skill teleports open at 50 and share a cooldown', () => {
  const g = newGame();
  const p = g.player, arrivals = [];
  g.bus.on('travel-arrived', () => arrivals.push({ x: p.fx, y: p.fy }));
  setLevel(g, 'woodcutting', 49);
  assert.equal(skillTeleport(g, 'woodcutting'), false);
  assert.equal(arrivals.length, 0, 'a locked teleport does not move the camera');
  setLevel(g, 'woodcutting', 50); setLevel(g, 'mining', 50);
  assert.equal(skillTeleport(g, 'woodcutting'), true);
  const st = STATION_BY_ID.mandai;
  assert.ok(chebyshev(g.player.x, g.player.y, st.x, st.y) <= 4, 'lands at Mandai');
  assert.deepEqual(arrivals, [{ x: p.x, y: p.y }], 'the render position is at the landing tile when notified');
  assert.equal(skillTeleport(g, 'mining'), false, 'still recharging');
  assert.equal(arrivals.length, 1);
  g.tickCount += 1000;
  assert.equal(skillTeleport(g, 'mining'), true);
  assert.equal(arrivals.length, 2);
  assert.deepEqual(arrivals[1], { x: p.x, y: p.y });
});

test('farming and firemaking unlocks apply', () => {
  const g = newGame();
  setLevel(g, 'farming', 5); assert.equal(growTicks(g, 100), 91);
  setLevel(g, 'farming', 99); assert.equal(growTicks(g, 100), 68);
  setLevel(g, 'firemaking', 10);
  const fire = { lifetime: 100 };
  afterFireLit(g, fire, 'logs');
  assert.equal(fire.lifetime, 125);
  // Planting at 99 grows faster.
  const patch = g.world.objects.find((o) => o.def.type === 'farm' && !o.crop);
  g.inventory.add('chilli_seed', 1);
  assert.ok(g.plantSeed(patch, 'chilli_seed'));
  assert.equal(patch.growLeft, 34, 'the gathering rate and 25% time reduction apply before rounding');
  assert.equal(patch.growTotal, patch.growLeft, 'the animation uses the adjusted planting time');
  assert.equal(farmProgress(patch), 0, 'a fast-growing crop still starts as newly planted');
  patch.growLeft--;
  assert.ok(farmProgress(patch) > 0 && farmProgress(patch) < 0.15, 'one tick is still the planted stage');
  patch.growLeft = 0;
  assert.equal(farmProgress(patch), 1, 'the final tick makes it ripe');
});

test('the drawn farm fallback starts a fast-growing plant at the planted size', () => {
  const tips = [];
  const ctx = new Proxy({ lineTo: (x, y) => tips.push([x, y]) }, { get: (t, k) => t[k] ?? (() => {}) });
  const patch = { x: 0, y: 0, objId: 'farm_patch', def: { type: 'farm' }, crop: 'chilli', growLeft: 18, growTotal: 18 };
  drawObjectSprite(ctx, patch, 0, 0, 0);
  assert.deepEqual(tips[3], [-8, -2]);
});

test('past level 99 every unlock keeps growing, to x1.5 at level 9999 and on to about x2.51 at 30,000', () => {
  assert.equal(unlockGrowth(1), 1);
  assert.equal(unlockGrowth(99), 1);
  assert.equal(unlockGrowth(5049), 1.25);
  assert.equal(unlockGrowth(MAX_LEVEL), 1.5);
  assert.ok(Math.abs(unlockGrowth(LIFE_MAX_LEVEL) - (1 + 0.5 * 29901 / 9900)) < 1e-12, `the same pace on to 30,000 (${unlockGrowth(LIFE_MAX_LEVEL)})`);
  assert.equal(unlockGrowth(LIFE_MAX_LEVEL + 1), unlockGrowth(LIFE_MAX_LEVEL), 'and no further');
  for (const s of Object.keys(SKILL_UNLOCKS)) {
    const at99 = unlockFxAt(s, 99), at200 = unlockFxAt(s, 200);
    for (const [k, v] of Object.entries(at99)) assert.ok(at200[k] > v, `${s} ${k} still grows past 99`);
  }
  const mine = unlockFxAt('mining', MAX_LEVEL);
  assert.ok(Math.abs(mine.double - 0.30) < 1e-9 && Math.abs(mine.keep - 0.525) < 1e-9, `Mining at 9999: ${JSON.stringify(mine)}`);
  assert.deepEqual(Object.keys(mine).sort(), ['double', 'keep'], 'no new kinds of effect');
  const g = newGame();
  setLevel(g, 'farming', MAX_LEVEL);
  assert.equal(growTicks(g, 100), 57, 'the gathering rate stacks with the 37.5% reduction at 9999');
  assert.match(unlockTipText('mining', MAX_LEVEL), /each bonus now x1\.50 as strong/);
  assert.doesNotMatch(unlockTipText('mining', 99), /as strong|keep growing/);
  // Up to level 198 it has grown by under 0.5%, which would read "x1.00": the
  // texts say the bonuses keep growing instead, and quote it from 199 (x1.01).
  assert.match(unlockTipText('mining', 150), /Every unlock open, and their bonuses keep growing \(x2\.51 at level 30,000\)/);
  assert.match(unlockTipText('mining', MAX_LEVEL), /x1\.50 as strong \(x2\.51 at level 30,000\)/);
  assert.match(unlockTipText('mining', LIFE_MAX_LEVEL), /each bonus now x2\.51 as strong \(as strong as they get\)/);
  assert.match(unlockTipText('mining', 199), /each bonus now x1\.01 as strong/);
  // The skill guide's ladder says so too, past 99 only.
  setLevel(g, 'mining', 99);
  assert.doesNotMatch(unlockLadderHTML(g, 'mining'), /Still growing/);
  setLevel(g, 'mining', 150);
  assert.match(unlockLadderHTML(g, 'mining'), /Still growing.*Every bonus above grows a little with every level/);
  setLevel(g, 'mining', 5049);
  assert.match(unlockLadderHTML(g, 'mining'), /Still growing.*Every bonus above now works x1\.25 as strongly/);
  for (let l = 100; l <= 250; l++) {
    setLevel(g, 'mining', l);
    assert.doesNotMatch(unlockTipText('mining', l) + unlockLadderHTML(g, 'mining'), /x1\.00/, `level ${l}`);
  }
});

// ---------------- Skill chains ----------------

test('skill-chain recipes craft, show in the guides, and have sticker icons', () => {
  const g = newGame();
  for (const s of ['smithing', 'crafting', 'fletching', 'cooking', 'herblore']) setLevel(g, s, resourceLevel(25));
  const obj = { x: g.player.x, y: g.player.y + 1, def: { type: 'craft' } };
  g.inventory.clear();
  g.inventory.add('hammer', 1); g.inventory.add('knife', 1);
  g.inventory.add('iron_bar', 1);
  resolveSmith(g, { recipe: SMITH.find((r) => r.result === 'barbed_hooks'), obj });
  assert.ok(g.inventory.count('barbed_hooks') >= 10);
  g.inventory.add('feather', 30);
  // The feather recipe (#1185 added a tailorbird-down alternative at the hide table).
  resolveCraft(g, { recipe: CRAFT.find((r) => r.result === 'feather_lure' && r.inputs.some((i) => i.id === 'feather')), obj });
  assert.ok(g.inventory.count('feather_lure') >= 10);
  g.inventory.add('bamboo', 1);
  const fl = FLETCH.find((r) => r.result === 'bamboo_decoy');
  resolveRecipe(g, { recipe: fl, skill: 'fletching', obj });
  assert.ok(g.inventory.count('bamboo_decoy') >= 5);
  for (const id of ['boar_steak', 'chilli', 'lemongrass', 'bowl']) g.inventory.add(id, 1);
  resolveDish(g, { recipe: DISHES.find((d) => d.result === 'boar_rendang'), obj });
  assert.equal(g.inventory.count('boar_rendang'), 1);
  for (const id of ['boar_rendang', 'fish_head_curry', 'barbed_hooks', 'feather_lure', 'bamboo_decoy', 'anglers_brew', 'trackers_brew', 'prospectors_brew']) {
    assert.ok(itemIconSVG(id, 24).includes('assets/icons/item-'), `${id} has a sticker`);
    assert.ok(itemEntry(id), `${id} is in the Resources index`);
  }
  assert.ok(recipesFor('herblore').some((r) => r.output.id === 'trackers_brew'));
});

test('a boss meal boosts boss damage; brews, lures and decoys boost gathering', () => {
  const g = newGame();
  const before = g.perkMods().boss || 0;
  g.inventory.add('fish_head_curry', 1);
  g.eatItem(g.inventory.slots.findIndex((s) => s?.id === 'fish_head_curry'));
  assert.ok(Math.abs((g.perkMods().boss || 0) - before - 0.12) < 1e-9, 'the curry adds boss damage');
  // A brew adds to its skill's double chance while it runs.
  g.inventory.add('anglers_brew', 1);
  g.drinkPotion(g.inventory.slots.findIndex((s) => s?.id === 'anglers_brew'));
  assert.ok(g.potions.anglers_brew > 0);
  assert.equal(POTIONS.anglers_brew.fx.fishYield, 0.15);
  setLevel(g, 'fishing', 30000);
  g.inventory.clear();
  g.inventory.add('feather_lure', 50);
  g.inventory.add('fishing_rod', 1);
  g.inventory.add('fishing_bait', 20);
  g.inventory.add('soft_grub_lure', 1);   // the starting tackle, carried since fishing went by tackle (#1083)
  const action = { type: 'fish', obj: g.world.objects.find(o => o.objId === 'sentosa_coast') };
  let casts = 0;
  g.bus.on('fishcatch', () => { casts++; });
  runSkillAction(g, action, () => resolveFish(g, action));
  assert.ok(casts > 0);
  assert.equal(g.inventory.count('feather_lure'), 50, 'a reusable lure leaves consumables alone');
  g.fishingTackle = 'feather';
  casts = 0;
  for (let i = 0; i < 20; i++) runSkillAction(g, action, () => resolveFish(g, action));
  assert.ok(casts >= 20);
  const broken = 50 - g.inventory.count('feather_lure');
  assert.ok(broken > 0 && broken < casts, 'feather lures wear out over multiple casts, including quick casts');
  assert.equal(g.inventory.count('fishing_bait'), 20);
  // A decoy on a Hunter catch.
  g.inventory.add('bamboo_decoy', 3);
  runSkillAction(g, { type: 'hunt' }, () => { g.inventory.add('feather', 3); return true; });
  assert.equal(g.inventory.count('bamboo_decoy'), 2);
});

// ---------------- Kampong home ----------------

test('the home plot is bought, built up with Construction (coins and materials), and its chest stores items', () => {
  const g = newGame();
  const h = g.home;
  assert.ok(h.origin, 'a plot was found in Kranji');
  assert.equal(g.world.zoneAt(h.origin.x, h.origin.y)?.name, 'Kranji Farmlands');
  assert.ok(g.world.objects.some((o) => o.objId === 'home_plot'), 'the board stands from the start');
  g.inventory.clear();
  assert.equal(h.buy(), false, 'no coins, no house');
  g.inventory.add('coins', HOME_PRICE);
  assert.equal(h.buy(), true);
  assert.equal(g.inventory.count('coins'), 0);
  const at = (id) => g.world.objects.filter((o) => o.objId === id && chebyshev(o.x, o.y, h.origin.x + 4, h.origin.y + 4) <= 6);
  for (const id of ['home_chest', 'range', 'fire', 'home_trophy']) assert.equal(at(id).length, 1, id);
  assert.equal(at('farm_patch').length, 2);
  // Storage: 24 kinds, then the teak chest (materials can come from the bank),
  // a Construction build: it needs the level and a hammer (tests/construction.test.mjs has the rest).
  assert.equal(h.capacity, 24);
  const cost = HOME_UPGRADES.storage.tiers[1].cost;
  g.inventory.add('coins', cost.coins);
  for (const [id, n] of Object.entries(cost.items)) g.bank.deposit(id, n);
  g.skills.xp.construction = xpForLevel(HOME_UPGRADES.storage.tiers[1].level);
  g.inventory.add('hammer', 1);
  assert.equal(h.upgrade('storage'), true);
  assert.equal(h.capacity, 48);
  for (const id of Object.keys(cost.items)) assert.equal(g.bank.count(id), 0, id);
  // Deposit and withdraw.
  g.inventory.add('oak_logs', 5);
  assert.equal(h.deposit('oak_logs'), 5);
  assert.equal(g.inventory.count('oak_logs'), 0);
  assert.equal(h.count('oak_logs'), 5);
  assert.equal(h.withdraw('oak_logs', 2), 2);
  assert.equal(h.count('oak_logs'), 3);
  // More patches, and the better range lends its bonus.
  g.inventory.add('coins', 100000);
  for (const k of ['patches', 'range']) for (const [id, n] of Object.entries(HOME_UPGRADES[k].tiers[1].cost.items)) g.inventory.add(id, n);
  assert.ok(h.upgrade('patches'));
  assert.equal(at('farm_patch').length, 4);
  assert.ok(h.upgrade('range'));
  assert.deepEqual(at('range')[0].homeFx, { save: 0.05 });
});

test('teleport home has a cooldown; the trophy wall lists boss kills', () => {
  const g = newGame();
  const h = g.home;
  assert.equal(h.teleport(), false, 'no home yet');
  g.inventory.add('coins', HOME_PRICE);
  h.buy();
  assert.equal(h.teleport(), true);
  assert.ok(chebyshev(g.player.x, g.player.y, h.origin.x + 4, h.origin.y + 5) <= 2, 'arrives at the plot');
  g.player.x = g.player.tx = 60; g.player.y = g.player.ty = 55;
  assert.equal(h.teleport(), false, 'recharging');
  g.tickCount += h.tpTicks;
  assert.equal(h.teleport(), true);
  g.kills.kranji_buffalo_king = 3;
  assert.deepEqual(h.trophies().bosses.map((b) => [b.id, b.kills]), [['kranji_buffalo_king', 3]]);
});

test('the home, its chest, tiers and crops survive a save', () => {
  const g = newGame();
  const h = g.home;
  g.inventory.add('coins', HOME_PRICE + 8000);
  h.buy();
  for (const [id, n] of Object.entries(HOME_UPGRADES.patches.tiers[1].cost.items)) g.inventory.add(id, n);
  g.skills.xp.construction = xpForLevel(HOME_UPGRADES.patches.tiers[1].level);
  if (!g.hasTool('hammer')) g.inventory.add('hammer', 1);
  assert.ok(h.upgrade('patches'));
  g.inventory.add('pearl', 4);
  h.deposit('pearl');
  const patch = g.world.objects.filter((o) => o.objId === 'farm_patch' && o.home)[3];
  patch.crop = 'chilli'; patch.growLeft = 7; patch.growTotal = 31;
  const oldPatch = g.world.objects.find((o) => o.def.type === 'farm' && !o.home);
  oldPatch.crop = 'chilli'; oldPatch.growLeft = 19;
  h.teleport();
  assert.ok(saveGame(g));

  const g2 = new Game();
  assert.ok(loadGame(g2));
  assert.equal(g2.home.owned, true);
  assert.equal(g2.home.tiers.patches, 1);
  assert.equal(g2.home.count('pearl'), 4);
  const p2 = g2.world.objectAt(patch.x, patch.y);
  assert.equal(p2?.crop, 'chilli', 'the crop in a home patch is back');
  assert.equal(p2.growTotal, 31, 'the crop keeps the rate it was planted with');
  assert.equal(farmProgress(p2), 1 - 7 / 31);
  const oldCrop = g2.world.objectAt(oldPatch.x, oldPatch.y);
  assert.equal(oldCrop.growLeft, 19, 'older saves keep their exact remaining growing time');
  assert.equal(farmProgress(oldCrop), 1 - 19 / CROP_BY_ID.chilli[3], 'older saves had nominally timed art');
  assert.ok(g2.home.tpWait() > 0, 'the teleport is still recharging');
  // An older save without a home loads with no house.
  const g3 = new Game();
  g3.home.load(undefined);
  assert.equal(g3.home.owned, false);
});

// ---------------- Hunter onboarding ----------------

test('loading a save with no hunting snare gives one, once', () => {
  const g = newGame();
  const strip = (game) => {
    for (let i = 0; i < game.inventory.slots.length; i++) if (game.inventory.slots[i]?.id === 'hunting_snare') game.inventory.slots[i] = null;
    game.bank.withdraw('hunting_snare', 99);
  };
  strip(g);
  assert.equal(g.hasTool('snare'), false);
  // A save from before the flag: no snare anywhere, and snareGiven unset.
  g.snareGiven = false;
  assert.ok(saveGame(g));
  const g2 = new Game();
  const lines = [];
  g2.bus.on('chat', (m) => lines.push(m.text));
  assert.ok(loadGame(g2));
  assert.ok(g2.hasTool('snare'), 'a snare was slipped into the pack');
  assert.equal(lines.filter((t) => t.includes('You found a hunting snare')).length, 1);
  // Lose it again: the next load doesn't give another.
  strip(g2);
  saveGame(g2);
  const g3 = new Game();
  assert.ok(loadGame(g3));
  assert.equal(g3.hasTool('snare'), false, 'only once per save');
});
