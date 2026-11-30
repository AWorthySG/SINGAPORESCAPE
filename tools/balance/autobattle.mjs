// Auto battle lab: how smoothly auto battle hunts in a real training area.
//
//   node tools/balance/autobattle.mjs                 (the standard table)
//   node tools/balance/autobattle.mjs --cls ranger --level 30 --mins 3 --night
//   node tools/balance/autobattle.mjs --layout singapore --seeds 2   (the map the game plays on)
//
// Each scenario is one class kitted out at one level (tools/balance/classlab.mjs
// setupClass) and dropped beside the busiest patch of monsters of about its
// level outside the Wilderness, with auto battle switched on. The game is run
// in 100ms frames (as a phone would, not whole ticks) and watched from outside:
// nothing here changes how auto battle decides. It records
//
//   kills/min      kills you landed per minute of game time
//   gap            median / worst world ticks from a kill to your next swing
//   walk / fight / idle   share of ticks walking, swinging in reach, or neither
//   switch         target changes while the old target still lived
//   waste          chases given up on (the target lived and you never hit it,
//                  or someone else got the kill)
//   past           picks that walked past a valid monster 3+ tiles nearer by path
//   rev            path reversals (a step straight back the way you came) a minute
//   stuck          spells of more than 5 ticks with a target, out of reach, not moving
//   react          median / worst ticks a monster at you (in reach) was left
//                  alone while you fought one that wasn't fighting you, or nothing
//   asleep / fled / pack   kills of monsters picked while asleep; prey that bolted
//                  while your target (and how many of those you then dropped);
//                  pack kin that joined (and median ticks until you fought them)
//   next           kills with a next foe lined up (game.autoNextFoe) / of those,
//                  the times auto battle then turned to that very foe
//   loot           ticks your swing waited on looting (pickups are magnetic: 0)
import { parseArgs, printTable, median } from './common.mjs';
import { setupClass } from './classlab.mjs';
import { chebyshev } from '../../src/core/utils.js';
import { creatureState, isAsleep } from '../../src/game/creaturelife.js';
import { edgeOpen } from '../../src/engine/pathfinding.js';

const DAY_MS = 10 * 60 * 1000;   // DAY_CYCLE_MS (config.js): phase 0 is midnight

/** The busiest patch of ordinary monsters of about level L (3/4 L to L+2),
 *  away from the Wilderness: the tile beside the monster with the most such
 *  neighbours within 8 tiles. */
export function trainingSpot(g, L, sparse = false) {
  const ok = (n) => n.alive && n.attackable && !n.def.boss && !n.champion && !n.def.fixed && !n.ally && !n.temporary
    && (n.def.level || 1) >= Math.floor(L * 0.75) && (n.def.level || 1) <= L + 2 && !g.world.zoneAt(n.spawnX, n.spawnY)?.wilderness;
  const mons = g.npcs.filter(ok);
  let best = null, score = -Infinity;
  for (const n of mons) {
    let c = 0;
    for (const o of mons) if (chebyshev(o.spawnX, o.spawnY, n.spawnX, n.spawnY) <= 8) c++;
    // (sparse: a thin patch of about five instead, where you walk between fights)
    const v = sparse ? -Math.abs(c - 5) : c;
    if (v > score || (v === score && (n.spawnX * 1000 + n.spawnY) < (best.spawnX * 1000 + best.spawnY))) { score = v; best = n; }
  }
  if (!best) return null;
  for (let r = 3; r < 10; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const x = best.spawnX + dx, y = best.spawnY + dy;
    if (g.world.inBounds(x, y) && !g.world.isBlocked(x, y)) return { x, y, npc: best.npcId, level: best.def.level };
  }
  return null;
}

/** Walking distances (in steps, 8 ways) from (x, y) out to `max` tiles. */
function flood(g, x0, y0, max = 30) {
  const W = 2 * max + 1, dist = new Int16Array(W * W).fill(-1);
  const at = (x, y) => (y - y0 + max) * W + (x - x0 + max);
  const q = [[x0, y0]]; dist[at(x0, y0)] = 0;
  const edges = g.world.cliffEdges, w = g.world.width;   // terraces: no stepping up or down a cliff
  for (let h = 0; h < q.length; h++) {
    const [x, y] = q[h], d = dist[at(x, y)];
    if (d >= max * 2) continue;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx, ny = y + dy;
      if ((!dx && !dy) || Math.abs(nx - x0) > max || Math.abs(ny - y0) > max) continue;
      if (dist[at(nx, ny)] !== -1 || !g.world.inBounds(nx, ny) || g.world.isBlocked(nx, ny)) continue;
      // No squeezing between two blocked corners (as the A* does).
      if (dx && dy && (g.world.isBlocked(x + dx, y) || g.world.isBlocked(x, y + dy))) continue;
      if (edges && !edgeOpen(edges, w, y * w + x, dx, dy)) continue;
      dist[at(nx, ny)] = d + 1; q.push([nx, ny]);
    }
  }
  return (x, y) => (Math.abs(x - x0) > max || Math.abs(y - y0) > max ? -1 : dist[at(x, y)]);
}

/** Steps to get within `range` of (x, y), from a flood: -1 if none. */
function reachSteps(d, x, y, range) {
  let best = -1;
  for (let dy = -range; dy <= range; dy++) for (let dx = -range; dx <= range; dx++) {
    const v = d(x + dx, y + dy);
    if (v >= 0 && (best < 0 || v < best)) best = v;
  }
  return best;
}

/** Run one scenario. opts: { mins, night, seed, sparse, area (a level for the
 *  spot), layout ('singapore' is the map the game plays on; the default is the
 *  older one the tests use) }. */
export function runAuto(cls, L, opts = {}) {
  const g = setupClass(cls, L, opts.seed, opts.layout);
  g.inventory.add('shark', 28);   // food, as a player would carry
  const spot = trainingSpot(g, opts.area ?? L, opts.sparse);
  if (!spot) return null;
  g._placePlayer(spot.x, spot.y);
  g.playMs = opts.night ? DAY_MS * 0.84 : DAY_MS * 0.32;   // early night / mid-morning: no dawn or dusk within the run
  const p = g.player;
  const frames = Math.round((opts.mins || 3) * 600);
  const m = { cls, level: L, area: (opts.sparse ? '~' : '') + spot.npc, night: !!opts.night, kills: 0, deaths: 0,
    gaps: [], walk: 0, fight: 0, idle: 0, ticks: 0, switches: 0, waste: 0, past: 0, picks: 0, rev: 0,
    stuck: 0, hinted: 0, hintKept: 0, stutter: 0, repaths: 0, reacts: [], asleepKills: 0, fled: 0, fledDropped: 0, packJoined: 0, packReacts: [], loot: 0, maxRoam: 0, overkill: 0 };
  let lastKillMs = null, hintAtKill = null;
  const hit = new Set();             // targets you have landed a swing on
  const coming = new Map();          // monster -> tick it came for you (busy with another)
  const fleeing = new Set();
  const pickedAsleep = new Set();
  const origKill = g.killNpc.bind(g);
  g.killNpc = (npc, o = {}) => {
    const mine = !o.byAlly && p.action?.npc === npc;
    if (mine) { m.kills++; lastKillMs = g.playMs; if (pickedAsleep.has(npc)) m.asleepKills++; hintAtKill = g.autoNextFoe?.alive ? g.autoNextFoe : null; }
    // Monsters respawn as the same object: forget what this life did.
    const r = origKill(npc, o);
    pickedAsleep.delete(npc); fleeing.delete(npc); coming.delete(npc);
    return r;
  };
  const origSwing = g.doPlayerAttack.bind(g);
  g.doPlayerAttack = (npc) => {
    if (npc.hp <= 0) m.overkill++;
    if (lastKillMs !== null) { m.gaps.push((g.playMs - lastKillMs) / 600); lastKillMs = null; }
    hit.add(npc);
    return origSwing(npc);
  };
  const origPath = p.setPath.bind(p);
  p.setPath = (path, run) => { if (path?.length && p.action?.type === 'attack') m.repaths++; return origPath(path, run); };
  g.toggleAutoBattle(true);
  let wasMoving = false, stopAt = -1, lastStepMs = -1e9;
  let cur = null, lastDir = null, tx = p.tx, ty = p.ty, stuckRun = 0, lastTick = g.tickCount, lastTile = `${p.tx},${p.ty}`;
  const startX = p.x, startY = p.y;

  const packSeen = new WeakSet();
  for (let f = 0; f < frames; f++) {
    g.update(100);
    opts.onFrame?.(g, f);   // (for digging into one run)
    if (!p.alive) { m.deaths++; break; }
    // Steps: a reversal is a step straight back against the one just before
    // (within a second: setting off the other way after a fight isn't one).
    if (p.tx !== tx || p.ty !== ty) {
      const dir = [Math.sign(p.tx - tx), Math.sign(p.ty - ty)];
      if (lastDir && g.playMs - lastStepMs <= 1000 && dir[0] * lastDir[0] + dir[1] * lastDir[1] < 0) m.rev++;
      lastDir = dir; tx = p.tx; ty = p.ty; lastStepMs = g.playMs;
    }
    const a = p.action, npc = a?.type === 'attack' && a.npc?.alive ? a.npc : null;
    if (npc !== cur) {
      if (cur && cur.alive) {
        m.switches++;
        if (!hit.has(cur)) m.waste++;
      } else if (cur && !cur.alive && !hit.has(cur)) m.waste++;
      if (npc) {
        m.picks++;
        if (hintAtKill) { m.hinted++; if (hintAtKill === npc) m.hintKept++; hintAtKill = null; }
        hit.delete(npc);   // a fresh chase (it may be a respawn of one hit before)
        if (isAsleep(npc)) pickedAsleep.add(npc);
        // Did this pick walk past a valid monster much nearer by path?
        if (!npc.def.boss && !npc.champion && npc.target !== p) {
          const d = flood(g, p.x, p.y, 28), range = Math.max(1, g.attackRange());
          const mine = reachSteps(d, npc.x, npc.y, range);
          const inWild = !!g.world.zoneAt(p.x, p.y)?.wilderness;
          const lo = g._autoBandLo(inWild);
          let nearest = Infinity;
          for (const o of g.nearbyNpcs()) {
            if (o === npc || !o.alive || !o.attackable || o.ally || o.temporary || o.def.boss || o.champion || o.def.fixed) continue;
            if ((o.def.level || 1) < lo || g._farAbove(o) || (!inWild && g.world.zoneAt(o.x, o.y)?.wilderness)) continue;
            if ((g._autoSkip.get(o.entityId) || 0) > g.tickCount || g._autoNearDanger(o.x, o.y)) continue;
            const s = reachSteps(d, o.x, o.y, range);
            if (s >= 0) nearest = Math.min(nearest, s);
          }
          if (mine >= 0 && nearest + 3 <= mine) m.past++;
        }
        if (coming.has(npc)) { m.reacts.push(coming.get(npc)); if (npc._packAt != null) m.packReacts.push(g.tickCount - npc._packAt); coming.delete(npc); }
      }
      cur = npc;
    }
    // Stutter: on the way to a target, the walk stops and starts again within
    // a few frames (the route ran out short of reach and was planned again).
    const outOfReach = npc && chebyshev(p.x, p.y, npc.x, npc.y) > g.attackRange();
    if (wasMoving && !p.moving && outOfReach) stopAt = f;
    if (!wasMoving && p.moving && stopAt >= 0 && f - stopAt <= 4) m.stutter++;
    if (p.moving || !outOfReach) stopAt = p.moving ? stopAt : -1;
    wasMoving = p.moving;
    if (g.tickCount === lastTick) continue;
    // ---- once a world tick ----
    lastTick = g.tickCount; m.ticks++;
    const inReach = npc && chebyshev(p.x, p.y, npc.x, npc.y) <= g.attackRange();
    if (inReach) m.fight++; else if (p.isMoving) m.walk++; else m.idle++;
    const tile = `${p.tx},${p.ty}`;
    if (npc && !inReach && !p.isMoving && tile === lastTile) { if (++stuckRun === 6) m.stuck++; } else stuckRun = 0;
    lastTile = tile;
    m.maxRoam = Math.max(m.maxRoam, chebyshev(p.x, p.y, startX, startY));
    for (const n of g.nearbyNpcs()) {
      if (!n.alive) { coming.delete(n); continue; }
      // Neglect: ticks it spends at you, in reach, while you fight something
      // that isn't fighting you (or nothing at all).
      if (n.target === p && n !== npc && chebyshev(n.x, n.y, p.x, p.y) <= Math.max(2, g.attackRange())) {
        coming.set(n, (coming.get(n) || 0) + (npc && npc.target === p ? 0 : 1));
      }
      if (n.target === p && n.chatText === '!' && !packSeen.has(n)) { packSeen.add(n); m.packJoined++; n._packAt = g.tickCount; }
      const st = creatureState(n);
      if (st?.fleeUntil && n === npc && !fleeing.has(n)) { fleeing.add(n); m.fled++; }
    }
    for (const n of coming.keys()) if (n.target !== p) coming.delete(n);
    // A bolting target you let go of (picked something else while it lived).
    for (const n of fleeing) if (npc !== n && n.alive) { m.fledDropped++; fleeing.delete(n); }
  }
  const mins = m.ticks * 0.6 / 60;
  return {
    ...m, mins,
    kpm: m.kills / Math.max(1e-9, mins),
    gapMed: median(m.gaps), gapMax: m.gaps.length ? Math.max(...m.gaps) : 0,
    reactMed: median(m.reacts), reactMax: m.reacts.length ? Math.max(...m.reacts) : 0,
    packReactMed: median(m.packReacts),
    revPerMin: m.rev / Math.max(1e-9, mins),
    repathPerKill: m.repaths / Math.max(1, m.kills),
  };
}

// [class, level, sparse?]: the busiest patch of monsters of that level, or a thin one.
export const SCENARIOS = [
  ['swordsman', 12], ['swordsman', 40], ['swordsman', 30, true],
  ['rogue', 25], ['rogue', 50, true],
  ['ranger', 12], ['ranger', 40], ['ranger', 30, true],
  ['wizard', 25], ['wizard', 60], ['wizard', 40, true],
  ['ninja', 40], ['pistoler', 25],
];

const pct = (v, r) => `${Math.round(100 * v / Math.max(1, r.ticks))}%`;
export const COLUMNS = [
  { key: 'cls', label: 'class', w: 10, left: true },
  { key: 'level', label: 'lv', w: 3 },
  { key: 'area', label: 'area', w: 20, left: true, fmt: (v, r) => `${v}${r.night ? '*' : ''}` },
  { key: 'kpm', label: 'k/min', w: 6, fmt: (v) => v.toFixed(1) },
  { key: 'gapMed', label: 'gap', w: 5, fmt: (v) => v.toFixed(1) },
  { key: 'gapMax', label: 'gapMx', w: 6, fmt: (v) => v.toFixed(1) },
  { key: 'walk', label: 'walk', w: 5, fmt: pct },
  { key: 'fight', label: 'fight', w: 5, fmt: pct },
  { key: 'idle', label: 'idle', w: 5, fmt: pct },
  { key: 'switches', label: 'swch', w: 5 },
  { key: 'waste', label: 'waste', w: 5 },
  { key: 'past', label: 'past', w: 5 },
  { key: 'revPerMin', label: 'rev/m', w: 6, fmt: (v) => v.toFixed(1) },
  { key: 'stuck', label: 'stuck', w: 5 },
  { key: 'stutter', label: 'stut', w: 4 },
  { key: 'repathPerKill', label: 'rp/k', w: 5, fmt: (v) => v.toFixed(1) },
  { key: 'reactMed', label: 'react', w: 5, fmt: (v) => v.toFixed(0) },
  { key: 'reactMax', label: 'rctMx', w: 5 },
  { key: 'asleepKills', label: 'zzzK', w: 5 },
  { key: 'fled', label: 'fled', w: 4, fmt: (v, r) => `${v}/${r.fledDropped}` },
  { key: 'packJoined', label: 'pack', w: 4 },
  { key: 'hinted', label: 'next', w: 7, fmt: (v, r) => `${v}/${r.hintKept}` },
  { key: 'maxRoam', label: 'roam', w: 4 },
  { key: 'deaths', label: 'dead', w: 4 },
];

/** Several runs of one scenario (different dice) folded into one row: counts
 *  added up, rates and shares over the whole time, worst cases the worst. */
export function mergeRuns(runs) {
  const r = { ...runs[0] }, sum = (k) => runs.reduce((a, x) => a + x[k], 0);
  for (const k of ['kills', 'deaths', 'walk', 'fight', 'idle', 'ticks', 'switches', 'waste', 'past', 'picks', 'rev', 'stuck',
    'stutter', 'repaths', 'asleepKills', 'fled', 'fledDropped', 'packJoined', 'hinted', 'hintKept', 'overkill', 'mins']) r[k] = sum(k);
  for (const k of ['gaps', 'reacts', 'packReacts']) r[k] = runs.flatMap((x) => x[k]);
  for (const k of ['gapMax', 'reactMax', 'maxRoam']) r[k] = Math.max(...runs.map((x) => x[k]));
  r.kpm = r.kills / r.mins; r.gapMed = median(r.gaps); r.reactMed = median(r.reacts); r.packReactMed = median(r.packReacts);
  r.revPerMin = r.rev / r.mins; r.repathPerKill = r.repaths / Math.max(1, r.kills);
  return r;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const o = parseArgs();
  const mins = Number(o.mins) || 3, seeds = Number(o.seeds) || 1;
  const list = o.cls ? [[o.cls, Number(o.level) || 25, !!o.sparse]] : SCENARIOS;
  const rows = [];
  for (const [cls, L, sparse] of list) {
    for (const night of o.night ? [true] : o.day ? [false] : [false, true]) {
      const runs = [];
      for (let k = 0; k < seeds; k++) {
        const r = runAuto(cls, L, { mins, night, sparse, layout: o.layout, seed: (Number(o.seed) || 20261112) + k * 7919 });
        if (r) runs.push(r);
      }
      if (runs.length) rows.push(mergeRuns(runs));
    }
  }
  printTable(rows, COLUMNS);
  const all = mergeRuns(rows);
  console.log(`\nall: ${all.kpm.toFixed(1)} kills/min, walking ${Math.round(100 * all.walk / all.ticks)}%, idle ${Math.round(100 * all.idle / all.ticks)}%, `
    + `${all.switches} switches (${all.waste} wasted chases), ${all.past} walked past, ${all.rev} reversals, ${all.stuck} stuck, ${all.stutter} stutters, `
    + `gap median ${all.gapMed} / worst ${all.gapMax} ticks, react median ${all.reactMed} / worst ${all.reactMax} ticks, ${all.deaths} deaths, `
    + `next foe lined up ${all.hinted} times (${all.hintKept} kept)`);
  if (o.json) console.log(JSON.stringify(rows.map(({ gaps, reacts, packReacts, ...r }) => r)));
}
