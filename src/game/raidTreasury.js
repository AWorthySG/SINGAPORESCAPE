import { TICK_MS } from '../config.js';
import { SETTLEMENT_RAIDS, TOWN_RAIDS } from '../data/townRaids.js';
import { RAID_TREASURES, RAID_TREASURE_COST, raidTreasureId } from '../data/raidTreasures.js';

// Weeks begin Monday at 00:00 in Singapore (UTC+8). Use the same rotation
// for all local time zones and pin a run to the week it started in.
const WEEK = 7 * 86400000, MONDAY = Date.UTC(1970, 0, 4, 16);
const weekAt = now => Math.floor((now - MONDAY) / WEEK);
const countries = [...new Set(TOWN_RAIDS.map(p => p.country))];
const bonus = 4, maxSeals = 9999999;
const contracts = [
  { key: 'signals', title: 'Signal fires', goal: 'Secure all three street objectives before their guards fall.',
    twist: 'Cross-shaped flares mark your position. Step diagonally.', pattern: 'cross' },
  { key: 'pursuit', title: 'Cut the colours', goal: 'Defeat each wave leader within 18s of arrival.',
    twist: 'Three blasts chase you. Keep moving between strikes.', pattern: 'chase' },
  { key: 'tide', title: 'Eye of the tide', goal: 'Win without taking damage from a marked ground attack.',
    twist: 'A ring of danger surrounds the caster. Move close or clear the ring.', pattern: 'ring' },
];

export function readRaidTreasury(raw) {
  const earned = Object.keys(RAID_TREASURES).filter(id => Array.isArray(raw?.earned) && raw.earned.includes(id));
  const seals = Number.isSafeInteger(raw?.seals) && raw.seals > 0 ? Math.min(maxSeals, raw.seals) : 0;
  const paid = {};
  for (const country of countries) {
    const week = raw?.paid?.[country];
    if (Number.isSafeInteger(week) && week >= 0 && week <= weekAt(Date.now())) paid[country] = week;
  }
  return { seals, earned, paid };
}

export function featuredRaids(g, now = Date.now()) {
  const week = weekAt(now);
  return countries.map((country, i) => {
    const sites = SETTLEMENT_RAIDS.filter(p => p.country === country);
    const turn = week + i * 3;
    const place = sites[turn % sites.length];
    const contract = contracts[(turn + i + Math.floor(week / sites.length)) % contracts.length];
    return { ...contract, place, bonus, week, complete: g.raidTreasury?.paid?.[country] >= week };
  });
}

export const treasureChance = (tier, pillage) => [4, 8, 12, 16][tier] + (pillage ? 4 : 0);
export const victorySeals = (tier, pillage) => 1 + tier + (pillage ? 1 : 0);

export function raidTreasury(g, now = Date.now()) {
  const book = g.raidTreasury;
  const relics = TOWN_RAIDS.map(place => {
    const id = raidTreasureId(place);
    const unlocked = SETTLEMENT_RAIDS.some(site => (site.port || site.id) === place.id &&
      g.expeditions?.[site.id]?.some(row => row.wins > 0));
    return { id, place, earned: !!book?.earned?.includes(id), unlocked };
  });
  return { seals: book?.seals || 0, cost: RAID_TREASURE_COST, relics,
    features: featuredRaids(g, now), resetAt: MONDAY + (weekAt(now) + 1) * WEEK };
}

function giveRelic(g, book, id) {
  if (!book.earned.includes(id)) book.earned.push(id);
  g.inventory.add(id, 1, 'mythic');
  g.msg('Raid treasure · Mythic ' + RAID_TREASURES[id].name + ' added to your bag!', 'level');
  g.bus.emit('sfx', 'pickup');
  g.saveSoon = true;
}

export function redeemTreasure(g, id) {
  const { seals, cost, relics } = raidTreasury(g);
  if (seals < cost || !relics.some(r => r.id === id && r.unlocked)) return false;
  g.raidTreasury.seals -= cost;
  giveRelic(g, g.raidTreasury, id);
  g.bus.emit('celebration', { title: 'Raid treasury', itemId: id, name: 'Mythic ' + RAID_TREASURES[id].name, detail: 'Added to your bag' });
  return true;
}

export function startContract(g, raid) {
  const featured = featuredRaids(g).find(f => f.place === raid.place);
  if (!featured) return;
  raid.contract = { ...featured, nextCast: g.tickCount + 10, failed: false };
  g.msg(featured.title + ' · ' + featured.twist, 'combat');
  if (!featured.complete) g.msg('Weekly bonus · ' + featured.goal + ' Win for +' + bonus + ' seals.', 'system');
}

function miss(g, contract) {
  if (!contract || contract.failed || contract.complete) return;
  contract.failed = true;
  g.msg(contract.title + ' · Weekly goal missed. You can still win the raid and earn seals. Try the bonus again next run.', 'system');
  g.bus.emit('quest');
}

export function recordGroundHit(g, caster, damage) {
  const raid = g.townRaid;
  if (damage > 0 && raid?.contract?.key === 'tide' && (raid.foe === caster || raid.watch.includes(caster))) {
    miss(g, raid.contract);
  }
}

const leaderLimit = 18000 / TICK_MS;
export function contractDefeat(g, raid, foe) {
  const c = raid.contract;
  if (c?.key === 'signals' && foe === raid.foe && !raid.objective.done) miss(g, c);
  if (c?.key === 'pursuit' && foe.leaderAt != null && g.tickCount - foe.leaderAt > leaderLimit) miss(g, c);
}

export function contractLabel(g, raid) {
  const c = raid.contract;
  if (!c) return '';
  if (c.complete) return c.title + ' · Bonus claimed';
  if (c.failed) return c.title + ' · Bonus missed';
  if (c.key === 'signals') return 'Secure all marks · ' + raid.secured + '/3';
  if (c.key === 'tide') return 'Dodge every ground attack';
  const leader = raid.watch.find(n => n.alive && n.leaderAt != null);
  return leader ? 'Defeat leader · ' + Math.max(0, Math.ceil((leader.leaderAt + leaderLimit - g.tickCount) * TICK_MS / 1000)) + 's'
    : 'Defeat each leader within 18s';
}

export function tickContract(g, raid) {
  const c = raid.contract;
  if (!c) return;
  if (c.key === 'pursuit' && raid.watch.some(n => n.alive && n.leaderAt != null && g.tickCount - n.leaderAt > leaderLimit)) miss(g, c);
  if (g.tickCount < c.nextCast || g.tickCount < raid.silencedUntil || g.hazards.some(h => h.npc?.townRaid)) return;
  const caster = raid.guardDown ? raid.watch.find(n => n.alive && n.leaderAt != null) : raid.foe;
  if (!caster?.alive || !caster.hp || caster.stunTicks > 0 || caster.windup || caster.groundMoveUntil > g.tickCount ||
      Math.max(Math.abs(caster.x - g.player.x), Math.abs(caster.y - g.player.y)) > 8) return;
  // Reuse the visible PvE warnings, sidesteps and feedback. Don't replace
  // the district's own pattern rotation or cast through a successful stun.
  c.nextCast = g.tickCount + 18 - 2 * raid.tier;
  caster.aoeCooldown = Math.max(caster.aoeCooldown, 7);
  caster.attackCooldown = Math.max(caster.attackCooldown, 3);
  g.bossHazard(caster, c.pattern);
}

// Called once after expedition validation and before showing the victory
// banner. Mark the receipt before inventory listeners can trigger again.
export function settleTreasury(g, raid, random = Math.random) {
  if (!raid?.paid || raid !== g.townRaid || raid.receipt || !SETTLEMENT_RAIDS.includes(raid.place)) return null;
  const book = g.raidTreasury ??= readRaidTreasury();
  const c = raid.contract, country = raid.place.country;
  const weekly = c && !c.failed && !(book.paid[country] >= c.week) &&
    (c.key !== 'signals' || raid.secured === 3) ? c.bonus : 0;
  if (weekly) book.paid[country] = c.week;
  const seals = victorySeals(raid.tier, raid.pillage) + weekly;
  const id = random() * 100 < treasureChance(raid.tier, raid.pillage) ? raidTreasureId(raid.place) : null;
  raid.receipt = { seals, weekly, id, name: id ? RAID_TREASURES[id].name : '' };
  book.seals = Math.min(maxSeals, book.seals + seals);
  g.saveSoon = true;
  g.msg('+' + seals + ' raid seals' + (weekly ? ' (including +' + weekly + ' for ' + c.title + ')' : '') +
    ' · ' + book.seals + ' held. Choose Mythic gear for ' + RAID_TREASURE_COST + ' in Combat → Raid campaign.', 'level');
  if (id) giveRelic(g, book, id);
  return raid.receipt;
}
