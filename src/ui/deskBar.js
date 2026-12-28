// Twelve device-local desktop shortcuts. New desktops mirror the player's
// original six slots until explicitly customised. Never rewrite their save.
import { TICK_MS } from '../config.js';
import { ITEMS } from '../data/items.js';
import { CHARM_MS, glyphDetails } from '../data/enchanting.js';
import { ABILITY_BY_ID, abilityForClass } from '../data/abilities.js';
import { TACKLE, tackleForItem } from '../data/fishingWaters.js';
import { QUICK_SLOT_KEYS, keyOwner, shortcutLabel } from '../data/keyboard.js';
import { QUALITY, qualityName } from '../game/loot.js';
import { QB_ACTIONS, quickbarOf, runQuickAction } from '../game/quickbar.js';
import { handsOn } from '../game/playbalance.js';
import { manualComboCue } from '../game/manualCombos.js';
import { comboOption } from './manualComboUI.js';
import { abilityIconHTML, itemIconSVG } from '../render/icons.js';
import { qbIconHTML } from './quickbar.js';
import { hasteLabel, skillPointLabel, timingSummary, timingDetails } from './skillTimingText.js';

const STORAGE = 'ss_desktop_bar_v1';
const KEYS = [...QUICK_SLOT_KEYS, 'Shift+7', 'Shift+8', 'Shift+9', 'Shift+0', 'Shift+-', 'Shift+='];
const EXTRA = ['potion', 'equip', 'win:map', 'win:codex', 'home', 'grave'];
const esc = text => String(text ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const own = (table, id) => typeof id === 'string' && Object.hasOwn(table, id);

function itemType(id) {
  if (!own(ITEMS, id)) return null;
  const it = ITEMS[id];
  return it.equip ? 'Gear' : it.heal || it.potion || it.charm ? 'Consumables'
    : tackleForItem(id) ? 'Fishing' : null;
}

// A charm's base effect is fixed. Reuse it when the editor redraws or a
// shortcut changes quantity, even when the same charm occupies two slots.
const charmHints = new Map();
function charmHint(id) {
  if (!ITEMS[id].charm) return '';
  if (!charmHints.has(id)) {
    const { effect, side } = glyphDetails(id);
    charmHints.set(id, `${side === 'offence' ? 'Offence' : 'Defence'} · ${CHARM_MS / 60000} min · ${effect}`);
  }
  return charmHints.get(id);
}

const slotHint = slot => slot?.hint ? ' · ' + slot.hint : '';

function slotData(value, cls) {
  if (own(QB_ACTIONS, value)) {
    const a = QB_ACTIONS[value];
    return { value, label: a.label, group: a.group, icon: size => qbIconHTML(a.icon, size), action: a };
  }
  if (typeof value !== 'string') return null;
  const [kind, id, quality] = value.split('|');
  if (kind === 'ability' && own(ABILITY_BY_ID, id)) {
    const ab = abilityForClass(id, cls);
    // Retired vehicle shortcuts become empty, assignable slots on this device.
    if (ab.kind === 'passive') return null;
    return { value, label: ab.name, group: 'Abilities', icon: size => abilityIconHTML(id, size), ability: ab };
  }
  if (kind !== 'item' || !itemType(id) || (quality && !own(QUALITY, quality))) return null;
  return { value, label: qualityName(id, quality), group: itemType(id), hint: charmHint(id), icon: size => itemIconSVG(id, size), item: id, quality };
}

const token = s => 'item|' + s.id + '|' + (s.q || '');
const defaults = game => [...quickbarOf(game), ...EXTRA];
const keyAt = (game, i) => i < QUICK_SLOT_KEYS.length ? shortcutLabel(game.shortcutBindings, KEYS[i])
  : keyOwner(game.shortcutBindings, KEYS[i]) === KEYS[i] ? KEYS[i] : '';
const shortKey = key => key ? key.replace('Shift+', '⇧') : '·';

// Resolve the exact quality again on press. A bag sort, bank transfer or
// equipment change must never apply the shortcut to a different item.
function useSlot(ui, slot) {
  const g = ui.game;
  if (slot.action) return runQuickAction(g, slot.value, ui);
  if (slot.ability) {
    const ab = g.currentAbilities().find(a => a.id === slot.ability.id);
    if (!ab) return g.msg(slot.label + ' is unavailable with your current gear and class.', 'system');
    handsOn(g);
    return g.activateAbilityKey(ab.key);
  }
  const index = g.inventory.slots.findIndex(s => s && token(s) === slot.value);
  if (index < 0) return g.msg('Bring ' + slot.label + ' in your bag to use this shortcut.', 'system');
  const it = ITEMS[slot.item];
  handsOn(g);
  if (it.heal) return g.eatItem(index);
  if (it.potion) return g.drinkPotion(index);
  if (it.charm) return g.enchanting.useCharm(index);
  if (it.equip) return g.equipItem(index);
  const rig = tackleForItem(slot.item);
  if (rig && TACKLE[rig]) return g.setFishingTackle(rig);
}

function optionList(game) {
  const values = new Set(game.currentAbilities().map(a => 'ability|' + a.id));
  for (const s of game.inventory.slots) if (s && itemType(s.id)) values.add(token(s));
  for (const key of Object.keys(QB_ACTIONS)) values.add(key);
  return [...values].map(value => slotData(value, game.jobClass)).filter(Boolean);
}

function editBar(ui, values, enabled, start, save) {
  const g = ui.game, choices = optionList(g);
  let selected = start, draft = values.slice();
  ui.openModal('Desktop action bar', body => {
    body.innerHTML = '<div class="db-editor">'
      + '<label class="db-enable"><input type="checkbox" data-show> Use twelve slots on this desktop</label>'
      + '<small>Choose a slot, then an action. Keep number keys for panels and hold Shift for shortcuts. A dot means the key is already assigned.</small>'
      + '<div class="db-preview" role="group" aria-label="Edit slot"></div>'
      + '<div class="db-choice"><strong aria-live="polite"></strong><button type="button" data-clear>Clear slot</button></div>'
      + '<div class="db-search"><input type="search" aria-label="Search actions" placeholder="Search actions or items"><select aria-label="Category"><option value="">All categories</option></select></div>'
      + '<div class="db-results"></div>'
      + '<small>Gear shortcuts remember quality. Only abilities for your current gear and usable items in your bag are listed.</small>'
      + '<div class="db-save"><button type="button" data-reset>Restore layout</button><button type="button" data-save>Save on this device</button></div></div>';
    const root = body.querySelector('.db-editor');
    const show = root.querySelector('[data-show]'), preview = root.querySelector('.db-preview');
    const search = root.querySelector('[type=search]'), category = root.querySelector('select');
    const results = root.querySelector('.db-results');
    show.checked = enabled;
    for (const name of new Set(choices.map(c => c.group))) category.appendChild(new Option(name, name));
    function paint() {
      let selectedTitle = '';
      preview.innerHTML = draft.map((value, i) => {
        const a = slotData(value, g.jobClass);
        const name = 'Slot ' + (i + 1) + ' · ' + (a?.label || 'Empty') + slotHint(a);
        if (i === selected) selectedTitle = name;
        return '<button type="button" data-slot="' + i + '" aria-pressed="' + (i === selected) + '" title="' + esc(name) + '" aria-label="' + esc(name) + '">'
          + (a ? a.icon(28) : '+') + '<kbd>' + esc(shortKey(keyAt(g, i))) + '</kbd></button>';
      }).join('');
      root.querySelector('strong').textContent = selectedTitle;
      root.querySelector('[data-clear]').disabled = !draft[selected];
      for (const b of results.children) b.setAttribute('aria-pressed', String(b.dataset.value === draft[selected]));
    }
    // Only create a page of icon art at a time, even for a full late-game bag.
    let matches = [], shown = 0;
    function more() {
      results.querySelector('[data-more]')?.remove();
      const page = matches.slice(shown, shown + 32);
      shown += page.length;
      results.insertAdjacentHTML('beforeend', page.map(a => '<button type="button" data-value="' + esc(a.value)
        + '" aria-pressed="' + (draft[selected] === a.value) + '"><span aria-hidden="true">' + a.icon(24)
        + '</span><span>' + esc(a.label) + '<small>' + esc(a.hint || a.group) + '</small></span></button>').join('')
        || '<p>No matching shortcuts.</p>');
      if (shown < matches.length) results.insertAdjacentHTML('beforeend', '<button type="button" data-more>More choices · ' + (matches.length - shown) + ' left</button>');
    }
    function filter() {
      const term = search.value.trim().toLowerCase();
      matches = choices.filter(a => (!category.value || a.group === category.value)
        && (!term || (a.label + ' ' + a.group + slotHint(a)).toLowerCase().includes(term)));
      shown = 0;
      results.replaceChildren();
      more();
      results.scrollTop = 0;
    }
    preview.addEventListener('click', event => {
      const b = event.target.closest('[data-slot]');
      if (!b) return;
      selected = Number(b.dataset.slot);
      paint();
      preview.children[selected].focus({ preventScroll: true });
    });
    results.addEventListener('click', event => {
      if (event.target.closest('[data-more]')) {
        const first = shown;
        more();
        results.children[first]?.focus();
        return;
      }
      const b = event.target.closest('[data-value]');
      if (!b) return;
      draft[selected] = b.dataset.value;
      show.checked = true;
      paint();
    });
    search.addEventListener('input', filter);
    category.addEventListener('change', filter);
    root.querySelector('[data-clear]').onclick = () => { draft[selected] = null; paint(); };
    root.querySelector('[data-reset]').onclick = () => { draft = defaults(g); paint(); };
    root.querySelector('[data-save]').onclick = () => { save(draft, show.checked); ui.closeModal(); };
    paint();
    filter();
  });
}

export function installDeskBar(ui) {
  const dock = document.getElementById('centre-hud');
  if (!dock || document.getElementById('desk-bar')) return;
  const desktop = window.matchMedia('(min-width: 541px) and (hover: hover) and (pointer: fine)');
  const game = ui.game;
  let enabled = true, custom = null;
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE));
    enabled = saved?.enabled !== false;
    if (Array.isArray(saved?.slots) && saved.slots.length === KEYS.length) custom = saved.slots.map(v => slotData(v)?.value ?? null);
  } catch { /* Retain defaults on devices without storage. */ }
  const el = document.createElement('div');
  el.id = 'desk-bar';
  el.setAttribute('role', 'group');
  el.setAttribute('aria-label', 'Desktop action bar');
  const buttons = KEYS.map((_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.index = i;
    ui.bindSkillHover(b, () => b._skillTip);
    b.innerHTML = '<span class="db-art" aria-hidden="true"></span><kbd aria-hidden="true"></kbd><small aria-hidden="true"></small>';
    el.appendChild(b);
    return b;
  });
  dock.appendChild(el);
  const active = () => desktop.matches && enabled;
  const values = () => custom || defaults(game);
  ui.deskBarActive = active;
  const quantities = new Map();
  let dirty = true;
  function refresh() {
    const visible = active();
    el.hidden = !visible;
    dock.classList.toggle('desk-bar-on', visible);
    if (!visible) return;
    const slots = values();
    if (dirty) {
      quantities.clear();
      if (slots.some(value => value?.startsWith('item|'))) {
        for (const s of game.inventory.slots) if (s && itemType(s.id)) {
          const key = token(s);
          quantities.set(key, (quantities.get(key) || 0) + s.qty);
        }
      }
      dirty = false;
    }
    let abilities;
    const manual = manualComboCue(game);
    buttons.forEach((b, i) => {
      const value = slots[i], key = keyAt(game, i);
      if (b._value !== value || b._chord !== key || b._job !== game.jobClass) {
        b._job = game.jobClass;
        b._value = value;
        b._chord = key;
        b._slot = slotData(value, game.jobClass);
        b.firstElementChild.innerHTML = b._slot ? b._slot.icon(26) : '+';
        b.children[1].textContent = shortKey(key);
        if (key) b.setAttribute('aria-keyshortcuts', key);
        else b.removeAttribute('aria-keyshortcuts');
      }
      const a = b._slot;
      let note = '', on = false, muted = false, skillHint = '', follow = false;
      if (a?.ability) {
        abilities ||= game.currentAbilities();
        const ab = abilities.find(ab => ab.id === a.ability.id);
        if (!ab) { muted = true; note = 'Swap'; }
        else if (!game.abilityUnlocked(ab)) { muted = true; note = 'L' + ab.unlock; }
        else {
          const cd = game.abilityCd[ab.id] || 0;
          const casting = game.casting?.id === ab.id;
          follow = !cd && !casting && !!comboOption(manual, ab) && game.canAffordAbility(ab);
          on = !!(casting || game.abilityActive(ab.id) || game.queuedAbility?.id === ab.id || game.armedAbility === ab.id);
          const timing = game.abilityTiming(ab);
          if (casting) note = 'Cast';
          else if (cd && !on) note = Math.max(1, Math.ceil(cd * TICK_MS / 1000)) + 's';
          else if (!on && timing.sp) { muted = game.skillPoints < timing.sp; note = timing.sp + ' SP'; }
          skillHint = [game.abilityCostText(ab), timingSummary(timing), ...timingDetails(timing),
            'SP ' + skillPointLabel(game), 'Skill Haste ' + hasteLabel(game)].join(' · ');
        }
      } else if (a?.item) {
        const count = quantities.get(a.value) || 0;
        muted = !count;
        note = count > 999 ? '999+' : String(count);
        on = count > 0 && tackleForItem(a.item) === game.fishingTackle;
      } else if (a?.action) on = !!a.action.on?.(game);
      if (follow) skillHint += ' · Class combo choice';
      const sig = [value, key, note, on, muted, skillHint].join(':');
      if (sig === b._state) return;
      b._state = sig;
      b.lastElementChild.textContent = note;
      b.classList.toggle('on', on);
      b.classList.toggle('unavailable', muted);
      b.classList.toggle('mc-next', follow);
      const name = a?.label || 'Assign slot ' + (i + 1);
      const details = [note && !note.endsWith(' SP') ? note : '', a?.hint, skillHint].filter(Boolean);
      const detail = details.length ? ' · ' + details.join(' · ') : '';
      const title = name + (key ? ' (' + key + ')' : '');
      if (a?.ability) {
        b.removeAttribute('title');
        b._skillTip = { name: title, effect: a.ability.desc, note: [...details, 'Right-click to edit'].join(' · ') };
      } else {
        b._skillTip = null;
        b.title = title + detail + ' · Right-click to edit';
      }
      ui.refreshSkillHover(b);
      b.setAttribute('aria-label', name + detail + (on ? ' · Active' : ''));
    });
  }
  ui.openDeskBar = (start = 0) => editBar(ui, values(), enabled, Number.isInteger(start) ? start : 0, (slots, shown) => {
    custom = slots;
    enabled = shown;
    try { localStorage.setItem(STORAGE, JSON.stringify({ slots, enabled })); }
    catch { game.msg('Desktop shortcuts will last for this session only.', 'system'); }
    dirty = true;
    refresh();
  });
  function trigger(i) {
    const slot = slotData(values()[i], game.jobClass);
    if (slot) useSlot(ui, slot);
    else ui.openDeskBar(i);
  }
  el.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) trigger(Number(b.dataset.index));
  });
  el.addEventListener('contextmenu', e => {
    const b = e.target.closest('button');
    if (!b) return;
    e.preventDefault();
    ui.openDeskBar(Number(b.dataset.index));
  });
  ui.triggerDeskShortcut = (event, bound) => {
    if (!active()) return false;
    const chord = event.shiftKey && event.code === 'Minus' ? 'Shift+-'
      : event.shiftKey && event.code === 'Equal' ? 'Shift+=' : bound;
    const index = KEYS.indexOf(chord);
    if (index < 0) return false;
    event.preventDefault();
    trigger(index);
    return true;
  };
  const schedule = () => {
    if (!active()) return;
    if (ui._coalesce) ui._coalesce('desk-bar', refresh);
    else refresh();
  };
  game.bus.on('inventory', () => { dirty = true; schedule(); });
  for (const type of ['tick', 'ability', 'stats', 'equipment', 'quickbar', 'shortcuts', 'autobattle', 'autogather', 'autoquest', 'fishingtackle']) game.bus.on(type, schedule);
  desktop.addEventListener('change', () => { dirty = true; refresh(); });
  refresh();
}
