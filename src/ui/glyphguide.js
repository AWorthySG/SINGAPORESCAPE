// Shared by the skill guide, item cards, enchanting table and gear comparisons.
// All effect copy is visible on touch screens, including on disabled choices.
import { getItem } from '../data/items.js';
import { CHARM_MS, glyphDetails, GLYPH_TIERS } from '../data/enchanting.js';
import { glyphLabel } from '../game/enchanting.js';
import { glyphRecommendations } from '../game/glyphAdvice.js';
import { itemIconSVG } from '../render/icons.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sideName = side => side === 'offence' ? 'Offence' : 'Defence';
const fits = side => side === 'offence' ? 'weapons, gloves, rings or amulets' : 'armour, shields, boots or capes';

function effectLine(d) {
  return `<span class="glyph-effect k-${d.kind}"><span class="glyph-side">${sideName(d.side)}${d.charm ? ` · ${CHARM_MS / 60000} min` : ''}</span> ${esc(d.effect)}</span>`;
}

/** A loose item id or bound { k, t, e } record. */
export function glyphEffectHTML(id) {
  const d = glyphDetails(id);
  return d ? effectLine(d) : '';
}

export function glyphUsageHTML(id) {
  const d = glyphDetails(id);
  if (!d) return '';
  const help = d.charm ? `Snap for tier ${GLYPH_TIERS[d.tier - 1].n} power. Replaces your active charm.`
    : `Bind to ${fits(d.side)} at an enchanting table.`;
  return `<span class="glyph-usage">${effectLine(d)}<span class="glyph-help">${help} Enchanting ${d.level}.</span></span>`;
}

function pickHTML(pick, view) {
  if (!pick) return '';
  const { id, binding, gear, side, socket, old } = pick;
  const target = gear ? `${getItem(gear).name} · Socket ${socket + 1}` : `Fits ${fits(side)}`;
  const change = old ? ` · Replaces ${glyphLabel(old)}` : '';
  const action = view === 'bind' ? (gear && `data-jump-gear="${esc(gear)}" data-jump-socket="${socket}"`)
    : view === 'table' ? `data-jump-recipe="${id}"` : `data-item="${id}"`;
  const label = view === 'bind' ? 'View socket' : view === 'table' ? 'View recipe' : 'View details';
  const open = action ? `<button type="button" class="glyph-pick" data-side="${side}" ${action}>` : `<div class="glyph-pick" data-side="${side}">`;
  return open + `<span class="glyph-pick-top"><span class="glyph-side">${sideName(side)}</span><span class="glyph-stock">${esc(pick.source)}</span></span>`
    + `<span class="glyph-pick-body k-${binding.k}"><span class="glyph-gem" aria-hidden="true">${itemIconSVG(id, 36)}</span>`
    + `<span><strong>${esc(glyphLabel(binding))}</strong><span class="glyph-benefit">${esc(glyphDetails(binding).effect)}</span></span></span>`
    + `<span class="glyph-why">${esc(pick.reason)}</span><span class="glyph-destination">${esc(target + change)}</span>`
    + (action ? `<span class="glyph-link">${label} <span aria-hidden="true">›</span></span></button>` : '</div>');
}

// A stronger craftable glyph may be several recipes away. Give a separate
// route to the best improvement already in the pack, even on another piece.
function packOption(pick) {
  const ready = pick?.ready;
  if (!ready?.gear) return '';
  return `<button type="button" class="glyph-from-pack" data-jump-gear="${esc(ready.gear)}" data-jump-socket="${ready.socket}">`
    + `<b>Best in pack · ${esc(glyphLabel(ready.binding))} ›</b> ${esc(glyphDetails(ready.binding).effect)}</button>`;
}

/** A single calculation per window, also reused for the in-pack highlights. */
export function glyphAdviceHTML(game, view = 'guide', picks = glyphRecommendations(game)) {
  if (!picks?.offence && !picks?.defence) return '';
  return `<div class="glyph-advice"><div class="glyph-advice-title"><strong>Recommended glyphs</strong><span>Based on your stats</span></div>`
    + `<div class="glyph-picks">${pickHTML(picks.offence, view)}${pickHTML(picks.defence, view)}`
    + (view === 'bind' ? packOption(picks.offence) + packOption(picks.defence) : '') + '</div></div>';
}
