import { QUESTS, questKeywords } from '../data/quests.js';
import { shortcutLabel } from '../data/keyboard.js';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { ITEMS } from '../data/items.js';
import { questXpHTML } from './questXp.js';
import { raidSearch, raidJournalCard, renderOverseasJournal, wireRaidJournal } from './overseasQuests.js';
import { glyphArtHTML, itemIconSVG, lazyIcons, tabIconSVG } from '../render/icons.js';
import { shortNumber } from '../core/utils.js';
import { streakMult } from '../game/bounty.js';
import { whatNext } from '../game/whatnext.js';
import { canRegionTeleport, regionTeleport } from '../game/regionquests.js';
import { pathJournalHTML, choiceBadgeHTML, choiceLineHTML } from './pathui.js';
import { eventsPanelHTML, wireEventsPanel } from './worldeventsui.js';
import { whatNextHTML, wireWhatNext } from './whatnextui.js';
import { linkHTML } from './links.js';
import { DISTRICT_STORIES } from '../data/regionQuests.js';
import { storyDirection, storyPortrait } from './districtguide.js';
import { revealJourney } from './journeyui.js';
import { districtArtwork } from '../data/districtVisuals.js';
import { questReturnTask } from './taskreturn.js';
import { patchParts } from './slotgrid.js';
import { classJobsList, classJobsParts, jobSearchWords, wireClassJobs } from './classjobsui.js';
import { classJobsReady } from '../game/classquests.js';
import { questFooterHTML, questName, queuePanelHTML, wireQuestQueue } from './questqueue.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const VIEWS = [
  ['active', 'Active', 'Active quests', 'No active quests. Browse the quests you can start.'],
  ['notStarted', 'Not started', 'Quests to start', 'You’ve started every quest.'],
  ['done', 'Completed', 'Completed quests', 'Completed quests and their travel rewards will appear here.'],
  ['classJobs', 'Class jobs', 'Class jobs', ''],   // repeatable jobs for your class (classjobsui.js)
];

const searchWords = questKeywords;

// A shop, story or search can open a brief longer than the whole sheet.
// Centre short cards in the readable area. Start a long one at its title,
// clear of the pinned tabs. A detached Journal has its own scroll and no tabs.
export function scrollToQuestCard(card) {
  const sheet = card.closest('.dw-scroll, #panel-body');
  if (!sheet) return card.scrollIntoView({ block: 'start', inline: 'nearest' });
  const frame = sheet.getBoundingClientRect();
  const tabs = sheet.querySelector('#panel-subtabs');
  const top = Math.max(frame.top, tabs?.getBoundingClientRect().bottom ?? frame.top);
  const row = card.getBoundingClientRect();
  const gap = Math.max(8, (frame.bottom - top - row.height) / 2);
  sheet.scrollTop += row.top - top - gap;
}

// Count other tabs from their metadata. Searching must not plot a route,
// resolve a foe or render the other 100+ journal rows on each keystroke.
export function otherJournalMatches({ id, lists, raidState }, terms) {
  const matches = words => {
    const text = words.toLowerCase();
    return terms.every(term => text.includes(term));
  };
  const hits = [];
  for (const [key, name] of VIEWS) {
    if (key === id) continue;
    const words = key === 'classJobs' ? jobSearchWords : searchWords;
    const count = lists[key].filter(d => matches(words(d))).length + (key === raidState && matches(raidSearch) ? 1 : 0);
    if (count) hits.push({ key, name, count });
  }
  return hits;
}

export function journalResults(ui, panel, input, empty, terms, visible) {
  if (!terms.length) { empty.hidden = true; return; }
  const scope = !ui.game.world?.country && ui._journalSearchScope;
  const others = scope ? otherJournalMatches(scope, terms) : [];
  const status = visible ? `${visible} ${visible === 1 ? 'match' : 'matches'}`
    : others.length ? 'Found in another tab' : scope ? 'No matching quests' : 'No matches here';
  const links = others.map(({ key, name, count }) =>
    `<button type="button" data-see-tab="${key}">${name} · ${count}</button>`).join('');
  const html = `<span role="status">${status}</span>${links}<button type="button" data-clear-quests>Clear</button>`;
  empty.hidden = false;
  if (empty._results === html) return;
  const focused = empty.contains(document.activeElement) && document.activeElement.dataset.seeTab;
  empty.innerHTML = html;
  empty._results = html;
  for (const b of empty.querySelectorAll('[data-see-tab]')) {
    b.addEventListener('click', () => panel.querySelector(`[data-journal-view="${b.dataset.seeTab}"]`)?.click());
  }
  empty.querySelector('[data-clear-quests]').addEventListener('click', () => {
    input.value = '';
    input.dispatchEvent(new Event('input'));
    input.focus({ preventScroll: true });
  });
  if (focused) empty.querySelector(`[data-see-tab="${focused}"]`)?.focus({ preventScroll: true });
}

/** Show a measured objective where one exists. A step number is a position in a quest. */
export function questObjectiveAmount(text) {
  const objective = String(text ?? '').replace(/^(Step|Lesson)\s+\d+\/\d+\b/i, '');
  const m = /(-?\d[\d,]*)\s*\/\s*(\d[\d,]*)/.exec(objective);
  if (!m) return null;
  const need = Number(m[2].replaceAll(',', '')), have = Number(m[1].replaceAll(',', ''));
  return need > 0 ? { have: Math.max(0, Math.min(have, need)), need } : null;
}

/** The progress pill on an active quest ("2/5"): its step or lesson where it
 *  has one, else a measured objective ("3/8 rats" gives "3/8"). */
export function questCount(label) {
  const step = /^(?:Step|Lesson)\s+(\d+)\/(\d+)/i.exec(String(label ?? ''));
  if (step) return `${step[1]}/${step[2]}`;
  const amount = questObjectiveAmount(label);
  return amount ? `${amount.have}/${amount.need}` : '';
}

/** What a quest pays: its quest points and any reward items, with their icons. */
function rewardsHTML(d) {
  const { coins, items = [] } = d.payout || {};
  if (!d.qp && !d.payout && !d.classGear) return '';
  const reward = (text, icon = '') => `<span class="jp-reward">${icon}${esc(text)}</span>`;
  const rows = [
    d.qp ? `<span class="jp-reward jp-qp">&#9733; ${d.qp} quest point${d.qp === 1 ? '' : 's'}</span>` : '',
    coins ? reward(`${coins.toLocaleString('en-SG')} coins`, itemIconSVG('coins', 28)) : '',
    ...items.map(([id, qty]) => reward(`${qty.toLocaleString('en-SG')} × ${ITEMS[id].name}`, itemIconSVG(id, 28))),
    d.classGear ? reward(d.classGear) : '',
  ];
  return `<div class="jp-rewards"><b>Rewards</b>${rows.join('')}</div>`;
}

function questCard(game, d, state, guide, open, autoTarget) {
  if (!guide) guide = game.questGuide(d.id);
  const canGo = guide.kind !== 'none' && state !== 'done';
  const ready = state === 'active' && canGo && guide.kind === 'npc' && (guide.handIn || /^(Hand in|Report (back )?to)\b/i.test(guide.text));
  const tp = state === 'done' && canRegionTeleport(game, d.id);
  let label = '';
  try { label = d.progress?.(game) || ''; } catch { /* An older save may not have this quest yet. */ }
  const staged = !!(d.giver && /^Step \d+\/\d+/.test(label));
  const amount = questObjectiveAmount(staged ? guide.text : label);
  const meter = amount ? `<progress class="journal-meter" aria-label="Current objective for ${esc(d.name)}" value="${amount.have}" max="${amount.need}"></progress>` : '';
  const first = state === 'active';
  // An active quest's pill shows how far along it is ("2/5"); a hand-in waits.
  const count = first ? questCount(label) : '';
  const status = state === 'done' ? 'Done' : ready ? 'Hand in' : first ? (staged ? 'Step ' + count : count || 'Active') : canGo ? 'Available' : 'Locked';
  const chip = state === 'done' ? 'done' : ready ? 'active ready' : first ? 'active' : canGo ? 'todo' : 'todo locked';
  const district = game.zonesVisited?.has(d.region) ? districtArtwork(d.region) : null;
  // A district not yet visited keeps its painting back: the quest scroll stands in.
  const stamp = district ? `<span class="journal-art" style="--district-ink:${district.ink};--district-paper:${district.paper}"><img src="${esc(district.src)}" alt="" width="32" height="32" loading="lazy" decoding="async"></span>`
    : `<span class="jp-icon" aria-hidden="true">${glyphArtHTML('ui-quest-unknown', '&#128220;', 30)}</span>`;
  const choice = choiceBadgeHTML(game, d.id);
  const markedStamp = choice ? `<span class="ds-stamp">${stamp}${choice}</span>` : stamp;
  const contact = d.giverName && (first || !canGo) ? `<span class="ds-byline">${esc(d.giverName)} · ${esc(d.region)}</span>` : '';
  const guideButton = district && d.giver && !d.townErrand
    ? `<button type="button" class="ds-read" data-district="${esc(d.region)}" aria-haspopup="dialog" data-journal-focus="district-${d.id}">${storyPortrait(d.giver, 38)}<span>Open story with ${esc(d.giverName)}</span><span aria-hidden="true">›</span></button>` : '';
  const brief = `<span class="q-desc">${linkHTML(game, d.desc)}</span>`;
  const xp = d.payout ? questXpHTML(game, d.payout) : '';
  // Old saves have no history of the bonuses active at hand-in.
  const reference = state === 'done' && xp ? `<span class="q-desc">XP at your current levels and bonuses</span>${xp}` : '';
  const details = `<details class="journal-brief"${open ? ' open' : ''}><summary data-journal-focus="brief-${d.id}">Quest details</summary>${guideButton}${brief}${rewardsHTML(d)}${reference}</details>`;
  const main = first && d.id === game.primaryQuestId;
  const action = main ? `Clear ${d.name} as main quest` : `Set ${d.name} as main quest`;
  const pin = first ? `<button type="button" class="jp-main-quest" data-main-quest="${d.id}" data-journal-focus="main-${d.id}"
      aria-pressed="${main}" aria-label="${esc(action)}" title="${esc(action)}">${main ? 'Main quest' : 'Set main'}</button>` : '';
  const meet = d.giverName && !first && canGo;
  const objective = meet ? `Meet ${d.giverName} in ${d.region}` : guide.text;
  const task = staged && !d.townErrand ? DISTRICT_STORIES.get(d.region)?.steps[game.quests?.[d.id]?.step] : null;
  const heading = !canGo ? 'Requirement' : ready || !staged ? 'Next step' : storyDirection(guide, task).heading;
  const next = state !== 'done' && guide.text ? `<div class="q-foot journal-next">
    <div class="q-next"><b>${heading}</b><span>${linkHTML(game, objective)}</span></div>
    ${canGo ? `<button type="button" class="q-go" data-quest="${d.id}" data-journal-focus="go-${d.id}" aria-label="Go to the next step for ${esc(d.name)}">Go</button>` : ''}</div>` : '';
  return `<article class="quest-row journal-card${ready ? ' ready' : ''}" data-quest="${d.id}" data-state="${state}" data-search="${esc(searchWords(d))}">
    <div class="q-top">${markedStamp}<b>${esc(d.name)}${autoTarget ? ' <span class="jp-auto-flag">Auto</span>' : ''}${contact}</b><span class="q-chip ${chip}"${count && !ready ? ` title="Progress ${count}"` : ''}>${status}</span></div>
    ${label && !staged ? `<div class="journal-objective"><span class="q-prog">${esc(label)}</span>${meter}</div>` : ''}
    ${next}${staged ? meter : ''}
    ${tp ? `<div class="q-foot"><button type="button" class="q-go q-tp" data-tp="${d.id}" data-journal-focus="tp-${d.id}" aria-label="Teleport to ${esc(d.region || d.name)}">Teleport</button></div>` : ''}
    ${choiceLineHTML(game, d.id)}
    ${state === 'done' ? '' : xp}
    ${questFooterHTML(game, d, details, pin)}
  </article>`;
}

// Use the same selection as the next Auto tick, including blocked choices.
// The active tab, search filter and extra objectives pinned on the HUD
// control which rows are visible, not which quest Auto should follow.
function autoQuestHTML(game, id) {
  const guide = id && game.questGuide(id);
  const name = questName(id);
  const blocked = guide?.kind === 'none';
  const step = guide?.text
    ? `<span class="jp-auto-step${blocked ? ' blocked' : ''}">${blocked ? 'Requirement' : guide.wait ? 'Waiting' : 'Next'} · ${esc(guide.text)}</span>` : '';
  return `<button type="button" class="q-auto${game.autoQuest ? ' on' : ''}" aria-pressed="${game.autoQuest}" data-journal-focus="auto">
    <span class="jp-row-ic" aria-hidden="true">${glyphArtHTML('ui-auto-quest', '&#128220;', 28)}</span><span class="ab-switch" aria-hidden="true"><i></i></span>
    <span class="ab-text"><b class="ab-label">Auto quest · ${game.autoQuest ? 'On' : 'Off'}</b>
    <span class="ab-status">${esc(name || 'No available quest')}</span>${step}</span></button>`;
}

function activitiesHTML(game) {
  const b = game.bounties;
  let html = '';
  if (b?.list.length) {
    const pay = streakMult(b.streak), extra = Math.round((pay - 1) * 100);
    html += `<h3 class="quest-head">Daily bounties · ${b.streak} day${b.streak === 1 ? '' : 's'}${extra ? ` (+${extra}% pay)` : ''}</h3>`;
    for (const t of b.list) {
      const pct = Math.min(100, Math.round(t.have / t.need * 100));
      html += `<div class="quest-row bounty-row${t.done ? ' done' : ''}"><div class="q-top"><b>${esc(t.name)}</b>
        <span class="q-chip ${t.done ? 'done' : t.have > 0 ? 'active' : 'todo'}">${t.done ? 'Paid' : `${t.have}/${t.need}`}</span></div>
        <span class="q-desc">Defeat ${t.need}${t.zone ? ` in ${esc(t.zone)}` : ''} · ${shortNumber(Math.round(t.reward * pay))} coins</span>
        <div class="bounty-bar"><i style="width:${pct}%"></i></div></div>`;
    }
    html += '<p class="modal-hint">Finish all three for a bonus. Complete bounties on consecutive days to grow your streak.</p>';
  }
  return html + eventsPanelHTML(game);
}

export function renderQuestJournal(ui, panel) {
  const { game } = ui;
  if (game.world?.country) return renderOverseasJournal(ui, panel);
  // The journal is first built at startup behind a closed tab. Its pictures
  // (one per quest card and reward) then load only once the tab opens.
  const pictures = ui._panelHidden?.(panel) ? lazyIcons : (html) => html;
  const lists = { active: [], notStarted: [], done: [], classJobs: classJobsList(game) };
  for (const d of QUESTS) (lists[game.quests[d.id]?.state] || lists.notStarted).push(d);
  // The raid guide has its own progress and manual battles. Count its
  // visible card in the filters, but keep island quests and Auto separate.
  const raid = raidJournalCard(game);
  const count = key => lists[key].length + (key === raid.state ? 1 : 0);
  const hasActive = count('active') > 0;
  // The class jobs arrive just after startup (classquests.js): draw them once they do.
  if (!ui._journalJobsWait) ui._journalJobsWait = classJobsReady.then(() => ui.renderQuestPanel?.());
  const view = VIEWS.find(([id]) => id === ui._journalView) || VIEWS[hasActive ? 0 : 1];
  const [id, , heading, empty] = view;
  ui._journalSearchScope = { id, lists, raidState: raid.state };
  const done = lists.done.length, aq = game.autoQuestPick();
  const goals = (ui._wnGoals = whatNext(game)).filter((g) => g.kind !== 'quest' || game.quests[g.quest]?.state !== 'active');
  const advice = whatNextHTML(game, goals);
  const jobs = id === 'classJobs';
  const inOrder = jobs ? [] : lists[id].map((d) => ({ d, guide: game.questGuide(d.id) }));
  if (id === 'notStarted') inOrder.sort((a, b) => (a.guide.kind === 'none') - (b.guide.kind === 'none'));
  const main = id === 'active' && lists.active.find((d) => d.id === game.primaryQuestId);
  if (main) {
    const index = inOrder.findIndex(({ d }) => d === main);
    if (index > 0) inOrder.unshift(...inOrder.splice(index, 1));
  }
  const key = (action) => `<kbd>${esc(shortcutLabel(game.shortcutBindings, action))}</kbd>`;
  const shortcut = id === 'active' && lists.active.length ? `<p class="jp-quest-shortcut">
    ${key('J')} or ${key('Shift+Q')} · ${main ? `Next step for <b>${esc(main.name)}</b>` : game.autoQuestQueue.length && aq !== 'slayer' ? 'Next step for the first quest in your queue.' : 'Next available step. Set a main quest to choose.'}</p>` : '';
  const openBriefs = new Set([...panel.querySelectorAll('.journal-brief[open]')].map((el) => el.closest('[data-quest]').dataset.quest));
  const extrasOpen = panel.querySelector('.journal-extras')?.open;
  const cards = jobs ? classJobsParts(game, openBriefs, game.autoQuest && aq) : inOrder.map(({ d, guide }) =>
    questCard(game, d, id, guide, openBriefs.has(d.id), game.autoQuest && d.id === aq));
  if (id === raid.state) {
    if (id === 'done') cards.push(raid.html);
    else cards.splice(main ? 1 : 0, 0, raid.html);
  }
  const points = game.questPoints(), awards = game.achievements?.size || 0;
  // The summary banner: quests done (with a meter), quest points and awards.
  const stats = pictures(`<div class="journal-tally"><span class="jt-art" aria-hidden="true">${tabIconSVG('quests', 44)}</span>
    <span class="jt-main"><span class="jt-label">Island quests</span><span class="jt-count"><b data-journal-done>${done}</b> / ${QUESTS.length}</span></span>
    <progress class="journal-meter" aria-label="Quests completed" value="${done}" max="${QUESTS.length}"></progress>
    <span class="jt-stats"><span>Quest points <b data-journal-points>${points}</b></span><span>Awards <b data-journal-awards>${awards}</b> / ${ACHIEVEMENTS.length}</span></span></div>`);
  const filters = VIEWS.map(([key, name]) => `<button type="button" data-journal-view="${key}" data-journal-focus="view-${key}" aria-pressed="${key === id}">
    ${name} <span>${count(key)}</span></button>`).join('');
  // The list in pieces (one per card), so a redraw swaps only the pieces
  // that changed: a step ticking over on one quest used to rebuild every
  // card, picture and button in the journal. Joined, they are the whole list.
  const previewHint = lists[id].length && id !== 'done'
    ? '<p class="jp-quest-shortcut">XP shown includes your current bonuses. Rewards use the bonuses active when you finish.</p>' : '';
  const order = panel.querySelector('.jp-queue details');
  const queue = queuePanelHTML(game, order?.open ?? true, jobs);
  // Keep Auto visible during a run. Otherwise, put the suggested action
  // first. Its row is wired to the same live goal as the HUD.
  const controlsOpen = panel.querySelector('.journal-plan')?.open ?? !!game.autoQuest;
  const plan = `<details class="journal-plan"${controlsOpen ? ' open' : ''}>
    <summary data-journal-focus="plan">Auto quest · ${game.autoQuest ? 'On' : 'Off'}<span>${game.autoQuestQueue.length ? game.autoQuestQueue.length + ' queued' : 'Plan a route'}</span></summary>
    ${autoQuestHTML(game, aq)}${queue}${shortcut}${previewHint}</details>`;
  const lead = id === 'notStarted' && !hasActive;
  const headingHTML = `<h3 class="journal-heading">${heading}</h3>`;
  const rows = cards.length ? cards : [`<p class="journal-empty">${empty}</p>`];
  // Keep the player’s own current objective above queue controls whenever
  // they're playing manually. A running queue keeps its stop button first.
  const pinned = id === 'active' && !game.autoQuest && cards.length;
  const parts = [lead ? advice : '', ...(pinned ? [headingHTML, rows[0], plan, ...rows.slice(1)] : [plan, headingHTML, ...rows]), `
    <details class="journal-extras"${extrasOpen ? ' open' : ''}><summary data-journal-focus="activities"><span class="jp-row-ic" aria-hidden="true">${glyphArtHTML('ui-objective', '&#127919;', 28)}</span><span class="jp-row-label">Other goals and bounties</span>${game.worldEvents?.active ? ' <span class="q-chip active">Event live</span>' : ''}</summary>
    ${lead ? '' : advice}${pathJournalHTML(ui)}${activitiesHTML(game)}</details>`].map(pictures);
  const html = parts.join('');
  // The "What next?" rows read the latest goals when tapped, so a row kept
  // from an earlier draw (its text unchanged) runs today's goal, not a stale copy.
  const liveGoals = ui._journalGoals ||= [];
  liveGoals.splice(0, liveGoals.length, ...goals);
  // Keep the filter buttons mounted while counts change, including during a tap.
  let content = panel.querySelector('.journal-content'), focusKey, fresh = null;
  if (!content) {
    panel.innerHTML = `<details class="journal-browse">
      <summary><b data-current-view>${view[1]} · ${count(id)}</b><span>Filter &amp; progress</span></summary>
      <div class="journal-views" role="group" aria-label="Quest status">${filters}</div>${stats}
      <p class="jp-scope">The status counts include one raid. Island progress counts the ${QUESTS.length} island quests only.</p>
      </details><div class="journal-content">${html}</div>`;
    content = panel.querySelector('.journal-content') || panel;
    ui._journalParts = null;   // the next change makes every piece once
    for (const b of panel.querySelectorAll('[data-journal-view]')) b.addEventListener('click', () => {
      if (b.getAttribute('aria-pressed') === 'true') return;
      ui._journalView = b.dataset.journalView;
      ui.renderQuestPanel();
      const scroller = panel.closest('.dw-scroll, #panel-body');
      if (scroller) scroller.scrollTop = 0;
      const browse = panel.querySelector('.journal-browse');
      browse.open = false;
      browse.querySelector('summary').focus({ preventScroll: true });
    });
    // A new award updates the banner's count straight away.
    if (!ui._journalAwardsBus && game.bus?.on) {
      ui._journalAwardsBus = true;
      game.bus.on('achievement', () => {
        const el = panel.querySelector('[data-journal-awards]');
        if (el) el.textContent = game.achievements?.size || 0;
      });
    }
  } else {
    // Only what changed is written: an equal value written again still
    // makes the browser restyle that part of the panel.
    const tally = panel.querySelector('.journal-tally');
    const put = (el, value) => { if (el && el.textContent !== String(value)) el.textContent = value; };
    put(panel.querySelector('[data-current-view]'), view[1] + ' · ' + count(id));
    put(tally.querySelector('[data-journal-done]'), done);
    put(tally.querySelector('[data-journal-points]'), points);
    put(tally.querySelector('[data-journal-awards]'), awards);
    const meter = tally.querySelector('progress');
    if (meter.value !== done) meter.value = done;
    for (const b of panel.querySelectorAll('[data-journal-view]')) {
      const view = b.dataset.journalView, pressed = String(view === id);
      if (b.getAttribute('aria-pressed') !== pressed) b.setAttribute('aria-pressed', pressed);
      put(b.querySelector('span'), count(view));
    }
    if (html === ui._journalHTML) return;
    const focused = content.ownerDocument.activeElement;
    focusKey = content.contains(focused) && focused?.dataset?.journalFocus;
    const doc = content.ownerDocument;
    const queueTop = order?.querySelector('.jp-queue-list')?.scrollTop;
    ({ kept: ui._journalParts, fresh } = patchParts(content, parts, ui._journalParts, (part) => {
      const box = doc.createElement('div');
      box.innerHTML = part;
      return [...box.childNodes];
    }));
    if (queueTop) {
      const list = content.querySelector('.jp-queue-list');
      if (list) list.scrollTop = queueTop;
    }
  }
  ui._journalHTML = html;
  // Listeners go on what was just made; a piece kept from the last draw has its own.
  const wire = (root) => {
    wireRaidJournal(ui, root);
    wireQuestQueue(ui, root);
    for (const b of root.querySelectorAll('[data-district]')) {
      b.addEventListener('click', () => ui.openDistrictGuide?.(b.dataset.district));
    }
    for (const b of root.querySelectorAll('[data-main-quest]')) {
      b.addEventListener('click', () => {
        const id = b.dataset.mainQuest;
        game.setPrimaryQuest(id === game.primaryQuestId ? null : id);
      });
    }
    for (const b of root.querySelectorAll('.journal-card .q-go[data-quest]')) {
      b.addEventListener('click', () => {
        const task = questReturnTask(ui, b.closest('.journal-card'), b);
        if (game.questTravel(b.dataset.quest)) {
          if (task) ui.setSourceReturn?.(task);
          revealJourney(ui);
        }
        ui.renderQuestPanel();
      });
    }
    for (const b of root.querySelectorAll('.q-tp')) b.addEventListener('click', () => regionTeleport(game, b.dataset.tp));
    (root.matches?.('.q-auto') ? root : root.querySelector('.q-auto'))?.addEventListener('click', () => game.toggleAutoQuest());
    wireEventsPanel(ui, root);
    wireWhatNext(ui, root, liveGoals);
    wireClassJobs(game, root, () => ui.renderQuestPanel());
  };
  if (!fresh) wire(content);
  else for (const { nodes } of fresh) for (const node of nodes) if (node.nodeType === 1) wire(node);
  if (focusKey) (content.querySelector(`[data-journal-focus="${focusKey}"]`) || panel.querySelector(`[data-journal-view="${id}"]`))?.focus({ preventScroll: true });
}
