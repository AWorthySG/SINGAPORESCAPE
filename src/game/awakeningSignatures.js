import { TICK_MS } from '../config.js';
import { chebyshev } from '../core/utils.js';
import { skillKey } from '../data/awakenings.js';
import { PROFESSION_RESOURCE, professionPoints, grantProfessionPoints } from './professionCombat.js';
import { gainChi } from './monk.js';
import { RHYTHM_MAX } from './combat.js';

const condition = {
  hit: ['First hit', () => true],
  double: ['Second hit', (_, n, s) => s.hits === 2],
  triple: ['Third hit', (_, n, s) => s.hits === 3],
  repeat: ['Hit the same foe twice', (_, n, s) => s.last === n],
  switch: ['Hit a second foe', (_, n, s) => s.last && s.last !== n],
  crit: ['Land a critical hit', (_, n, s, crit) => crit],
  offhand: ['Land an off-hand hit', g => g._hand === 'off'],
  close: ['Hit an adjacent foe', (g, n) => chebyshev(g.player.x, g.player.y, n.x, n.y) <= 1],
  far: ['Hit from 3+ tiles away', (g, n) => chebyshev(g.player.x, g.player.y, n.x, n.y) >= 3],
  fresh: ['Hit a foe at 75% life or more', (_, n) => n.hp >= n.maxHp * .75],
  execute: ['Hit a foe below 40% life', (_, n) => n.hp < n.maxHp * .4],
  healthy: ['Strike at 80% life or more', g => g.player.hp >= g.maxHp() * .8],
  hurt: ['Strike below 60% life', g => g.player.hp < g.maxHp() * .6],
  boss: ['Hit a boss or champion', (_, n) => n.def.boss || n.champion],
  windup: ['Hit a foe preparing a heavy blow', (_, n) => n.windup > 0],
  move: ['Move to another tile and hit', (g, n, s) => g.player.x !== s.x || g.player.y !== s.y],
  counter: ['Hit back after taking damage', (_, n, s) => s.hurt],
  dodge: ['Hit after a dodge', (_, n, s) => s.dodged],
  guard: ['Strike while guarding', g => g.braceTicks > 0],
  basic: ['Land a normal attack', g => !g._instantSkill],
  skill: ['Land a skill hit', g => !!g._classStrike?.ab],
  wounded: ['Hit a bleeding foe', (g, n) => n.wounds?.bleed?.some(w => w.until > g.playMs)],
  burning: ['Hit a foe in holy fire', (g, n) => n.wounds?.holyfire?.some(w => w.until > g.playMs)],
  chilled: ['Hit a chilled foe', (_, n) => n.slowTicks > 0],
  marked: ['Hit a foe with broken armour', (g, n) => n.sunderUntil > g.tickCount],
  stocked: ['Strike with 2+ points', (g, n) => professionPoints(g, n) >= 2],
  crew: ['Strike with a hired follower', g => g.alliedNpcs().some(n => n.follower && n.alive)],
  aim: ['Hit with Steady Aim and Focused Draw', g => g.abilityActive('steady_aim') && g.abilityActive('aimed_shot')],
  clone: ['Hit with Shadow Clone active', g => g.shadowCloneActive()],
  concealed: ['Strike while concealed', g => g.ninjaConcealed()],
  cursed: ['Hit a cursed foe', (g, n) => g._sorcererCurses?.get(n)?.until > g.tickCount],
  framed: ['Hit the foe in your frame', (g, n) => g._photoFrame?.target === n && g._photoFrame.until > g.tickCount],
  line: ['Strike with a queue line in place', g => g.classField?.kind === 'queue' && g.classField.until > g.tickCount],
};

const effects = {
  surge: ['+45% hit damage', (g, n, d) => Math.round(d * 1.45)],
  splash: ['60% splash to a nearby foe', (g, n, d) => { g._perkSplash(n, Math.max(1, Math.round(d * .6))); }],
  bleed: ['Inflict bleed', (g, n, d) => { g._applyRider(n, d, { bleed: .08 }); }],
  flame: ['Ignite holy fire', (g, n, d) => { g._applyRider(n, d, { holyfire: .06 }); }],
  sunder: ['Break armour (+10% damage taken)', (g, n, d) => { g._applyRider(n, d, { sunder: .1 }); }],
  chill: ['Chill for 3s', (g, n) => { g._slowFoe(n, 5); }],
  stun: ['Stun for 1.2s', (g, n) => { g._stunFoe(n, 2); }],
  heal: ['Recover 6% life', g => {
    g.player.hp = Math.min(g.maxHp(), g.player.hp + Math.max(1, Math.round(g.maxHp() * .06)));
    g.bus.emit('hp');
  }],
  ward: ['Halve the next blow during this finisher', (g, n, d, s) => { s.ward = true; }],
  charge: ['+12% special energy', g => { g.specEnergy = Math.min(100, g.specEnergy + 12); g.bus.emit('spec'); }],
  extend: ['Extend finisher by 1.8s', g => { g.stackBuffs.awakening.until += 3; }],
  chi: ['Gain 2 Chi', g => { gainChi(g, 2); }],
  rhythm: ['Gain 2 Rhythm', g => {
    g.danceRhythm = Math.min(RHYTHM_MAX, g.danceRhythm + 2);
    g._danceHitTick = g.tickCount;
    g.bus.emit('rhythm');
  }],
  faith: ['Gain 10% Faith', g => { g.gainFaith(.1); }],
  resource: [p => `Gain 2 ${PROFESSION_RESOURCE[p.cls]}`, (g, n) => { grantProfessionPoints(g, n, 2); }],
};
for (const key of ['C', 'X', 'T', 'B']) {
  const ticks = key === 'B' ? 3 : 4;
  const skill = p => p.skills[skillKey(key)];
  effects['cd' + key] = [
    p => `${skill(p).name} cooldown −${ticks * TICK_MS / 1000}s`,
    (g, n, d, s) => {
      const id = skill(s.path).id;
      if (g.abilityCd[id] > 0) g.abilityCd[id] = Math.max(0, g.abilityCd[id] - ticks);
    },
  ];
}

export function signatureCondition(p) {
  return p.trigger === 'stocked' ? `Strike with 2+ ${PROFESSION_RESOURCE[p.cls]}` : condition[p.trigger][0];
}
export function signatureRewards(p) {
  return p.rewards.map(id => {
    const label = effects[id][0];
    return typeof label === 'function' ? label(p) : label;
  }).join(' · ');
}

// Only direct hits enter this hook. Consume the opportunity before splash or
// wounds can deal follow-up damage. Ultimate refreshes preserve this state.
export function signatureHit(g, npc, dmg, crit) {
  const state = g.awakeningSignature;
  if (!state || state.spent || !(g.stackBuffs.awakening?.until > g.tickCount) || !g.player.alive) return dmg;
  const path = state.path;
  state.hits++;
  const qualifies = condition[path.trigger][1](g, npc, state, crit);
  state.last = npc;
  if (!qualifies) return dmg;
  state.spent = true;
  for (const id of path.rewards) dmg = effects[id][1](g, npc, dmg, state) ?? dmg;
  if (!g.skipPresentation && !g.backgroundProgress) {
    g.addHitsplat(g.player, 0, { text: `✦ ${path.name}`, tint: path.colour });
    g.spawnSparkle(g.player, path.colour, 7);
  }
  g.bus.emit('ability');
  return dmg;
}

export function signatureDefence(g, damage) {
  const s = g.awakeningSignature;
  if (!s || !damage || !(g.stackBuffs.awakening?.until > g.tickCount)) return damage;
  s.hurt = true;
  if (!s.ward) return damage;
  s.ward = false;
  return Math.floor(damage / 2);
}
