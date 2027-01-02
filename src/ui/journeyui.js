import {
  chooseFirstJourney, chooseFirstDestination, firstJourneyGoal, journeyStep,
  FIRST_JOURNEY_PLACES, FIRST_JOURNEY_REWARD, FIRST_JOURNEY_TITLE, resumeFirstJourney, skipFirstJourney,
} from '../game/firstjourney.js';
import { DISTRICT_STORIES } from '../data/regionQuests.js';
import { districtGiver } from '../game/regioninfo.js';
import { bestSource, runGoal } from '../game/whatnext.js';
import { knownBossMove } from '../game/bosspractice.js';
import { openBossPractice } from './bosspracticeui.js';
import { finishResumeTask, resumeTaskText } from '../game/resumetask.js';

const PLACES = {
  'Bukit Timah': ['bukit-timah', 'Follow the forest trails.'],
  'MacRitchie Reservoir': ['macritchie-reservoir', 'Look for fishing spots by the water.'],
  Chinatown: ['chinatown', 'Visit the market and meet Madam Tan.'],
};

export function revealJourney(ui) {
  if (ui.phoneField?.readingGoals?.()) ui.phoneField.close();
  if (ui._touchLayout?.matches && !ui._collapse?.panelPinned) ui._closeSidePanel?.();
}

/** Resolve again on tap. A shopkeeper may have left the stall while the
 *  player was reading. A visit starts a conversation. Trade is a reply. */
export function visitDistrictGiver(ui, id, task = ui.modal?.returnTask) {
  const { game, modal } = ui;
  const npc = districtGiver(game, id);
  if (modal?.locked || !npc || !game.goToNpc(npc)) return false;
  if (modal && ui.modal === modal) ui.closeModal?.();
  revealJourney(ui);
  if (task) ui.setSourceReturn?.(task);
  return true;
}

/** Leave the Journal in place if a route fails or a choice is still open. */
export function runJourneyGoal(ui, goal) {
  if (goal?.kind !== 'journey') return runGoal(ui.game, goal);
  const moving = ['field', 'bank'].includes(ui.game.firstJourney?.phase);
  const ok = runGoal(ui.game, goal);
  if (moving && ok) revealJourney(ui);
  return ok;
}

function part(parent, tag, style, text) {
  const child = parent.ownerDocument.createElement(tag);
  child.className = style;
  if (text) child.textContent = text;
  parent.appendChild(child);
  return child;
}

function journeyProgress(parent, phase) {
  const list = part(parent, 'ol', 'jr-progress');
  list.setAttribute('aria-label', 'Quest progress');
  const step = phase === 'done' ? 4 : journeyStep(phase);
  ['Task', 'Bank', 'Explore'].forEach((name, i) => {
    const stage = part(list, 'li', i + 1 < step ? 'complete' : '');
    if (i + 1 === step) stage.setAttribute('aria-current', 'step');
    part(stage, 'span', '', i + 1 < step ? '✓' : String(i + 1));
    stage.append(name);
  });
}

export function openFirstJourney(ui) {
  const game = ui.game;
  if (!game.jobClass || ui.modal?.locked) return;
  game.firstJourney ||= { phase: 'offer' };
  ui.openModal(FIRST_JOURNEY_TITLE, body => {
    body.replaceChildren();
    const j = game.firstJourney;
    const { phase } = j;
    const box = part(body, 'section', 'jr-window');
    box.dataset.phase = phase;
    journeyProgress(box, j.paused || phase);
    const hint = part(box, 'p', 'jr-hint');
    const deck = part(box, 'div', 'jr-deck');
    const error = part(box, 'p', 'jr-error');
    error.setAttribute('role', 'status');
    function choice(title, detail, src, go) {
      const button = part(deck, 'button', 'jr-choice');
      button.type = 'button';
      const art = part(button, 'img', 'jr-picture');
      art.src = 'assets/' + src + '.webp';
      art.alt = '';
      part(button, 'b', '', title);
      part(button, 'span', '', detail);
      button.onclick = () => {
        // A tree can finish or an arrival can count while the sheet is open.
        if (game.firstJourney !== j || j.phase !== phase) return openFirstJourney(ui);
        go();
      };
    }
    if (phase === 'done') {
      hint.textContent = `You finished your first quest and earned ${FIRST_JOURNEY_REWARD} coins.`;
      const story = DISTRICT_STORIES.get(j.destination);
      if (story && !game.world?.country) {
        choice(story.name, `Explore the story in ${story.region}.`, 'places/street-district-' + PLACES[j.destination][0],
          () => ui.openDistrictGuide?.(story.region, { back: () => openFirstJourney(ui), backLabel: 'First quest' }));
      }
      return;
    }
    if (phase === 'skipped') {
      hint.textContent = j.paused ? 'Your place is saved. You can carry on from this step.' : 'You can start this quest whenever you like.';
      choice(j.paused ? 'Resume quest' : 'See the first tasks', 'Check the route before setting off.', 'icons/ui-objective', () => {
        if (resumeFirstJourney(game)) openFirstJourney(ui);
      });
      return;
    }
    const start = route => {
      if (route && !chooseFirstJourney(game, route)) return;
      const here = ui.modal;
      if (runJourneyGoal(ui, firstJourneyGoal(game))) {
        // Fare confirmation, or the bank itself, can already have opened.
        if (ui.modal === here) ui.closeModal();
      } else if (ui.modal === here) {
        if (route) openFirstJourney(ui);
        const prompt = body.querySelector('.jr-error');
        if (prompt) prompt.textContent = 'No route is available right now. Try again in a moment.';
      }
    };
    if (phase === 'offer') {
      hint.textContent = `Pick a task to set off. Bank an item, then visit a district to earn ${FIRST_JOURNEY_REWARD} coins.`;
      choice('Hunt a rat', 'Walk to a rat and attack it. You can bank the loot.', 'creatures/species/rat', () => start('combat'));
      choice('Chop a tree', 'Walk to a tree and start cutting. You can bank a log.', 'icons/skill-woodcutting', () => start('gather'));
    } else if (phase === 'explore') {
      hint.textContent = `Where would you like to go? You’ll earn ${FIRST_JOURNEY_REWARD} coins when you arrive.`;
      for (const name of FIRST_JOURNEY_PLACES) {
        const [file, detail] = PLACES[name];
        choice(name, detail, 'places/street-district-' + file, () => {
          const here = ui.modal;
          if (chooseFirstDestination(game, name)) {
            if (ui.modal === here) ui.closeModal();
            revealJourney(ui);
          } else if (ui.modal === here) error.textContent = 'There’s no route there right now. Try another district.';
        });
      }
    } else if (phase === 'bank') {
      hint.textContent = 'Deposit one item or a coin. You can take it back out at any bank.';
      choice('Go to bank', 'Walk to the nearest bank booth and open your backpack.', 'world/obj-bank_booth', () => start());
    } else {
      const fight = j.route === 'combat';
      hint.textContent = fight ? 'Defeat a rat to finish the first step.' : 'Chop a tree to finish the first step.';
      choice(fight ? 'Hunt a rat' : 'Find a tree', fight ? 'Approach a rat and start fighting.' : 'Walk to a nearby tree and start cutting.',
        fight ? 'creatures/species/rat' : 'icons/skill-woodcutting', () => start());
    }
    const aside = part(box, 'div', 'jr-pause');
    const pause = part(aside, 'button', '', phase === 'offer' ? 'Explore on my own' : 'Pause quest');
    pause.type = 'button';
    part(aside, 'span', '', phase === 'offer'
      ? 'Find this later in Settings under Help, then Opening quest.'
      : 'You can resume this step in your Journal.');
    pause.onclick = () => {
      if (game.firstJourney !== j || j.phase !== phase) return openFirstJourney(ui);
      skipFirstJourney(game);
      ui.closeModal();
      revealJourney(ui);
    };
  });
  ui.modal.kind = 'first-journey';
}

const esc = (value) => String(value ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function installJourneyNotices(ui) {
  ui.game.bus.on('firstjourney', phase => {
    if (phase !== 'done') return;
    const story = DISTRICT_STORIES.get(ui.game.firstJourney?.destination);
    const action = story ? ` <button type="button" class="nl-act" data-act="arrival-story" aria-label="Local story in ${esc(story.region)}">Local story</button>` : '';
    ui.lane?.push({ kind: 'arrival', icon: 'tab-quests', key: 'first-journey-complete', priority: 3, ttl: 8500,
      html: `<b>First quest</b> · +${FIRST_JOURNEY_REWARD} coins${action}` });
  });
  const previous = ui.noticeAct;
  ui.noticeAct = (action) => {
    if (action === 'arrival-story') {
      const j = ui.game.firstJourney;
      if (j?.phase === 'done') ui.openDistrictGuide?.(j.destination);
    } else if (action === 'resume-task' || action === 'dismiss-resume') {
      if (finishResumeTask(ui.game, action === 'resume-task') || action === 'dismiss-resume') ui.lane?.dismissTag('resume-task');
    } else if (action.startsWith('practice:')) openBossPractice(ui, action.slice(9));
    else if (action.startsWith('unlock:')) {
      const skill = action.slice(7), unlock = ui.progressionUnlocks?.get(skill);
      if (!unlock) return;
      if (unlock.source && !unlock.source.depleted && ui.game.goToObject(unlock.source)) return;
      if (unlock.gear) ui.showPanelView('equipment');
      else ui.openSkillGuide(skill);
    } else previous?.call(ui, action);
  };
  ui.game.bus.on('bosslesson', ({ id, name, tip }) => {
    const button = knownBossMove(id)?.hazards?.length
      ? ` <button type="button" class="nl-act" data-act="practice:${esc(id)}">Practise</button>` : '';
    ui.lane?.push({ kind: 'note', key: `bosslesson:${id}`, priority: 2, ttl: 16000,
      html: `<b>${esc(name)}</b> · ${esc(tip)}${button}` });
  });
}

export function showResumeNotice(ui) {
  const game = ui.game;
  if (!game.resumeTask) return;
  const place = game.currentZoneName || 'Singapore';
  ui.lane?.push({ kind: 'note', key: 'resume-task', tag: 'resume-task', priority: 2, ttl: 20000,
    html: `<b>Back in ${esc(place)}</b> · ${esc(resumeTaskText(game))} <button type="button" class="nl-act" data-act="resume-task">Resume</button> <button type="button" class="nl-act" data-act="dismiss-resume">Dismiss</button>` });
}

export function showProgressionUnlock(ui, skill, from, to, news) {
  if (!ui.lane || !(news.gather.length || news.make.length || news.gear.length)) return;
  const pick = news.gather.length
    ? bestSource(ui.game, skill, (s) => s.level > from && s.level <= to)
    : null;
  const title = pick?.src.name || news.gather[0] || news.make[0] || news.gear[0];
  const gear = !news.gather.length && !news.make.length;
  (ui.progressionUnlocks ||= new Map()).set(skill, { source: pick?.obj, gear });
  const place = pick && ui.game.world.zoneAt(pick.obj.x, pick.obj.y)?.name;
  ui.lane.push({ kind: 'note', key: `unlock:${skill}:${to}`, tag: `unlock:${skill}`, priority: 1, ttl: 8500,
    html: `<b><span class="nl-unlocked">Unlocked: </span>${esc(title)}</b>${place ? ` · ${esc(place)}` : ''} <button type="button" class="nl-act" data-act="unlock:${esc(skill)}">${pick ? 'Go' : gear ? 'Gear' : 'Skill guide'}</button>` });
}
