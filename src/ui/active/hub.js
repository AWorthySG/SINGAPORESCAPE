import { SKILL_BY_ID } from '../../data/skills.js';
import { LIFE_IDS, GRADES, MODES, PREMIUM, activityXpPercent } from '../../game/lifePlay.js';
import { skillIconSVG } from '../../render/icons.js';
import { bindRecords, recordsHTML } from './records.js';
import { awardFestival, bindFestivals, festivalHTML } from './festivals.js';
import { esc, runSession } from './session.js';

export const groups = [
  ['Fieldwork', () => import('./field.js'), {
    mining: 'Read the seam', woodcutting: 'Choose the cut', foraging: 'Trail basket',
    hunter: 'Follow the tracks', archaeology: 'Excavation', freeganism: 'Rescue run',
  }],
  ['On the water', () => import('./water.js'), {
    fishing: 'Cast and reel', diving: 'Reef expedition', sailing: 'Chart a passage',
  }],
  ['Gardens & animals', () => import('./garden.js'), {
    farming: 'Companion garden', kampong_keeping: 'Raise a chick', beekeeping: 'Nectar trail', orchids: 'Breed a hybrid',
  }],
  ['Kitchen', () => import('./food.js'), {
    cooking: 'Wok control', hawkering: 'Lunch rush', kopi_brewing: 'Kopi orders', kueh_making: 'Layer and steam',
    tea_blending: 'Tea tasting', herblore: 'Apothecary', firemaking: 'Tend the fire',
  }],
  ['Workshop', () => import('./workshop.js'), {
    crafting: 'Gem setting', smithing: 'Forge a medallion', construction: 'Design a cottage', fletching: 'Balance a lure',
    pottery: 'Throw a pot', papermaking: 'Press a sheet', enchanting: 'Connect glyphs', tinkering: 'Gear train',
  }],
  ['Arts & adventure', () => import('./culture.js'), {
    wau: 'Kite flight', songbirds: 'Learn a call', photography: 'Frame wildlife', textile_arts: 'Batik studio',
    music: 'Island ensemble', agility: 'Run the course', thieving: 'Magical seals',
  }],
  ['Family', () => import('./family.js'), { parenting: 'A day with baby' }],
];

const catalogue = new Map();
for (const [group, load, skills] of groups) {
  for (const [id, name] of Object.entries(skills)) catalogue.set(id, { name, load, group });
}
const names = { auto: 'Auto', assisted: 'Assisted', active: 'Active' };
const descriptions = {
  auto: 'Train as usual at 100% XP. Choose Assisted or Active to join an optional round.',
  assisted: `Look for Play now while training. Follow the hints for up to ${activityXpPercent('assisted', 100)}% extra XP. You can skip any invitation.`,
  active: `Score at least one point for ${activityXpPercent('active', 1)}–${activityXpPercent('active', 100)}% extra XP. A perfect round doubles your training XP.`,
};
const tabs = ['Activities', 'Records', 'Festivals'];
const tabButtons = selected => `<nav class="lp-tabs" aria-label="Life skill activities">${tabs.map((name, i) =>
  `<button type="button" data-tab="${i}" aria-pressed="${selected === i}">${name}</button>`).join('')}</nav>`;
const action = (key, label, primary = false) => `<button type="button" class="lp-action${primary ? ' lp-good' : ''}" data-action="${key}">${esc(label)}</button>`;

function banner(game, skill) {
  const s = SKILL_BY_ID[skill], a = catalogue.get(skill);
  return `<div class="lp-cover">${skillIconSVG(skill, 52)}<div><small>${esc(s.name)} · Lv ${game.skills.level(skill).toLocaleString('en-GB')}</small>
    <strong>${esc(a.name)}</strong></div></div>`;
}

function library(game) {
  const model = game.lifePlay;
  return `<div class="lp-cover">${skillIconSVG('fishing', 48)}<div><strong>Pick a challenge</strong>
    <small>${catalogue.size} skills · A minute of bonus XP for real training</small></div></div>
    <p class="lp-muted">Your current task keeps running. Play for practice anywhere, with no materials or coins required.</p>
    <input type="search" class="lp-find" placeholder="Search skills or activities" aria-label="Search activities">
    ${groups.map(([group, , skills]) => `<section data-group><h3>${group}</h3>
      <div class="lp-grid">${Object.entries(skills).map(([id, name]) => {
        const s = SKILL_BY_ID[id], bonus = model.bonus(id), entry = model.entries[id];
        const mark = bonus ? '+' + bonus + '% XP' : entry?.rounds ? 'Best ' + entry.best + '/100' : 'Play';
        return `<button type="button" class="lp-skill" data-skill="${id}">
          ${skillIconSVG(id, 35)}<span><strong>${esc(s.name)}</strong><small>${name}</small><em>${mark} ›</em></span></button>`;
      }).join('')}</div></section>`).join('')}
    <p class="lp-empty" hidden>No matching activities. Try a different skill.</p>`;
}

function lobby(game, skill) {
  const model = game.lifePlay, entry = model.entries[skill];
  const mode = model.mode(skill), bonus = model.bonus(skill);
  const seconds = bonus ? Math.ceil((entry.until - game.playMs) / 1000) : 0;
  return banner(game, skill) + `<div class="lp-card">
    <div class="lp-row"><strong>Training style</strong>${entry?.rounds ? `<span class="lp-tag">Best ${entry.best}/100</span>` : ''}</div>
    <div class="lp-tabs" role="group" aria-label="Training style">${MODES.map(m =>
      `<button type="button" data-mode="${m}" aria-pressed="${m === mode}">${names[m]}</button>`).join('')}</div>
    <p>${descriptions[mode]}</p>
    ${bonus ? `<div class="lp-status">+${bonus}% XP · ${seconds}s left when opened. Changing style ends this bonus.</div>` : ''}
    ${mode === 'auto' ? action('try', 'Try Assisted', true) : action('start', 'Play ' + catalogue.get(skill).name, true)}
    <p class="lp-muted">Only normal training gives XP and items. Each bonus lasts one minute of game time and applies to this skill. Switching styles leaves your current task alone.</p>
    ${action('guide', 'Training & Auto controls ›')}
  </div>
  <details class="lp-card"><summary>How scoring and grades work</summary>
    <p>Tap an option or press its number. Play again to improve your score. Bonuses do not stack. A weaker round keeps your existing bonus.</p>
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
  let tab = 0, skill = catalogue.has(initialSkill) && LIFE_IDS.has(initialSkill) ? initialSkill : null;
  const exit = () => back ? back() : ui.closeModal();
  const directory = (index = tab) => { skill = null; tab = index; draw(); };
  const play = id => { if (catalogue.has(id)) { skill = id; draw(); } };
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
    const id = skill, a = catalogue.get(id);
    if (!a || model.mode(id) === 'auto') return;
    ui.openModal(SKILL_BY_ID[id].name + ' · ' + names[model.mode(id)], body => {
      const modal = ui.modal;
      modal.lifePlay = true;
      body.innerHTML = '<section class="lp-shell lp-round"><p role="status">Opening activity…</p></section>';
      const root = body.firstElementChild;
      const interrupted = message => {
        root.innerHTML = `<div class="lp-card"><p>${esc(message)}</p>${action('restart', 'Restart activity', true)}</div>`;
        root.querySelector('button').onclick = startRound;
      };
      a.load().then(({ start }) => {
        if (ui.modal !== modal || !root.isConnected) return;
        runSession(ui, root, id, start, (result, summary, record) => {
          const festival = awardFestival(game, id, result.score);
          draw(resultHTML(game, id, result, summary, record, festival));
        }, () => interrupted('This round ended when the game went into the background. Your training was left alone.'));
      }).catch(error => {
        if (ui.modal !== modal) return;
        modal.leaveLifePlay?.();
        console.warn('Activity unavailable', error);
        interrupted('Could not load the activity. Check your connection and try again.');
      });
    }, { back: () => draw(), backLabel: 'Activity' });
  }
  draw();
}
