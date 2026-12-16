import assert from 'node:assert/strict';
import { test } from 'node:test';
import { OBJECTS } from '../src/data/objects.js';
import { gatherAccess } from '../src/game/gatheraccess.js';
import { bestTool } from '../src/game/tools.js';
import { resourceLevel } from '../src/data/resourcelevels.js';

function fixture(levels = {}) {
  const state = { worn: null, placed: null, blocked: new Set() };
  const game = {
    skills: { level: (skill) => levels[skill] ?? 1 },
    equipment: { get: (slot) => slot === 'weapon' ? state.worn : null },
    inventory: { slots: [], canAdd: (id, qty) => state.blocked.has(id) ? 0 : qty },
    world: { objectAt: () => state.placed },
    hasTool: (tag) => !!bestTool(game, tag),
  };
  return { game, state, access: () => gatherAccess(game) };
}

test('gather access checks levels and carried or wielded tools the player can use', () => {
  const { game, state, access } = fixture({ woodcutting: resourceLevel(15) });   // the oak's level
  assert.equal(access()(OBJECTS.yew_tree)?.level, resourceLevel(60));
  assert.equal(access()(OBJECTS.oak)?.tool, 'axe');
  game.inventory.slots.push({ id: 'starmetal_axe', qty: 1 });
  assert.match(access()(OBJECTS.oak)?.message, /to use your starmetal axe/);
  state.worn = 'bronze_axe';
  assert.equal(access()(OBJECTS.oak), null);
  assert.equal(access()(OBJECTS.copper_rock)?.tool, 'pickaxe');
  assert.equal(access()(OBJECTS.bird_snare)?.toolName, 'hunting snare');
  game.inventory.slots.push({ id: 'hunting_snare', qty: 1 });
  assert.equal(access()(OBJECTS.bird_snare), null);
});

test('gather access lets fishing use any eligible catch and checks the spot’s tool', () => {
  const { game, state, access } = fixture({ fishing: 8 });
  const fish = { type: 'fishing', tool: 'net', level: 40, catches: [
    { id: 'raw_lobster', level: 40 }, { id: 'raw_anchovy', level: 1 }, { id: 'raw_sardine', level: 5 },
  ] };
  game.inventory.slots.push({ id: 'fishing_rod', qty: 1 });
  assert.equal(access()(fish)?.tool, 'net');
  game.inventory.slots.push({ id: 'small_net', qty: 1 });
  state.blocked.add('raw_anchovy');
  assert.equal(access()(fish), null);
  state.blocked.add('raw_sardine');
  assert.equal(access()(fish)?.code, 'capacity');
  assert.equal(access()({ ...fish, catches: fish.catches.slice(0, 1) })?.level, 40);
});

test('gather access allows free dives and digs and respects their first catch level', () => {
  const { access } = fixture({ diving: 10, archaeology: 10 });
  const catchDef = { id: 'coins', level: 10 };
  assert.equal(access()({ type: 'dive', tool: 'divegear', catches: [catchDef] }), null);
  assert.equal(access()({ type: 'dig', tool: 'trowel', catches: [catchDef] }), null);
  assert.equal(access()({ type: 'dive', catches: [{ ...catchDef, level: 20 }, catchDef] })?.level, 20);
  assert.equal(access()({ type: 'dig', catches: [{ ...catchDef, level: 30 }, catchDef] })?.level, 30);
});

test('gather access distinguishes a renewing, full-output or removed gathering spot', () => {
  const { state, access } = fixture();
  const patch = { def: OBJECTS.mint_verge, x: 2, y: 2, depleted: true };
  state.placed = patch;
  assert.equal(access()(patch)?.code, 'depleted');
  assert.equal(access()(patch, { ignoreDepleted: true }), null);
  state.blocked.add(patch.def.fibre);
  assert.equal(access()(patch, { ignoreDepleted: true })?.code, 'capacity');
  state.placed = null;
  assert.equal(access()(patch, { ignoreDepleted: true })?.code, 'unavailable');
  assert.equal(access()(OBJECTS.stall_food), null);
  assert.equal(access()(OBJECTS.stall_market)?.level, resourceLevel(12));
});
