import { getNpc } from '../data/npcs.js';
import {
  localBoard, nearGiver, acceptOverseasQuest, claimOverseasQuest, followOverseasGoal,
} from '../game/overseasQuests.js';
import { questXpHTML } from './questXp.js';

function card(game, row) {
  const { board, record, quest, ready, task } = row;
  const home = nearGiver(game, board.id);
  const bounty = record.cleared > 0 && !!quest;
  const boss = bounty && quest.tasks[0].target;
  const image = boss ? 'assets/creatures/bosses/' + boss : 'assets/overseas/' + board.id;
  const title = quest?.title || 'Both quests complete';
  const heading = `<header class="oq-head">
    <img alt="" width="62" height="62" src="${image}.webp">
    <div><span>${board.name} · ${board.giver}</span>
    <strong>${title}</strong></div></header>`;
  if (!quest) return `<article class="journal-card oq-card oq-done">${heading}
    <p>${board.quests.map(q => '✓ ' + q.title).join(' · ')}</p></article>`;
  const steps = quest.tasks.map((t, i) => {
    const done = i < record.step;
    const count = done ? t.amount : i === record.step ? record.count : 0;
    return `<li${t === task ? ' aria-current="step"' : ''}>
      <span>${done ? '✓ ' : ''}${t.text}</span><b>${count}/${t.amount}</b></li>`;
  }).join('');
  const action = task || !home ? 'go' : ready ? 'claim' : 'accept';
  const label = task ? (task.kind === 'hunt' ? 'Go to fight' : 'Go to gather')
    : home ? (ready ? 'Collect rewards' : 'Accept quest')
    : (ready ? 'Return to ' : 'Meet ') + board.giver;
  const phase = ready ? 'Ready to turn in' : record.active ? 'In progress' : 'Available';
  return `<article class="journal-card oq-card${ready ? ' ready' : ''}">
    ${heading}
    <div class="oq-phase">${boss ? '2/2 · Boss hunt · Lv ' + getNpc(boss).level : '1/2 · Town errand'} · ${phase}</div>
    <p>“${quest.story}”</p>
    <ol class="oq-steps">${steps}<li${ready ? ' aria-current="step"' : ''}>Report to ${board.giver} in ${board.name}</li></ol>
    <div class="oq-pay"><b>${quest.payout.coins.toLocaleString('en-SG')} coins</b>
      ${questXpHTML(game, quest.payout)}</div>
    <button class="oq-action" type="button" data-town="${board.id}" data-action="${action}">${label}</button>
  </article>`;
}

// The Journal lists every town. A conversation or atlas pin opens just that
// town, using the same controls and reward preview as the Journal.
function render(ui, panel, townId = null, receipt = null) {
  const { game } = ui;
  const rows = (game.world.towns || []).filter(t => !townId || t.id === townId)
    .map(t => localBoard(game, t.id)).filter(Boolean);
  if (!rows.length) return;
  const cleared = rows.reduce((n, r) => n + r.record.cleared, 0);
  const total = rows.reduce((n, r) => n + r.board.quests.length, 0);
  const summary = townId ? '' : `<header class="oq-summary">
    <strong>${game.world.country} quests</strong><b>${cleared} / ${total}</b>
    <progress class="journal-meter" aria-label="Local quests completed" max="${total}" value="${cleared}"></progress>
    </header>`;
  const hint = cleared === total ? '' : `<p class="oq-hint">Work near the town in the order shown. Each successful harvest counts once. Keep what you gather. XP includes current bonuses.</p>`;
  const html = summary + (receipt ? '<p class="oq-receipt" role="status"></p>' : '') +
    rows.map(row => card(game, row)).join('') + hint;
  let mount = panel.querySelector('.oq-board');
  if (!mount) {
    panel.innerHTML = '<div class="oq-board"></div>';
    mount = panel.querySelector('.oq-board');
  }
  if (mount._content === html && !receipt) return;
  mount._content = html;
  mount.innerHTML = html;
  if (receipt) mount.querySelector('.oq-receipt').textContent = receipt;
  for (const button of mount.querySelectorAll('[data-town]')) button.onclick = () => {
    const { town: id, action } = button.dataset;
    const row = localBoard(game, id);
    if (!row?.quest) return;
    if (action === 'go' || !nearGiver(game, id)) {
      followOverseasGoal(game, id);
      return;
    }
    let message;
    if (action === 'accept') acceptOverseasQuest(game, id);
    else {
      const gains = claimOverseasQuest(game, id);
      if (gains) message = row.quest.reply + ' ' + gains;
    }
    render(ui, panel, townId, message);
  };
}

export function renderOverseasJournal(ui, panel) {
  render(ui, panel);
}

export function openOverseasQuests(ui, back = null, townId = null) {
  const { game } = ui;
  if (!game.world.country) return;
  const row = townId && localBoard(game, townId);
  const name = row ? row.board.name : game.world.country;
  ui.openModal(name + ' quests', body => render(ui, body, row?.board.id), { back });
}
