// The enchanting table's Bind glyphs window (Enchanting, src/game/enchanting.js):
// your glyph power now, then every piece of gear you wear or carry, each with
// its sockets. An empty socket lists the glyphs in your pack that fit it; a
// filled one can be empowered, lifted out, transmuted or shattered. One card a
// piece (the gear window's row style), tap a card to open it: on a phone only
// the piece you are working on is spread out. Buttons are finger-sized.
import { menuModel } from './modelViewer.js';
import { getItem } from '../data/items.js';
import { itemIconSVG } from '../render/icons.js';
import { EQUIP_SLOTS } from '../game/equipment.js';
import { gearSide, socketCount, glyphLabel } from '../game/enchanting.js';
import { glyphRecommendations } from '../game/glyphAdvice.js';
import { glyphAdviceHTML, glyphEffectHTML } from './glyphguide.js';
import {
  ESSENCE, SHARD, GLYPH_KINDS, GLYPH_TIERS, MAX_EMPOWER, SECOND_SOCKET_LEVEL, POWER_CAP, empowerCost, liftCost, transmuteCost,
  fxText, parseGlyph, glyphId, glyphDetails,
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
  return lines.map((g) => `<div class="gt-glyph"><b>Glyph · ${esc(glyphLabel(g))}</b>${glyphEffectHTML(g)}</div>`).join('');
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

/** Preview a bind, empowerment or transmutation. On worn gear show the
 *  resulting total too when stacking, capping or sharing the chance budget. */
function optionHTML(game, label, data, g, worn, { cost = '', off = false, tag = '' } = {}) {
  const d = glyphDetails(g);
  let total = '';
  if (worn) {
    const p = game.enchanting.previewPower(data.id, data.s, g);
    const after = fxText(g.k, p[g.k], p._chance[g.k]);
    if (d.effect !== after) total = `<span class="gly-result">Total after · ${esc(after)}</span>`;
    if (p[g.k] === game.enchanting.power()[g.k]) tag = 'No power gain';
  }
  const title = `<span class="gly-option-title">${esc(label)}${tag ? ` <em>${esc(tag)}</em>` : ''}</span>`;
  return btn(`<span class="glyph-gem" aria-hidden="true">${itemIconSVG(glyphId(g.k, g.t), 30)}</span>`
    + `<span class="gly-option-text">${title}<span>${esc(d.effect)}</span>${total}`
    + (cost ? `<span class="gly-cost${off ? ' short' : ''}">${esc(cost)}</span>` : '') + '</span>',
  data, { off, cls: `gly-option k-${g.k}${tag === 'Best in pack' ? ' gly-best' : ''}` });
}

/** One socket's row inside an open card. */
function socketHTML(game, id, i, side, confirm, worn, pick) {
  const en = game.enchanting, g = en.on(id)[i], shards = game.inventory.count(SHARD);
  const ready = pick?.ready || pick;
  const preferred = ready?.gear === id && ready?.socket === i && !ready.keep ? ready.binding : null;
  const best = f => f.kind === preferred?.k && f.t === preferred?.t;
  const fits = packGlyphs(game, side).filter(f => !g || f.t > g.t || (f.t === g.t && f.kind !== g.k))
    .sort((a, b) => Number(best(b)) - Number(best(a)));
  const binds = fits.map(f => {
    const why = en.whyNot(id, f.id, i);
    const binding = { k: f.kind, t: f.t, e: g?.k === f.kind ? g.e : 0 };
    const label = `Bind ${getItem(f.id).name}${g ? ' over it' : ''}${f.n > 1 ? ` (×${f.n})` : ''}`;
    return optionHTML(game, label, { act: 'bind', id, s: i, g: f.id }, binding, worn,
      { off: !!why, cost: why || (binding.e ? `Keeps +${binding.e}` : ''), tag: best(f) ? 'Best in pack' : '' });
  }).join('');
  const start = `<div class="gly-socket${g ? ` k-${g.k}` : ' empty'}" tabindex="-1" data-socket="${i}">`;
  if (!g) {
    return start + `<div class="gly-socket-head">Socket ${i + 1} · Empty</div>`
      + (binds ? `<div class="gly-options">${binds}</div>`
        : `<div class="gear-stats">No ${side === 'offence' ? 'offensive' : 'defensive'} glyphs in your pack. Make one at this table.</div>`)
      + '</div>';
  }
  const ec = empowerCost(g.t, g.e), lc = liftCost(g.t), tc = transmuteCost(g.t);
  const others = Object.entries(GLYPH_KINDS).filter(([k, x]) => x.side === side && k !== g.k);
  const okT = shards >= tc.shards && game.inventory.count(ESSENCE) >= tc.essence;
  const price = n => `${n} shard${n === 1 ? '' : 's'}`;
  const transmute = others.map(([k, x]) => optionHTML(game, `Into ${x.name}`, { act: 'transmute', id, s: i, k },
    { ...g, k }, worn, { cost: `${price(tc.shards)} · ${tc.essence} essence`, off: !okT })).join('');
  return start + `<div class="gly-socket-head">Socket ${i + 1} · ${esc(glyphLabel(g))}</div>`
    + glyphEffectHTML(g)
    + (g.e < MAX_EMPOWER ? `<div class="gly-options">` + optionHTML(game, `Empower +${g.e + 1}`,
      { act: 'empower', id, s: i }, { ...g, e: g.e + 1 }, worn, { cost: price(ec), off: shards < ec }) + '</div>'
      : '<span class="gear-tag own">Fully empowered</span>')
    + (binds ? `<div class="gly-tier gear-stats">Binding over a glyph replaces it.</div><div class="gly-options">${binds}</div>` : '')
    + `<details class="gly-transmute"><summary>Transmute · Keep tier and empowerment</summary><div class="gly-options">${transmute}</div></details>`
    + '<div class="gly-binds">'
    + btn(`Lift out<br><span>${price(lc)}${g.e ? ' · loses empowerment' : ''}</span>`, { act: 'lift', id, s: i }, { off: shards < lc })
    + btn(confirm === `${id}:${i}` ? 'Tap again to shatter' : 'Shatter<br><span>Free · glyph lost</span>', { act: 'shatter', id, s: i }, { cls: 'gly-danger' })
    + '</div></div>';
}

/** Closed gear still shows every effect. Expanded gear shows it by its controls. */
function gearHTML(game, id, open, wornNow, confirm, picks) {
  const side = gearSide(id), n = socketCount(game, id), lines = game.enchanting.on(id);
  const weapon = getItem(id).equip.slot === 'weapon';
  const chips = Array.from({ length: n }, (_, i) => {
    const g = lines[i];
    if (!g) return '<span class="gly-chip empty">Empty</span>';
    return `<span class="gly-bound"><span class="gly-chip k-${g.k}">${esc(glyphLabel(g))}</span> ${esc(glyphDetails(g).effect)}</span>`;
  }).join('');
  let html = `<div class="gear-row gly-row${wornNow ? ' is-worn' : ''}${open ? ' open' : ''}${lines.length ? ' glyphed' : ''}" data-open="${esc(id)}" role="button" tabindex="0" aria-expanded="${open}">`
    + `<span class="gear-ic gly-ic${lines.length ? ` k-${lines[0].k}` : ''}">${itemIconSVG(id, 32)}</span>`
    + `<div class="gear-info"><div class="gear-name"><b>${esc(getItem(id).name)}</b>`
    + `<span class="gear-tag ${side === 'offence' ? 'lock' : 'own'}">${side === 'offence' ? 'Offence' : 'Defence'}</span>${wornNow ? '<span class="gear-tag worn">Worn</span>' : ''}</div>`
    + (open ? '' : `<div class="gly-chips">${chips}</div>`)
    + (weapon && n < 2 ? `<div class="gear-stats">A second socket opens at Enchanting ${SECOND_SOCKET_LEVEL}.</div>` : '')
    + '</div></div>';
  if (open) html += `<div class="gly-sockets">${Array.from({ length: n }, (_, i) => socketHTML(game, id, i, side, confirm, wornNow, picks?.[side])).join('')}</div>`;
  return html;
}

export function bindHTML(game, open = null, confirm = null) {
  const en = game.enchanting, sum = en.summary(), { worn, pack } = bindableGear(game);
  const picks = glyphRecommendations(game);
  const head = glyphAdviceHTML(game, 'bind', picks)
    + `<div class="modal-hint">All copies of an item share their glyphs. Each kind stacks up to ${POWER_CAP} power. Gear upgrades can carry glyphs over.</div>`
    + (sum.length ? '<h3 class="gly-h">Active effects · Worn gear and charms</h3>' : '')
    + `<div class="gly-power">${sum.length ? sum.map(s => `<div class="gly-pow k-${s.kind}"><b>${esc(s.name)} · ${Math.round(s.power * 10) / 10} / ${POWER_CAP} power${s.capped ? ' (max)' : ''}</b><span>${esc(s.text)}</span></div>`).join('')
      : '<div class="gear-stats">No active glyphs yet. Bind one to something you wear.</div>'}`
    + (en.charm ? `<div class="gear-stats">${esc(getItem(en.charm.id).name)} · ${Math.ceil(en.charm.ms / 60000)} min left</div>` : '')
    + `</div><div class="gear-stats gly-purse">${num(game.inventory.count(SHARD))} arcane shards · ${num(game.inventory.count(ESSENCE))} rune essence</div>`;
  const list = (title, ids) => (ids.length ? `<h3 class="gly-h">${title}</h3><div class="gear-list gly-list">${ids.map(id => gearHTML(game, id, open === id, title === 'Worn', confirm, picks)).join('')}</div>` : '');
  return head + (worn.length || pack.length ? list('Worn', worn) + list('In your pack', pack) : '<div class="modal-hint">Wear or carry some gear to bind glyphs onto it.</div>');
}

function showSockets(panel,game,id) {
  if(!id||!game.camera?.view3d?.portrait)return;
  const head=panel.querySelector('.gly-row[data-open="'+id+'"]');
  const worn=game.enchanting.on(id);
  const forms={},captions={},modes=[];
  worn.forEach((g,i)=>{
    if(!g)return;
    const key=String(i);
    modes.push([key,'Socket '+(i+1)]);
    forms[key]={kind:g.k,t:g.t,e:g.e};
    captions[key]=glyphLabel(g)+' · '+glyphDetails(g).effect;
  });
  if(!head||!modes.length)return;
  const mode=modes[0][0];
  menuModel(head,game,{type:'binding',name:glyphLabel(worn[Number(mode)]),forms,captions,mode,
    modes:modes.length>1?modes:null},{angle:-.184,tilt:.11,caption:captions[mode]});
}

export function openGlyphBinding(ui, object = null) {
  const g = ui.game;
  let open = null, confirm = null;
  const render = (body) => {
    const top = body.scrollTop;
    // This modal body is shared with other windows that also use data-act.
    const panel = document.createElement('div');
    panel.innerHTML = bindHTML(g, open, confirm);
    body.replaceChildren(panel);
    showSockets(panel,g,open);
    panel.onclick = (e) => {
      const jump = e.target.closest('[data-jump-gear]');
      if (jump) {
        open = jump.dataset.jumpGear;
        confirm = null;
        render(body);
        const socket = body.querySelector(`[data-socket="${jump.dataset.jumpSocket}"]`);
        socket?.focus({ preventScroll: true });
        socket?.scrollIntoView({ block: 'start' });
        return;
      }
      const b = e.target.closest('.gly-btn[data-act]');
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
      const row = e.target.closest('.gly-row[data-open]');
      if (row) {
        open = open === row.dataset.open ? null : row.dataset.open;
        confirm = null;
        render(body);
        body.querySelector(`[data-open="${row.dataset.open}"]`)?.focus({ preventScroll: true });
      }
    };
    panel.onkeydown = (e) => {
      const row = (e.key === 'Enter' || e.key === ' ') && e.target.closest?.('.gly-row[data-open]');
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
    body.scrollTop = top;
  };
  ui.openModal('Bind glyphs', render);
  ui.modal.kind = 'glyphs';
}
