// Keep one owner of a character. Freeze before uploading the checkpoint and
// always go through account sync when returning, even on an ambiguous timeout.
import { rememberView } from './returnWorld.js';
import { captureAwayWork, saveGame, savesAreSuppressed, suppressSaves } from '../game/save.js';
import { ITEMS } from '../data/items.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { cloud } from '../game/cloud.js';

function panel(title, description, action, onClick) {
  const box = document.createElement('dialog');
  box.className = 'away-card';
  box.setAttribute('aria-labelledby', 'away-title');
  const heading = box.appendChild(document.createElement('h2'));
  heading.id = 'away-title';
  const text = box.appendChild(document.createElement('p'));
  text.role = 'status';
  const button = box.appendChild(document.createElement('button'));
  button.type = 'button';
  if (onClick) button.addEventListener('click', onClick);
  box.addEventListener('keydown', event => event.stopPropagation());
  box.addEventListener('keyup', event => event.stopPropagation());
  if (!onClick) box.addEventListener('cancel', e => e.preventDefault());
  box.addEventListener('close', () => box.remove());
  document.body.appendChild(box);
  function update(label, info, command) {
    heading.textContent = label;
    text.textContent = info;
    button.disabled = !command;
    button.textContent = command || 'Please wait…';
    if (box.open && command) button.focus();
  }
  update(title, description, action);
  box.showModal();
  return { box, button, update };
}

const activities = {
  gather: 'Auto gathering', quest: 'Auto quest', battle: 'Auto battle', care: 'Parenting',
  life: 'Life skill', make: 'Production batch', fire: 'Firemaking', plan: 'Training plan',
};

function currentTask(game) {
  game.awayEnabled = true;
  try { return captureAwayWork(game); }
  finally { game.awayEnabled = false; }
}

export function handOff(game, sync, loop) {
  const info = text => game.msg(text, 'system');
  if (!game.backgroundEnabled) return info('Turn on Background progress before handing over.');
  const ready = () => !sync._busy && !sync.choice && sync.currentSession() && loop.active && !savesAreSuppressed();
  if (!ready()) return info('Finish syncing your save and try again.');
  const work = currentTask(game);
  if (!work) return info('Start auto gathering, auto combat, a crafting batch or another automatic activity first.');
  const { box, button } = panel(activities[work.kind], 'Continue on the server for up to 8 hours? This pauses play here. Your character can spend supplies and die in combat.', 'Continue on server', () => {
    box.close();
    const now = currentTask(game);
    if (!ready() || !now || now.kind !== work.kind || now.id !== work.id || now.key !== work.key || now.skill !== work.skill) {
      return info('The activity or save changed. Please start the handoff again.');
    }
    transfer(game, sync, loop, info);
  });
  const cancel = box.appendChild(document.createElement('button'));
  cancel.type = 'button';
  cancel.textContent = 'Keep playing';
  cancel.addEventListener('click', () => box.close());
  button.blur();
  cancel.focus();
}

async function transfer(game, sync, loop, info) {
  game.collectLoot(true);
  game.awayEnabled = true;
  try {
    if (!saveGame(game)) return info('Could not save your progress. Server play did not start.');
  } finally { game.awayEnabled = false; }
  const local = sync.localSave();
  if (!local?.data.awayWork) return info('Start auto gathering, auto combat, a crafting batch or another automatic activity first.');
  const card = panel('Saving your place', 'Keep the game open until the server confirms.', null, null);
  card.box.classList.add('away-transfer');
  card.button.addEventListener('click', () => {
    card.box.close();
    if (sync._parked && game.ui?.resumeParked) game.ui.resumeParked();
    else location.reload();
  });
  rememberView(game.ui, sync.account.username);
  sync.setPaused(true);
  suppressSaves();
  loop.stop();
  const ok = await sync.park(local).catch(() => false);
  if (ok) card.update('Working on the server', 'You can close the game. Reopen it or resume here to collect your progress.', 'Resume here');
  else card.update('Handoff unconfirmed', sync.detail || 'Your checkpoint is saved on this device. Reconnect to synchronise before playing.', 'Reconnect');
}

const reasons = {
  limit: 'Your 8 hours are up.', full: 'Your bag filled up.', supplies: 'Check your supplies.',
  death: 'Your character died.', interrupted: 'Your activity stopped.', complete: 'Activity complete.',
  unavailable: 'Work could not continue. Your last checkpoint was kept.',
  partial: 'Time ran out while catching up. Only the time shown was credited.',
  resumed: 'Ready to continue here.',
};

// This is a display copy only. Never pass it back to save or reward logic.
// Keep one, scoped to the signed-in account, so the shortcut also works
// after the current page has closed. No credential or character data needed.
const RECEIPT = 'awa-last-receipt:';
const WEEK = 7 * 24 * 60 * 60 * 1000;
const recent = new WeakMap();

async function acknowledgeReport() {
  try {
    await navigator.clearAppBadge?.();
    const reg = await navigator.serviceWorker?.getRegistration();
    for (const notification of await reg?.getNotifications?.({ tag: 'awa-away' }) || []) notification.close();
  } catch { /* Browser may not support badges or push. */ }
}

export function lastAwayReport(game) {
  const sync = cloud();
  if (!sync.currentSession() || savesAreSuppressed() || document.querySelector('.away-card[open]')) return;
  const key = RECEIPT + sync.account.username;
  let record = recent.get(game);
  try { record ||= JSON.parse(localStorage.getItem(key)); } catch { /* Storage may be unavailable. */ }
  if (record && Date.now() - record.time <= WEEK && Number.isFinite(record.report?.elapsedMs) && Number.isFinite(record.report.xp)) {
    showReport(game, record.report, record.time);
    return;
  }
  const { box } = panel('Away report', 'No server activity report here in the past seven days. Use Continue on server while training to get a report when you return.', 'Close', () => box.close());
}

export function welcomeBack(game, report) {
  const record = { time: Date.now(), report };
  recent.set(game, record);
  const account = cloud().account;
  if (account?.username) {
    try { localStorage.setItem(RECEIPT + account.username, JSON.stringify(record)); } catch { /* Keep the in-memory copy. */ }
  }
  acknowledgeReport();
  showReport(game, report);
}

function showReport(game, report, previous) {
  const seconds = Math.floor(report.elapsedMs / 1000);
  const time = seconds >= 3600 ? Math.floor(seconds / 3600) + 'h ' + Math.floor(seconds / 60) % 60 + 'm'
    : seconds >= 60 ? Math.floor(seconds / 60) + 'm ' + seconds % 60 + 's' : seconds + 's';
  const summary = time + ' on the server · +' + Math.floor(report.xp).toLocaleString() + ' XP. ' + (reasons[report.reason] || '');
  const drops = Object.entries(report.items || {});
  if (!previous) {
    game.msg(summary, 'system');
    for (const [id, qty] of drops) game.msg('Away · ' + qty.toLocaleString() + ' × ' + (ITEMS[id]?.name || id), 'system');
    if (report.more) game.msg('More items were added. Check your bag and bank for the complete totals.', 'system');
  }
  const { box, button } = panel('Welcome back', summary, previous ? 'Close' : 'Continue', () => box.close());
  box.classList.add('away-report');
  const receipt = document.createElement('div');
  receipt.className = 'away-summary';
  box.insertBefore(receipt, button);
  if (previous) receipt.appendChild(document.createElement('small')).textContent =
    'Last collected on this device · ' + new Date(previous).toLocaleString();
  function group(title, values, catalogue, spent = false) {
    const entries = Object.entries(values || {}).filter(([, n]) => Number.isFinite(n) && n > 0).sort((a, b) => b[1] - a[1]);
    if (!entries.length) return;
    const section = receipt.appendChild(document.createElement('details'));
    section.open = entries.length <= 5;
    if (spent) section.className = 'spent';
    section.appendChild(document.createElement('summary')).textContent = title + ' · ' + entries.length;
    const list = section.appendChild(document.createElement('ul'));
    for (const [id, amount] of entries) {
      const line = list.appendChild(document.createElement('li'));
      line.appendChild(document.createElement('span')).textContent = catalogue[id]?.name || id;
      line.appendChild(document.createElement('b')).textContent = (spent ? '−' : '+') + amount.toLocaleString('en-GB', { maximumFractionDigits: 1 });
    }
  }
  group('XP by skill', report.skills, SKILL_BY_ID);
  group('Items gained', report.items, ITEMS);
  group('Supplies used or lost', report.spent, ITEMS, true);
  if (drops.length || Object.keys(report.spent || {}).length) {
    receipt.appendChild(document.createElement('small')).textContent = 'Item changes are net amounts at each checkpoint.' +
      (report.more ? ' Some rows are omitted. Your bag and bank have the full totals.' : '');
  }
  if (activities[report.activity]) box.querySelector('h2').textContent = activities[report.activity] + ' report';
  const ui = game.ui;
  if (!ui || ui.modal?.locked) return;
  const next = (label, open) => {
    const control = box.appendChild(document.createElement('button'));
    control.type = 'button';
    control.textContent = label;
    control.onclick = () => {
      if (!cloud().currentSession() || savesAreSuppressed() || ui.modal?.locked) return;
      box.dataset.actionTaken = 'yes';
      box.close();
      open();
    };
  };
  // Show relevant choices without walking, spending or changing automation.
  if (report.reason === 'full') {
    next('Show nearest bank', () => {
      const p = game.playerTile();
      let obj, distance = Infinity;
      for (const spot of game.world.objects) {
        if (spot.objId !== 'bank_booth' || spot.worldEvent) continue;
        const d = Math.max(Math.abs(p.x - spot.x), Math.abs(p.y - spot.y));
        if (d < distance) { distance = d; obj = spot; }
      }
      ui.openWorldMap(obj ? { x: obj.x, y: obj.y, f: 'bank', label: obj.def.name, obj } : null, { view: 'terrain' });
    });
  } else if (report.reason === 'supplies') {
    const missing = Object.keys(report.spent || {}).find(id => Object.hasOwn(ITEMS, id) && !game.inventory.count(id));
    if (missing) next('Find ' + ITEMS[missing].name, () => ui.openSkillGuide(null, { itemId: missing }));
    else if (report.skills?.fishing) next('Fishing guide', () => ui.openSkillGuide('fishing'));
    else next('Find supplies', () => ui.openSkillGuide(null));
  }
  if (report.activity === 'plan') {
    next('Review training plan', () => import('./trainingui.js').then(m => {
      if (cloud().currentSession() && !savesAreSuppressed() && !ui.modal?.locked) m.openTrainingPlan(ui);
    }).catch(() => game.msg('Reopen your training plan from Settings.', 'system')));
  } else if (['gather', 'life', 'make', 'care', 'fire'].includes(report.activity)) {
    next('Life skills', () => ui.openLifeSkills?.());
  }
}
