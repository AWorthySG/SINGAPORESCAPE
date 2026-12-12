// Wau Kite-making (src/data/wau.js, src/game/wau.js): the kite fields and
// benches and where they stand, making kites at the bench (and "Do all"),
// flying at its own pace with gusts to catch, the wind and the storms, kite
// wear, festival day, the kite pole at home, its wiring, its XP an hour (making
// beside the making skills, flying beside the gathering hour), and saves.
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
import { WAU_KITES, KITE_BY_ID, WAU_FIELDS, WAU_RECIPES, FLIGHT_TICKS, GUST_AT, KITE_FLIGHTS, FESTIVAL_EVERY, WEATHER_WIND } from '../src/data/wau.js';
import { WAU_FLY_MULT, wauFlyMult, windAt, isFestival, festivalIn } from '../src/game/wau.js';
import { PRODUCTION_XP_MULT, makeXpMult } from '../src/game/skilling.js';
import { HOME_W, HOME_H } from '../src/game/home.js';
import { SKILL_UNLOCKS, UNLOCKS } from '../src/data/unlocks.js';
import { SKILL_HOURS } from '../src/data/skillhours.js';
import { LIFE_PERKS } from '../src/game/lifeperks.js';
import { SKILL_PETS } from '../src/game/pets.js';
import { PET_ART } from '../src/render/petsprite.js';
import { LIFE_SHORTCUTS, lifeShortcutHint, startLifeSkill } from '../src/game/quickbar.js';
import { SKILL_GUIDES, MAKE_SKILLS, recipesFor, itemOtherUses } from '../src/game/skillguide.js';
import { TRAIN_SKILLS } from '../src/game/foryou.js';
import { tradeRecipes, nextJob, AUTO_KINDS } from '../src/game/autoprocess.js';
import { CHAPTERS } from '../src/data/compendium.js';
import { GATHER_FUN } from '../src/game/gathering.js';
import { FISH_SCHOOL } from '../src/game/fishschool.js';
import { NODE_JACKPOT } from '../src/game/jackpot.js';
import { LEVEL_HAUL } from '../src/game/levelhaul.js';
import { skillIconSVG, itemIconSVG } from '../src/render/icons.js';
import { drawObjectSprite } from '../src/render/sprites.js';
import { drawSkyKite } from '../src/render/wauart.js';
import { actionClipId } from '../src/render/heroanim.js';
import { WEATHER_SLOT_MS, slotWeather } from '../src/render/weather.js';
import { playerAt, gatherHour, GATHER, bestMake, measureMake } from '../tools/balance/productionxp.mjs';
import { flyHour } from '../tools/balance/wauxp.mjs';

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
/** A play time whose weather slot is calm (no storm) at the start of play: windy enough for any kite at its own field. */
const fairSlot = () => { let s = 0; while (slotWeather(s) === 2) s++; return s * WEATHER_SLOT_MS; };
const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => {}), set: (t, k, v) => { t[k] = v; return true; } });

test('Wau Kite-making is a life skill; four kite fields stand on open ground in their regions, the same every boot, two with benches', () => {
  assert.equal(SKILL_BY_ID.wau.name, 'Wau Kite-making');
  for (const layout of [undefined, 'singapore']) {
    globalThis.localStorage = fakeStorage();
    const g = new Game(layout ? { layout } : undefined);
    assert.equal(g.wau.fields.length, WAU_FIELDS.length, `${layout || 'legacy'}: every field placed`);
    assert.equal(g.wau.benches.length, WAU_FIELDS.filter((f) => f.bench).length);
    for (const o of g.wau.fields) assert.equal(g.world.zoneAt(o.x, o.y).name, g.world.zoneAt(...Object.values(g.world.authoredTile(WAU_FIELDS.find((f) => f.id === o.field).anchor))).name);
    const g2 = new Game(layout ? { layout } : undefined);
    assert.deepEqual(g2.wau.fields.map((o) => [o.x, o.y]), g.wau.fields.map((o) => [o.x, o.y]));
  }
  for (const id of ['kite_field', 'wau_bench', 'wau_pole']) {
    assert.ok(OBJECTS[id]);
    assert.doesNotThrow(() => drawObjectSprite(ctx, { objId: id, def: OBJECTS[id], x: 3, y: 3, kite: 'wau_bulan' }, 50, 50, 900));
  }
});

test('the kites: in level order to tier 450, each needing more wind, from logs and feathers (and a bar later), with a knife', () => {
  for (let i = 1; i < WAU_KITES.length; i++) {
    assert.ok(WAU_KITES[i].level > WAU_KITES[i - 1].level && WAU_KITES[i].wind >= WAU_KITES[i - 1].wind && WAU_KITES[i].flyXp > WAU_KITES[i - 1].flyXp, WAU_KITES[i].id);
  }
  for (const k of WAU_KITES) {
    assert.ok(ITEMS[k.id], k.id);
    assert.ok(k.inputs.every(([id]) => ITEMS[id]), `${k.id}'s inputs exist`);
    assert.ok(k.inputs.some(([id]) => ITEMS[id].tags?.includes('log')) && k.inputs.some(([id]) => id === 'feather'), `${k.id}: logs and feathers`);
    assert.ok(itemIconSVG(k.id).includes(`assets/icons/item-${k.id}.webp`), `${k.id} has its own sticker`);
    // Always flies at the windiest field its level allows, storms aside.
    const best = WAU_FIELDS.filter((f) => f.level <= k.level).pop();
    assert.ok(k.wind <= best.breeze, `${k.id} flies at the ${best.id} field in any weather but a storm`);
  }
  assert.equal(WAU_KITES.at(-1).level, resourceLevel(450));
  assert.deepEqual(WAU_FIELDS.map((f) => f.level), [1, 40, 90, 240].map(resourceLevel));
  const benchRecipes = tradeRecipes('wau');
  assert.deepEqual(benchRecipes, WAU_RECIPES);
  assert.deepEqual(benchRecipes.map((r) => r.level), WAU_KITES.map((k) => k.level));
  assert.deepEqual(benchRecipes.map((r) => r.result), WAU_KITES.map((k) => k.id), 'one bench recipe per kite');
  const standard = {
    wau_kucing: [['logs', 2], ['feather', 4]],
    wau_daun: [['oak_logs', 2], ['feather', 6]],
    wau_bulan: [['yew_logs', 2], ['feather', 9]],
    wau_bayan: [['seraya_logs', 2], ['feather', 12], ['rune_bar', 1]],
  };
  for (const [id, inputs] of Object.entries(standard)) assert.deepEqual(benchRecipes.find((r) => r.result === id).inputs, inputs, id);
  assert.ok(AUTO_KINDS.includes('wau'));
});

test('making kites at the bench: refused without a knife or the level, made with them for Wau XP; "Do all" makes the best first', () => {
  const g = newGame(), bench = g.wau.benches[0];
  beside(g, bench);
  for (let i = 0; i < g.inventory.size; i++) { const s = g.inventory.slotAt(i); if (s && ITEMS[s.id]?.tool === 'knife') g.inventory.removeAt(i, s.qty); }
  g.inventory.add('logs', 4); g.inventory.add('feather', 8);
  const r = WAU_RECIPES[0];
  g.startRecipe('wau', r, bench); run(g, 3);
  assert.equal(g.inventory.count('wau_kucing'), 0, 'no knife, no kite');
  g.inventory.add('knife', 1);
  const xp0 = g.skills.xp.wau;
  g.startRecipe('wau', r, bench); run(g, 3);
  assert.equal(g.inventory.count('wau_kucing'), 2);
  assert.ok(g.skills.xp.wau > xp0);
  // Do all: the best kite your level and pack allow first.
  setLevel(g, 'wau', resourceLevel(20));
  g.inventory.add('oak_logs', 2); g.inventory.add('feather', 6); g.inventory.add('logs', 2); g.inventory.add('feather', 4);
  assert.equal(nextJob(g, 'wau').recipe.result, 'wau_daun');
  g.startAll('wau', bench); run(g, 3);
  assert.equal(g.inventory.count('wau_daun'), 1);
  assert.equal(g.inventory.count('wau_kucing'), 3);
});

test('a flight takes its ticks however you tap; a tug in a gust\'s window carries it higher (once a gust); it lands for Wau XP', () => {
  const g = newGame(), sock = g.wau.fields[0];
  g.playMs = fairSlot();
  setLevel(g, 'wau', 1);
  g.inventory.add('wau_kucing', 2);
  beside(g, sock);
  assert.equal(g.wau.tug(), false, 'nothing to tug yet');
  assert.ok(g.wau.fly(sock));
  const xp0 = g.skills.xp.wau;
  let caught = 0;
  for (let t = 0; t < FLIGHT_TICKS - 1; t++) {
    g.update(600);
    for (let k = 0; k < 5; k++) if (g.wau.tug()) caught++;   // tapping like mad
    assert.equal(g.skills.xp.wau, xp0, 'nothing until it lands');
  }
  assert.equal(caught, GUST_AT.length, 'each gust caught once, however many taps');
  g.update(600);
  assert.ok(g.skills.xp.wau > xp0, 'the landing pays');
  assert.equal(g.player.action, null, 'by hand, one flight');
  // A flight with no gusts caught pays less (but still pays), all three half as much again.
  assert.ok(g.wau.flightXp('wau_kucing', 0) > 0 && g.wau.flightXp('wau_kucing', 3) / g.wau.flightXp('wau_kucing', 0) > 1.6);
  assert.equal(g.wau.wear.wau_kucing, 1);
  assert.equal(actionClipId({ type: 'wau', t: 3 }), 'wau_fly');
});

test('auto fly launches again as each kite lands, catches two gusts of three, and wears kites out after their flights', () => {
  const g = newGame(), sock = g.wau.fields[0];
  g.playMs = fairSlot();
  g.inventory.add('wau_kucing', 2);
  beside(g, sock);
  g.toggleAutoGather(true);
  g.defaultObjectAction(sock);
  run(g, (FLIGHT_TICKS + 1) * (KITE_FLIGHTS + 2));
  assert.ok(g.wau.flights >= KITE_FLIGHTS + 1, `${g.wau.flights} flights`);
  assert.equal(g.inventory.count('wau_kucing'), 1, 'the first kite is worn out');
  assert.match(g.autoGatherStatus(), /fly|Kites/i);
  // Two gusts of three: the auto flight's pay.
  const xp0 = g.skills.xp.wau, f0 = g.wau.flights;
  const expected = g.skills.xpAtLevel('wau', g.wau.flightXp('wau_kucing', 2));
  run(g, FLIGHT_TICKS);
  if (g.wau.flights > f0) assert.ok(Math.abs((g.skills.xp.wau - xp0) - expected) < 1e-6);
  // The sky kite draws while it flies.
  assert.doesNotThrow(() => drawSkyKite(ctx, g, 0, 0, 500));
});

test('auto fly waits for wind, then stops after its selected kite wears out', () => {
  const g = newGame(), w = g.wau, sock = w.fields[0];
  const chosen = 'wau_kucing';
  setLevel(g, 'wau', resourceLevel(20));
  g.inventory.add(chosen, 1);
  g.inventory.add('wau_daun', 1);
  w.wear[chosen] = KITE_FLIGHTS - 1;
  beside(g, sock);
  g.toggleAutoGather(true);
  w.wind = () => 0;
  assert.ok(w.fly(sock, chosen));
  g.resolvePlayerAction();
  assert.equal(g.player.action?.t, 0);
  w.wind = () => 100;
  for (let i = 0; i <= FLIGHT_TICKS; i++) g.resolvePlayerAction();
  assert.equal(w.flights, 1);
  assert.equal(g.inventory.count(chosen), 0);
  assert.equal(g.inventory.count('wau_daun'), 1);
  assert.equal(g.player.action, null);
});

test('the wind: each field\'s breeze plus the weather\'s share; storms ground every kite; a heavy kite needs a windy field', () => {
  const storm = (() => { let s = 0; while (slotWeather(s) !== 2) s++; return s; })();
  for (const f of WAU_FIELDS) {
    assert.equal(windAt(f, storm * WEATHER_SLOT_MS + 1), 0, `${f.id} grounded in a storm`);
    for (let s = 0; s < 30; s++) { const w = windAt(f, s * WEATHER_SLOT_MS); if (w) assert.ok(w >= f.breeze && w <= f.breeze + WEATHER_WIND); }
  }
  const g = newGame();
  setLevel(g, 'wau', resourceLevel(450));
  g.inventory.add('wau_angkasa', 1);
  const calmSlot = (() => { let s = 0; while (slotWeather(s) === 2 || windAt(WAU_FIELDS[0], s * WEATHER_SLOT_MS) >= 0.75) s++; return s; })();
  g.playMs = calmSlot * WEATHER_SLOT_MS;
  const sock = g.wau.fields[0];
  assert.match(g.wau.whyNot(sock), /too light/);
  g.playMs = storm * WEATHER_SLOT_MS + 1;
  assert.match(g.wau.whyNot(g.wau.fields.at(-1)), /storm/);
  setLevel(g, 'wau', 1);
  assert.match(g.wau.whyNot(g.wau.fields.at(-1)), new RegExp(`level of ${resourceLevel(240)}\\b`));
});

test('festival day: every seventh day, each flight wins prize money too', () => {
  const g = newGame(), sock = g.wau.fields[0];
  let day = 0;
  while ((day % FESTIVAL_EVERY) !== FESTIVAL_EVERY - 1) day++;
  const fair = (d) => { for (let t = d * DAY_CYCLE_MS; ; t += WEATHER_SLOT_MS) if (slotWeather(Math.floor(t / WEATHER_SLOT_MS)) !== 2) return t; };
  g.playMs = fair(day);
  assert.ok(isFestival(g));
  assert.equal(festivalIn(g), 0);
  g.inventory.add('wau_kucing', 1);
  beside(g, sock);
  const c0 = g.inventory.count('coins');
  g.wau.fly(sock); run(g, FLIGHT_TICKS + 1);
  assert.ok(g.inventory.count('coins') > c0, 'a festival prize');
  assert.ok(g.wau.prizes > 0);
  g.playMs = fair(day + 1);
  assert.ok(!isFestival(g) && festivalIn(g) === FESTIVAL_EVERY - 1);
});

test('the kite pole: hang a kite beside your home, off the plot', () => {
  const g = newGame();
  g.inventory.add('wau_bulan', 1);
  assert.equal(g.wau.hang('wau_bulan'), false, 'no home yet');
  g.inventory.add('coins', 1e6);
  assert.ok(g.home.buy());
  assert.ok(g.wau.hang('wau_bulan'));
  assert.equal(g.inventory.count('wau_bulan'), 0);
  const p = g.wau.pole, o = g.home.origin;
  assert.equal(p.objId, 'wau_pole');
  assert.equal(p.kite, 'wau_bulan');
  assert.ok(p.x < o.x || p.x >= o.x + HOME_W || p.y < o.y || p.y >= o.y + HOME_H, 'off the home plot');
});

test('XP an hour: making kites matches the making skills, and flying the gathering hour, at tiers 30, 99, 200 and 500', BALANCE, () => {
  UNLOCKS.on = GATHER_FUN.on = FISH_SCHOOL.on = NODE_JACKPOT.on = LEVEL_HAUL.on = true;   // as the tools measure it (seed.mjs puts them back)
  for (const L of [30, 99, 200, 500].map(resourceLevel)) {
    const g = playerAt(L, 20261112);
    const { perItem, best } = gatherHour(g);
    const avg = GATHER.reduce((a, s) => a + best[s].perHour, 0) / GATHER.length;
    const m = bestMake(g, 'wau', perItem);
    const make = measureMake(g, m.r, 6) / m.hours;
    assert.ok(make / avg > 0.85 && make / avg < 1.15, `level ${L}: making ${m.r.result}, ${(make / avg).toFixed(2)}x the gathering (and making) average`);
    const fly = flyHour(g, 1500).xp;
    assert.ok(fly / avg > 0.85 && fly / avg < 1.15, `level ${L}: flying ${(fly / avg).toFixed(2)}x the gathering average`);
  }
});

test('kite making and flying pay their original XP multiples at each new unlock level', () => {
  for (const [tier, m] of WAU_FLY_MULT) assert.ok(Math.abs(wauFlyMult(resourceLevel(tier)) - m) < 1e-9, `flying tier ${tier}`);
  for (const [tier, m] of PRODUCTION_XP_MULT.wau) assert.ok(Math.abs(makeXpMult('wau', resourceLevel(tier)) - m) < 1e-9, `making tier ${tier}`);
});

test('Wau Kite-making is wired in: guide, unlocks and teleport, golden hours, life perk, pet, shortcut, For you, icon, compendium', () => {
  assert.ok(SKILL_GUIDES.wau.use && SKILL_GUIDES.wau.where.every((id) => OBJECTS[id]));
  assert.ok(MAKE_SKILLS.includes('wau') && TRAIN_SKILLS.includes('wau'));
  assert.deepEqual(recipesFor('wau').map((r) => [r.output.id, r.inputs.map(({ id, qty }) => [id, qty])]),
    WAU_RECIPES.map((r) => [r.result, r.inputs]), 'the guide lists each bench recipe once with its actual ingredients');
  assert.ok(itemOtherUses('wau_bulan').some((u) => u.kind === 'fly'));
  assert.deepEqual(SKILL_UNLOCKS.wau.map((u) => u.level), [10, 25, 50, 75, 99]);
  assert.equal(SKILL_UNLOCKS.wau.find((u) => u.teleport).teleport, 'marina_bay');
  assert.ok(SKILL_HOURS.wau && LIFE_PERKS.wau && SKILL_PETS.wau && PET_ART.has('pet_wau'));
  assert.ok(skillIconSVG('wau').includes('assets/icons/skill-wau.webp'));
  assert.ok(JSON.stringify(CHAPTERS).includes('"wau-kites"'));
  assert.ok(LIFE_SHORTCUTS.includes('wau'));
  const g = newGame();
  assert.match(lifeShortcutHint(g, 'wau'), /Nothing to make/);
  g.inventory.add('wau_kucing', 1);
  assert.match(lifeShortcutHint(g, 'wau'), /Fly/);
  assert.ok(startLifeSkill(g, 'wau'));
  assert.ok(g.autoGather);
});

test('a save from before Wau Kite-making loads at level 1; a new save round-trips the wear, totals and the kite at home', () => {
  const g = newGame();
  assert.ok(saveGame(g));
  const raw = JSON.parse(globalThis.localStorage.getItem(SAVE_KEY));
  delete raw.skills.wau; delete raw.wau;
  globalThis.localStorage.setItem(SAVE_KEY, JSON.stringify(raw));
  const g2 = new Game();
  assert.ok(loadGame(g2));
  assert.equal(g2.skills.level('wau'), 1);
  assert.deepEqual(g2.wau.wear, {});
  setLevel(g2, 'wau', resourceLevel(75));
  g2.wau.wear.wau_helang = 3; g2.wau.flights = 41; g2.wau.prizes = 900;
  g2.inventory.add('coins', 1e6); g2.home.buy();
  g2.inventory.add('wau_merak', 1); g2.wau.hang('wau_merak');
  saveGame(g2);
  const g3 = new Game();
  assert.ok(loadGame(g3));
  assert.deepEqual(g3.wau.wear, { wau_helang: 3 });
  assert.equal(g3.wau.flights, 41);
  assert.equal(g3.wau.prizes, 900);
  assert.equal(g3.wau.hung, 'wau_merak');
  assert.equal(g3.wau.pole?.kite, 'wau_merak', 'the pole is back up');
  assert.equal(g3.skills.level('wau'), resourceLevel(75));
  const bad = new Game();
  bad.wau.load({ wear: { nope: 3, wau_bulan: 99 }, hung: 'nope', flights: -5 });
  assert.deepEqual(bad.wau.wear, { wau_bulan: KITE_FLIGHTS - 1 });
  assert.equal(bad.wau.hung, null);
  assert.equal(bad.wau.flights, 0);
});
