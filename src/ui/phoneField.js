// Phone-sized field of play. The two small launchers and the More tray
// borrow the live controls. A change here should never fork their behaviour,
// save a second set of Auto flags or turn off a mode while closing a sheet.
import { setAttr, setHidden, setText } from './uifx.js';

const panels = {
  auto: 'Auto modes', goals: 'Objectives', effects: 'Active effects',
  updates: 'XP & updates', travel: 'Travel & camera',
};
const links = [
  ['goals', 'objective', 'Goals'], ['effects', 'perks', 'Buffs'],
  ['log', 'chat-log', 'Log'], ['updates', 'skill_unlock', 'XP & news'],
];
const image = name => '<img width="26" height="26" alt="" draggable="false" src="assets/icons/ui-' + name + '.webp">';
const id = key => document.getElementById(key);

export function installPhoneField(ui) {
  const root = id('game-root');
  if (!root || !ui._touchLayout) return;
  const create = (host, tag, name, html) => {
    const el = document.createElement(tag);
    if (tag === 'button') el.type = 'button';
    el.id = name;
    el.innerHTML = html;
    host.appendChild(el);
    return el;
  };
  const autoButton = create(root, 'button', 'phone-mode', image('auto') + '<span>Auto</span>');
  // Keep Travel available with the map folded, and separate from the
  // minimap's tap and zoom handlers.
  const routeButton = create(root, 'button', 'phone-route', 'Travel');
  routeButton.setAttribute('aria-label', 'Travel, map and camera');
  routeButton.setAttribute('aria-describedby', 'minimap-region');
  const pocket = create(root, 'section', 'phone-pocket',
    '<header><b id="phone-pocket-title"></b><button type="button" aria-label="Close">' + image('close') + '</button></header>' +
    '<div class="phone-content"></div>');
  const title = id('phone-pocket-title'), content = pocket.lastElementChild;
  const dismiss = pocket.querySelector('header button');
  pocket.hidden = true;
  pocket.setAttribute('aria-labelledby', title.id);
  let active = false, page = '', opener, clock, lastMode, good = 0, bad = 0, news = 0, unread = 0;
  const borrowed = [];
  const more = () => id('quickbar')?.querySelector('.qb-more');

  // Put each element back at its exact sibling position, preserving input
  // handlers, live counters, accessibility relationships and map state.
  function take(name, parent = content) {
    const node = id(name);
    if (!node) return;
    const anchor = document.createComment(name);
    node.before(anchor);
    borrowed.push({ node, anchor });
    parent.appendChild(node);
    return node;
  }

  function close(restore = false) {
    if (!page) return;
    const old = page;
    page = '';
    if (old === 'travel' && id('view-actions')?.hidden === false) id('view-actions').querySelector('[data-view="close"]')?.click();
    if (old === 'effects') pocket.querySelector('button[aria-controls="hud-buff-list"][aria-expanded="true"]')?.click();
    if (old === 'updates') ui.xpHud?.closeTip();
    pocket.hidden = true;
    clock = null;
    for (const { node, anchor } of borrowed.splice(0)) anchor.replaceWith(node);
    content.replaceChildren();
    if (opener === autoButton || opener === routeButton) opener.setAttribute('aria-expanded', 'false');
    if (restore) (opener?.isConnected ? opener : more())?.focus({ preventScroll: true });
    if (old === 'goals') ui.renderTracker();
    delete pocket.dataset.page;
    ui.lane?.placeSoon?.();
    document.removeEventListener('pointerdown', outside, true);
    document.removeEventListener('keydown', escape, true);
    document.removeEventListener('focusin', away);
  }
  function outside(e) {
    if (!pocket.contains(e.target) && (opener === more() || !opener?.contains(e.target))) close();
  }
  function away(e) {
    if (!pocket.contains(e.target) && !opener?.contains(e.target) && !id('tooltip')?.contains(e.target)) close();
  }
  function escape(e) {
    if (e.key !== 'Escape') return;
    if (page === 'travel' && id('view-actions')?.hidden === false) return;
    e.preventDefault();
    e.stopPropagation();
    close(true);
  }
  function empty(text) {
    const note = document.createElement('p');
    note.className = 'phone-empty';
    note.textContent = text;
    content.appendChild(note);
  }

  function show(key) {
    if (!active) return;
    if (key === page) return close(true);
    foldTrays();
    if (key === 'close') return;
    if (key === 'layout') return ui.openHudEditor?.();
    if (key === 'log') {
      if (id('chatbox').classList.contains('collapsed')) id('chat-collapse').click();
      id('chat-log').focus({ preventScroll: true });
      return;
    }
    if (!Object.hasOwn(panels, key)) return;
    opener = key === 'auto' ? autoButton : key === 'travel' ? routeButton : more();
    page = key;
    pocket.dataset.page = key;
    setText(title, panels[key]);
    if (key === 'auto') {
      take('auto-seg');
      take('auto-pause');
    } else if (key === 'effects') {
      const effects = take('desk-effects');
      const first = effects?.querySelector('.desk-debuffs:not([hidden])') || effects?.querySelector('.desk-buffs:not([hidden])');
      if (first?.getAttribute('aria-expanded') === 'false') first.click();
      empty('No active buffs or debuffs.');
    } else if (key === 'goals') {
      ui.renderTracker();
      take('quest-tracker');
      empty('No tracked objectives.');
      const journal = create(content, 'button', 'phone-journal', 'Open Journal');
      journal.onclick = () => { close(); ui.showPanelView('quests'); };
    } else if (key === 'updates') {
      ui.xpHud?._root?.();
      ui.lane?._root?.();
      take('xp-hud');
      take('notice-lane');
      empty('No recent gains or notices. Open the log for earlier messages.');
    } else {
      const time = create(content, 'div', 'phone-time', '');
      take('daynight-badge', time);
      clock = create(time, 'span', 'phone-clock', '');
      setText(clock, ui._dnWhen || '');
      take('minimap-dock');
      const block = create(content, 'div', 'phone-map-tools', '');
      for (const name of ['minimap-zoom', 'minimap-collapse', 'view-3d', 'sgphone-button', 'island-toggle', 'photo-btn', 'home-btn']) {
        take(name, block);
      }
      take('view-actions');
    }
    pocket.hidden = false;
    content.scrollTop = 0;
    // The More button controls its own popup. Only the two direct
    // launchers advertise expansion of this sheet.
    if (opener !== more()) opener.setAttribute('aria-expanded', 'true');
    dismiss.focus({ preventScroll: true });
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('keydown', escape, true);
    document.addEventListener('focusin', away);
    ui.lane?.placeSoon?.();
  }
  for (const [button, key] of [[autoButton, 'auto'], [routeButton, 'travel']]) {
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', pocket.id);
    button.addEventListener('click', () => show(key));
  }
  dismiss.addEventListener('click', () => close(true));
  pocket.addEventListener('click', e => {
    if (e.target.closest('#auto-battle-cfg,#auto-pause,#map-btn,#tp-row,#route-cancel,#route-destination,#task-return,' +
      '#world-event-hud,#sgphone-button,#island-toggle,#home-btn,#photo-btn,#minimap-collapse,#view-switch,[data-view="guide"]')) close();
    else if (e.target.closest('#view-3d') && !id('view-actions').hidden)
      id('view-actions').scrollIntoView({ block: 'nearest' });
  });
  // Rotation may keep the same Compact preset. Restore moved controls
  // and fold the separate QuickBar popover even in that case.
  function foldTrays() {
    if (!active) return;
    close();
    if (id('quickbar')?.classList.contains('open')) ui.quickBar?._setOpen?.(false);
  }
  window.addEventListener('pagehide', foldTrays);
  const orientation = window.matchMedia('(orientation: landscape)');
  let wasLandscape = orientation.matches;
  function onViewport() {
    if (wasLandscape === orientation.matches) return;
    wasLandscape = orientation.matches;
    foldTrays();
  }
  orientation.addEventListener?.('change', onViewport);
  window.addEventListener('pageshow', onViewport);
  window.addEventListener('resize', onViewport);

  // Keep the shortcut badges current even when QuickBar rebuilds its slots.
  function badges() {
    const button = more(), badge = id('phone-effect-count');
    if (!button || !badge) return;
    const count = good + bad;
    for (const [name, total] of [['effect', count], ['log', unread], ['news', news]]) {
      const counter = id('phone-' + name + '-count');
      setHidden(counter, !total);
      setText(counter, total > 99 ? '99+' : String(total));
    }
    setText(id('phone-effect-link'), bad ? 'Effects' : 'Buffs');
    button.classList.toggle('afflicted', !!bad);
    button.classList.toggle('news', !!news);
    setAttr(button, 'aria-label', 'More actions' + (count ? ', ' + good + ' buffs and ' + bad + ' debuffs' : ''));
  }
  function connectShortcuts() {
    const pop = id('quick-actions'), button = more();
    if (!pop || !button) return;
    if (!active) {
      id('phone-links')?.remove();
      id('phone-more-label')?.remove();
      button.classList.remove('afflicted', 'news');
      button.setAttribute('aria-label', 'Quick actions');
      return;
    }
    if (id('phone-links')) return;
    create(button, 'span', 'phone-more-label', 'More');
    const linksBar = create(pop, 'div', 'phone-links',
      '<header><b>Quick actions</b><button type="button" data-phone-tool="layout" aria-label="Personalise HUD">' +
      image('settings') + 'HUD</button><button type="button" data-phone-tool="close" aria-label="Close quick actions">' +
      image('close') + '</button></header>' +
      links.map(([tool, icon, name]) => {
        const badge = { effects: 'effect', log: 'log', updates: 'news' }[tool];
        return '<button type="button" data-phone-tool="' + tool + '">' + image(icon) +
          (tool === 'effects' ? '<span id="phone-effect-link">Buffs</span>' : name) +
          (badge ? '<b class="phone-count" id="phone-' + badge + '-count" hidden></b>' : '') + '</button>';
      }).join(''));
    pop.prepend(linksBar);
    badges();
  }

  function auto(mode, paused, label = 'Auto') {
    if (!active) return;
    const state = (mode || 'off') + (paused ? '-paused' : '');
    if (lastMode === state) return;
    lastMode = state;
    const icon = ['battle', 'gather', 'quest'].includes(mode) ? 'auto-' + mode : 'auto';
    autoButton.firstElementChild.src = 'assets/icons/ui-' + icon + '.webp';
    setText(autoButton.lastElementChild, paused ? 'Paused' : label);
    autoButton.classList.toggle('running', !!mode && !paused);
    autoButton.classList.toggle('paused', paused);
    autoButton.setAttribute('aria-label', 'Auto modes' + (mode ? ', ' + label + (paused ? ' paused' : ' active') : ''));
  }
  return {
    get active() { return active; },
    get reading() { return !!page || (active && !!id('quickbar')?.classList.contains('open')); },
    get busy() { return active && (ui.compactHud?._mode === 'combat' || ui.compactHud?._mode === 'gather'); },
    show, close, auto, connectShortcuts, foldTrays,
    time(when) { if (clock) setText(clock, when); },
    readingGoals: () => page === 'goals',
    storesNotices() { return page === 'updates' || this.busy; },
    messages(count) {
      const total = Math.min(count, 100);
      if (unread === total) return;
      unread = total;
      if (active) badges();
    },
    notices(count) {
      if (news === count) return;
      news = count;
      if (active) badges();
    },
    effects(buffCount, debuffCount) {
      if (buffCount === good && debuffCount === bad) return;
      good = buffCount;
      bad = debuffCount;
      if (active) badges();
    },
    setActive(value) {
      if (active === value) return;
      if (value) ui.quickBar?._setOpen?.(false);
      foldTrays();
      active = value;
      lastMode = null;
      root.classList.toggle('phone-compact', active);
      ui.refitPhoneVitals?.();
      ui.editWorldFolds?.compactTarget?.(active);
      connectShortcuts();
      ui.refitTouchLayout?.();
      ui.lane?.placeSoon?.();
    },
  };
}
