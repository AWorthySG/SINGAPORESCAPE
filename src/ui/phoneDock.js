// Dock shortcuts reuse the regular game commands and the existing panel and
// modal navigation. Nothing here polls for input or runs its own frame loop.
import { TICK_MS } from '../config.js';
import { requestGameFrame } from '../core/loop-controller.js';
import { EQUIP_SLOTS } from '../game/equipment.js';
import { startLifeSkill } from '../game/quickbar.js';
import { itemIconSVG, skillIconSVG, abilityIconHTML } from '../render/icons.js';
import { awakeningCue } from '../game/awakenings.js';
import { manualComboCue } from '../game/manualCombos.js';
import { comboOption, paintManualCombo } from './manualComboUI.js';
import { gearSlotLabel, openGearSlot } from './gearcompareui.js';
import { hasteLabel, skillPointLabel, timingSummary, timingDetails } from './skillTimingText.js';

function node(tag, cls, text) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text) el.textContent = text;
  return el;
}

function button(text, run, icon) {
  const b = node('button', 'pd-action');
  b.type = 'button';
  if (icon) {
    const art = node('span', 'pd-art');
    art.setAttribute('aria-hidden', 'true');
    art.innerHTML = icon;
    b.append(art);
  }
  b.append(node('span', '', text));
  b.onclick = run;
  return b;
}

// The compact Journal only needs this disclosure on short screens. CSS
// decides when it fits so rotating a phone keeps the same input and focus.
function journalToolsToggle() {
  const toggle = node('button', 'pd-quest-tools', 'Search, filters & log');
  toggle.type = 'button';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.onclick = () => {
    toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
  };
  return toggle;
}

function leavePanel(ui) {
  // A shortcut in a floating window should never fold another open view.
  if (ui.el.sidepanel.classList.contains('desk-shortcuts')) return;
  if (!ui._collapse.panelPinned && !ui.el.sidepanel.classList.contains('collapsed')) ui._collapseApply.panel(true);
}

function compareSlots(ui) {
  const g = ui.game;
  ui.openModal('Compare gear', body => {
    const list = node('div', 'pd-slots');
    for (const slot of EQUIP_SLOTS) {
      const id = g.equipment.get(slot);
      const b = button(gearSlotLabel(slot, g.jobClass, undefined, id), () => {
        const back = ui.rememberModal(b);
        openGearSlot(ui, slot);
        ui.setModalBack(back, 'Compare gear');
      }, id && itemIconSVG(id, 36));
      if (!id) b.prepend(node('small', '', 'Empty'));
      list.append(b);
    }
    body.replaceChildren(node('p', 'pd-hint', 'Choose a slot to compare worn gear with items in your bag.'), list);
  });
}

function abilityWheel(ui) {
  const g = ui.game;
  const key = 'ss_phone_wheel_' + g.jobClass;
  let order = [];
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved)) order = [...new Set(saved)];
  } catch { /* Per-device preference, optional in private browsing. */ }
  let page = 0, moving = false;
  leavePanel(ui);
  ui.openModal('Ability wheel', body => {
    const abilities = g.currentAbilities().filter(ab => ab.kind !== 'passive');
    const byId = new Map(abilities.map(ab => [ab.id, ab]));
    const ids = [...new Set([...order.filter(id => byId.has(id)), ...byId.keys()])];
    const pages = Math.max(1, Math.ceil(ids.length / 6));
    page = Math.min(page, pages - 1);
    const wheel = node('div', 'pd-wheel');
    const target = node('div', 'pd-target');
    const points = node('p', 'pd-points');
    const prompt = node('div', 'mc-live');
    const guide = node('details', 'pd-timing');
    guide.append(node('summary', '', 'Costs and timings'));
    const hint = node('p', 'pd-hint', moving ? 'Choose an ability to put first on the wheel.'
      : ui._touchLayout?.matches ? 'Tap to use. Hold Combat in the dock to reopen.'
      : 'Click an ability to use it. Right-click Combat to reopen the wheel.');
    const controls = node('div', 'pd-controls');
    const redraw = () => ui.modal.render(body);
    const skills = [];
    const current = () => {
      const action = g.player.action;
      const selected = g.worldSelection?.kind === 'npc' && g.worldSelection.ref;
      const foe = selected?.alive ? selected : action?.type === 'attack' && action.npc;
      return foe?.alive && foe.attackable ? foe : null;
    };
    const update = () => {
      if (!wheel.isConnected) return;
      const name = current()?.def?.name || 'Auto target';
      if (target.textContent !== name) target.textContent = name;
      const info = `SP ${skillPointLabel(g)} · Skill Haste ${hasteLabel(g)}${g.casting ? ' · Casting ' + g.casting.name : ''}`;
      if (points.textContent !== info) points.textContent = info;
      const combo = awakeningCue(g);
      const manual = moving ? null : manualComboCue(g);
      paintManualCombo(prompt, g, manual);
      for (const { ab, b, status, sp } of skills) {
        const locked = !g.abilityUnlocked(ab);
        const ticks = g.abilityCd[ab.id] || 0;
        const time = Math.ceil(ticks * TICK_MS / 100) / 10;
        const label = moving ? 'Put first' : locked ? 'Lv ' + ab.unlock :
          g.casting?.id === ab.id ? 'Casting' :
          g.queuedAbility?.id === ab.id ? 'Queued' : g.armedAbility === ab.id ? 'Armed' :
          ticks ? (g.abilityQueueCandidate(ab) ? 'Queue' : time + 's') :
          g.abilityActive(ab.id) ? 'Active' : g.canAffordAbility(ab) ? 'Ready' :
          g.skillPoints < sp ? 'Low SP' : g.lifeCostBlocked(ab) ? 'Low HP' : 'Low coins';
        const next = label === 'Ready' && combo?.key === ab.key;
        const follow = label === 'Ready' && !!comboOption(manual, ab);
        const caption = follow ? 'Chain' : label === 'Ready' && !next ? sp + ' SP' : next ? 'Combo' : label;
        b.classList.toggle('mc-next', follow);
        b.classList.toggle('aw-next', next);
        if (caption === status.textContent) continue;
        b.setAttribute('aria-label', ab.name + ' · ' + g.abilityCostText(ab) + ' · ' + label + (follow ? ' · Class combo' : ''));
        status.textContent = caption;
        b.disabled = !moving && locked;
        b.classList.toggle('pd-ready', label === 'Ready');
      }
    };
    const next = button('Attack next', () => {
      g.nextTarget();
      update();
    });
    next.classList.add('pd-next');
    next.disabled = moving;
    wheel.append(next);
    const slice = ids.slice(page * 6, page * 6 + 6);
    slice.forEach((id, i) => {
      const ab = byId.get(id);
      const timing = g.abilityTiming(ab);
      const row = node('p');
      row.append(node('b', '', ab.name + ' · ' + g.abilityCostText(ab)), node('span', '', timingSummary(timing)));
      for (const line of timingDetails(timing)) row.append(node('span', '', line));
      guide.append(row);
      const b = button(ab.name, () => {
        if (!g.currentAbilities().some(x => x.id === id)) return redraw();
        if (moving) {
          order = [id, ...ids.filter(other => other !== id)];
          try { localStorage.setItem(key, JSON.stringify(order)); } catch { /* This visit only. */ }
          page = 0;
          moving = false;
          return redraw();
        }
        const picked = ab.kind === 'attack' ? current() : null;
        ui.closeModal();
        g.useSkillAt(id, null, picked);
      }, abilityIconHTML(id, 34));
      const rad = i * 2 * Math.PI / slice.length;
      b.style.left = (50 + 37 * Math.sin(rad)) + '%';
      b.style.top = (50 - 37 * Math.cos(rad)) + '%';
      b.classList.add('pd-ability');
      const status = node('small');
      b.append(status);
      skills.push({ ab, b, status, sp: timing.sp });
      wheel.append(b);
    });
    if (pages > 1) controls.append(button('Next · ' + (page + 1) + '/' + pages, () => {
      page = (page + 1) % pages;
      redraw();
    }));
    controls.append(button(moving ? 'Cancel' : 'Put first', () => { moving = !moving; redraw(); }));
    body.replaceChildren(target, points, prompt, wheel, controls, hint, guide);
    ui.modal.phoneWheel = update;
    update();
  });
}

// Keep a short, plain-text history of the transient lane. No interactive
// content is replayed, and a notice repeated in the lane still takes one row.
function recentNotices(ui, journal) {
  const entries = [];
  let unread = false;
  const buttons = [];
  const label = () => unread ? 'New notices' : 'Notices';
  // A desktop journal and its detached views can be visible together.
  const inbox = () => {
    const b = button(label(), open);
    buttons.push(b);
    return b;
  };
  const mark = value => {
    if (value === unread) return;
    unread = value;
    journal.classList.toggle('pd-unread', unread);
    for (const b of buttons) b.firstElementChild.textContent = label();
    const gesture = ui._touchLayout?.matches ? 'Hold' : 'Right-click';
    journal.setAttribute('aria-description', (unread ? 'New notices. ' : '') + gesture + ' to read recent notices.');
  };
  function open() {
    ui.openModal('Recent notices', body => {
      mark(false);
      const list = node('ol', 'pd-history');
      const clock = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
      for (const entry of entries) {
        const row = node('li');
        row.append(node('time', '', clock.format(entry.at)), node('span', '', entry.text));
        if (entry.count > 1) row.append(node('b', '', '×' + entry.count));
        list.append(row);
      }
      const clear = button('Clear notices', () => {
        entries.length = 0;
        ui.modal.render(body);
      });
      body.replaceChildren(...(entries.length ? [list, clear] : [node('p', 'pd-hint', 'No recent notices.')]));
    });
  }
  function note(item, words) {
    if (!words) return;
    const index = entries.findIndex(entry => entry.id === item.id);
    if (index !== -1) entries.splice(index, 1);
    const text = words.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&');
    entries.unshift({ id: item.id, at: Date.now(), count: item.count, text });
    if (entries.length > 24) entries.pop();
    mark(true);
  }
  return { inbox, open, note };
}

function dockGestures(ui, tabs, shortcuts) {
  let press;
  const free = () => ui._touchLayout.matches && !ui.modal && !ui._cardOpen;
  const cancel = () => { press = null; };
  tabs.addEventListener('touchstart', event => {
    cancel();
    const b = event.target.closest('.tab-btn');
    if (!b || !free() || event.touches.length !== 1) return;
    const t = event.touches[0];
    press = { b, id: t.identifier, x: t.clientX, y: t.clientY, time: event.timeStamp };
  }, { passive: true });
  tabs.addEventListener('touchcancel', cancel, { passive: true });
  tabs.addEventListener('touchend', event => {
    const start = press;
    cancel();
    if (!start || !free() || event.defaultPrevented || !event.cancelable || event.touches.length) return;
    const t = event.changedTouches[0];
    if (t.identifier !== start.id) return;
    const dx = Math.abs(t.clientX - start.x), dy = t.clientY - start.y;
    const b = start.b;
    const shortcut = shortcuts[b.dataset.view];
    if (shortcut && dx < 12 && Math.abs(dy) < 12 && event.timeStamp - start.time > 420) {
      event.preventDefault();
      shortcut();
    } else if (ui.swipeTabs?.enabled() && Math.abs(dy) > Math.max(40, dx * 1.8)) {
      event.preventDefault();
      if (dy > 0) return ui._collapseApply.panel(true);
      if (ui.el.sidepanel.classList.contains('collapsed') || !b.classList.contains('active')) b.click();
      ui._setSheetSize(true);
    }
  }, { passive: false });
}

export function installPhoneDock(ui) {
  const touch = !!ui._touchLayout?.matches;
  const tabs = document.getElementById('panel-tabs');
  const subtabs = document.getElementById('panel-subtabs');
  const journal = tabs?.querySelector('[data-view="quests"]');
  if (!journal || !subtabs) return null;
  ui.el.sidepanel.classList.add(touch ? 'phone-enhanced' : 'desk-shortcuts');
  const notices = recentNotices(ui, journal);
  const canvas = node('canvas');
  let portrait;
  const gear = () => {
    if (!canvas.isConnected || canvas.closest('.panel-view.hidden')) return;
    if (portrait) return portrait(canvas, ui.game, 2);
    import('./wardrobeui.js').then(m => {
      portrait = m.drawWardrobe;
      if (canvas.isConnected) portrait(canvas, ui.game, 2);
    }).catch(() => { /* Preview button remains usable on reconnect. */ });
  };
  const preview = button('Preview', () => document.getElementById('open-wardrobe').click());
  preview.classList.add('pd-preview');
  preview.prepend(canvas);
  const shortcuts = {
    equipment: () => compareSlots(ui),
    skills: () => ui.openLifeSkills?.(),
    combat: () => abilityWheel(ui),
    quests: notices.open,
  };
  if (touch) dockGestures(ui, tabs, shortcuts);
  for (const [view, label] of Object.entries({ equipment: 'compare gear', skills: 'choose a life skill', combat: 'open the ability wheel', quests: 'read recent notices' })) {
    const tab = tabs.querySelector('[data-view="' + view + '"]');
    if (!tab) continue;
    const hint = touch ? 'Hold to ' + label + '. Swipe up to expand.' : 'Right-click to ' + label + '.';
    tab.setAttribute('aria-description', hint);
    if (!touch) {
      tab.title += ' · ' + hint;
      tab.addEventListener('contextmenu', event => {
        if (event.defaultPrevented || ui.modal || ui._cardOpen) return;
        event.preventDefault();
        ui._dropTips?.();
        shortcuts[view]();
      });
    }
  }
  const actions = {
    equipment: () => [preview, button('Fieldwork', () => ui.openFieldwork()), button('Compare gear', shortcuts.equipment)],
    skills: () => [button('Life skills', shortcuts.skills), ...[
      ['mining', 'Mine'], ['woodcutting', 'Chop'], ['fishing', 'Fish'], ['diving', 'Dive'],
      ['farming', 'Garden'], ['hunter', 'Hunt'], ['archaeology', 'Dig'],
    ].map(([id, label]) => button(label, () => {
      leavePanel(ui);
      startLifeSkill(ui.game, id, ui);
    }, skillIconSVG(id, 24)))],
    combat: () => [button('Ability wheel', shortcuts.combat), button('Live Arena', () => {
      leavePanel(ui);
      ui.openArena();
    }), button('Attack next', () => {
      leavePanel(ui);
      ui.game.nextTarget();
    })],
    quests: () => [...(touch ? [journalToolsToggle()] : []), notices.inbox(), button('Game log', () => {
      leavePanel(ui);
      ui._collapseApply.chat(false);
    })],
  };
  if (!touch) {
    // Float and dock move the actual section, so put the desktop row inside
    // it. A separate row per subview keeps a detached window usable while
    // a different tab is open. Create each row only on its first visit.
    const mounted = new WeakSet();
    const show = tab => {
      if (!actions[tab]) return;
      const section = ui.el.sidepanel.querySelector('#panel-body .panel-view:not(.hidden)');
      if (!section) return;
      if (!mounted.has(section)) {
        const row = node('div', 'pd-tools');
        row.dataset.tab = tab;
        row.setAttribute('role', 'group');
        row.setAttribute('aria-label', 'Quick actions');
        row.append(...actions[tab]());
        if (tab === 'skills') {
          const more = node('details', 'skill-overview');
          const summary = node('summary');
          summary.append(node('b', 'skill-brief', 'Total level ' + ui.game.skills.totalLevel().toLocaleString('en-SG')),
            node('span', '', 'Training & perks'));
          more.append(summary, row);
          // Move the actual banner, including the running Focus clock. It
          // remains mounted when the window is detached or the fold shuts.
          for (const el of section.querySelectorAll('#skills-total, #skills-jump')) more.append(el);
          section.prepend(more);
        } else section.prepend(row);
        mounted.add(section);
      }
      if (tab === 'equipment') gear();
    };
    return { show, gear, note: notices.note };
  }
  const tools = node('div', 'pd-tools');
  subtabs.after(tools);
  // Whether the row is scrolled sideways, as its scroll events leave it.
  // Setting scrollLeft straight after the tab's own changes made the browser
  // restyle and lay out the page there and then, on every tab tap (up to
  // 220 ms on a phone in a fight); mostly the row was not scrolled at all.
  let scrolled = false;
  tools.addEventListener('scroll', () => { scrolled = tools.scrollLeft > 0; }, { passive: true });
  function show(tab) {
    if (tools.dataset.tab !== tab) {
      tools.dataset.tab = tab;
      if (typeof actions[tab] === 'function') actions[tab] = actions[tab]();
      tools.hidden = !actions[tab];
      tools.replaceChildren(...(actions[tab] || []));
      // Back to the start, in the next frame, once the tab has drawn.
      if (scrolled) {
        scrolled = false;
        requestGameFrame(() => { tools.scrollLeft = 0; });
      }
    }
    gear();
  }
  return { show, gear, note: notices.note };
}
