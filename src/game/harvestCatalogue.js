import { APIARY_BY_HONEY, JELLY_CHANCE, PROPOLIS_CHANCE, WAX_EXTRA } from '../data/beekeeping.js';
import { FIELD_BY_HARVEST, FIELD_FIND_CHANCE } from '../data/fieldMaterials.js';
import { getItem } from '../data/items.js';
import { FARMS, TREAT_BONUS } from '../data/kampongkeeping.js';
import { KEIKI_CHANCE, ORCHID_BY_ID, ORCHID_BY_ITEM, POT_SHARE } from '../data/orchids.js';
import { recipeActionXp, recipesFor } from './skillguide.js';
import { xpText } from './skillset.js';
import { unlockFxAt } from './skillunlocks.js';

const farmsByProduce = new Map(FARMS.map(farm => [farm.produce, farm]));
const percent = chance => `${Math.round(chance * 1000) / 10}%`;
const yieldText = ({ qty, max }) => max > qty ? `${qty}–${max}` : String(qty);

// Crops, honey and livestock pay per unit, including any extra yield.
// Orchids pay once per cut regardless of how many sprays the player gets.
function harvestEntry(game, recipe) {
  const { kind, label, level, output, skill } = recipe;
  const { id } = output;
  const entry = { id, level, recipe, source: label };
  const xp = recipeActionXp(game, recipe);
  const qty = yieldText(output);
  if (kind === 'cross') {
    const parents = ORCHID_BY_ITEM[id].parents.map(key => ORCHID_BY_ID[key].name);
    return { ...entry, xp, unit: 'per cross', source: parents.join(' × '), note: `${qty} seedlings per cross` };
  }
  if (kind === 'orchid') {
    const orchid = ORCHID_BY_ITEM[id];
    const registration = orchid.hybrid && !game?.orchids?.registry?.[orchid.id] ? ' · First cut also earns registry XP and coins' : '';
    return { ...entry, xp: xp * (1 - POT_SHARE), unit: 'per cut',
      note: `${xpText(xp * POT_SHARE)} XP to pot · ${qty} sprays before bonuses${registration}` };
  }
  const harvest = recipeActionXp(game, { skill, xp: recipe.harvestXp });
  if (kind === 'hive') {
    return { ...entry, xp: harvest, unit: 'per honey jar', source: APIARY_BY_HONEY[id].name,
      note: `${xpText(xp)} XP to stock · ${qty} jars before bonuses` };
  }
  if (kind === 'pen') {
    const treat = getItem(farmsByProduce.get(id).treat).name;
    return { ...entry, xp: harvest, unit: 'per item collected',
      note: `${xpText(xp)} XP to feed · ${qty} before bonuses · ${treat} adds ${TREAT_BONUS}` };
  }
  return { ...entry, xp: harvest, unit: 'per crop', source: `${label} patch`,
    note: `${xpText(xp)} XP to plant · ${qty} crops before bonuses` };
}

/** One row per output and source. Bonus rows inherit their source's XP and
 * unit so an incidental item never implies a second XP award. */
export function harvestEntries(game, skill) {
  if (!['farming', 'beekeeping', 'kampong_keeping', 'orchids'].includes(skill)) return [];
  const rows = [];
  const keiki = skill === 'orchids'
    ? KEIKI_CHANCE + (unlockFxAt(skill, game?.skills?.level?.(skill) || 1).keiki || 0) : 0;
  for (const recipe of recipesFor(skill)) {
    if (!['farm', 'hive', 'pen', 'orchid', 'cross'].includes(recipe.kind)) continue;
    const entry = harvestEntry(game, recipe);
    rows.push(entry);
    if (recipe.kind === 'cross') continue;

    const bonus = (id, note) => rows.push({ ...entry, id, note, bonus: true });
    const field = (id, note) => {
      const find = FIELD_BY_HARVEST[id];
      if (find) bonus(find.id, note);
    };
    field(entry.id, `Field find with ${getItem(entry.id).name}`);
    if (recipe.kind === 'farm') {
      bonus(recipe.inputs[0].id, '25% chance to save a seed at harvest');
    } else if (recipe.kind === 'hive') {
      bonus('beeswax', `One per harvest · ${percent(WAX_EXTRA)} chance of a second`);
      field('beeswax', `${percent(FIELD_FIND_CHANCE)} chance per harvest with beeswax`);
      for (const [id, chance] of [['propolis', PROPOLIS_CHANCE], ['royal_jelly', JELLY_CHANCE]]) {
        bonus(id, `${percent(chance)} chance per harvest`);
        field(id, `Field find with ${getItem(id).name} · ${percent(chance)} chance per harvest`);
      }
    } else if (recipe.kind === 'pen') {
      const { extra } = farmsByProduce.get(entry.id);
      if (extra) {
        bonus(extra.id, `${percent(extra.chance)} chance to collect two`);
        field(extra.id, `Field find with ${getItem(extra.id).name} · ${percent(extra.chance)} chance per collection`);
      }
    } else if (recipe.kind === 'orchid') {
      bonus(recipe.inputs[0].id, `${percent(keiki)} chance of a seedling after cutting`);
    }
  }
  return rows;
}
