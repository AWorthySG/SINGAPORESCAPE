import { getNpc } from '../data/npcs.js';
import { OVERSEAS_CREATURES } from '../data/overseasCreatures.js';
import { TOWN_RAIDS } from '../data/townRaids.js';
import { raidSupplyState } from '../game/raidSupplies.js';
import {
  localBoard, nearGiver, acceptOverseasQuest, claimOverseasQuest, followOverseasGoal,
} from '../game/overseasQuests.js';
import { questXpHTML } from './questXp.js';

const raidTitle = 'Supplies Across the Straits';
const routes = [...new Set(TOWN_RAIDS.map(t => t.country))];
export const raidSearch = [raidTitle, 'raid tutorial overseas resources cargo sailing', ...routes, ...TOWN_RAIDS.map(t => t.name)].join(' ');

// This journey follows the player between journals. Reporting each shipment
// advances the same two-part story, independently of the local quest boards.
export function raidJournalCard(game) {
  const { active, claimed, pending, complete } = raidSupplyState(game);
  const state = complete ? 'done' : active ? 'active' : 'notStarted';
  const country = game.world?.country;
  const remaining = routes.filter(c => !claimed.includes(c));
  const town = TOWN_RAIDS.find(t => t.id === pending);
  const ready = town && !country;
  const chip = complete ? 'done' : ready ? 'active ready' : active ? 'active' : 'todo';
  const action = complete ? 'Review' : ready ? 'Report' : 'Guide';
  let goal;
  if (complete) goal = 'Both supply routes are open. Raid again for more resources.';
  else if (town) goal = ready ? `Report the ${town.name} shipment for coins and XP.` : `Return to Singapore to report the ${town.name} shipment.`;
  else if (!active) goal = 'Singapore’s stalls need supplies. Learn to raid towns in Malaysia and Indonesia.';
  else if (country && !remaining.includes(country)) goal = `Return to Singapore, then travel to ${remaining[0]}.`;
  else goal = `Win a town raid in ${country || remaining.join(' or ')} to collect supplies.`;
  const html = `<article class="quest-row journal-card jp-raid${ready ? ' ready' : ''}" data-state="${state}" data-search="${raidSearch}">
    <div class="q-top"><span class="jp-icon"><img alt="" width="34" height="34" src="assets/icons/skill-sailing.webp"></span>
      <b>${raidTitle}</b><span class="q-chip ${chip}" title="Shipments reported">${claimed.length}/${routes.length}</span></div>
    <div class="q-foot journal-next"><div class="q-next"><b>Raid tutorial</b><span>${goal}</span></div>
      <button type="button" class="q-go" data-raid-guide data-journal-focus="raid-guide" aria-label="${action} · ${raidTitle}">${action}</button></div>
  </article>`;
  return { state, html };
}

export function wireRaidJournal(ui, root) {
  const button = root.querySelector('[data-raid-guide]');
  if (button) button.onclick = () => ui.openRaidSupplies();
}

function card(game, row) {
  const { board, record, quest, ready, task } = row;
  const home = nearGiver(game, board.id);
  const bounty = record.cleared > 0 && !!quest;
  const boss = bounty && (task || (ready ? quest.tasks.at(-1) : quest.tasks[0])).target;
  const image = task?.kind === 'hunt'
    ? OVERSEAS_CREATURES[task.target].art : 'assets/creatures/townsfolk/' + board.id + '_guide.webp';
  const title = quest?.title || 'Both quests complete';
  const search = [board.country, board.name, board.giver, ...board.quests.map(q => q.title)].join(' ');
  const heading = `<header class="oq-head">
    <img alt="" width="62" height="62" src="${image}">
    <div><span>${board.name} · ${board.giver}</span>
    <strong>${title}</strong></div></header>`;
  if (!quest) return `<article class="journal-card oq-card oq-done" data-search="${search}">${heading}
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
  return `<article class="journal-card oq-card${ready ? ' ready' : ''}" data-search="${search}">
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
  const cards = rows.map(row => card(game, row));
  if (panel === ui.el?.questPanel) {
    const raid = raidJournalCard(game);
    if (raid.state === 'done') cards.push(raid.html);
    else cards.unshift(raid.html);
  }
  const html = summary + (receipt ? '<p class="oq-receipt" role="status"></p>' : '') + cards.join('') + hint;
  let mount = panel.querySelector('.oq-board');
  if (!mount) {
    panel.innerHTML = '<div class="oq-board"></div>';
    mount = panel.querySelector('.oq-board');
  }
  if (mount._content === html && !receipt) return;
  mount._content = html;
  mount.innerHTML = html;
  wireRaidJournal(ui, mount);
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
