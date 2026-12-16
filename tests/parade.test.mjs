import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { PARADE_ROUTE, PARADE_PAGE, PARADE_LIGHTS, PARADE_TITLE } from '../src/data/parade.js';
import { CHRISTMAS_GIFTS } from '../src/data/christmas.js';
import { getNpc } from '../src/data/npcs.js';
import { Game } from '../src/game/game.js';
import { tradeParadeLight } from '../src/game/parade.js';
import { canInhabit } from '../src/game/habitats.js';
import { regionalMonster } from '../src/game/regionalLevels.js';
import { BOSS_PETS } from '../src/game/pets.js';
import { BOSS_FINDER_IDS } from '../src/game/bossfinder.js';
import { nearestSpawn, codexEntry } from '../src/game/codex.js';
import { itemSources } from '../src/game/skillguide.js';
import { UI } from '../src/ui/ui.js';
import { compendiumArticleHTML } from '../src/ui/compendiumui.js';
import { searchArticles } from '../src/data/compendium.js';
import { itemArtSrc } from '../src/render/icons.js';
import { portraitFor, bossPortraitSrc, rigKind } from '../src/render/sprites.js';
import { CREATURE_RIGS } from '../src/render/creatureRigs.js';

for (const layout of ['singapore', 'legacy']) test('all parade guests have a reachable permanent home on ' + layout, () => {
  const game = new Game({ layout });
  const { world } = game;
  assert.equal(PARADE_ROUTE.length, 28);
  assert.equal(PARADE_ROUTE.filter(h => h.boss).length, 4);
  const issues = [];
  for (const { id, zone, boss, light } of PARADE_ROUTE) {
    const guests = game.npcs.filter(n => n.npcId === id);
    if (guests.length !== 1) { issues.push([id, guests.length]); continue; }
    const { spawnX: x, spawnY: y, def } = guests[0];
    if (zone !== world.zoneAt(x, y)?.name || !canInhabit(world, id, x, y) || world.isBlocked(x, y)
        || !nearestSpawn(game, id, { region: zone })) issues.push([id, x, y]);
    assert.equal(regionalMonster(game, id, zone).level, def.level, id);
    // Ordinary loot tables are revealed after a first kill.
    if (!boss) game.kills[id] = 1;
    const entry = codexEntry(game, id);
    assert.ok(!def.aggressive && def.parade && def.dropTable.length, id);
    assert.ok(entry.drops.some(d => d.id === light && d.always && d.chance === 1 && d.min === 1 && d.max === 1), id);
    assert.ok(itemSources(light, game).some(d => d.npcId === id && d.chance === 1), id);
    if (boss) {
      assert.equal(def.trophyDrops.length, 2, id);
      for (const drop of def.trophyDrops) {
        assert.ok(entry.drops.some(d => d.id === drop.id && d.chance === drop.chance), drop.id);
      }
      assert.ok(BOSS_FINDER_IDS.includes(id) && BOSS_PETS[id] && entry.mechanic, id);
      assert.ok(def.ability.hazards.length >= 2 && def.ability.fx.length, id);
    } else assert.ok(def.groundMove.name && def.groundMove.pattern, id);
  }
  assert.deepEqual(issues, []);
});

test('each light drops, trades for wrapped gifts and stays on the tree after a reload', () => {
  const game = new Game();
  game.chooseClass('rogue');
  const bag = game.inventory;
  const redeemed = new Set();
  const loot = [];
  game._autoLoot = drops => loot.push(...drops);
  for (const { id, boss, light } of PARADE_ROUTE) {
    const npc = game.npcs.find(n => n.npcId === id);
    assert.ok(npc, id);
    const { cost, gifts } = PARADE_LIGHTS[light].parade;
    assert.equal(cost, boss ? 1 : 3);
    assert.equal(gifts.length, boss ? 2 : 1);
    loot.length = 0;
    game.rollDrops(npc, true);
    if (boss) game.rollDrops(npc, true, { bonusLoot: true });
    assert.deepEqual(loot.filter(d => d[0] === light).map(d => d[1]), [1], id);
    assert.ok(game.collection.has(PARADE_PAGE, { id: light }), id);
    bag.clear();
    if (cost > 1) bag.add(light, cost - 1);
    assert.equal(tradeParadeLight(game, light), false);
    assert.equal(bag.count(light), cost - 1);
    bag.add(light, 1);
    const index = bag.slots.findIndex(s => s?.id === light);
    assert.equal(tradeParadeLight(game, light, index + 1), false);
    UI.prototype._invDefault.call({ game }, index);
    assert.equal(bag.count(light), 0);
    assert.equal(tradeParadeLight(game, light, index), false);
    for (const gift of gifts) {
      assert.ok(CHRISTMAS_GIFTS.has(gift));
      assert.ok(itemSources(gift, game).some(s => s.kind === 'paradeTrade' && s.from === light && s.qty === cost));
      assert.equal(bag.count(gift), 1);
      if (!boss) redeemed.add(gift);
    }
  }
  assert.equal(redeemed.size, 24);
  const saved = JSON.parse(JSON.stringify(game.collection.serialize()));
  game.collection.load(null);
  game.collection.load(saved);
  assert.deepEqual(game.collection.progress(PARADE_PAGE), { got: 28, total: 28 });
  assert.ok(game.collection.titles().some(t => t.title === PARADE_TITLE));
  bag.add('parade_light_mint', 3);
  const html = compendiumArticleHTML(PARADE_PAGE, null, game);
  assert.ok(html.includes('data-trade-light="parade_mint"'));
  assert.match(html, /28 \/ 28/);
  assert.ok(html.includes(PARADE_TITLE));
  for (const hunt of PARADE_ROUTE) {
    assert.ok(html.includes(`data-bulb="${hunt.id}" class="lit"`));
    assert.ok(html.includes(`data-ency="monster:${hunt.id}"`));
    assert.ok(searchArticles(hunt.name).some(hit => hit.article.id === PARADE_PAGE));
  }
});

test('each guest and light has independent artwork and all four bosses have moving joints', () => {
  const images = new Set();
  function painted(src, path, size) {
    assert.equal(src?.split('?')[0], path);
    const data = readFileSync(new URL('../' + path, import.meta.url));
    // Lossless, or (the unified monster art of #1186) lossy WebP with an alpha channel.
    const kind = data.toString('ascii', 12, 16);
    assert.ok(kind === 'VP8L' || (kind === 'VP8X' && data[20] & 0x10), path);
    const wh = data.readUInt32LE(21);
    assert.deepEqual(kind === 'VP8X' ? [1 + data.readUIntLE(24, 3), 1 + data.readUIntLE(27, 3)]
      : [1 + (wh & 0x3fff), 1 + ((wh >> 14) & 0x3fff)], [size, size], path);
    const hash = createHash('sha256').update(data).digest('hex');
    assert.ok(!images.has(hash), path);
    images.add(hash);
  }
  for (const { id, light, boss } of PARADE_ROUTE) {
    painted(itemArtSrc(light), 'assets/icons/item-' + light + '.webp', 160);
    // #1186 unified every monster species painting at 256px; bosses keep their 640px canvas.
    painted(portraitFor(id, getNpc(id))?.src, 'assets/creatures/' + (boss ? 'bosses/' : 'species/') + id + '.webp', boss ? 640 : 256);
    if (!boss) continue;
    painted(bossPortraitSrc(id), 'assets/creatures/boss-portraits/' + id + '.webp', 200);
    const rig = CREATURE_RIGS[id];
    assert.equal(rigKind(id), 'boss');
    assert.ok(rig.order.includes('base') && rig.order.includes('head'));
    assert.equal(rig.parts.head.alt, 'head_roar');
    const roar = 'assets/creatures/bosses/rig/' + id + '_head_roar.webp';
    painted(roar, roar, 640);
    let moving = 0;
    for (const part of rig.order) {
      const { piv, swing } = rig.parts[part];
      const path = 'assets/creatures/bosses/rig/' + id + '_' + part + '.webp';
      painted(path, path, 640);
      assert.ok(piv.every(v => v > 0 && v < 1), path);
      if (swing && Math.abs(swing(240, { attackK: -1 }) - swing(665, { attackK: .5, move: 1, walk: .8 })) > .001) moving++;
    }
    assert.ok(moving >= 2, id);
  }
});
