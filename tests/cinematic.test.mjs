// Cinematic touches (src/game/cinematics.js, src/ui/cinematicui.js): region
// title cards (once a session, grand the first time ever, saved), boss
// entrances (once per boss per session, a 'bossIntro' event, none under Reduce
// motion) and the camera's walking look-ahead (bounded, eases back, none in a fight).
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { saveGame, clearSave } from '../src/game/save.js';
import { SAVE_KEY } from '../src/config.js';
import { Camera } from '../src/engine/camera.js';
import {
  Cinematics, BOSS_INTRO_MS, TITLE_CARD_MS, TITLE_GRAND_MS, TITLE_FIGHT_MS, TITLE_GAP_MS, GRAND_ZOOM_OUT,
  LEAD_MAX, leadTarget, grandZoom, letterboxCurve, titleAlpha,
} from '../src/game/cinematics.js';
import { REGION_TAGLINES, regionTagline } from '../src/data/regiontaglines.js';
import { REGION_POSTCARDS } from '../src/data/postcards.js';
import { installCinematicUI } from '../src/ui/cinematicui.js';

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
const freshGame = () => {
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('swordsman');
  g.ui = new Proxy({}, { get: () => () => {} });
  return g;
};
function fakeGame() {
  const pos = { x: 1000, y: 1000 };
  const events = [];
  const g = {
    player: { alive: true, renderCenter: () => ({ x: pos.x, y: pos.y }) },
    camera: new Camera(), hitStop: 0, reduceMotion: false,
    addShake() {}, bus: { emit: (e, p) => events.push([e, p]) },
  };
  g.camera.resize(800, 600, 1, 1);
  return { g, pos, events };
}
const run = (cine, g, ms, step = 16) => { for (let t = 0; t < ms; t += step) cine.update(g, step); };

// ---------------- Region title cards ----------------
test('a region card shows once a session; the first time ever it is the grand one', () => {
  const { g, events } = fakeGame();
  const cine = new Cinematics();
  assert.equal(cine.enterRegion('Chinatown', { levels: 'Monsters level 5–9' }), true);
  const tc = cine.title;
  assert.equal(tc.grand, true, 'never seen before: grand');
  assert.equal(tc.dur, TITLE_GRAND_MS);
  assert.equal(tc.line, regionTagline('Chinatown'));
  assert.equal(tc.levels, 'Monsters level 5–9');
  assert.ok(cine.seenRegions.has('Chinatown'), 'remembered for the save');
  cine.update(g, 16);
  assert.deepEqual(events.filter(([e]) => e === 'titleCard').map(([, p]) => p.name), ['Chinatown'], 'the page is told once');
  run(cine, g, TITLE_GRAND_MS + TITLE_GAP_MS);
  assert.equal(cine.title, null, 'faded away');
  assert.equal(cine.enterRegion('Chinatown'), false, 'not again this session');
  // A new session: the plain card, not the grand one.
  const next = new Cinematics();
  next.seenRegions = new Set(cine.seenRegions);
  assert.equal(next.enterRegion('Chinatown'), true);
  assert.equal(next.title.grand, false);
  assert.equal(next.title.dur, TITLE_CARD_MS);
});

test('arriving mid-fight: a short plain card, and the grand one waits', () => {
  const { g } = fakeGame();
  const cine = new Cinematics();
  cine.inFight = true;
  assert.equal(cine.enterRegion('Bukit Timah'), true);
  assert.equal(cine.title.grand, false);
  assert.equal(cine.title.dur, TITLE_FIGHT_MS);
  assert.ok(!cine.seenRegions.has('Bukit Timah'), 'its grand card is still to come');
  run(cine, g, TITLE_FIGHT_MS + 16);
  assert.equal(cine.title, null, 'gone quickly');
});

test('a card waits behind the title screen, then plays in full', () => {
  const { g, events } = fakeGame();
  const cine = new Cinematics();
  cine.enterRegion('Kampong Glam');
  cine.held = true;
  run(cine, g, 10000);
  assert.ok(cine.title && cine.title.t === 0, 'held');
  assert.equal(events.length, 0);
  cine.held = false;
  cine.update(g, 16);
  assert.equal(events[0][0], 'titleCard');
});

test('the grand card breathes the camera out and back; Reduce motion keeps it still', () => {
  assert.equal(grandZoom(0), 1);
  assert.ok(Math.abs(grandZoom(TITLE_GRAND_MS / 2) - (1 - GRAND_ZOOM_OUT)) < 1e-9);
  assert.equal(grandZoom(TITLE_GRAND_MS), 1);
  const { g } = fakeGame();
  const cine = new Cinematics();
  cine.enterRegion('Marina Bay');
  let lo = 1;
  for (let t = 0; t < TITLE_GRAND_MS; t += 16) { cine.update(g, 16); lo = Math.min(lo, cine.zoomK); }
  assert.ok(lo < 1 - GRAND_ZOOM_OUT * 0.5 && lo >= 1 - GRAND_ZOOM_OUT - 1e-6, `eased out (${lo})`);
  run(cine, g, 4000);
  assert.equal(cine.zoomK, 1, 'and back');
  const calm = fakeGame();
  calm.g.reduceMotion = true;
  const still = new Cinematics();
  still.enterRegion('Marina Bay');
  for (let t = 0; t < TITLE_GRAND_MS; t += 16) { still.update(calm.g, 16); assert.equal(still.zoomK, 1); }
  assert.ok(titleAlpha(TITLE_GRAND_MS / 2, TITLE_GRAND_MS) === 1 && titleAlpha(TITLE_GRAND_MS, TITLE_GRAND_MS) === 0);
});

test('every region has a tagline, short enough for a phone', () => {
  for (const name of Object.keys(REGION_POSTCARDS)) assert.ok(regionTagline(name), `${name} has a tagline`);
  for (const [name, line] of Object.entries(REGION_TAGLINES)) {
    assert.ok(line.length <= 56, `${name}: "${line}" is short`);
    assert.doesNotMatch(line, /\b(color|armor|neighbor|center)\b/i, 'British spelling');
  }
  assert.equal(regionTagline('Nowhere'), '');
});

test('seen regions are saved, and older saves count the regions already visited', () => {
  const g = freshGame();
  assert.ok(g.cine.seenRegions.has('Kampong Glam'), 'the home town greeted on a new game');
  g.cine.seenRegions.add('Pulau Ubin');
  saveGame(g);
  const again = new Game(); again.start();
  assert.deepEqual([...again.cine.seenRegions].sort(), ['Kampong Glam', 'Pulau Ubin']);
  // An older save, from before the field.
  const data = JSON.parse(localStorage.getItem(SAVE_KEY));
  delete data.seenRegions;
  data.zonesVisited = ['Kampong Glam', 'Chinatown'];
  localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  const old = new Game(); old.start();
  assert.ok(old.cine.seenRegions.has('Chinatown'), 'no grand card for a place already known');
  assert.ok(!old.cine.seenRegions.has('Pulau Ubin'));
});

test('walking into a region for the first time ever in the game gives the grand card with its levels', () => {
  const g = freshGame();
  g.cine._titleAt = -1e9;
  const z = g.world.zones.find((zz) => zz.name === 'Pulau Ubin');
  let spot = null;
  for (let y = z.y0; y <= z.y1 && !spot; y++) for (let x = z.x0; x <= z.x1 && !spot; x++) if (!g.world.isBlocked(x, y)) spot = { x, y };
  g.player.x = g.player.tx = spot.x; g.player.y = g.player.ty = spot.y;
  g.updateRegion();
  assert.equal(g.cine.title?.name, 'Pulau Ubin');
  assert.equal(g.cine.title.grand, true);
  assert.match(g.cine.title.levels, /^Monsters level \d+–\d+$/);
});

// ---------------- Boss entrances ----------------
const fakeBoss = (pos, id = 'boar_king') => ({ npcId: id, name: 'The Boar King', alive: true, def: { boss: true, level: 19, armourType: 'thick' }, renderCenter: () => ({ x: pos.x + 200, y: pos.y }) });

test('a boss entrance: once per boss per session, tells the bus, letterbox in and out', () => {
  const { g, pos, events } = fakeGame();
  const cine = new Cinematics();
  const boss = fakeBoss(pos);
  assert.equal(cine.bossEngaged(boss), true);
  assert.equal(cine.intro.plate, 'Level 19 · Thick-hided', 'its title plate');
  cine.update(g, 16);
  assert.deepEqual(events.filter(([e]) => e === 'bossIntro'), [['bossIntro', 'boar_king']]);
  run(cine, g, BOSS_INTRO_MS + 32);
  assert.equal(cine.intro, null);
  assert.equal(events.filter(([e]) => e === 'bossIntroEnd').length, 1);
  // Auto battle grinding the same boss: never again this session.
  for (let i = 0; i < 5; i++) assert.equal(cine.bossEngaged(boss), false);
  assert.equal(events.filter(([e]) => e === 'bossIntro').length, 1);
  assert.equal(letterboxCurve(-1), 0); assert.equal(letterboxCurve(BOSS_INTRO_MS / 2), 1); assert.equal(letterboxCurve(BOSS_INTRO_MS), 0);
  assert.ok(BOSS_INTRO_MS >= 1200 && BOSS_INTRO_MS <= 1800, 'about a second and a half');
});

test('no boss entrance under Reduce motion (and none sprung later that session)', () => {
  const g = freshGame();
  g.reduceMotion = true;
  const p = g.player;
  const boss = g.npcs.find((n) => n.def.boss && !n.def.fixed);
  boss.def = { ...boss.def, maxHit: 0, abilities: [] };
  boss.hp = boss.maxHp = 1e9;
  boss.x = boss.tx = p.x + 3; boss.y = boss.ty = p.y;
  boss.target = p;
  g._near = null;
  const intros = [];
  g.bus.on('bossIntro', (id) => intros.push(id));
  g.update(600);
  assert.equal(g.cine.intro, null);
  g.reduceMotion = false;
  boss.target = null; g.update(600);
  boss.target = p; g.update(600);
  assert.equal(g.cine.intro, null, 'still none for that boss');
  assert.deepEqual(intros, []);
});

test('the game plays on through an entrance: the intro is only for show', () => {
  const g = freshGame();
  const p = g.player;
  const boss = g.npcs.find((n) => n.def.boss && !n.def.fixed);
  boss.def = { ...boss.def, maxHit: 0, abilities: [] };
  boss.hp = boss.maxHp = 1e9;
  boss.x = boss.tx = p.x + 3; boss.y = boss.ty = p.y;
  boss.target = p;
  g._near = null;
  const intros = [];
  g.bus.on('bossIntro', (id) => intros.push(id));
  const ticks = g.tickCount;
  for (let t = 0; t < BOSS_INTRO_MS; t += 100) g.update(100);
  assert.deepEqual(intros, [boss.npcId]);
  assert.ok(g.tickCount > ticks, 'ticks kept running');
  assert.ok(p.alive);
});

// ---------------- Camera look-ahead ----------------
test('look-ahead: bounded, leads where you walk, nothing in a fight or under Reduce motion', () => {
  const walk = leadTarget(32 / 600, 0);
  assert.ok(walk.x >= 32 && walk.x <= LEAD_MAX, `a walk leads about a tile (${walk.x})`);
  const run = leadTarget(0.5, 0.5);
  assert.ok(Math.abs(Math.hypot(run.x, run.y) - LEAD_MAX) < 1e-9, 'capped');
  assert.ok(LEAD_MAX >= 32 && LEAD_MAX <= 64, 'one to two tiles at most');
  assert.deepEqual(leadTarget(0.2, 0, { fighting: true }), { x: 0, y: 0 });
  assert.deepEqual(leadTarget(0.2, 0, { calm: true }), { x: 0, y: 0 });
});

test('look-ahead eases in while walking, back to centre on a stop and in a fight', () => {
  const { g, pos } = fakeGame();
  const cine = new Cinematics();
  for (let i = 0; i < 90; i++) { pos.y += 32 / 600 * 16; cine.update(g, 16); }
  assert.ok(cine.lead.y > 30 && cine.lead.y <= LEAD_MAX + 1e-6, `leads down (${cine.lead.y})`);
  assert.ok(Math.abs(cine.lead.x) < 1e-6);
  assert.ok(Math.abs(cine.focus.y - (pos.y + cine.lead.y)) < 1e-9, 'the camera follows the led point');
  let prev = cine.lead.y;
  for (let i = 0; i < 120; i++) { cine.update(g, 16); assert.ok(cine.lead.y <= prev + 1e-9, 'eases back without overshoot'); prev = cine.lead.y; }
  assert.ok(cine.lead.y < 1, 'settled on you');
  // Walking in a fight: the lead stays home, so the target stays framed.
  cine.inFight = true;
  for (let i = 0; i < 90; i++) { pos.x += 32 / 600 * 16; cine.update(g, 16); }
  assert.ok(Math.abs(cine.lead.x) < 0.5, `none in a fight (${cine.lead.x})`);
  // Taps still land: the camera converts through the same centre it is drawn at.
  g.camera.follow(cine.focus.x, cine.focus.y, 1);
  const s = g.camera.worldToScreen(pos.x, pos.y), w = g.camera.screenToWorld(s.x, s.y);
  assert.ok(Math.abs(w.x - pos.x) < 1e-6 && Math.abs(w.y - pos.y) < 1e-6);
});

test('the page overlay stays out of the way headless', () => {
  assert.equal(installCinematicUI({ bus: null, cine: new Cinematics() }), null);
});
