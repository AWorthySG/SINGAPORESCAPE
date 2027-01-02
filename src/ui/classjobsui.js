// The journal's "Class jobs" view (questjournal.js): your class's three
// repeatable jobs (src/game/classquests.js) as quest cards. A job can be taken
// here or from its giver; "Go" walks to its next step as for any quest.
import { CLASS_BY_ID } from '../data/classes.js';
import { getNpc } from '../data/npcs.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { itemIconSVG, skillIconSVG } from '../render/icons.js';
import * as CQ from '../game/classquests.js';
import { questXpHTML } from './questXp.js';
import { questFooterHTML } from './questqueue.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const mins = (ms) => Math.max(1, Math.ceil(ms / 60000));

/** The jobs the view lists (your class's, in order). */
export const classJobsList = (game) => CQ.classJobsFor(game);

export const jobSearchWords = (l) => [l.name, getNpc(l.giver).name, l.region, l.combat, 'class job'].filter(Boolean).join(' ');

function cardHTML(game, l, open, autoTarget) {
  const status = CQ.classJobStatus(game, l);
  const guide = game.questGuide(l.id);
  const active = status === 'active';
  const q = active ? game.classJobs.active : null;
  const st = q && l.steps[q.step];
  const label = st ? `Step ${q.step + 1}/${l.steps.length}${st.kind === 'kill' ? ` ${Math.min(q.n || 0, st.qty)}/${st.qty}` : ''}` : '';
  const times = game.classJobs?.times?.[l.id] || 0;
  const wait = CQ.classJobWait(game, l.id);
  const [chipText, chip] = {
    active: [label.replace(/^Step /, '') || 'Active', 'active'],
    available: ['Available', 'todo'],
    cooldown: [`${mins(wait)} min`, 'done'],
    busy: ['Later', 'todo locked'],
    locked: ['Locked', 'todo locked'],
  }[status] || ['', 'todo locked'];
  // An open job is taken right here (its giver offers it too); a running one has "Go".
  const button = status === 'available'
    ? `<button type="button" class="q-go cj-take" data-cj-take="${l.id}" data-journal-focus="take-${l.id}" aria-label="Take the job ${esc(l.name)} now">Take</button>`
    : active && guide.kind !== 'none' ? `<button type="button" class="q-go" data-quest="${l.id}" data-journal-focus="go-${l.id}" aria-label="Go to the next step for ${esc(l.name)}">Go</button>` : '';
  const next = guide.text ? `<div class="q-foot journal-next">
    <div class="q-next"><b>${active ? 'Next step' : status === 'available' ? 'Giver' : 'Requirement'}</b><span>${esc(status === 'available' ? getNpc(l.giver).name : guide.text)}</span></div>
    ${button}</div>` : '';
  const quit = active
    ? `<button type="button" class="jp-main-quest cj-quit" data-cj-quit="${l.id}" data-journal-focus="quit-${l.id}" aria-label="Give up ${esc(l.name)}">Give up</button>` : '';
  const brief = `<span class="q-desc">${esc(l.desc)} From ${esc(getNpc(l.giver).name)}.${times ? ` Done ${times} time${times === 1 ? '' : 's'}.` : ''}</span>`;
  const pay = CQ.classJobPayout(game, l);
  const coins = `<div class="jp-rewards"><b>Pays now</b><span class="jp-reward">${itemIconSVG('coins', 28)}${pay.coins.toLocaleString('en-SG')} coins</span></div>`;
  const details = `<details class="journal-brief"${open ? ' open' : ''}><summary data-journal-focus="brief-${l.id}">Job details</summary>${brief}${coins}</details>`;
  return `<article class="quest-row journal-card class-job" data-quest="${l.id}" data-state="${active ? 'active' : 'notStarted'}" data-search="${esc(jobSearchWords(l))}">
    <div class="q-top"><span class="jp-icon" aria-hidden="true">${skillIconSVG(l.combat, 34)}</span><b>${esc(l.name)}${autoTarget ? ' <span class="jp-auto-flag">Auto</span>' : ''}</b><span class="q-chip ${chip}">${esc(chipText)}</span></div>
    ${label ? `<div class="journal-objective"><span class="q-prog">${esc(label)}</span></div>` : ''}
    ${next}
    ${questXpHTML(game, pay, l)}
    ${questFooterHTML(game, l, details, quit)}
  </article>`;
}

/** The view's pieces (questjournal.js joins them and patches only what changed). */
export function classJobsParts(game, openBriefs, targetId) {
  const cls = CLASS_BY_ID[game.jobClass];
  const list = classJobsList(game);
  const intro = `<p class="journal-empty cj-intro">${cls ? `Repeatable jobs for a ${esc(cls.name)}. One at a time; each pays ${esc(SKILL_BY_ID[list[0]?.combat]?.name || 'combat')} and life skill XP for your level, and can be taken again ${mins(CQ.CLASS_JOB_COOLDOWN_MS)} min after you finish it.` : 'Choose a class to get class jobs.'}</p>`;
  if (!list.length) return [intro, `<p class="journal-empty">${cls ? `No jobs for a ${esc(cls.name)} yet. They’re on the way.` : ''}</p>`];
  return [intro, ...list.map((l) => cardHTML(game, l, openBriefs.has(l.id), l.id === targetId))];
}

/** Wire the view's own buttons ("Go" is wired by the journal). */
export function wireClassJobs(game, root, rerender) {
  for (const b of root.querySelectorAll('[data-cj-take]')) b.addEventListener('click', () => { CQ.startClassJob(game, b.dataset.cjTake); rerender(); });
  for (const b of root.querySelectorAll('[data-cj-quit]')) b.addEventListener('click', () => { CQ.abandonClassJob(game); rerender(); });
}
