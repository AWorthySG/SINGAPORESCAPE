import { ITEMS } from '../data/items.js';
import { fieldGearId } from '../data/fieldMaterials.js';
import { OFFENCE_KEYS } from '../game/equipment.js';
import { STAT_LABELS, gearBonusText } from '../game/gear.js';

const esc = text => String(text).replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// A basic fitting can drop directly. It has a trade-off but no named find.
export function fieldworkLabel(id) {
  const item = ITEMS[id];
  if (!item?.equip) return '';
  if (item.fieldMaterial) return ITEMS[item.fieldMaterial].name;
  if (item.fieldBase) return 'Basic fitting';
  return ITEMS[fieldGearId(id)] ? 'None' : '';
}

export function fieldworkSummary(game, id) {
  const name = fieldworkLabel(id);
  if (!name) return '';
  const find = !!ITEMS[id].fieldMaterial;
  const effects = fieldworkEffects(game, id).filter(e => e.fromFind === find);
  const text = effects.map(e => gearBonusText(e.key, e.amount) + (e.active ? '' : ' (inactive)'));
  return `<span class="fw-summary">Fieldwork · ${esc(name)}${text.length ? '<br>' + esc(text.join(' · ')) : ''}</span>`;
}

// Isolate Fieldwork from quality and any upgrades bound to each design.
// baseBonuses resolves all three versions at the current signature tier.
export function fieldworkEffects(game, id) {
  const item = ITEMS[id];
  if (!item?.fieldBase) return [];
  const eq = game.equipment;
  const base = eq.baseBonuses(item.fieldBase);
  const fitted = eq.baseBonuses(id);
  const template = item.fieldTemplate ? eq.baseBonuses(item.fieldTemplate) : fitted;
  const matches = eq.styleFits(id);
  const effects = [];
  // Keep the two sources separate even if both add HP or Defence.
  for (const [from, to, fromFind] of [[base, template, false], [template, fitted, true]]) {
    for (const key of Object.keys(STAT_LABELS)) {
      const amount = Math.round(((to[key] || 0) - (from[key] || 0)) * 10) / 10;
      if (!amount) continue;
      const active = matches || (key !== 'crit' && !OFFENCE_KEYS.includes(key));
      effects.push({ key, amount, fromFind, active });
    }
  }
  return effects;
}

export function fieldworkStatus(game, id) {
  const name = fieldworkLabel(id);
  if (!name) return '';
  const item = ITEMS[id];
  const header = `<b>Current Fieldwork · ${esc(name)}</b>`;
  if (!item.fieldBase) return `<div class="fw-status fw-original">${header}</div>`;
  const effects = fieldworkEffects(game, id);
  const line = (label, values) => {
    if (!values.length) return '';
    const text = values.map(({ key, amount, active }) =>
      `<span class="fw-value${!active ? ' fw-inactive' : amount < 0 ? ' fw-loss' : ''}">${esc(gearBonusText(key, amount))}${active ? '' : ' (inactive)'}</span>`);
    return `<div class="fw-effect"><strong>${label}</strong> ${text.join(' · ')}</div>`;
  };
  return `<div class="fw-status fw-fitted">${header}`
    + (item.fieldMaterial ? line('Find bonus', effects.filter(e => e.fromFind)) : '<div>No field find attached</div>')
    + line('Base fitting', effects.filter(e => !e.fromFind))
    + (effects.some(e => !e.active) ? `<div>Use a ${esc(item.equip.style)} weapon to activate the marked bonuses.</div>` : '')
    + '</div>';
}
