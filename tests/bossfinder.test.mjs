// The Boss Finder (src/game/bossfinder.js, src/ui/bossfinderui.js): every boss
// listed once, suggested fights first, the signature badge for your class, a
// dead boss's respawn time, Go to the nearest lair, the rate-limited boss
// alerts, and the quick bar / command search / world map hooks.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { clearSave, snapshot, saveGame, loadGame } from '../src/game/save.js';
import { ALL_BOSS_IDS, getNpc } from '../src/data/npcs.js';
import { getItem } from '../src/data/items.js';
import { SIGNATURE_CLASS } from '../src/data/bossWeapons.js';
import { encounterSignatureDrops, fieldBossId } from '../src/data/fieldEncounters.js';
import { TICK_MS, SAVE_KEY } from '../src/config.js';
import { nearestSpawn } from '../src/game/codex.js';
import { QB_ACTIONS } from '../src/game/quickbar.js';
import { searchCommands } from '../src/game/cmdindex.js';
import {
  BOSS_FINDER_IDS, bossEntry, bossFinderList, bossLairs, refreshEntry, bestBossFor, lairStatus, statusText, bossTarget, goToBoss, mySigDrop,
  bossDifficulty, tooStrong, bossAlertCheck, ALERT_EVERY, ALERT_GAP, ALERT_SAME, TICK_REACH,
} from '../src/game/bossfinder.js';
import { bossCardHTML, bossListHTML } from '../src/ui/bossfinderui.js';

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
    shared.chooseStartingStyle('melee');
  }
  const g = shared;
  g.kills = {};
  g.jobClass = null;
  g.bossRecord = { beat: {}, lost: {} };
  delete g.fightLevel;   // back to the class's own
  g.autoBattle = false; g.autoQuest = false; g.bossAlerts = undefined;
  g._bossAlert = null;
  g._worldBoss = null;
  for (const n of bossLairs(g)) if (!n.alive) n.respawn();
  return g;
}

test('the finder lists every boss once, including the six starter bosses, with a lair to go to', () => {
  const game = freshGame();
  assert.equal(BOSS_FINDER_IDS.length, ALL_BOSS_IDS.length);
  assert.deepEqual(new Set(BOSS_FINDER_IDS), new Set(ALL_BOSS_IDS));
  for (const sort of ['suggested', 'level', 'distance', 'region']) {
    const list = bossFinderList(game, { sort });
    assert.equal(list.length, ALL_BOSS_IDS.length, `${sort}: all bosses`);
    assert.deepEqual(new Set(list.map((e) => e.id)), new Set(ALL_BOSS_IDS), `${sort}: each once`);
  }
  for (const e of bossFinderList(game)) {
    assert.ok(Number.isFinite(e.dist) && e.x != null, `${e.id} has a lair`);
    assert.ok(e.region && e.region !== 'Unknown', `${e.id} names its region`);
    assert.equal(e.status.state, 'alive');
  }
  // Sorted by level and by distance, they really are in order.
  const lv = bossFinderList(game, { sort: 'level' }).map((e) => e.level);
  assert.deepEqual(lv, [...lv].sort((a, b) => a - b));
  const ds = bossFinderList(game, { sort: 'distance' }).map((e) => e.dist);
  assert.deepEqual(ds, [...ds].sort((a, b) => a - b));
  // Filters: not yet beaten, and the search (an undiscovered boss's name too, as in the Codex).
  game.kills = { [BOSS_FINDER_IDS[0]]: 3 };
  assert.equal(bossFinderList(game, { unbeaten: true }).length, BOSS_FINDER_IDS.length - 1);
  const one = getNpc(BOSS_FINDER_IDS[5]).name;
  assert.ok(bossFinderList(game, { search: one.slice(0, 8) }).some((e) => e.name === one));
});

test('suggested puts the good matches first, then tough, then too strong', () => {
  const game = freshGame();
  game.fightLevel = () => 400;
  // Bosses you have beaten are fair game for auto battle (game.js _autoCanBeat),
  // so they count as good matches whatever the fight estimate says.
  const beaten = BOSS_FINDER_IDS.filter((id) => !tooStrong(getNpc(id).level, 400)).slice(0, 4);
  assert.equal(beaten.length, 4);
  for (const id of beaten) game.bossRecord.beat[id] = true;
  const list = bossFinderList(game, { sort: 'suggested' });
  const ranks = list.map((e) => ({ good: 0, tough: 1, hard: 2 }[e.diff]));
  assert.deepEqual(ranks, [...ranks].sort((a, b) => a - b), 'good, then tough, then too strong');
  assert.ok(list.slice(0, 4).every((e) => e.diff === 'good' && beaten.includes(e.id)), 'the four beaten bosses lead');
  // The strongest good match first (best rewards), unless one drops your signature weapon.
  const lv = list.slice(0, 4).map((e) => e.level);
  assert.deepEqual(lv, [...lv].sort((a, b) => b - a));
  assert.ok(list.some((e) => e.diff === 'hard'), 'some bosses are far above level 400');
  for (const e of list.filter((x) => x.diff === 'hard')) assert.ok(e.level > 500, `${e.id} is red only when far above you`);
  // A level-10 fighter: the first starter boss is fair and comes first; every
  // boss from level 81 up is red.
  game.fightLevel = () => 10;
  game.bossRecord.beat = {};
  const ten = bossFinderList(game);
  assert.equal(ten[0].id, 'jago_rooster_king');
  assert.notEqual(ten[0].diff, 'hard');
  assert.ok(ten.filter((e) => e.level >= 81).every((e) => e.diff === 'hard'));
  // Below every boss: everything is red and the nearest-in-level comes first.
  game.fightLevel = () => 3;
  const low = bossFinderList(game);
  assert.ok(low.every((e) => e.diff === 'hard'));
  assert.equal(low[0].level, Math.min(...low.map((e) => e.level)));
  assert.equal(bossDifficulty(game, low[0].id), 'hard');
});

test('the signature badge shows only the bosses that drop a weapon for your class', () => {
  const game = freshGame();
  assert.equal(mySigDrop(game, BOSS_FINDER_IDS[0]), null, 'no class, no badge');
  for (const cls of ['rogue', 'archer']) {
    game.jobClass = cls;
    const mine = BOSS_FINDER_IDS.filter((id) => encounterSignatureDrops(id).some((s) => s.classId === cls));
    assert.ok(mine.length > 0, `${cls} has signature bosses`);
    const list = bossFinderList(game, { sig: true });
    assert.deepEqual(new Set(list.map((e) => e.id)), new Set(mine));
    for (const e of list) assert.equal(e.sig, encounterSignatureDrops(e.id).find((s) => s.classId === cls).id);
    // The plain signature boss of this class carries its own weapon's badge on the card.
    const own = Object.keys(SIGNATURE_CLASS).find((id) => SIGNATURE_CLASS[id] === cls);
    const e = bossFinderList(game).find((x) => x.id === own);
    assert.match(bossCardHTML(game, e), /Signature drop/);
    // (The card escapes & < > and ", so a name's apostrophe shows as itself.)
    assert.ok(bossCardHTML(game, e).includes(getItem(e.sig).name));
    assert.ok(!list.some((x) => x.id === fieldBossId(own)), 'retired lairs do not advertise signature kits');
    const other = bossFinderList(game).find((x) => !mine.includes(x.id));
    assert.doesNotMatch(bossCardHTML(game, other), /Signature drop/);
  }
});

test('a dead boss shows when it comes back, and that its count waits while you are far off', () => {
  const game = freshGame();
  const p = game.player;
  // The nearest lair: within reach, so its respawn count runs.
  const lair = [...bossLairs(game)].sort((a, b) => Math.max(Math.abs(a.x - p.x), Math.abs(a.y - p.y)) - Math.max(Math.abs(b.x - p.x), Math.abs(b.y - p.y)))[0];
  lair.die();
  const s = lairStatus(game, lair);
  assert.equal(s.state, 'respawning');
  assert.equal(s.secs, Math.ceil(lair.respawnTimer * TICK_MS / 1000));
  const near = Math.max(Math.abs(lair.x - p.x), Math.abs(lair.y - p.y)) <= TICK_REACH;
  assert.equal(s.paused, !near);
  assert.match(statusText(s), near ? /^Back in \d+s$/ : /after you arrive/);
  const e = bossFinderList(game).find((x) => x.id === lair.npcId);
  if (bossLairs(game).filter((n) => n.npcId === lair.npcId).length === 1) assert.equal(e.status.state, 'respawning');
  // A far lair's count is paused.
  const far = bossLairs(game).find((n) => Math.abs(n.x - p.x) > TICK_REACH + 10);
  far.die();
  assert.equal(lairStatus(game, far).paused, true);
  assert.match(statusText(lairStatus(game, far)), /after you arrive/);
  far.respawn();
  // Ticking down: the seconds fall as the game ticks with you beside it.
  if (near) {
    const before = lairStatus(game, lair).secs;
    for (let i = 0; i < 5; i++) game.update(TICK_MS);
    if (!lair.alive) assert.ok(lairStatus(game, lair).secs < before);
  }
  lair.respawn();
  // The world map's Bosses pins: every lair, a dead one greyed with its time.
  assert.equal(bossLairs(game).length, BOSS_FINDER_IDS.length + 8, 'eight bosses have two lairs');
});

test('Go heads for the nearest lair, or a roaming World Boss where it is', () => {
  const game = freshGame();
  for (const id of BOSS_FINDER_IDS) {
    const t = bossTarget(game, id), s = nearestSpawn(game, id);
    assert.deepEqual(t, { x: s.x, y: s.y }, `${id}: the codex's nearest spawn`);
  }
  const id = 'boar_king';   // one of the bosses with two lairs
  let went = null, destination = null;
  game.travelToTile = (tile, details) => { went = tile; destination = details; return true; };
  assert.equal(goToBoss(game, id), true);
  const s = nearestSpawn(game, id);
  assert.deepEqual(went, { x: s.x, y: s.y });
  assert.deepEqual(destination, { boss: id, label: 'The Boar King' });
  // A World Boss of the same kind roaming: Go goes to it instead.
  game._worldBoss = { alive: true, npcId: id, x: game.player.x + 9, y: game.player.y, name: 'World Boss The Boar King' };
  goToBoss(game, id);
  assert.deepEqual(went, { x: game.player.x + 9, y: game.player.y });
  assert.equal(bossFinderList(game).find((e) => e.id === id).status.state, 'roaming');
  assert.equal(bossFinderList(game)[0].id, id, 'a roaming World Boss leads the suggestions');
  delete game.travelToTile;
  game._worldBoss = null;
});

test('a failed Go keeps the current tracked trip', (t) => {
  const game = freshGame();
  t.mock.method(game, 'travelToTile', () => true);
  assert.equal(goToBoss(game, 'boar_king'), true);
  const previous = game.bossTrack;
  game.travelToTile.mock.mockImplementation(() => false);
  assert.equal(goToBoss(game, 'goblin_warchief'), false);
  assert.equal(game.bossTrack, previous);
});

test('roaming-only locations enable travel while active, then clear on despawn', () => {
  const game = freshGame();
  const id = 'boar_king', entry = bossEntry(game, id, []);
  assert.equal(entry.x, null);
  assert.match(bossCardHTML(game, entry), /data-act="go" disabled/);
  assert.equal(bestBossFor(game, [{ ...entry, diff: 'good' }]), null);

  game._worldBoss = { alive: true, npcId: id, x: game.player.x + 9, y: game.player.y };
  refreshEntry(game, entry);
  assert.equal(entry.x, game.player.x + 9);
  assert.doesNotMatch(bossCardHTML(game, entry), /data-act="go" disabled/);
  game._worldBoss = null;
  refreshEntry(game, entry);
  assert.equal(entry.x, null);
  assert.equal(entry.y, null);
  assert.equal(entry.dist, Infinity);
  assert.match(bossCardHTML(game, entry), /data-act="map" disabled/);
});

test('boss alerts: a beatable boss coming back is announced, at most once a minute and the same boss once in ten', () => {
  const game = freshGame();
  game.fightLevel = () => 400;
  const lairs = bossLairs(game).filter((n) => !tooStrong(n.def.level, 400));
  for (const n of lairs) game.bossRecord.beat[n.npcId] = true;   // all good matches
  const [a, b, c] = lairs.filter((n, i, all) => all.findIndex((x) => x.npcId === n.npcId) === i);
  const at = (t) => { game.tickCount = t; return bossAlertCheck(game); };
  let t = ALERT_EVERY * 1000;
  assert.equal(at(t), null, 'the first look only notes what is up');
  a.die(); b.die(); c.die();
  assert.equal(at(t += ALERT_EVERY), null);
  a.respawn();
  assert.equal(at(t + 1), null, 'only looked at every few ticks');
  const first = at(t += ALERT_EVERY);
  assert.equal(first?.id, a.npcId);
  assert.equal(first.kind, 'respawn');
  assert.match(first.text, / is back at /);
  b.respawn();
  assert.equal(at(t += ALERT_EVERY), null, 'too soon after the last alert');
  c.die(); a.die();
  t += ALERT_GAP;
  assert.equal(at(t), null);
  c.respawn(); a.respawn();
  const second = at(t += ALERT_EVERY);
  assert.equal(second?.id, c.npcId, 'the same boss (a) waits ten minutes; c is announced');
  // The same boss again before ALERT_SAME: quiet.
  a.die(); at(t += ALERT_GAP); a.respawn();
  assert.equal(at(t += ALERT_EVERY), null);
  a.die(); at(t += ALERT_SAME); a.respawn();
  assert.equal(at(t += ALERT_EVERY)?.id, a.npcId, 'ten minutes on, it may be announced again');
  // Not while auto battle is on, nor with alerts switched off, nor for a boss too strong.
  for (const set of [() => { game.autoBattle = true; }, () => { game.bossAlerts = false; }, () => { game.bossRecord.beat = {}; game.fightLevel = () => 10; }]) {
    set();
    a.die(); at(t += ALERT_SAME); a.respawn();
    assert.equal(at(t += ALERT_EVERY), null);
    game.autoBattle = false; game.bossAlerts = undefined;
  }
  // A World Boss rising is announced too.
  game.fightLevel = () => 400;
  game._worldBoss = { alive: true, npcId: a.npcId, x: a.x, y: a.y, name: 'World Boss' };
  const w = at(t += ALERT_SAME);
  assert.equal(w?.kind, 'world');
  assert.match(w.text, /World Boss/);
  game._worldBoss = null;
});

test('the alert switch is saved, and older saves have alerts on', () => {
  const game = freshGame();
  game.bossAlerts = false;
  assert.equal(snapshot(game).settings.bossAlerts, false);
  assert.ok(saveGame(game));
  const g2 = new Game();
  assert.ok(loadGame(g2));
  assert.equal(g2.bossAlerts, false, 'switched off stays off');
  // An older save, with no such setting: alerts on.
  const raw = JSON.parse(localStorage.getItem(SAVE_KEY));
  delete raw.settings.bossAlerts;
  localStorage.setItem(SAVE_KEY, JSON.stringify(raw));
  const g3 = new Game();
  assert.ok(loadGame(g3));
  assert.notEqual(g3.bossAlerts, false);
  game.bossAlerts = undefined;
  clearSave();
});

test('the finder is reachable from the quick bar and the command search, and renders headlessly', () => {
  const game = freshGame();
  const a = QB_ACTIONS['win:bossfinder'];
  assert.ok(a, 'a quick bar action');
  let opened = 0;
  a.run(game, { openBossFinder: () => { opened++; } });
  assert.equal(opened, 1);
  for (const q of ['bosses', 'boss finder']) {
    const hits = searchCommands(game, q);
    assert.ok(hits.slice(0, 3).some((h) => h.id === 'win:bossfinder'), `"${q}" finds the Boss Finder`);
  }
  const html = bossListHTML(game, bossFinderList(game));
  // Every boss in the game, as the roster grows.
  const n = ALL_BOSS_IDS.length;
  assert.ok(n >= 90);
  assert.match(html, new RegExp(`All ${n} bosses`));
  assert.equal((html.match(/class="bf-card /g) || []).length, n);
  assert.match(html, /\?\?\?/, 'undiscovered bosses are ??? as in the Codex');
  assert.match(html, /cx-silhouette/);
  assert.match(html, /data-act="go"/);
  assert.match(html, /data-act="map"/);
  assert.match(html, /data-act="codex"/);
});
