// The battleground's look: the painted art layout, the HUD's score chips,
// feed and ring warning, and what the minimap may reveal. These are the pure
// parts of src/ui/liveArt.js, liveHud.js and liveStage.js; the canvas and
// DOM drawing need a browser (see docs/accounts.md for the visual check).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createLiveMatch, forfeitLiveFighter } from '../src/arena/liveCombat.js';
import { LIVE_MAPS, lineOfSight } from '../src/arena/liveMap.js';
import { LIVE_ART, canalBridges, coverLayout, createLiveArt, pillarShape, viaducts } from '../src/ui/liveArt.js';
import { feedLines, pointRows, ringNotice, sideOf, visibleSeats } from '../src/ui/liveHud.js';
import { nameTag } from '../src/ui/liveStage.js';
import { heldSkillPreview } from '../src/ui/liveSkillPreview.js';

const T0 = 1800000000037;
const map = LIVE_MAPS.battleground;
const match = (mode, classes) => createLiveMatch(classes, T0, { map: 'battleground', mode });

test('a held skill uses its own shape and clips only the part hidden by cover', () => {
  const right = { ax: 1, ay: 0 };
  const s = match('1v1', ['sniper', 'rogue']);
  const me = s.fighters[0];
  const block = map.solids.find(r => r.kind === 'hdb');
  Object.assign(me, { x: block.x - 100, y: block.y + 20 });
  const before = structuredClone(s);
  const lane = heldSkillPreview(s, 0, 'X', right);
  assert.equal(lane.reach, 785);
  assert.equal(lane.radius, 42);
  assert.ok(lane.wall);
  assert.ok(Math.abs(lane.length - 100) < 1e-6);
  const up = heldSkillPreview(s, 0, 'B', { ax: 0, ay: -1 });
  assert.equal(up.radius, 65);
  assert.equal(up.length, me.y);
  assert.equal(up.wall, false);
  assert.deepEqual(s, before, 'exploring directions never starts a cast or spends SP');

  const duel = match('1v1', ['knight', 'sniper']);
  Object.assign(duel.fighters[0], { x: me.x, y: me.y });
  const arc = heldSkillPreview(duel, 0, 'X', right);
  assert.equal(arc.arc, .8 * Math.PI);
  assert.ok(arc.cone.some(([x, y]) => Math.abs(x - 100) < 1e-6 && y === 0), 'front stops at the wall');
  assert.ok(arc.cone.some(([x, y]) => y < -100 && Math.hypot(x, y) > 194), 'open side keeps full reach');
  assert.equal(arc.landing, null, 'push moves the rival');
});

test('support previews distinguish the caster, a retreat, roots and a blocked dash', () => {
  const right = { ax: 1, ay: 0 };
  const s = createLiveMatch(['sniper', 'knight'], T0);
  const retreat = heldSkillPreview(s, 0, 'C', right);
  assert.equal(retreat.attack, false);
  assert.equal(retreat.landing.x, s.fighters[0].x - 110);
  s.fighters[0].rootUntil = T0 + 2000;
  assert.equal(heldSkillPreview(s, 0, 'C', right).landing, null);
  s.fighters[1].x = 965;
  assert.equal(heldSkillPreview(s, 1, 'T', right).landing.x, 1000);
  s.fighters[1].x = s.fighters[0].x + 120;
  assert.equal(heldSkillPreview(s, 1, 'T', right).label, 'Self only');
});

test('every picture the battleground uses is a real file in assets/', () => {
  for (const [key, src] of Object.entries(LIVE_ART)) {
    assert.ok(existsSync(new URL('../' + src, import.meta.url)), key + ' -> ' + src);
  }
});

test('each piece of cover gets its sticker, and long rows get several', () => {
  const layout = coverLayout(map, .74, .55);
  assert.equal(layout.length, map.solids.length);
  for (const piece of layout) {
    assert.equal(piece.front, piece.rect.y + piece.rect.h, 'sorted by the front edge of its footprint');
    for (const s of piece.sprites) assert.ok(LIVE_ART[s.key], s.key);
    if (piece.kind === 'pillar') assert.equal(piece.sprites.length, 0, 'pillars are drawn in code');
    else assert.ok(piece.sprites.length >= 1, piece.kind);
  }
  const block = layout.find(p => p.kind === 'hdb' && p.rect.h > p.rect.w);
  assert.equal(block.sprites.length, 2, 'a slab seen end-on shows two blocks');
  assert.ok(layout.find(p => p.kind === 'shophouse').sprites.length >= 2, 'a shophouse row is several houses');
  // A viaduct pier's cap is wider than its post; the canvas fits both.
  const pier = pillarShape(44, false);
  assert.ok(pier.cap > pier.post && pier.width >= pier.cap);
});

test('bridges are the gaps in each canal, and both viaducts are found', () => {
  const bridges = canalBridges(map);
  assert.equal(bridges.length, 6, 'three bridges on each canal');
  for (const b of bridges) {
    assert.ok(b.h > 0);
    assert.ok(!map.water.some(r => r.x === b.x && b.y + 1 > r.y && b.y + 1 < r.y + r.h), 'no water under a bridge');
  }
  const rows = viaducts(map);
  assert.equal(rows.length, 2);
  for (const row of rows) assert.ok(row.x1 - row.x0 > 1000);
});

test('without a document the art steps aside, so the headless game still runs', () => {
  assert.equal(createLiveArt('battleground', { sx: .74, sy: .55, feet: 34 }), null);
  assert.equal(createLiveArt('court', { sx: .74, sy: .55, feet: 34 }), null);
});

test('name pills carry a cosmetic title, badge and frame only when a look is sent', () => {
  assert.deepEqual(nameTag('Ah Boy'), { name: 'Ah Boy', title: '', badge: '', edge: null, level: 0 });
  const tag = nameTag('A very long player name indeed', { title: 'Kopi Champion', badge: '★', frame: 'gold', outfit: 'batik' });
  assert.equal(tag.name.length, 16);
  assert.equal(tag.title, 'Kopi Champion');
  assert.equal(tag.badge, '★');
  assert.ok(tag.edge);
  assert.equal(nameTag('', { frame: 'unknown' }).edge, null);
  assert.equal(nameTag('').name, 'Fighter');
  // Ranked rewards are stored by id and shown by name; the RPG combat
  // level from the carried-over look rides in the pill.
  const ranked = nameTag('Ah Girl', { title: 'title-gold', badge: 'badge-jade', frame: 'frame-merlion', combatLevel: 87 });
  assert.equal(ranked.title, 'Void Deck Victor');
  assert.equal(ranked.badge, '★');
  assert.ok(ranked.edge);
  assert.equal(ranked.level, 87);
});

test('score chips: teams in 2v2, each fighter in a free-for-all, and who holds the centre', () => {
  const two = match('2v2', ['rogue', 'sniper', 'monk', 'wizard']);
  two.points = [5, 3];
  two.holder = 1;
  assert.deepEqual(pointRows(two, 2, ['A', 'B', 'C', 'D']).map(r => [r.label, r.points, r.side, r.holding]),
    [['Your team', 5, 'mine', false], ['Rivals', 3, 'foe', true]]);
  const ffa = match('ffa4', ['rogue', 'sniper', 'monk', 'wizard']);
  ffa.points = [0, 2, 0, 7];
  assert.deepEqual(pointRows(ffa, 1, ['A', 'B', 'C', 'D']).map(r => r.label + ' ' + r.points), ['A 0', 'You 2', 'C 0', 'D 7']);
  assert.equal(sideOf(two, 0, 2), 'ally');
  assert.equal(sideOf(two, 0, 1), 'foe');
});

test('the minimap shows allies always and rivals only when your side can see them', () => {
  const s = match('2v2', ['rogue', 'sniper', 'monk', 'wizard']);
  const [me, foe, ally, foe2] = s.fighters;
  // Put a rival right behind the end-on HDB block, out of everyone's sight.
  const block = map.solids.find(r => r.kind === 'hdb' && r.h > r.w);
  Object.assign(me, { x: block.x - 80, y: block.y + 40 });
  Object.assign(ally, { x: block.x - 80, y: block.y + 60 });
  Object.assign(foe, { x: block.x + block.w + 60, y: block.y + 40 });
  Object.assign(foe2, { x: 2600, y: 1000 });
  assert.equal(lineOfSight(map, me, foe), false);
  let seen = visibleSeats(s, 0);
  assert.ok(seen.has(0) && seen.has(2), 'you and your ally');
  assert.ok(!seen.has(1), 'a rival behind cover stays hidden');
  // Once the ally steps round the block, the rival shows for both of you.
  Object.assign(ally, { x: block.x + block.w + 60, y: block.y - 120 });
  assert.ok(lineOfSight(map, ally, foe));
  seen = visibleSeats(s, 0);
  assert.ok(seen.has(1));
  // A knocked-out ally sees nothing.
  ally.hp = 0;
  ally.outAt = s.now;
  assert.ok(!visibleSeats(s, 0).has(1));
});

test('the feed reports pickups, your shots stopped by cover and knockouts once each', () => {
  const s = match('1v1', ['rogue', 'sniper']);
  const users = ['me', 'Rival Ray'];
  const seen = { id: -1, out: null };
  s.events.push({ id: 1, type: 'pickup', seat: 0, kind: 'food', target: 0, x: 0, y: 0 });
  assert.deepEqual(feedLines(s, 0, users, seen), [], 'nothing from before the HUD opened');
  s.events.push({ id: 2, type: 'pickup', seat: 1, kind: 'sp', target: 1, x: 0, y: 0 },
    { id: 3, type: 'miss', seat: 0, label: 'Blocked by cover', x: 0, y: 0 },
    { id: 4, type: 'miss', seat: 1, label: 'Blocked by cover', x: 0, y: 0 },
    { id: 5, type: 'hit', seat: 0, target: 1, damage: 4, x: 0, y: 0 });
  s.fighters[1].hp = 0;
  s.fighters[1].outAt = s.now;
  const lines = feedLines(s, 0, users, seen).map(l => l.text);
  assert.deepEqual(lines, ['Rival Ray grabbed Teh tarik', 'Blocked by cover', 'You knocked out Rival Ray']);
  assert.deepEqual(feedLines(s, 0, users, seen), [], 'each line only once');
  // A forfeit is a knockout with nobody to credit.
  const f = match('1v1', ['rogue', 'sniper']);
  const fresh = { id: -1, out: null };
  feedLines(f, 1, users, fresh);
  forfeitLiveFighter(f, 0);
  assert.deepEqual(feedLines(f, 1, users, fresh).map(l => l.text), ['me was knocked out']);
});

test('the ring warning counts down, then tells you when you are outside', () => {
  const s = match('1v1', ['rogue', 'sniper']);
  const rule = s.rules.ring;
  assert.equal(ringNotice(s, 0, rule.start - 60000), '');
  assert.match(ringNotice(s, 0, rule.start - 15000), /^The ring closes in 0:15/);
  s.ring = { x: rule.x, y: rule.y, r: 300 };
  Object.assign(s.fighters[0], { x: rule.x, y: rule.y });
  assert.equal(ringNotice(s, 0, rule.start + 1000), 'The ring is closing');
  Object.assign(s.fighters[0], { x: 100, y: 100 });
  assert.equal(ringNotice(s, 0, rule.start + 1000), 'Outside the ring · Get back in');
  Object.assign(s.fighters[0], { x: rule.x, y: rule.y });
  assert.equal(ringNotice(s, 0, rule.full + 1000), '');
});

test('compact local controls give every available move a distinct short label and its own artwork', async () => {
  const { compactMove } = await import('../src/local-3d/duelHud.js');
  const { VALID_CLASSES, moveKeysFor } = await import('../src/arena/rules.js');
  const { duelSkill } = await import('../src/ui/duelSkills.js');
  for (const cls of VALID_CLASSES) {
    const labels = new Set();
    for (const key of moveKeysFor(cls)) {
      const move = duelSkill(cls, key), label = compactMove(cls, key);
      assert.ok(label && label.length <= 10, cls + ' ' + key);
      assert.ok(!labels.has(label), cls + ' ' + label);
      labels.add(label);
      assert.ok(existsSync('assets/icons/ability-' + (move.art || move.id) + '.webp'), cls + ' ' + move.name);
    }
  }
});

test('local duels and free-for-alls identify individual seats and paired teams share a name', async () => {
  const { Contest } = await import('../src/local-3d/duel.js');
  const seats = ['P1', 'CPU 1', 'P2', 'CPU 2'].map(tag => ({ cls: 'swordsman', tag, local: tag.startsWith('P') }));
  const config = mode => ({ mode, duration: 180000, seed: 21 });
  const duel = new Contest(seats.slice(0,2), config('1v1'));
  assert.deepEqual(duel.sides.slice(0,2), ['P1','CPU 1']);
  const teams = new Contest(seats, config('2v2'));
  assert.deepEqual(teams.sides.slice(0,2), ['Jade','Peach']);
  const solo = new Contest(seats, config('ffa4'));
  assert.deepEqual(solo.sides, seats.map(p => p.tag));
});

