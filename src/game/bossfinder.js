// The Boss Finder: every boss in one list, with where it is, whether it is up
// or coming back, how it suits you and what it drops for your class, so a
// player can pick a fight and go (the owner's ask: make the bosses easier to
// locate). This file is the facts, the sorting and the boss alerts, with no
// DOM, so the tests can drive it; src/ui/bossfinderui.js draws the window and
// the world map (src/ui/terrainmap.js) reads bossLairs for its Bosses pins.
//
// Nothing here is saved except the alert switch (game.bossAlerts, optional in
// save.js): the list is worked out when the window opens, from the world's own
// boss spawns, which never move (a boss respawns on its own spawn tile).
import { ALL_BOSS_IDS, SIGNATURE_BOSS_IDS, getNpc } from '../data/npcs.js';
import { getItem } from '../data/items.js';
import { encounterSignatureDrops } from '../data/fieldEncounters.js';
import { TICK_MS } from '../config.js';
import { chebyshev } from '../core/utils.js';
import { killsOf, isDiscovered, codexHabitats, classEquipmentDrops } from './codex.js';

/** Singapore's permanent lairs. Other countries load on their own maps. */
export const BOSS_FINDER_IDS = [...new Set(ALL_BOSS_IDS)].filter((id) => getNpc(id).attackable);
export const SUMMIT_FINDER_IDS = BOSS_FINDER_IDS.filter(id => getNpc(id).summit)
  .sort((a, b) => getNpc(a).level - getNpc(b).level);
const summitRanks = new Map(SUMMIT_FINDER_IDS.map((id, i) => [id, i + 1]));

export function bossFinderIds(game, filters = {}) {
  if (filters.summit) return SUMMIT_FINDER_IDS;
  if (filters.worldwide) return SIGNATURE_BOSS_IDS;
  const country = game.world?.country;
  return country && country !== 'Singapore'
    ? SIGNATURE_BOSS_IDS.filter(id => getNpc(id).country === country)
    : BOSS_FINDER_IDS;
}

// Monsters further than this (in tiles, either way) from you don't tick
// (game.js doTick), so a dead boss out there waits to start its respawn count.
export const TICK_REACH = 46;

export const FINDER_SORTS = [
  { id: 'suggested', name: 'Suggested for me' },
  { id: 'level', name: 'Level' },
  { id: 'distance', name: 'Distance' },
  { id: 'region', name: 'Region' },
];

// How a boss suits your fight level. The red line is the game's own: auto
// battle's first can-beat gate (game.js _autoCanBeat) and the map's "monsters
// too strong" warning both draw it at about a quarter above your level.
export const DIFFICULTY = {
  good: { label: 'Good match', tone: 'ok', rank: 0 },
  tough: { label: 'Tough', tone: 'warn', rank: 1 },
  hard: { label: 'Too strong', tone: 'danger', rank: 2 },
};

/** Far above you: more than 5 levels and a quarter over your fight level. */
export const tooStrong = (level, fight) => level > Math.max(fight + 5, Math.round(fight * 1.25));

/** The world's boss spawns: one NPC per lair (a few bosses have two), never a
 *  summon, a wave boss or a roaming World Boss. Found once per world. */
export function bossLairs(game) {
  const c = game?._bossLairs;
  if (c && c.npcs === game.npcs) return c.list;
  // game.npcs is copied whenever a temporary goes (a summon, a World Boss), but
  // a lair never goes with it: keep the list while its first lair is still there.
  const list = c && c.world === game.world && c.list.length && game.npcs.includes(c.list[0]) ? c.list
    : (game?.npcs || []).filter((n) => n.def?.boss && !n.temporary && !n.wave && !n.worldBoss);
  if (game) game._bossLairs = { world: game.world, npcs: game.npcs, list };
  return list;
}

/** The roaming World Boss (game.js spawnWorldBoss), if one is up. */
export const worldBossOf = (game) => (game?._worldBoss?.alive ? game._worldBoss : null);

/** Where a lair is: its spawn tile (where the boss comes back). */
const lairTile = (n) => ({ x: n.spawnX ?? n.x, y: n.spawnY ?? n.y });

/** A lair's state: { state: 'alive' } or { state: 'respawning', secs, paused }
 *  (paused: you are too far away for its count to run). */
export function lairStatus(game, n) {
  if (n.alive) return { state: 'alive' };
  const p = game.player;
  const secs = Math.max(1, Math.ceil(((n.respawnTimer || 0) * TICK_MS) / 1000));
  const paused = !!p && (Math.abs(n.x - p.x) > TICK_REACH || Math.abs(n.y - p.y) > TICK_REACH);
  return { state: 'respawning', secs, paused };
}

/** "Alive", "Back in 12s", "Back 20s after you arrive", "Roaming now". */
export function statusText(s) {
  if (!s) return 'Unknown';
  if (s.state === 'roaming') return 'World Boss roaming now';
  if (s.state === 'alive') return 'Alive';
  if (s.paused) return `Back ${s.secs}s after you arrive`;
  return `Back in ${s.secs}s`;
}

/** How a boss suits you: 'good', 'tough' or 'hard'. Good is auto battle's own
 *  can-beat check (a quick fight-time estimate, and whether you've beaten or
 *  lost to it before), so the finder and auto battle agree. */
export function bossDifficulty(game, id, n = null) {
  const def = n?.def || getNpc(id);
  const fight = game.fightLevel?.() || game.skills?.combatLevel?.() || 1;
  if (tooStrong(def.level || 1, fight)) return 'hard';
  let ok;
  try {
    ok = game._autoCanBeat ? game._autoCanBeat(n || { def, hp: def.maxHp || 1, maxHp: def.maxHp || 1, npcId: id, x: 0, y: 0 })
      : (def.level || 1) <= fight;
  } catch { ok = (def.level || 1) <= fight; }
  return ok ? 'good' : 'tough';
}

function signatureRoll(game, id) {
  return game?.jobClass && encounterSignatureDrops(id).find(s => s.classId === game.jobClass);
}

/** The signature weapon or field kit this boss can drop for your class. */
export function mySigDrop(game, id) {
  return signatureRoll(game, id)?.id || null;
}

/** One boss's card: everything the finder shows and acts on. */
export function bossEntry(game, id, lairs = bossLairs(game)) {
  const d = getNpc(id), p = game.player;
  let near = null, nd = Infinity, up = null, ud = Infinity, rematch = null, rd = Infinity;
  for (const n of lairs) {
    if (n.npcId !== id) continue;
    const t = lairTile(n), dd = chebyshev(p.x, p.y, t.x, t.y);
    if (dd < nd) { nd = dd; near = n; }
    if (n.alive && dd < ud) { ud = dd; up = n; }
    if (n._bossRematchLevel && dd < rd) { rd = dd; rematch = n; }
  }
  const lair = rematch || up || near;
  const wb = worldBossOf(game);
  const roaming = !rematch && wb && wb.npcId === id ? wb : null;
  const tile = roaming ? { x: roaming.x, y: roaming.y } : lair ? lairTile(lair) : null;
  const zone = tile ? game.world?.zoneAt?.(tile.x, tile.y)?.name : null;
  const country = d.country || 'Singapore';
  const signature = signatureRoll(game, id);
  const gear = game.jobClass && classEquipmentDrops(id, game.jobClass)[0];
  return {
    id, name: d.name, level: d.level || 1, discovered: isDiscovered(game, id), kills: killsOf(game, id),
    summitRank: summitRanks.get(id),
    lair, roaming, x: tile?.x ?? null, y: tile?.y ?? null,
    dist: tile ? chebyshev(p.x, p.y, tile.x, tile.y) : Infinity,
    region: zone || (codexHabitats(game).get(id) || [])[0] || d.zone || 'Unknown',
    status: roaming ? { state: 'roaming' } : lair ? lairStatus(game, lair) : null,
    country, away: !tile && country !== (game.world?.country || 'Singapore'),
    sig: signature?.id || null, sigChance: signature?.chance,
    gear: gear?.id || null, gearChance: gear?.chance,
    diff: bossDifficulty(game, id, roaming || (lair?.alive ? lair : null)),
  };
}

/** Bring a card's moving parts (status, distance) up to date in place: the
 *  window does this once a second while it is open. */
export function refreshEntry(game, e) {
  const p = game.player;
  const wb = worldBossOf(game);
  const rematch = e.lair?._bossRematchLevel;
  e.roaming = !rematch && wb && wb.npcId === e.id ? wb : null;
  const tile = e.roaming || (e.lair && lairTile(e.lair));
  e.x = tile?.x ?? null;
  e.y = tile?.y ?? null;
  e.dist = e.x == null ? Infinity : chebyshev(p.x, p.y, e.x, e.y);
  e.status = e.roaming ? { state: 'roaming' } : e.lair ? lairStatus(game, e.lair) : null;
  const zone = tile && game.world?.zoneAt?.(tile.x, tile.y);
  if (zone) e.region = zone.name;
  return e;
}

/** Every boss's card, in the given order and filtered:
 *  The two equipment filters form a union. Travel is only offered locally. */
export function bossFinderList(game, f = {}) {
  const lairs = bossLairs(game);
  const term = String(f.search || '').trim().toLowerCase();
  const ids = bossFinderIds(game, f);
  let list = ids.map((id) => bossEntry(game, id, lairs));
  // An undiscovered boss's name is still searchable, as in the Codex.
  if (term) {
    const level = term.replaceAll(',', '');
    list = list.filter((e) => e.name.toLowerCase().includes(term) || e.region.toLowerCase().includes(term)
      || e.country.toLowerCase().includes(term)
      || [e.sig, e.gear].some(id => id && getItem(id).name.toLowerCase().includes(term))
      || String(e.level) === level || (e.summitRank && term === 'summit'));
  }
  if (f.sig || f.gear) list = list.filter(e => (f.sig && e.sig) || (f.gear && e.gear));
  if (f.unbeaten) list = list.filter((e) => !e.kills);
  return sortBosses(game, list, f.sort ?? (f.summit ? 'level' : 'suggested'));
}

const regionOrder = (game) => {
  const m = new Map();
  (game.world?.zones || []).forEach((z, i) => m.set(z.name, i));
  return m;
};

/** Sort cards in place. Suggested: a roaming World Boss first, then good
 *  matches (your signature weapon's bosses first, then the strongest you can
 *  handle, as they pay best), then the tough ones and the ones too strong,
 *  nearest your level first. */
export function sortBosses(game, list, by = 'suggested') {
  const name = (a, b) => a.name.localeCompare(b.name);
  if (by === 'level') return list.sort((a, b) => a.level - b.level || name(a, b));
  if (by === 'distance') return list.sort((a, b) => a.dist - b.dist || a.level - b.level);
  if (by === 'region') {
    const ord = regionOrder(game), at = (e) => (ord.has(e.region) ? ord.get(e.region) : 1e6);
    return list.sort((a, b) => at(a) - at(b) || a.region.localeCompare(b.region) || a.level - b.level);
  }
  const rank = (e) => DIFFICULTY[e.diff].rank;
  return list.sort((a, b) => (b.roaming ? 1 : 0) - (a.roaming ? 1 : 0)
    || Number(a.away) - Number(b.away)
    || rank(a) - rank(b)
    || (rank(a) === 0 ? (b.sig ? 1 : 0) - (a.sig ? 1 : 0) || b.level - a.level : a.level - b.level)
    || a.dist - b.dist || name(a, b));
}

/** Where Go takes you for a boss: a roaming World Boss's tile, else the
 *  nearest lair (as the Codex's Go). Null if it has none. */
export function bossTarget(game, id) {
  const e = bossEntry(game, id);
  return e.x == null ? null : { x: e.x, y: e.y };
}

/** Go: set off for the boss (MRT and on foot, the Codex's way), and track it
 *  until you get there (see "Tracking" below). */
export function goToBoss(game, id) {
  if (!game.player?.alive) return false;
  const e = bossEntry(game, id);
  if (e.x == null) { game.msg?.("I can't find that boss's lair anywhere.", 'system'); return false; }
  const t = { x: e.x, y: e.y };
  if (!game.travelToTile(t, { boss: id, label: e.name })) return false;
  trackBoss(game, id, t, Boolean(e.lair?._bossRematchLevel));
  return true;
}

// ---- Tracking ----
// The owner still lost bosses after Go: the finder closed, one chat line said
// "You set off", and any monster that jumped you on the way ended the trip
// with nothing to pick it up again. So Go now tracks the boss: the objective
// tracker shows it (arrow, distance, Stop), the minimap rings its lair or
// points at it from the rim, the trip carries on by itself after a fight, and
// a note says when you are there. Not saved: a reload simply stops tracking.
export const ARRIVE = 6;        // tiles from the lair that count as "there"
export const RESUME_IDLE = 2;   // ticks standing idle after a fight before the trip carries on
export const RESUME_MAX = 6;    // fights on one trip after which it stops carrying on by itself
export const ARRIVED_KEEP = 300; // ticks (3 min) the lair stays marked once you are there, waiting for a respawn

/** Start tracking a boss (Go does this). game.bossTrack is
 *  { id, x, y, auto, fought, idle, resumes }; auto is cleared when you take
 *  the joystick yourself, so the trip never fights your own steering. */
export function trackBoss(game, id, at = bossTarget(game, id), stayAtLair = false) {
  if (!at) return null;
  return (game.bossTrack = { id, x: at.x, y: at.y, stayAtLair, auto: true, fought: false, idle: 0, resumes: 0 });
}

export function stopTracking(game) { game.bossTrack = null; }

/** What the tracker row and the markers show for the tracked boss, or null:
 *  { id, name, level, x, y, dist, deg (screen angle to it), status }. x, y is
 *  where the boss stands when it is up (it strays a little from its lair),
 *  else the lair, where it comes back. The name is the boss's own even before
 *  you've met it (owner's call): you chose it, so "Unknown boss" only hid which
 *  one you were walking to. The finder's cards keep their silhouettes. */
export function trackInfo(game) {
  const t = game?.bossTrack, p = game?.player;
  if (!t || !p) return null;
  const d = getNpc(t.id);
  let status = null, x = t.x, y = t.y;
  const wb = worldBossOf(game);
  if (!t.stayAtLair && wb && wb.npcId === t.id) status = { state: 'roaming' };
  else {
    // The lair at the tracked tile (cheap: there are only ~80 lairs).
    const lair = bossLairs(game).find((n) => n.npcId === t.id && lairTile(n).x === t.x && lairTile(n).y === t.y);
    if (lair) status = lairStatus(game, lair);
    if (lair?.alive) { x = lair.x; y = lair.y; }
  }
  return {
    id: t.id, name: d.name, level: d.level || 1, x, y,
    dist: chebyshev(p.x, p.y, x, y), deg: Math.round(Math.atan2(y - p.y, x - p.x) * 180 / Math.PI), status,
  };
}

/** Once a tick: keep the tracked boss's trip going. Returns { kind: 'arrived', id }
 *  when you get there, { kind: 'resumed', id } when the trip picked up again
 *  after a fight, else null. Once there, the lair stays marked (t.arrived, the
 *  tick you came) until you take the boss on, walk well away, or a few
 *  minutes pass: a boss that is coming back is waited for, not lost. */
export function bossTrackTick(game) {
  const t = game.bossTrack, p = game.player;
  if (!t) return null;
  if (!p?.alive) { game.bossTrack = null; return null; }
  // A roaming World Boss moves: follow it.
  const wb = worldBossOf(game);
  if (!t.stayAtLair && wb && wb.npcId === t.id) { t.x = wb.x; t.y = wb.y; }
  const dist = chebyshev(p.x, p.y, t.x, t.y), tick = game.tickCount || 0;
  if (t.arrived != null) {
    if (p.target?.npcId === t.id || dist > ARRIVE * 4 || tick - t.arrived > ARRIVED_KEEP) game.bossTrack = null;
    return null;
  }
  if (dist <= ARRIVE) { t.arrived = tick; return { kind: 'arrived', id: t.id }; }
  if (game._driving) t.auto = false;   // you steer: the tracker still points, but the trip leaves the walking to you
  if ((p.target && p.target.alive) || (game._aggroAttackers || 0) > 0) { t.fought = true; t.idle = 0; return null; }
  const chosen = game.activeRoute?.boss === t.id;
  if (!t.auto || !t.fought || (!chosen && (game.autoBattle || game.autoQuest)) || p.isMoving || p.path?.length || p.action) { t.idle = 0; return null; }
  if (++t.idle < RESUME_IDLE) return null;
  t.fought = false; t.idle = 0;
  if (++t.resumes > RESUME_MAX) { t.auto = false; return null; }
  if (game.travelToTile({ x: t.x, y: t.y }, { boss: t.id, label: getNpc(t.id).name })) return { kind: 'resumed', id: t.id };
  t.auto = false;
  return null;
}

// ---- Where you are ----
/** The lairs in each region, worked out once per world: Map name -> lairs. */
export function lairsByRegion(game) {
  const lairs = bossLairs(game);
  const c = game._lairRegions;
  if (c && c.list === lairs) return c.map;
  const map = new Map();
  for (const n of lairs) {
    const t = lairTile(n), name = game.world?.zoneAt?.(t.x, t.y)?.name;
    if (!name) continue;
    if (!map.has(name)) map.set(name, []);
    map.get(name).push(n);
  }
  game._lairRegions = { list: lairs, map };
  return map;
}

/** The best boss for you right now, for the finder's one-tap line:
 *  { entry, fair: true } for the top good match (or tough one), else the
 *  lowest boss with the fight level it becomes fair at:
 *  { entry, fair: false, fairAt }. Null if there are no bosses. */
export function bestBossFor(game, list = bossFinderList(game)) {
  const located = list.filter((e) => !e.roaming && e.x != null);
  const pick = located.find((e) => e.diff === 'good') || located.find((e) => e.diff === 'tough');
  if (pick) return { entry: pick, fair: true };
  const low = located.sort((a, b) => a.level - b.level || a.dist - b.dist)[0];
  if (!low) return null;
  let fairAt = 1;
  while (fairAt < 200 && tooStrong(low.level, fairAt)) fairAt++;
  return { entry: low, fair: false, fairAt };
}

// ---- Boss alerts ----
// A short note when a boss you could beat comes back, or a World Boss rises,
// with a Go button. Looked at every ALERT_EVERY ticks; at most one alert per
// ALERT_GAP ticks, and the same boss not again for ALERT_SAME ticks.
export const ALERT_EVERY = 5;      // 3s
export const ALERT_GAP = 100;      // 60s between any two alerts
export const ALERT_SAME = 1000;    // 10 minutes before the same boss again

/** Times an alert would only get in the way: auto battle or auto quest
 *  running (they pick their own fights), a fight on, the Endless Gate, a story
 *  scene, or dead. */
function alertsQuiet(game) {
  const p = game.player;
  return !p?.alive || game.autoBattle || game.autoQuest || game.waves?.active || game.story?.scene || game.photoMode
    || (p.target && p.target.alive) || (game._aggroAttackers || 0) > 0;
}

/** Once a tick (the UI calls it on the game's 'tick'): the alert to post now,
 *  or null. { id, name, region, kind: 'respawn' | 'world', text }. The first
 *  look only notes what is up, so loading a save doesn't alert every boss. */
export function bossAlertCheck(game) {
  const tick = game.tickCount || 0;
  if (tick % ALERT_EVERY !== 0) return null;
  const st = game._bossAlert ||= { up: new Map(), wb: null, last: -Infinity, per: new Map(), primed: false };
  const back = [];
  for (const n of bossLairs(game)) {
    const was = st.up.get(n);
    st.up.set(n, !!n.alive);
    if (st.primed && was === false && n.alive) back.push(n);
  }
  const wb = worldBossOf(game), risen = st.primed && wb && wb !== st.wb ? wb : null;
  st.wb = wb;
  st.primed = true;
  if ((!back.length && !risen) || game.bossAlerts === false || alertsQuiet(game) || tick - st.last < ALERT_GAP) return null;
  const fresh = (id) => tick - (st.per.get(id) ?? -Infinity) >= ALERT_SAME;
  let pick = null;
  if (risen && fresh(risen.npcId)) pick = { n: risen, kind: 'world' };
  else pick = back.filter((n) => fresh(n.npcId) && bossDifficulty(game, n.npcId, n) === 'good').map((n) => ({ n, kind: 'respawn' }))[0] || null;
  if (!pick) return null;
  st.last = tick;
  st.per.set(pick.n.npcId, tick);
  const id = pick.n.npcId, seen = isDiscovered(game, id);
  const name = seen ? getNpc(id).name : `An unknown boss (level ${getNpc(id).level})`;
  const region = game.world?.zoneAt?.(pick.n.x, pick.n.y)?.name || 'the wilds';
  const text = pick.kind === 'world' ? `A World Boss, ${name}, is roaming ${region}` : `${name} is back at ${region}`;
  return { id, name, region, kind: pick.kind, text };
}
