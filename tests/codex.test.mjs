// The Monster Codex (src/game/codex.js, src/ui/codexui.js): it lists every
// monster and boss, hides an entry's details until the first kill, shows the
// same scaled numbers the game puts on screen, and its pages render headlessly.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { clearSave } from '../src/game/save.js';
import { ALL_MONSTER_IDS, ALL_BOSS_IDS, getNpc, hpScaleFor } from '../src/data/npcs.js';
import { BOSS_ABILITIES } from '../src/data/bossAbilities.js';
import { EXPANDED_SIGS, SIGNATURE_CLASS, SIGNATURE_DROP_CHANCE } from '../src/data/bossWeapons.js';
import { encounterSignatureDrops, fieldBossId } from '../src/data/fieldEncounters.js';
import { CHAMPION_GEAR_DROP_CHANCE, championGearFor } from '../src/data/championGear.js';
import { getItem } from '../src/data/items.js';
import { CHAMPION_HP_MULT, normalMonsterDef } from '../src/game/npc.js';
import { regionalMonster } from '../src/game/regionalLevels.js';
import { trainingBand } from '../src/data/trainingBands.js';
import { regionInfo } from '../src/game/regioninfo.js';
import { regionPageHTML } from '../src/ui/regionui.js';
import { lookupSub } from '../src/game/lookup.js';
import {
  CODEX_IDS, codexList, codexEntry, codexProgress, codexRegions, codexRegion, codexHabitats, isDiscovered, discoveredCount, dropChances, nearestSpawn, chanceText,
} from '../src/game/codex.js';
import { codexListHTML, codexListPage, codexRowHTML, codexEntryHTML, codexProgressHTML, defaultCodexState, monsterAtScreen, PAGE_SIZE } from '../src/ui/codexui.js';

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
let shared = null;
function freshGame() {
  if (!shared) {
    globalThis.localStorage = fakeStorage();
    clearSave();
    shared = new Game();
    shared.start();
  }
  shared.kills = {};
  return shared;
}

test('the codex lists every monster and boss, each once', () => {
  const game = freshGame();
  const all = new Set([...ALL_MONSTER_IDS, ...ALL_BOSS_IDS]);
  assert.equal(CODEX_IDS.length, all.size);
  for (const id of all) assert.ok(CODEX_IDS.includes(id), `${id} is in the codex`);
  // With no filters (Seen and unseen) the list holds them all, sorted by level.
  const ids = codexList(game, { ...defaultCodexState(), disc: 'all' });
  assert.equal(ids.length, all.size);
  for (let i = 1; i < ids.length; i++) assert.ok(regionalMonster(game, ids[i - 1]).level <= regionalMonster(game, ids[i]).level, 'sorted by level');
  // Every creature has somewhere it lives, and every region it names is listed.
  const regions = new Set(codexRegions(game));
  for (const id of ids) {
    const e = codexEntry(game, id);
    assert.ok(e.zones.length > 0, `${id} lives somewhere`);
    for (const z of e.zones) assert.ok(regions.has(z), `${z} is a codex region`);
  }
});

test('filters and sorts narrow the list', () => {
  const game = freshGame();
  game.kills = { chicken: 3, goblin: 7 };
  const bosses = codexList(game, { type: 'boss' });
  assert.equal(bosses.length, ALL_BOSS_IDS.length);
  assert.ok(bosses.every((id) => getNpc(id).boss));
  const champions = { type: 'champion' };
  assert.ok(codexList(game, champions).every((id) => !getNpc(id).boss && regionalMonster(game, id, codexRegion(game, id, champions)).level >= 3));
  assert.deepEqual(new Set(codexList(game, { disc: 'seen' })), new Set(['chicken', 'goblin']));
  assert.equal(codexList(game, { disc: 'unseen' }).length, CODEX_IDS.length - 2);
  assert.deepEqual(codexList(game, { disc: 'seen', sort: 'kills' }), ['goblin', 'chicken']);
  const band = { minLevel: 50, maxLevel: 120 };
  const mid = codexList(game, band).map(id => regionalMonster(game, id, codexRegion(game, id, band)).level);
  assert.ok(mid.length > 0 && mid.every((level, i) => level >= 50 && level <= 120 && (!i || level >= mid[i - 1])));
  assert.ok(codexList(game, { race: 'undead' }).length > 0);
  const region = codexRegions(game)[0];
  assert.ok(codexList(game, { region }).every((id) => codexEntry(game, id).zones.includes(region)));
  assert.ok(codexList(game, { search: 'chick' }).includes('chicken'));
  const names = codexList(game, { sort: 'name' }).map((id) => getNpc(id).name);
  assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b)));
});

test('a shared species uses the chosen habitat for its row, stats, loot, travel and Places page', () => {
  const game = freshGame();
  const homes = codexHabitats(game);
  const [id, regions] = [...homes].find(([id, zs]) => zs.length > 1 && !getNpc(id).boss &&
    regionalMonster(game, id, zs.at(-1)).level > regionalMonster(game, id, zs[0]).level);
  game.kills[id] = 1;
  const region = regions.at(-1), local = regionalMonster(game, id, region);
  const level = local.level, text = level.toLocaleString('en-GB');
  const filter = { minLevel: level, maxLevel: level };
  assert.equal(codexEntry(game, id).region, regions[0]);
  const progress = codexProgress(game);
  assert.equal(progress.seen, 1);
  assert.deepEqual(new Set(progress.regions.filter(r => r.seen).map(r => r.name)), new Set(regions));
  assert.ok(lookupSub(game, { kind: 'monster', id }).includes(regions[0]));
  assert.ok(codexList(game, filter).includes(id));
  assert.ok(!codexList(game, { ...filter, region: regions[0] }).includes(id));
  assert.ok(codexListHTML(game, { ...filter, region, shown: CODEX_IDS.length }).includes(`Lvl ${text} · ${region}`));
  const e = codexEntry(game, id, region);
  assert.equal(e.level, level);
  assert.equal(e.life, normalMonsterDef(local, true).maxHp);
  assert.deepEqual(e.drops, dropChances(local, game.jobClass));
  assert.ok(codexEntryHTML(game, id, region).includes(`value="${region}" selected>Lvl ${text}`));
  const spot = nearestSpawn(game, id, { region });
  assert.equal(game.world.zoneAt(spot.x, spot.y).name, region);
  assert.equal(game.npcs.find(n => n.npcId === id && n.spawnX === spot.x && n.spawnY === spot.y).def.level, level);
  const page = regionInfo(game, region);
  assert.equal(page.band, trainingBand(page.zone).label);
  assert.ok(regionPageHTML(game, region).includes(`data-monster="${id}" data-habitat="${region}">${local.name} <small>${text}</small>`));
});

test('a named quest foe and a guardian never become new Codex homes or Go targets', () => {
  const game = {
    player: { x: 0, y: 0 },
    world: { zoneAt: x => ({ name: x < 10 ? 'Kampong Glam' : 'Bukit Timah' }) },
    npcs: [
      { npcId: 'goblin', x: 1, y: 0, rqFoe: 'rq_chinatown' },
      { npcId: 'goblin', x: 2, y: 0, loreGuard: 'Kampong Glam' },
      { npcId: 'goblin', x: 10, y: 0 },
    ],
  };
  assert.deepEqual(codexHabitats(game).get('goblin'), ['Bukit Timah']);
  assert.equal(nearestSpawn(game, 'goblin').x, 10);
});

test('undiscovered entries hide drops and stats; a kill discovers them', () => {
  const game = freshGame();
  const before = codexEntry(game, 'goblin');
  assert.equal(before.discovered, false);
  assert.equal(before.drops, undefined, 'no drops before the first kill');
  assert.equal(before.life, undefined, 'no stats before the first kill');
  assert.ok(before.level > 0 && before.zones.length > 0, 'level and region still show');
  const html = codexEntryHTML(game, 'goblin');
  assert.ok(html.includes('???'), 'the name is hidden');
  assert.ok(!html.includes('cx-drops'), 'no drop list');
  assert.ok(html.includes('cx-silhouette') || html.includes('cx-noart'), 'shown as a silhouette');
  assert.ok(!codexListHTML(game, { ...defaultCodexState(), disc: 'all', search: 'goblin' }).includes('>Goblin<'), 'the list hides the name too');

  // Kill one the game's own way.
  const npc = game.npcs.find((n) => n.npcId === 'goblin' && n.alive);
  assert.ok(npc, 'a goblin lives in the world');
  game.killNpc(npc);
  assert.ok(isDiscovered(game, 'goblin'), 'the kill discovers it');
  const after = codexEntry(game, 'goblin');
  assert.equal(after.discovered, true);
  assert.ok(after.drops.length > 0, 'drops show after a kill');
  assert.ok(codexEntryHTML(game, 'goblin').includes('Goblin'));
  assert.equal(discoveredCount(game), 1);
  assert.equal(codexProgress(game).seen, 1);
});

test('a boss shows what it drops before the first kill; its name, stats and matchups still wait', () => {
  const game = freshGame();
  const boss = ALL_BOSS_IDS.find((id) => SIGNATURE_CLASS[id] && !game.kills?.[id]);
  const e = codexEntry(game, boss);
  assert.equal(e.discovered, false);
  assert.ok(e.drops.length > 0, 'its drop table');
  assert.ok(e.signature, 'its signature weapon');
  assert.equal(e.life, undefined, 'no stats yet');
  assert.equal(e.strongWeapons, undefined, 'no matchups yet');
  const html = codexEntryHTML(game, boss);
  assert.ok(html.includes('???'), 'the name is still hidden');
  assert.ok(html.includes('cx-drops'), 'the drop list shows');
  assert.ok(html.includes(getItem(e.signature.item).name), 'the signature weapon shows');
  assert.ok(e.drops.every((dr) => html.includes(`data-ency="item:${dr.id}"`)), 'every drop is listed');
  assert.ok(html.includes('Defeat it to reveal its stats and matchups.'));
  assert.ok(!html.includes('cx-stats'), 'no stats block');
  // An ordinary monster still keeps its drops for the first kill.
  const goblin = codexEntryHTML(game, 'goblin');
  assert.ok(!goblin.includes('cx-drops') && goblin.includes('stats, matchups and drops'));
});

test('the creature portrait uses its habitat painting while undiscovered creatures stay silhouettes', () => {
  const game = freshGame();
  const id = 'chicken';
  assert.ok(codexEntry(game, id).zones.includes('Kampong Glam'));
  const hidden = codexEntryHTML(game, id);
  assert.match(hidden, /class="cx-habitat-scene" src="assets\/places\/kampong-glam\.webp" alt=""/);
  assert.match(hidden, /cx-silhouette/);
  game.kills[id] = 1;
  const discovered = codexEntryHTML(game, id);
  assert.match(discovered, /class="cx-art"/);
  assert.doesNotMatch(discovered, /cx-silhouette/);
});

test('stats shown match the definition, in the scaled numbers the game uses', () => {
  const game = freshGame();
  const big = CODEX_IDS.find((id) => !getNpc(id).boss && regionalMonster(game, id).level > 500);
  const boss = ALL_BOSS_IDS.find((id) => BOSS_ABILITIES[id] && SIGNATURE_CLASS[id]);
  for (const id of ['chicken', big, boss]) {
    game.kills[id] = 1;
    const base = regionalMonster(game, id), d = normalMonsterDef(base, true), e = codexEntry(game, id);
    assert.equal(e.life, d.maxHp, `${id} life is the on-screen life`);
    if (id === big) assert.equal(e.championLife, Math.round(base.maxHp * CHAMPION_HP_MULT));
    assert.equal(e.attack, d.attack);
    assert.equal(e.defence, d.defence);
    assert.equal(e.maxHit, d.maxHit);
    assert.equal(e.aggressive, !!d.aggressive);
    assert.equal(e.numberScale, d.hpScale > 1 ? Math.round(d.hpScale * 10) / 10 : 1);
    const html = codexEntryHTML(game, id);
    assert.ok(html.includes(d.maxHp.toLocaleString('en-GB')) || html.includes(String(d.maxHp)), `${id} page shows its life`);
  }
  const huge = regionalMonster(game, big);
  assert.ok(huge.hpScale > 1 && Math.abs(huge.hpScale - hpScaleFor(huge.level)) < 1e-9);
  assert.ok(codexEntryHTML(game, big).includes('Numbers ×1/'), 'a big monster says its numbers are scaled');
  // A boss shows its signature weapon, move and ground attacks.
  const e = codexEntry(game, boss);
  const [primary] = encounterSignatureDrops(boss);
  assert.equal(e.signature.item, primary.id);
  assert.equal(e.ability.name, BOSS_ABILITIES[boss].name);
  assert.equal(e.ability.hazards.length, BOSS_ABILITIES[boss].hazards.length);
  const html = codexEntryHTML(game, boss);
  assert.ok(html.includes(getItem(primary.id).name) && html.includes(BOSS_ABILITIES[boss].name));
  // Drop chances are sensible: between 0 and 1, always-drops at 1.
  for (const dr of dropChances(getNpc(boss))) assert.ok(dr.chance > 0 && dr.chance <= 1);
  assert.equal(chanceText(1), 'Always');
  assert.equal(chanceText(0.1), '1 in 10');
  assert.doesNotMatch(chanceText(0.9995), /Always|100%/);
  assert.match(chanceText(1 / 2000000).replaceAll(',', ''), /2000000/);
});

test('the codex pages render headlessly, a page of rows at a time', () => {
  const game = freshGame();
  game.kills = { chicken: 2 };
  const st = { ...defaultCodexState(), disc: 'all' };   // the silhouettes too (it opens on the Seen ones)
  const list = codexListHTML(game, st);
  assert.equal((list.match(/class="cx-row[ "]/g) || []).length, PAGE_SIZE, 'only one page of rows');
  assert.ok(list.includes('cx-more'), 'with a Show more button');
  const ids = codexList(game, st);
  const next = codexListPage(game, ids, PAGE_SIZE);
  assert.deepEqual([...next.html.matchAll(/data-id="([^"]+)"/g)].map((m) => m[1]), ids.slice(PAGE_SIZE, PAGE_SIZE * 2), 'only the next page is appended');
  const cold = codexListPage(game, ids, PAGE_SIZE, PAGE_SIZE, true);
  assert.deepEqual([...cold.html.matchAll(/data-id="([^"]+)"/g)].map((m) => m[1]), ids.slice(PAGE_SIZE, PAGE_SIZE * 2));
  assert.equal((cold.html.match(/data-row-art/g) || []).length, PAGE_SIZE);
  assert.doesNotMatch(cold.html, /<img|<svg/, 'the scroll viewport asks for the portraits later');
  const last = codexListPage(game, ids, ids.length - 1);
  assert.equal(last.more, '', 'there is no Show more after the last row');
  assert.ok(codexListHTML(game, { ...st, shown: PAGE_SIZE * 2 }).match(/class="cx-row[ "]/g).length === PAGE_SIZE * 2);
  assert.ok(codexProgressHTML(game).includes(`1 / ${CODEX_IDS.length.toLocaleString('en-US')}`));
  for (const id of CODEX_IDS) assert.doesNotThrow(() => codexEntryHTML(game, id), id);
  // The Go button has somewhere to go.
  const spot = nearestSpawn(game, 'chicken');
  assert.ok(spot && Number.isFinite(spot.x) && Number.isFinite(spot.y));
  // Right-clicking finds the monster drawn under the pointer.
  const n = game.npcs.find((m) => m.npcId === 'chicken' && m.alive);
  const cam = { screenToWorld: (sx, sy) => ({ x: sx, y: sy }) };
  const hit = monsterAtScreen({ camera: cam, npcs: [n] }, (n.x + 0.5) * 32, (n.y + 0.5) * 32 - 10, 32);
  assert.equal(hit, n);
  assert.equal(monsterAtScreen({ camera: cam, npcs: [n] }, (n.x + 6) * 32, n.y * 32, 32), null);
});

test('the transparent Drowned Admiral thumbnail loads lazily as an undiscovered silhouette', () => {
  const row = codexRowHTML(freshGame(), 'drowned_admiral');
  assert.match(row, /<img class="cx-thumb cx-silhouette"[^>]*src="assets\/creatures\/bosses\/drowned_admiral\.webp\?v=\d+"/);
  assert.doesNotMatch(row, /data-cutout-src|cx-lazy-thumb/);
  assert.match(row, /alt="Unknown creature" loading="lazy"/);
});

test('discovered monsters show one conditional champion roll and compare every style reward', () => {
  const game = freshGame();
  const id = 'goblin', def = regionalMonster(game, id);
  assert.equal(codexEntry(game, id).championDrops, undefined);
  assert.doesNotMatch(codexEntryHTML(game, id), /Champion gear/);
  game.kills[id] = 1;
  game.kills.chicken = 1;
  const e = codexEntry(game, id);
  assert.deepEqual(e.championDrops.map((d) => d.id), championGearFor(def.level));
  assert.deepEqual(e.championDrops.map((d) => d.style), ['melee', 'ranged', 'magic']);
  assert.ok(e.championDrops.every((d) => d.chance === CHAMPION_GEAR_DROP_CHANCE && !e.drops.some((base) => base.id === d.id)));
  assert.deepEqual(codexEntry(game, 'chicken').championDrops, []);
  const html = codexEntryHTML(game, id);
  assert.match(html, /Each world champion has a 3\.8% chance to drop one piece for your current combat style/);
  assert.match(html, /Melee or Dance/);
  for (const d of e.championDrops) assert.ok(html.includes(`data-gear-compare="${d.id}"`), `${d.id} can be compared`);
});

test('the new signature weapons have the same Codex chance and comparison as the original drops', () => {
  const game = freshGame();
  for (const { id, classId } of EXPANDED_SIGS) {
    const boss = ALL_BOSS_IDS.find((npcId) => encounterSignatureDrops(npcId).some((s) => s.id === id));
    assert.ok(boss, `${id} has a boss source`);
    game.kills[boss] = 1;
    const e = codexEntry(game, boss);
    const match = [e.signature, ...e.ascended].find((drop) => drop.item === id);
    assert.equal(match?.classId, classId);
    assert.equal(match?.chance, SIGNATURE_DROP_CHANCE);
    assert.deepEqual(e.championDrops, []);
    const html = codexEntryHTML(game, boss);
    assert.ok(html.includes(`data-gear-compare="${id}"`), `${id} can be compared`);
    assert.match(html, /19% per boss loot payout/);
    assert.ok(!CODEX_IDS.includes(fieldBossId(boss)), 'retired lairs do not appear in the active Codex');
  }
});

test('codex milestones are achievements', () => {
  const game = freshGame();
  game.achievements = new Set();
  for (const id of CODEX_IDS.slice(0, 10)) game.kills[id] = 1;
  game.checkAchievements(true);
  assert.ok(game.achievements.has('codex_10'));
  assert.ok(!game.achievements.has('codex_50'));
});
