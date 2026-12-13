// Keep one owner of a character. Freeze before uploading the checkpoint and
// always go through account sync when returning, even on an ambiguous timeout.
import { captureAwayWork, saveGame, savesAreSuppressed, suppressSaves } from '../game/save.js';
import { ITEMS } from '../data/items.js';
import { SKILL_BY_ID } from '../data/skills.js';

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
  life: 'Life skill', make: 'Production batch', fire: 'Firemaking',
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
  card.button.addEventListener('click', () => location.reload());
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

export function welcomeBack(game, report) {
  const seconds = Math.floor(report.elapsedMs / 1000);
  const time = seconds >= 3600 ? Math.floor(seconds / 3600) + 'h ' + Math.floor(seconds / 60) % 60 + 'm'
    : seconds >= 60 ? Math.floor(seconds / 60) + 'm ' + seconds % 60 + 's' : seconds + 's';
  const summary = time + ' on the server · +' + Math.floor(report.xp).toLocaleString() + ' XP. ' + (reasons[report.reason] || '');
  const drops = Object.entries(report.items || {}).map(([id, qty]) => qty.toLocaleString() + ' × ' + (ITEMS[id]?.name || id));
  game.msg(summary, 'system');
  for (const item of drops) game.msg('Away · ' + item, 'system');
  if (report.more) game.msg('More items were added. Check your bag and bank for the complete totals.', 'system');
  const { box, button } = panel('Welcome back', summary, 'Continue', () => box.close());
  const receipt = document.createElement('div');
  receipt.className = 'away-summary';
  box.insertBefore(receipt, button);
  function group(title, values, catalogue, spent = false) {
    const entries = Object.entries(values || {}).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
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
}
