// The cosmetic look a fighter carries from the RPG into live PvP: built from
// the game, sanitised for the room, small enough for one socket message and
// never part of the fight's numbers.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LOOK_LIMIT, buildCarryLook, fitLook, getEquippedLook, lookLine, sanitiseLook, setEquippedLook } from '../src/arena/liveLook.js';
import { advanceLiveMatch, createLiveMatch } from '../src/arena/liveCombat.js';
import { createBotPad, practiceInput } from '../src/arena/livePractice.js';

function memory() {
  const m = new Map();
  return { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) };
}

const game = {
  jobClass: 'paladin',
  equipment: { get: slot => ({ weapon: 'rune_mace', body: 'rune_platebody', head: 'rune_full_helm', shield: 'rune_kiteshield' })[slot] },
  skills: { combatLevel: () => 126, totalLevel: () => 1840 },
  quests: { a: { state: 'done' }, b: { state: 'done' }, c: { state: 'active' } },
  bossKills: 42, waves: { best: 17 }, slayer: { completed: 0 }, achievements: new Set(['x', 'y', 'z']),
};

test('the carry-over look reads the RPG class, outfit, levels and earned badges', () => {
  globalThis.localStorage = memory();
  const look = buildCarryLook(game);
  assert.deepEqual(look, {
    heroClass: 'paladin', outfit: { weapon: 'rune_mace', body: 'rune_platebody', head: 'rune_full_helm' },
    combatLevel: 126, totalLevel: 1840, badges: { bosses: 42, quests: 2, gate: 17, feats: 3 },
  });
  assert.ok(JSON.stringify({ type: 'look', look }).length <= 256);
  assert.equal(lookLine(look), 'Cb 126 · Total 1840 · 42 bosses');
  // A missing or half-built game still gives a usable (possibly empty) look.
  assert.deepEqual(buildCarryLook(null), {});
  assert.deepEqual(buildCarryLook({ jobClass: 'not_a_class', skills: { combatLevel: () => { throw new Error('x'); } } }), {});
});

test('the equipped Arena look is kept in storage and survives a storage that throws', () => {
  globalThis.localStorage = memory();
  assert.deepEqual(getEquippedLook(), {});
  assert.deepEqual(setEquippedLook({ title: 'Hawker Hero', frame: 'gold' }), { title: 'Hawker Hero', frame: 'gold' });
  assert.deepEqual(setEquippedLook({ badge: 'durian', frame: null }), { title: 'Hawker Hero', badge: 'durian' });
  assert.deepEqual(getEquippedLook(), { title: 'Hawker Hero', badge: 'durian' });
  assert.equal(buildCarryLook(game).title, 'Hawker Hero');
  globalThis.localStorage = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
  assert.deepEqual(getEquippedLook(), {});
  assert.deepEqual(setEquippedLook({ title: 'Kept' }), { title: 'Kept' });
  delete globalThis.localStorage;
  assert.deepEqual(getEquippedLook(), {});
});

test('the room keeps only known, safe and capped fields and always fits one message', () => {
  assert.equal(sanitiseLook(null), null);
  assert.equal(sanitiseLook('rogue'), null);
  assert.equal(sanitiseLook([1, 2]), null);
  assert.equal(sanitiseLook({ hp: 999, damage: 5 }), null);
  const clean = sanitiseLook({
    heroClass: 'rogue', hp: 999, power: 3, title: '<img src=x onerror=alert(1)>Champion',
    outfit: { weapon: 'Bad Id!', body: 'iron_platebody', cape: 'max_cape' },
    combatLevel: 1e9, totalLevel: -4, badges: { bosses: 3.7, quests: 'lots', cheat: 5, gate: 0 },
  });
  assert.deepEqual(clean, { title: 'img srcx onerroralert1Champion', heroClass: 'rogue', outfit: { body: 'iron_platebody' },
    combatLevel: 9999, badges: { bosses: 3 } });
  assert.equal(sanitiseLook({ heroClass: 'god_mode' }), null);
  const huge = sanitiseLook({
    title: 'x'.repeat(500), badge: 'y'.repeat(500), frame: 'z'.repeat(500), heroClass: 'delivery_rider',
    outfit: { weapon: 'w'.repeat(32), body: 'b'.repeat(32), head: 'h'.repeat(32) },
    combatLevel: 9999, totalLevel: 99999, badges: { bosses: 99999, quests: 99999, gate: 99999, slayer: 99999, feats: 99999 },
  });
  assert.ok(JSON.stringify(huge).length <= LOOK_LIMIT, JSON.stringify(huge).length);
  assert.ok(JSON.stringify({ type: 'look', look: huge }).length <= 256);
  // The levels and class are the last things trimmed.
  assert.equal(huge.heroClass, 'delivery_rider');
  assert.equal(huge.combatLevel, 9999);
  assert.deepEqual(fitLook({ a: 1 }), { a: 1 });
});

test('a look rides along in frames without changing the fight', () => {
  const play = withLook => {
    const s = createLiveMatch(['knight', 'archer'], 1800000000000, { map: 'battleground', duration: 60000 });
    if (withLook) s.fighters[0].look = sanitiseLook(buildCarryLook(game));
    const pads = [createBotPad(0, 5), createBotPad(1, 6)];
    let now = s.now;
    while (s.winner === null) {
      now += 50;
      advanceLiveMatch(s, [0, 1].map(i => practiceInput(s, i, now, { difficulty: 'hard', pad: pads[i] })), now);
    }
    return s;
  };
  globalThis.localStorage = memory();
  const plain = play(false), dressed = play(true);
  assert.equal(dressed.fighters[0].look.combatLevel, 126);
  assert.equal(JSON.parse(JSON.stringify(dressed)).fighters[0].look.heroClass, 'paladin');
  delete dressed.fighters[0].look;
  assert.equal(JSON.stringify(dressed), JSON.stringify(plain));
});
