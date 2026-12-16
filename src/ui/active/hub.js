import { SKILL_BY_ID, SKILL_GROUPS, SKILLS } from '../../data/skills.js';
import { LIFE_IDS, GRADES, MODES, PREMIUM, activityXpPercent } from '../../game/lifePlay.js';
import { skillIconSVG } from '../../render/icons.js';
import { bindRecords, recordsHTML } from './records.js';
import { awardFestival, bindFestivals, festivalHTML } from './festivals.js';
import { esc, runSession } from './session.js';

export const groups = SKILL_GROUPS.filter(group => group.id !== 'combat').map(group =>
  [group.name, SKILLS.filter(skill => skill.group === group.id && LIFE_IDS.has(skill.id))]);
const names = { auto: 'Auto', assisted: 'Assisted', active: 'Active' };
// Keep the banks lazy. The choice lasts for this game session and never
// changes a skill's training style, XP timer or saved records.
const chosenPaper = new WeakMap();
const papers = [
  { id: 'mixed', label: 'Mixed', title: 'Mixed quiz', help: '3 H2 Economics questions and 2 General Paper comprehension questions on one topic.' },
  { id: 'economics', label: 'H2 Economics', title: 'H2 Economics quiz', help: '5 questions on economic concepts, diagrams and real-world decisions.' },
  { id: 'gp', label: 'GP Paper 2', title: 'General Paper · Paper 2', help: 'Read two short passages and answer 5 multiple-choice questions, including comparison and application to Singapore.' },
];
const descriptions = {
  auto: 'Train as usual at 100% XP. Choose Assisted or Active to join an optional round.',
  assisted: `Look for Play now while training. Follow the hints for up to ${activityXpPercent('assisted', 100)}% extra XP. You can skip any invitation.`,
  active: `Answer correctly for ${activityXpPercent('active', 10)}–${activityXpPercent('active', 100)}% extra XP. A perfect round doubles your training XP.`,
};
const tabs = ['Activities', 'Records', 'Festivals'];
const tabButtons = selected => `<nav class="lp-tabs" aria-label="Life skill activities">${tabs.map((name, i) =>
  `<button type="button" data-tab="${i}" aria-pressed="${selected === i}">${name}</button>`).join('')}</nav>`;
const action = (key, label, primary = false) => `<button type="button" class="lp-action${primary ? ' lp-good' : ''}" data-action="${key}">${esc(label)}</button>`;

function banner(game, skill) {
  const s = SKILL_BY_ID[skill];
  const paper = chosenPaper.get(game) || papers[0];
  return `<div class="lp-cover">${skillIconSVG(skill, 52)}<div><small>${esc(s.name)} · Lv ${game.skills.level(skill).toLocaleString('en-GB')}</small>
    <strong>${esc(paper.title)}</strong></div></div>`;
}

function library(game) {
  const model = game.lifePlay;
  return `<div class="lp-cover">${skillIconSVG('fishing', 48)}<div><strong>Pick a skill to boost</strong>
    <small>${LIFE_IDS.size} life skills · 1 minute of bonus XP</small></div></div>
    <p class="exam-subjects">Choose H2 Economics, General Paper comprehension (Paper 2) or a mix of both. Each round has five multiple-choice questions.</p>
    <p class="lp-muted">Training continues while you answer. No time limit or entry fee.</p>
    <input type="search" class="lp-find" placeholder="Find a life skill" aria-label="Search life skills">
    ${groups.map(([group, skills]) => `<section data-group><h3>${group}</h3>
      <div class="lp-grid">${skills.map(({ id }) => {
        const s = SKILL_BY_ID[id], bonus = model.bonus(id), entry = model.entries[id];
        const mark = bonus ? '+' + bonus + '% XP' : entry?.rounds ? 'Best ' + entry.best + '/100' : 'Play';
        return `<button type="button" class="lp-skill" data-skill="${id}">
          ${skillIconSVG(id, 35)}<span><strong>${esc(s.name)}</strong><small>Lv ${game.skills.level(id).toLocaleString('en-GB')}</small><em>${mark} ›</em></span></button>`;
      }).join('')}</div></section>`).join('')}
    <p class="lp-empty" hidden>No matching skills. Try a different skill.</p>`;
}

function lobby(game, skill) {
  const model = game.lifePlay, entry = model.entries[skill];
  const paper = chosenPaper.get(game) || papers[0];
  const mode = model.mode(skill), bonus = model.bonus(skill);
  const seconds = bonus ? Math.ceil((entry.until - game.playMs) / 1000) : 0;
  return banner(game, skill) + `<section class="lp-card">
    <strong id="exam-choice">Quiz subject</strong>
    <div class="lp-tabs" role="group" aria-labelledby="exam-choice" aria-describedby="exam-format">${papers.map(p =>
      `<button type="button" data-paper="${p.id}" aria-pressed="${p === paper}">${esc(p.label)}</button>`).join('')}</div>
    <p id="exam-format">${esc(paper.help)}</p>
    <div class="lp-muted">5 questions · 20 points each · No time limit</div>
  </section>
  <div class="lp-card">
    <div class="lp-row"><strong>Training style</strong>${entry?.rounds ? `<span class="lp-tag">Best ${entry.best}/100</span>` : ''}</div>
    <div class="lp-tabs" role="group" aria-label="Training style">${MODES.map(m =>
      `<button type="button" data-mode="${m}" aria-pressed="${m === mode}">${names[m]}</button>`).join('')}</div>
    <p>${descriptions[mode]}</p>
    ${bonus ? `<div class="lp-status">+${bonus}% XP · ${seconds}s left when opened. Changing style ends this bonus.</div>` : ''}
    ${mode === 'auto' ? action('try', 'Try an Assisted quiz', true) : action('start', 'Start quiz', true)}
    <p class="lp-muted">Only normal training gives XP and items. Each bonus lasts one minute of game time and applies to this skill. Switching styles leaves your current task alone.</p>
    ${action('guide', 'Training & Auto controls ›')}
  </div>
  <details class="lp-card"><summary>How scoring and grades work</summary>
    <p>Tap an answer or press 1–4. Each question earns 20 points on the first try, 10 on a retry or 0 after two misses. Assisted shows hints from the start. Active gives a hint after a miss. Finish all five to claim your bonus.</p>
    <p>Only one quiz bonus runs per skill. An equal or higher bonus restarts the minute. A weaker round leaves the current bonus and timer alone. Quiz XP multiplies with Golden Hours, rested XP and gathering streaks. Open Skills to see the combined bonus.</p>
    <p>Earn a grade for the next eligible item produced during your bonus minute. The certificate adds a premium to the next matching unit you sell, even if it came from another stack.</p>
    <p>40 · Fine +10%<br>65 · Excellent +25%<br>85 · Exceptional +50%<br>98 · Masterpiece +50% and a keepsake</p>
    <p>Equipment has its own quality. Every activity can earn a personal record, even skills without saleable goods.</p>
  </details>`;
}

function resultHTML(game, skill, result, summary, record, festival) {
  const { score, grade, pct, applied } = result;
  const bonus = applied ? `+${pct}% ${SKILL_BY_ID[skill].name} XP for the next minute.` :
    game.lifePlay.bonus(skill) ? 'Your stronger bonus is still running.' : 'Try another round to earn a bonus.';
  return banner(game, skill) + `<section class="lp-card lp-result" role="status">
    <div class="lp-row"><strong>${score}/100</strong><span class="lp-tag">${GRADES[grade]}</span></div>
    ${record ? `<h3>${esc(record)}</h3>` : ''}<p>${esc(summary)}</p>
    <div class="lp-status">${esc(bonus)}</div>
    ${applied && grade ? `<p class="lp-muted">The next eligible item you produce in this minute earns a +${PREMIUM[grade]}% sale certificate.</p>` : ''}
    ${festival ? `<p>${esc(festival)}</p>` : ''}</section>
    <div class="lp-grid">${action('close', 'Back to game', true)}${action('guide', 'Train this skill')}
      ${action('start', 'Play again')}${action('records', 'My records')}</div>`;
}

// Every switch uses a new container, including subpages with delegated events.
// Back, close, an incoming story window and hidden tabs all retire the session.
export function openHub(ui, initialSkill, back) {
  const { game } = ui, model = game.lifePlay;
  let tab = 0, skill = LIFE_IDS.has(initialSkill) ? initialSkill : null;
  const exit = () => back ? back() : ui.closeModal();
  const directory = (index = tab) => { skill = null; tab = index; draw(); };
  const play = id => { if (LIFE_IDS.has(id)) { skill = id; draw(); } };
  const guide = () => ui.openSkillGuide(skill, { back: () => draw() });

  function draw(result = '') {
    const onBack = result ? () => draw() : skill ? () => directory() : exit;
    ui.openModal(skill ? SKILL_BY_ID[skill].name : 'Life skills', body => {
      const modal = ui.modal;
      modal.lifePlay = true;
      const markup = result || (skill ? lobby(game, skill) : tab === 0 ? library(game) : tab === 1 ? recordsHTML(game) : festivalHTML(game));
      body.innerHTML = `<section class="lp-shell">${tabButtons(skill ? -1 : tab)}<div class="lp-page">${markup}</div></section>`;
      const root = body.querySelector('.lp-shell');
      const controls = { play, refresh() {
        if (ui.modal !== modal) return;
        const y = body.scrollTop;
        draw();
        body.scrollTop = y;
      } };
      if (!skill && tab === 1) bindRecords(root, game, controls);
      if (!skill && tab === 2) bindFestivals(root, game, controls);
      root.querySelector('.lp-find')?.addEventListener('input', e => {
        const q = e.target.value.trim().toLowerCase();
        let match = false;
        for (const block of root.querySelectorAll('[data-group]')) {
          let visible = false;
          for (const card of block.querySelectorAll('[data-skill]')) {
            card.hidden = !card.textContent.toLowerCase().includes(q);
            if (!card.hidden) visible = match = true;
          }
          block.hidden = !visible;
        }
        root.querySelector('.lp-empty').hidden = match;
      });
      root.addEventListener('click', e => {
        if (ui.modal !== modal) return;
        const d = e.target.closest('button')?.dataset;
        if (!d) return;
        if (d.tab != null) return directory(+d.tab);
        if (d.skill) return play(d.skill);
        if (d.paper && skill) {
          const paper = papers.find(p => p.id === d.paper);
          if (!paper) return;
          chosenPaper.set(game, paper);
          for (const button of root.querySelectorAll('[data-paper]')) {
            button.setAttribute('aria-pressed', String(button.dataset.paper === paper.id));
          }
          root.querySelector('.lp-cover strong').textContent = paper.title;
          root.querySelector('#exam-format').textContent = paper.help;
          return;
        }
        if (d.mode && skill) { model.setMode(skill, d.mode); return draw(); }
        if (d.action === 'close') return ui.closeModal();
        if (d.action === 'guide') return guide();
        if (d.action === 'records') return directory(1);
        if (d.action === 'try') model.setMode(skill, 'assisted');
        if (d.action === 'start' || d.action === 'try') startRound();
      });
    }, { back: onBack, backLabel: result ? 'Activity' : skill ? tabs[tab] : 'Game' });
  }

  function startRound() {
    const id = skill;
    const paper = chosenPaper.get(game) || papers[0];
    if (!LIFE_IDS.has(id) || model.mode(id) === 'auto') return;
    ui.openModal(SKILL_BY_ID[id].name + ' · ' + names[model.mode(id)], body => {
      const modal = ui.modal;
      modal.lifePlay = true;
      body.innerHTML = '<section class="lp-shell lp-round"><p role="status">Opening quiz…</p></section>';
      const root = body.firstElementChild;
      const interrupted = message => {
        root.innerHTML = `<div class="lp-card"><p>${esc(message)}</p>${action('restart', 'Restart quiz', true)}</div>`;
        root.querySelector('button').onclick = startRound;
      };
      import('./academy/quiz.js').then(({ createQuiz }) => {
        if (ui.modal !== modal || !root.isConnected) return;
        runSession(ui, root, id, createQuiz(game, Math.random, paper.id), (result, summary, record) => {
          const festival = awardFestival(game, id, result.score);
          draw(resultHTML(game, id, result, summary, record, festival));
        });
      }).catch(error => {
        if (ui.modal !== modal) return;
        modal.leaveLifePlay?.();
        console.warn('Activity unavailable', error);
        interrupted('Could not load the quiz. Check your connection and try again.');
      });
    }, { back: () => draw(), backLabel: 'Activity' });
  }
  draw();
}
