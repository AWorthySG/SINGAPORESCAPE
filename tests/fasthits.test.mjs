// Very fast attacks (a Pistoler's ~30 blows a second, an Archer's spreads) and
// how a monster looks under them: a blow inside the last one's reaction lets
// that reaction play on (no fresh flash, flinch, squash, knockback or hit-stop),
// while its damage number still counts every blow; a monster's hit-stop holds
// its reaction but never its walk, so a fight plays out the same with Reduce
// motion on or off; and the Faith orb redraws at most every FAITH_DRAW_MS. All headless.
import { seedRandom } from './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { Game, HURT_MS, HURT_REPLAY_MS } from '../src/game/game.js';
import { UI, FAITH_DRAW_MS } from '../src/ui/ui.js';
import { clearSave } from '../src/game/save.js';
import { stopSprite, spriteDt } from '../src/render/juice.js';

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
const freshGame = (cls = 'pistoler') => {
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass(cls);
  g.ui = new Proxy({}, { get: () => () => {} });
  return g;
};
// A monster that stays put and does nothing of its own (its AI is off).
const dummy = (g, dx = 3, dy = 0) => {
  const n = g.spawnNpc('wild_dog', g.player.x + dx, g.player.y + dy, { wander: 0 });
  n.champion = false; n.maxHp = n.hp = 1e6; n.tick = () => {};
  return n;
};
const splatTotal = (g, n) => g.effects.filter((e) => e.type === 'hitsplat' && e.entity === n).reduce((s, e) => s + e.dmg, 0);

// Time passes as it does in play: frames of the whole game.
const frames = (g, ms, step = 10) => { for (let t = 0; t < ms; t += step) g.update(step); };

test('blows inside a struck monster\'s reaction let it play on, and its numbers still count every blow', () => {
  const g = freshGame(), p = g.player, n = dummy(g);
  g._applyPlayerHit(n, 40);
  assert.equal(n.hurt, HURT_MS, 'the first blow starts its flash and flinch');
  assert.equal(n.knock, 160, 'and knocks it back');
  const k0 = n.squashK;
  frames(g, 40);
  const hurt = n.hurt, knock = n.knock, stop = n.stopUntil;
  assert.ok(hurt < HURT_MS && knock < 160);
  // A crit 40ms later (a Pistoler's next shot): no restart, no fresh squash or hit-stop.
  g._pendingCrit = 2;
  g._applyPlayerHit(n, 300);
  assert.equal(n.hurt, hurt, 'the flash and flinch play on');
  assert.equal(n.knock, knock, 'the knockback eases home');
  assert.equal(n.squashK, k0, 'the squash is not restarted');
  assert.equal(n.stopUntil, stop, 'no hit-stop mid-reaction');
  // Once the reaction has played for HURT_REPLAY_MS, the next blow starts a new one.
  frames(g, HURT_REPLAY_MS - 40);
  g._pendingCrit = 4;
  g._applyPlayerHit(n, 300);
  assert.equal(n.hurt, HURT_MS, 'a fresh reaction');
  assert.equal(n.knock, 160);
  assert.ok(n.stopUntil > g.playMs && n.stopUntil !== stop, 'with its crit\'s hit-stop');
  assert.ok(n.squashK > k0, 'and a crit\'s bigger squash');
  // Every blow is in the numbers and off its life.
  assert.equal(splatTotal(g, n), 640);
  assert.equal(n.maxHp - n.hp, 640);
  // Your own flash still answers every blow you take.
  p.hurt = HURT_MS - 10;
  g.addHitsplat(p, 3);
  assert.equal(p.hurt, HURT_MS);
});

test('a slower attacker\'s every blow gets the whole reaction, as before', () => {
  const g = freshGame('swordsman'), n = dummy(g, 1);
  for (let i = 0; i < 3; i++) {
    const stop = n.stopUntil;
    g._pendingCrit = 2;
    g._applyPlayerHit(n, 500);
    assert.equal(n.hurt, HURT_MS);
    assert.equal(n.knock, 160);
    assert.ok(n.stopUntil > g.playMs && n.stopUntil !== stop, 'each crit freezes it for a moment');
    frames(g, 300);   // about a third of a second between blows
  }
});

test('a monster\'s hit-stop holds its reaction, never its walk', () => {
  const g = freshGame();
  const a = dummy(g, 3, -2), b = dummy(g, 3, 2);
  const path = (n) => [1, 2, 3].map((i) => ({ x: n.x + i, y: n.y }));
  a.setPath(path(a)); b.setPath(path(b));
  for (const n of [a, b]) g.addHitsplat(n, 10);
  stopSprite(a, 110, g.playMs);   // a big crit's stop on one of them
  assert.ok(spriteDt(a, 16, g.playMs) < 16, 'a is in its hit-stop');
  frames(g, 96, 16);
  assert.ok(b.progress > 0.05, 'they are walking');
  assert.equal(a.x, b.x, 'both walked as far');
  assert.ok(Math.abs(a.progress - b.progress) < 1e-9, 'to the same point of their step');
  assert.ok(Math.abs(a.walkPhase - b.walkPhase) < 1e-9, 'their legs kept the same pace');
  assert.ok(a.hurt > b.hurt + 50, 'while the stopped one held its flinch');
});

test('a fight plays out the same with Reduce motion on or off', () => {
  // A Pistoler against monsters walking in under fire: the hit-stops used to
  // stall their walk, so they reached you later with motion on.
  const fight = (reduce) => {
    seedRandom(4242);
    const g = freshGame();
    g.reduceMotion = reduce;
    const pack = [];
    for (let i = 0; i < 4; i++) {
      const n = g.spawnNpc('wild_dog', g.player.x + 7, g.player.y - 3 + i * 2, { wander: 0 });
      n.champion = false; n.maxHp = n.hp = 1e6;
      n.def = { ...n.def, aggressive: true, aggroRange: 12, ignoreLevelGate: true };
      pack.push(n);
    }
    g.attackNpc(pack[0]);
    const seen = [];
    for (let f = 0; f < 420; f++) {
      g.update(1000 / 60);
      if (f % 30 === 0) seen.push(pack.map((n) => `${n.x},${n.y},${n.hp}`).join(' '));
      if (g.player.hp < g.maxHp() / 2) g.player.hp = g.maxHp();
    }
    return { seen, hp: pack.map((n) => n.hp), xp: g.skills.xp.ranged, you: g.player.hp, tick: g.tickCount };
  };
  const on = fight(false), off = fight(true);
  assert.ok(on.hp.some((hp) => hp < 1e6), 'the fight was fought');
  assert.deepEqual(on, off);
});

test('a burst of Faith changes redraws the orb at most every FAITH_DRAW_MS', () => {
  const src = readFileSync(new URL('../src/ui/ui.js', import.meta.url), 'utf8');
  assert.match(src, /this\.bus\.on\('prayer', \(\) => this\._soon\('prayer', \(\) => \{ this\.renderPrayer\(\); this\.renderPrayerPanel\(\); \}, FAITH_DRAW_MS\)\);/);
  // _soon's spacing, on a pretend clock: 30 Faith changes a second for 3 seconds.
  const saved = { raf: globalThis.requestAnimationFrame, st: globalThis.setTimeout, now: performance.now };
  let clock = 0, draws = 0;
  const frames = [], timers = [];
  globalThis.requestAnimationFrame = (cb) => frames.push(cb);
  globalThis.setTimeout = (cb, ms) => timers.push({ at: clock + ms, cb });
  performance.now = () => clock;
  try {
    const ui = { _schedulePanel: UI.prototype._schedulePanel };   // (the shared draw queue _soon hands its frame to)
    for (; clock < 3000; clock += 1000 / 60) {
      for (const t of timers.splice(0)) { if (t.at <= clock) t.cb(); else timers.push(t); }
      for (const cb of frames.splice(0)) cb();
      if (Math.floor(clock / (1000 / 30)) !== Math.floor((clock - 1000 / 60) / (1000 / 30))) UI.prototype._soon.call(ui, 'prayer', () => draws++, FAITH_DRAW_MS);
    }
  } finally {
    globalThis.requestAnimationFrame = saved.raf; globalThis.setTimeout = saved.st; performance.now = saved.now;
  }
  assert.ok(draws >= 3000 / FAITH_DRAW_MS * 0.8, `still kept up to date (${draws} draws)`);
  assert.ok(draws <= 3000 / FAITH_DRAW_MS + 1, `but no more often than every ${FAITH_DRAW_MS}ms (${draws} draws)`);
});
