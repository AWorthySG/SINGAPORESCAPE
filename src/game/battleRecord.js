// Ten seconds of lightweight world positions and hit summaries. Keep the
// replay local to this session, with no animation, input or NPC references.
import { ITEMS } from '../data/items.js';
import { bossPracticeTip, knownBossMove } from './bosspractice.js';

const SPAN = 10000;
const SAMPLE = 200;
const numbers = n => n.toLocaleString('en-SG');
const point = p => ({ x: p.x, y: p.y });

function tips(hit, fight, food) {
  const result = [];
  if (hit?.cause === 'reflect') result.push('Stop attacking during Reflection. Resume after the shield vanishes.');
  else if (hit?.cause === 'cast') result.push('Use a skill during the cast. In the last half second, tap Interrupt to stop it for free.');
  else if (hit?.cause === 'dot') result.push('Damage continued between hits. Heal before the next tick and take a damage-over-time reduction perk into this fight.');
  else if (hit?.cause === 'signature') result.push(bossPracticeTip(null, knownBossMove(hit.bossId)));
  else if (hit?.cause !== 'ground') result.push('Watch the guard cue. Parry at the gold flash, then tap the counter to strengthen your next hit.');
  if (fight.ground) result.push(numbers(fight.ground) + (fight.ground === 1 ? ' ground hit. ' : ' ground hits. ') +
    (fight.safe ? 'Move to the green gap before the circle closes.' : bossPracticeTip(fight.pattern)));
  if (food) result.push('You had ' + numbers(food) + ' healing food left in your Bag. Eat earlier to keep above the next hit.');
  else result.push('Bring healing food in your Bag before trying again.');
  return result;
}

export function createBattleRecord(g) {
  const frames = [];
  let next = 0, fight, latest, foe, hit, taken = 0, dealt = 0;
  function reset() {
    frames.length = 0;
    fight = foe = hit = null;
    taken = dealt = next = 0;
  }
  const recordable = () => g.player.alive && !g.arenaDuel && !g.pvpScene && !g.backgroundProgress && !g.skipPresentation;
  function sample(force = false) {
    if (!recordable()) {
      if (frames.length || fight) reset();
      return;
    }
    const now = g.playMs;
    if (!force && now < next) return;
    next = now + SAMPLE;
    if (fight && now - fight.last > SPAN) { fight = foe = null; }
    const p = g.player;
    const target = (hit && foe) || p.target || (foe?.alive && foe);
    const danger = [];
    for (const h of g.hazards || []) {
      if (danger.length >= 24) break;
      if (h.npc?.alive) danger.push({ cx: h.cx, cy: h.cy, r: h.r, safe: h.safe && { ...h.safe } });
    }
    frames.push({ at: now, ...point(p), hp: p.hp, hpMax: g.maxHp(), danger,
      foe: target ? { ...point(target), name: target.name, id: target.npcId } : null, hit, taken, dealt });
    while (frames.length && frames[0].at < now - SPAN) frames.shift();
    taken = dealt = 0;
    hit = null;
  }
  return {
    sample, reset,
    hit(entity, dmg, opts, incoming) {
      if (!recordable()) return;
      // The combat log includes raw hits. Recaps count only life lost,
      // after wards and without any damage beyond the last HP.
      if (incoming) dmg = entity.lastHealthLost ?? dmg;
      if (!dmg) return;
      const now = g.playMs;
      if (!fight || now - fight.last > SPAN) fight = { start: now, taken: 0, dealt: 0, ground: 0 };
      fight.last = now;
      if (!incoming) {
        fight.dealt += dmg;
        dealt += dmg;
        return;
      }
      foe = opts.attacker;
      hit = { from: foe?.name || opts.from || 'Unknown source', bossId: opts.bossId || (foe?.def?.boss ? foe.npcId : null),
        move: opts.move || 'Hit', cause: opts.cause, damage: dmg };
      if (opts.cause === 'ground') {
        fight.ground++;
        fight.pattern = opts.pattern;
        fight.safe = (g.hazards || []).some(h => h.npc === foe && h.safe);
      }
      taken += dmg;
      fight.taken += dmg;
    },
    finish(cause) {
      if (!recordable() || !fight || !hit) return reset();
      const last = hit;
      sample(true);
      let food = 0;
      for (const item of g.inventory.slots) if (item && ITEMS[item.id]?.heal > 0) food += item.qty;
      latest = { ...fight, lastHit: last, cls: g.jobClass, bossId: cause?.boss || last.bossId,
        duration: Math.max(0, g.playMs - fight.start), tips: tips(last, fight, food), frames: frames.slice() };
      reset();
      g.bus.emit('battleReport', latest);
    },
    get latest() { return latest; },
  };
}
