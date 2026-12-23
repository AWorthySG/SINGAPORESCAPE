// One mark per foe. Only the actual cast or the first landed round in a
// volley can change it. Echoes, burns, splash and extra hands never recurse.
import { spellsFor, ELEMENTS } from '../data/magic.js';
import { ITEMS } from '../data/items.js';
import { chebyshev } from '../core/utils.js';
import { TICK_MS } from '../config.js';

export const MARK_MS = 8000;
export const REACTION_REST_MS = 3000;
const marks = new WeakMap();
export const clearElement = npc => marks.delete(npc);

const spread = { share: 0.28, splash: 0.18, colour: '#ff7738' };
const shock = { share: 0.34, stun: 2, colour: '#ffe15d' };
const chill = { share: 0.20, slow: 8, colour: '#55cee7' };
const fracture = { share: 0.22, cracks: 2, colour: '#e8a258' };
const leech = { share: 0.25, drain: 0.20, colour: '#ed6a9d' };
const burst = { share: 0.45, colour: '#cf8afa' };
const recipes = [
  ['water', 'wind', 'Monsoon squall', chill],
  ['wind', 'earth', 'Sandblast', fracture],
  ['fire', 'wind', 'Inferno', spread],
  ['fire', 'water', 'Flash steam', burst],
  ['water', 'chaos', 'Electrocution', shock],
  ['fire', 'chaos', 'Arc flash', spread],
  ['blood', 'dark', 'Blood moon', leech],
];
// For each private spellbook, the first two and last two techniques form
// distinct pairs. Read their actual ids and titles from the class data.
const spellPairs = {
  priest: [['Dawn blessing', leech], ['Sacred storm', shock]],
  zealot: [['Flame wheel', spread], ['Blood embers', leech]],
  tuition_teacher: [['Model answer', fracture], ['Field trip', spread]],
  staff_nurse: [['Cold dressing', chill], ['Recovery pulse', leech]],
  florist: [['Perfume cloud', chill], ['Full bloom', spread]],
  financial_advisor: [['Market shock', shock], ['Compound interest', burst]],
  middle_manager: [['Inbox flood', spread], ['Deadline freeze', chill]],
  kopitiam_barista: [['Double shot', burst], ['Scalding foam', spread]],
  wedding_emcee: [['Yam seng', leech], ['Standing ovation', shock]],
  bubble_tea_barista: [['Caramel crackle', fracture], ['Iced taro', chill]],
  karaoke_host: [['Feedback', shock], ['Encore chorus', spread]],
};
for (const [cls, pairs] of Object.entries(spellPairs)) {
  const spells = spellsFor(cls);
  pairs.forEach(([name, effect], i) => recipes.push([spells[2 * i].element, spells[2 * i + 1].element, name, effect]));
}
const reactions = new Map();
for (const [a, b, name, effect] of recipes) {
  for (const [first, second] of [[a, b], [b, a]]) {
    if (!reactions.has(first)) reactions.set(first, new Map());
    reactions.get(first).set(second, { name, ...effect });
  }
}

// Frost acts as water and Shock supplies lightning, the same spark a
// Chaos spell releases in a reaction. Both gun families use these effects.
const roundElements = { fire: 'fire', frost: 'water', shock: 'chaos' };
const roundNames = { fire: 'Incendiary', water: 'Frost', chaos: 'Shock' };
const seconds = ticks => Number((ticks * TICK_MS / 1000).toFixed(2));
function describe(effect) {
  const parts = [`+${Math.round(100 * effect.share)}% damage`];
  if (effect.splash) parts.push(`${Math.round(effect.splash * 100)}% to up to three more foes within 3 tiles`);
  if (effect.slow) parts.push(`slow for ${seconds(effect.slow)}s`);
  if (effect.stun) parts.push(`stun for ${seconds(effect.stun)}s`);
  if (effect.cracks) parts.push(`${effect.cracks} Shatter stacks for ${seconds(ELEMENTS.earth.shatter.ticks)}s`);
  if (effect.drain) parts.push(`heal ${effect.drain * 100}% of bonus damage, up to 4% of max life`);
  return parts.join(' · ');
}

export function reactionRecipes(cls, rounds = false) {
  const sources = rounds ? roundNames : Object.fromEntries(spellsFor(cls).map(s => [s.element, s.name]));
  return recipes.filter(([a, b]) => sources[a] && sources[b]).map(([a, b, name, effect]) => ({
    pair: [sources[a], sources[b]], name, effect: describe(effect),
  }));
}

export function reactionStatus(game, npc) {
  const mark = marks.get(npc);
  if (!mark || mark.until <= game.playMs || !npc.alive || npc.hp <= 0) return null;
  return { source: mark.source, until: mark.until, name: mark.name };
}

function show(g, foe, label, tint, burst) {
  if (g.skipPresentation || g.backgroundProgress) return;
  g.addHitsplat(foe, 0, { text: label, tint, noMerge: true });
  if (!burst || g.reduceMotion) return;
  g.spawnSparkle(foe, tint, 8);
  const centre = foe.renderCenter?.();
  if (centre) g.effects.push({ type: 'ring', color: tint, x: centre.x, y: centre.y - 8,
    r0: 6, r1: burst.splash ? 86 : 36, life: 420, maxLife: 420 });
}

function strike(g, foe, damage, tint, aoe) {
  const dealt = Math.min(foe.hp, Math.max(1, Math.round(damage)));
  foe.takeDamage(dealt);
  g.addHitsplat(foe, dealt, { tint, aoe });
  const mult = g.combatXpMult(foe);
  for (const { skill, xp } of g._styleXp(dealt)) g.skills.addXp(skill, xp * mult);
  return dealt;
}

function spreadFire(g, target, damage, tint) {
  let count = 0;
  for (const foe of g._actionNpcs(target.x, target.y, 3)) {
    if (foe === target || !foe.alive || !foe.attackable || foe.ally || foe.temporary || foe.hp <= 0 ||
        chebyshev(foe.x, foe.y, target.x, target.y) > 3 || g._aoeSpares(foe)) continue;
    strike(g, foe, damage, tint, true);
    if (!g.skipPresentation && !g.backgroundProgress && !g.reduceMotion) g.spawnSparkle(foe, tint, 5);
    if (!foe.target) foe.target = g.player;
    if (foe.hp <= 0) g.killNpc(foe);
    if (++count === 3) break;
  }
}

/** Resolve one real attack. The caller's _postAttack owns the primary kill. */
export function reactToElement(g, npc, source, damage) {
  if (!source || !(damage > 0) || !npc?.alive || npc.hp <= 0 || npc.ally || npc.arenaGhost ||
      !g.player.alive || g.arenaDuel || g.pvpScene) return;
  const round = roundElements[ITEMS[source]?.special];
  const id = round || source;
  if (!reactions.has(id)) return;
  const now = g.playMs, mark = marks.get(npc);
  if (mark?.until > now && !mark.source) return;
  const first = mark?.until > now ? mark.source : null;
  if (first === id) {
    mark.until = now + MARK_MS;
    return;
  }
  const effect = first && reactions.get(first).get(id);
  if (!effect) {
    const name = round ? roundNames[id] : ELEMENTS[id].name;
    marks.set(npc, { source: id, name, until: now + MARK_MS });
    show(g, npc, name + ' · ready', ELEMENTS[id].splat);
    return;
  }
  marks.set(npc, { source: null, name: effect.name, until: now + REACTION_REST_MS });
  show(g, npc, effect.name + '!', effect.colour, effect);
  const dealt = strike(g, npc, damage * effect.share, effect.colour, false);
  if (effect.splash) spreadFire(g, npc, damage * effect.splash, effect.colour);
  if (npc.hp > 0) {
    if (effect.slow) g._slowFoe(npc, effect.slow);
    if (effect.stun) g._stunFoe(npc, effect.stun);
    for (let i = 0; i < effect.cracks; i++) g._shatterFoe(npc, ELEMENTS.earth.shatter);
  }
  if (effect.drain && g.player.hp < g.maxHp()) {
    const heal = Math.max(1, Math.round(Math.min(g.maxHp() * .04, dealt * (npc.def?.hpScale || 1) * effect.drain)));
    g.player.hp = Math.min(g.maxHp(), g.player.hp + heal);
    g.bus.emit('hp');
  }
  return effect.name;
}
