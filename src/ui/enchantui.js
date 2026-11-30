// The enchanting table's Bind glyphs window (Enchanting, src/game/enchanting.js):
// your glyph power now, then every piece of gear you wear or carry, each with
// its sockets. An empty socket lists the glyphs in your pack that fit it; a
// filled one can be empowered, lifted out, transmuted or shattered. One card a
// piece (the gear window's row style), tap a card to open it: on a phone only
// the piece you are working on is spread out. Buttons are finger-sized.
import { getItem } from '../data/items.js';
import { itemIconSVG } from '../render/icons.js';
import { EQUIP_SLOTS } from '../game/equipment.js';
import { gearSide, socketCount, glyphLabel } from '../game/enchanting.js';
import {
  ESSENCE, SHARD, GLYPH_KINDS, GLYPH_TIERS, MAX_EMPOWER, SECOND_SOCKET_LEVEL, POWER_CAP, empowerCost, liftCost, transmuteCost,
  glyphPower, fxText, parseGlyph,
} from '../data/enchanting.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const num = (n) => n.toLocaleString('en-GB');

// ---------------- Glyphed gear everywhere else ----------------
/** A short key for the glyphs on `id` (the bag redraws a slot only when its key changes). */
export const glyphSig = (game, id) => (game.enchanting?.on(id) || []).map((g) => `${g.k}${g.t}${g.e}`).join(',');
/** A glyphed piece's soft shimmer, in its first glyph's colour, and a pip per glyph
 *  (on its icon in the bag and the gear panel); '' for a piece without. */
export function glyphMark(game, id) {
  const lines = game.enchanting?.on(id) || [];
  if (!lines.length) return '';
  return `<span class="glyph-aura k-${lines[0].k}" aria-hidden="true"></span><span class="glyph-pips" title="${esc(lines.map(glyphLabel).join(', '))}">`
    + `${lines.map((g) => `<i class="k-${g.k}"></i>`).join('')}</span>`;
}
/** The tooltip's lines for the glyphs on `id`. */
export function glyphTipHTML(game, id) {
  const lines = game.enchanting?.on(id) || [];
  // Empty sockets are mentioned once you can make a glyph (Enchanting 10), not before.
  if (!lines.length) return gearSide(id) && game.skills.level('enchanting') >= GLYPH_TIERS[0].level ? `<div class="gt-glyph" style="opacity:.7">Glyph sockets: ${socketCount(game, id)} empty</div>` : '';
  return lines.map((g) => `<div class="gt-glyph">Glyph: ${esc(glyphLabel(g))} · ${esc(fxText(g.k, glyphPower(g.t, g.e)))}</div>`).join('');
}

/** The gear the window lists: worn pieces first, then pieces in the pack (each id once). */
export function bindableGear(game) {
  const worn = [], seen = new Set();
  for (const s of EQUIP_SLOTS) {
    const id = game.equipment.get(s);
    if (id && gearSide(id) && !seen.has(id)) { seen.add(id); worn.push(id); }
  }
  const pack = [];
  for (const sl of game.inventory.slots) if (sl && !seen.has(sl.id) && gearSide(sl.id)) { seen.add(sl.id); pack.push(sl.id); }
  return { worn, pack };
}

/** The glyphs in your pack that fit `side`, best tier first: [{ id, kind, t, n }]. */
export function packGlyphs(game, side) {
  const out = [];
  for (const sl of game.inventory.slots) {
    const g = sl && parseGlyph(sl.id);
    if (g && GLYPH_KINDS[g.kind].side === side && !out.some((o) => o.id === sl.id)) out.push({ id: sl.id, ...g, n: game.inventory.count(sl.id) });
  }
  return out.sort((a, b) => b.t - a.t || a.kind.localeCompare(b.kind));
}

const btn = (label, data, { off = false, cls = '' } = {}) =>
  `<button type="button" class="gear-tab gly-btn ${cls}"${off ? ' disabled' : ''} ${Object.entries(data).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ')}>${label}</button>`;

/** One socket's row inside an open card. */
function socketHTML(game, id, i, side, confirm) {
  const en = game.enchanting, g = en.on(id)[i], shards = game.inventory.count(SHARD);
  if (!g) {
    const fits = packGlyphs(game, side);
    return `<div class="gly-socket empty"><div class="gly-socket-head">Socket ${i + 1}: <i>empty</i></div>`
      + (fits.length ? `<div class="gly-binds">${fits.map((f) => {
        const why = en.whyNot(id, f.id, i);
        return btn(`Bind ${esc(getItem(f.id).name)}${f.n > 1 ? ` (${f.n})` : ''}`, { act: 'bind', id, s: i, g: f.id }, { off: !!why, cls: `k-${f.kind}` });
      }).join('')}</div>`
        : `<div class="gear-stats">No ${side === 'offence' ? 'Ember, Frost or Storm' : 'Ward, Thorns or Renewal'} glyphs in your pack. Make one at this table.</div>`)
      + '</div>';
  }
  const K = GLYPH_KINDS[g.k], T = GLYPH_TIERS[g.t - 1];
  const ec = empowerCost(g.t, g.e), lc = liftCost(g.t), tc = transmuteCost(g.t);
  const others = Object.entries(GLYPH_KINDS).filter(([k, x]) => x.side === K.side && k !== g.k);
  const okT = shards >= tc.shards && game.inventory.count(ESSENCE) >= tc.essence;
  const upgrades = packGlyphs(game, side).filter((f) => f.t > g.t || (f.t === g.t && f.kind !== g.k));
  return `<div class="gly-socket k-${g.k}"><div class="gly-socket-head"><span class="gly-chip k-${g.k}">${esc(glyphLabel(g))}</span>`
    + ` <span class="gear-stats">${esc(fxText(g.k, glyphPower(g.t, g.e)))}</span></div>`
    + `<div class="gly-binds">`
    + (g.e < MAX_EMPOWER ? btn(`Empower +${g.e + 1}<br><span class="${shards >= ec ? '' : 'short'}">${ec} shard${ec === 1 ? '' : 's'}</span>`, { act: 'empower', id, s: i }, { off: shards < ec })
      : '<span class="gear-tag own">Fully empowered</span>')
    + btn(`Lift out<br><span class="${shards >= lc ? '' : 'short'}">${lc} shard${lc === 1 ? '' : 's'}</span>`, { act: 'lift', id, s: i }, { off: shards < lc })
    + others.map(([k, x]) => btn(`Into ${x.name}<br><span class="${okT ? '' : 'short'}">${tc.shards} shards, ${tc.essence} essence</span>`, { act: 'transmute', id, s: i, k }, { off: !okT, cls: `k-${k}` })).join('')
    + btn(confirm === `${id}:${i}` ? 'Tap again to shatter' : 'Shatter<br><span>free, glyph lost</span>', { act: 'shatter', id, s: i }, { cls: 'gly-danger' })
    + upgrades.map((f) => btn(`Bind ${esc(getItem(f.id).name)} over it`, { act: 'bind', id, s: i, g: f.id }, { off: !!en.whyNot(id, f.id, i), cls: `k-${f.kind}` })).join('')
    + `</div><div class="gear-stats gly-tier">Tier ${T.n} (Enchanting ${T.level})${g.e ? `, empowered +${g.e}` : ''}</div></div>`;
}

/** One piece's card: closed, its sockets as chips; open, each socket's row. */
function gearHTML(game, id, open, wornNow, confirm) {
  const en = game.enchanting, side = gearSide(id), n = socketCount(game, id), lines = en.on(id);
  const weapon = getItem(id).equip.slot === 'weapon';
  const chips = Array.from({ length: n }, (_, i) => (lines[i] ? `<span class="gly-chip k-${lines[i].k}">${esc(glyphLabel(lines[i]))}</span>` : '<span class="gly-chip empty">empty</span>')).join(' ');
  let html = `<div class="gear-row gly-row${wornNow ? ' is-worn' : ''}${open ? ' open' : ''}${lines.length ? ' glyphed' : ''}" data-open="${esc(id)}" role="button" tabindex="0" aria-expanded="${open}">`
    + `<span class="gear-ic gly-ic${lines.length ? ` k-${lines[0].k}` : ''}">${itemIconSVG(id, 32)}</span>`
    + `<div class="gear-info"><div class="gear-name"><b>${esc(getItem(id).name)}</b>`
    + `<span class="gear-tag ${side === 'offence' ? 'lock' : 'own'}">${side === 'offence' ? 'Offence' : 'Defence'}</span>${wornNow ? '<span class="gear-tag worn">Worn</span>' : ''}</div>`
    + `<div class="gly-chips">${chips}</div>`
    + (weapon && n < 2 ? `<div class="gear-stats">A second socket opens at Enchanting ${SECOND_SOCKET_LEVEL}.</div>` : '')
    + '</div></div>';
  if (open) html += `<div class="gly-sockets">${Array.from({ length: n }, (_, i) => socketHTML(game, id, i, side, confirm)).join('')}</div>`;
  return html;
}

/** The window's whole body (no DOM: the tests read it). `open`: the piece spread out. */
export function bindHTML(game, open = null, confirm = null) {
  const en = game.enchanting, sum = en.summary(), { worn, pack } = bindableGear(game);
  const head = `<div class="modal-hint">Glyphs stay on the item: every copy of it carries them. Weapons and jewellery take Ember, Frost and Storm; armour takes Ward, Thorns and Renewal. A kind's power stops at ${POWER_CAP}, so mix them.</div>`
    + `<div class="gly-power">${sum.length ? sum.map((s) => `<div class="gly-pow k-${s.kind}"><b>${esc(s.name)} ${Math.round(s.power * 10) / 10}${s.capped ? ' (max)' : ''}</b><span>${esc(s.text)}</span></div>`).join('')
      : '<div class="gear-stats">No glyphs at work yet. Bind one onto something you wear.</div>'}`
    + (en.charm ? `<div class="gear-stats">Charm: ${esc(getItem(en.charm.id).name)}, ${Math.ceil(en.charm.ms / 60000)} min left</div>` : '')
    + `</div><div class="gear-stats gly-purse">${num(game.inventory.count(SHARD))} arcane shards · ${num(game.inventory.count(ESSENCE))} rune essence</div>`;
  const list = (title, ids) => (ids.length ? `<h3 class="gly-h">${title}</h3><div class="gear-list">${ids.map((id) => gearHTML(game, id, open === id, title === 'Worn', confirm)).join('')}</div>` : '');
  return head + (worn.length || pack.length ? list('Worn', worn) + list('In your pack', pack) : '<div class="modal-hint">Wear or carry some gear to bind glyphs onto it.</div>');
}

export function openGlyphBinding(ui, object = null) {
  const g = ui.game;
  let open = null, confirm = null;
  const render = (body) => {
    const top = body.parentElement?.scrollTop;
    body.innerHTML = bindHTML(g, open, confirm);
    if (top != null && body.parentElement) body.parentElement.scrollTop = top;
    body.onclick = (e) => {
      const b = e.target.closest('button[data-act]');
      if (b) {
        e.stopPropagation();
        const { act, id } = b.dataset, s = Number(b.dataset.s);
        if (act === 'shatter' && confirm !== `${id}:${s}`) { confirm = `${id}:${s}`; render(body); return; }
        confirm = null;
        if (act === 'bind') g.enchanting.bind(id, b.dataset.g, s);
        else if (act === 'empower') g.enchanting.empower(id, s);
        else if (act === 'lift') g.enchanting.lift(id, s);
        else if (act === 'transmute') g.enchanting.transmute(id, s, b.dataset.k);
        else if (act === 'shatter') g.enchanting.shatter(id, s);
        render(body);
        return;
      }
      const row = e.target.closest('[data-open]');
      if (row) { open = open === row.dataset.open ? null : row.dataset.open; confirm = null; render(body); }
    };
    body.onkeydown = (e) => {
      const row = (e.key === 'Enter' || e.key === ' ') && e.target.closest?.('[data-open]');
      if (row) { e.preventDefault(); row.click(); }
    };
    // Back to the table's recipes.
    if (object) {
      const back = document.createElement('div');
      back.className = 'dialogue-options';
      const opt = document.createElement('div');
      opt.className = 'dialogue-option'; opt.textContent = 'Back to the table';
      opt.addEventListener('click', () => ui.openRecipeMenu('enchanting', object));
      back.appendChild(opt);
      body.appendChild(back);
    }
  };
  ui.openModal('Bind glyphs', render);
  ui.modal.kind = 'glyphs';
}
