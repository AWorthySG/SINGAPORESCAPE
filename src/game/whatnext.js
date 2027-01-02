// "What next?": two or three concrete goals picked from where you are now, each
// with a Go that starts on it. New players often stand in Kampong Glam not
// knowing what to do; older ones forget which quest step was next. The card
// sits at the top of the Quest Journal, and its first goal is a tappable row in
// the Objectives tracker (src/ui/whatnextui.js draws both).
//
// Goals, in order (at most three):
//  - gear: a piece in your pack beats what you wear -> Equip best;
//  - quest: the next step of the quest you're on (else the next one to start)
//    -> the journal's own Go (game.questTravel);
//  - skill: a life skill in its golden hours (or one a level or two from new
//    ground) -> walk to the best spot you can work and start;
//  - fight: monsters your level, outside the Wilderness -> walk there and
//    switch auto battle on.
// No DOM and no Math.random, so the tests can drive it.
import { firstJourneyGoal } from './firstjourney.js';
import { finishResumeTask, resumeTaskText } from './resumetask.js';
import { betterRoundsInPack } from './rounds.js';
import { getItem } from '../data/items.js';
import { QUESTS } from '../data/quests.js';
import { DISTRICT_STORIES, REGION_GIVERS } from '../data/regionQuests.js';
import { classJobLine } from './classquests.js';
import { canWear } from '../data/classes.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { meetsReq } from './gear.js';
import { gearMarker } from './gearmark.js';
import { planWears, wouldWear } from './bestpick.js';
import { edgeOpen } from '../engine/pathfinding.js';
import { gatherSources, bestSpotsFor } from './skillguide.js';
import { zoneLevel } from '../data/world.js';
import { OBJECTS } from '../data/objects.js';
import { fishingPool, siteLevel, TACKLE, weightedFishXp } from '../data/fishingWaters.js';
import { fishingBite } from './fishingConditions.js';
import { fishCatchXp } from './skilling.js';
import { planTravel } from './travel.js';
import { gatherAccess } from './gatheraccess.js';
import { inGatherArea } from './gatherarea.js';

export const MAX_GOALS = 3;

// An invitation after the opening trip, never an Auto pick. A chosen
// assignment, queued route or unfinished quest always keeps its place.
export function localStoryGoal(game) {
  if (game.firstJourney?.phase !== 'done' || game.world?.country ||
      game.autoQuest || game.primaryQuestId || game.autoQuestQueue?.length ||
      game.classJobs?.active || game.slayer?.task) return null;
  const line = DISTRICT_STORIES.get(game.currentZoneName);
  if (!line || game.quests?.[line.id]?.state !== 'notStarted') return null;
  if (QUESTS.some(d => game.quests[d.id]?.state === 'active')) return null;
  const name = REGION_GIVERS[line.giver].name;
  const locked = game.fightLevel() < line.level;
  // Away from the first stop, only suggest a story they can start now.
  if (locked && line.region !== game.firstJourney.destination) return null;
  return {
    key: `district:${line.id}:${locked}`, kind: 'district', quest: line.id,
    region: line.region, giver: line.giver, title: line.name, go: 'View',
    text: locked ? `${line.region} · Fight level ${line.level} needed` : `Meet ${name} in ${line.region}`,
    short: locked ? `${line.region} story` : `Meet ${name}`,
  };
}
// A gathering skill this close to its next new source gets a nudge.
export const NEAR_UNLOCK = 2;
// Gathering skills the card can walk you to (each has placed objects).
const GO_SKILLS = ['woodcutting', 'mining', 'fishing', 'hunter', 'diving', 'archaeology', 'thieving', 'agility', 'foraging', 'farming', 'freeganism'];
// The skill card's verb for each.
const VERB = { woodcutting: 'Chop', mining: 'Mine', fishing: 'Fish at', hunter: 'Trap', thieving: 'Steal from', agility: 'Run', foraging: 'Forage at', farming: 'Harvest at', freeganism: 'Reclaim from' };
/** What to do there, e.g. "Chop Oak tree", "Catch Raw anchovy at an anchovy shoal". */
const doText = (src) => (src.spot ? `${src.skill === 'diving' ? 'Dive for' : src.skill === 'archaeology' ? 'Dig up' : 'Catch'} ${src.name} at ${/^[aeiou]/i.test(src.spot) ? 'an' : 'a'} ${src.spot.toLowerCase()}` : `${VERB[src.skill] || 'Work'} ${src.name}`);

const skillName = (s) => SKILL_BY_ID[s]?.name || s;
const dist = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

/** Whether the piece in pack slot `s` beats what you wear (and you can wear it now). */
function beatsWorn(game, s, mark = gearMarker(game)) {
  if (!s || !getItem(s.id).equip || getItem(s.id).tool) return false;
  if (game.jobClass && !canWear(game.jobClass, s.id)) return false;
  if (!meetsReq(s.id, game.skills).ok) return false;
  if (game._canEquipNow && !game._canEquipNow(s.id)) return false;
  // An Equip best suggestion needs its ▲ (gearmark.js) and a swap the action can make.
  if (mark(s.id, s.q) !== 'up') return false;
  // Armour and jewellery: the very piece the button puts on. Its plan weighs
  // ordinary monsters at their own armour, so it can keep an amulet that the
  // one-slot rule (wouldWear: boss armour on every foe) ranks lower, and the
  // card stayed up naming a piece Wear it left in the bag. (The hands keep the
  // one-slot rule: a dagger better than a dual wielder's off-hand is still
  // worth telling, though the old main hand may take its place.)
  const slot = getItem(s.id).equip.slot;
  return slot === 'weapon' || slot === 'shield' ? wouldWear(game, s) : planWears(game, s);
}

/** The pieces in the pack that beat what you wear (and that you can wear now). */
export function packUpgrades(game) {
  const out = [];
  const mark = gearMarker(game);
  for (const s of game.inventory.slots) if (beatsWorn(game, s, mark)) out.push(s);
  // Rounds that beat the loaded ones, while a gun is in hand (Equip best loads them).
  const r = betterRoundsInPack(game);
  if (r) out.push(r);
  return out;
}
/** The first of them, or null. It stops at the first rather than weighing
 *  every piece in a late-game pack of hundreds (the tracker asks every few ticks). */
export function packUpgrade(game) {
  const mark = gearMarker(game);
  for (const s of game.inventory.slots) if (beatsWorn(game, s, mark)) return s;
  return betterRoundsInPack(game) || null;
}
/** The first of packUpgrades(game) that `want` takes, or null; the pieces
 *  `want` turns down (say, ones already mentioned) are never weighed at all. */
export function firstPackUpgrade(game, want) {
  const mark = gearMarker(game);
  for (const s of game.inventory.slots) if (s && want(s) && beatsWorn(game, s, mark)) return s;
  const r = betterRoundsInPack(game);
  return r && want(r) ? r : null;
}

/** Keep the main quest shortcut explicit. Without a pin, the shortcut
 *  follows the same order as the Journal, including a blocked first step. */
export function nextQuest(game) {
  const id = game.primaryQuestId;
  if (id && game.quests[id]?.state === 'active') {
    const main = QUESTS.find((d) => d.id === id);
    if (main) {
      const guide = game.questGuide(id);
      return { id, name: main.name, text: guide.text, blocked: guide.kind === 'none' };
    }
  }
  const next = game.autoQuestPick?.();
  if (next && next !== 'slayer') {
    const quest = QUESTS.find(d => d.id === next) || classJobLine(next);
    const guide = game.questGuide(next);
    return { id: next, name: quest?.name || 'Class job', text: guide.text, blocked: guide.kind === 'none' };
  }
  let start = null;
  for (const d of QUESTS) {
    const st = game.quests[d.id]?.state;
    if (st === 'done') continue;
    const g = game.questGuide(d.id);
    if (g.kind === 'none') continue;
    if (st === 'active') return { id: d.id, name: d.name, text: g.text };
    // The karma quests are a moral choice: never suggested, only taken up by hand.
    if (!start && d.id !== 'redemption' && d.id !== 'corruption') start = { id: d.id, name: d.name, text: g.text };
  }
  return start;
}

/** The best source of `skill` you can work now (your level, and a tool you
 *  carry or wear), with the nearest placed object of it: { src, obj } or null. */
export function bestSource(game, skill, filter = null) {
  // One look for each tool, shared by the sources and the water checks.
  const hasTool = toolLookup(game);
  const p = game.playerTile(), access = skill === 'fishing' ? gatherAccess(game, hasTool) : null;
  for (const src of workable(game, skill, undefined, hasTool)) {
    const ids = new Set(src.objIds);
    let obj = null;
    for (const o of game.world.objects) if (ids.has(o.objId) && !o.depleted && (!obj || dist(o, p) < dist(obj, p))
      && (!access || (!specialNode(o) && !access(o)))) obj = o;
    if (obj) return { src, obj };
  }
  return null;
}

// Auto gather's "the best you can" mode (the Life skills shortcuts, the owner's
// ask): it keeps to the highest-level source of a skill your level and tools
// allow, never a lesser rock or tree that happens to be nearer. It keeps you out
// of danger, there and on the way: no trip into or through the Wilderness or a
// region whose monsters are more than 10 levels above your fighting level (as
// world events pick their regions), bar the region you are in already, and none
// within reach of a monster that would set on you (dangerGrid). Routes are
// checked tile by tile with all of that as walls (safeRouteCfg), and then walked
// that way: marking whole regions "reachable" would miss a route that clips a
// dangerous corner, or spots cut off inside a region (Changi's pomfret).
// The tap itself may go anywhere safe. Later upgrades stay nearby or in the
// same region. Both may ride the MRT if it saves walking.
const AUTO_NEAR = 30;   // auto gather's own trips: no further than it ever walked by itself (or across your region)
const LEAVE = 16;       // standing in a monster's reach already, you may walk this far through it on the way out (safeRouteCfg)
// Find each tool just once per search, even with hundreds of items in the
// pack. A later search sees any new tools or newly unlocked tiers.
function toolLookup(game) {
  const tools = new Map();
  return (t) => { if (!tools.has(t)) tools.set(t, game.hasTool(t)); return tools.get(t); };
}
// Compare the current bite speed and species mix. The same rod, class and
// big-catch chances apply at all banks. Leave catalogue XP per fish intact.
function fishingValue(game, def, pool) {
  return fishingBite(game, def).mult * weightedFishXp(pool, c => fishCatchXp(game, def, c));
}
function workable(game, skill, lvl = game.skills.level(skill), hasTool = toolLookup(game)) {
  if (skill === 'fishing') {
    if (!hasTool('rod')) return [];
    // The lowest catch sets the entry requirement, not the value of a water.
    // Rank the actual mix on this tackle. Identical catches (e.g. Egi) go
    // to the nearest water first rather than an arbitrary catalogue entry.
    let rows = gatherSources(game).filter((s) => s.skill === skill && s.available && s.level <= lvl);
    if (lvl < game.skills.level(skill)) rows = rows.map((s) => {
      const pool = s.pool.filter((c) => c.level <= lvl);
      return { ...s, pool, xp: weightedFishXp(pool) };
    });
    const p = game.playerTile?.(), closest = new Map();
    const distance = (s) => {
      if (!p || !game.world?.objects) return 0;
      if (!closest.has(s)) {
        let d = Infinity;
        for (const o of nodesOf(game.world, s.objIds)) if (!specialNode(o) && !o.depleted) d = Math.min(d, dist(o, p));
        closest.set(s, d);
      }
      return closest.get(s);
    };
    for (const s of rows) s.fishingValue = fishingValue(game, OBJECTS[s.key], s.pool);
    return rows.sort((a, b) => b.fishingValue - a.fishingValue || distance(a) - distance(b));
  }
  return gatherSources().filter((s) => s.skill === skill && s.objIds?.length && s.level <= lvl && (!s.tool || hasTool(s.tool)))
    .sort((a, b) => b.level - a.level);
}
/** The best source of `skill` your level and tools allow, wherever it is (null for none). */
export const bestWorkable = (game, skill) => workable(game, skill)[0] || null;
/** The level of the best source you can work at `node` (0 for none). */
export function gatherLevel(game, skill, node) {
  return node ? workable(game, skill).find((s) => s.objIds.includes(node.objId))?.level || 0 : 0;
}
/** Waters can improve without their entry level changing. */
export function gatherValue(game, skill, node) {
  if (skill !== 'fishing') return gatherLevel(game, skill, node);
  return node ? fishingValue(game, node.def, fishingPool(game, node.def)) : 0;
}
/** Whether a region is safe for you to gather in or walk through (above). */
function safeZones(game) {
  const p = game.playerTile(), W = game.world, here = W.zoneAt?.(p.x, p.y), fight = game.fightLevel?.() || 1;
  // The Singapore layout guards actual paths to its training grounds, so safe
  // walking there follows enemy reach even in a high-level district.
  if (W.layout === 'singapore') return (z) => z === here || (!z?.wilderness && !z?.instance);
  const seen = new Map();
  return (z) => {
    if (!z || z === here) return true;
    let ok = seen.get(z);
    if (ok === undefined) seen.set(z, (ok = !z.wilderness && !z.instance && zoneLevel(z) <= fight + 10));
    return ok;
  };
}
// A region's level says little about its monsters: Sentosa Beach and Bukit Timah
// count as level 0, yet the mode's move up to Sentosa's red snapper met a level
// 86 sand scorpion. And auto retaliate stays quiet while you work a life skill
// (the owner's ask), so any aggressive monster that would set on you (any not
// far too weak to bother with you, as npc.js decides) wears you down as you
// gather. The tiles within its reach (its wander round home, its aggro range,
// and one more for the tile you stand on beside a node) are danger. Kept until
// your fighting level or the monsters change. Travel releases these
// explicitly because a parked world is still reachable from the save.
const threats = new WeakMap();
/** How far round its home a monster's reach goes (above), or 0 for one that wouldn't set on you. */
function reachOf(n, fight) {
  const d = n?.def;
  return !d?.attackable || !d.aggressive || (!d.ignoreLevelGate && fight > d.level * 2 + 1) ? 0 : Math.floor((n.wander || 0) + (d.aggroRange || 4) + 1);
}
function dangerGrid(game) {
  const W = game.world, npcs = game.npcs || [], fight = game.fightLevel?.() || 1;
  const index = game._npcIndex?.sync(), rev = index?.rosterRevision;
  const threat = threats.get(W);
  if (threat?.npcs === npcs && threat.n === npcs.length && threat.rev === rev && threat.fight === fight) return threat;
  const w = W.width, h = W.height, grid = new Uint8Array(w * h);
  // Sweep rows. Each reach adds a horizontal interval at its top and
  // subtracts it below its bottom. Scratch storage is proportional to
  // monsters + width + height, instead of four more bytes on every tile.
  const heads = new Int32Array(h + 1), edges = new Int32Array(npcs.length * 6 + 1), foes = [];
  let next = 1, far = 0;
  const mark = (y, start, stop) => {
    edges[next] = heads[y]; heads[y] = next;
    edges[next + 1] = start; edges[next + 2] = stop;
    next += 3;
  };
  for (const n of index?.raw ?? npcs) {
    const r = reachOf(n, fight);
    if (!r) continue;
    const x = Math.round(n.spawnX), y = Math.round(n.spawnY);
    const x0 = Math.max(0, x - r), y0 = Math.max(0, y - r), x1 = Math.min(w, x + r + 1), y1 = Math.min(h, y + r + 1);
    if (!(x0 < x1 && y0 < y1)) continue;
    mark(y0, x0, x1); mark(y1, x1, x0);
    foes.push(n);
    if (r > far) far = r;
  }
  if (foes.length) {
    const span = new Int32Array(w + 1);
    for (let y = 0; y < h; y++) {
      const row = y * w;
      if (!heads[y]) {
        if (y) grid.copyWithin(row, row - w, row);
        continue;
      }
      for (let i = heads[y]; i; i = edges[i]) {
        span[edges[i + 1]]++; span[edges[i + 2]]--;
      }
      for (let x = 0, run = 0; x < w; x++) {
        run += span[x];
        if (run > 0) grid[row + x] = 1;
      }
    }
  }
  const result = { npcs, n: npcs.length, rev, fight, grid, far, foes };
  threats.set(W, result);
  return result;
}
/** Path-search settings for a trip that keeps out of danger: regions that aren't
 *  safe for you, and monsters' reach, are walls. In a monster's reach
 *  already (or on its edge, beside a
 *  node), you may walk on through it, up to LEAVE tiles, but never nearer its
 *  home than you stand, nor into the reach of another: a pass through every reach
 *  close by walked a woodcutter past a fruit bat's roost, and over a goblin's home. */
export function safeRouteCfg(game, area = null) {
  const W = game.world, ok = safeZones(game), threat = dangerGrid(game), danger = threat.grid, w = W.width, p = game.playerTile();
  const S = 2 * LEAVE + 1;
  let pass = null;   // the tiles within LEAVE of you that you may cross (only asked of where there's danger)
  if (danger[p.y * w + p.x] === 1) {
    const fight = game.fightLevel?.() || 1, near = [], far = LEAVE + threat.far + 1;   // every reach that comes within LEAVE of you
    for (const n of threat.foes) {
      if (Math.abs(n.spawnX - p.x) > far || Math.abs(n.spawnY - p.y) > far) continue;   // (the world's thousands, cheaply)
      const r = reachOf(n, fight), x = Math.round(n.spawnX), y = Math.round(n.spawnY), d = Math.max(Math.abs(x - p.x), Math.abs(y - p.y));
      if (r && d <= LEAVE + r) near.push({ x, y, r, d });
    }
    pass = new Uint8Array(S * S);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const x = p.x - LEAVE + i, y = p.y - LEAVE + j;
      pass[j * S + i] = near.every((m) => { const d = Math.max(Math.abs(x - m.x), Math.abs(y - m.y)); return d > m.r || (m.d <= m.r && d >= m.d); }) ? 1 : 0;
    }
  }
  const crossable = (x, y) => { const i = x - p.x + LEAVE, j = y - p.y + LEAVE; return i >= 0 && j >= 0 && i < S && j < S && pass[j * S + i] === 1; };
  return { width: W.width, height: W.height, edges: W.cliffEdges || null, isBlocked: (x, y) => (area && !inGatherArea(area, x, y)) || W.isBlocked(x, y) || !ok(W.zoneAt(x, y))
    || (danger[y * w + x] === 1 && !(pass && crossable(x, y))) };
}
/** Whether a node stands somewhere safe for you to gather (above). */
function safeNodes(game) {
  const W = game.world, ok = safeZones(game), danger = dangerGrid(game).grid, w = W.width;
  return (o) => ok(W.zoneAt?.(o.x, o.y)) && danger[o.y * w + o.x] !== 1;
}
/** Walking distances from the player's tile for the nearby gathering loop. */
function safeLand(cfg, from, bufs) {
  const { width: w, height: h } = cfg, size = w * h;
  // A positive cell is distance + 1. Zero is untouched, -1 a wall and -2
  // open but not yet reached. Reset just the square the last walk touched.
  if (bufs?.steps.length !== size || bufs.width !== w) {
    bufs = { steps: new Int32Array(size), q: new Int32Array(4096), width: w };
  } else {
    const { x, y, radius, steps } = bufs;
    const left = Math.max(0, x - radius), right = Math.min(w, x + radius + 1);
    const top = Math.max(0, y - radius), bottom = Math.min(h, y + radius + 1);
    if ((right - left) * (bottom - top) > size / 2) steps.fill(0);
    else for (let j = top; j < bottom; j++) steps.fill(0, j * w + left, j * w + right);
  }
  bufs.x = from.x; bufs.y = from.y; bufs.radius = 0;
  const { steps } = bufs, home = from.y * w + from.x;
  const isBlocked = (x, y) => {
    const k = y * w + x;
    // You may start inside danger. It still counts as a wall when
    // checking the sides of a diagonal later in the path.
    if (k === home || x < 0 || y < 0 || x >= w || y >= h) return cfg.isBlocked(x, y);
    if (!steps[k]) steps[k] = cfg.isBlocked(x, y) ? -1 : -2;
    return steps[k] === -1;
  };
  const canStep = (i, x, y, dx, dy) =>
    !(dx && dy && (isBlocked(x + dx, y) || isBlocked(x, y + dy)))
    && (!cfg.edges || edgeOpen(cfg.edges, w, i, dx, dy));
  // Each completed layer contains ALL ties at that walking distance. A
  // later, farther candidate continues from the same ring of open tiles.
  let q = bufs.q, mask = q.length - 1, head = 0, count = 1;
  steps[home] = 1; q[0] = home;
  const expand = (limit) => {
    while (count && bufs.radius < limit) {
      bufs.radius++;
      for (let left = count; left > 0; left--) {
        const i = q[head], x = i % w, y = (i - x) / w;
        head = (head + 1) & mask; count--;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx, ny = y + dy, j = ny * w + nx;
          if ((!dx && !dy) || nx < 0 || ny < 0 || nx >= w || ny >= h || steps[j] > 0 || isBlocked(nx, ny)) continue;
          if (!canStep(i, x, y, dx, dy)) continue;
          steps[j] = steps[i] + 1;
          if (count === q.length) {
            const wider = new Int32Array(q.length * 2);
            for (let k = 0; k < count; k++) wider[k] = q[(head + k) & mask];
            q = bufs.q = wider; mask = q.length - 1; head = 0;
          }
          q[(head + count) & mask] = j; count++;
        }
      }
    }
  };
  const homeDistance = (x, y) => (x - from.x) ** 2 + (y - from.y) ** 2;
  const beside = (node) => {
    const d = dist(from, node);
    if (d <= 1) return home;
    // Even a completely open path must walk at least this far. If blocked,
    // allow detours all the way to the end of the connected safe area.
    expand(d - 1);
    for (;;) {
      let best = -1, distance = Infinity;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const x = node.x + dx, y = node.y + dy, j = y * w + x;
        if (x < 0 || y < 0 || x >= w || y >= h || !(steps[j] > 0)) continue;
        if (best < 0 || steps[j] < steps[best] || (steps[j] === steps[best] && homeDistance(x, y) < distance)) {
          best = j;
          distance = homeDistance(x, y);
        }
      }
      if (best >= 0 || !count) return best;
      expand(bufs.radius + 1);
    }
  };
  // Trace only the winning route. Each predecessor must be one step nearer
  // home and allow the forward move, including both sides of a diagonal.
  const walk = (node) => {
    let i = beside(node);
    if (i < 0) return null;
    const path = new Array(steps[i] - 1);
    while (i !== home) {
      const x = i % w, y = (i - x) / w, prev = steps[i] - 1;
      path[prev - 1] = { x, y };
      let parent = -1, distance = Infinity;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const px = x - dx, py = y - dy, j = py * w + px;
        if (px < 0 || py < 0 || px >= w || py >= h || steps[j] !== prev || !canStep(j, px, py, dx, dy)) continue;
        const d = homeDistance(px, py);
        if (d < distance) { parent = j; distance = d; }
      }
      if (parent < 0) return null;
      i = parent;
    }
    return path;
  };
  return { bufs, steps: (node) => {
    const i = beside(node);
    return i < 0 ? Infinity : steps[i] - 1;
  }, walk };
}
// The mode asks on every idle tick. Reuse the distances while the tile,
// fighting level, objects and monsters are the same.
const walks = new WeakMap();
function safeLandNow(game, area = null) {
  const p = game.playerTile(), danger = dangerGrid(game).grid, W = game.world, land = walks.get(W);
  const bounds = area ? `${area.x},${area.y},${area.radius}` : '';
  const key = `${p.x},${p.y}:${game.fightLevel?.()}:${W._objRev}:${W.tidalRoute?.open}:${bounds}`;
  if (land?.game === game && land.world === W && land.danger === danger && land.key === key
      && land.blocked === W.isBlocked && land.cfg.edges === (W.cliffEdges || null)) return land;
  const cfg = safeRouteCfg(game, area);
  const route = { game, world: W, danger, key, cfg, blocked: W.isBlocked, ...safeLand(cfg, p, land?.game === game ? land.bufs : null) };
  walks.set(W, route);
  return route;
}
// World-event nodes (a meteorite, a rare shoal, an ancient tree) and any node
// with a def of its own come and go: the mode never picks one (nor moves you off one).
// Wild trees are the exception: street trees and woodland palms carry a copy of
// their kind's def only for a name or an open verge, and stay ordinary trees.
export const specialNode = (o) => !!o.worldEvent || (o.def !== OBJECTS[o.objId] && !o.wild);
// The world's nodes by kind, made again whenever an object comes or goes: a
// source has a handful among the world's thousands of objects, and the grid's
// four hints look through dozens of sources.
const sources = new WeakMap();
export function releaseGatherBuffers(world) {
  walks.delete(world);
  threats.delete(world);
  sources.delete(world);
}
// Borrow this list in placement order. Read depletion and other mutable
// state from the object itself, and filter into a private list before sorting.
export function objectsOfKind(W, id) {
  let kinds = sources.get(W);
  if (kinds?.arr !== W.objects || kinds.n !== W.objects.length || kinds.rev !== W._objRev) {
    const map = new Map();
    for (const o of W.objects) { let a = map.get(o.objId); if (!a) map.set(o.objId, (a = [])); a.push(o); }
    kinds = { arr: W.objects, n: W.objects.length, rev: W._objRev, map };
    sources.set(W, kinds);
  }
  return kinds.map.get(id) || [];
}
function nodesOf(W, objIds) {
  return objIds.length === 1 ? objectsOfKind(W, objIds[0]) : objIds.flatMap(id => objectsOfKind(W, id));
}
/** The highest-level source of `skill` you can work (at level `lvl`) that has a
 *  node somewhere safe for you, ready or not: what the mode is after. */
export function topGatherSource(game, skill, lvl) {
  const W = game.world, safe = safeNodes(game);
  for (const src of workable(game, skill, lvl)) {
    if (nodesOf(W, src.objIds).some((o) => !specialNode(o) && safe(o))) return src;
  }
  return null;
}
/** Keep best-source upgrades local. Compare actual routes within that scope,
 *  including a station on the other side of an otherwise impassable channel. */
export function bestGatherTrip(game, skill, { exclude = null, onWait } = {}) {
  const p = game.playerTile(), W = game.world, here = W.zoneAt?.(p.x, p.y), safe = safeNodes(game);
  const access = gatherAccess(game), reachable = safeGatherReach(game);
  const nodes = new Set(W.objectsIn(p.x - AUTO_NEAR, p.y - AUTO_NEAR, p.x + AUTO_NEAR, p.y + AUTO_NEAR));
  if (here) for (const o of W.objectsIn(here.x0, here.y0, here.x1, here.y1)) nodes.add(o);
  if (exclude) nodes.add(exclude);
  for (const src of workable(game, skill)) {
    const ids = new Set(src.objIds), ready = [];
    let spent = null;
    for (const o of nodes) {
      if (!ids.has(o.objId) || specialNode(o)) continue;
      const d = dist(o, p);
      if ((d > AUTO_NEAR && W.zoneAt?.(o.x, o.y) !== here) || !safe(o)) continue;
      if (access(o, { ignoreDepleted: true })) continue;
      if (o === exclude || o.depleted) {
        if (d <= AUTO_NEAR && !spent && reachable(o)) spent = o;
      } else ready.push(o);
    }
    const candidates = spent ? ready.filter(o => dist(o, p) <= AUTO_NEAR) : ready;
    const trip = gatheringTravel(game, candidates, { preferFastTravel: true });
    if (trip) return trip;
    if (spent) {
      if (spent.depleted) onWait?.(spent);
      return null;
    }
  }
  return null;
}
export function bestGatherNode(game, skill, options) {
  return bestGatherTrip(game, skill, options)?.goal || null;
}
/** A safe trip to this exact node, including a crossing when needed. */
export function gatheringTrip(game, node, options) {
  return gatheringTravel(game, [node], options);
}

export function gatheringTravel(game, candidates, { walkLimit = 0, preferFastTravel, fare = true, area = null } = {}) {
  if (!candidates.length) return null;
  const p = game.playerTile();
  if (!inGatherArea(area, p.x, p.y)) return null;
  const safe = safeNodes(game);
  const allowed = o => inGatherArea(area, o.x, o.y) && safe(o);
  // Bound every step and transit arrival, not just the resource tile.
  const stops = area ? (game.world.stations || []).filter(st => inGatherArea(area, st.x, st.y)) : undefined;
  return planTravel(game, candidates.filter(allowed), { range: 1, cfg: safeRouteCfg(game, area), walkLimit, preferFastTravel, fare,
    stops, canUseStation: allowed, allowFerries: !area });
}

/** A manual Go favours nearby nodes. Auto Gather compares safe routes to
 *  every workable node of that kind, including the walk after a ride. */
export function gatheringPickFor(game, ids, { checkAccess = false } = {}) {
  const access = checkAccess ? gatherAccess(game) : null;
  const safe = safeNodes(game);
  const candidates = nodesOf(game.world, [...new Set(ids)]).filter((o) => !o.depleted && !specialNode(o) && safe(o) && (!access || !access(o)));
  if (!candidates.length) return null;
  let trip;
  if (checkAccess) trip = gatheringTravel(game, candidates, { preferFastTravel: true });
  else {
    const here = game.playerTile(), opts = { range: 1, cfg: safeRouteCfg(game) };
    const closest = candidates.reduce((a, b) => dist(here, b) < dist(here, a) ? b : a);
    trip = planTravel(game, [closest], opts) || planTravel(game, candidates, opts);
  }
  return trip ? { obj: trip.goal, trip } : null;
}
/** Whether the node can be reached safely on foot, without a ride. */
export function safeToGather(game, node) {
  return !!node && safeGatherReach(game)(node);
}

/** Walking-only approach for callers that explicitly need one. */
export function safeGatherWalk(game, node, area = null) {
  const p = game.playerTile();
  if (!node || !inGatherArea(area, p.x, p.y) || !inGatherArea(area, node.x, node.y) || !safeNodes(game)(node)) return null;
  return safeLandNow(game, area).walk(node);
}

/** Share the safe walking distances across a batch of candidate nodes. */
export function safeGatherReach(game) {
  const safe = safeNodes(game);
  const p = game.playerTile();
  let route;
  return (node) => {
    if (!safe(node)) return false;
    if (dist(p, node) <= 1) return true;
    if (!route || route !== walks.get(game.world)) route = safeLandNow(game);
    return route.steps(node) < Infinity;
  };
}

/** Start at the quickest safe pick, then give each selected kind a turn.
 *  Compare the whole trip before dismissing a rock across a channel. */
export function nextPickedGatherTrip(game, kinds, current, { exclude, onWait, differentOnly = false, area = null } = {}) {
  const p = game.playerTile();
  if (!inGatherArea(area, p.x, p.y)) return null;
  const access = gatherAccess(game), safe = safeNodes(game);
  const start = kinds.indexOf(current);
  const ticksPerStep = game.player.stepMul * game.player.runMul;
  const first = [], options = { area, preferFastTravel: true };
  let steps, waiting = null, waitDist = Infinity;
  for (let offset = 1; offset <= kinds.length; offset++) {
    const id = kinds[(start + offset) % kinds.length];
    if (differentOnly && id === current) continue;
    const ready = start < 0 ? first : [], spent = [];
    for (const node of objectsOfKind(game.world, id)) {
      if (!inGatherArea(area, node.x, node.y) || specialNode(node) || !safe(node) || access(node, { ignoreDepleted: true })) continue;
      if (node.depleted) spent.push(node);
      else if (node !== exclude) ready.push(node);
    }
    const trip = start < 0 ? null : gatheringTravel(game, ready, options);
    if (trip && (area || trip.distance <= AUTO_NEAR || !spent.length)) return trip;
    let localWait = false, restock = Infinity;
    for (const node of spent) {
      const walk = dist(node, p) <= 1 ? 0 : (steps ||= safeLandNow(game, area).steps)(node);
      if (!Number.isFinite(walk)) continue;
      if (walk < waitDist) { waiting = node; waitDist = walk; }
      if (walk <= AUTO_NEAR) {
        localWait = true;
        if (node.respawnTimer > 0) restock = Math.min(restock, node.respawnTimer + walk * ticksPerStep);
      }
    }
    // When a nearby Gem will return sooner than we could reach a distant
    // one, keep working other picks here and try Gem again next turn.
    if (trip && !(localWait && (id === current || restock <= trip.distance * ticksPerStep))) return trip;
  }
  if (first.length) {
    const trip = gatheringTravel(game, first, options);
    if (trip) return trip;
  }
  if (waiting) onWait?.(waiting);
  return null;
}
export function nextPickedGatherNode(game, kinds, current, options) {
  return nextPickedGatherTrip(game, kinds, current, options)?.goal || null;
}
/** The first pick for a Life skills shortcut: the nearest ready node of the
 *  best source you can get to safely, anywhere, with that source and the trip
 *  there: { obj, src, trip } or null. A spent node beside you doesn't stop it. */
export function bestGatherPick(game, skill) {
  for (const src of workable(game, skill)) {
    const pick = gatheringPickFor(game, src.objIds, { checkAccess: true });
    if (pick) return { ...pick, src };
  }
  return null;
}

/** A new species can open at a water the player already visits. */
export function fishUnlock(game, from, to) {
  const tackle = game.fishingTackle || 'grub';
  const bait = TACKLE[tackle]?.itemId;
  if (bait && !game.inventory.count(bait)) return null;
  let next;
  for (const s of gatherSources()) {
    if (s.skill !== 'fishing') continue;
    for (const f of s.gives) {
      if (!f.fromFish && f.level > from && f.level <= to && f.tackles?.includes(tackle) && siteLevel(OBJECTS[s.key], tackle) <= to
        && (!next || f.level < next.level)) next = { ...s, name: getItem(f.id).name, level: f.level };
    }
  }
  return next;
}

/** The next new source a skill opens, if it is within NEAR_UNLOCK levels: { src, gap } or null. */
export function nearUnlock(game, skill) {
  const lvl = game.skills.level(skill);
  if (skill === 'fishing') {
    const next = fishUnlock(game, lvl, lvl + NEAR_UNLOCK);
    return next ? { src: next, gap: next.level - lvl } : null;
  }
  const next = gatherSources().find((s) => s.skill === skill && s.objIds?.length && s.level > lvl);
  return next && next.level - lvl <= NEAR_UNLOCK ? { src: next, gap: next.level - lvl } : null;
}

/** Pick a live target in the district recommended by the map and guide.
 *  Fall back to the next suitable district if the entire pack is down. */
export function fightTarget(game) {
  const cl = game.fightLevel(), p = game.playerTile();
  const spots = bestSpotsFor(game, cl);
  // A district may host two recommended packs at different levels.
  const regions = new Map();
  for (const [index, s] of spots.entries()) {
    if (!regions.has(s.region)) regions.set(s.region, new Map());
    for (const id of s.near) regions.get(s.region).set(id, index);
  }
  let best = null, priority = Infinity, distance = Infinity;
  for (const n of game.npcs) {
    const index = regions.get(n.def.zone)?.get(n.npcId);
    if (index == null || index > priority) continue;
    if (!n.alive || !n.attackable || n.temporary || n.rqFoe || n.loreGuard || n.wave || n.def.boss || n.def.fixed || n.ally) continue;
    const d = dist(n, p);
    if (index < priority || d < distance) {
      best = n;
      priority = index;
      distance = d;
    }
  }
  return best;
}

/** Up to MAX_GOALS goals: [{ key, kind, icon, title, text, go }].
 *  The tracker only displays the first. Once found, skip later searches
 *  through the bag, quest log, gathering nodes and monsters. */
export function whatNext(game, limit = MAX_GOALS) {
  const out = [];
  if (!game?.player || !game.jobClass) return out;   // nothing to suggest before a class is picked
  if (game.resumeTask) {
    const place = game.currentZoneName || game.world.zoneAt(game.player.x, game.player.y)?.name || 'Singapore';
    out.push({ key: 'resume', kind: 'resume', icon: '↪', title: 'Pick up where you left off', text: `${place} · ${resumeTaskText(game)}`, go: 'Resume' });
  }
  if (out.length >= limit) return out;
  // The opening task is optional. Once accepted, keep the next action
  // ahead of incidental gear drops until it is paused or completed.
  const journey = firstJourneyGoal(game);
  const accepted = journey && game.firstJourney.phase !== 'offer';
  if (accepted) out.push(journey);
  if (out.length >= limit) return out;
  const up = packUpgrade(game);
  if (up) out.push({ key: `gear:${up.id}`, kind: 'gear', icon: '&#9650;', title: 'Wear your better gear', text: `Equip best would wear ${getItem(up.id).name}.`, go: 'Equip' });
  if (out.length >= limit) return out;
  if (journey && !accepted) out.push(journey);
  if (out.length >= limit) return out;
  const district = localStoryGoal(game);
  const q = district ? null : nextQuest(game);
  if (district) out.push(district);
  else if (q && !q.blocked) out.push({ key: `quest:${q.id}`, kind: 'quest', quest: q.id, icon: '!', title: q.name, text: q.text, go: 'Go' });
  if (out.length >= limit) return out;
  // A life skill: one in its golden hours first, else one about to open new ground.
  const golden = (game.goldenSkills?.() || []).filter((s) => GO_SKILLS.includes(s));
  let sk = null;
  for (const s of golden) { const b = bestSource(game, s); if (b) { sk = { skill: s, ...b, why: `Golden hours: +50% XP` }; break; } }
  if (!sk) {
    for (const s of GO_SKILLS) {
      const nu = nearUnlock(game, s);
      const b = nu && bestSource(game, s);
      if (b) { sk = { skill: s, ...b, why: `${nu.gap} level${nu.gap === 1 ? '' : 's'} to ${nu.src.name}` }; break; }
    }
  }
  if (sk) out.push({ key: `skill:${sk.skill}`, kind: 'skill', skill: sk.skill, obj: sk.obj, icon: '&#10022;', title: `Train ${skillName(sk.skill)}`, text: `${doText(sk.src)}. ${sk.why}.`, go: 'Go' });
  if (out.length >= limit) return out;
  // A landmark you can afford to restore (economy.js): a nudge to spend a stack of coins.
  const purse = game.economy?.goal?.();
  if (purse?.ready) out.push({ key: `purse:${purse.id}`, kind: 'purse', icon: '&#129689;', title: 'Restore a landmark', text: purse.text, go: 'Open' });
  if (out.length >= limit) return out;
  const mob = fightTarget(game);
  if (mob) out.push({ key: `fight:${mob.npcId}`, kind: 'fight', npc: mob, icon: '&#9876;', title: 'Train combat', text: `Fight the ${mob.def.name} (level ${mob.def.level}) in ${mob.def.zone}. Auto battle takes over.`, go: 'Go' });
  return out.slice(0, MAX_GOALS);
}

/** Start on a goal (the card's Go). Returns true when something started. */
export function runGoal(game, goal) {
  if (!goal || !game.player.alive) return false;
  if (goal.kind === 'resume') return finishResumeTask(game, true);
  if (goal.kind === 'district') {
    if (goal.key !== localStoryGoal(game)?.key) return false;
    return !!game.ui?.openDistrictGuide?.(goal.region);
  }
  if (goal.kind === 'journey') {
    const j = game.firstJourney;
    if (goal.key !== firstJourneyGoal(game)?.key) return false;
    if (j?.phase === 'bank') return game.goToNearest(['bank_booth']);
    if (j?.phase === 'field') {
      if (j.route === 'gather') return game.goToNearest(['tree']);
      const p = game.playerTile();
      let nearest = null;
      for (const n of game.npcsOfKind?.('rat') ?? game.npcs) {
        if (n.npcId !== 'rat' || !n.alive || n.temporary || game.world.zoneAt(n.x, n.y)?.wilderness) continue;
        if (!nearest || dist(n, p) < dist(nearest, p)) nearest = n;
      }
      return nearest ? game.goToNpc(nearest) : false;
    }
    game.ui?.openFirstJourney?.();
    return true;
  }
  if (goal.kind === 'gear') {
    const n = game.equipBest();
    if (!n) game.msg('Nothing in your pack beats what you wear right now.', 'system');
    return n > 0;
  }
  if (goal.kind === 'quest') return game.questTravel(goal.quest) !== false;
  if (goal.kind === 'purse') { game.ui?.openCoinPurse?.('kampong'); return true; }
  if (goal.kind === 'skill') {
    // The spot may have run dry since the card was drawn: pick again if so.
    const o = goal.obj && !goal.obj.depleted && (goal.skill !== 'fishing' || !gatherAccess(game)(goal.obj))
      ? goal.obj : bestSource(game, goal.skill)?.obj;
    if (!o) { game.msg(`There's nothing for ${skillName(goal.skill)} I can take you to right now.`, 'system'); return false; }
    return game.goToObject(o);   // MRT hop, the long walk and the first swing (game.js)
  }
  if (goal.kind === 'fight') {
    const n = goal.npc?.alive ? goal.npc : fightTarget(game);
    if (!n) { game.msg('No monsters your level are about right now.', 'system'); return false; }
    if (dist(n, game.playerTile()) <= 12) game.attackNpc(n);
    else game.travelToTile({ x: n.x, y: n.y });   // auto battle picks a fight on arrival
    if (!game.autoBattle) game.toggleAutoBattle(true);
    return true;
  }
  return false;
}
