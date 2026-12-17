// Ranked live PvP: Elo for 1v1, 2v2 and free-for-all, seasons and the soft
// reset, tiers and cosmetics, matchmaking bands, the anti-abuse rules, the
// Worker's ladder bookkeeping on an in-memory store, the API proxy and the
// lobby panel's markup.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  AUTO_WEIGHT, MIN_RATED_MS, PLACEMENT_MATCHES, START_RATING, TIERS,
  cosmeticsForTier, describeCosmetic, expectedScore, grantCosmetics, nextSeason, pairDamping, pickRoom, rateMatch,
  ratingBand, readRankedChoice, roomToMerge, saveRankedChoice, seasonEnd, seasonLabel, seasonOf, seasonStart,
  softReset, teamPlaces, tierOf,
} from '../src/arena/liveRanked.js';
import { LadderBook, memoryKv } from '../tools/live-arena/ladder.js';
import { getEquippedLook, setEquippedLook } from '../src/arena/liveLook.js';
import { formatCountdown, mountLadderPanel, renderLadderHTML } from '../src/ui/liveLadder.js';
import { createLiveMatch, forfeitLiveFighter } from '../src/arena/liveCombat.js';
import { liveLadder } from '../api/_lib/liveLadder.js';

const DEC = Date.UTC(2026, 11, 17, 12);
const seat = (team, rating = 1000, extra = {}) => ({ team, rating, played: 20, auto: false, quit: false, repeats: 0, ...extra });
const LONG = 4 * 60_000;
const memoryStorage = () => {
  const m = new Map();
  return { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), m };
};

test('1v1 is plain Elo: equal players move 16, an upset moves more, a draw between equals moves nothing', () => {
  const even = rateMatch({ seats: [seat(0), seat(1)], places: { 0: 0, 1: 1 }, durationMs: LONG });
  assert.deepEqual(even, [{ delta: 16, outcome: 'win' }, { delta: -16, outcome: 'loss' }]);
  const upset = rateMatch({ seats: [seat(0, 1000), seat(1, 1400)], places: { 0: 0, 1: 1 }, durationMs: LONG });
  assert.equal(upset[0].delta, Math.round(32 * (1 - expectedScore(1000, 1400))));
  assert.equal(upset[0].delta, 29);
  assert.equal(upset[1].delta, -29);
  const draw = rateMatch({ seats: [seat(0), seat(1)], places: { 0: 0, 1: 0 }, durationMs: LONG });
  assert.deepEqual(draw.map(r => r.outcome), ['draw', 'draw']);
  assert.deepEqual(draw.map(r => r.delta), [0, 0]);
  // New players (under 10 matches this season) move with K = 48.
  const fresh = rateMatch({ seats: [seat(0, 1000, { played: 0 }), seat(1)], places: { 0: 0, 1: 1 }, durationMs: LONG });
  assert.equal(fresh[0].delta, 24);
  assert.equal(fresh[1].delta, -16);
});

test('2v2 rates each player with their team average against the other team', () => {
  // Team 0 averages 1100 (1000 + 1200), team 1 averages 1100 too.
  const seats = [seat(0, 1000), seat(1, 1100), seat(0, 1200), seat(1, 1100)];
  const r = rateMatch({ seats, places: { 0: 0, 1: 1 }, durationMs: LONG });
  assert.deepEqual(r.map(x => x.delta), [16, -16, 16, -16]);
  assert.deepEqual(r.map(x => x.outcome), ['win', 'loss', 'win', 'loss']);
  // One teammate disconnects but the other carries the win: the quitter still loses.
  const carried = rateMatch({ seats: seats.map((s, i) => i === 0 ? { ...s, quit: true } : s), places: { 0: 0, 1: 1 }, durationMs: LONG });
  assert.deepEqual(carried.map(x => x.outcome), ['loss', 'loss', 'win', 'loss']);
  assert.equal(carried[0].delta, -16);
});

test('free-for-all is pairwise Elo from the final placings', () => {
  const seats = [0, 1, 2, 3].map(t => seat(t));
  const r = rateMatch({ seats, places: { 0: 0, 1: 1, 2: 2, 3: 3 }, durationMs: LONG });
  // Against 3 equal rivals: K/3 × (wins − 1.5).
  assert.deepEqual(r.map(x => x.delta), [16, 5, -5, -16]);
  assert.deepEqual(r.map(x => x.outcome), ['win', 'loss', 'loss', 'loss']);
  assert.equal(r.reduce((a, x) => a + x.delta, 0), 0);
  // Two tie for first: both draw at the top.
  const tied = rateMatch({ seats, places: { 0: 0, 1: 0, 2: 2, 3: 3 }, durationMs: LONG });
  assert.deepEqual(tied.map(x => x.outcome), ['draw', 'draw', 'loss', 'loss']);
  assert.equal(tied[0].delta, tied[1].delta);
});

test('team places come from the live standings, ties share a place, and an all-gone match is level', () => {
  const s = createLiveMatch(['sniper', 'swordsman', 'sniper', 'swordsman'], DEC, { mode: 'ffa4', map: 'battleground' });
  s.now = s.start + 10_000;
  forfeitLiveFighter(s, 3, 'disconnect');
  s.now += 1000;
  forfeitLiveFighter(s, 1, 'forfeit');
  s.now += 1000;
  forfeitLiveFighter(s, 2, 'forfeit');
  assert.equal(s.winner, 0);
  assert.deepEqual(teamPlaces(s), { 0: 0, 2: 1, 1: 2, 3: 3 });
  const level = createLiveMatch(['sniper', 'swordsman'], DEC, { mode: '1v1', map: 'battleground' });
  assert.deepEqual(teamPlaces(level), { 0: 0, 1: 0 });
});

test('anti-abuse: short matches, quitters, Auto weight, pair farming and all-gone matches', () => {
  const places = { 0: 0, 1: 1 };
  assert.equal(rateMatch({ seats: [seat(0), seat(1)], places, durationMs: MIN_RATED_MS - 1 }), null);
  // A quick forfeit costs the quitter but pays the winner nothing.
  const fed = rateMatch({ seats: [seat(0), seat(1, 1000, { quit: true })], places, durationMs: 5000 });
  assert.deepEqual(fed, [{ delta: 0, outcome: 'void' }, { delta: -16, outcome: 'loss' }]);
  // A disconnect over the full length is a plain loss.
  const dropped = rateMatch({ seats: [seat(0, 1000, { quit: true }), seat(1)], places: { 0: 1, 1: 0 }, durationMs: LONG });
  assert.deepEqual(dropped.map(r => r.outcome), ['loss', 'win']);
  assert.equal(rateMatch({ seats: [seat(0, 1000, { quit: true }), seat(1, 1000, { quit: true })], places, durationMs: LONG }), null);
  const auto = rateMatch({ seats: [seat(0, 1000, { auto: true }), seat(1)], places, durationMs: LONG });
  assert.equal(auto[0].delta, Math.round(16 * AUTO_WEIGHT));
  assert.equal(auto[1].delta, -16);
  assert.deepEqual([0, 1, 2, 3, 4, 5, 9].map(pairDamping), [1, 1, 1, 0.5, 0.25, 0, 0]);
  const farmed = rateMatch({ seats: [seat(0, 1000, { repeats: 3 }), seat(1, 1000, { repeats: 5 })], places, durationMs: LONG });
  assert.deepEqual(farmed.map(r => r.delta), [8, 0]);
});

test('seasons are calendar months in UTC with a halfway soft reset', () => {
  assert.equal(seasonOf(DEC), '2026-12');
  assert.equal(seasonOf(Date.UTC(2026, 11, 31, 23, 59, 59, 999)), '2026-12');
  assert.equal(seasonOf(Date.UTC(2027, 0, 1)), '2027-01');
  assert.equal(nextSeason('2026-12'), '2027-01');
  assert.equal(seasonStart('2026-12'), Date.UTC(2026, 11, 1));
  assert.equal(seasonEnd('2026-12'), Date.UTC(2027, 0, 1));
  assert.equal(seasonLabel('2026-12'), 'December 2026');
  assert.equal(softReset(1600), 1300);
  assert.equal(softReset(800), 900);
  assert.equal(softReset(START_RATING), START_RATING);
  assert.equal(formatCountdown(14 * 86400e3 + 5 * 3600e3 + 59e3), '14d 5h');
  assert.equal(formatCountdown(3 * 3600e3 + 20 * 60e3), '3h 20m');
  assert.equal(formatCountdown(10), '1m');
});

test('tiers need placement matches and grant titles, badges and (Gold up) frames, never stats', () => {
  assert.equal(tierOf(2000, PLACEMENT_MATCHES - 1), null);
  assert.deepEqual([900, 1099, 1100, 1250, 1399, 1400, 1600].map(r => tierOf(r, 5).id),
    ['bronze', 'bronze', 'silver', 'gold', 'gold', 'jade', 'merlion']);
  assert.deepEqual(cosmeticsForTier('silver').map(c => c.kind), ['title', 'badge']);
  for (const t of TIERS.slice(2)) assert.deepEqual(cosmeticsForTier(t.id).map(c => c.kind), ['title', 'badge', 'frame']);
  for (const t of TIERS) for (const c of cosmeticsForTier(t.id)) {
    assert.deepEqual(Object.keys(c).sort(), ['id', 'kind', 'name', 'tier']);
    assert.deepEqual(describeCosmetic(c.id), c);
  }
  assert.equal(describeCosmetic('title-unknown'), null);
  const once = grantCosmetics([], cosmeticsForTier('gold'), '2026-11');
  const twice = grantCosmetics(once, cosmeticsForTier('gold'), '2026-12');
  assert.equal(twice.length, 3);
  assert.deepEqual(twice[0].seasons, ['2026-11', '2026-12']);
  assert.deepEqual(once[0].seasons, ['2026-11']);
});

test('Quick match pairs close ratings first and widens the band as a room waits', () => {
  assert.deepEqual([0, 14_999, 15_000, 30_000, 44_999, 45_000].map(ratingBand), [100, 100, 200, 400, 400, Infinity]);
  const t = DEC;
  const room = (code, rating, created, size = 2) => ({ code, created, expires: created + 180_000,
    users: Array.from({ length: size }, (_, i) => i ? null : { user: code, cls: 'sniper', rating }) });
  const rooms = [room('A', 1000, t), room('B', 1350, t)];
  assert.equal(pickRoom(rooms, 1080, t).code, 'A');
  assert.equal(pickRoom(rooms, 1300, t).code, 'B');
  assert.equal(pickRoom(rooms, 1150, t), null);
  assert.equal(pickRoom(rooms, 1150, t + 15_000).code, 'A');
  assert.equal(pickRoom([room('A', 1000, t)], 1900, t + 44_000), null);
  assert.equal(pickRoom([room('A', 1000, t)], 1900, t + 45_000).code, 'A');
  // The unranked queue pairs anyone at once.
  assert.equal(pickRoom([room('A', 1000, t)], 1900, t, false).code, 'A');
  // Expired or full rooms are skipped.
  assert.equal(pickRoom([{ ...room('A', 1000, t), expires: t }], 1000, t), null);
  // Two waiting rooms merge once the older one's band reaches the other.
  const waiting = [room('A', 1000, t), room('B', 1300, t + 1000)];
  assert.equal(roomToMerge(waiting, t + 20_000), null);
  assert.equal(roomToMerge(waiting, t + 30_000).code, 'B');
  const crowded = [room('A', 1000, t, 4), room('B', 1000, t + 1000, 4)];
  crowded[0].users[1] = crowded[0].users[2] = { user: 'x', rating: 1000 };
  crowded[1].users[1] = { user: 'y', rating: 1000 };
  assert.equal(roomToMerge(crowded, t + 2000), null, 'five players do not fit in a four-seat room');
});

function book() {
  const kv = memoryKv();
  return { kv, ladder: new LadderBook(kv) };
}
const duel = (id, a, b, extra = {}) => ({ id, format: '1v1', durationMs: LONG, places: { 0: 0, 1: 1 },
  seats: [{ user: a, team: 0 }, { user: b, team: 1 }], ...extra });

test('the ladder records results, dedupes reports and ignores invalid ones', () => {
  const { ladder } = book();
  assert.equal(ladder.ratingFor('hana', '1v1', DEC), 1000);
  const first = ladder.report(duel('m1', 'hana', 'jun'), DEC);
  assert.deepEqual(first.seats.map(s => [s.user, s.delta, s.rating, s.outcome]), [['hana', 24, 1024, 'win'], ['jun', -24, 976, 'loss']]);
  assert.deepEqual(ladder.report(duel('m1', 'hana', 'jun'), DEC + 1), { rated: false, reason: 'duplicate' });
  for (const bad of [null, duel('x', 'hana', 'hana'), duel('y', 'Hana!', 'jun'), { ...duel('z', 'a1b', 'c2d'), format: '3v3' },
    { ...duel('w', 'hana', 'jun'), seats: [{ user: 'hana', team: 0 }] }]) {
    assert.equal(ladder.report(bad, DEC).rated, false);
  }
  const st = ladder.standing('hana', DEC);
  assert.equal(st.season, '2026-12');
  assert.equal(st.endsAt, Date.UTC(2027, 0, 1));
  assert.deepEqual({ ...st.formats['1v1'] }, { rank: 1, user: 'hana', rating: 1024, tier: null, w: 1, l: 0, d: 0, played: 1,
    streak: 1, auto: false, placement: 1, peak: 1024 });
  assert.equal(st.formats['2v2'].rank, null);
  assert.equal(st.recent[0].outcome, 'win');
  const top = ladder.top('1v1', null, 50, DEC);
  assert.deepEqual(top.top.map(r => [r.rank, r.user, r.rating]), [[1, 'hana', 1024], [2, 'jun', 976]]);
  assert.equal(ladder.top('1v1', '2026-11', 50, DEC).top.length, 0);
});

test('the ladder dampens same-pair farming, floors ratings and marks mostly-Auto players', () => {
  const { ladder } = book();
  const deltas = [];
  for (let i = 0; i < 7; i++) deltas.push(ladder.report(duel('f' + i, 'hana', 'jun'), DEC + i * 600_000).seats[0].delta);
  assert.ok(deltas.slice(0, 3).every(d => d > 0));
  assert.ok(deltas[3] > 0 && deltas[3] < deltas[2]);
  assert.deepEqual(deltas.slice(5), [0, 0]);
  // A day later the pair counts fully again.
  assert.ok(ladder.report(duel('f-next', 'hana', 'jun'), DEC + 2 * 86400e3).seats[0].delta > 10);
  const auto = book().ladder;
  for (let i = 0; i < 3; i++) {
    auto.report(duel('a' + i, 'robo', 'p' + i + 'xx', { seats: [{ user: 'robo', team: 0, auto: true }, { user: 'p' + i + 'xx', team: 1 }] }), DEC + i);
  }
  assert.equal(auto.top('1v1', null, 10, DEC).top.find(r => r.user === 'robo').auto, true);
  assert.equal(auto.top('1v1', null, 10, DEC).top.find(r => r.user === 'p0xx').auto, false);
  const floor = book();
  floor.kv.put('r:2026-12:1v1:ace', { user: 'ace', rating: 105, peak: 105, w: 0, l: 50, d: 0, streak: 0, best: 0, played: 50, autoGames: 0, last: 0 });
  floor.kv.put('r:2026-12:1v1:sad', { user: 'sad', rating: 105, peak: 105, w: 0, l: 50, d: 0, streak: 0, best: 0, played: 50, autoGames: 0, last: 0 });
  floor.ladder.report(duel('fl', 'ace', 'sad'), DEC);
  assert.equal(floor.ladder.ratingFor('sad', '1v1', DEC), 100);
});

test('2v2 and free-for-all reports update every seat; a short forfeit only costs the quitter', () => {
  const { ladder } = book();
  const team = ladder.report({ id: 't1', format: '2v2', durationMs: LONG, places: { 0: 0, 1: 1 },
    seats: [{ user: 'aaa', team: 0 }, { user: 'bbb', team: 1 }, { user: 'ccc', team: 0 }, { user: 'ddd', team: 1 }] }, DEC);
  assert.deepEqual(team.seats.map(s => s.delta), [24, -24, 24, -24]);
  const ffa = ladder.report({ id: 'f1', format: 'ffa4', durationMs: LONG, places: { 0: 0, 1: 1, 2: 2, 3: 3 },
    seats: ['aaa', 'bbb', 'ccc', 'ddd'].map((user, team) => ({ user, team })) }, DEC);
  assert.deepEqual(ffa.seats.map(s => s.outcome), ['win', 'loss', 'loss', 'loss']);
  assert.equal(ffa.seats[0].delta, 24);
  const quick = ladder.report(duel('q1', 'eee', 'fff', { durationMs: 8000, places: { 0: 1, 1: 0 },
    seats: [{ user: 'eee', team: 0, quit: true }, { user: 'fff', team: 1 }] }), DEC);
  assert.deepEqual(quick.seats.map(s => [s.delta, s.outcome]), [[-24, 'loss'], [0, 'void']]);
  assert.equal(ladder.standing('fff', DEC).formats['1v1'].played, 0);
  assert.equal(ladder.report(duel('q2', 'eee', 'fff', { durationMs: 8000 }), DEC).rated, false);
});

test('a new season soft-resets ratings and awards cosmetics for the best placed tier', () => {
  const { kv, ladder } = book();
  const nov = Date.UTC(2026, 10, 20);
  kv.put('r:2026-11:1v1:hana', { user: 'hana', rating: 1500, peak: 1500, w: 9, l: 1, d: 0, streak: 2, best: 5, played: 10, autoGames: 0, last: nov });
  kv.put('r:2026-11:ffa4:hana', { user: 'hana', rating: 1290, peak: 1290, w: 3, l: 2, d: 0, streak: 0, best: 2, played: 5, autoGames: 0, last: nov });
  kv.put('r:2026-11:2v2:hana', { user: 'hana', rating: 1800, peak: 1800, w: 3, l: 0, d: 0, streak: 3, best: 3, played: 3, autoGames: 0, last: nov });
  kv.put('p:hana', { user: 'hana', cosmetics: [], seasons: ['2026-11'], rewarded: [], last: { '1v1': '2026-11', ffa4: '2026-11', '2v2': '2026-11' }, recent: [] });
  // Still November: nothing is settled yet.
  assert.deepEqual(ladder.standing('hana', nov).cosmetics, []);
  const st = ladder.standing('hana', DEC);
  // Best placed tier is Jade (1500 in 1v1); the unplaced 1800 in 2v2 doesn't count.
  assert.deepEqual(st.cosmetics.map(c => c.id), ['title-jade', 'badge-jade', 'frame-jade']);
  assert.deepEqual(st.cosmetics[0].seasons, ['2026-11']);
  assert.equal(st.formats['1v1'].rating, 1250);
  assert.equal(st.formats['2v2'].rating, 1400);
  assert.equal(st.formats.ffa4.rating, 1145);
  assert.equal(ladder.ratingFor('hana', '1v1', DEC), 1250);
  // Settling twice grants nothing more.
  assert.equal(ladder.standing('hana', DEC + 1000).cosmetics.length, 3);
  // The first December match starts from the reset rating.
  const r = ladder.report(duel('d1', 'hana', 'jun'), DEC);
  assert.equal(r.seats[0].rating - r.seats[0].delta, 1250);
});

test('the equipped look is cosmetic, per device and ignores junk', () => {
  const storage = memoryStorage();
  assert.deepEqual(getEquippedLook(storage), {});
  assert.deepEqual(setEquippedLook({ title: 'title-gold', badge: 'badge-gold', hp: 99 }, storage), { title: 'title-gold', badge: 'badge-gold' });
  assert.deepEqual(setEquippedLook({ title: null, frame: 'frame-gold' }, storage), { badge: 'badge-gold', frame: 'frame-gold' });
  storage.setItem('singaporescape:arena:look:v1', '{broken');
  assert.deepEqual(getEquippedLook(storage), {});
  assert.equal(readRankedChoice(storage), true);
  saveRankedChoice(false, storage);
  assert.equal(readRankedChoice(storage), false);
  assert.equal(readRankedChoice(null), true);
});

test('the ladder panel renders standing, board, rewards and coming soon without a DOM', async () => {
  const { ladder } = book();
  ladder.report(duel('p1', 'hana', 'jun<b>'.slice(0, 3)), DEC);
  const standing = { ...ladder.standing('hana', DEC), board: ladder.top('1v1', null, 50, DEC),
    cosmetics: cosmeticsForTier('gold').map(c => ({ ...c, seasons: ['2026-11'] })) };
  const html = renderLadderHTML({ status: 'ready', format: '1v1', ranked: true, data: standing, look: { title: 'title-gold' }, now: DEC });
  assert.match(html, /December 2026 season · ends in <span data-countdown>14d 12h<\/span>/);
  assert.match(html, /data-act="ranked" data-v="1" aria-pressed="true"/);
  assert.match(html, /Placement: 1 of 5 matches/);
  assert.match(html, /Void Deck Victor<\/strong>.*Take off/);
  assert.match(html, /Gold ang pow<\/strong><span class="ll-tier ll-tier-gold">Gold<\/span><button type="button" class="arena-btn" data-act="equip" data-slot="badge" data-v="badge-gold">Equip/);
  assert.match(html, /<li class="ll-you"><span class="ll-rank">1<\/span><strong>hana<\/strong>/);
  const unsafe = renderLadderHTML({ status: 'public', format: '1v1', ranked: false, now: DEC,
    data: { board: { top: [{ rank: 1, user: '<img src=x>', rating: 1000, tier: null, w: 0, l: 0 }] } } });
  assert.ok(!unsafe.includes('<img'));
  assert.match(unsafe, /Sign in to see your own rating/);
  assert.match(renderLadderHTML({ status: 'soon', format: '2v2', ranked: true, now: DEC }), /Coming soon/);

  // Mounting on a stand-in element: falls back to the public board, then
  // to "coming soon" when neither the API nor the Worker answers.
  const el = { innerHTML: '', classList: { add() {} }, addEventListener() {}, removeEventListener() {} };
  const settle = () => new Promise(r => setTimeout(r, 0));
  const storage = memoryStorage();
  let panel = mountLadderPanel(el, { storage, clock: false, now: () => DEC,
    call: async () => ({ ok: true, data: { configured: false } }), fetchTop: async () => ladder.top('1v1', null, 50, DEC) });
  await settle();
  assert.match(el.innerHTML, /<strong>hana<\/strong>/);
  assert.equal(panel.ranked, true);
  panel.destroy();
  panel = mountLadderPanel(el, { storage, clock: false, now: () => DEC,
    call: async () => { throw new Error('offline'); }, fetchTop: async () => null });
  await settle();
  assert.match(el.innerHTML, /Coming soon/);
  panel.destroy();
  panel = mountLadderPanel(el, { storage, clock: false, now: () => DEC,
    call: async (action, body) => ({ ok: true, data: { configured: true, available: true, ...standing, asked: [action, body] } }) });
  await settle();
  assert.match(el.innerHTML, /ll-me/);
  panel.destroy();
});

test('the API proxy checks the account here and degrades when the ladder is not configured', async () => {
  assert.deepEqual(await liveLadder({ ladder: null }, 'hana', {}), { configured: false });
  await assert.rejects(liveLadder({ ladder: null }, 'hana', { format: '3v3' }), /Choose/);
  const seen = [];
  const fetch = async (url, init) => {
    seen.push([url, init.headers['X-Ladder-Key']]);
    return { ok: true, json: async () => ({ user: 'hana', season: '2026-12' }) };
  };
  const config = { url: 'https://duels.test', secret: 'x'.repeat(24) };
  assert.deepEqual(await liveLadder({ ladder: config, fetch }, 'hana', { format: '2v2' }),
    { configured: true, available: true, user: 'hana', season: '2026-12' });
  assert.deepEqual(seen, [['https://duels.test/ladder/me?user=hana&format=2v2', 'x'.repeat(24)]]);
  assert.deepEqual(await liveLadder({ ladder: config, fetch: async () => ({ ok: false, status: 404 }) }, 'hana', {}),
    { configured: true, available: false });
  assert.deepEqual(await liveLadder({ ladder: config, fetch: async () => { throw new Error('down'); } }, 'hana', {}),
    { configured: true, available: false });
});
