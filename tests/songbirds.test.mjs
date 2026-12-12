// Songbird Keeping (src/data/songbirds.js, src/game/songbirds.js): the bird
// corner and where it stands, buying hand-reared birds into your cages,
// training sessions at their own pace with pauses to answer, song and food,
// the Sunday contest, the links into Music, Hunter and Photography, its
// wiring, its XP an hour beside the gathering skills, and saves.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { saveGame, loadGame, clearSave } from '../src/game/save.js';
import { SAVE_KEY, DAY_CYCLE_MS } from '../src/config.js';
import { xpForLevel } from '../src/data/xp.js';
import { resourceLevel } from '../src/data/resourcelevels.js';
import { ITEMS } from '../src/data/items.js';
import { OBJECTS } from '../src/data/objects.js';
import { SKILL_BY_ID } from '../src/data/skills.js';
import { CROPS } from '../src/data/trades.js';
import { SONGBIRDS, BIRD_BY_ID, SESSION_TICKS, PAUSE_AT, cagesAt, CONTEST_TICKS, PRIZES, HUNTER_CALL } from '../src/data/songbirds.js';
import { SONGBIRD_XP_MULT, songbirdXpMult, isContestDay, contestIn, islandDay } from '../src/game/songbirds.js';
import { TUNES, PHOTO_ASSIGNMENTS } from '../src/data/islandlife.js';
import { learnIslandTune, recordIslandPhoto, islandSiteTile, islandBook, musicStage } from '../src/game/islandlife.js';
import { STAGES } from '../src/data/islandlife.js';
import { unlockFx } from '../src/game/skillunlocks.js';
import { SKILL_UNLOCKS, UNLOCKS } from '../src/data/unlocks.js';
import { SKILL_HOURS } from '../src/data/skillhours.js';
import { LIFE_PERKS } from '../src/game/lifeperks.js';
import { SKILL_PETS } from '../src/game/pets.js';
import { PET_ART } from '../src/render/petsprite.js';
import { LIFE_SHORTCUTS, lifeShortcutHint, startLifeSkill } from '../src/game/quickbar.js';
import { SKILL_GUIDES, MAKE_SKILLS, recipesFor } from '../src/game/skillguide.js';
import { CHAPTERS } from '../src/data/compendium.js';
import { GATHER_FUN } from '../src/game/gathering.js';
import { FISH_SCHOOL } from '../src/game/fishschool.js';
import { NODE_JACKPOT } from '../src/game/jackpot.js';
import { LEVEL_HAUL } from '../src/game/levelhaul.js';
import { skillIconSVG, birdIconSVG } from '../src/render/icons.js';
import { drawObjectSprite } from '../src/render/sprites.js';
import { playerAt, gatherHour, GATHER } from '../tools/balance/productionxp.mjs';
import { cornerHour } from '../tools/balance/songbirdxp.mjs';

import { BALANCE } from './balance-gate.mjs';
function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
function newGame() {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g = new Game();
  g.start();
  g.chooseStartingStyle('melee');
  g.ui = new Proxy({}, { get: () => () => {} });
  g.npcs = [];
  return g;
}
const setLevel = (g, s, l) => { g.skills.xp[s] = xpForLevel(l); };
const run = (g, n) => { for (let i = 0; i < n; i++) g.update(600); };
const beside = (g, o) => { g.player.x = g.player.tx = o.x; g.player.y = g.player.ty = o.y + 1; };
function listen(g) {
  const said = [];
  const msg = g.msg.bind(g);
  g.msg = (m, c) => { said.push(m); return msg(m, c); };
  return said;
}
/** A keeper with one bird of `kind` and plenty of its food. */
function keeper(kind = 'zebra_dove', lvl = BIRD_BY_ID[kind].level) {
  const g = newGame();
  setLevel(g, 'songbirds', lvl);
  g.inventory.add('coins', BIRD_BY_ID[kind].price);
  const b = g.songbirds.buy(kind);
  g.inventory.add(BIRD_BY_ID[kind].feed, 50);
  return { g, b };
}
const sundayAt = (from = 0) => { let d = from; while (d % 7 !== 0) d++; return d * DAY_CYCLE_MS + 1000; };
const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => {}), set: (t, k, v) => { t[k] = v; return true; } });

test('Songbird Keeping is a life skill; the bird corner stands in Kampong Glam (both layouts), a board and cage hooks', () => {
  assert.equal(SKILL_BY_ID.songbirds.name, 'Songbird Keeping');
  for (const layout of [undefined, 'singapore']) {
    globalThis.localStorage = fakeStorage();
    const g = new Game(layout ? { layout } : undefined);
    const B = g.songbirds;
    assert.ok(B.board && B.hooks.length >= 3, `${layout || 'legacy'}: a board and hooks`);
    for (const o of [B.board, ...B.hooks]) assert.equal(g.world.zoneAt(o.x, o.y).name, 'Kampong Glam');
    const g2 = new Game(layout ? { layout } : undefined);
    assert.deepEqual([g2.songbirds.board.x, g2.songbirds.board.y], [B.board.x, B.board.y]);
  }
  for (const id of ['bird_corner', 'bird_hook']) {
    assert.ok(OBJECTS[id]);
    assert.doesNotThrow(() => drawObjectSprite(ctx, { objId: id, def: OBJECTS[id], x: 3, y: 3, bird: 'white_rumped_shama' }, 50, 50, 900));
  }
});

test('the birds: a ladder to tier 450, each eating a Farming crop, bought hand-reared into your cages, never caught', () => {
  for (let i = 1; i < SONGBIRDS.length; i++) assert.ok(SONGBIRDS[i].level > SONGBIRDS[i - 1].level && SONGBIRDS[i].xp > SONGBIRDS[i - 1].xp && SONGBIRDS[i].price > SONGBIRDS[i - 1].price);
  const crops = new Set(CROPS.map((c) => c[0]));
  for (const b of SONGBIRDS) {
    assert.ok(crops.has(b.feed) && ITEMS[b.feed], `${b.id} eats a crop`);
    assert.match(birdIconSVG(b.id), new RegExp(`assets/icons/bird-${b.id}\\.webp`), `${b.id} has its portrait`);
  }
  assert.equal(SONGBIRDS.at(-1).level, resourceLevel(450));
  const g = newGame(), B = g.songbirds, said = listen(g);
  g.inventory.remove('coins', g.inventory.count('coins'));
  assert.equal(B.buy('zebra_dove'), false, 'no coins');
  g.inventory.add('coins', 1e7);
  assert.equal(B.buy('white_rumped_shama'), false);
  assert.ok(said.some((m) => m.includes(`level of ${resourceLevel(70)}`)));
  assert.ok(B.buy('zebra_dove'));
  assert.equal(B.buy('zebra_dove'), false, `one cage at level 1 (${cagesAt(1)})`);
  assert.ok(B.rehome(B.birds[0].uid));
  assert.equal(B.birds.length, 0);
  setLevel(g, 'songbirds', 40);
  assert.equal(B.cages(), 3);
  for (let i = 0; i < 3; i++) assert.ok(B.buy('zebra_dove'));
  setLevel(g, 'songbirds', resourceLevel(70) - 1);
  assert.equal(B.buy('white_rumped_shama'), false);
  setLevel(g, 'songbirds', resourceLevel(70));
  assert.ok(B.buy('white_rumped_shama'));
});

test('a session takes its ticks however you tap; a whistle in a pause teaches more (once a pause); it eats a handful of food', () => {
  const { g, b } = keeper('zebra_dove');
  const B = g.songbirds, hook = B.hooks[0];
  beside(g, hook);
  assert.equal(B.whistle(), false, 'nothing to answer yet');
  assert.ok(B.train(hook));
  const xp0 = g.skills.xp.songbirds;
  let answers = 0;
  for (let t = 0; t < SESSION_TICKS - 1; t++) {
    g.update(600);
    for (let k = 0; k < 5; k++) if (B.whistle()) answers++;
    assert.equal(g.skills.xp.songbirds, xp0, 'nothing until it ends');
  }
  assert.equal(answers, PAUSE_AT.length, 'each pause answered once, however many taps');
  assert.equal(g.inventory.count('chilli'), 49, 'one handful of chillies');
  assert.equal(hook.bird, 'zebra_dove', 'it sings in its cage on the hook');
  g.update(600);
  assert.ok(g.skills.xp.songbirds > xp0);
  assert.equal(b.song, 1 + PAUSE_AT.length, 'its song grows: a step, and one for each answer');
  assert.equal(g.player.action, null, 'by hand, one session');
  assert.equal(hook.bird, null);
  assert.ok(B.sessionXp('zebra_dove', 3) / B.sessionXp('zebra_dove', 0) > 1.6);
  // Hungry: no session without its food.
  g.inventory.remove('chilli', g.inventory.count('chilli'));
  assert.equal(B.train(hook), false);
  assert.match(B.whyNot(), /chillies/);
});

test('auto train starts the next session as one ends, answers two pauses of three, and a full song stops growing', () => {
  const { g, b } = keeper('zebra_dove');
  const B = g.songbirds, hook = B.hooks[0];
  beside(g, hook);
  g.toggleAutoGather(true);
  g.defaultObjectAction(hook);
  run(g, (SESSION_TICKS + 1) * 6);
  assert.ok(B.sessions >= 5, `${B.sessions} sessions`);
  assert.equal(g.player.action?.type, 'songbird');
  assert.match(g.autoGatherStatus(), /train/i);
  assert.ok(b.song >= 5 * 3 && b.song <= BIRD_BY_ID.zebra_dove.maxSong);
  run(g, (SESSION_TICKS + 1) * 20);
  assert.equal(b.song, BIRD_BY_ID.zebra_dove.maxSong, 'a full song');
  assert.ok(B.fullSong());
});

test('leaving a training session clears the songbird from its cage hook', () => {
  const { g, b } = keeper('zebra_dove');
  const birds = g.songbirds, hook = birds.hooks[0];
  beside(g, hook);
  assert.ok(birds.train(hook, b.uid));
  g.resolvePlayerAction();
  assert.equal(hook.bird, 'zebra_dove');
  g.player.clearAction();
  assert.equal(hook.bird, null);
  assert.equal(birds.sessions, 0);
});

test('the Sunday contest: every seventh day, each bird once, placed by its song, its kind and a little luck', () => {
  const { g, b } = keeper('white_rumped_shama');
  const B = g.songbirds, said = listen(g);
  g.playMs = sundayAt(1) + 7 * DAY_CYCLE_MS - DAY_CYCLE_MS * 3;   // a Thursday
  assert.ok(!isContestDay(g) && contestIn(g) > 0);
  assert.match(B.whyNotContest(b.uid), /Sundays/);
  g.playMs = sundayAt(1);
  assert.ok(isContestDay(g));
  beside(g, B.board);
  const c0 = g.inventory.count('coins'), x0 = g.skills.xp.songbirds;
  b.song = BIRD_BY_ID.white_rumped_shama.maxSong;   // a champion
  assert.ok(B.enter(b.uid));
  run(g, CONTEST_TICKS + 1);
  assert.ok(said.some((m) => /places 1st/.test(m)), 'a full-song bird wins');
  assert.ok(g.inventory.count('coins') > c0 && g.skills.xp.songbirds > x0);
  assert.equal(B.wins, 1); assert.equal(B.ribbons, 1);
  assert.match(B.whyNotContest(b.uid), /already sung today/);
  // A new bird with no song comes last, whatever its luck.
  b.song = 0; b.contestDay = -1;
  assert.equal(B.judge(b.uid, 1), PRIZES.length - 1);
});

test('a full-song bird teaches the Merbok\'s Call for Music, and calls the wild birds close for Hunter; Photography on Sunday', () => {
  const { g, b } = keeper('zebra_dove', 10);
  const tune = TUNES.find((t) => t.songbird);
  assert.ok(tune);
  setLevel(g, 'music', tune.level);
  const stage = islandSiteTile(g.world, STAGES[0]);
  g.player.x = g.player.tx = stage.x; g.player.y = g.player.ty = stage.y;
  assert.ok(musicStage(g));
  assert.equal(learnIslandTune(g, tune.id), false, 'not without a full-song bird');
  UNLOCKS.on = false;
  const before = unlockFx(g, 'hunter').double || 0;
  b.song = BIRD_BY_ID.zebra_dove.maxSong;
  assert.ok(learnIslandTune(g, tune.id), 'taught by your bird');
  assert.ok(Math.abs((unlockFx(g, 'hunter').double || 0) - before - HUNTER_CALL) < 1e-9, 'Hunter: more second catches');
  // The bird corner photo, on Sundays only.
  const photo = PHOTO_ASSIGNMENTS.find((p) => p.sunday);
  const at = islandSiteTile(g.world, photo);
  g.player.x = g.player.tx = at.x; g.player.y = g.player.ty = at.y;
  setLevel(g, 'photography', photo.level);
  g.playMs = sundayAt(1) - DAY_CYCLE_MS;
  assert.equal(recordIslandPhoto(g), null, 'not on a Saturday');
  g.playMs = sundayAt(1);
  assert.equal(recordIslandPhoto(g)?.id, photo.id);
  assert.ok(islandBook(g).photos.includes(photo.id));
  assert.ok(Math.max(Math.abs(g.songbirds.board.x - at.x), Math.abs(g.songbirds.board.y - at.y)) <= photo.range + 2, 'the photo spot frames the corner');
});

test('XP an hour at the bird corner matches the gathering skills at tiers 30, 99, 200 and 500', BALANCE, () => {
  UNLOCKS.on = GATHER_FUN.on = FISH_SCHOOL.on = NODE_JACKPOT.on = LEVEL_HAUL.on = true;   // as the tools measure it (seed.mjs puts them back)
  for (const L of [30, 99, 200, 500].map(resourceLevel)) {
    const g = playerAt(L, 20261112);
    setLevel(g, 'songbirds', L);
    const { best } = gatherHour(g);
    const avg = GATHER.reduce((a, s) => a + best[s].perHour, 0) / GATHER.length;
    const hour = cornerHour(g, 1500);
    assert.ok(hour.xp / avg > 0.85 && hour.xp / avg < 1.15, `level ${L}: Songbird Keeping ${(hour.xp / avg).toFixed(2)}x the gathering average`);
  }
});

test('training keeps its XP multiplier at the new level for each tier', () => {
  for (const [tier, m] of SONGBIRD_XP_MULT) assert.ok(Math.abs(songbirdXpMult(resourceLevel(tier)) - m) < 1e-9, `tier ${tier}`);
});

test('Songbird Keeping is wired in: guide, unlocks and teleport, golden hours, life perk, pet, shortcut, icon, compendium', () => {
  assert.ok(SKILL_GUIDES.songbirds.use && SKILL_GUIDES.songbirds.where.every((id) => OBJECTS[id]));
  assert.ok(MAKE_SKILLS.includes('songbirds'));
  assert.equal(recipesFor('songbirds').length, SONGBIRDS.length);
  assert.deepEqual(SKILL_UNLOCKS.songbirds.map((u) => u.level), [10, 25, 50, 75, 99]);
  assert.equal(SKILL_UNLOCKS.songbirds.find((u) => u.teleport).teleport, 'kampong_glam');
  assert.ok(SKILL_HOURS.songbirds && LIFE_PERKS.songbirds && SKILL_PETS.songbirds && PET_ART.has('pet_songbirds'));
  assert.ok(skillIconSVG('songbirds').includes('assets/icons/skill-songbirds.webp'));
  assert.ok(JSON.stringify(CHAPTERS).includes('"bird-corner"'));
  assert.ok(LIFE_SHORTCUTS.includes('songbirds'));
  const { g } = keeper('zebra_dove');
  assert.match(lifeShortcutHint(g, 'songbirds'), /Train|Sunday/);
  assert.ok(startLifeSkill(g, 'songbirds'));
  assert.ok(g.autoGather);
  assert.ok(islandDay(g) >= 0);
});

test('a save from before Songbird Keeping loads at level 1 with no birds; a new save round-trips the roster', () => {
  const g = newGame();
  assert.ok(saveGame(g));
  const raw = JSON.parse(globalThis.localStorage.getItem(SAVE_KEY));
  delete raw.skills.songbirds; delete raw.songbirds;
  globalThis.localStorage.setItem(SAVE_KEY, JSON.stringify(raw));
  const g2 = new Game();
  assert.ok(loadGame(g2));
  assert.equal(g2.skills.level('songbirds'), 1);
  assert.deepEqual(g2.songbirds.birds, []);
  setLevel(g2, 'songbirds', resourceLevel(75));
  g2.inventory.add('coins', 1e7);
  const shama = g2.songbirds.buy('white_rumped_shama'), dove = g2.songbirds.buy('zebra_dove');
  shama.song = 42; shama.sessions = 14; dove.contestDay = 21;
  g2.songbirds.ribbons = 3; g2.songbirds.wins = 1;
  saveGame(g2);
  const g3 = new Game();
  assert.ok(loadGame(g3));
  assert.deepEqual(g3.songbirds.birds.map((b) => [b.kind, b.song, b.sessions, b.contestDay]), [['white_rumped_shama', 42, 14, -1], ['zebra_dove', 0, 0, 21]]);
  assert.equal(g3.songbirds.ribbons, 3);
  assert.ok(g3.songbirds.nextUid > Math.max(...g3.songbirds.birds.map((b) => b.uid)), 'new birds get new ids');
  const bad = new Game();
  bad.songbirds.load({ birds: [{ kind: 'nope' }, { kind: 'zebra_dove', song: 9999, uid: 'x' }], ribbons: -2 });
  assert.equal(bad.songbirds.birds.length, 1);
  assert.equal(bad.songbirds.birds[0].song, BIRD_BY_ID.zebra_dove.maxSong);
  assert.equal(bad.songbirds.ribbons, 0);
});
