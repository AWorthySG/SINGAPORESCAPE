// Boss mechanics: the one thing each boss asks you to *do* (see
// src/data/bossMechanics.js for who does what). Kept out of game.js: the game
// calls in from a handful of one-line hooks:
//   doTick            -> tickBossMechanics      start, run and clean up
//   abilities / specs -> mechAbilityUsed         interrupts a cast
//   auto battle       -> mechAutoFight           turn on healers, interrupt casts
//   hazards           -> inHazard                the safe circle's hole in the red
// Nothing here is saved: a mechanic only lives as long as the fight.
import { BOSS_MECHANICS } from '../data/bossMechanics.js';
import { bossPhase, enterBossPhase } from './bossPhases.js';
import { chebyshev } from '../core/utils.js';
import { gameNow } from '../core/loop-controller.js';
import { TICK_MS } from '../config.js';
import { findPath } from '../engine/pathfinding.js';
import { staggerFoe } from './combat.js';

export const MECH_FIRST_TICKS = 10;   // ~6s into a fight before the first one
export const MECH_EVERY_TICKS = 26;   // then one every ~15s (counted from when the last one ends)
export const MECH_RANGE = 10;         // the boss must be fighting you within this many tiles
export const MECH_LEAVE = 15;         // walk further than this and it's called off
// Safe circle.
export const CIRCLE_TICKS = 5;        // ~3s to get into the green
export const CIRCLE_R = 6;            // the red covers 13x13 tiles round you
export const CIRCLE_SAFE_R = 1;       // the green circle is 3x3
// Healing adds.
export const ADDS_TICKS = 30;         // they fade after ~18s
// (A 15% cap at 1.5% a heal outpaced a modest build: a boss whose healers came
// back every ~20s could mend more than it lost and never die.)
export const HEAL_EVERY = 3;          // each heals every ~1.8s...
export const HEAL_FRAC = 0.01;        // ...this much of the boss's life...
export const HEAL_CAP = 0.06;         // ...up to this much in all
// Interruptible cast.
export const CAST_TICKS = 6;          // ~3.6s cast bar
export const CAST_HIT = 0.35;         // of your life if it lands (never a one-shot)
export const CAST_STAGGER = 4;        // ticks the boss reels when interrupted

const msg = (g, t) => g.msg(t, 'combat');
const active = (g) => g._mechActive || (g._mechActive = new Set());

/** Is (x, y) inside this hazard? A safe-circle hazard has a hole in it. */
export function inHazard(h, x, y) {
  if (Math.abs(x - h.cx) > h.r || Math.abs(y - h.cy) > h.r) return false;
  const s = h.safe;
  return !(s && Math.abs(x - s.cx) <= s.r && Math.abs(y - s.cy) <= s.r);
}

/** Each game tick: run the mechanics under way and start new ones. */
export function tickBossMechanics(game) {
  const p = game.player;
  for (const n of active(game)) {
    const m = n.mech;
    if (!m) { active(game).delete(n); continue; }
    if (!n.alive || n.hp <= 0) { clearMechanic(game, n, 'dead'); continue; }
    if (!p.alive || n.target !== p || chebyshev(p.x, p.y, n.x, n.y) > MECH_LEAVE) { clearMechanic(game, n, 'left'); continue; }
    if (n.def.summit) enterBossPhase(game, n, clearMechanic);
    if (n.mech === m) STEP[m.type]?.(game, n, m);
  }
  if (!p.alive) return;
  for (const n of game._actionNpcs?.(p.x, p.y, MECH_RANGE) ?? game.nearbyNpcs()) {
    if (!n.alive || !n.def.boss || n.mech || n.ally || n.target !== p) continue;
    if (!BOSS_MECHANICS[n.npcId] || chebyshev(p.x, p.y, n.x, n.y) > MECH_RANGE) continue;
    if (n.def.summit) enterBossPhase(game, n, clearMechanic);
    if (n._mechCd == null) n._mechCd = MECH_FIRST_TICKS;
    if (--n._mechCd > 0) continue;
    startMechanic(game, n);
  }
}

/** Start this boss's mechanic now (the tick does this on its timer). */
export function startMechanic(game, n) {
  const md = bossPhase(n)?.mechanic || BOSS_MECHANICS[n.npcId];
  if (!md || n.mech || !game.player.alive) return null;
  const m = START[md.type]?.(game, n, md);
  if (!m) { n._mechCd = MECH_EVERY_TICKS; return null; }
  m.type = md.type; m.md = md; m.since = game.tickCount;
  n.mech = m;
  n._mechN = (n._mechN || 0) + 1;
  active(game).add(n);
  game.bus.emit('sfx', 'ability:windup');
  return m;
}

/** End a boss's mechanic, tidying up whatever it left in the world. */
export function clearMechanic(game, n, why = 'done') {
  const m = n.mech;
  active(game).delete(n);
  if (!m) return;
  n.mech = null;
  if (why === 'left' || why === 'dead') n.mechOpeningUntil = 0;
  n._mechCd = why === 'left' ? MECH_FIRST_TICKS : MECH_EVERY_TICKS;
  if (m.hz) game.hazards = game.hazards.filter((h) => h !== m.hz);
  if (m.adds) {
    const gone = new Set(m.adds);
    for (const a of m.adds) { a.alive = false; a.mechHealer = null; }
    if (game._npcIndex) game._npcIndex.sync().remove(gone);
    else game.npcs = game.npcs.filter((a) => !gone.has(a));
    const pl = game.player;
    if (pl.target && gone.has(pl.target)) pl.target = null;
    if (pl.action?.type === 'attack' && gone.has(pl.action.npc)) pl.clearAction?.();
    if (why === 'dead' && m.adds.length) msg(game, `With ${n.name} gone, its healers fade away.`);
  }
}

// ---------------- Starting each kind ----------------
const START = {
  circle(game, n, md) {
    const waves = n.hp * 2 <= n.maxHp ? md.finalWaves || md.waves : md.waves;
    const hz = circleWave(game, n, null, !!waves);
    if (!hz) return null;
    if (waves) {
      n.aoeCooldown = Math.max(n.aoeCooldown, waves * CIRCLE_TICKS + 2);
      n.specialCooldown = Math.max(n.specialCooldown, waves * CIRCLE_TICKS + 2);
    }
    game.addHitsplat(n, 0, { text: md.name });
    game.addHitsplat(game.player, 0, { text: 'Into the green!' });
    game.spawnSparkle(n, '#ff5a5a', 14);
    game.addShake?.(2, 200);
    msg(game, `${n.name} unleashes ${md.name}! ${waves ? 'Follow the moving green refuge.' : 'Get into the green circle!'}`);
    return { hz, until: hz.fireTick, wave: 1, waves, reachedEveryRefuge: true };
  },
  adds(game, n, md) {
    const adds = [];
    for (let i = 0; i < (md.n || 2); i++) {
      const t = game._nearestFree(n.x + [-2, 2, 0][i % 3], n.y + (i === 2 ? 2 : 1));
      if (!t || (t.x === game.player.x && t.y === game.player.y)) continue;
      if (adds.some((a) => a.x === t.x && a.y === t.y)) continue;
      const a = game.spawnNpc(md.id, t.x, t.y, { temporary: true, wander: 0, statMul: md.addScale });
      if (!a) continue;
      // Healers keep to their work: weak, never the first to strike, no higher level than their boss.
      a.def = { ...a.def, name: `${a.def.name} healer`, aggressive: false, maxHit: 1, level: Math.min(a.def.level || 1, n.def.level || 1) };
      a.mechHealer = n;
      adds.push(a);
    }
    if (!adds.length) return null;
    game.addHitsplat(n, 0, { text: md.name });
    game.spawnSparkle(n, '#5fe08a', 14);
    msg(game, `${n.name} calls its ${md.name}! Kill them before they heal it.`);
    return { adds, healed: 0, cap: Math.round(n.maxHp * HEAL_CAP), next: game.tickCount + HEAL_EVERY, until: game.tickCount + ADDS_TICKS };
  },
  cast(game, n, md) {
    const normal = md.castTicks ?? CAST_TICKS;
    const ticks = n.hp * 2 <= n.maxHp ? (md.finalCastTicks ?? normal) : normal;
    n.attackCooldown = Math.max(n.attackCooldown || 0, ticks + 1);   // it stands and channels
    if (md.opening) {
      n.specialCooldown = Math.max(n.specialCooldown, ticks + 1);
      n.aoeCooldown = Math.max(n.aoeCooldown, ticks + 1);
    }
    n.castT = 700; n.castCol = '#b48aff';
    game.addHitsplat(n, 0, { text: `Casting ${md.name}!` });
    game.spawnSparkle(n, '#b48aff', 14);
    msg(game, `${n.name} begins casting ${md.name}! Use a skill or a special attack to interrupt it.`);
    return { until: game.tickCount + ticks, start: gameNow(), dur: ticks * TICK_MS };
  },
};

function circleWave(game, boss, previous, relay) {
  const at = game.playerTile();
  const safe = safeSpot(game, at, boss, previous, relay);
  if (!safe) return null;
  const hz = { cx: at.x, cy: at.y, r: CIRCLE_R, npc: boss, kind: 'circle', sign: false, mech: true,
    safe: { cx: safe.x, cy: safe.y, r: CIRCLE_SAFE_R },
    fireTick: game.tickCount + CIRCLE_TICKS, start: gameNow(), dur: CIRCLE_TICKS * TICK_MS };
  game.hazards.push(hz);
  return hz;
}

/** A walkable spot 3 tiles from you for the green circle, as near the boss as
 *  can be (so a melee fighter can often keep swinging from inside it). */
function safeSpot(game, at, boss, previous, relay) {
  const w = game.world;
  for (const d of [3, 2, 4]) {
    const opts = [];
    for (let dy = -d; dy <= d; dy++) for (let dx = -d; dx <= d; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== d) continue;
      const x = at.x + dx, y = at.y + dy;
      if (!w.inBounds(x, y) || w.isBlocked(x, y)) continue;
      if (previous && chebyshev(x, y, previous.cx, previous.cy) < 3) continue;
      opts.push({ x, y, k: chebyshev(x, y, boss.x, boss.y) + Math.random() * 2 });
    }
    opts.sort((a, b) => a.k - b.k);
    if (!relay && opts.length) return opts[0];
    for (const spot of opts) {
      const path = findPath(game.pathCfg(), at, spot, { maxNodes: 80 });
      if (path.length && path.length <= 5 && path.at(-1).x === spot.x && path.at(-1).y === spot.y) return spot;
    }
  }
  return null;
}

// ---------------- Each tick of a mechanic ----------------
const STEP = {
  circle(game, n, m) {
    if (game.tickCount < m.until) return;
    if (m.md.opening && m.reachedEveryRefuge) {
      const { x, y } = game.playerTile(), refuge = m.hz.safe;
      m.reachedEveryRefuge = chebyshev(x, y, refuge.cx, refuge.cy) <= refuge.r;
      if (m.wave === (m.waves || 1) && m.reachedEveryRefuge) openBoss(game, n, m.md.opening);
    }
    const next = m.wave < m.waves ? circleWave(game, n, m.hz.safe, true) : null;
    if (!next) { clearMechanic(game, n); return; }
    m.hz = next;
    m.until = next.fireTick;
    m.wave++;
    game.bus.emit('sfx', 'ability:windup');
  },
  adds(game, n, m) {
    const alive = m.adds.filter((a) => a.alive && a.hp > 0);
    if (!alive.length) {
      game.addHitsplat(n, 0, { text: 'Healers down!' });
      game._gainAdrenaline?.(10);
      msg(game, `You cut down ${n.name}'s healers!`);
      openBoss(game, n, m.md.opening);
      clearMechanic(game, n);
      return;
    }
    if (game.tickCount >= m.until) {
      msg(game, `${n.name}'s ${m.md.name} drift away.`);
      clearMechanic(game, n);
      return;
    }
    if (game.tickCount < m.next) return;
    m.next = game.tickCount + HEAL_EVERY;
    const want = Math.max(1, Math.round(n.maxHp * HEAL_FRAC)) * alive.length;
    const amt = Math.min(want, m.cap - m.healed, n.maxHp - n.hp);
    if (amt <= 0) return;
    n.hp += amt; m.healed += amt;
    if (n.recentDmg > 0) n.recentDmg = Math.max(0, n.recentDmg - amt);
    game.addHitsplat(n, 0, { text: `+${amt}` });
    game.spawnSparkle(n, '#5fe08a', 6);
    if (!m.saidHeal) { m.saidHeal = true; msg(game, `The ${m.md.name} heal ${n.name}!`); }
  },
  cast(game, n, m) {
    if (game.tickCount < m.until) { n.attackCooldown = Math.max(n.attackCooldown || 0, 1); return; }
    hurtPlayer(game, n, CAST_HIT, '#b48aff');
    game.addShake?.(4, 300);
    msg(game, `${n.name}'s ${m.md.name} lands!`);
    clearMechanic(game, n);
  },
};

function openBoss(game, boss, opening) {
  if (!opening) return;
  boss.mechOpeningUntil = game.tickCount + opening.ticks;
  boss.mechOpeningDamage = opening.damage;
  game.spawnSparkle(boss, '#7fd8ff', 14);
  msg(game, `${boss.name} is exposed. Your attacks deal ${Math.round((opening.damage - 1) * 100)}% extra damage!`);
}

/** A mechanic's blow on you: a share of your life, softened by protection,
 *  bracing and perks like any boss blow. */
function hurtPlayer(game, n, frac, color) {
  const p = game.player;
  if (!p.alive) return 0;
  let dmg = Math.ceil(game.maxHp() * frac);
  const prot = game.protectFactor();
  if (prot) dmg = Math.floor(dmg * (1 - prot));
  if (game.braceTicks > 0) dmg = Math.floor(dmg * 0.5);
  dmg = Math.min(p.hp, game._perkReduce(dmg, n));
  p.takeDamage(dmg);
  game.addHitsplat(p, dmg, { crit: dmg > 0, attacker: n, move: n.mech?.md?.name || 'Boss attack', cause: n.mech?.type });
  if (dmg > 0) {
    game.spawnHitSparks?.(p, color);
    game.bus.emit('sfx', 'hurt:hazard');
  }
  game.bus.emit('hp');
  if (p.hp <= 0) game.playerDeath();
  return dmg;
}

// ---------------- Hooks the game calls ----------------
/** You used a skill or a special attack: it interrupts a boss's cast. */
export function mechAbilityUsed(game, only = null) {
  const p = game.player;
  for (const n of active(game)) {
    if (only && n !== only) continue;
    const m = n.mech;
    if (!m || m.type !== 'cast' || !n.alive || chebyshev(p.x, p.y, n.x, n.y) > MECH_RANGE + 2) continue;
    staggerFoe(n, CAST_STAGGER);
    n.castT = 0;
    game.addHitsplat(n, 0, { text: 'Interrupted!' });
    game.spawnSparkle(n, '#7fd8ff', 16);
    game._gainAdrenaline?.(10);
    msg(game, `You interrupt ${n.name}'s ${m.md.name}!`);
    openBoss(game, n, m.md.opening);
    clearMechanic(game, n);
  }
}

/** Auto battle, mid-fight with `tgt`: keep the stall clock running while a
 *  mechanic holds the boss up, interrupt a cast with any ready skill, and
 *  turn on healers. Returns a healer to switch to, or null. */
export function mechAutoFight(game, tgt, fight) {
  const boss = tgt.mechHealer || tgt;
  const m = boss.mech;
  if (!m) return null;
  if (fight) fight.since = game.tickCount;   // healers or a cast aren't a stalled fight
  // A skill that goes off at once (a guard, heal or buff, or an instant strike)
  // interrupts straight away; an armed strike only when its hit lands.
  if (m.type === 'cast' && game.autoCfg?.abilities !== false && !game.armedAbility) {
    game._autoAbility((ab) => ab.kind !== 'attack' || ab.instant) || game._autoAbility(() => true);
  }
  if (m.type === 'adds' && !tgt.mechHealer) {
    const p = game.player;
    const h = m.adds.filter((a) => a.alive && a.hp > 0).sort((a, b) => chebyshev(p.x, p.y, a.x, a.y) - chebyshev(p.x, p.y, b.x, b.y))[0];
    return h || null;
  }
  return null;
}

/** The boss bar's prompt while a mechanic is under way ('' when none). */
export function mechLabel(game, boss) {
  const m = boss?.mech;
  if (!m) return boss?.mechOpeningUntil > game.tickCount
    ? `Exposed · +${Math.round((boss.mechOpeningDamage - 1) * 100)}% damage` : '';
  const left = Math.max(0, Math.ceil((m.until - game.tickCount) * TICK_MS / 1000));
  switch (m.type) {
    case 'circle': return m.waves ? `◎ Follow the green refuge · Wave ${m.wave}/${m.waves}` : '◎ Get into the green circle!';
    case 'adds': return `✚ Kill the healers! (${m.adds.filter((a) => a.alive && a.hp > 0).length} left)`;
    case 'cast': return `⏳ ${m.md.name}: use a skill to interrupt! ${left}s`;
    default: return '';
  }
}
