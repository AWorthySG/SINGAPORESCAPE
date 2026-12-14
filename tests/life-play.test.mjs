import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SKILLS } from '../src/data/skills.js';
import { LIFE_IDS, LifePlay, ROUND_MS } from '../src/game/lifePlay.js';
import { Skills } from '../src/game/skillset.js';
import { groups } from '../src/ui/active/hub.js';
import { awardFestival, festivalHTML } from '../src/ui/active/festivals.js';
import { recordsHTML } from '../src/ui/active/records.js';

function create() {
  const handlers = {};
  const bus = { on(key, fn) { handlers[key] = fn; }, emit(key, data) { handlers[key]?.(data); } };
  const game = { playMs: 5000, bus, skills: new Skills(bus) };
  game.lifePlay = new LifePlay(game);
  game.skills.activityBonus = id => game.lifePlay.bonus(id);
  return game;
}

test('each non-combat skill has exactly one on-demand activity with a playable first turn', async () => {
  const seen = new Set();
  for (const [, load, activities] of groups) {
    const { start } = await load();
    for (const skill of Object.keys(activities)) {
      assert.equal(seen.has(skill), false, skill);
      seen.add(skill);
      const game = create();
      let screen;
      start({
        skill, game, level: 1, mode: 'assisted', data: {}, rand: () => .37, now: () => 5000,
        pick: a => a[0], shuffle: a => a.slice(), esc: String, icon: () => '', after() {},
        show(view, handle) { screen = view; assert.equal(typeof handle, 'function'); },
      });
      assert.ok(screen?.options?.length > 0, skill);
      assert.ok(screen.options.some(o => !o.disabled), skill);
    }
  }
  assert.deepEqual(seen, LIFE_IDS);
  assert.deepEqual(seen, new Set(SKILLS.filter(s => s.group !== 'combat' && !s.hidden).map(s => s.id)));
});

test('training bonuses follow their own skill, expire on the game clock and never multiply each other', () => {
  const game = create(), p = game.lifePlay, preview = skill => game.skills.xpAtLevel(skill, 100, 'resource');
  const baseline = preview('fishing'), mining = preview('mining');
  assert.equal(p.mode('fishing'), 'auto');
  assert.equal(p.finish('fishing', 'active', 1), null);
  p.setMode('attack', 'active');
  assert.equal(p.mode('attack'), 'auto');
  p.setMode('fishing', 'assisted');
  game.bus.emit('xp', { skill: 'fishing' });
  assert.ok(p.entries.fishing.offer > game.playMs);
  assert.equal(p.finish('fishing', 'assisted', 0).pct, 0);
  assert.equal(p.finish('fishing', 'assisted', .51).pct, 26);
  assert.equal(p.finish('fishing', 'assisted', 1).pct, 50);
  assert.equal(preview('fishing'), baseline * 1.5);
  p.setMode('fishing', 'active');
  assert.equal(preview('fishing'), baseline);
  assert.equal(p.finish('fishing', 'active', .5).pct, 75);
  assert.equal(preview('fishing'), baseline * 1.75);
  assert.equal(p.finish('fishing', 'active', 1, 'Line control').pct, 100);
  assert.equal(p.finish('fishing', 'active', .5).applied, false);
  assert.equal(preview('fishing'), baseline * 2);
  assert.equal(preview('mining'), mining);
  assert.equal(p.entries.fishing.best, 100);
  game.playMs += ROUND_MS;
  assert.equal(preview('fishing'), baseline);
  assert.equal(p.finish('fishing', 'active', 0).pct, 0);
});

test('only one real unit earns a certificate, and price previews never spend it', () => {
  const { lifePlay: p, bus } = create();
  const skill = 'mining', id = 'iron_ore';
  p.setMode(skill, 'active');
  for (const [score, grade] of [[.23, 0], [.40, 1], [.65, 2], [.85, 3], [1, 4]]) {
    assert.equal(p.finish(skill, 'active', score).grade, grade);
    p.product(skill, 'coins', 1000);
    bus.emit('skill-yield', { skill, id, qty: 10 });
    p.product(skill, id, 10);
  }
  assert.deepEqual(p.stamps[id], [0, 1, 1, 1, 1]);
  assert.equal(p.premium(id, 50, 100), 135);
  assert.equal(p.premium(id, 1, 100, true), 50);
  assert.equal(p.premium(id, 50, 100, true), 85);
  assert.equal(p.premium(id, 1, 100), 0);
});

test('the fish album and festival marks survive a save, while old saves start in Auto', () => {
  const game = create(), p = game.lifePlay;
  const obj = { x: 42, y: 26, def: { name: 'Bedok Reservoir' } };
  p.catchFish('raw_bigfin_reef_squid', obj, 1, true, true);
  p.catchFish('raw_bigfin_reef_squid', obj, 2);
  assert.equal(p.album.raw_bigfin_reef_squid.count, 3);
  assert.equal(p.album.raw_bigfin_reef_squid.trophy, true);
  for (const id of ['sailing', 'photography', 'fishing']) awardFestival(game, id, 100);
  awardFestival(game, 'fishing', 12);
  const restored = create();
  restored.lifePlay.load(JSON.parse(JSON.stringify(p.serialize())));
  assert.equal(restored.lifePlay.festivals.solo.fishing, 100);
  assert.match(festivalHTML(restored), /Bedok Reservoir Fishing Tournament/);
  assert.match(recordsHTML(restored), /Bedok Reservoir/);
  restored.lifePlay.load(undefined);
  assert.equal(restored.lifePlay.mode('fishing'), 'auto');
  assert.equal(Object.keys(restored.lifePlay.album).length, 0);
});

test('reloading preserves a full Active bonus and its original expiry after a weaker replay', () => {
  const game = create(), p = game.lifePlay;
  p.setMode('cooking', 'active');
  p.finish('cooking', 'active', 1);
  const expires = game.playMs + ROUND_MS;
  game.playMs += 15000;
  p.finish('cooking', 'active', .5);
  const restored = create();
  restored.playMs = game.playMs;
  restored.lifePlay.load(JSON.parse(JSON.stringify(p.serialize())));
  assert.equal(restored.lifePlay.bonus('cooking'), 100);
  restored.playMs = expires;
  assert.equal(restored.lifePlay.bonus('cooking'), 0);
});

test('existing saves keep the bonus already earned until a new round improves it', () => {
  const g = create(), p = g.lifePlay;
  p.load({ entries: {
    fishing: { mode: 'assisted', until: g.playMs + 10000, pct: 25 },
    cooking: { mode: 'active', until: g.playMs + 10000, pct: 50 },
  } });
  assert.equal(p.bonus('fishing'), 25);
  assert.equal(p.bonus('cooking'), 50);
  p.finish('fishing', 'assisted', 1);
  p.finish('cooking', 'active', 1);
  assert.equal(p.bonus('fishing'), 50);
  assert.equal(p.bonus('cooking'), 100);
});

test('an old or malformed import cannot store an unbounded buff', () => {
  const g = create(), p = g.lifePlay;
  p.load({ entries: { cooking: { mode: 'assisted', until: 1e14, pct: 99 }, attack: { mode: 'active' } } });
  assert.equal(p.mode('attack'), 'auto');
  assert.equal(p.bonus('cooking'), 50);
  g.playMs += ROUND_MS;
  assert.equal(p.bonus('cooking'), 0);
});
