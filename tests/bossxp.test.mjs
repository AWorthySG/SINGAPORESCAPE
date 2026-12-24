// The compact boss bar (src/ui/bossbar.js) and the XP display's bookkeeping
// (src/game/xptrack.js): short numbers, the bar's text and mechanic badge,
// threat colours, the running XP counter, rolling XP/hour, milestone levels,
// and the saved XP display setting.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { Game } from '../src/game/game.js';
import { foeLevelXpPercent } from '../src/game/combat.js';
import { CHAMPION_XP_MULT } from '../src/game/npc.js';
import { saveGame, clearSave } from '../src/game/save.js';
import { SAVE_KEY, TICK_MS } from '../src/config.js';
import { hudNumber, chebyshev } from '../src/core/utils.js';
import { startMechanic } from '../src/game/bossmech.js';
import { lifeText, bossBarModel, bossBarOpponent, foeThreat, mechBadge, watchBossBarSize } from '../src/ui/bossbar.js';
import { XpDisplay } from '../src/ui/xpdisplay.js';
import {
  XpTracker, XP_IDLE_MS, XP_RATE_WINDOW_MS, XP_RATE_MIN_SPAN_MS, XP_RUN_SKILLS,
  crossesMilestone, xpDisplayMode, nextXpDisplay, XP_DISPLAY_MODES,
} from '../src/game/xptrack.js';

const css = readFileSync(new URL('../styles/main.css', import.meta.url), 'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
function freshGame() {
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseStartingStyle('melee');
  g.ui = new Proxy({}, { get: () => () => {} });
  return g;
}
// An enemy beside the player, frozen so only its scripted mechanic runs.
function foeBeside(g, id) {
  const p = g.player;
  g.npcs = g.npcs.filter((n) => chebyshev(n.x, n.y, p.x, p.y) > 20);
  const t = g._nearestFree(p.x + 2, p.y);
  const foe = g.spawnNpc(id, t.x, t.y, { wander: 0 });
  foe.hp = foe.maxHp = 10000;
  foe.target = p;
  foe._combatAI = () => {};
  return foe;
}

test('regular monsters, champions and bosses share the same level-gap curve and 10× cap', () => {
  for (const [level, pct] of [[50, 0], [100, 0], [125, 25], [150, 50], [200, 100],
    [300, 133.3], [500, 200], [750, 250], [1000, 300], [80000, 300]]) {
    for (const kind of [{}, { champion: true }, { boss: true }]) {
      assert.equal(foeLevelXpPercent(100, { ...kind, level }), pct);
    }
  }
  assert.equal(foeLevelXpPercent(10000, { level: 10001 }), .1);
  assert.equal(foeLevelXpPercent(10000, { level: 99999 }), 299.9);
  assert.equal(foeLevelXpPercent(0, { level: 80000 }), 0);
  assert.equal(foeLevelXpPercent(100, {}), 0);
});

test('area damage uses each foe’s own bonus, excluding raid XP and leaving healing unchanged', () => {
  const game = freshGame();
  game.fightLevel = () => 100;
  const boss = foeBeside(game, 'chilli_crab');
  boss.def = { ...boss.def, level: 200, hpScale: 1 };
  const mob = (level, props = {}) => ({
    x: boss.x, y: boss.y, hp: 100, alive: true, attackable: true, target: game.player,
    def: { level }, takeDamage(n) { this.hp -= n; }, ...props,
  });
  const foes = [boss, mob(150), mob(50), mob(300, { champion: true }), mob(900, { townRaid: true })];
  game._actionNpcs = () => foes;
  game._aoeCrit = dmg => ({ dmg });
  const rate = game.combatXpMult();
  for (const [i, factor] of [2, 1.5, 1, 2.333, 0].entries()) {
    assert.ok(Math.abs(game.combatXpMult(foes[i], rate) - rate * factor) < 1e-8);
  }
  let xp = 0;
  game.skills.addXp = (skill, amount) => { if (skill === 'magic') xp += amount; };
  game.spawnHitSparks = game.addHitsplat = () => {};
  const dealt = game._spellSplash({ x: boss.x, y: boss.y }, 10, { element: 'wind' }, false);
  assert.equal(dealt, 50);
  assert.ok(Math.abs(xp - (20 + 15 + 10 + 23.33) * .75 * rate) < 1e-8);
});

test('regular and champion kills pay the gap once on each part of the reward, including elite progress', () => {
  for (const champion of [false, true]) {
    const game = freshGame(), foe = foeBeside(game, 'goblin');
    game.fightLevel = () => 100;
    foe.def = { ...foe.def, level: 150, hpScale: 1 };
    foe.champion = champion;
    const attack = [], log = [];
    game.msg = text => log.push(text);
    game.skills.addXp = (skill, amount) => {
      if (skill === 'attack') attack.push(amount);
      return amount;
    };
    const multiplier = champion ? CHAMPION_XP_MULT : 1;
    // A former 10,000 HP fight now has 12,000 HP and pays for 11,000.
    foe.hp = foe.maxHp = 12000;
    const advanced = champion ? 5500 * .3 * multiplier : 0;
    if (champion) {
      foe.eliteLowestHp = foe.hp = 6000;
      game._payEliteProgress(foe);
      game._payEliteProgress(foe);
      assert.ok(Math.abs(foe.eliteXpPaid - advanced) < 1e-8);
      assert.equal(attack.length, 1);
      assert.ok(Math.abs(attack[0] - advanced * 4 * game.combatXpMult(foe)) < 1e-8);
    }
    game.killNpc(foe);
    const owed = (11000 * multiplier - 3000 - advanced) * 4;
    assert.ok(Math.abs(attack[champion ? 1 : 0] - owed * game.combatXpMult() * 1.5) < 1e-8);
    assert.ok(log.some(line => line.includes('Level gap +50% XP')));
  }
});

test('boss progress is paid once and the kill bonus uses the same rate as the remaining HP reward', () => {
  const game = freshGame(), boss = foeBeside(game, 'chilli_crab');
  boss.def = { ...boss.def, level: 200, hpScale: 1, siege: 1 };
  game.fightLevel = () => 100;
  const attack = [];
  game.skills.addXp = (skill, amount) => {
    if (skill === 'attack') attack.push(amount);
    if (attack.length === 2) game.fightLevel = () => 200;
    return amount;
  };
  boss.maxHp = 12000;
  boss.eliteLowestHp = boss.hp = 6000;
  game._payEliteProgress(boss);
  game._payEliteProgress(boss);
  assert.ok(Math.abs(boss.eliteXpPaid - 1650) < 1e-8);
  assert.equal(attack.length, 1);
  assert.ok(Math.abs(attack[0] - 1650 * 4 * game.combatXpMult() * 2) < 1e-8);
  game.killNpc(boss);
  const rate = game.combatXpMult() * 2; // includes the new kill streak
  assert.ok(Math.abs(attack[1] - (11000 - 3000 - 1650) * 4 * rate) < 1e-8);
  assert.equal(attack[2], Math.round(200 * 4400 * rate));
});

test('hudNumber: short HUD numbers with one decimal once shortened', () => {
  assert.equal(hudNumber(0), '0');
  assert.equal(hudNumber(999), '999');
  assert.equal(hudNumber(999.7), '999');
  assert.equal(hudNumber(1000), '1.0K');
  assert.equal(hudNumber(1234), '1.2K');
  assert.equal(hudNumber(12345), '12.3K');
  assert.equal(hudNumber(3_400_000), '3.4M');
  assert.equal(hudNumber(999_900_000), '999.9M');
  assert.equal(hudNumber(999_960), '1.0M', 'rounding rolls up to the next unit');
  assert.equal(hudNumber(1e9), '1.0B');
  assert.equal(hudNumber(-1500), '-1.5K');
  assert.equal(hudNumber('nope'), '0');
});

test('lifeText: short life and a percent that never rounds to 0 or 100 while it is wrong to', () => {
  assert.equal(lifeText(999_900_000, 1_000_000_000), '999.9M · 99.9%');
  assert.equal(lifeText(500, 500), '500 · 100%');
  assert.equal(lifeText(499, 500), '499 · 99.8%');
  assert.equal(lifeText(999_999, 1_000_000), '1.0M · 99.9%', 'hurt is never "100%"');
  assert.equal(lifeText(1, 1_000_000), '1 · 0.1%', 'alive is never "0.0%"');
  assert.equal(lifeText(0, 500), '0 · 0%');
  assert.equal(lifeText(-5, 500), '0 · 0%');
});

test('boss bar model: name, level, life and a threat; no mechanic badge in a plain fight', () => {
  const g = freshGame();
  const boss = foeBeside(g, 'chilli_crab');
  boss.hp = 7500;
  const m = bossBarModel(g, boss);
  assert.equal(m.kind, 'boss');
  assert.equal(m.name, boss.name);
  assert.equal(m.level, `Lv ${boss.def.level}`);
  assert.equal(m.life, '7.5K · 75.0%');
  assert.equal(m.pct, 75);
  assert.ok(['easy', 'even', 'danger'].includes(m.threat));
  assert.equal(m.warning, null);
});

test('boss bar badge: healers, the safe circle and a cast with its timing (no boss shields any more)', () => {
  const g = freshGame();
  const crab = foeBeside(g, 'chilli_crab');   // once a style shield, now a safe circle
  startMechanic(g, crab);
  const sc = mechBadge(g, crab);
  assert.equal(sc.kind, 'circle');
  assert.ok(sc.title.includes('green circle'), 'the full prompt stays as its tooltip');
  assert.equal(sc.seconds, Math.ceil((crab.mech.until - g.tickCount) * TICK_MS / 1000));

  const g2 = freshGame();
  const chief = foeBeside(g2, 'goblin_warchief');
  startMechanic(g2, chief);
  const ad = mechBadge(g2, chief);
  assert.equal(ad.kind, 'adds');
  assert.match(ad.text, /^Defeat healers ×\d+$/);
  assert.ok(ad.seconds > 0, 'the countdown uses the time until the healers leave');

  const at = g2.playerTile();
  const hit = { npc: chief, cx: at.x, cy: at.y, r: 0, fireTick: g2.tickCount + 1 };
  g2.hazards.push(hit);
  const healer = chief.mech.adds[0];
  chief.wounds = { bleed: [{}, {}] };
  healer.wounds = { poison: [{}, {}, {}] };
  healer.slowTicks = 2;
  g2.player.setAction({ type: 'attack', npc: healer });
  const busy = bossBarModel(g2, chief);
  assert.equal(busy.warning.kind, 'hazard', 'an imminent hit at the player owns the one warning');
  assert.equal(busy.warning.seconds, Math.ceil(TICK_MS / 1000));
  hit.cx++;
  assert.equal(bossBarModel(g2, chief).warning.kind, 'adds', 'the instruction returns to the healers once clear');
  assert.equal(busy.target, healer.name, 'the pinned boss bar identifies the current target');
  const stacks = (effects) => effects.map(({ id, stacks }) => [id, stacks]);
  assert.deepEqual(stacks(busy.debuffs), [['bleed', 2]], 'the pinned boss retains its own debuffs');
  assert.deepEqual(stacks(busy.targetDebuffs), [['poison', 3], ['chill', 1]], 'the selected healer has a separate readout');
  g2.player.setAction({ type: 'attack', npc: chief });
  assert.deepEqual(bossBarModel(g2, chief).targetDebuffs, [], 'returning to the boss clears the secondary badges');

  g2.player.clearAction();
  g2.worldSelection = g2.interactTarget = { kind: 'npc', ref: healer };
  assert.equal(bossBarModel(g2, chief).target, healer.name, 'an explicitly selected healer also gets a portrait');
  healer.hp = 0;
  assert.equal(bossBarModel(g2, chief).target, null, 'a defeated healer clears immediately');
  healer.hp = 1;
  g2.tickCount = chief.mech.until;
  assert.equal(bossBarModel(g2, chief).target, null, 'the healer portrait expires with the phase');

  const g3 = freshGame();
  const boar = foeBeside(g3, 'boar_king');
  startMechanic(g3, boar);
  assert.equal(mechBadge(g3, boar).kind, 'circle');
  assert.equal(bossBarModel(g3, boar).warning.kind, 'circle', 'the safe spot gives its own instruction');

  const g4 = freshGame();
  const snake = foeBeside(g4, 'reservoir_serpent');
  startMechanic(g4, snake);
  const c = mechBadge(g4, snake);
  assert.equal(c.kind, 'cast');
  assert.ok(c.cast.dur > 0, 'the cast bar knows how long the cast takes');
  assert.equal(c.text, 'Interrupt with a skill');
  assert.equal(bossBarModel(g4, snake).warning.seconds, Math.ceil(c.cast.dur / 1000));
  assert.equal(bossBarModel(g4, snake).warning.kind, 'cast');
});

test('the engaged boss keeps the bar when a nearby champion joins or a healer is selected', () => {
  const player = { x: 0, y: 0 };
  const chief = { x: 2, y: 0, def: { boss: true }, alive: true, target: player };
  const champion = { x: 1, y: 0, def: {}, champion: true, alive: true, target: player };
  const healer = { x: 3, y: 0, def: {}, alive: true, attackable: true, mechHealer: chief };
  const game = { player, npcs: [champion, chief, healer] };
  assert.equal(bossBarOpponent(game), chief);
  player.target = healer;
  assert.equal(bossBarOpponent(game), chief);
  chief.alive = false;
  assert.equal(bossBarOpponent(game), champion);
});

test('threat: green well below you, gold near you, red for a boss you could not beat', () => {
  const g = freshGame();
  const cl = g.fightLevel();
  const foe = (level, extra = {}) => ({ def: { level, ...extra }, hp: 100, maxHp: 100, npcId: 'x' });
  assert.equal(foeThreat(g, foe(1)), cl > 6 ? 'easy' : 'even');
  assert.equal(foeThreat(g, foe(cl)), 'even');
  assert.equal(foeThreat(g, foe(cl + 200)), 'danger');
  const boss = foeBeside(g, 'chilli_crab');
  boss.def = { ...boss.def, level: cl + 500 };
  assert.equal(foeThreat(g, boss), 'danger', 'auto battle would not take it on');
});

test('XP counter: gains add up into one run; a pause of XP_IDLE_MS starts a new one', () => {
  const t = new XpTracker();
  t.add('mining', 40, 0);
  t.add('mining', 60, 1000);
  t.add('smithing', 25, 2500);
  assert.equal(t.total(2600), 125);
  assert.deepEqual(t.run.skills, ['mining', 'smithing']);
  assert.equal(t.last, 'smithing');
  t.add('mining', 10, 2700);
  assert.deepEqual(t.run.skills, ['smithing', 'mining'], 'the latest skill moves to the end');
  assert.ok(t.active(2700 + XP_IDLE_MS - 1));
  assert.ok(!t.active(2700 + XP_IDLE_MS), 'goes idle');
  assert.equal(t.total(2700 + XP_IDLE_MS), 0);
  t.add('woodcutting', 5, 2700 + XP_IDLE_MS + 10);
  assert.equal(t.run.total, 5, 'a fresh run');
  assert.deepEqual(t.run.skills, ['woodcutting']);
  t.add('mining', 0, 9000);
  t.add('mining', -3, 9000);
  assert.equal(t.run.total, 5, 'nothing for no gain');
  const many = new XpTracker();
  for (let i = 0; i < 9; i++) many.add(`s${i}`, 1, i);
  assert.equal(many.run.skills.length, XP_RUN_SKILLS, 'only the latest few icons');
});

test('XP/hour: a rolling rate over the window, at least a minute long', () => {
  const t = new XpTracker();
  assert.equal(t.ratePerHour('mining', 0), 0);
  t.add('mining', 100, 0);
  assert.equal(t.ratePerHour('mining', 1000), 6000, 'a first gain counts over a minute, not one second');
  // 100 XP every 6 seconds for 5 minutes: 60,000 XP/h.
  const r = new XpTracker();
  for (let ms = 0; ms <= 300000; ms += 6000) r.add('fishing', 100, ms);
  const rate = r.ratePerHour('fishing', 300000);
  assert.ok(Math.abs(rate - 61200) < 2000, `about 60K/h (${rate})`);
  assert.ok(r.buckets.get('fishing').length <= Math.ceil(300000 / 15000) + 1, 'kept in coarse buckets');
  // Stop training: the rate decays and, past the window, is gone.
  assert.ok(r.ratePerHour('fishing', 600000) < rate);
  assert.equal(r.ratePerHour('fishing', 300000 + XP_RATE_WINDOW_MS + 1), 0);
  assert.ok(XP_RATE_MIN_SPAN_MS >= 60000);
});

test('milestone levels: every tenth and 99 get the big celebration; the rest a toast', () => {
  assert.equal(crossesMilestone(8, 9), false);
  assert.equal(crossesMilestone(9, 10), true);
  assert.equal(crossesMilestone(41, 43), false);
  assert.equal(crossesMilestone(98, 99), true);
  assert.equal(crossesMilestone(99, 100), true);
  assert.equal(crossesMilestone(101, 105), false);
  assert.equal(crossesMilestone(101, 125), true, 'a big jump always holds one');
});

test('the combat XP display queues per-skill gains while keeping the full XP total', () => {
  const delays = [];
  const pills = [];
  const ui = { game: { xpDisplay: 'skill' }, _combatHud: true, _soon: (_key, _render, delay) => delays.push(delay) };
  const display = new XpDisplay(ui);
  display._root = () => ({});
  display._pill = (skill, amount) => pills.push([skill, amount]);
  display.onXp({ skill: 'attack', amount: 12 });
  display.onXp({ skill: 'attack', amount: 8 });
  display.onXp({ skill: 'defence', amount: 10 });
  assert.deepEqual([...display._combatGains], [['attack', 20], ['defence', 10]]);
  assert.equal(display.track.run.total, 30);
  assert.deepEqual(pills, []);
  assert.ok(delays.every((ms) => ms >= 1000));
});

test('XP display setting: Combined by default, cycles, and is saved (older saves: Combined)', () => {
  const g = freshGame();
  assert.equal(xpDisplayMode(g), 'combined');
  assert.deepEqual(XP_DISPLAY_MODES, ['combined', 'skill', 'off']);
  assert.equal(nextXpDisplay('combined'), 'skill');
  assert.equal(nextXpDisplay('skill'), 'off');
  assert.equal(nextXpDisplay('off'), 'combined');
  g.xpDisplay = 'skill';
  saveGame(g);
  const again = new Game(); again.start();
  assert.equal(again.xpDisplay, 'skill');
  const data = JSON.parse(localStorage.getItem(SAVE_KEY));
  delete data.settings.xpDisplay;
  localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  const old = new Game(); old.start();
  assert.equal(xpDisplayMode(old), 'combined');
  data.settings.xpDisplay = 'sideways';
  localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  const odd = new Game(); odd.start();
  assert.equal(odd.xpDisplay, 'combined', 'an unknown value falls back');
});

test('the boss bar markup and styles: inset portrait, life read-out, cast bar, threat frames', () => {
  for (const id of ['boss-bar-head', 'boss-bar-vitals', 'boss-bar-action', 'boss-bar-action-timer', 'boss-bar-life', 'boss-bar-cast', 'boss-bar-info',
    'boss-bar-debuffs', 'boss-bar-target-portrait', 'boss-bar-target-debuffs']) {
    assert.ok(html.includes(`id="${id}"`), `index.html has #${id}`);
  }
  for (const t of ['easy', 'even', 'danger']) assert.ok(css.includes(`#boss-bar.threat-${t}`), `a ${t} frame`);
  assert.ok(css.includes('@keyframes bbCast'));
  assert.ok(css.includes('#xp-hud.idle'), 'the XP counter fades');
});

test('the combat bar keeps its larger text and gives portraits their own scale', () => {
  const hud = readFileSync(new URL('../styles/hud.css', import.meta.url), 'utf8');
  const desktop = readFileSync(new URL('../styles/hud-desktop.css', import.meta.url), 'utf8');
  const touch = readFileSync(new URL('../styles/hud-touch.css', import.meta.url), 'utf8');
  assert.match(desktop, /--dock-target-width: min\(732px,/);
  assert.match(desktop, /--dock-target-width: min\(564px,/);
  assert.match(desktop, /#boss-bar\s*\{\s*--boss-card-scale: 2;\s*--boss-portrait-scale: 1\.75;/);
  assert.match(css, /--boss-portrait-scale: var\(--boss-card-scale\);/);
  assert.match(css, /width: calc\(var\(--boss-portrait-edge\) \* var\(--boss-portrait-scale\)\);/);
  assert.match(css, /#boss-bar-track\s*\{\s*height: calc\(9px \* var\(--boss-card-scale\)\);/);
  assert.match(hud, /#boss-bar #boss-bar-target-portrait\s*\{[^}]*width: calc\(28px \* var\(--boss-portrait-scale\)\);/);
  assert.match(hud, /:is\(#boss-bar-portrait, #boss-bar-target-portrait\)\[data-foe-kind\]/);
  assert.match(hud, /:is\(#boss-bar-portrait, #boss-bar-target-portrait\) \.bp-img\s*\{[^}]*background: center \/ contain no-repeat;/);
  const render = readFileSync(new URL('../src/ui/bossbar.js', import.meta.url), 'utf8');
  assert.doesNotMatch(render, /img\.style\.background(Size|Position)\s*=/, 'a zoomed crop cannot override the fitted art');
  assert.match(hud, /\[data-foe-kind="champion"\]\s*\{/);
  assert.match(hud, /\[data-foe-kind="boss"\]::after\s*\{/);
  assert.match(html, /id="boss-bar-target-role">Boss healer</);
  assert.match(touch, /width: min\(440px, var\(--hud-strip-room\)\);/);
  assert.match(hud, /@container target-card[^\{]*\{[^]*#boss-bar #boss-bar-main\s*\{\s*grid-column: 1 \/ -1;/);
});

test('a target portrait leaves room for the full journey title in the regular objective card', () => {
  const panels = readFileSync(new URL('../styles/hud-panels.css', import.meta.url), 'utf8');
  const card = readFileSync(new URL('../styles/objectivecard.css', import.meta.url), 'utf8');
  // At 1.6x HUD scale a fixed 320px screen cap left only 118px before the arrow and Choose.
  assert.match(panels, /body\.boss-on #game-root #quest-tracker\s*\{[^}]*max-width: min\(320px \/ 1\.7,[^}]*var\(--dock-target-width\)[^}]*\/ var\(--tracker-zoom\)/);
  assert.match(card, /#quest-tracker \.trk-next\s*\{[^}]*flex-wrap: wrap;/);
  assert.match(card, /#quest-tracker \.trk-next-text\s*\{[^}]*flex: 1 1 min\(7em, 65%\);/);
  assert.doesNotMatch(card, /\.trk-header:has\(\.trk-manage\) \.trk-fold\s*\{[^}]*flex-basis: 6em;/);
});

test('debuff badges use per-effect descriptions and retain their nodes across stack changes', () => {
  const render = readFileSync(new URL('../src/ui/bossbar.js', import.meta.url), 'utf8');
  assert.match(render, /if \(button\.dataset\.effectIds !== effectIds\) \{[^]*?badge\.title = debuffTooltip\(debuff\);/);
  assert.match(render, /more\.title = extra\.map\(debuffTooltip\)/);
  assert.match(render, /visible\.forEach\(\(debuff, index\) => setText\(button\.children\[index\]\.lastElementChild, debuffCaption\(debuff\)\)\)/);
});

test('growing and hiding a target card updates the space under it', (t) => {
  const before = globalThis.ResizeObserver;
  t.after(() => { globalThis.ResizeObserver = before; });
  let resize;
  // The height goes on the rows under the card, never on #game-root (a
  // custom property changed there restyles the whole HUD).
  const sizesOf = (id) => {
    const sizes = new Map();
    return { id, sizes, style: { setProperty: (k, v) => sizes.set(k, v), removeProperty: (k) => sizes.delete(k) } };
  };
  const rows = ['quest-tracker', 'wave-hud', 'chatbox'].map(sizesOf);
  const rootStyle = { setProperty: () => assert.fail('#game-root keeps its style'), removeProperty: () => assert.fail('#game-root keeps its style') };
  const root = { style: rootStyle, querySelector: (sel) => rows.find((r) => sel === `#${r.id}`) || null };
  const bar = { closest: (selector) => selector === '#game-root' ? root : null };
  globalThis.ResizeObserver = class {
    constructor(callback) { resize = callback; }
    observe(el, options) {
      assert.equal(el, bar);
      assert.equal(options.box, 'border-box');
    }
  };
  watchBossBarSize(bar);
  resize([{ borderBoxSize: [{ blockSize: 78.5 }] }]);
  for (const r of rows) assert.equal(r.sizes.get('--hud-boss-height'), '85px', r.id);
  resize([{ borderBoxSize: [{ blockSize: 121 }] }]);
  for (const r of rows) assert.equal(r.sizes.get('--hud-boss-height'), '127px', r.id);
  resize([{ borderBoxSize: [{ blockSize: 0 }] }]);
  for (const r of rows) assert.ok(!r.sizes.has('--hud-boss-height'), r.id);
});

test('the boss card\'s state never sets custom properties on #game-root or <body>', () => {
  // Each one changed there restyled all ~450 elements of the HUD whenever a
  // card showed, grew, warned or took a debuff; the rows under the card take
  // them instead (hud-touch.css, hud-desktop.css, main.css).
  const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const f of ['hud-touch.css', 'hud-desktop.css', 'main.css']) {
    const css = strip(readFileSync(new URL(`../styles/${f}`, import.meta.url), 'utf8'));
    for (const [, sel, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (!/--[\w-]+\s*:/.test(body)) continue;
      for (const one of sel.split(/,(?![^()]*\))/)) {
        if (!/boss-(on|debuffs|has-target|target-debuffs|warn)\b/.test(one)) continue;
        assert.doesNotMatch(one.trim(), /(^|\s)(body|#game-root)[^\s]*$/, `${f}: ${one.trim()}`);
      }
    }
  }
});
