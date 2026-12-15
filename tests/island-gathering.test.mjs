import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { ISLAND_GATHERING } from '../src/data/islandGathering.js';
import { ITEMS } from '../src/data/items.js';
import { OBJECTS } from '../src/data/objects.js';
import { CRAFT } from '../src/data/crafting.js';
import { resourceLevel, workshopLevel } from '../src/data/resourcelevels.js';
import { itemCategory } from '../src/game/inventory.js';
import { materialKind } from '../src/game/materials.js';
import { allRecipes, gatherSources } from '../src/game/skillguide.js';
import { itemArtSrc } from '../src/render/icons.js';
import { worldArt } from '../src/render/sprites.js';

test('each island wood and stone leads from a guaranteed harvest to a matching souvenir', () => {
  const sources = new Map(gatherSources().map(s => [s.key, s]));
  const crafts = new Map(allRecipes().filter(r => r.kind === 'craft').map(r => [r.output.id, r]));
  for (const { tier, tree, rock, logs, stone, result } of ISLAND_GATHERING) {
    for (const [key, id, skill, tool, kind] of [
      [tree, logs, 'woodcutting', 'axe', 'log'], [rock, stone, 'mining', 'pickaxe', 'gem'],
    ]) {
      const source = sources.get(key);
      assert.equal(OBJECTS[key].gives, id);
      assert.equal(source.skill, skill);
      assert.equal(source.tool, tool);
      assert.equal(source.level, resourceLevel(tier));
      assert.ok(source.xp > 0 && source.respawn > 0, key);
      assert.ok(source.gives.some(g => g.id === id && g.chance === 1), id);
      assert.equal(itemCategory(id), 'materials');
      assert.equal(materialKind(id), kind);
    }
    assert.equal(ITEMS[logs].firemaking, resourceLevel(tier));
    assert.ok(ITEMS[logs].fmXp > 0);
    if (ITEMS[logs].ash) assert.equal(materialKind(ITEMS[logs].ash), 'ash');

    const craft = crafts.get(result);
    assert.equal(CRAFT.filter(r => r.result === result).length, 1);
    assert.equal(craft.level, workshopLevel(tier));
    assert.equal(craft.tool, 'chisel');
    assert.deepEqual(craft.inputs, [{ id: logs, qty: 2 }, { id: stone, qty: 1 }]);
    assert.ok(ITEMS[result].islandSouvenir && ITEMS[result].stackable && craft.xp > 0);
    assert.ok(ITEMS[result].value > 2 * ITEMS[logs].value + ITEMS[stone].value);
  }
});

test('the island gathering set uses a different illustration for every harvest, stump and item', () => {
  const registry = worldArt(), seen = new Map();
  function unique(file) {
    const bytes = readFileSync(new URL('../assets/' + file + '.webp', import.meta.url));
    const digest = createHash('sha256').update(bytes).digest('hex');
    assert.ok(!seen.has(digest), `${file} duplicates ${seen.get(digest)}`);
    seen.set(digest, file);
  }
  for (const { tree, rock, logs, stone, result } of ISLAND_GATHERING) {
    for (const key of [`tree-${tree}`, `stump-${tree}`, `rock-${rock}`]) {
      assert.ok(registry.has(key), key);
      unique('world/' + key);
    }
    for (const id of [logs, stone, result]) {
      assert.equal(itemArtSrc(id).split('?')[0], `assets/icons/item-${id}.webp`);
      unique('icons/item-' + id);
    }
  }
});
