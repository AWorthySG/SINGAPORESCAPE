import { recordIncident } from './settlementMemory.js';
// The defence clock advances only with the active settlement's simulation.
// Street changes must never reset a called wave or a resident's alarm.
import { TICK_MS } from '../config.js';
import { chebyshev } from '../core/utils.js';
import { siegeRoles } from '../data/raidDistricts.js';
import { covers, deployReserve, standing, tickWatch } from './raidWatch.js';

const distance = (a, b) => chebyshev(a.x, a.y, b.x, b.y);

export function raidWavePlan(place, tier, pillage) {
  const size = pillage ? siegeRoles(place).length : 3;
  return Array.from({ length: pillage ? 3 : 2 }, (_, i) => ({
    at: pillage ? Math.ceil(size * (i + 1) / 4) : i + 1,
    count: i + 1 + Number(tier >= 2),
  }));
}

export function prepareDefence(raid) {
  raid.watch = [];
  raid.defence = {
    plan: raidWavePlan(raid.place, raid.tier, raid.pillage),
    wave: 0, queue: [], caller: null, towerDown: false,
  };
}

export function raiseAlarm(g, raid, person) {
  if (g.townRaid !== raid || !standing(person) || !raid.residents.includes(person) ||
      person.alertUntil > g.tickCount) return;
  person.alertUntil = g.tickCount + 22;
  person.callUntil = g.tickCount + 6;
  raid.defence.caller = person;
  recordIncident(g, raid, person);
  // An area attack may raise several alarms. Keep the two nearest free
  // guards in watch order and honour earlier assignments in the same tick.
  let escort, backup, onDuty = false, first = Infinity, second = Infinity;
  for (const guard of raid.watch) {
    if (!standing(guard)) continue;
    onDuty = true;
    if (standing(guard.respondingTo)) continue;
    const d = distance(guard, person);
    if (d < first) {
      backup = escort; second = first;
      escort = guard; first = d;
    } else if (d < second) {
      backup = guard; second = d;
    }
  }
  if (escort) escort.respond(g, person, true);
  if (backup && second <= 16) backup.respond(g, person, false);
  const message = escort ? escort.name + ' is responding.' :
    onDuty ? 'The patrols are already engaged.' : 'No patrol can answer.';
  g.msg(person.name + ' calls for help! ' + message, 'combat');
  g.bus.emit('sfx', 'ability:windup');
  g.bus.emit('quest');
}

export function guardCover(raid, person) {
  return raid.watch.find(n => covers(n, person)) || null;
}

// Every collapse, including a torch or a simultaneous splash kill, goes
// through here exactly once. Space waves even when several thresholds fall
// in the same tick. Destroying the bell delays pending and future arrivals.
export function muster(g, raid, fallen = null) {
  const d = raid.defence;
  if (fallen?.sight === 'watchtower' && !d.towerDown) {
    d.towerDown = true;
    for (const order of d.queue) order.due += 5;
    if (d.wave < d.plan.length) g.msg('Watchtower down! Reinforcements delayed by 3 seconds.', 'combat');
  }
  const progress = raid.pillage ? raid.razed : raid.cleared;
  let number = d.wave + d.queue.length;
  while (number < d.plan.length && progress >= d.plan[number].at) {
    const count = d.plan[number].count;
    const delay = 8 - raid.tier - raid.heat + (d.towerDown ? 5 : 0);
    const due = Math.max(g.tickCount, d.queue.at(-1)?.due || 0) + delay;
    d.queue.push({ number: ++number, count, sent: 0, due });
    g.msg('Wave ' + number + ' called! ' + count + (count === 1 ? ' guard' : ' guards') +
      ' arriving in ' + Math.ceil((due - g.tickCount) * TICK_MS / 1000) + 's.', 'combat');
    g.bus.emit('sfx', 'ability:windup');
    g.bus.emit('quest');
  }
}

export function defenceCleared(raid) {
  const d = raid.defence;
  return !!d && d.wave === d.plan.length && !d.queue.length &&
    raid.watch.filter(n => n.reinforcement && !n.alive && n.hp === 0).length ===
      d.plan.reduce((sum, wave) => sum + wave.count, 0);
}

export function raidDefenceStatus(g, raid) {
  const d = raid.defence;
  const order = d.queue[0];
  let priority, remaining = 0, best = -1, closest = Infinity;
  for (const guard of raid.watch) {
    if (!standing(guard)) continue;
    if (guard.reinforcement) remaining++;
    const rank = (guard.reinforcement ? 2 : 0) + Number(!!guard.respondingTo);
    const away = distance(guard, g.player);
    if (rank > best || (rank === best && away < closest)) {
      priority = guard; best = rank; closest = away;
    }
  }
  return {
    wave: d.wave, total: d.plan.length, remaining,
    nextAt: d.plan[d.wave + d.queue.length]?.at || 0,
    waiting: !!order && order.due <= g.tickCount && remaining >= 4 + raid.tier,
    incoming: d.queue.reduce((sum, o) => sum + o.count - o.sent, 0),
    seconds: order ? Math.max(0, Math.ceil((order.due - g.tickCount) * TICK_MS / 1000)) : 0,
    caller: d.caller?.callUntil > g.tickCount ? d.caller : null,
    protectedCount: raid.residents.filter(n => standing(n) && n.protectedBy).length,
    priority: priority || null,
  };
}

export function tickDefence(g, raid) {
  tickWatch(g, raid);
  const d = raid.defence, order = d.queue[0];
  if (!order || g.tickCount < order.due) return;
  // Deploy only a bounded number at once. The rest wait for a vacancy.
  let slots = 4 + raid.tier - raid.watch.filter(n => n.reinforcement && standing(n)).length;
  // Path reachability is common to this wave, square occupancy isn't.
  // Forget the mask on the next tick in case a door or the player moved.
  const before = order.sent, arrivals = {};
  if (slots <= 0) return;
  const covered = new Set();
  for (const w of raid.watch) if (standing(w) && w.respondingTo) covered.add(w.respondingTo);
  let caller = 0;
  while (slots-- > 0 && order.sent < order.count) {
    const guard = deployReserve(g, raid, order.number, order.sent, arrivals);
    if (!guard) break; // Try a new street next tick if the arrival lane is occupied.
    // A wave is synchronous. Keep watch order without scanning all
    // defenders again for each caller or assigning the same escort twice.
    while (caller < raid.residents.length) {
      const person = raid.residents[caller++];
      if (!(person.alertUntil > g.tickCount) || !standing(person) || covered.has(person)) continue;
      guard.respond(g, person, true);
      covered.add(person);
      break;
    }
    order.sent++;
  }
  if (order.sent === before) return;
  if (order.sent === order.count) {
    d.wave = order.number;
    d.queue.shift();
    if (d.queue.length) d.queue[0].due = Math.max(d.queue[0].due, g.tickCount + 4);
  }
  g.msg('Wave ' + order.number + ' · ' + (order.sent - before) + ' joined the fight. Defeat the reinforcements to clear the raid.', 'combat');
  g.bus.emit('sfx', 'hurt:heavy');
  g.bus.emit('quest');
}
