// Tiered gathering tools (src/data/tooltiers.js, src/game/tools.js): an axe,
// pickaxe, rod, harpoon and snare for each smithing metal. The best one you
// carry or wield that your level allows is used, each tier is faster than the
// last, they are smithed, fletched or bought, and old saves are untouched.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game, GATHER_SPEED } from '../src/game/game.js';
import { clearSave, saveGame, loadGame } from '../src/game/save.js';
import { ITEMS } from '../src/data/items.js';
import { OBJECTS } from '../src/data/objects.js';
import { SMELT, SMITH } from '../src/data/smithing.js';
import { resourceLevel, resourceTier, workshopLevel } from '../src/data/resourcelevels.js';
import { FLETCH } from '../src/data/trades.js';
import { SHOPS } from '../src/data/shops.js';
import { xpForLevel } from '../src/data/xp.js';
import { EMPYREAN_LEVEL, TOOL_TIERS, TOOL_KINDS, SHOP_TOOL_TIER, toolId, toolIds } from '../src/data/tooltiers.js';
import { bestTool, canUseTool, toolBonus, toolLadder } from '../src/game/tools.js';
import { resolveFish, resolveMine, resolveWoodcut } from '../src/game/skilling.js';
import { nextJob } from '../src/game/autoprocess.js';

import { BALANCE } from './balance-gate.mjs';
function newGame() {
  const m = new Map();
  globalThis.localStorage = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  clearSave();
  const g = new Game();
  g.start();
  g.chooseStartingStyle('melee');
  g.ui = new Proxy({}, { get: () => () => {} });
  g.npcs = [];
  return g;
}
const setLevel = (g, skill, lvl) => { g.skills.xp[skill] = xpForLevel(lvl); };
// An empty bag and empty hands but for `ids`.
function only(g, ...ids) {
  for (let k = 0; k < g.inventory.slots.length; k++) g.inventory.slots[k] = null;
  g.equipment.slots.weapon = null;
  for (const id of ids) g.inventory.add(id, 1);
}

test('every kind has thirteen tiers on the smelting ladder, with the agreed ids and names', () => {
  assert.deepEqual(TOOL_TIERS.map((t) => t.level), [1, 15, 30, 50, 70, 85, 100, 130, 160, 200, 250, 300, EMPYREAN_LEVEL].map(resourceLevel));
  for (const { level, metal } of TOOL_TIERS) {
    assert.equal(SMELT.find((r) => r.result === `${metal}_bar`)?.level, workshopLevel(resourceTier(level)), metal);
  }
  assert.deepEqual(toolIds('axe').slice(0, 3), ['bronze_axe', 'iron_axe', 'steel_axe']);
  assert.equal(toolId('pickaxe', 11), 'eternal_pickaxe');
  assert.equal(toolId('pickaxe', 12), 'empyrean_pickaxe');
  assert.equal(toolId('rod', 0), 'fishing_rod');
  assert.equal(ITEMS.iron_rod.name, 'Iron fishing rod');
  assert.equal(ITEMS.iron_harpoon.name, 'Iron harpoon');
  assert.equal(ITEMS.iron_snare.name, 'Iron hunting snare');
  assert.equal(toolId('net', 0), 'small_net');
  assert.equal(toolId('lobster_pot', 0), 'lobster_pot');
  assert.equal(ITEMS.eternal_net.name, 'Eternal fishing net');
  assert.equal(ITEMS.eternal_lobster_pot.name, 'Eternal lobster pot');
  for (const K of TOOL_KINDS) {
    toolIds(K.tag).forEach((id, i) => {
      const it = ITEMS[id];
      assert.ok(it, `${id} is an item`);
      assert.equal(it.tool, K.tag, `${id} is a ${K.tag}`);
      assert.equal(it.toolTier, i);
      assert.equal(it.toolLevel, TOOL_TIERS[i].level);
      assert.equal(it.toolSkill, K.skill);
      if (i) assert.match(it.examine, new RegExp(`${TOOL_TIERS[i].level} to use; \\+${TOOL_TIERS[i].speed}% speed`), `${id}'s tooltip shows its level and bonus`);
    });
  }
  // Axes and pickaxes can be wielded, as the bronze ones always could; the rest can't.
  assert.equal(ITEMS.rune_axe.equip.slot, 'weapon');
  assert.equal(ITEMS.rune_rod.equip, undefined);
  // Each tier is strictly better than the one below it.
  for (let i = 1; i < TOOL_TIERS.length; i++) {
    const a = TOOL_TIERS[i - 1], b = TOOL_TIERS[i];
    assert.ok(b.level > a.level && b.speed > a.speed && b.yield >= a.yield && b.find >= a.find && b.value > a.value, b.metal);
  }
});

test('the best tool you carry or wield and can use is the one used', () => {
  const g = newGame();
  only(g, 'bronze_axe', 'rune_axe', 'iron_axe');
  setLevel(g, 'woodcutting', ITEMS.rune_axe.toolLevel - 1);
  assert.equal(bestTool(g, 'axe'), 'iron_axe', 'iron is the best available until rune unlocks');
  setLevel(g, 'woodcutting', ITEMS.rune_axe.toolLevel);
  assert.equal(bestTool(g, 'axe'), 'rune_axe');
  assert.equal(toolBonus(g, 'axe').speed, TOOL_TIERS[5].speed);
  // A wielded tool counts too, and the bag can still beat it.
  only(g, 'steel_pickaxe');
  g.equipment.slots.weapon = 'iron_pickaxe';
  setLevel(g, 'mining', ITEMS.adamant_pickaxe.toolLevel);
  assert.equal(bestTool(g, 'pickaxe'), 'steel_pickaxe');
  only(g);
  g.equipment.slots.weapon = 'adamant_pickaxe';
  assert.equal(bestTool(g, 'pickaxe'), 'adamant_pickaxe');
  // Rods and harpoons are separate kinds, each choosing its own best.
  only(g, 'fishing_rod', 'mithril_rod', 'harpoon', 'obsidian_harpoon');
  setLevel(g, 'fishing', ITEMS.mithril_rod.toolLevel);
  assert.equal(bestTool(g, 'rod'), 'mithril_rod');
  assert.equal(bestTool(g, 'harpoon'), 'harpoon', 'obsidian is still locked');
  // The hero is drawn holding the tool in use.
  return import('../src/render/heroanim.js').then(({ actionPropId }) => {
    assert.equal(actionPropId(g, { type: 'fish', obj: { def: { tool: 'rod' } } }), 'mithril_rod');
    assert.equal(actionPropId(g, { type: 'fish', obj: { def: { tool: 'harpoon' } } }), 'harpoon');
  });
});

test('a tool your level is too low for does nothing: you are told what you need', () => {
  const g = newGame();
  const rock = g.world.objects.find((o) => o.objId === 'copper_rock');
  const said = [];
  g.msg = (t) => said.push(t);
  only(g, 'iron_pickaxe');
  const required = ITEMS.iron_pickaxe.toolLevel;
  setLevel(g, 'mining', required - 1);
  assert.equal(canUseTool(g, 'iron_pickaxe'), false);
  assert.equal(g.hasTool('pickaxe'), false);
  assert.equal(resolveMine(g, { obj: rock }), false);
  assert.equal(g.inventory.count('copper_ore'), 0);
  assert.ok(said.includes(`You need Mining ${required} to use your iron pickaxe.`), said.join(' | '));
  setLevel(g, 'mining', required);
  assert.equal(g.hasTool('pickaxe'), true);
  assert.equal(resolveMine(g, { obj: rock }), true);
  assert.ok(g.inventory.count('copper_ore') >= 1);
  // With nothing at all, the old line still shows.
  only(g);
  said.length = 0;
  const tree = g.world.objects.find((o) => o.objId === 'tree');
  assert.equal(resolveWoodcut(g, { obj: tree }), false);
  assert.ok(said.includes('You need an axe to chop this tree.'));
  // A tool too good for you sits beside one you can use: the usable one works.
  only(g, 'bronze_axe', 'eternal_axe');
  setLevel(g, 'woodcutting', 1);
  assert.equal(bestTool(g, 'axe'), 'bronze_axe');
  const logs = g.inventory.count('logs');
  resolveWoodcut(g, { obj: tree });
  assert.ok(g.inventory.count('logs') > logs, 'chops with the bronze axe');
});

// Rolls of a gathering action over `ticks` ticks, standing beside a node, with tool `id`.
function rollsWith(id, type, tag, skill, ticks = 600) {
  const g = newGame();
  only(g, id);
  setLevel(g, skill, resourceLevel(EMPYREAN_LEVEL));
  const p = g.player;
  const obj = { x: p.x + 1, y: p.y, depleted: false, def: { tool: tag } };
  let calls = 0;
  const a = { type, obj };
  for (let t = 0; t < ticks; t++) g._tickContinuous(a, obj, () => { calls++; return true; });
  return calls;
}

test('each tier gathers faster than the one below it, and the speed is what it says', BALANCE, () => {
  for (const [tag, type, skill] of [['axe', 'woodcut', 'woodcutting'], ['pickaxe', 'mine', 'mining'], ['rod', 'fish', 'fishing'],
    ['harpoon', 'fish', 'fishing'], ['net', 'fish', 'fishing'], ['lobster_pot', 'fish', 'fishing'], ['snare', 'hunt', 'hunter']]) {
    let prev = 0;
    const base = rollsWith(toolId(tag, 0), type, tag, skill);
    toolIds(tag).forEach((id, i) => {
      const n = rollsWith(id, type, tag, skill);
      assert.ok(n > prev, `${id}: ${n} rolls vs ${prev} with the tier below`);
      // Speed is a share of the base pace (GATHER_SPEED and the skill's unlocks).
      const want = 600 * GATHER_SPEED * TOOL_TIERS[i].speed / 100;
      assert.ok(Math.abs(n - base - want) <= 3, `${id}: ${n - base} extra rolls, expected about ${want}`);
      prev = n;
    });
  }
});

test('metal tools are smithed or fletched, and shops sell iron to adamant', () => {
  const smith = new Map(SMITH.map((r) => [r.result, r]));
  const fletch = new Map(FLETCH.map((r) => [r.result, r]));
  for (const K of TOOL_KINDS) {
    TOOL_TIERS.forEach((T, i) => {
      const id = toolId(K.tag, i);
      if (!i && !['axe', 'pickaxe'].includes(K.tag)) return;   // the tier-1 rod, harpoon and snare are bought
      if (['axe', 'pickaxe', 'harpoon', 'lobster_pot'].includes(K.tag)) {
        const r = smith.get(id);
        assert.ok(r, `${id} has a smithing recipe`);
        assert.equal(r.bar, `${T.metal}_bar`);
        const tier = resourceTier(T.level);
        assert.ok(r.level >= workshopLevel(tier) && r.level <= workshopLevel(tier + 5), `${id} at Smithing ${r.level}`);
        assert.ok(r.upgrade, `${id} stays out of Smith all`);
      } else {
        const r = fletch.get(id);
        assert.ok(r, `${id} has a fletching recipe`);
        assert.ok(r.inputs.some(([x]) => x === `${T.metal}_bar`), `${id} takes a ${T.metal} bar`);
        assert.ok(r.inputs.every(([x]) => ITEMS[x]), `${id}'s inputs are real items`);
        assert.equal(r.level, resourceLevel(resourceTier(T.level) + (K.tag === 'snare' ? 4 : 2)));
      }
    });
  }
  // The General Store sells every tool bronze to adamant, and no shop sells rune or finer.
  const general = new Set(SHOPS.general.stock.map((s) => s.id));
  for (const K of TOOL_KINDS) {
    for (let i = 0; i <= SHOP_TOOL_TIER; i++) assert.ok(general.has(toolId(K.tag, i)), `${toolId(K.tag, i)} in the General Store`);
    for (let i = SHOP_TOOL_TIER + 1; i < TOOL_TIERS.length; i++) {
      for (const [sid, shop] of Object.entries(SHOPS)) assert.ok(!shop.stock.some((s) => s.id === toolId(K.tag, i)), `${toolId(K.tag, i)} not sold at ${sid}`);
    }
  }
  // "Smith all" and "Fletch all" never spend bars on tools.
  const g = newGame();
  only(g, 'hammer', 'knife');
  setLevel(g, 'smithing', workshopLevel(20)); setLevel(g, 'fletching', resourceLevel(20));
  g.inventory.add('iron_bar', 4);
  const s = nextJob(g, 'smith');
  assert.ok(s && !ITEMS[s.recipe.result].tool, `Smith all made ${s?.recipe.result}`);
  g.inventory.add('oak_logs', 4);
  const j = nextJob(g, 'fletching');
  assert.ok(!j || !ITEMS[j.recipe.result].tool, `Fletch all made ${j?.recipe.result}`);
});

test('the skill guide lists each skill\'s tools, ticking the one in use', async () => {
  const g = newGame();
  only(g, 'bronze_axe', 'steel_axe');
  setLevel(g, 'woodcutting', ITEMS.steel_axe.toolLevel);
  const rows = toolLadder(g, 'woodcutting');
  assert.equal(rows.length, 13);
  assert.deepEqual(rows.filter((r) => r.inUse).map((r) => r.id), ['steel_axe']);
  assert.equal(toolLadder(g, 'fishing').length, 52, 'rods, harpoons, nets and lobster pots');
  assert.equal(toolLadder(g, 'cooking').length, 0);
  const { toolLadderHTML } = await import('../src/ui/skillguideui.js');
  const html = toolLadderHTML(g, 'woodcutting');
  assert.match(html, /data-item="steel_axe"[^]*?&#10003; [^]*?\(in use\)/);
  assert.match(html, /\+100% speed, \+10% double yield, \+60% rare finds/);
  assert.match(html, /\+112% speed, \+12% double yield, \+65% rare finds/);
  assert.equal(toolLadderHTML(g, 'cooking'), '');
});

test('upgraded nets and lobster pots are picked independently and catch their fish', () => {
  const g = newGame();
  only(g, 'rune_net', 'steel_net', 'mithril_lobster_pot', 'iron_lobster_pot', 'soft_grub_lure');
  // The live waters are all rod-and-tackle since #1083. The old single-catch
  // net and pot spots are kept as templates (fishingWaters.js selectCatches):
  // fish one where the world would stand it.
  const spot = (id) => {
    const near = g.world.objects.find((o) => o.def.type === 'fishing');
    return { objId: id, def: OBJECTS[id], x: near.x, y: near.y };
  };
  const netSpot = spot('salmon_spot');
  const cageSpot = spot('fishing_cage');
  assert.equal(netSpot.def.tool, 'net');
  assert.equal(cageSpot.def.tool, 'lobster_pot');
  setLevel(g, 'fishing', resourceLevel(40));
  assert.equal(bestTool(g, 'net'), 'steel_net');
  assert.equal(bestTool(g, 'lobster_pot'), 'iron_lobster_pot');
  assert.equal(resolveFish(g, { obj: netSpot }), true);
  assert.equal(resolveFish(g, { obj: cageSpot }), true);
  assert.ok(g.inventory.count('raw_salmon') && g.inventory.count('raw_lobster'));
  setLevel(g, 'fishing', ITEMS.rune_net.toolLevel);
  assert.equal(bestTool(g, 'net'), 'rune_net');
  assert.equal(bestTool(g, 'lobster_pot'), 'mithril_lobster_pot');
});

test('tiered tools use painted stickers and are held like the tier-1 tool', async () => {
  const { itemIconSVG, itemArtSrc } = await import('../src/render/icons.js');
  const { propPoint } = await import('../src/render/heroanim.js');
  const { existsSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  for (const K of TOOL_KINDS) {
    for (const id of toolIds(K.tag).slice(1)) {
      // Every tier has its own painting: since the December art pack (ART-DEC3)
      // the Empyrean tools no longer borrow a tinted Eternal sticker.
      assert.equal(itemArtSrc(id).split('?')[0], `assets/icons/item-${id}.webp`, id);
      assert.ok(existsSync(fileURLToPath(new URL(`../assets/icons/item-${id}.webp`, import.meta.url))), `item-${id}.webp`);
      assert.ok(!itemIconSVG(id, 24).includes('filter:'), `${id} shows its tier in its own painting, not a tint`);
      // Held just like the tier-1 tool.
      assert.deepEqual(propPoint(id, 0.5, 0.5, 0), propPoint(K.base, 0.5, 0.5, 0), `${id} held like ${K.base}`);
    }
  }
});

test('old saves load untouched, and a save with tiered tools round-trips', () => {
  const g = newGame();
  only(g, 'bronze_axe', 'bronze_pickaxe', 'fishing_rod', 'hunting_snare');
  setLevel(g, 'woodcutting', ITEMS.steel_axe.toolLevel);
  saveGame(g);
  // A save from before the tiers holds only the tier-1 tools, and the save
  // format is unchanged (no new fields), so it loads as it always did.
  const g2 = new Game(); g2.start(); assert.ok(loadGame(g2), 'loads');
  assert.equal(bestTool(g2, 'axe'), 'bronze_axe');
  assert.ok(g2.hasTool('snare') && g2.hasTool('rod') && g2.hasTool('pickaxe'));
  // Now with an iron axe wielded and a steel one in the bag.
  only(g2, 'steel_axe');
  g2.equipment.slots.weapon = 'iron_axe';
  saveGame(g2);
  const g3 = new Game(); g3.start(); assert.ok(loadGame(g3));
  assert.equal(g3.equipment.get('weapon'), 'iron_axe');
  assert.equal(bestTool(g3, 'axe'), 'steel_axe');
});
