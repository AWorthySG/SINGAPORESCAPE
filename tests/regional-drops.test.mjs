import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { monsterAtLevel } from '../src/data/npcs.js';
import { itemEntry, itemSources, warmDropIndex } from '../src/game/skillguide.js';
import { nearestSource } from '../src/game/encyclopedia.js';
import { itemWhere } from '../src/game/lookup.js';
import { handleItemSourceAction, itemPageHTML } from '../src/ui/skillguideui.js';

// Give the distant pack a guaranteed test drop. Both packs have the same
// species ID, and one creature has crossed the boundary to chase the player.
function twoHomes() {
  const near = monsterAtLevel('goblin', 5, 'Bukit Timah');
  const far = monsterAtLevel('goblin', 250, 'Gardens by the Bay');
  const high = { ...far, alwaysDrop: [...far.alwaysDrop, { id: 'codex_quill' }] };
  const spawn = (def, spawnX) => ({ npcId: 'goblin', def, spawnX, spawnY: 1, x: 2, y: 1 });
  return {
    player: { x: 1, y: 1 }, fightLevel: () => 250, jobClass: 'monk',
    world: { zoneAt: x => ({ name: x < 10 ? near.zone : high.zone }) },
    npcs: [spawn(near, 2), spawn(high, 31), spawn(high, 20)],
    regionalMonsters: new Map([near, high].map(d => [d.zone, new Map([['goblin', d]])])),
  };
}

test('drop warmup, item pages and search use one table per regional population', () => {
  const g = twoHomes();
  assert.equal(warmDropIndex(() => false, g), false);
  const drops = id => itemSources(id, g).filter(s => s.npcId === 'goblin');
  assert.deepEqual(drops('codex_quill').map(s => [s.region, s.level, s.chance]), [['Gardens by the Bay', 250, 1]]);
  assert.equal(warmDropIndex(() => assert.fail('index already complete'), g), true);
  assert.match(itemWhere('codex_quill', g), /Goblin \(lvl 250\) · Gardens by the Bay/);
  const html = itemPageHTML(g, 'codex_quill');
  assert.match(html, /lvl 250 · Gardens by the Bay/);
  for (const action of ['npc', 'npcmap']) assert.ok(html.includes('data-' + action + '="goblin" data-label="Goblin" data-region="Gardens by the Bay"'));
  assert.deepEqual(drops('champion_granite_amulet').map(s => s.level), [250]);
  const converted = itemEntry('dragon_knuckles', g).sources.filter(s => s.npcId === 'goblin');
  assert.deepEqual(converted.map(s => [s.region, s.level]), [['Gardens by the Bay', 250]]);
  assert.ok(converted[0].convertedFrom);
  assert.ok(!itemSources('codex_quill').some(s => s.npcId === 'goblin'), 'the catalogue remains separate');
  g.regionalMonsters = new Map([['Bukit Timah', g.regionalMonsters.get('Bukit Timah')]]);
  assert.deepEqual(drops('codex_quill'), [], 'a changed island has a fresh index');
});

test('item Go and Map use an eligible home even with a much closer pack of the same species', () => {
  const game = twoHomes();
  assert.equal(nearestSource(game, 'codex_quill').x, 20);
  game.fightLevel = () => 5;
  assert.equal(nearestSource(game, 'codex_quill'), null);
  assert.equal(nearestSource(game, 'codex_quill', { includeLocked: true }).x, 20);
  const destinations = [];
  game.travelToTile = p => !!destinations.push(p.x);
  const ui = { game, openWorldMap: p => destinations.push(p.x) };
  for (const action of ['npc', 'npcmap']) {
    handleItemSourceAction(ui, { [action]: 'goblin', region: 'Gardens by the Bay' });
    handleItemSourceAction(ui, { [action]: 'goblin', region: 'Unknown' });
  }
  assert.deepEqual(destinations, [20, 20], 'no fallback to a pack without this drop');
});
