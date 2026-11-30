// Bonfires (bonfire.js): one go burns every log of a kind onto one fire, more
// logs make a bigger fire, and its warmth (more and further the bigger it is)
// adds damage while you stand near it.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { clearSave } from '../src/game/save.js';
import { xpForLevel } from '../src/data/xp.js';
import { fireLogs, warmthPct, warmthRadius, fireScale, inWarmth, warmthAt, warmthChip, tickWarmth, feedFire, WARM_LEAVE_TICKS, WARM_REPEAT_TICKS } from '../src/game/bonfire.js';
import { warmthArea } from '../src/render/firewarmth.js';
import { statSheet, activeEffects } from '../src/game/statsheet.js';
import { TILE } from '../src/config.js';

function newGame() {
  const m = new Map();
  globalThis.localStorage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  clearSave();
  const g = new Game(); g.start(); g.chooseClass('swordsman'); g.ui = new Proxy({}, { get: () => () => {} });
  g.skills.xp.firemaking = xpForLevel(50);
  if (!g.inventory.has('tinderbox')) g.inventory.add('tinderbox', 1);
  return g;
}
const run = (g, n = 10) => { for (let i = 0; i < n; i++) g.update(600); };
const fireAt = (g, x, y) => { const o = g.world.objectAt(x, y); return o?.def.type === 'fire' ? o : null; };

test('one go burns every log of the kind onto one fire, with XP for each', () => {
  const g = newGame();
  g.inventory.add('logs', 12);
  const xp0 = g.skills.xp.firemaking;
  g.startFiremaking('logs'); run(g);
  assert.equal(g.inventory.count('logs'), 0, 'all twelve burned');
  const fires = g.world.objects.filter((o) => o.def.type === 'fire');
  assert.equal(fires.length, 1, 'on one fire');
  assert.equal(fireLogs(fires[0]), 12);
  assert.ok(g.skills.xp.firemaking - xp0 >= 12 * 40, 'XP for every log');
});

test('more logs on the same fire make it bigger, and warmer from further away', () => {
  const g = newGame();
  g.inventory.add('logs', 3);
  g.startFiremaking('logs'); run(g);
  const f = g.world.objects.find((o) => o.def.type === 'fire');
  const small = { pct: warmthPct(f), r: warmthRadius(f), s: fireScale(f), life: f.lifetime };
  g.inventory.add('logs', 30);
  g.startFiremaking('logs'); run(g);
  assert.equal(fireAt(g, f.x, f.y), f, 'piled onto the same fire');
  assert.equal(fireLogs(f), 33);
  assert.ok(warmthPct(f) > small.pct && warmthRadius(f) > small.r && fireScale(f) > small.s && f.lifetime > small.life);
});

test('standing near a fire warms you: extra damage, gone when you leave', () => {
  const g = newGame();
  const dmg0 = g.equipment.bonuses().atkPct || 0;
  g.inventory.add('logs', 16);
  g.startFiremaking('logs'); run(g);
  g.update(600);
  assert.equal(g.warmth, warmthPct({ logs: 16 }));
  assert.equal((g.equipment.bonuses().atkPct || 0) - dmg0, g.warmth, 'the warmth counts with your gear');
  g.player.x += 20; g.update(600);
  assert.equal(g.warmth, 0);
  assert.equal(g.equipment.bonuses().atkPct || 0, dmg0);
});

test('warmth grows by doubling and stops at its cap', () => {
  assert.equal(warmthPct({ logs: 1 }), 3);
  assert.equal(warmthPct({ logs: 8 }), 12);
  assert.equal(warmthPct({ logs: 100000 }), 30);
  assert.equal(warmthRadius({ logs: 100000 }), 10);
});

test('you choose how many logs go on a fire; the rest stay in the bag', () => {
  const g = newGame();
  g.inventory.add('logs', 20);
  g.startFiremaking('logs', 5); run(g);
  assert.equal(g.inventory.count('logs'), 15);
  assert.equal(fireLogs(g.world.objects.find((o) => o.def.type === 'fire')), 5);
});

// ---- The warmth on show (HUD chip, ground glow, Stats tab), and its chat smoothed ----

/** A fire of `logs` logs lit at (x, y). */
function litFire(g, x, y, logs) {
  const f = g.world.lightFire(x, y);
  assert.ok(f, `a fire at ${x},${y}`);
  feedFire(f, logs - 1);
  return f;
}
/** The chat lines said from now on. */
function chat(g) {
  const lines = [];
  g.bus.on('chat', ({ text }) => lines.push(text));
  return lines;
}
/** A spot with no objects anywhere near, the player standing on it. */
function clearSpot(g) {
  const p = g.player;
  for (let y = 20; y < g.world.height - 20; y += 7) {
    for (let x = 20; x < g.world.width - 40; x += 7) {
      if (g.world.objectsIn(x - 12, y - 12, x + 24, y + 12).length) continue;
      p.x = x; p.y = y; p.path = []; p.moving = false;
      return { x, y };
    }
  }
  throw new Error('no clear spot');
}

test('the warmth chip: nothing while cold; while warm, the % and a tip with the reach, the cap and how it ends', () => {
  const g = newGame(), at = clearSpot(g);
  assert.equal(warmthChip(g), null);
  litFire(g, at.x, at.y, 8);
  tickWarmth(g);
  const c = warmthChip(g);
  assert.equal(c.pct, 12);
  assert.equal(c.label, 'Warm +12%');
  assert.equal(c.radius, 6);
  assert.match(c.tip, /\+12% damage/);
  assert.match(c.tip, /within 6 tiles/);
  assert.match(c.tip, /up to \+30%/);
  assert.match(c.tip, /\+30% within 10 tiles/);
  assert.match(c.tip, /burns out \(about \d+ ?(s|min) left\)/);
  g.player.x += 7; tickWarmth(g);
  assert.equal(warmthChip(g), null, 'gone the moment you step out');
});

test('walking along the edge: the bonus follows the range exactly, the chat lines are smoothed', () => {
  const g = newGame(), at = clearSpot(g), p = g.player;
  const f = litFire(g, at.x, at.y, 1);   // +3% within 3 tiles
  const lines = chat(g), said = (re) => lines.filter((l) => re.test(l)).length;
  const step = (x) => { p.x = x; g.tickCount++; tickWarmth(g); return g.warmth; };
  assert.equal(step(at.x + 3), 3, 'at the edge: warm');
  assert.equal(said(/A fire's warmth/), 1);
  // Back and forth over the edge every tick: on and off each tick, one line in all.
  for (let i = 0; i < 20; i++) {
    assert.equal(step(at.x + 4), 0, 'one tile out: the bonus is off at once');
    assert.equal(step(at.x + 3), 3);
  }
  assert.equal(said(/A fire's warmth/), 1, 'not said again');
  assert.equal(said(/leave the warmth/), 0, 'no leaving line for a stumble over the edge');
  // A real step away: said once, after WARM_LEAVE_TICKS.
  for (let i = 0; i < WARM_LEAVE_TICKS - 1; i++) step(at.x + 6);
  assert.equal(said(/leave the warmth/), 0);
  step(at.x + 6);
  assert.equal(said(/leave the warmth/), 1);
  for (let i = 0; i < 10; i++) step(at.x + 6);
  assert.equal(said(/leave the warmth/), 1, 'once');
  // Back in soon after: the same +3% isn't announced again...
  step(at.x);
  assert.equal(said(/A fire's warmth/), 1);
  // ...but a warmer fire is, at once.
  feedFire(f, 7);
  step(at.x);
  assert.equal(g.warmth, 12);
  assert.equal(said(/A fire's warmth: \+12%/), 1);
  // And the same warmth after a long while away is news again.
  for (let i = 0; i < WARM_LEAVE_TICKS + 1; i++) step(at.x + 20);
  g.tickCount += WARM_REPEAT_TICKS;
  step(at.x);
  assert.equal(said(/A fire's warmth: \+12%/), 2);
});

test('overlapping fires: the warmest counts, they never add up', () => {
  const g = newGame(), at = clearSpot(g);
  litFire(g, at.x - 2, at.y, 1);    // +3%, 3 tiles
  litFire(g, at.x + 2, at.y, 16);   // +15%, 7 tiles
  litFire(g, at.x, at.y + 2, 4);    // +9%, 5 tiles
  tickWarmth(g);
  assert.equal(g.warmth, 15);
  assert.equal(warmthAt(g).logs, 16);
  const dmg = g.equipment.bonuses().atkPct || 0;
  g.player.x += 30; tickWarmth(g);
  assert.equal(dmg - (g.equipment.bonuses().atkPct || 0), 15, 'only the warmest fire in your damage');
});

test('the ground glow covers exactly the tiles the warmth reaches', () => {
  for (const logs of [1, 3, 8, 50, 100000]) {
    const o = { x: 40, y: 30, logs }, a = warmthArea(o);
    for (let y = 15; y <= 45; y++) {
      for (let x = 25; x <= 55; x++) {
        const shown = x * TILE >= a.x && (x + 1) * TILE <= a.x + a.w && y * TILE >= a.y && (y + 1) * TILE <= a.y + a.h;
        assert.equal(shown, inWarmth(o, x, y), `${logs} logs, tile ${x},${y}`);
      }
    }
  }
});

test('a fire burning out under you says so at once; dying in the warmth says nothing', () => {
  const g = newGame(), at = clearSpot(g);
  const f = litFire(g, at.x, at.y, 2);
  const lines = chat(g);
  tickWarmth(g);
  assert.equal(g.warmth, 6);
  g.world.removeObject(f);
  tickWarmth(g);
  assert.equal(g.warmth, 0);
  assert.ok(lines.some((l) => /burns out/.test(l)), 'the burn-out is told');
  assert.ok(!lines.some((l) => /leave the warmth/.test(l)));
  assert.equal(warmthChip(g), null);
  litFire(g, at.x, at.y, 2);
  tickWarmth(g);
  const n = lines.length;
  g.player.alive = false;
  for (let i = 0; i < 6; i++) { g.tickCount++; tickWarmth(g); }
  assert.equal(g.warmth, 0, 'no warmth while dead');
  assert.equal(lines.length, n, 'and no chat about it');
  assert.equal(warmthChip(g), null);
});

test('a home hearth that never burns out still never does once logs are piled on it', () => {
  const f = { logs: 1, lifetime: Infinity };
  feedFire(f, 40);
  assert.equal(f.lifetime, Infinity);
  assert.equal(fireLogs(f), 41);
});

test('the Stats tab names the warmth: its own source line, and an active effect', () => {
  const g = newGame(), at = clearSpot(g);
  const dmgRow = () => statSheet(g).sections.flatMap((s) => s.rows).find((r) => r.id === 'atkpct');
  const gear = (row) => row?.parts.find(([l]) => l === 'Gear')?.[1] ?? null;
  const gear0 = gear(dmgRow());
  litFire(g, at.x, at.y, 8);
  tickWarmth(g);
  const row = dmgRow();
  assert.ok(row, 'a damage % row');
  assert.ok(row.parts.some(([l, v]) => l === "Fire's warmth" && v === '+12%'), JSON.stringify(row.parts));
  assert.equal(gear(row), gear0, 'not counted as gear');
  const fx = activeEffects(g).find((e) => e.name === "Fire's warmth");
  assert.ok(fx && /\+12% damage/.test(fx.detail) && fx.left > 0);
});

test('the bonfire message tells the numbers you then get', () => {
  const g = newGame(), lines = chat(g);
  g.inventory.add('logs', 20);
  g.startFiremaking('logs'); run(g);
  const m = lines.find((l) => /-log bonfire/.test(l));
  assert.ok(m, lines.join('\n'));
  const [, r, pct] = m.match(/within (\d+) tiles of it \(\+(\d+)% damage\)/);
  assert.equal(Number(pct), g.warmth);
  assert.equal(Number(r), warmthAt(g).radius);
});
