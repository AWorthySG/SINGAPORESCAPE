import { menuModel } from './modelViewer.js';
import { getItem } from '../data/items.js';
import { glyphId } from '../data/enchanting.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { formatNumber } from '../core/utils.js';
import { NO_SHIELD_CLASSES, noShieldMsg, isTome, tomeOnly } from '../data/classes.js';
import { carrySummary } from '../game/carry.js';
import { glyphLabel } from '../game/enchanting.js';
import { canCompareGear, gearComparison, gearRequirements } from '../game/gearcomparison.js';
import { canDualPair, isTackleBox, isTwoHanded, takesQuiver } from '../game/equipment.js';
import { gearBySlot, gearLevelRequirements, gearSkillLevel, tierOf } from '../game/gear.js';
import { qualityName, qualityRank } from '../game/loot.js';
import { ammoKind, classRoundKind, isArrow, isRound, ofKind } from '../game/rounds.js';
import { itemIconSVG, lazyIcon } from '../render/icons.js';
import { signatureAbilitiesHTML } from './signatureui.js';
import { gearMarker } from '../game/gearmark.js';
import { gearMarkIcon } from './gearmarkui.js';
import { glyphEffectHTML } from './glyphguide.js';
import { fieldworkSummary } from './fieldworkStatus.js';

const SLOT_NAMES = {
  head: 'Head', cape: 'Cape', amulet: 'Amulet', weapon: 'Main hand', body: 'Body',
  shield: 'Off-hand', legs: 'Legs', hands: 'Hands', feet: 'Feet', ring: 'Ring', ammo: 'Ammo',
};

/** Name the off-hand slot for the gear the class carries there. */
export function gearSlotLabel(slot, classId, fallback = SLOT_NAMES[slot], itemId = null) {
  if (slot !== 'shield') return fallback;
  if (tomeOnly(classId) && (!itemId || isTome(itemId))) return 'Tome';
  if (classId === 'fisher' || isTackleBox(itemId)) return 'Tackle box';
  return classId === 'corsair' ? 'Off-hand' : fallback;
}

/** Rank tackle boxes and other off-hand gear within their own progression. */
export function displayGearTier(id) {
  const item = getItem(id);
  if (item.equip?.slot !== 'shield') return tierOf(id);
  const isBox = isTackleBox(id);
  const list = gearBySlot().shield.filter((piece) => isTackleBox(piece) === isBox);
  return { rank: list.indexOf(item.fieldTemplate || id) + 1, of: list.length };
}

/** Show all required levels together. On detail views, point out each shortfall. */
export function gearLevelText(eq, skills = null) {
  return gearLevelRequirements(eq).filter(([, needed]) => needed > 1).map(([skill, needed]) => {
    const name = skill === 'combat' ? 'Combat' : SKILL_BY_ID[skill]?.name || skill;
    const current = skills && gearSkillLevel(skills, skill);
    const short = current != null && current < needed ? ` (you have ${formatNumber(current)})` : '';
    return `${name} ${needed}${short}`;
  }).join(' and ');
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

function gearCard(game, label, id, q, suffix = '') {
  const art = id ? `<span class="item-plate-art">${lazyIcon(itemIconSVG(id, 42))}</span>` : '';
  return `<div class="gc-piece item-plate">${art}<div class="item-plate-copy"><span class="gc-piece-label">${label}</span>
    <strong class="item-plate-title">${id ? esc(qualityName(id, q)) : 'Empty slot'}</strong>
    ${id ? fieldworkSummary(game, id) : ''}${suffix ? `<small>${suffix}</small>` : ''}</div></div>`;
}

/** Use the actual socket records so empowered glyphs show their full effect.
 *  Spans keep the same rows usable inside a slot picker's button. */
export function boundGlyphsHTML(bindings) {
  if (!bindings?.length) return '';
  return `<span class="gc-bindings">${bindings.map((g) =>
    `<span class="gc-binding"><span aria-hidden="true">${lazyIcon(itemIconSVG(glyphId(g.k, g.t), 28))}</span>`
    + `<span><b>${esc(glyphLabel(g))}</b> ${glyphEffectHTML(g)}</span></span>`).join('')}</span>`;
}

function comparedGlyphsHTML({ boundGlyphs: { worn, next }, carry }) {
  if (!worn.length && !next.length) return '';
  const column = (label, bindings) => `<section><h3>${label}</h3>${boundGlyphsHTML(bindings) || 'None bound'}</section>`;
  return `<div class="gc-glyphs">${column('Equipped glyphs', worn)}`
    + `${column(carry?.glyphs ? 'Glyphs after equipping' : 'Glyphs on compared item', next)}</div>`;
}

/** The pack slot holding this copy (id and quality), or -1. */
function packIndex(game, id, q) {
  return game.inventory.slots.findIndex((s) => s && s.id === id && (s.q || null) === (q || null));
}

// A tool in the weapon slot leaves the class's ammunition available.
const pickerAmmo = game => ammoKind(game.equipment.get('weapon')) || classRoundKind(game.jobClass);
const roundLabels = { pistol: 'Pistol rounds', rifle: 'Rifle rounds' };

/** Offer each wearable copy once, even when the Bag is filtered. A spare
 *  matching the main hand can still be a new choice in the other hand. */
export function carriedForSlot(game, slot) {
  const eq = game.equipment, main = eq.get('weapon');
  const kind = slot === 'ammo' && pickerAmmo(game);
  const choices = new Map();
  for (const s of game.inventory.slots) {
    if (!s) continue;
    const { id, qty } = s, q = s.q || null;
    if (slot === 'ammo') {
      if (kind ? !ofKind(id, kind) : !isRound(id) && !isArrow(id)) continue;
    } else {
      const item = getItem(id);
      const paired = slot === 'shield' && item.equip?.slot === 'weapon' && canDualPair(id, main, game.jobClass);
      if (!paired && item.equip?.slot !== slot) continue;
      if (id === eq.get(slot) && q === (eq.qualityIn(slot) || null)) continue;
      if (gearRequirements(game, item, slot, main).some((check) => !check.met)) continue;
    }
    const key = `${id}|${q || ''}`;
    if (!choices.has(key)) choices.set(key, { id, q, qty });
  }
  return [...choices.values()].sort((a, b) => qualityRank(b.q) - qualityRank(a.q));
}

function emptySlotHint(game, slot) {
  const main = game.equipment.get('weapon');
  if (slot === 'ammo') {
    const kind = pickerAmmo(game);
    if (roundLabels[kind]) return `Carry ${kind} rounds in your bag. When a stack runs out, the strongest matching rounds load automatically.`;
    if (kind === 'arrow') return 'Carry arrows in your bag to load them here.';
    return 'Carry arrows, pistol rounds or rifle rounds in your bag to load them here.';
  }
  if (slot === 'shield') {
    if (NO_SHIELD_CLASSES.has(game.jobClass)) return noShieldMsg(game.jobClass);
    if (game.jobClass === 'fisher') return 'A tackle box pairs with a combat rod.';
    if (takesQuiver(main)) return 'Only a quiver fits alongside this weapon.';
    if (isTwoHanded(main)) return `${getItem(main).name} needs both hands. Change your main hand first.`;
    if (tomeOnly(game.jobClass)) return `${noShieldMsg(game.jobClass)} Mystic Supplies sells the Novice tome.`;
  }
  return 'The Gear Guide shows what fits, the levels you need and where to find each piece.';
}

/** A slot opens without changing any gear. The normal comparison handles
 *  all combat gear. Tools and ammunition have their own simpler actions. */
export function openGearSlot(ui, slot) {
  const game = ui.game, eq = game.equipment, ammo = slot === 'ammo';
  const title = (ammo && roundLabels[pickerAmmo(game)]) || gearSlotLabel(slot, game.jobClass);
  ui.openModal(title, (body) => {
    const worn = ammo ? eq.ammo?.id : eq.get(slot);
    const wornQ = ammo ? null : eq.qualityIn(slot);
    const rows = carriedForSlot(game, slot);
    const markOf = !ammo && rows.length && gearMarker(game);
    const root = document.createElement('div');
    root.className = 'eq-picker';
    body.replaceChildren(root);
    function summary(id, q, qty) {
      const item = getItem(id);
      const stats = ammo ? isRound(id) ? `+${item.roundStr} shot power` : `+${Math.round((item.arrowDmg || 0) * 100)}% Ranged damage`
        : ui._gearStats(id, false, eq.copyFor(id, slot), q);
      return `<span class="eq-picker-art">${lazyIcon(itemIconSVG(id, 44))}</span><span class="eq-picker-copy">`
        + `<b>${esc(qualityName(id, q))}${ammo ? ` × ${number.format(qty)}` : ''}</b>`
        + (ammo ? '' : fieldworkSummary(game, id))
        + `<small title="${esc(stats)}">${esc(stats)}</small></span>`
        + (ammo ? '' : boundGlyphsHTML(game.enchanting?.on(id)));
    }
    if (worn) {
      const current = document.createElement('div');
      current.className = 'eq-picker-current';
      current.innerHTML = summary(worn, wornQ, eq.ammo?.qty);
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = ammo ? 'Unload' : 'Unequip';
      remove.onclick = () => {
        if (ammo ? eq.ammo?.id === worn : eq.get(slot) === worn && eq.qualityIn(slot) === wornQ) game.unequip(slot);
        ui.closeModal();
      };
      current.appendChild(remove);
      root.appendChild(current);
      if (!ammo) {
        const fit = document.createElement('button');
        fit.type = 'button';
        fit.className = 'wm-go';
        fit.textContent = 'Fieldwork';
        fit.onclick = () => ui.openFieldwork(worn, wornQ, slot);
        root.appendChild(fit);
      }
    }
    const heading = document.createElement('h3');
    heading.textContent = rows.length ? (worn ? 'Swap from your bag' : 'In your bag') : 'No matching items in your bag';
    root.appendChild(heading);
    if (!rows.length) {
      const hint = document.createElement('p');
      hint.textContent = emptySlotHint(game, slot);
      const guide = document.createElement('button');
      guide.type = 'button';
      guide.className = 'wm-go';
      const rounds = ammo && roundLabels[pickerAmmo(game)];
      guide.textContent = ammo ? (rounds ? 'Smithing guide' : 'Fletching guide') : 'Gear Guide';
      guide.onclick = () => {
        const back = ui.rememberModal(guide);
        const paired = slot === 'shield' && NO_SHIELD_CLASSES.has(game.jobClass);
        if (ammo) ui.openSkillGuide(rounds ? 'smithing' : 'fletching');
        else ui.openGearGuide(paired ? 'weapon' : slot);
        ui.setModalBack(back, title);
      };
      root.append(hint, guide);
    }
    for (const { id, q, qty } of rows) {
      const compare = canCompareGear(id);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'eq-picker-choice';
      const label = compare ? 'Compare' : ammo ? 'Load' : 'Wield';
      const mark = compare && markOf(id, q);
      button.innerHTML = summary(id, q, qty) + `<span class="eq-picker-action">${gearMarkIcon(mark)}${label}</span>`;
      if (mark) button.title = mark === 'up' ? 'Equip best would wear this' : 'Equip best would keep what you wear';
      button.onclick = () => {
        const index = packIndex(game, id, q);
        if (index < 0) return openGearSlot(ui, slot);
        if (compare) return openGearComparison(ui, id, { quality: q, slot, source: 'slot', trigger: button });
        if (ammo) game.loadRounds(index);
        else game.equipItem(index);
        ui.closeModal();
      };
      root.appendChild(button);
    }
  });
}

/** Put the compared copy on, in the hand the comparison is about. */
function equipFromComparison(game, data) {
  const i = packIndex(game, data.id, data.quality);
  if (i < 0) return false;
  // Request the exact hand even if the main weapon changed while comparing.
  // The game rejects an invalid pair instead of replacing the main hand.
  if (getItem(data.id).equip.slot === 'weapon') game.equipItem(i, { offhand: data.slot === 'shield' });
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

function detailsHTML(game, data, source) {
  const { slot, quality, worn, wornQuality, checks, carry, stowed, ready, stats } = data;
  const suffix = source === 'boss' ? 'Plain drop preview' : data.twoHanded ? 'Two-handed' : '';
  const items = `<div class="gc-items">${gearCard(game, 'Equipped', worn, wornQuality)}${gearCard(game, 'Compared item', data.id, quality, suffix)}</div>`;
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
  return items + status + needed + damageHTML(data.damage) + summary + notesHTML(notes) + comparedGlyphsHTML(data)
    + `<details class="gc-more"><summary>All base stats and effects</summary>${table}${signatureAbilitiesHTML(getItem(data.id))}
      ${requirements}${notesHTML(secondary)}</details>`;
}

export function openGearComparison(ui, id, { quality = null, source = '', trigger = null, slot = null } = {}) {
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

  let wantedSlot = slot;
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
      details.innerHTML = detailsHTML(ui.game, data, source);
      const stand=root.querySelector('.model-option');
      const open=stand?.querySelector('.model-inspect')?.getAttribute('aria-expanded')==='true';
      stand?.remove();
      if(ui.game.camera?.view3d?.portrait) {
        const item=getItem(id);
        const other=data.worn&&(data.worn!==id||data.wornQuality!==data.quality)?data.worn:null;
        const modes=other?[['pair','Side by side'],['worn','Equipped'],['candidate','Comparing']]:null;
        const candidate=qualityName(id,data.quality);
        const captions={candidate:candidate+' · Drag to rotate'};
        if(other){
          const current=qualityName(other,data.wornQuality);
          captions.worn=current+' · Drag to rotate';
          captions.pair='Left · '+current+' (equipped)   /   Right · '+candidate;
        }
        const pieces=other?[{type:'gear',id:other,q:data.wornQuality},{type:'gear',id,q:data.quality}]:null;
        const mode=pieces?'pair':'candidate';
        menuModel(picker,ui.game,{type:'gear',mode,id,slot:data.slot,worn:other,name:item.name,modes,captions,pieces},
          {open,label:other?'Compare in 3D':'Inspect in 3D',angle:item.equip?.slot==='weapon'?-.918:-.463,caption:captions[mode]});
      }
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
          if (!equipFromComparison(ui.game, data)) {
            if (source === 'slot') openGearSlot(ui, data.slot);
            else draw();
            return;
          }
          if (origin && source !== 'slot') returnToOrigin(); else ui.closeModal();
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
