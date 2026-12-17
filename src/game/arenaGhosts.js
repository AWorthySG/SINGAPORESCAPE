// A rated ghost plays the same class deck as a friend in a turn duel, but
// commits its move on the world clock. The challenger can see the wind-up
// and respond with normal combat skills, movement, blessings and gear.
import { PROFILES, VALID_CLASSES, createMatch, moveIntent, applyMove } from '../arena/rules.js';
import { abilitiesFor, CLASS_TECHNIQUES, CLASS_TECHNIQUE_SHORTCUT } from '../data/abilities.js';
import { CLASS_BY_ID } from '../data/classes.js';
import { TICK_MS } from '../config.js';
import { chebyshev } from '../core/utils.js';
import { professionPoints } from './professionCombat.js';

const reach = { sniper: 9, ranger: 9, knight: 3, lancer: 4, halberdier: 3 };
const styleRange = { melee: 1, ranged: 7, magic: 6, dance: 3 };
const distance = (a, b) => chebyshev(a.x, a.y, b.x, b.y);
const band = d => d <= 1 ? 1 : d <= 4 ? 2 : 3;
const percentage = (hp, max) => Math.min(100, Math.ceil(100 * hp / max));
const noBlow = { hit: 0, pierce: 0 };

// The server rejects wins within five seconds of issuing the ticket. Spread
// the opening burst over that interval, including allies, thorns and DoTs.
// A ghost on 1 HP can still be finished as soon as the ward drops.
export function openingLimit(maxHp, hp, elapsed, damage) {
  if (elapsed >= 5000) return damage;
  const floor = Math.ceil(maxHp * .8 * (1 - Math.max(0, elapsed) / 5000));
  return Math.min(damage, Math.max(0, hp - floor));
}

function response(game, ghost) {
  if (game.braceTicks > 0) return 'G';
  const ab = game._abHit;
  const key = ab?.target === ghost && ab.skill?.key;
  return key === CLASS_TECHNIQUE_SHORTCUT ? 'T' : ['X', 'C', 'B'].includes(key) ? key : 'Z';
}

// Consider only information already visible when committing. A rival might
// be telegraphing a finisher, badly hurt, investing in a stance or braced.
function choose(me, reply, play) {
  let best = 'Z', score = -Infinity;
  for (const key of ['Z', 'X', 'C', 'T', 'B', 'G']) {
    if (me.cd[key]) continue;
    const a = play(key);
    const building = Math.min(5 - me.charge, a.gain || 0);
    const heal = Math.min(100 - me.hp, a.heal || 0);
    const threat = me.hp < 50 || reply === 'B';
    if (key === 'G' && (!threat || me.charge >= 3)) continue;
    const value = a.hit * (reply === 'G' ? .5 : 1)
      + a.block * (threat ? .95 : .42) + heal + building * 3
      + (a.mark && a.mark !== me.mark ? 4 : 0) + (a.burn || 0) + (a.expose || 0)
      - (a.recoil || 0) + (key === 'B' ? 3 : 0);
    if (value > score) { best = key; score = value; }
  }
  return best;
}

export function ghostTactics(game, ghost, card) {
  // Old or unknown cards still get a valid, predictable set of moves.
  const cls = VALID_CLASSES.has(card.cls) ? card.cls : 'swordsman';
  const style = CLASS_BY_ID[cls].style;
  const range = reach[cls] || styleRange[style];
  const profile = PROFILES[cls];
  const skills = Object.fromEntries(abilitiesFor(style, cls).map(a => [a.key, a]));
  skills.T = CLASS_TECHNIQUES[cls];
  skills.G = { id: 'arena_guard', name: 'Guard' };
  const p = game.player, start = Date.now(), power = ghost.def.maxHit;
  const interval = Math.max(2, ghost.def.attackSpeed - 2);
  let [me, foe] = createMatch(cls, VALID_CLASSES.has(game.jobClass) ? game.jobClass : 'swordsman').fighters;
  let round = 1, cast = null, motion = null, ward = 0, wardUntil = 0;
  let last = { x: ghost.x, y: ghost.y, px: p.x, py: p.y };
  const playerStep = () => Math.sign(distance(last, p) - chebyshev(last.x, last.y, last.px, last.py));

  function say(text, ticks) {
    ghost.chatText = text;
    ghost.chatTimer = ticks;
  }

  function prepare(key) {
    const move = response(game, ghost);
    const approach = Math.sign(distance(ghost, p) - distance(last, p));
    me.hp = percentage(ghost.hp, ghost.maxHp);
    foe.hp = percentage(p.hp, game.maxHp());
    foe.charge = professionPoints(game, ghost);
    return moveIntent([me, foe], [{ move: key, step: approach }, { move, step: playerStep() }], 0,
      band(distance(ghost, p)), round);
  }

  function announce() {
    const key = choose(me, response(game, ghost), prepare);
    const delay = key === 'B' ? 3 : 2;
    cast = { key, x: p.x, y: p.y, delay };
    ghost.windup = 1;
    ghost.attackCooldown = delay;
    const { name: title, id } = skills[key];
    // Let the fighting stance read throughout the existing warning. Only
    // finish() commits the release, so a stun can still stop the weapon.
    const dx = p.x - ghost.x, dy = p.y - ghost.y;
    if (dx || dy) {
      ghost.facing = { dx: Math.sign(dx), dy: dx ? 0 : Math.sign(dy) };
      ghost.noteFacing?.();
    }
    motion = { id, strike: prepare(key).hit > 0, variant: round, start: game.playMs - (game.tickAcc || 0), duration: delay * TICK_MS,
      elevation: dy / (Math.hypot(dx, dy) || 1), release: null };
    if (key === 'B') {
      ghost.telegraph = delay;
      game.bus.emit('sfx', 'ability:windup');
      game.msg(`${ghost.name} prepares ${title}. Move 2 tiles, brace or stun within 1.8s.`, 'combat');
    }
    say(key === 'B' ? title + ' · Move 2 tiles!' : title + ' · 1.2s', delay);
  }

  function finish() {
    const { key, delay } = cast;
    const evaded = distance(ghost, p) > range || (key === 'B' && distance(p, cast) >= 2);
    const interrupted = !ghost.windup;
    cast = null;
    ghost.windup = ghost.telegraph = 0;
    const recovery = Math.max(1, (ghost.slowTicks > 0 ? Math.round(interval * 1.6) : interval) - delay);
    ghost.attackCooldown = recovery + Math.max(0, ghost.attackCooldown);
    const a = prepare(key);
    // A whiff uses up the attempt and its cooldown but earns no setup.
    const action = evaded || interrupted ? { move: key, block: 0 } : a;
    me = applyMove(me, action, noBlow).next;
    if (interrupted || evaded) me.last = null;
    round++;
    // Save the previous exchange for this hit only. Advance the simulated
    // foe even on a miss, interruption or defensive turn so flags expire.
    const previous = foe;
    const reply = { move: response(game, ghost), step: playerStep(), block: 0 };
    foe = applyMove(previous, reply, noBlow).next;
    last = { x: ghost.x, y: ghost.y, px: p.x, py: p.y };
    if (interrupted || evaded) {
      motion = null;
      say(interrupted ? 'Interrupted!' : 'Missed!', 2);
      return;
    }
    motion.release = game.playMs;
    ward = Math.min(.6, Math.max(0, a.block - 2) / 30);
    wardUntil = game.tickCount + 2;
    const healed = a.heal && ghost.healCapped(ghost.maxHp * Math.min(.05, a.heal / 200));
    if (healed) game.spawnSparkle(ghost, '#91e7af', 6);
    if (a.recoil) ghost.takeDamage(Math.min(ghost.hp - 1, Math.floor(ghost.maxHp * a.recoil / 200)));
    const effect = a.label || (healed ? '+' + healed + ' HP' : ward ? 'Guard up' : me.mark);
    say(effect || profile.resource + ' ' + me.charge + '/5', 2);
    if (!a.hit) {
      game._swingToward(ghost, p);
      return;
    }
    const ultimate = key === 'B';
    if (ultimate && (cls === 'bus_captain' || cls === 'delivery_rider')) ghost.rideUntil = game.tickCount + 3;
    // World duels use normal rolls, defences and status resistance. Translate
    // PvP pressure into the next visible attack so it cannot damage the player
    // between turns, immobilise them or linger when the duel ends.
    // moveIntent already included exposure. Count it once within the same
    // six-point allowance for the combined follow-up damage.
    const pressure = Math.min(6, previous.expose + previous.burn + (previous.root ? 2 : 0) + (previous.drain || 0));
    const hit = Math.round(power * (a.hit - previous.expose + pressure) / 19);
    const cap = Math.floor(game.maxHp() * (ultimate ? .24 : .16));
    const before = p.hp;
    // The normal heavy attack path doubles maxHit.
    ghost.def.maxHit = Math.max(1, Math.floor(Math.min(hit, cap) / (ultimate ? 2 : 1)));
    try {
      game.resolveNpcAttack(ghost, { heavy: ultimate });
    } finally {
      ghost.def.maxHit = power;
    }
    if (p.hp < before && reply.move !== 'G') {
      // These effects inform only the ghost's next decision and damage roll.
      // The real hero remains free to move and suffers no lingering status.
      foe = applyMove(previous, reply, a).next;
      foe.drain = a.drain || 0;
    }
  }

  ghost.attackCooldown = 2;
  say(profile.line, 2);
  return {
    role: profile.role,
    get motion() { return motion; },
    get warning() { return cast ? ghost.chatText : ''; },
    limit(dmg) { return openingLimit(ghost.maxHp, ghost.hp, Date.now() - start, dmg); },
    direct(dmg) {
      const reduced = game.tickCount < wardUntil ? Math.max(1, Math.round(dmg * (1 - ward))) : dmg;
      return this.limit(reduced);
    },
    // Return false only to delegate the chase to normal terrain pathfinding.
    tick() {
      if (!cast && distance(ghost, p) > range) return false;
      ghost.stop();
      ghost.lastTargetTile = null;
      if (cast && !ghost.windup) {
        finish(); // Stuns also consume the interrupted skill's cooldown.
        return true;
      }
      if (ghost.attackCooldown <= 0 && !ghost.stunTicks) {
        if (cast) finish(); else announce();
      }
      return true;
    },
  };
}
