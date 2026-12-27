// The island room and local training each own a separate copy of the
// battle state. Only the island room can grant a vault reward.
// Battle time, targets, damage and support are decided in the island room.
// Saved rounds contain only plain data. Advancing a delayed room processes
// every missed deadline in order before it accepts a new action.
import { LINK_MS, RAID_BOSSES, RAID_COOLDOWNS, raidKit, raidPair } from './islandRaid.js';

const attacks = {
  wave: { name: 'Breaking wave', scope: 'all', windup: 2700, damage: 29 },
  spray: { name: 'Water jet', scope: 'next', windup: 2000, damage: 47 },
  whirlpool: { name: 'Whirlpool', scope: 'all', windup: 3300, damage: 42, interrupt: 25 },
  pounce: { name: 'Moonlit pounce', scope: 'hunter', windup: 2100, damage: 56 },
  leap: { name: 'Second pounce', scope: 'other', windup: 1600, damage: 48 },
  roar: { name: 'Terrifying roar', scope: 'all', windup: 3000, damage: 37, interrupt: 30 },
  claw: { name: 'Raking claws', scope: 'weak', windup: 1950, damage: 42 },
  fangs: { name: 'Twin fangs', scope: 'pair', windup: 1900, damage: 46 },
  venom: { name: 'Venom rain', scope: 'all', windup: 2400, damage: 41 },
  regrowth: { name: 'Regrowth', scope: 'all', windup: 3200, damage: 26, interrupt: 36, heal: .06 },
};

const patterns = {
  merlion: { hp: 610, pause: 2600, first: ['wave', 'spray'], second: ['whirlpool', 'wave', 'spray'] },
  night_safari_tiger: { hp: 800, pause: 2250, first: ['pounce', 'roar', 'claw'], second: ['pounce', 'leap', 'roar', 'claw'] },
  mangrove_hydra: { hp: 1020, pause: 1950, first: ['fangs', 'regrowth', 'venom'], second: ['regrowth', 'fangs', 'venom', 'fangs'] },
};

export function createRaid(bossId, fighters, now) {
  if (typeof bossId !== 'string' || !Object.hasOwn(RAID_BOSSES, bossId) ||
      !Array.isArray(fighters) || fighters.length < 2 || fighters.length > 4 ||
      fighters.some(f => !f?.id || !raidKit(f.cls)) || new Set(fighters.map(f => f.id)).size !== fighters.length) return null;
  const players = fighters.map(({ id, name, cls, perk = '' }) => {
    const maxHp = perk === 'scale' ? 115 : 100;
    return { id, name, cls, perk, hp: maxHp, maxHp, contribution: 0, guardUntil: 0, counterUntil: 0,
      cd: { attack: 0, guard: 0, skill: 0, aid: 0 }, lastAt: 0, lastAction: '', lastValue: 0, lastTarget: '' };
  });
  const startsAt = now + 3000;
  const maxHp = patterns[bossId].hp * players.length;
  return { status: 'active', bossId, maxHp, hp: maxHp, players, phase: 1, now,
    startsAt, endsAt: startsAt + 90000, markUntil: 0, warning: null, event: { at: now, text: 'Get ready!' },
    move: 0, cycle: 0, priorTarget: '', nextAt: startsAt + 1400 };
}

function announce(raid, at, text) { raid.event = { at, text }; }

function chooseTargets(raid, scope) {
  const alive = raid.players.filter(p => p.hp > 0);
  const next = raid.cycle % alive.length;
  const candidates = alive.filter(p => p.id !== raid.priorTarget);
  switch (scope) {
    case 'hunter': return [alive.reduce((a, b) => a.contribution >= b.contribution ? a : b)];
    case 'other': return [candidates[0] || alive[0]];
    case 'weak': return [alive.reduce((a, b) => a.hp <= b.hp ? a : b)];
    case 'next': return [alive[next]];
    case 'pair': return alive.length > 1 ? [alive[next], alive[(next + 1) % alive.length]] : alive;
    default: return alive;
  }
}

function windup(raid, at) {
  const pattern = patterns[raid.bossId];
  const moves = raid.phase === 1 ? pattern.first : pattern.second;
  const key = moves[raid.move++ % moves.length];
  const attack = attacks[key];
  const targets = chooseTargets(raid, attack.scope).map(p => p.id);
  if (attack.scope === 'next' || attack.scope === 'pair') raid.cycle++;
  raid.priorTarget = targets[0];
  const breakMax = (attack.interrupt || 0) * raid.players.length;
  const damage = attack.damage + (raid.phase === 2 ? 7 : 0);
  const hint = attack.heal ? 'Interrupt or the Hydra heals 6%.' :
    breakMax ? 'Hit together to interrupt.' : 'Guard just before impact.';
  raid.warning = { key, name: attack.name, targets, hint, damage, breakLeft: breakMax, breakMax,
    startedAt: at, hitsAt: at + attack.windup };
  raid.nextAt = raid.warning.hitsAt;
}

function recoverBoss(raid, at) {
  const pattern = patterns[raid.bossId];
  const followUp = raid.phase === 2 && pattern.second[raid.move % pattern.second.length] === 'leap';
  raid.nextAt = at + (followUp ? 350 : pattern.pause - (raid.phase === 2 ? 450 : 0));
  raid.warning = null;
}

function finish(raid, won, at, message) {
  raid.status = won ? 'won' : 'lost';
  raid.warning = null;
  raid.now = at;
  announce(raid, at, message);
}

function impact(raid, at) {
  const w = raid.warning;
  let hits = 0;
  for (const p of raid.players) {
    if (!p.hp || !w.targets.includes(p.id)) continue;
    if (p.guardUntil >= at) {
      p.counterUntil = at + 3000;
      continue;
    }
    p.hp = Math.max(0, p.hp - w.damage);
    hits++;
  }
  const heal = attacks[w.key].heal;
  if (heal) raid.hp = Math.min(raid.maxHp, raid.hp + Math.round(raid.maxHp * heal));
  announce(raid, at, heal ? 'The Hydra grew back a head!' : hits ?
    w.name + ' hit ' + hits + (hits === 1 ? ' player.' : ' players.') : 'Everyone avoided ' + w.name + '!');
  recoverBoss(raid, at);
  if (raid.players.every(p => !p.hp)) finish(raid, false, at, 'The party fell.');
}

export function advanceRaid(raid, now) {
  if (raid.status !== 'active' || now < raid.now) return;
  raid.now = now;
  while (raid.nextAt <= now && raid.nextAt < raid.endsAt) {
    if (raid.warning) impact(raid, raid.nextAt);
    else windup(raid, raid.nextAt);
    if (raid.status !== 'active') return;
  }
  if (now >= raid.endsAt) finish(raid, false, raid.endsAt, 'Time ran out.');
}

function mostInjured(raid) {
  return raid.players.filter(p => p.hp < p.maxHp).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
}

function heal(raid, user, target, value) {
  if (!target) return 0;
  const amount = Math.min(target.maxHp - target.hp, Math.round(value * (user.perk === 'orchid' ? 1.3 : 1)));
  if (!target.hp) {
    target.guardUntil = raid.now + 1800;
    announce(raid, raid.now, user.name + ' revived ' + target.name + '!');
  }
  user.contribution += amount;
  target.hp += amount;
  return amount;
}

function linkSkills(raid, p, now) {
  const link = raid.link;
  const first = link?.until > now && raid.players.find(other => other.id === link.id && other.hp);
  const pair = first && raidPair(first.cls, p.cls);
  if (!pair) {
    raid.link = { id: p.id, until: now + LINK_MS };
    return null;
  }
  raid.link = null;
  raid.combo = { at: now, from: first.id, to: p.id };
  // Fixed damage is added after individual multipliers. The completion
  // counts as part of the second strike for phase changes and interrupts.
  switch (pair.effect) {
    case 'barrage': return { damage: 24 };
    case 'break': return { damage: 14, interrupt: 36 };
    case 'cover':
      for (const actor of [first, p]) actor.guardUntil = Math.max(actor.guardUntil, now + 2000);
      return { damage: 8 };
    case 'tempo':
      for (const actor of [first, p]) actor.cd.skill = Math.max(now, actor.cd.skill - 1400);
      return { damage: 8 };
    case 'rescue':
      for (const actor of raid.players) if (actor.hp) heal(raid, p, actor, 12);
      return { damage: 6 };
    case 'expose':
      raid.markUntil = now + 3500;
      return { damage: 10 };
  }
}

function strike(raid, p, skill, now) {
  const kit = raidKit(p.cls);
  const effect = skill ? kit.effect : '';
  let damage = skill ? kit.damage : 12;
  switch (effect) {
    case 'finish': if (raid.hp * 2 < raid.maxHp) damage += 20; break;
    case 'desperate': if (p.hp * 2 < p.maxHp) damage += 18; break;
    case 'cover': p.guardUntil = Math.max(p.guardUntil, now + 1800); break;
    case 'counter': if (p.counterUntil >= now) damage += 22; break;
    case 'recover': heal(raid, p, p, 14); break;
    case 'mend': for (const other of raid.players) if (other.hp) heal(raid, p, other, 7); break;
    case 'rescue': heal(raid, p, mostInjured(raid), 20); break;
    case 'shield':
      for (const other of raid.players) other.guardUntil = Math.max(other.guardUntil, now + 1200);
      break;
    case 'rally':
      for (const other of raid.players) other.cd.aid = Math.max(0, other.cd.aid - 2000);
      break;
  }
  if (raid.markUntil > now) damage *= 1.2;
  if (p.perk === 'fang') damage *= 1.1;
  if (effect === 'mark') raid.markUntil = now + 3000;
  const pair = skill && linkSkills(raid, p, now);
  damage = Math.min(raid.hp, Math.round(damage) + (pair?.damage || 0));
  raid.hp -= damage;
  p.contribution += damage;
  p.lastValue = damage;
  if (!raid.hp) return finish(raid, true, now, RAID_BOSSES[raid.bossId].name + ' defeated!');
  const warning = raid.warning;
  if (warning?.breakLeft > 0) {
    warning.breakLeft -= damage * (effect === 'break' ? 2 : 1) + (pair?.interrupt || 0);
    if (warning.breakLeft <= 0) {
      announce(raid, now, p.name + ' interrupted ' + warning.name + '!');
      recoverBoss(raid, now);
    }
  }
  if (raid.phase === 1 && raid.hp * 2 <= raid.maxHp) {
    raid.phase = 2;
    raid.move = 0; // An existing telegraph still lands on the displayed tick.
    announce(raid, now, 'Phase 2! Watch the next attack.');
  }
}

export function actRaid(raid, playerId, action, now) {
  if (typeof action !== 'string' || !Object.hasOwn(RAID_COOLDOWNS, action)) return 'Unknown battle action.';
  if (now < raid.now) return 'Try again.';
  advanceRaid(raid, now);
  if (raid.status !== 'active') return 'This battle has ended.';
  if (now < raid.startsAt) return 'Wait for the battle to start.';
  const p = raid.players.find(player => player.id === playerId);
  if (!p) return 'Join the next battle with this party.';
  if (!p.hp) return 'Wait for a teammate to revive you.';
  if (p.cd[action] > now) return 'This action is cooling down.';
  const target = action === 'aid' ? mostInjured(raid) : null;
  if (action === 'aid' && !target) return 'Everyone is at full health.';
  p.cd[action] = now + RAID_COOLDOWNS[action];
  p.lastAction = action;
  p.lastAt = now;
  p.lastTarget = target?.id || '';
  p.lastValue = 0;
  if (action === 'guard') p.guardUntil = now + 1800;
  else if (action === 'aid') p.lastValue = heal(raid, p, target, target.hp ? 30 : 40);
  else {
    const other = action === 'skill' ? 'attack' : 'skill';
    p.cd[other] = Math.max(p.cd[other], now + 330);
    strike(raid, p, action === 'skill', now);
  }
  return '';
}

export function publicRaid(raid) {
  const { bossId, hp, maxHp, phase, startsAt, endsAt, now, status, players, warning, event, markUntil } = raid;
  return { bossId, hp, maxHp, phase, startsAt, endsAt, now, status, markUntil, event, warning,
    link: raid.link?.until > now ? raid.link : null,
    combo: raid.combo?.at + 2500 > now ? raid.combo : null,
    players: players.map(({ id, name, cls, perk, hp, maxHp, contribution, guardUntil, cd, lastAction, lastAt, lastTarget, lastValue }) =>
      ({ id, name, cls, perk, hp, maxHp, contribution, guardUntil, cd, lastAction, lastAt, lastTarget, lastValue })) };
}
