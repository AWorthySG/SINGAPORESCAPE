// Starter bosses (npcs.js STARTER_BOSSES): the lowest boss used to be level 81,
// so a new player had no fair boss fight. Six bosses from level 10 to 59 now sit
// round Kampong Glam and in the gentle regions. They are bosses like the rest
// (move, mechanic, lair, Codex page, Boss Finder card), wear their own BS-01
// paintings, leave every other boss's level alone,
// and a level-matched fighter beats each in a minute or few while a much lower
// one can't. Also: a tracked boss shows its real name, and the Codex's Go on a
// boss tracks it.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { clearSave } from '../src/game/save.js';
import { NPCS, ALL_BOSS_IDS, STARTER_BOSS_IDS, WILDLIFE_BOSS_IDS, WILDLIFE_MONSTER_IDS, STARTER_LIFE, starterLifeShare, getNpc, bossSiegeScale } from '../src/data/npcs.js';
import { getItem } from '../src/data/items.js';
import { BOSS_ABILITIES } from '../src/data/bossAbilities.js';
import { BOSS_MECHANICS } from '../src/data/bossMechanics.js';
import { sigDropsFor, sigIdFor, SIG_BOSSES } from '../src/data/bossWeapons.js';
import { buildWorld, STARTER_LAIR_GAP } from '../src/data/world.js';
import { OBJECTS } from '../src/data/objects.js';
import { BASE_STATIONS } from '../src/data/transport.js';
import { findPath } from '../src/engine/pathfinding.js';
import { bossArt, portraitFor } from '../src/render/sprites.js';
import { codexEntryHTML, codexGo } from '../src/ui/codexui.js';
import { bossLairs, bossFinderList, bestBossFor, bossDifficulty, trackInfo, BOSS_FINDER_IDS } from '../src/game/bossfinder.js';
import { bestBossHTML, bossTrackRows } from '../src/ui/bossfinderui.js';
import { bossFight } from '../tools/balance/bossfight.mjs';

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
let shared = null;
/** A brand-new player, as the game starts one. */
function freshGame() {
  if (!shared) {
    globalThis.localStorage = fakeStorage();
    clearSave();
    shared = new Game();
    shared.start();
    shared.chooseStartingStyle('melee');
  }
  const g = shared;
  g.kills = {};
  g.bossRecord = { beat: {}, lost: {} };
  delete g.fightLevel;
  delete g.travelToTile;
  g.bossTrack = null;
  g._worldBoss = null;
  for (const n of bossLairs(g)) if (!n.alive) n.respawn();
  return g;
}

const STARTERS = STARTER_BOSS_IDS.map((id) => [id, getNpc(id)]);
const world = buildWorld();

test('six starter bosses from level 10 to 59, proper bosses with gentle signature moves', () => {
  assert.equal(STARTER_BOSS_IDS.length, 6);
  const levels = STARTERS.map(([, d]) => d.level);
  assert.deepEqual(levels, [...levels].sort((a, b) => a - b), 'listed lowest first');
  assert.ok(levels[0] <= 12 && levels[levels.length - 1] < 81, `levels ${levels.join(', ')}`);
  for (let i = 1; i < levels.length; i++) assert.ok(levels[i] - levels[i - 1] >= 8, 'spread out, not bunched');
  assert.equal(getNpc('parade_marzipan').level, 12, 'the festival has its own starter encounter');
  const rest = ALL_BOSS_IDS.filter((id) => !getNpc(id).starter && !getNpc(id).fieldParent && getNpc(id).attackable);
  assert.equal(Math.min(...rest.map((id) => getNpc(id).level)), 81, 'the older bosses keep their levels');
  for (const [id, lvl] of [['goblin_warchief', 81], ['nian_beast', 194], ['jade_dragon', 9999]]) assert.equal(getNpc(id).level, lvl, `${id} keeps its level`);
  for (const [id, d] of STARTERS) {
    assert.ok(ALL_BOSS_IDS.includes(id) && BOSS_FINDER_IDS.includes(id), `${id} is in the boss lists`);
    assert.ok(d.boss && d.attackable && !d.fixed && d.starter && !d.aggressive, `${id} is a boss you choose to fight`);
    assert.equal(d.ladderLevel, d.level);
    assert.equal(d.siege, bossSiegeScale(d.level), 'its rewards follow the early bosses\' siege');
    assert.ok(d.armourType && d.examine.includes(`(level ${d.level})`), `${id} has an armour type and lore`);
    // A signature move: one simple idea, one or two ground patterns, nothing that pins you.
    const ab = BOSS_ABILITIES[id];
    assert.ok(ab && d.ability === ab && ab.name && ab.desc, `${id} has its own move`);
    assert.ok(ab.hazards.length >= 1 && ab.hazards.length <= 2, `${id} has one or two ground patterns`);
    assert.ok(ab.hazards.every((h) => ['blast', 'line', 'twin', 'cross', 'rain'].includes(h)), `${id}'s ground attacks are the easy ones`);
    assert.ok(!ab.fx.some((f) => ['root', 'pull', 'summon', 'enrage', 'reflect', 'stun'].includes(f.t)), `${id}'s move is gentle`);
    assert.ok(ab.fx.every((f) => f.t !== 'strike' || f.mul * (f.hits || 1) <= 1.4), `${id}'s move hits softly`);
    const m = BOSS_MECHANICS[id];
    assert.ok(m && m.name, `${id} has a mechanic`);
    if (m.type === 'adds') assert.ok(NPCS[m.id]?.attackable && NPCS[m.id].level < d.level, `${id}'s healers are small fry`);
    // Its own design is authored for it; what it drops are the designs that fit
    // its level, which the early starters share (#1133: early signatures stay
    // useful for the next few hunts), so its first drop may be another's.
    const [signature] = sigDropsFor(id);
    assert.ok(SIG_BOSSES.some((b) => b[0] === id));
    assert.equal(getItem(sigIdFor(id)).signature?.boss, id, `${id} has its own design`);
    assert.ok(signature, `${id} drops a signature`);
    assert.ok(STARTER_BOSS_IDS.includes(getItem(signature.id).signature?.boss), `${id} drops a starter's design`);
    assert.ok(Math.max(...Object.values(getItem(signature.id).equip.req)) <= d.tierLevel);
    for (const e of [...d.dropTable, ...d.alwaysDrop]) assert.doesNotThrow(() => getItem(e.id), `${id} drops a real item (${e.id})`);
    assert.ok(!d.dropTable.some((e) => e.id === 'runite_ore' || e.id === 'diamond'), `${id} keeps the big bosses' rich ore and gems for them`);
  }
  assert.equal(new Set(STARTERS.map(([, d]) => d.ability.name)).size, 6, 'six different moves');
  assert.equal(new Set(STARTERS.map(([id]) => BOSS_MECHANICS[id].type)).size, 3, 'a first taste of each mechanic');
  // Their life share eases up with level, and is a real cut.
  assert.ok(STARTER_LIFE.every(([, s]) => s > 0 && s < 1));
  assert.ok(starterLifeShare(10) < starterLifeShare(30) && starterLifeShare(30) < starterLifeShare(59));
});

test('each wears its own boss painting in the world and battle portrait', () => {
  const paintings = bossArt();
  for (const [id, d] of STARTERS) {
    assert.ok(paintings.has(id), `${id} has its own world painting`);
    const portrait = portraitFor(id, d);
    assert.equal(portrait.src.split('?')[0], `assets/creatures/bosses/${id}.webp`);
    assert.equal(portrait.tint, null, `${id} shows the painting's own colours`);
    assert.ok(d.scale >= 1.6, `${id} is drawn big, like a boss`);
  }
});

test('each has one lair near Kampong Glam or in a gentle region, reachable on foot from an MRT station', () => {
  const zoneAt = (x, y) => world.zones.find((z) => x >= z.x0 && x <= z.x1 && y >= z.y0 && y <= z.y1);
  const game = freshGame();
  for (const [id, d] of STARTERS) {
    const spawns = world.npcSpawns.filter((s) => s.npcId === id);
    assert.equal(spawns.length, 1, `${id} has one lair`);
    const s = spawns[0], z = zoneAt(s.x, s.y);
    assert.equal(z?.name, d.zone, `${id} is in ${d.zone}`);
    assert.ok(!z.wilderness, `${id} is out of the Wilderness`);
    assert.ok(!z.lo || z.lo <= 15, `${id}'s region is a gentle one (${z.name})`);
    assert.ok(Math.max(Math.abs(s.x - d.lair[0]), Math.abs(s.y - d.lair[1])) <= 3, `${id} sits by its planned lair`);
    // No beginner (or any) gathering spot beside it: someone chopping or fishing never works next to a boss.
    const node = world.objects.find((o) => OBJECTS[o.objId]?.skill && Math.max(Math.abs(o.x - s.x), Math.abs(o.y - s.y)) <= STARTER_LAIR_GAP);
    assert.ok(!node, `${id}'s lair is clear of gathering spots (${node?.objId} at ${node?.x},${node?.y})`);
    // The starting island's three are a short walk from town.
    if (!z.lo) assert.ok(Math.max(Math.abs(s.x - 58), Math.abs(s.y - 55)) <= 40, `${id} is near Kampong Glam`);
    // Walkable from the nearest station (the MRT reaches every region from the start).
    const st = BASE_STATIONS.slice().sort((a, b) => Math.max(Math.abs(a.x - s.x), Math.abs(a.y - s.y)) - Math.max(Math.abs(b.x - s.x), Math.abs(b.y - s.y)))[0];
    assert.ok(Math.max(Math.abs(st.x - s.x), Math.abs(st.y - s.y)) >= 9, `${id} keeps clear of the ${st.name} platform`);
    const path = findPath(game.pathCfg(), { x: st.x, y: st.y + 1 }, { x: s.x, y: s.y }, { reachAdjacent: true, maxNodes: 200000 });
    assert.ok(path.length > 0, `${id} can be walked to from ${st.name}`);
  }
  // In the live game: one lair each, alive, and the Boss Finder names its region.
  for (const [id, d] of STARTERS) {
    const lairs = bossLairs(game).filter((n) => n.npcId === id);
    assert.equal(lairs.length, 1);
    const e = bossFinderList(game).find((x) => x.id === id);
    assert.equal(e.region, d.zone);
    assert.equal(e.status.state, 'alive');
  }
});

test('the starter bosses leave the rest of the world where it was', () => {
  // Placed last, with no random draws: everything else keeps its spot.
  const later = new Set([...WILDLIFE_BOSS_IDS, ...WILDLIFE_MONSTER_IDS]);
  const beforeWildlife = world.npcSpawns.filter((s) => !later.has(s.npcId));
  assert.deepEqual(beforeWildlife.slice(-6).map((s) => s.npcId).sort(), [...STARTER_BOSS_IDS].sort(), 'appended before the later wildlife');
  const at = (id) => world.npcSpawns.filter((s) => s.npcId === id).map((s) => [s.x, s.y]);
  assert.deepEqual(at('boar_king'), [[56, 17], [186, 94]]);
  assert.deepEqual(at('ubin_stone_frog'), [[202, 65]]);
});

test('a level-matched fighter beats each starter boss in a minute or few; a much lower one can\'t', () => {
  // Real fights (tools/balance/bossfight.mjs): auto battle, the move, mechanic and
  // ground attacks live, a class's best gear at that level. One class per boss
  // keeps the test quick; tools/balance/bossfight.mjs measures the rest
  // (all six classes: 19-155 s at their level, 274 s at the slowest with plain gear).
  const matched = { jago_rooster_king: 'swordsman', datin_berang: 'archer', sergeant_ketam: 'wizard', kenyalang_ubin: 'rogue', biawak_besar: 'brawler', gagak_hawker_boss: 'priest' };
  const won = {};
  for (const [id, cls] of Object.entries(matched)) {
    const r = bossFight(cls, getNpc(id).level, id, { maxTicks: 600 });
    assert.ok(r.killed && !r.died, `${cls} at level ${getNpc(id).level} beats ${id}`);
    assert.ok(r.secs >= 15 && r.secs <= 240, `${cls} against ${id}: ${r.secs.toFixed(0)} s`);
    won[id] = r.secs;
  }
  // Compare each boss with the same class at about a third of its level. This
  // isolates the level gap from differences in class damage and abilities.
  for (const id of ['datin_berang', 'kenyalang_ubin', 'gagak_hawker_boss']) {
    const cls = matched[id];
    const L = Math.round(getNpc(id).level / 3);
    const r = bossFight(cls, L, id, { maxTicks: 600 });
    const easy = r.killed && !r.died && r.secs < 2 * won[id];
    assert.ok(!easy, `${cls} at level ${L} against ${id}: ${r.killed ? 'won' : 'lost'} in ${r.secs.toFixed(0)} s`);
  }
});

test('a new player\'s Boss Finder leads with a starter boss, a fair fight, and Go goes there', () => {
  const game = freshGame();
  const best = bestBossFor(game);
  assert.ok(best && best.fair, 'a fair boss for a brand-new player');
  assert.ok(STARTER_BOSS_IDS.includes(best.entry.id), `it is a starter boss (${best.entry.id})`);
  assert.notEqual(bossDifficulty(game, best.entry.id), 'hard');
  const html = bestBossHTML(game, best);
  assert.match(html, /Best for you now/);
  assert.match(html, new RegExp(`data-id="${best.entry.id}"`));
  // A level-matched fighter sees each starter boss as a good or tough fight, never red.
  for (const [id, d] of STARTERS) {
    game.fightLevel = () => d.level;
    assert.notEqual(bossDifficulty(game, id), 'hard', `${id} at fight level ${d.level}`);
  }
  // And far below one, it is red.
  game.fightLevel = () => 20;
  assert.equal(bossDifficulty(game, 'gagak_hawker_boss'), 'hard');
});

test('tracking a boss you have not met shows its real name; the Codex\'s Go tracks a boss', () => {
  const game = freshGame();
  const id = 'kenyalang_ubin', name = getNpc(id).name;
  const went = [];
  game.travelToTile = (t) => { went.push(t); return true; };
  assert.equal(codexGo(game, id, { x: 0, y: 0 }), true);
  assert.equal(game.bossTrack?.id, id, 'Go from the Codex tracks the boss');
  const lair = bossLairs(game).find((n) => n.npcId === id);
  assert.deepEqual(went[0], { x: lair.spawnX, y: lair.spawnY }, 'to its lair');
  assert.equal(trackInfo(game).name, name, 'its real name, though never met');
  const [row] = bossTrackRows({ game });
  assert.ok(row.includes('<b>Kenyalang</b>') && row.includes(`Tracking ${name}`) && !row.includes('Unknown'), 'the row names it (short on a phone, in full for screen readers)');
  // The Codex page itself still hides an unmet boss's name.
  assert.ok(!codexEntryHTML(game, id).includes(name));
  // A plain monster's Go is a plain trip, nothing tracked.
  game.bossTrack = null;
  assert.equal(codexGo(game, 'chicken', { x: 61, y: 40 }), true);
  assert.deepEqual(went.at(-1), { x: 61, y: 40 });
  assert.equal(game.bossTrack, null);
});
