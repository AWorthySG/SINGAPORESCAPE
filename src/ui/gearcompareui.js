import { getItem } from '../data/items.js';
import { carrySummary } from '../game/carry.js';
import { canCompareGear, gearComparison } from '../game/gearcomparison.js';
import { canDualPair, isTackleBox } from '../game/equipment.js';
import { gearBySlot, tierOf } from '../game/gear.js';
import { qualityName } from '../game/loot.js';
import { itemIconSVG, lazyIcon } from '../render/icons.js';
import { signatureAbilitiesHTML } from './signatureui.js';
import { gearMarker } from '../game/gearmark.js';
import { gearMarkIcon } from './gearmarkui.js';

const SLOT_NAMES = {
  head: 'Head', cape: 'Cape', amulet: 'Amulet', weapon: 'Main hand', body: 'Body',
  shield: 'Off-hand', legs: 'Legs', hands: 'Hands', feet: 'Feet', ring: 'Ring',
};

/** Name the off-hand slot for the gear the class carries there. */
export function gearSlotLabel(slot, classId, fallback = SLOT_NAMES[slot], itemId = null) {
  if (slot !== 'shield') return fallback;
  if (classId === 'fisher' || isTackleBox(itemId)) return 'Tackle box';
  return classId === 'corsair' ? 'Off-hand' : fallback;
}

/** Rank tackle boxes and other off-hand gear within their own progression. */
export function displayGearTier(id) {
  if (getItem(id).equip?.slot !== 'shield') return tierOf(id);
  const isBox = isTackleBox(id);
  const list = gearBySlot().shield.filter((piece) => isTackleBox(piece) === isBox);
  return { rank: list.indexOf(id) + 1, of: list.length };
}

const number = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 2 });
const statValue = (n, unit) => n == null ? '—' : `${number.format(n)}${unit}`;
const esc = (value) => String(value).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function gearCompareButtonHTML(id) {
  if (!canCompareGear(id)) return '';
  return `<button type="button" class="gc-trigger" data-gear-compare="${esc(id)}" aria-label="Compare ${esc(getItem(id).name)}">Compare</button>`;
}

export function gearCompareButton(ui, id, source) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'gc-trigger';
  button.dataset.gearCompare = id;
  button.textContent = 'Compare';
  button.setAttribute('aria-label', `Compare ${getItem(id).name}`);
  button.onclick = () => openGearComparison(ui, id, { source, trigger: button });
  return button;
}

function gearCard(label, id, q, suffix = '') {
  const art = id ? `<span class="item-plate-art">${lazyIcon(itemIconSVG(id, 42))}</span>` : '';
  return `<div class="gc-piece item-plate">${art}<div class="item-plate-copy"><span class="gc-piece-label">${label}</span>
    <strong class="item-plate-title">${id ? esc(qualityName(id, q)) : 'Empty slot'}</strong>${suffix ? `<small>${suffix}</small>` : ''}</div></div>`;
}

/** The pack slot holding this copy (id and quality), or -1. */
function packIndex(game, id, q) {
  return game.inventory.slots.findIndex((s) => s && s.id === id && (s.q || null) === (q || null));
}

/** Put the compared copy on, in the hand the comparison is about. */
function equipFromComparison(game, data) {
  const i = packIndex(game, data.id, data.quality);
  if (i < 0) return false;
  const main = game.equipment.get('weapon');
  if (getItem(data.id).equip.slot === 'weapon' && canDualPair(data.id, main, game.jobClass)) game.equipItem(i, { offhand: data.slot === 'shield' });
  else game.equipItem(i);
  return true;
}

/** Relative damage per second, with both loadouts using base gear only. */
export function damageHTML(dmg) {
  if (!dmg || dmg.change == null) return '';
  const pct = dmg.change * 100, a = Math.abs(pct);
  if (a < 0.05) return '<p class="gc-dps">Damage with base stats: about the same</p>';
  const text = `${pct > 0 ? '+' : '−'}${a >= 10 ? a.toFixed(0) : a.toFixed(1)}%`;
  return `<p class="gc-dps ${pct > 0 ? 'gc-gain' : 'gc-loss'}">Damage with base stats: <b>${text}</b> per second</p>`;
}

function detailsHTML(data, source) {
  const { slot, quality, worn, wornQuality, checks, carry, stowed, ready, stats } = data;
  const suffix = source === 'boss' ? 'Plain drop preview' : data.twoHanded ? 'Two-handed' : '';
  const items = `<div class="gc-items">${gearCard('Equipped', worn, wornQuality)}${gearCard('Compared item', data.id, quality, suffix)}</div>`;
  const status = `<p class="gc-status ${ready ? 'gc-met' : 'gc-locked'}">${ready ? 'Equip requirements met' : 'Equip requirements unmet'}</p>`;
  const blockers = checks.filter(({ met }) => !met);
  const needed = blockers.length ? `<ul class="gc-blockers">${blockers.map(({ label, detail }) =>
    `<li>${esc(label)}${detail ? ` <small>(${esc(detail)})</small>` : ''}</li>`).join('')}</ul>` : '';
  const change = ({ delta, unit }) => `${delta > 0 ? '+' : '−'}${statValue(Math.abs(delta), unit)}`;
  const gain = ({ delta, lowerIsBetter }) => lowerIsBetter ? delta < 0 : delta > 0;
  const changes = stats.filter(({ delta }) => delta)
    .sort((a, b) => Math.abs(b.delta) / Math.max(1, Math.abs(b.from), Math.abs(b.to))
      - Math.abs(a.delta) / Math.max(1, Math.abs(a.from), Math.abs(a.to)));
  const highlights = [changes.find(gain), changes.find((stat) => !gain(stat))].filter(Boolean);
  const summary = highlights.length ? `<ul class="gc-highlights" aria-label="Base stat highlights">${highlights.map((stat) =>
    `<li class="${gain(stat) ? 'gc-gain' : 'gc-loss'}"><b>${change(stat)}</b> ${esc(stat.label)}</li>`).join('')}</ul>` : '';
  const notes = [
    stowed ? `Equipping stows ${getItem(stowed).name} from your off-hand` : '',
    data.style && !data.styleFits ? `Offensive bonuses need the ${data.style} fighting style` : '',
    ...data.gainedSets.map((name) => `Completes ${name} set`),
    ...data.lostSets.map((name) => `Removes ${name} set bonus`),
  ].filter(Boolean);
  const carried = carrySummary(carry);
  const secondary = [
    data.twoHanded && source === 'boss' ? 'Two-handed weapon' : '',
    data.style && data.styleFits ? `${data.style[0].toUpperCase() + data.style.slice(1)} accessory` : '',
    carried && `Carries over ${carried}`,
    data.glyphs?.next.length ? `${carry?.glyphs ? 'Glyphs after equipping' : 'Glyphs on it'}: ${data.glyphs.next.join(', ')}` : '',
    data.glyphs?.worn.length ? `Currently equipped glyphs: ${data.glyphs.worn.join(', ')}` : '',
  ].filter(Boolean);
  const notesHTML = (lines) => lines.length ? `<ul class="gc-notes">${lines.map((note) => `<li>${esc(note)}</li>`).join('')}</ul>` : '';
  const requirements = checks.length ? `<section class="gc-req"><h3>Equip requirements</h3><ul>${checks.map(({ label, detail, met }) =>
    `<li><span><b>${esc(label)}</b>${detail ? `<small>${esc(detail)}</small>` : ''}</span><b class="${met ? 'gc-met' : 'gc-locked'}">${met ? 'Met' : 'Unmet'}</b></li>`).join('')}</ul></section>` : '';
  const rows = stats.map((stat) => {
    const { label, unit, from, to, delta } = stat;
    const tone = delta ? gain(stat) ? 'gc-gain' : 'gc-loss' : '';
    const value = delta == null ? '—' : delta === 0 ? '0' : change(stat);
    return `<tr><th scope="row">${esc(label)}</th><td>${statValue(from, unit)}</td><td>${statValue(to, unit)}</td><td class="${tone}">${value}</td></tr>`;
  }).join('');
  const table = rows ? `<table class="gc-stats"><caption class="gc-caption">Base stats · ${SLOT_NAMES[slot]}</caption>
    <thead><tr><th scope="col">Stat</th><th scope="col">Worn</th><th scope="col">New</th><th scope="col">Change</th></tr></thead><tbody>${rows}</tbody></table>`
    : '<p class="gc-empty">This slot has no stat bonuses to compare.</p>';
  return items + status + needed + damageHTML(data.damage) + summary + notesHTML(notes)
    + `<details class="gc-more"><summary>All base stats and effects</summary>${table}${signatureAbilitiesHTML(getItem(data.id))}
      ${requirements}${notesHTML(secondary)}</details>`;
}

export function openGearComparison(ui, id, { quality = null, source = '', trigger = null } = {}) {
  if (!canCompareGear(id)) return false;
  // Keep the page and selection when returning from a shop, recipe or loot list.
  const origin = trigger && ui.modal;
  const body = ui.el.modalBody;
  const scroll = origin ? body.scrollTop : 0;
  const controls = () => [...body.querySelectorAll('[data-gear-compare]')];
  const originalIndex = origin ? controls().indexOf(trigger) : -1;
  const returnToOrigin = () => {
    ui.openModal(origin.title, origin.render, { locked: origin.locked, back: origin.back, backLabel: origin.backLabel });
    Object.assign(ui.modal, origin);
    body.scrollTop = scroll;
    const buttons = controls();
    const next = buttons[originalIndex]?.dataset.gearCompare === id ? buttons[originalIndex]
      : buttons.find((b) => b.dataset.gearCompare === id);
    next?.focus({ preventScroll: true });
  };

  let wantedSlot = null;
  ui.openModal('Compare gear', (body) => {
    const root = document.createElement('div');
    root.className = 'gc-view';
    const picker = document.createElement('div');
    picker.className = 'gc-slots';
    picker.setAttribute('role', 'group');
    picker.setAttribute('aria-label', 'Compare in slot');
    const details = document.createElement('div');
    details.className = 'gc-details';
    root.append(picker, details);
    body.replaceChildren(root);
    const slotLabel = (slot) => gearSlotLabel(slot, ui.game.jobClass, SLOT_NAMES[slot], id);
    function draw() {
      const data = gearComparison(ui.game, id, quality, wantedSlot);
      wantedSlot = data.slot;
      picker.replaceChildren();
      for (const slot of data.slots) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = slotLabel(slot);
        button.setAttribute('aria-pressed', String(slot === wantedSlot));
        button.onclick = () => {
          if (wantedSlot === slot) return;
          wantedSlot = slot;
          draw();
          picker.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
        };
        picker.append(button);
      }
      if (data.slots.length === 1) {
        picker.removeAttribute('role');
        picker.removeAttribute('aria-label');
        picker.textContent = slotLabel(data.slot);
      }
      details.innerHTML = detailsHTML(data, source);
      // One tap to put it on, when you carry this copy and can wear it: the
      // comparison used to end in "Back", then a hunt through the bag for it.
      const worn = data.worn === id && (data.wornQuality || null) === (data.quality || null);
      if (data.ready && !worn && packIndex(ui.game, id, data.quality) >= 0) {
        // Its badge is the bag's (gearmark.js): would Equip best wear this copy?
        const mark = gearMarker(ui.game)(id, data.quality) || '';
        const equip = document.createElement('button');
        equip.type = 'button';
        equip.className = `gc-equip${mark ? ` ${mark}` : ''}`;
        const hand = data.slots.length > 1 ? ` in ${slotLabel(data.slot).toLowerCase()}` : '';
        equip.innerHTML = `${gearMarkIcon(mark)}${getItem(id).equip.slot === 'weapon' ? 'Wield' : 'Wear'}${esc(hand)}`;
        if (mark) equip.title = mark === 'up' ? 'Equip best would wear this' : 'Equip best would keep what you wear';
        equip.onclick = () => {
          if (!equipFromComparison(ui.game, data)) return;
          if (origin) returnToOrigin(); else ui.closeModal();
        };
        // Near the top, under the requirements line: a phone shows the table's end only after a scroll.
        const status = details.querySelector('.gc-status');
        if (status) status.after(equip); else details.append(equip);
      }
    }
    draw();
  }, { back: origin && ui.rememberModal?.(trigger), backLabel: origin?.title });
  ui.modal.kind = 'gear-compare';
  return true;
}
