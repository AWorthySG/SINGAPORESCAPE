import { menuItemModel } from './itemModel.js';
import { requestGameFrame } from '../core/loop-controller.js';
import { FIELD_MATERIALS, FIELDWORK_COST, fieldGearId } from '../data/fieldMaterials.js';
import { fieldBonus, fieldEffect } from '../data/fieldFittings.js';
import { getItem } from '../data/items.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { EQUIP_SLOTS } from '../game/equipment.js';
import { previewFieldwork, reworkGear } from '../game/fieldwork.js';
import { fieldworkAdvice, fieldworkPick } from '../game/fieldworkAdvice.js';
import { fieldGatherOptions, fieldGatherPlan, startFieldGather } from '../game/fieldGather.js';
import { STAT_LABELS, gearBonusText, gearStatValue } from '../game/gear.js';
import { qualityName } from '../game/loot.js';
import { itemIconSVG } from '../render/icons.js';
import { boundGlyphsHTML, gearSlotLabel } from './gearcompareui.js';
import { fieldworkLabel, fieldworkStatus } from './fieldworkStatus.js';
import { openItemSourcePanel } from './skillguideui.js';

const PAGE = 6;
const esc = value => String(value).replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const bonusText = bonus => Object.entries(bonus).map(([k, v]) => gearBonusText(k, v)).join(' · ');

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
    rows.push(`<tr><th scope="row">${STAT_LABELS[k]}</th><td>${gearStatValue(k, a)}</td><td><b>${gearStatValue(k, b)}</b></td>`
      + `<td><strong class="${delta > 0 ? 'fw-plus' : 'fw-minus'}">${gearStatValue(k, delta, true)}</strong></td></tr>`);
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
    const hint = !keep && find && !bag.has(find, FIELDWORK_COST) ? '<span class="fw-where">Find &amp; gather →</span>' : '';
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
      + `<small>${esc(label)}</small><small>${metric}${supply}</small>${hint}</button>${extra}</div>`;
  }
  return `<div class="fw-heading"><span><b>Recommended for ${esc(className || 'Adventurer')}</b><br><small>${context} · Tap to preview</small></span><button type="button" data-refresh>Refresh</button></div>`
    + (requirement ? `<p>Preview only · Requires ${esc(requirement)} to equip.</p>` : '')
    + `<div class="fw-picks">${card('offence', 'Offence', 'Attack damage')}${card('defence', 'Defence', 'Effective HP')}</div>`
    + '<details><summary>How are these picks ranked?</summary>'
    + `<p>We compare this piece as it is now with every fitting in the same slot. Offence estimates sustained attack damage. Defence weighs HP, protection and the chance of being hit by ${esc(foe)}. Lifesteal breaks defensive ties.</p>`
    + '<p>Tap a missing find for locations and Auto Gather. Only confirming a rework spends finds. Refresh after your stats or target change.</p></details>';
}

function openFindTrip(ui, piece, material, preferred) {
  const game = ui.game, find = FIELD_MATERIALS.find(f => f.id === material);
  const preview = () => openFieldwork(ui, piece.id, piece.quality, piece.slot, material);
  const returnTask = {
    label: 'Return to Fieldwork', detail: find.name,
    resume(done, current) { if (current()) { done(); preview(); } },
  };
  ui.openModal('Find & gather', body => {
    const options = fieldGatherOptions(game, material);
    const zone = spot => spot && game.world.zoneAt(spot.x, spot.y)?.name;
    const draw = (selected, notice = '') => {
      const option = options.find(o => o.key === selected) || options[0];
      const { missing, spot, reason, waiting } = fieldGatherPlan(game, material, option);
      const count = game.inventory.count(material);
      const location = zone(spot) || 'Map location';
      const choices = options.map(o => {
        const place = zone(o.spot);
        const text = [o.name, place, o.reason ? 'Unavailable' : ''].filter(Boolean).join(' · ');
        return `<option value="${esc(o.key)}"${option === o ? ' selected' : ''}>${esc(text)}</option>`;
      }).join('');
      const odds = option?.chance ? (option.chance * 100).toLocaleString('en-GB', { maximumSignificantDigits: 3 }) + '% per eligible harvest' : '';
      const method = option ? [SKILL_BY_ID[option.skill]?.name, 'Lv ' + option.level, odds].filter(Boolean).join(' · ') : '';
      const back = () => openFindTrip(ui, piece, material, option?.key);
      body.innerHTML = '<div class="fw-view fw-trip">'
        + `<div class="fw-result">${itemIconSVG(material, 54)}<span><b>${esc(find.name)}</b><span>${count} of ${FIELDWORK_COST} in bag · ${missing ? missing + ' more needed' : 'Ready'}</span></span></div>`
        + `<p>For ${esc(qualityName(piece.id, piece.quality))}</p>`
        + (options.length > 1 ? `<label>Gathering source<select class="fw-spot">${choices}</select></label>` : '')
        + `<div class="fw-place"><div>${itemIconSVG(find.source, 44)}<span>Collect alongside <b>${esc(getItem(find.source).name)}</b></span></div>`
        + (option ? `<b>${esc(option.name)}</b><span>${esc(method)}</span>` : '')
        + (spot ? `<button type="button" data-map>Map · ${esc(location)} (${spot.x}, ${spot.y})</button>` : '')
        + (option?.note && option.note !== reason ? `<p>${esc(option.note)}</p>` : '')
        + (waiting || option?.waiting ? '<p>Auto Gather will wait for this source to be ready.</p>' : '') + '</div>'
        + (notice || reason ? `<p role="status">${esc(notice || reason)}</p>` : '')
        + (option?.skill === 'fishing' ? '<button type="button" data-rig>Choose fishing tackle</button>' : '')
        + (missing ? `<p>Stops when you have ${FIELDWORK_COST} × ${esc(find.name)} in your bag. Normal gathering costs and travel fares apply. Your equipment stays unchanged.</p>` : '')
        + '<div class="fw-actions"><button type="button" data-preview>Preview fitting</button>'
        + (missing ? `<button type="button" class="fieldwork-go"${reason ? ' disabled' : ''}>Auto Gather ${missing} more</button>` : '')
        + '</div></div>';
      const select = body.querySelector('.fw-spot');
      if (select) select.onchange = () => {
        draw(select.value);
        body.querySelector('.fw-spot').focus({ preventScroll: true });
      };
      const map = body.querySelector('[data-map]');
      if (map) map.onclick = () => ui.openWorldMap({ x: spot.x, y: spot.y, label: option.name }, { back, returnTask });
      const tackle = body.querySelector('[data-rig]');
      if (tackle) tackle.onclick = () => ui.openFishingTackle(null, { back, siteId: option.key, targetId: find.source });
      body.querySelector('[data-preview]').onclick = preview;
      const go = body.querySelector('.fieldwork-go');
      if (go) go.onclick = () => {
        go.disabled = true;
        const issue = startFieldGather(game, material, option.key);
        if (issue) { draw(option.key, issue); return; }
        ui.closeModal();
        ui.setSourceReturn(returnTask);
      };
    };
    draw(preferred);
  }, { back: preview, backLabel: 'Fieldwork' });
}

// Browse by effect even when a player doesn't yet have a matching pair.
function chooseFind(ui, body, piece, selected, done) {
  const g = ui.game, bag = g.inventory, current = getItem(piece.id);
  const template = fieldGearId(current.fieldBase || piece.id);
  const base = g.equipment.baseBonuses(template);
  const choices = FIELD_MATERIALS.map(f => ({ ...f, count: bag.count(f.id), bonus: bonusText(fieldBonus(f.id, base)) }))
    .sort((a, b) => Number(b.count >= FIELDWORK_COST) - Number(a.count >= FIELDWORK_COST) || b.count - a.count || a.name.localeCompare(b.name));
  let page = 0;
  body.innerHTML = `<div class="fw-view"><b>Current Fieldwork · ${esc(fieldworkLabel(piece.id))}</b>`
    + `<p>Choose a find to preview its effect on ${esc(qualityName(piece.id, piece.quality))}. Fitting it costs ${FIELDWORK_COST} of the same find.</p>`
    + '<div class="fw-controls"><input type="search" placeholder="Find a material or stat" aria-label="Find a material or stat">'
    + '<label><input type="checkbox"> Ready only</label></div>'
    + '<div class="fw-choices"></div><div class="fw-pages"><button type="button" data-prev>Previous</button>'
    + '<span role="status"></span><button type="button" data-next>Next</button></div>'
    + '<button type="button" data-cancel>Back to Fieldwork</button></div>';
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

function currentHTML(game, piece) {
  const item = getItem(piece.id);
  const hint = item.fieldBase
    ? 'These changes are relative to the original item, before upgrades. A new fitting replaces this one. Restoring is free, but spent finds are never refunded.'
    : `Gather ${FIELDWORK_COST} of the same field find to rework this item. A fitting can raise some stats and lower others.`;
  return `<section class="fw-current" aria-label="Current Fieldwork">`
    + `<div class="fw-equipped">${itemIconSVG(item.fieldMaterial || piece.id, 48)}${fieldworkStatus(game, piece.id)}</div>`
    + `<p>${hint}</p></section>`;
}

function previewHTML(g, piece, material, plan) {
  const { id, quality, slot } = piece, item = getItem(id);
  const restore = material === null, count = restore ? 0 : g.inventory.count(material);
  const target = restore ? 'Original gear' : getItem(material).name;
  const detail = restore ? 'No Fieldwork bonuses · Free to restore' : bonusText(plan.bonus);
  const cost = restore ? '' : `<small>${count} in bag · Uses ${plan.cost}</small>`;
  const action = restore ? 'Confirm restoration' : item.fieldBase ? 'Replace fitting' : 'Apply fitting';
  const changes = fieldworkChanges(plan) || '<p>No change in item stats.</p>';
  const off = plan.otherHand ? fieldworkChanges(plan.otherHand, 'Off-hand bonuses') : '';
  const oldGlyphs = boundGlyphsHTML(g.enchanting?.on(id)), newGlyphs = boundGlyphsHTML(g.enchanting?.on(plan.output));
  const glyphs = oldGlyphs || newGlyphs
    ? `<div><b>Glyphs before</b> ${oldGlyphs || 'None'}<br><b>Glyphs after</b> ${newGlyphs || 'None'}</div>` : '';
  const style = g.equipment.styleFits(id) ? '' :
    `<p role="status">This accessory needs a ${esc(item.equip.style)} weapon for its offensive percentage bonuses to apply.</p>`;
  return `<section class="fw-preview" aria-label="Preview only"><div class="fw-preview-heading"><b>Preview only</b><button type="button" data-clear>Cancel preview</button></div>`
    + `<div class="fw-result">${itemIconSVG(plan.output, 48)}<span><b>${esc(qualityName(plan.output, quality))}</b>`
    + `<span>${slot ? 'Stays equipped' : 'Stays in your bag'} · Quality kept</span></span></div>`
    + `<button type="button" class="fw-find">${itemIconSVG(material || plan.output, 42)}<span><b>${esc(target)}</b><span>${detail}</span>${cost}</span>`
    + '<strong>Change</strong></button>'
    + `<div aria-live="polite">${changes}${off}</div>${style}${glyphs}`
    + '<p>Each fitting keeps its own refinements, enchantments and glyphs. Check the item totals and glyphs before confirming.</p>'
    + (!plan.ready ? `<p role="status">You need ${plan.cost - count} more × ${esc(target)} in your bag.</p>` : '')
    + '<div class="fw-actions">' + (restore ? '' : `<button type="button" data-source>${plan.ready ? 'Where to get' : 'Find &amp; gather'}</button>`)
    + `<button type="button" class="fieldwork-go"${plan.ready ? '' : ' disabled'}>${action}${restore ? '' : ' · Use ' + plan.cost}</button></div></section>`;
}

function onBench(body,game,id,plan,material,slot) {
  if(!game.camera?.view3d?.itemType)return;
  const current=getItem(id);
  const proposed=plan?.output;
  const find=plan?material:current.fieldMaterial;
  const modes=[['worn','Current']];
  const captions={worn:current.name};
  if(proposed){
    modes.push(['proposed','Preview']);
    captions.proposed=getItem(proposed).name;
  }
  if(find&&game.camera.view3d.itemType(find)){
    modes.push(['find','Field find']);
    captions.find=getItem(find).name;
  }
  const mode=proposed?'proposed':'worn';
  menuItemModel(body.querySelector('.fw-current'),game,proposed||id,{
    caption:captions[mode],subject:{mode,slot,worn:id,find,captions,modes:modes.length>1?modes:null},
  });
}

export function openFieldwork(ui, id = null, quality = null, slot = null, initialFind) {
  const g = ui.game, bag = g.inventory;
  let options = pieces(g);
  let piece = id ? options.find(p => p.id === id && p.quality === quality && p.slot === slot)
    : options.find(p => p.slot === 'weapon') || options[0];
  // undefined is inspection, null is an explicit restore preview. Opening
  // from a field find is the only entry point that preselects a material.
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
      if (material === item.fieldMaterial || (material === null && !item.fieldBase)) material = undefined;
      const plan = material === undefined ? null : previewFieldwork(g, id, quality, material, slot);
      const owned = slot ? g.equipment.get(slot) === id && g.equipment.qualityIn(slot) === quality : bag.countQ(id, quality);
      if (!owned || (material !== undefined && !plan)) {
        body.innerHTML = '<p role="status">This piece has moved. Reopen Fieldwork to choose your gear again.</p>';
        return;
      }
      const gear = options.map((p, i) => `<option value="${i}"${piece === p ? ' selected' : ''}>${esc(p.where)} · ${esc(qualityName(p.id, p.quality))}</option>`).join('');
      body.innerHTML = `<div class="fw-view"><label class="field-form">Equipment<select class="fw-piece">${gear}</select></label>`
        + (notice ? `<p role="status">${esc(notice)}</p>` : '')
        + currentHTML(g, piece)
        + (plan ? previewHTML(g, piece, material, plan) : '<div class="fw-actions"><button type="button" class="fw-find">Browse field finds</button>'
          + (item.fieldBase ? '<button type="button" data-restore>Preview restoration</button>' : '') + '</div>'
          + '<p>Pick a find below or browse all finds. Nothing changes until you confirm.</p>')
        + '<section class="fw-advice" aria-label="Recommended fittings" aria-live="polite" aria-busy="true"><p>Comparing offensive and defensive fittings…</p></section></div>';
      onBench(body,g,id,plan,material,slot);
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
          if (material && !bag.has(material, FIELDWORK_COST)) {
            openFindTrip(ui, piece, material);
            return;
          }
          draw();
          body.querySelector('.fw-find')?.focus({ preventScroll: true });
          body.scrollTop = 0;
        };
      }).catch(() => {
        panel.setAttribute('aria-busy', 'false');
        panel.textContent = 'Recommendations are unavailable. You can still browse and compare finds.';
      });
      choose.onchange = () => {
        piece = options[Number(choose.value)];
        material = initialFind;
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
      if (!plan) return;
      body.querySelector('[data-clear]').onclick = () => {
        material = undefined;
        draw();
        body.scrollTop = 0;
        body.querySelector('.fw-find').focus({ preventScroll: true });
      };
      const source = body.querySelector('[data-source]');
      if (source) source.onclick = () => !bag.has(material, FIELDWORK_COST)
        ? openFindTrip(ui, piece, material) : openItemSourcePanel(ui, material, {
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
        options = pieces(g);
        piece = options.find(p => p.id === plan.output && p.quality === quality && p.slot === slot);
        if (!piece) { ui.closeModal(); return; }
        const message = material ? `${getItem(material).name} fitted. Used ${plan.cost} finds.` : 'Original gear restored.';
        material = undefined;
        initialFind = undefined;
        draw(message);
        body.scrollTop = 0;
        body.querySelector('.fw-piece').focus({ preventScroll: true });
      };
    };
    draw();
  });
}
