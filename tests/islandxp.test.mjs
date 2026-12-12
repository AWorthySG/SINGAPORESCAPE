// The island skills (Sailing, Photography, Textile Arts and Music) at XP-an-hour
// parity with the other life skills (src/game/islandxp.js): each repeatable
// activity has a paced minimum length, so tapping faster can't earn more an
// hour, and each skill's best activity at your level, done back to back at its
// paced length, pays about what an hour of Mining, Woodcutting or Fishing does
// (tools/balance/islandxp.mjs measures both through the real game functions).
import { seedRandom, SEED } from './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { clearSave, saveGame, loadGame } from '../src/game/save.js';
import { SAVE_KEY } from '../src/config.js';
import { xpForLevel } from '../src/data/xp.js';
import { resourceLevel } from '../src/data/resourcelevels.js';
import { LANDINGS, LOOMS, STAGES } from '../src/data/islandlife.js';
import { SAILING_PRACTICE } from '../src/data/sailing.js';
import { musicBeatMs, musicChartNotes, musicTuneChart, MUSIC_PROJECTS, musicProjectChart } from '../src/data/islandmusic.js';
import { pianoScoreById } from '../src/data/piano.js';
import { TEXTILE_PROJECTS } from '../src/data/textiles.js';
import { PHOTO_WALKS } from '../src/data/photowalks.js';
import { SHOPS } from '../src/data/shops.js';
import { SKILL_HOURS, GOLDEN, goldenMult } from '../src/data/skillhours.js';
import { UNLOCKS } from '../src/data/unlocks.js';
import { GATHER_FUN } from '../src/game/gathering.js';
import { FISH_SCHOOL } from '../src/game/fishschool.js';
import { NODE_JACKPOT } from '../src/game/jackpot.js';
import { LEVEL_HAUL } from '../src/game/levelhaul.js';
import {
  beginSailingPassage, finishPianoLesson, finishTextileProject, islandBook, islandSiteTile, learnIslandTune,
  navigateSailingPassage, performIslandMusic, restoreIslandLife, RUSHED,
} from '../src/game/islandlife.js';
import { recordPhotoStop, startPhotoWalk } from '../src/game/photowalk.js';
import {
  ISLAND_PACE, ISLAND_XP_MULT, MUSIC_PACE, PHOTO_STOP_MS, bestIslandMethod, islandMethods, islandRunXp, islandXpMult,
  musicPaceMs, pianoScoreXp, sailingPaceMs, scoreBeats,
} from '../src/game/islandxp.js';
import { gatherHour, GATHER, textileHour } from '../tools/balance/productionxp.mjs';
import { ISLAND, islandHour, islandPlayerAt, place, wait } from '../tools/balance/islandxp.mjs';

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
  g.chooseClass('rogue');
  g.ui = new Proxy({}, { get: () => () => {} });
  g.npcs = [];
  g.todayKey = () => '2026-11-30';
  g.checkAchievements = () => {};   // (an activity pays enough to level up: the levels' achievement coins aside)
  return g;
}
const setLevel = (g, skill, lvl) => { g.skills.xp[skill] = xpForLevel(lvl); };
const near = (a, b, what, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${what}: ${a} vs ${b}`);
/** XP of `skill` that `fn` pays, taken back after so the level stays put. */
function gain(g, skill, fn) {
  const x0 = g.skills.xp[skill];
  const r = fn();
  const d = g.skills.xp[skill] - x0;
  g.skills.xp[skill] = x0;
  return { xp: d, r };
}
function sail(g, id) {
  const p = beginSailingPassage(g, id, { practice: true });
  assert.ok(p, `a ${id} passage`);
  let r;
  while (!p.finished) r = navigateSailingPassage(g, p, p.legs[p.values.length].safe);
  return r;
}
const inPlay = () => { UNLOCKS.on = GATHER_FUN.on = FISH_SCHOOL.on = NODE_JACKPOT.on = LEVEL_HAUL.on = true; ISLAND_PACE.on = true; };   // (seed.mjs puts them back)

// ---------------- XP parity ----------------

test('each island skill\'s best activity pays about the gathering average an hour, at tiers 30, 99, 200 and 500', BALANCE, () => {
  inPlay();   // as tools/balance/productionxp.mjs measures the gathering hour, in play
  for (const L of [30, 99, 200, 500].map(resourceLevel)) {
    seedRandom(SEED);
    const g = islandPlayerAt(L, SEED);
    const { best } = gatherHour(g);
    const avg = GATHER.reduce((a, s) => a + best[s].perHour, 0) / GATHER.length;
    for (const skill of ISLAND) {
      const top = islandHour(g, skill);
      const x = top.perHour / avg;
      assert.ok(x > 0.85 && x < 1.15, `level ${L}: ${skill} ${x.toFixed(3)}x the gathering average (${top.how})`);
      // What its panel and For you show is what that hour pays.
      const shown = bestIslandMethod(g, skill);
      assert.ok(Math.abs(shown.perHour / top.perHour - 1) < 0.03, `level ${L}: ${skill}'s panel says ${shown.perHour} an hour, measured ${top.perHour}`);
    }
  }
});

test('the island multiple follows each activity tier, eases between tiers and holds past the last', () => {
  for (const skill of ISLAND) {
    const t = ISLAND_XP_MULT[skill];
    assert.ok(t.length >= 2 && t.every(([l, m], i) => m > 1 && (i === 0 || l > t[i - 1][0])), `${skill}: a rising list of tiers`);
    for (const [tier, m] of t) {
      near(islandXpMult(skill, resourceLevel(tier)), m, `${skill} at tier ${tier}`);
      near(islandXpMult(skill, resourceLevel(tier + 1) - 1), m, `${skill} through tier ${tier}`);
    }
    for (let i = 1; i < t.length; i++) {
      const mid = Math.round(Math.sqrt(t[i - 1][0] * t[i][0]));
      const v = islandXpMult(skill, resourceLevel(mid));
      assert.ok(v >= Math.min(t[i - 1][1], t[i][1]) - 1e-9 && v <= Math.max(t[i - 1][1], t[i][1]) + 1e-9, `${skill} at ${mid}`);
    }
    near(islandXpMult(skill, 30000), t.at(-1)[1], `${skill} past the last`);
    // Past tier 99 the new content carries the climb: the multiple stays within a narrow band.
    const late = t.filter(([l]) => l >= 99).map(([, m]) => m);
    assert.ok(Math.max(...late) / Math.min(...late) < 1.5, `${skill}: ${late.join(', ')}`);
  }
  for (const skill of ['mining', 'smithing', 'farming', 'attack']) assert.equal(islandXpMult(skill, 300), 1, skill);
});

test('new content past tier 99 and the early Sailing route: each pays more an hour than the one before it', () => {
  const g = newGame();
  for (const skill of ISLAND) {
    for (const L of [150, 200, 300, 500].map(resourceLevel)) {
      setLevel(g, skill, L);
      assert.equal(g.skills.level(skill), L);
      // (a piano score pays level with the best set, so Music's newest set is checked among the stage's)
      const best = islandMethods(g, skill).filter((m) => m.level <= L && !m.id.startsWith('piano:')).reduce((a, m) => (m.perHour > a.perHour ? m : a));
      assert.equal(best.level, L, `${skill} has its own activity at ${L} (best: ${best.name})`);
    }
  }
  // The Changi harbour run (tier 10) pays about five times the Changi circuit an hour, at the same level.
  setLevel(g, 'sailing', resourceLevel(10));
  const m = Object.fromEntries(islandMethods(g, 'sailing').map((r) => [r.id, r.perHour]));
  const x = m.changi_harbour / m.changi_basics;
  assert.ok(x > 4.5 && x < 5.5, `harbour run ${x.toFixed(2)}x the circuit`);
  assert.equal(SAILING_PRACTICE.find((e) => e.id === 'changi_harbour').level, resourceLevel(10));
});

// ---------------- Pacing ----------------

test('a rushed sailing passage still lands but pays for the time it took, and a paced one pays in full', () => {
  ISLAND_PACE.on = true;
  const g = newGame();
  setLevel(g, 'sailing', 40);
  islandBook(g).voyages.push('ubin');
  islandBook(g).practice.sailing.push('changi_harbour');   // no first clear in the way
  const said = [];
  const msg = g.msg.bind(g);
  g.msg = (m, c) => { said.push(m); return msg(m, c); };
  place(g, LANDINGS.changi);
  const entry = SAILING_PRACTICE.find((e) => e.id === 'changi_harbour');
  const full = islandRunXp(g, 'sailing', entry.xp * 1.25), pace = sailingPaceMs(entry.legs.length);
  // The first since the game started pays in full.
  const first = gain(g, 'sailing', () => sail(g, entry.id));
  assert.equal(first.r.outcome, 'trained');
  near(first.xp, full, 'first');
  // Straight away again: it lands, but the clock hasn't moved, so it pays nothing more.
  const rushed = gain(g, 'sailing', () => sail(g, entry.id));
  assert.equal(rushed.r.outcome, 'trained');
  assert.equal(rushed.xp, 0);
  assert.equal(rushed.r.share, 0);
  assert.ok(said.at(-1).includes(RUSHED), said.at(-1));
  // Half its paced length: half its XP.
  wait(g, pace / 2);
  const half = gain(g, 'sailing', () => sail(g, entry.id));
  near(half.r.share, Math.ceil(pace / 2 / 600) * 600 / pace, 'share');
  near(half.xp, full * half.r.share, 'half');
  // Its paced length, or longer: in full, and no word about rushing.
  wait(g, pace * 3);
  const paced = gain(g, 'sailing', () => sail(g, entry.id));
  near(paced.xp, full, 'paced');
  assert.ok(!said.at(-1).includes(RUSHED));
  // A first clear's bonus is a one-off: paid in full however quickly it came.
  const circuit = SAILING_PRACTICE.find((e) => e.id === 'changi_basics');
  const firstRushed = gain(g, 'sailing', () => sail(g, circuit.id));
  assert.equal(firstRushed.r.first, true);
  near(firstRushed.xp, islandRunXp(g, 'sailing', circuit.xp * 0.5), 'first clear bonus');
});

test('the pace clock is shared by the four skills: an hour of island play pays one hour, not four', () => {
  ISLAND_PACE.on = true;
  const g = newGame();
  for (const s of ISLAND) setLevel(g, s, resourceLevel(30));
  // A textile hanging, then at once a music performance: the music pays only for the time since.
  const project = TEXTILE_PROJECTS.find((p) => p.id === 'kampong_panel');
  place(g, LOOMS[1]);
  for (const [d, n] of project.dyes) g.inventory.add(d, n);
  g.inventory.add('coins', 100);
  islandBook(g).practice.textile_arts.push('project:' + project.id);
  assert.ok(gain(g, 'textile_arts', () => finishTextileProject(g, project.id, project.steps.map((s) => s.method))).xp > 0);
  place(g, STAGES[0]);
  learnIslandTune(g, 'kopi');
  const chart = musicTuneChart('kopi');
  islandBook(g).practice.music.push(chart.key);
  const notes = musicChartNotes(chart);
  const quick = gain(g, 'music', () => performIslandMusic(g, chart.key, notes));
  assert.ok(quick.r, 'the performance still counts (tips, performed)');
  assert.equal(quick.xp, 0);
  wait(g, musicPaceMs(notes.length, chart.bpm));
  near(gain(g, 'music', () => performIslandMusic(g, chart.key, notes)).xp, islandRunXp(g, 'music', chart.xp), 'paced');
});

test('music: guided play at its 0.8-of-the-beat floor pays the same hour as playing on the beat', () => {
  ISLAND_PACE.on = true;
  const g = newGame();
  setLevel(g, 'music', resourceLevel(30));
  place(g, STAGES[0]);
  learnIslandTune(g, 'kopi');
  const chart = musicTuneChart('kopi', 'variation');
  islandBook(g).practice.music.push(chart.key);
  const notes = musicChartNotes(chart), beat = musicBeatMs(chart);
  // On the beat: one note a beat, every note in time (+25%).
  performIslandMusic(g, chart.key, notes);   // (sets the pace clock)
  wait(g, notes.length * beat);
  const onBeat = gain(g, 'music', () => performIslandMusic(g, chart.key, notes, { mode: 'beat', timings: notes.map((_, i) => (i + 1) * beat) }));
  assert.equal(onBeat.r.quality, 1);
  const beatHour = onBeat.xp / (Math.ceil(notes.length * beat / 600) * 600);
  // Guided, as fast as the floor allows.
  wait(g, MUSIC_PACE * notes.length * beat);
  const guided = gain(g, 'music', () => performIslandMusic(g, chart.key, notes, { mode: 'guided' }));
  assert.equal(guided.r.share, 1);
  const guidedHour = guided.xp / (Math.ceil(MUSIC_PACE * notes.length * beat / 600) * 600);
  assert.ok(Math.abs(guidedHour / beatHour - 1) < 0.1, `guided ${guidedHour} vs on the beat ${beatHour} an ms`);
  // Faster than the floor (a macro): no more an hour than the floor.
  wait(g, MUSIC_PACE * notes.length * beat / 4);
  const macro = gain(g, 'music', () => performIslandMusic(g, chart.key, notes, { mode: 'guided' }));
  assert.ok(macro.r.share < 0.5 && macro.xp < guided.xp * 0.5);
});

test('photography pays at each stop of a walk, paced a stop at a time, the first clear at the end', () => {
  ISLAND_PACE.on = true;
  const g = newGame();
  setLevel(g, 'photography', resourceLevel(99));
  g.playMs = 0.5 * 10 * 60 * 1000;   // noon
  const walk = PHOTO_WALKS.find((w) => w.id === 'singapore_portfolio');
  assert.ok(startPhotoWalk(g, walk.id));
  const per = [];
  for (const [i, stop] of walk.stops.entries()) {
    place(g, stop);
    wait(g, PHOTO_STOP_MS);
    const q = stop.dusk ? 0.7 : 1;
    const want = islandRunXp(g, 'photography', walk.xp / walk.stops.length * (1 + 0.25 * q)) + (i === walk.stops.length - 1 ? islandRunXp(g, 'photography', walk.xp * 0.5) : 0);
    const { xp, r } = gain(g, 'photography', () => recordPhotoStop(g, { framed: true }));
    near(xp, want, `stop ${i + 1}`);
    per.push(r);
  }
  assert.ok(per.every((r, i) => r.step === i + 1 && r.xp > 0));
  assert.equal(per.at(-1).complete, true);
  assert.equal(per.at(-1).first, true);
});

test('piano scores pay level with the stage\'s tunes and sets for their length, at every level', () => {
  const g = newGame();
  for (const L of [1, 30, 99, 200, 500].map(resourceLevel)) {
    setLevel(g, 'music', L);
    const rows = islandMethods(g, 'music').filter((m) => m.level <= L);
    const charts = rows.filter((m) => !m.id.startsWith('piano:')), scores = rows.filter((m) => m.id.startsWith('piano:'));
    const best = Math.max(...charts.map((m) => m.perHour));
    for (const s of scores) near(s.perHour, best, `level ${L}: ${s.name}`, 1e-9);
  }
  // Through the real lesson: Mary at tier 99 pays the best chart's rate over her paced length.
  setLevel(g, 'music', resourceLevel(99));
  place(g, STAGES[0]);
  const mary = pianoScoreById('mary');
  islandBook(g).practice.music.push('piano:mary');
  const { xp } = gain(g, 'music', () => finishPianoLesson(g, mary.id, mary.notes.map((n) => n.midi)));
  near(xp, islandRunXp(g, 'music', pianoScoreXp(g, mary)), 'Mary');
  assert.ok(pianoScoreXp(g, mary) > mary.xp * 3, 'a third as much a beat no longer');
  near(musicPaceMs(scoreBeats(mary), mary.bpm), MUSIC_PACE * scoreBeats(mary) * 60000 / mary.bpm, 'paced length');
});

// ---------------- Textile Arts: dyes ----------------

test('Textile Arts, fed by Farming, pays about the gathering average an hour, and an hour\'s farm keeps a weaver going', BALANCE, () => {
  inPlay();
  for (const L of [30, 99, 200, 500].map(resourceLevel)) {
    seedRandom(SEED);
    const g = islandPlayerAt(L, SEED);
    g.skills.xp.farming = xpForLevel(L);
    const { best } = gatherHour(g);
    const avg = GATHER.reduce((a, s) => a + best[s].perHour, 0) / GATHER.length;
    const t = textileHour(g, { ticks: 1200 });
    assert.ok(t, `level ${L}: something to weave from farmed dyes`);
    const x = t.perHour / avg;
    assert.ok(x > 0.85 && x < 1.15, `level ${L}: Textile Arts fed by Farming ${x.toFixed(3)}x the gathering average (${t.how})`);
    assert.ok(t.feeds >= 1, `level ${L}: an hour of farming feeds ${t.feeds.toFixed(2)} hours of ${t.how}`);
  }
});

test('a weaver who doesn\'t farm can buy sireh leaf and butterfly pea and make the mid-level hangings', () => {
  const herbs = SHOPS.hawker.stock.map((s) => s.id);
  for (const id of ['chilli', 'pandan_leaves', 'sireh_leaf', 'butterfly_pea']) assert.ok(herbs.includes(id), `the Hawker Centre sells ${id}`);
  const g = newGame();
  setLevel(g, 'textile_arts', resourceLevel(75));
  g.inventory.add('coins', 5000);
  const straits = TEXTILE_PROJECTS.find((p) => p.id === 'straits_evening');
  for (const [dye, n] of straits.dyes) g.buyItem('hawker', dye, n);
  for (const [dye, n] of straits.dyes) assert.equal(g.inventory.count(dye), n, `bought ${n} ${dye}`);
  place(g, LOOMS[1]);
  assert.equal(finishTextileProject(g, straits.id, straits.steps.map((s) => s.method)), true);
  assert.ok(g.skills.xp.textile_arts > xpForLevel(straits.level));
});

// ---------------- Golden hours, saves ----------------

test('each island skill has golden hours, and they lift its activities\' XP as they do the other life skills\'', () => {
  for (const skill of ISLAND) {
    const w = SKILL_HOURS[skill];
    assert.ok(w && w.when && w.why && w.from !== w.to, `${skill} has a window`);
  }
  GOLDEN.on = true;
  const hour = (SKILL_HOURS.music.from + 1) % 24;
  assert.equal(goldenMult('music', hour), 1.5);
  assert.equal(goldenMult('music', (SKILL_HOURS.music.to + 1) % 24), 1);
  const g = newGame();
  setLevel(g, 'music', 30);
  place(g, STAGES[0]);
  learnIslandTune(g, 'kopi');
  const chart = musicTuneChart('kopi');
  const notes = musicChartNotes(chart);
  islandBook(g).practice.music.push(chart.key);
  const at = (h) => { g.playMs = (h / 24) * 10 * 60 * 1000; return gain(g, 'music', () => performIslandMusic(g, chart.key, notes)).xp; };
  const plain = at((SKILL_HOURS.music.to + 1) % 24), golden = at(hour);
  near(golden, plain * 1.5, 'golden hours', 1e-3);
});

test('an old save loads unchanged: no new saved fields, and the pace clock is never saved', () => {
  ISLAND_PACE.on = true;
  const g = newGame();
  setLevel(g, 'sailing', 42);
  islandBook(g).voyages.push('ubin');
  islandBook(g).practice.sailing.push('changi_basics');
  place(g, LANDINGS.changi);
  sail(g, 'changi_harbour');
  assert.ok(Number.isFinite(g._islandPaceAt));
  saveGame(g);
  const raw = JSON.parse(globalThis.localStorage.getItem(SAVE_KEY));
  assert.equal(JSON.stringify(raw).includes('_islandPaceAt'), false, 'the pace clock stays out of the save');
  assert.deepEqual(Object.keys(raw.islandLife).sort(), Object.keys(restoreIslandLife()).sort(), 'the island book keeps its fields, and no new ones');
  const g2 = new Game(); g2.start();
  assert.ok(loadGame(g2));
  assert.equal(g2._islandPaceAt, undefined, 'a loaded game starts its pace clock afresh: its first activity pays in full');
  assert.ok(g2.skills.level('sailing') >= 42);
  assert.ok(islandBook(g2).practice.sailing.includes('changi_harbour'));
  // A save from before the new routes, walks, hangings and sets: the same book, nothing lost.
  const old = { voyages: ['ubin', 'changi'], photos: ['market'], patterns: ['chilli'], tunes: ['kopi'], performed: ['kopi'],
    practice: { sailing: ['changi_basics'], music: ['tune:kopi:standard', 'piano:mary'], photography: ['kampong_study'], textile_arts: ['project:market_sampler'] },
    textiles: { projects: ['market_sampler'], display: null }, photography: { active: { id: 'kampong_study', step: 1, quality: 1 }, completed: { kampong_study: 3 } } };
  const book = restoreIslandLife(old);
  assert.deepEqual(book.voyages, ['ubin', 'changi']);
  assert.deepEqual(book.practice.music, ['tune:kopi:standard', 'piano:mary']);
  assert.deepEqual(book.photography.active, { id: 'kampong_study', step: 1, quality: 1 });
  assert.equal(book.photography.completed.kampong_study, 3);
  // Every new activity's practice key fits the save's rules.
  for (const key of [...SAILING_PRACTICE.map((e) => e.id), ...PHOTO_WALKS.map((w) => w.id), ...TEXTILE_PROJECTS.map((p) => 'project:' + p.id), ...MUSIC_PROJECTS.map((p) => musicProjectChart(p.id).key)]) {
    assert.ok(/^[a-z0-9][a-z0-9:_-]{0,63}$/.test(key), key);
  }
});
