// Shared by the server, the practice opponent and the move picker. There
// is deliberately no world, account, clock, loadout or RNG in this module.
// Both sides act against a snapshot. Swapping seats cannot change priority.
import { profiles as classic } from './classic.js';
import { profiles as island } from './island.js';
import { profiles as city } from './city.js';

export const MAX_ROUNDS = 12;
export const MAX_CHARGE = 5;
export const MAX_HP = 100;
export const MOVE_KEYS = ['Z', 'X', 'C', 'T', 'B', 'G'];
const COOLDOWNS = { Z: 0, X: 1, C: 1, T: 2, B: 3, G: 1 };
const guard = {
  text: 'Block 23 and gain 1 charge. Prevent new burns, exposure, roots and drains, even through pierce.',
  play: { block: 23, gain: 1 },
};
export const PROFILES = Object.fromEntries(Object.entries({ ...classic, ...island, ...city })
  .map(([id, kit]) => [id, { ...kit, G: guard }]));
export const VALID_CLASSES = new Set(Object.keys(PROFILES));
const mountedKeys = MOVE_KEYS.filter(key => key !== 'B');
export const moveKeysFor = cls => PROFILES[cls].B.passive ? mountedKeys : MOVE_KEYS;

function fighter(cls) {
  if (!VALID_CLASSES.has(cls)) throw new RangeError('Unknown Arena class');
  return { cls, hp: MAX_HP, charge: 0, cd: PROFILES[cls].B.passive ? {} : { B: 2 },
    last: null, lastStep: null, mark: null, burn: 0, expose: 0, root: false };
}

export function createMatch(a, b) {
  return { round: 1, range: 2, fighters: [fighter(a), fighter(b)], winner: null, log: [] };
}

export function legal(state, seat, choice, legacyRides = false) {
  if (state.winner !== null || (seat !== 0 && seat !== 1) || !choice) return false;
  const f = state.fighters[seat];
  const keys = legacyRides ? MOVE_KEYS : moveKeysFor(f.cls);
  return keys.includes(choice.move) && !(f.cd[choice.move] > 0) &&
    (choice.step === 0 || (!f.root && (choice.step === -1 || choice.step === 1)));
}

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
const spacing = n => clamp(n, 1, 3);
const amount = (value, cap) => clamp(Math.round(value || 0), 0, cap);

function intent(fighters, choices, i, range, round, legacyRides = false) {
  const me = fighters[i], foe = fighters[1 - i];
  const { move, step } = choices[i];
  const { move: reply, step: theirStep } = choices[1 - i];
  const kit = PROFILES[me.cls], skill = kit[move];
  const play = legacyRides && skill.legacy ? skill.legacy : skill.play;
  if (!play) throw new RangeError('Passive skills cannot be played');
  const context = { me, foe, range, round, step, theirStep, reply, move };
  const action = typeof play === 'function' ? play(context) : play;
  const effect = !legacyRides && kit.B.passive ? kit.B.passive(context, action) : action;
  const hit = amount(effect.hit, 35);
  return {
    ...effect, move, step, hit: hit + (hit ? foe.expose : 0),
    block: amount(effect.block, 35) + (step === 0 ? 2 : 0),
    pierce: amount(effect.pierce, hit),
  };
}

function update(fighter, attack, incoming) {
  // Pierce recovers damage that would actually have been stopped, up to
  // the incoming hit. It never increases damage against an unguarded foe.
  const blocked = Math.max(0, Math.min(attack.block, incoming.hit) - incoming.pierce);
  const damage = incoming.hit - blocked;
  const affected = damage > 0 && attack.move !== 'G';
  const recoil = amount(attack.recoil, 25);
  const beforeHeal = fighter.hp - damage - fighter.burn - recoil;
  const healed = Math.min(amount(attack.heal, 12), MAX_HP - beforeHeal);
  const cd = {};
  for (const key of moveKeysFor(fighter.cls)) {
    const left = key === attack.move ? COOLDOWNS[key] : (fighter.cd[key] || 0) - 1;
    cd[key] = Math.max(0, left - (attack.refresh === key ? 1 : 0));
  }
  const spent = amount(attack.spend, fighter.charge);
  const total = Math.min(MAX_CHARGE, fighter.charge - spent + amount(attack.gain, MAX_CHARGE));
  const next = {
    cls: fighter.cls, last: attack.move, lastStep: attack.step, hp: Math.max(0, beforeHeal + healed), cd,
    charge: Math.max(0, total - (affected ? amount(incoming.drain, 1) : 0)),
    mark: attack.mark === undefined ? fighter.mark : attack.mark,
    root: affected && !fighter.root && !!incoming.root,
    burn: affected ? amount(incoming.burn, 12) : 0,
    expose: affected ? amount(incoming.expose, 12) : 0,
  };
  return { next, damage, side: {
    move: attack.move, step: attack.step, blocked, healed, burn: fighter.burn, recoil, label: attack.label || '',
  } };
}

export function resolveRound(state, choices, legacyRides = false) {
  if (!Array.isArray(choices) || choices.length !== 2 || !legal(state, 0, choices[0], legacyRides) || !legal(state, 1, choices[1], legacyRides)) {
    throw new RangeError('That Arena choice is unavailable');
  }
  const { fighters, round } = state;
  const range = spacing(state.range + choices[0].step + choices[1].step);
  const effects = fighters.map((_, i) => intent(fighters, choices, i, range, round, legacyRides));
  const results = fighters.map((f, i) => update(f, effects[i], effects[1 - i]));
  const sides = results.map(({ side }, i) => ({ ...side, damage: results[1 - i].damage }));
  const next = results.map(r => r.next);
  const [a, b] = next;
  let winner = null;
  if (!a.hp || !b.hp || round === MAX_ROUNDS) winner = a.hp === b.hp ? -1 : a.hp > b.hp ? 0 : 1;
  return {
    round: round + 1, range: spacing(range + (effects[0].shift || 0) + (effects[1].shift || 0)),
    fighters: next, winner, log: [...state.log, { round, range, sides }],
  };
}

// Ghost duels adapt the same intent to the existing in-world NPC combat.
export { intent as moveIntent, update as applyMove };
