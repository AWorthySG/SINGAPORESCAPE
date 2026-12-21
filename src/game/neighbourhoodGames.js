import { atStop } from './passport.js';

// Venue ids, challenge codes and save keys are permanent, even when a new
// game comes along. The first four venues make up the inaugural cup.
export const SPORTS = [
  { id: 'carrom', code: 'BRD', name: 'Carrom', station: 'braddell',
    scene: 'Line up a trick shot at the void deck. Save a pocket for the queen.' },
  { id: 'dragonBoat', code: 'BDK', name: 'Dragon boats', station: 'bedok_reservoir',
    scene: 'Race the reservoir crews. Watch the drum and keep your paddlers together.' },
  { id: 'badminton', code: 'PIO', name: 'Badminton', station: 'pioneer',
    scene: 'Read the shuttle and find the open corner at Jurong West Sports Centre.' },
  { id: 'penalties', code: 'STA', name: 'Penalty shootout', station: 'stadium',
    scene: 'Take the spot kick under the stadium lights. Can you wrong-foot the keeper?' },
];
export const MEDALS = [
  { name: 'Bronze', score: 30, coins: 90, finish: 'Sunset copper', tint: 'sepia(1) hue-rotate(334deg) saturate(3.3) brightness(1.08)' },
  { name: 'Silver', score: 60, coins: 150, finish: 'Reservoir blue', tint: 'sepia(1) hue-rotate(164deg) saturate(4.2) brightness(1.27)' },
  { name: 'Gold', score: 85, coins: 240, finish: 'Sunbird pink', tint: 'sepia(1) hue-rotate(273deg) saturate(5.3) brightness(1.25)' },
];
export const sportAt = id => SPORTS.find(s => s.station === id);
export const sportArt = id => 'assets/ui/neighbourhood/' + id + '.svg';
export const medalTier = score => MEDALS.filter(m => score >= m.score).length;
export const medalName = score => MEDALS[medalTier(score) - 1]?.name || 'No medal';
const validMark = n => Number.isInteger(n) && n >= 0 && n <= 100;

// Separate practice and competition records. Only completed matches are
// saved, never timers, a friend's score, or an unfinished shot.
export function readGames(raw) {
  const book = {};
  for (const { id } of SPORTS) {
    const row = raw?.[id];
    if (!row) continue;
    book[id] = {};
    for (const mode of ['practice', 'venue']) {
      const result = row[mode];
      if (validMark(result?.best) && Number.isSafeInteger(result.count) && result.count > 0) {
        book[id][mode] = { best: result.best, count: Math.min(result.count, 999999) };
      }
    }
  }
  return book;
}

export function cupTier(g) {
  return Math.min(...SPORTS.map(s => medalTier(g.neighbourhoodGames?.[s.id]?.venue?.best)));
}

export function gameEntryIssue(g, sport, mode) {
  if (!g.player?.alive || g.waves?.active || g.pvpScene || g.arenaDuel || g.story?.scene ||
      g.backgroundProgress || g.world.zoneAt(g.player.x, g.player.y)?.instance) return 'Return to the open island to play.';
  if (g._inCombat?.() || g.hasNpcAttacker?.()) return 'Finish the fight before starting a round.';
  if (mode === 'venue' && !atStop(g, g.world.station(sport.station))) return 'Visit the venue before entering this event.';
  return '';
}

export function recordGame(g, id, mode, score) {
  const sport = SPORTS.find(s => s.id === id);
  if (!sport || !['venue','practice'].includes(mode) || !validMark(score) || gameEntryIssue(g, sport, mode)) return null;
  const oldCup = cupTier(g);
  const book = g.neighbourhoodGames ||= {};
  const row = book[id] ||= {};
  const previous = row[mode]?.best;
  const best = Math.max(previous || 0, score);
  row[mode] = { best, count: Math.min(999999, (row[mode]?.count || 0) + 1) };
  const won = mode === 'venue' ? MEDALS.slice(medalTier(previous), medalTier(best)) : [];
  const coins = won.reduce((n, m) => n + m.coins, 0);
  const unlocked = MEDALS.slice(oldCup, cupTier(g));
  g.saveSoon = true;
  if (coins) {
    g.inventory.add('coins', coins);
    g.msg(sport.name + ' · ' + medalName(best) + ' medal! You earned ' + coins + ' coins.', 'level');
  }
  if (unlocked.length) g.msg('New weapon finishes in Wardrobe · ' + unlocked.map(m => m.finish).join(', '), 'level');
  return { best, previous, coins, unlocked, won };
}

// An invitation is just a reproducible setup and a target. No account,
// server or reward ever trusts the self-reported score.
export function scoreCode(sport, seed, score) {
  return 'NG1-' + sport.code + '-' + (seed >>> 0).toString(36).toUpperCase() + '-' + score;
}
export function readScoreCode(value) {
  if (typeof value !== 'string' || value.length > 40) return null;
  const match = /^NG1-([A-Z]{3})-([0-9A-Z]{1,7})-(\d{1,3})$/.exec(value.trim().toUpperCase());
  if (!match) return null;
  const sport = SPORTS.find(s => s.code === match[1]);
  const seed = parseInt(match[2], 36), target = Number(match[3]);
  return sport && seed <= 0xffffffff && validMark(target) ? { id: sport.id, seed, target } : null;
}
