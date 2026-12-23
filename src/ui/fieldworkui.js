import { requestGameFrame } from '../core/loop-controller.js';
import { FIELD_MATERIALS, FIELDWORK_COST, fieldGearId } from '../data/fieldMaterials.js';
import { fieldBonus, fieldEffect } from '../data/fieldFittings.js';
import { getItem } from '../data/items.js';
import { EQUIP_SLOTS } from '../game/equipment.js';
import { previewFieldwork, reworkGear } from '../game/fieldwork.js';
import { fieldworkAdvice, fieldworkPick } from '../game/fieldworkAdvice.js';
import { STAT_LABELS } from '../game/gear.js';
import { qualityName } from '../game/loot.js';
import { itemIconSVG } from '../render/icons.js';
import { boundGlyphsHTML, gearSlotLabel } from './gearcompareui.js';
import { openItemSourcePanel } from './skillguideui.js';

const PAGE = 6;
const esc = value => String(value).replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const label = k => STAT_LABELS[k].replace(/ %$/, '');
const number = (k, v) => (Math.round(v * 10) / 10).toLocaleString('en-GB') + (STAT_LABELS[k].endsWith('%') ? '%' : '');
const bonusText = bonus => Object.entries(bonus).map(([k, v]) => '+' + number(k, v) + ' ' + label(k)).join(' · ');

function pieces(game) {
  const eq = game.equipment, out = [], seen = new Set();
  for (const slot of EQUIP_SLOTS) {
    const id = eq.get(slot);
    if (!id) continue;
    const where = slot === 'shield' && eq.isDualWielding() ? 'Off-hand' : gearSlotLabel(slot, game.jobClass, undefined, id);
    out.push({ id, quality: eq.qualityIn(slot), slot, where });
  }
  for (const stack of game.inventory.slots) {
    if (!stack || !getItem(stack.id).equip) continue;
    const key = stack.id + '|' + (stack.q || '');
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ id: stack.id, quality: stack.q || null, slot: null, where: 'Bag' });
  }
  return out;
}

export function fieldworkChanges({ before, after }, title = 'Item bonuses') {
  const rows = [];
  for (const k of Object.keys(STAT_LABELS)) {
    const a = before[k] || 0, b = after[k] || 0, delta = Math.round((b - a) * 10) / 10;
    if (!delta) continue;
    rows.push(`<tr><th scope="row">${label(k)}</th><td>${number(k, a)}</td><td><b>${number(k, b)}</b></td>`
      + `<td><strong class="${delta > 0 ? 'fw-plus' : 'fw-minus'}">${delta > 0 ? '+' : '−'}${number(k, Math.abs(delta))}</strong></td></tr>`);
  }
  if (!rows.length) return '';
  return `<div class="fw-grid"><table><caption>${title}</caption><thead><tr><th>Stat</th><th>Before</th><th>After</th><th>Change</th></tr></thead>`
    + `<tbody>${rows.join('')}</tbody></table></div>`;
}

function gainText(before, after) {
  if (before <= 0) return 'New bonus';
  const gain = (after / before - 1) * 100;
  if (!gain) return 'No change';
  const value = Math.abs(gain);
  return (gain > 0 ? '+' : '−') + (value < .01 ? '&lt;0.01' : value.toLocaleString('en-GB', { maximumFractionDigits: 2 })) + '%';
}

function adviceHTML(game, piece, advice, selected) {
  if (advice.unavailable) return `<p>Cannot wear this piece yet · ${esc(advice.unavailable)}</p>`;
  const { current, purpose, foe, className, requirement } = advice;
  const bag = game.inventory, item = getItem(piece.id);
  const stats = game.equipment.baseBonuses(fieldGearId(item.fieldBase || item.id));
  const context = purpose === 'bosses' ? 'Bosses' : purpose === 'packs' ? 'Monster packs' : 'Mixed fights';
  function card(side, title, metric) {
    const { best, ready, free } = fieldworkPick(advice, side, bag);
    const pick = best[side] > free[side] ? best : free;
    const keep = pick === current, find = pick.material;
    const name = keep ? 'Keep current' : find ? getItem(find).name : 'Restore original';
    const label = keep ? (find ? getItem(find).name + ' fitted' : 'No stronger fitting') :
      find ? bonusText(fieldBonus(find, stats)) : 'Free to restore';
    const supply = find && !keep ? ` · ${bag.count(find)}/${FIELDWORK_COST} in bag` : '';
    const gain = keep ? 'Best as is' : gainText(current[side], pick[side]);
    const alternative = ready || (pick !== best && best !== current ? best :
      pick === best && free !== current && !bag.has(find, FIELDWORK_COST) ? free : null);
    const mode = ready ? 'In bag' : alternative === free ? 'Free' : 'Top find';
    const extra = alternative ? `<button type="button" class="fw-alt" data-recommend="${alternative.material || ''}" aria-pressed="${selected === alternative.material}">`
      + `<small>${mode} · ${gainText(current[side], alternative[side])}</small>${alternative.material ? esc(getItem(alternative.material).name) : 'Restore original'}</button>` : '';
    return `<div class="fw-side fw-${side}"><button type="button" class="fw-pick"`
      + (keep ? ' disabled' : ` data-recommend="${find || ''}" aria-pressed="${selected === find}"`) + '>'
      + `<span class="fw-purpose">${title}<b>${gain}</b></span>`
      + `<span class="fw-name">${itemIconSVG(find || piece.id, 34)}<b>${esc(name)}</b></span>`
      + `<small>${esc(label)}</small><small>${metric}${supply}</small></button>${extra}</div>`;
  }
  return `<div class="fw-heading"><span><b>Recommended for ${esc(className || 'Adventurer')}</b><br><small>${context} · Tap to preview</small></span><button type="button" data-refresh>Refresh</button></div>`
    + (requirement ? `<p>Preview only · Requires ${esc(requirement)} to equip.</p>` : '')
    + `<div class="fw-picks">${card('offence', 'Offence', 'Attack damage')}${card('defence', 'Defence', 'Effective HP')}</div>`
    + '<details><summary>How are these picks ranked?</summary>'
    + `<p>We compare this piece as it is now with every fitting in the same slot. Offence estimates sustained attack damage. Defence weighs HP, protection and the chance of being hit by ${esc(foe)}. Lifesteal breaks defensive ties.</p>`
    + '<p>Tap a find to preview it. Only confirming spends finds. Refresh after your stats or target change.</p></details>';
}

// Browse by effect even when a player doesn't yet have a matching pair.
function chooseFind(ui, body, piece, selected, done) {
  const g = ui.game, bag = g.inventory, current = getItem(piece.id);
  const template = fieldGearId(current.fieldBase || piece.id);
  const base = g.equipment.baseBonuses(template);
  const choices = FIELD_MATERIALS.map(f => ({ ...f, count: bag.count(f.id), bonus: bonusText(fieldBonus(f.id, base)) }))
    .sort((a, b) => Number(b.count >= FIELDWORK_COST) - Number(a.count >= FIELDWORK_COST) || b.count - a.count || a.name.localeCompare(b.name));
  let page = 0;
  body.innerHTML = `<div class="fw-view"><div class="fw-controls"><input type="search" placeholder="Find a material or stat" aria-label="Find a material or stat">`
    + '<label><input type="checkbox"> Ready only</label></div>'
    + '<div class="fw-choices"></div><div class="fw-pages"><button type="button" data-prev>Previous</button>'
    + '<span role="status"></span><button type="button" data-next>Next</button></div>'
    + '<button type="button" data-cancel>Back to preview</button></div>';
  const search = body.querySelector('[type="search"]'), ready = body.querySelector('[type="checkbox"]');
  const list = body.querySelector('.fw-choices'), prev = body.querySelector('[data-prev]'), next = body.querySelector('[data-next]');
  const draw = () => {
    const term = search.value.trim().toLowerCase();
    const filtered = choices.filter(f => (!ready.checked || f.count >= FIELDWORK_COST)
      && (f.name + ' ' + f.bonus + ' ' + fieldEffect(f.id).label + ' ' + getItem(f.source).name).toLowerCase().includes(term));
    const start = page * PAGE;
    list.innerHTML = filtered.slice(start, start + PAGE).map(f =>
      `<button type="button" data-find="${f.id}" aria-pressed="${selected === f.id}"${f.id === current.fieldMaterial ? ' disabled' : ''}>`
      + itemIconSVG(f.id, 40) + `<span><b>${esc(f.name)}</b><span>${f.bonus}</span>`
      + `<small>${f.id === current.fieldMaterial ? 'Already fitted' : f.count + ' in bag · need ' + FIELDWORK_COST}</small></span></button>`).join('')
      || '<p>No matching finds. Try another stat or clear Ready only.</p>';
    prev.disabled = !page;
    next.disabled = start + PAGE >= filtered.length;
    body.querySelector('.fw-pages span').textContent = filtered.length ? `${start + 1}–${Math.min(filtered.length, start + PAGE)} of ${filtered.length}` : '0 finds';
  };
  search.oninput = ready.onchange = () => { page = 0; draw(); };
  prev.onclick = () => { page--; draw(); };
  next.onclick = () => { page++; draw(); };
  list.onclick = event => {
    const button = event.target.closest('button[data-find]');
    if (button && !button.disabled) done(button.dataset.find);
  };
  body.querySelector('[data-cancel]').onclick = () => done(selected);
  draw();
  body.scrollTop = 0;
}

export function openFieldwork(ui, id = null, quality = null, slot = null, initialFind) {
  const g = ui.game, bag = g.inventory;
  const options = pieces(g);
  let piece = id ? options.find(p => p.id === id && p.quality === quality && p.slot === slot)
    : options.find(p => p.slot === 'weapon') || options[0];
  let material = initialFind;
  ui.openModal('Fieldwork', body => {
    if (!piece) {
      body.innerHTML = '<p class="modal-hint">Choose a piece of gear you are wearing or carrying. It needs to be in your bag or equipped.</p>';
      return;
    }
    const opening = ui.modal;
    let advice, advicePiece, version = 0;
    const draw = (notice = '') => {
      const { id, quality, slot } = piece, item = getItem(id);
      if (material === undefined || (material === null && !item.fieldBase) || material === item.fieldMaterial) {
        material = item.fieldBase ? null : FIELD_MATERIALS.find(f => bag.has(f.id, FIELDWORK_COST))?.id
          || FIELD_MATERIALS.find(f => bag.count(f.id))?.id || FIELD_MATERIALS[0].id;
      }
      const plan = previewFieldwork(g, id, quality, material, slot);
      if (!plan) {
        body.innerHTML = '<p role="status">This piece has moved. Reopen Fieldwork to choose your gear again.</p>';
        return;
      }
      const restore = !material, count = restore ? 0 : bag.count(material);
      const gear = options.map((p, i) => `<option value="${i}"${piece === p ? ' selected' : ''}>${esc(p.where)} · ${esc(qualityName(p.id, p.quality))}</option>`).join('');
      const target = restore ? 'Original fitting' : getItem(material).name;
      const detail = restore ? 'Free to restore · spent finds stay used' : bonusText(plan.bonus);
      const cost = restore ? '' : `<small>${count} in bag · uses ${plan.cost}</small>`;
      const action = restore ? 'Restore original' : item.fieldBase ? 'Replace fitting' : 'Rework gear';
      const changes = fieldworkChanges(plan) || '<p>No change in item stats.</p>';
      const off = plan.otherHand ? fieldworkChanges(plan.otherHand, 'Off-hand bonuses') : '';
      const oldGlyphs = boundGlyphsHTML(g.enchanting?.on(id)), newGlyphs = boundGlyphsHTML(g.enchanting?.on(plan.output));
      const glyphs = oldGlyphs || newGlyphs
        ? `<div><b>Glyphs before</b> ${oldGlyphs || 'None'}<br><b>Glyphs after</b> ${newGlyphs || 'None'}</div>` : '';
      const style = g.equipment.styleFits(id) ? '' :
        `<p role="status">This accessory needs a ${esc(item.equip.style)} weapon for its offensive percentage bonuses to apply.</p>`;
      body.innerHTML = `<div class="fw-view"><label class="field-form">Equipment<select class="fw-piece">${gear}</select></label>`
        + '<section class="fw-advice" aria-label="Recommended fittings" aria-live="polite" aria-busy="true"><p>Comparing offensive and defensive fittings…</p></section>'
        + `<div class="fw-result">${itemIconSVG(plan.output, 54)}<span><b>${esc(qualityName(plan.output, quality))}</b>`
        + `<span>${slot ? 'Stays equipped' : 'Stays in your bag'} · Quality kept</span></span></div>`
        + `<button type="button" class="fw-find">${itemIconSVG(material || id, 42)}<span><b>${esc(target)}</b><span>${detail}</span>${cost}</span>`
        + `<strong>${restore ? 'Choose find' : 'Change'}</strong></button>`
        + (item.fieldBase && !restore ? '<button type="button" data-restore>Preview free restoration</button>' : '')
        + `<div aria-live="polite">${changes}${off}</div>${style}${glyphs}`
        + '<p>Refinements, enchantments and glyphs stay with each fitting. Changing or removing a fitting replaces its bonuses. Spent finds are never refunded.</p>'
        + (notice ? `<p role="status">${esc(notice)}</p>` : '')
        + (!plan.ready ? `<p role="status">You need ${plan.cost - count} more × ${esc(target)} in your bag.</p>` : '')
        + '<div class="fw-actions">' + (restore ? '' : '<button type="button" data-source>Where to get</button>')
        + `<button type="button" class="fieldwork-go"${plan.ready ? '' : ' disabled'}>${action}${restore ? '' : ' · Use ' + plan.cost}</button></div></div>`;
      const choose = body.querySelector('.fw-piece');
      const panel = body.querySelector('.fw-advice');
      if (piece !== advicePiece || notice) {
        advicePiece = piece;
        const run = ++version;
        advice = fieldworkAdvice(g, piece, () => new Promise(resolve => {
          requestGameFrame(() => resolve(run === version && ui.modal === opening));
        }));
      }
      advice.then(result => {
        if (!result || ui.modal !== opening || !panel.isConnected) return;
        panel.innerHTML = adviceHTML(g, piece, result, material);
        panel.setAttribute('aria-busy', 'false');
        panel.onclick = event => {
          const button = event.target.closest('button');
          if (!button || button.disabled) return;
          if (button.hasAttribute('data-refresh')) {
            advicePiece = null;
            draw();
            return;
          }
          material = button.dataset.recommend || null;
          draw();
          body.querySelector('.fw-find')?.focus({ preventScroll: true });
          body.querySelector('.fw-result')?.scrollIntoView({ block: 'start' });
        };
      }).catch(() => {
        panel.setAttribute('aria-busy', 'false');
        panel.textContent = 'Recommendations are unavailable. You can still compare finds below.';
      });
      choose.onchange = () => {
        piece = options[Number(choose.value)];
        draw();
        body.querySelector('.fw-piece').focus({ preventScroll: true });
      };
      body.querySelector('.fw-find').onclick = () => chooseFind(ui, body, piece, material, find => {
        material = find;
        draw();
        body.scrollTop = 0;
        body.querySelector('.fw-find')?.focus({ preventScroll: true });
      });
      const undo = body.querySelector('[data-restore]');
      if (undo) undo.onclick = () => { material = null; draw(); };
      const source = body.querySelector('[data-source]');
      if (source) source.onclick = () => openItemSourcePanel(ui, material, {
        backLabel: 'Fieldwork', onBack: () => openFieldwork(ui, id, quality, slot, material),
      });
      const go = body.querySelector('.fieldwork-go');
      go.onclick = () => {
        // A running fight can change mastery or the other hand while the
        // window is open. Never spend materials against a stale comparison.
        const current = previewFieldwork(g, id, quality, material, slot);
        if (!current?.ready || JSON.stringify(current) !== JSON.stringify(plan)) {
          draw('Your gear or supplies changed. Review the updated preview.');
          return;
        }
        go.disabled = true;
        if (!reworkGear(g, id, quality, material, slot)) return draw('Your gear or supplies changed.');
        g.bus.emit('sfx', 'interact:equip');
        ui.closeModal();
      };
    };
    draw();
  });
}
