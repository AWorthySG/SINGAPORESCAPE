import { ITEMS } from '../data/items.js';
import { OBJECTS } from '../data/objects.js';
import { PORT_BY_NODE } from '../data/portResources.js';
import { PARTS, DISASSEMBLE } from '../data/tinkering.js';
import { harvestEntries } from './harvestCatalogue.js';
import { extraFinds } from './extraFinds.js';
import {
  GATHER_SKILLS, MAKE_SKILLS, TOOL_NAMES, gatherSources, gatherXpUnit,
  recipeActionXp, recipeKindTitle, recipesFor, recipeXpUnit,
} from './skillguide.js';
import { GEM_XP } from './skilling.js';
import { xpText } from './skillset.js';
import { actionXp } from './xprate.js';

// Fishing has its own species/rig catalogue. A songbird is trained, never collected.
export const hasResourceCatalogue = skill => skill !== 'fishing' && skill !== 'songbirds'
  && (GATHER_SKILLS.includes(skill) || MAKE_SKILLS.includes(skill));

// A gem from a regular rock has its own award. A gem rock instead pays
// the normal swing XP. Field finds from either roll never pay extra.
export function nodeReward(game, node, give, xp = actionXp(game, node)) {
  if (give.gemShare) {
    return { xp: game?.skills?.xpAtLevel?.('mining', GEM_XP, 'resource') ?? GEM_XP,
      unit: 'for the first bonus gem', bonus: true, extra: true };
  }
  const secondary = node.skill === 'hunter' && node.gives[0] !== give;
  return { xp, unit: node.tracking ? 'per find' : gatherXpUnit[node.skill] || 'each', bonus: !!give.rare || secondary };
}

function nodeEntries(game, node) {
  const xp = actionXp(game, node);
  const { level, skill } = node;
  const source = node.spot || node.name;
  const night = OBJECTS[node.key]?.night && game?.isNight?.();
  const baited = skill === 'hunter' && game?.inventory?.count?.('hunter_bait') > 0;
  return node.gives.map(give => {
    const { id, min = 1, max = min } = give;
    const quantity = max > 1 ? `${min === max ? max : `${min}–${max}`} × ${ITEMS[id].name}` : '';
    const note = [node.tracking && OBJECTS[node.key].examine, quantity,
      give.offer ? 'Share with neighbours'
        : night ? 'Night bonus included' : node.note,
      baited && 'Hunter bait included'].filter(Boolean).join(' · ');
    return { id, level, node, source, note, ...(give.offer ? { offerChance: give.chance } : {}), ...nodeReward(game, node, give, xp) };
  });
}

function productEntry(game, recipe) {
  const { level, output: { id, qty } } = recipe;
  const fire = recipe.kind === 'burn';
  const source = fire ? recipe.label : recipeKindTitle(recipe.kind);
  const note = fire ? `${xpText(recipeActionXp(game, recipe, { tending: true }))} XP to tend a fire`
    : recipe.note;
  return { id, level, recipe, xp: recipeActionXp(game, recipe), source, note,
    unit: qty > 1 ? `per batch of ${qty}` : recipeXpUnit(recipe) };
}

/** One card per distinct item, including the methods that award it alongside
 * another item. Keep XP, level, artwork and source paired when filtering. */
export function resourceCatalogue(game, skill) {
  if (!hasResourceCatalogue(skill)) return [];
  const items = new Map();
  const add = method => {
    const { id, level } = method;
    if (!items.has(id)) items.set(id, { id, level, name: ITEMS[id].name, methods: [] });
    const item = items.get(id);
    item.level = Math.min(item.level, level);
    item.methods.push(method);
  };
  for (const node of gatherSources()) {
    if (node.skill === skill) nodeEntries(game, node).forEach(add);
  }
  harvestEntries(game, skill).forEach(add);
  extraFinds(game, skill).forEach(add);
  if (skill === 'archaeology' || (MAKE_SKILLS.includes(skill) && skill !== 'orchids')) {
    for (const recipe of recipesFor(skill)) {
      if (recipe.output) add(productEntry(game, recipe));
    }
  }
  if (skill === 'tinkering') {
    const sources = ['Dismantle gear', 'Dismantle high-grade gear', 'Dismantle boss gear'];
    PARTS.forEach((id, i) => add({ id, level: 1, source: sources[i],
      xp: recipeActionXp(game, { skill, xp: DISASSEMBLE.xpPerWorth }), unit: 'per point of gear worth',
      note: 'One award for all parts from the same piece of gear.' }));
  }
  return [...items.values()].sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));
}

export function methodKeywords(method) {
  const { node, recipe, source } = method;
  const port = PORT_BY_NODE[node?.key];
  return [source, node?.name, port?.country, port?.location, TOOL_NAMES[node?.tool || recipe?.tool],
    ...(recipe?.inputs || []).map(input => ITEMS[input.id]?.name)].join(' ').toLowerCase();
}
