import { abilitiesFor, CLASS_TECHNIQUES } from '../data/abilities.js';
import { CLASS_PLAY, CLASS_TIPS } from '../data/classRoster.js';
import { heroArtSrc } from '../render/sprites.js';
import { CLASS_BY_ID, classWeaponNames, starterWeapon } from '../data/classes.js';
import { browserEdition } from '../core/privateEdition.js';
import { itemIconSVG } from '../render/icons.js';
import { changeBlock, changeTime, guideRank, QUESTIONS, recommendClasses } from '../game/newcomer.js';

function node(parent, tag, name, text) {
  const el = parent.ownerDocument.createElement(tag);
  if (name) el.className = name;
  if (text != null) el.textContent = text;
  parent.appendChild(el);
  return el;
}

function button(parent, text, tap, name = '') {
  const el = node(parent, 'button', name, text);
  el.type = 'button';
  el.addEventListener('click', tap);
  return el;
}

function labelledImage(parent, id) {
  const pic = node(parent, 'span', 'wc-art');
  pic.setAttribute('aria-hidden', 'true');
  pic.innerHTML = itemIconSVG(starterWeapon(id), 44);
}

// Match the vocabulary on the cards as well as the internal weapon family.
// An empty search restores the same buttons, portraits and browsing order.
const words = text => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export function classSearchText(cls, attribute) {
  const style = { dance: 'dance melee', magic: 'magic mage spells', melee: 'melee', ranged: 'ranged range' }[cls.style];
  const skills = [...abilitiesFor(cls.style, cls.id), CLASS_TECHNIQUES[cls.id]];
  return words([cls.name, cls.weapon, classWeaponNames(cls.id), style, attribute, CLASS_PLAY[cls.id],
    CLASS_TIPS[cls.id], cls.desc, ...skills.map(skill => skill?.name)].join(' '));
}

export function classSearch(query) {
  const terms = words(query).split(' ');
  return text => terms.every(term => text.includes(term));
}

export const CLASS_SEARCH_EXAMPLES = [
  ['Sword', 'item-bronze_sword'],
  ['Fish', 'skill-fishing'],
  ['Kopi', 'ability-kopitiam_barista_z'],
];

export function installClassFinder(directory, roles, cards, preview) {
  // The field comes first on a phone so that changing the preview (or
  // opening the keyboard) cannot push the caret below the results.
  const picker = directory.parentElement;
  const tools = node(picker, 'div', 'class-tools');
  picker.prepend(tools);
  const bar = node(tools, 'div', 'class-search');
  const input = node(bar, 'input');
  input.type = 'search';
  input.placeholder = 'Class, weapon or move';
  input.setAttribute('aria-label', 'Search classes by name, weapon or move');
  input.setAttribute('autocomplete', 'off');
  input.setAttribute('enterkeyhint', 'search');
  const count = node(bar, 'span', 'class-count');
  count.setAttribute('role', 'status');
  const clear = button(bar, 'Clear', () => { reset(); input.focus({ preventScroll: true }); });
  tools.appendChild(roles);
  const empty = node(directory, 'div', 'class-empty');
  node(empty, 'h3', '', 'No classes found');
  node(empty, 'p', '', 'Try a different word, or pick one below.');
  const suggestions = node(empty, 'div', 'class-examples');
  for (const [term, icon] of CLASS_SEARCH_EXAMPLES) {
    const example = button(suggestions, term, () => {
      input.value = term;
      filter();
      // Move off the disappearing suggestion without reopening a phone keyboard.
      clear.focus({ preventScroll: true });
    });
    const image = node(example, 'img');
    image.alt = '';
    image.loading = 'lazy';
    image.src = 'assets/icons/' + icon + '.webp';
    example.prepend(image);
  }
  const sections = Array.from(roles.children, link => {
    const section = directory.querySelector(link.getAttribute('href'));
    const members = Array.from(section.querySelectorAll('.class-card'), card => {
      const cls = CLASS_BY_ID[card.dataset.cls];
      return { card, cls, text: classSearchText(cls, link.textContent) };
    });
    return { section, link, members };
  });
  function filter() {
    const query = words(input.value);
    const matches = classSearch(query);
    let total = 0, selected = false;
    let first = null;
    for (const { section, link, members } of sections) {
      let visible = 0;
      for (const { card, cls, text } of members) {
        card.hidden = !matches(text);
        if (card.hidden) continue;
        first ??= cls;
        selected ||= card.getAttribute('aria-pressed') === 'true';
        visible++;
      }
      section.hidden = link.hidden = !visible;
      total += visible;
    }
    clear.hidden = !input.value;
    count.textContent = query ? total + ' of ' + cards.size : cards.size + ' classes';
    empty.hidden = !!total;
    roles.hidden = !total;
    // No stale choice behind the keyboard when the last match disappears.
    picker.classList.toggle('no-matches', !total);
    if (first && !selected && query) preview(first, false);
  }
  function reset() {
    input.value = '';
    filter();
  }
  input.addEventListener('input', () => {
    filter();
    // In the wide, sticky layout the player can start typing several rows
    // down. Reveal the first match without moving a field already in view.
    const body = picker.parentElement;
    if (body.scrollTop > 0) {
      const delta = picker.getBoundingClientRect().top - body.getBoundingClientRect().top;
      if (delta < 0) body.scrollTop = Math.max(0, body.scrollTop + delta - 4);
    }
  });
  input.addEventListener('keydown', event => {
    if (event.isComposing) return;
    if (event.key === 'Escape' && input.value) {
      event.preventDefault();
      event.stopPropagation();
      reset();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      event.stopPropagation();
      if (event.repeat) return;
      if (!empty.hidden) {
        suggestions.firstElementChild.focus();
        return;
      }
      // Filtering already previews a match. Honour a choice the player
      // has made among the results instead of replacing it on Enter.
      picker.querySelector('.class-spot-try').focus();
    }
  });
  filter();
  return { reset, tools };
}

// Match the painted skill symbols players will see in the field and Journal.
const answerArt = {
  melee: 'skill-attack', ranged: 'skill-ranged', magic: 'skill-magic', any: 'ui-compass',
  1: 'ui-attack', 2: 'ui-next-target', 3: 'ui-target',
  damage: 'skill-strength', guard: 'skill-defence', sustain: 'skill-hitpoints',
  combat: 'ui-arena', mining: 'skill-mining', fishing: 'skill-fishing', hunter: 'skill-hunter',
  smithing: 'skill-smithing', crafting: 'skill-crafting',
  active: 'skill-agility', relaxed: 'ui-rested', either: 'ui-compass',
};

// Leave the mounted class picker and its animated preview intact, including
// keyboard focus and the player's answers when they come back from a trial.
export function installMatch(body, current, preview, trial) {
  const panel = node(body, 'details', 'wc-match');
  body.querySelector('.path-intro').after(panel);
  const launch = node(panel, 'summary');
  const label = node(launch, 'b', '', 'Find my class');
  node(launch, 'span', '', '5 questions');
  const box = node(panel, 'div', 'wc-box');
  let answers = [];
  function jump(text) {
    box.replaceChildren();
    const h = node(box, 'h3', '', text);
    h.tabIndex = -1;
    h.focus({ preventScroll: true });
    body.scrollTop = 0;
  }
  function review() {
    jump('Your closest matches');
    launch.lastElementChild.hidden = true;
    const matches = recommendClasses(answers, current);
    const shared = matches[0].reasons.filter(reason => matches.every(m => m.reasons.includes(reason)));
    if (shared.length) node(box, 'p', 'wc-reasons', shared.join(' · '));
    const deck = node(box, 'div', 'wc-deck');
    for (const { cls: c, reasons, complexity } of matches) {
      const card = node(deck, 'section', 'wc-choice');
      const src = heroArtSrc(c.id);
      if (src) {
        const art = node(node(card, 'span', 'wc-art'), 'img');
        art.alt = '';
        art.src = src;
      } else labelledImage(card, c.id);
      const title = node(card, 'div', 'wc-title');
      node(title, 'h4', '', c.name);
      node(title, 'span', '', ['Easy to learn', 'Intermediate', 'Advanced'][complexity - 1] + ' · ' + classWeaponNames(c.id));
      node(card, 'p', '', CLASS_PLAY[c.id] || CLASS_TIPS[c.id] || c.desc);
      const differences = reasons.filter(reason => !shared.includes(reason));
      if (differences.length) node(card, 'p', 'wc-reasons', differences.join(' · '));
      const actions = node(card, 'div', 'wc-row');
      const view = button(actions, 'View class', () => {
        leave();
        preview(c);
        body.querySelector('.class-spot-try').focus({ preventScroll: true });
      });
      view.setAttribute('aria-label', 'View ' + c.name);
      const tryClass = button(actions, 'Try ' + c.name, () => trial(c.id, () => tryClass.focus({ preventScroll: true })), 'wc-primary');
    }
    const row = node(box, 'div', 'wc-row');
    button(row, 'Retake quiz', () => { answers = []; ask(); });
    button(row, 'See all classes', leave);
  }
  function leave() {
    panel.open = false;
    if (answers.length === QUESTIONS.length) label.textContent = 'My matches';
    launch.focus({ preventScroll: true });
    body.scrollTop = 0;
  }
  function ask() {
    if (answers.length === QUESTIONS.length) return review();
    const [question, ...choices] = QUESTIONS[answers.length];
    label.textContent = 'Find my class';
    launch.lastElementChild.hidden = false;
    jump(question);
    node(box, 'p', 'wc-step', 'Question ' + (answers.length + 1) + ' of ' + QUESTIONS.length);
    const meter = node(box, 'progress', '');
    meter.setAttribute('aria-label', 'Questions answered');
    meter.max = QUESTIONS.length;
    meter.value = answers.length;
    const grid = node(box, 'div', 'wc-options');
    for (const [id, name] of choices) {
      const choice = button(grid, name, () => { answers.push(id); ask(); });
      const icon = node(choice, 'img');
      icon.src = 'assets/icons/' + answerArt[id] + '.webp';
      icon.alt = '';
      choice.prepend(icon);
    }
    const row = node(box, 'div', 'wc-row');
    if (answers.length) button(row, 'Previous', () => { answers.pop(); ask(); });
    button(row, 'See all classes', leave);
  }
  panel.addEventListener('toggle', () => {
    if (panel.open) ask();
    else if (answers.length === QUESTIONS.length) label.textContent = 'My matches';
  });
}

const steps = [
  [1, 'Begin exploring', 'Follow Objectives to fight, gather or meet a neighbour. Use the Bag for food and Gear to equip a weapon.', 'Quests', ui => ui.showPanelView('quests')],
  [5, 'Banking & gathering', 'Deposit your spare items at a bank. Choose a resource in Skills to start training.', 'Skills', ui => ui.showPanelView('skills')],
  [10, browserEdition ? 'Crafting' : 'Crafting & trading', browserEdition
    ? 'Pick a recipe and set a training goal. Use Skills to find the materials you need.'
    : 'Plan a recipe or exchange items and coins with a nearby player on the shared island.', 'Training plan', ui => ui.openTrainingPlan()],
  browserEdition
    ? [15, 'Hunt a boss', 'Choose a boss, compare its level and rewards, then plan your route.', 'Boss Finder', ui => ui.openBossFinder?.()]
    : [15, 'Parties & bosses', 'Invite nearby players to a party. Choose a shared boss, ready up and watch for attacks to interrupt.', 'Shared island', ui => ui.openSharedIsland()],
  [20, 'Equipment upgrades', 'Check your equipment for refinement, enchanting and glyph options. Compare the effects before committing.', 'Gear', ui => ui.showPanelView('equipment')],
  [30, browserEdition ? 'Practice duels' : 'Guilds & live combat', browserEdition
    ? 'Pick an opponent and difficulty in the Arena. Practise aiming and chaining skills against the computer.'
    : 'Join a guild on the shared island or practise in the Arena before challenging another player.', 'Arena', ui => ui.openArena()],
];

const minutes = game => Math.ceil(changeTime(game) / 60000);
const windowLabel = game => {
  const m = minutes(game);
  return m ? (m >= 60 ? Math.floor(m / 60) + 'h ' : '') + (m % 60) + 'm of play left' :
    game.newcomer?.used ? 'Free change unavailable' : 'Class change window closed';
};

export function openNewcomer(ui) {
  const g = ui.game, state = g.newcomer;
  if (!state || !Object.hasOwn(CLASS_BY_ID, g.jobClass) || ui.modal?.locked) return;
  ui.openModal('Beginner guide', body => {
    const box = node(body, 'section', 'wc-box');
    node(box, 'h3', '', CLASS_BY_ID[g.jobClass].name + ' · Guide level ' + guideRank(g));
    node(box, 'p', '', 'Earn a guide level for each skill level gained since you started. Guided mode reveals shortcuts as you advance. You can open any feature below at any time.');
    const toggle = button(box, '', () => {
      state.guided = !state.guided;
      g.saveSoon = true;
      g.bus.emit('newcomer');
      refresh();
    }, 'wc-primary');
    function refresh() {
      toggle.textContent = state.guided ? 'Show all controls now' : 'Use the guided interface';
      toggle.setAttribute('aria-pressed', String(state.guided));
    }
    refresh();
    if (g.firstJourney && g.firstJourney.phase !== 'done') {
      button(box, g.firstJourney.phase === 'skipped' ? 'Return to the opening quest' : 'Opening quest',
        () => ui.openFirstJourney());
    }
    const change = node(box, 'section', 'wc-change');
    node(change, 'h4', '', 'One free class change');
    const status = node(change, 'p', 'wc-reasons', windowLabel(g));
    if (changeTime(g)) {
      node(change, 'p', '', 'You can switch once within your first three hours of game time. Preview a class or try it without spending your change.');
      button(change, 'Browse classes', () => {
        const reason = changeBlock(g);
        if (reason) status.textContent = reason;
        else ui.openStyleChoice(true);
      });
    }
    const rank = guideRank(g);
    for (const [level, name, detail, action, go] of steps) {
      const row = node(box, 'section', 'wc-milestone');
      const title = node(row, 'h4');
      node(title, 'span', 'wc-stage' + (rank >= level ? ' wc-reached' : ''), 'Lv ' + level);
      title.appendChild(body.ownerDocument.createTextNode(name));
      node(row, 'p', '', detail);
      button(row, action, () => { ui.closeModal(); go(ui); });
    }
  });
}

export function confirmBeginnerChange(ui, id) {
  const g = ui.game, cls = CLASS_BY_ID[id];
  const back = () => ui.openStyleChoice(true);
  ui.openModal('Change class?', body => {
    const box = node(body, 'section', 'wc-box');
    labelledImage(box, id);
    node(box, 'h3', '', CLASS_BY_ID[g.jobClass].name + ' → ' + cls.name);
    node(box, 'p', '', 'Your skills, items, coins and completed quests stay with you. Your old weapons, loaded ammunition and incompatible gear move to the bank.');
    node(box, 'p', '', 'You will receive a starter weapon and a free stat point reset. Your old class specialisation and its combos will be cleared.');
    node(box, 'strong', '', 'This uses your only free change. The new class will be permanent.');
    const error = node(box, 'p', 'wc-reasons');
    error.setAttribute('role', 'alert');
    const row = node(box, 'div', 'wc-row');
    button(row, 'Go back', back);
    button(row, 'Become ' + cls.name, () => {
      if (g.changeBeginnerClass(id)) {
        ui.closeModal();
        ui.renderAbilities();
        ui.renderCombatPanel();
        ui.renderSkills();
      } else error.textContent = changeBlock(g, id) || 'Please choose another class.';
    }, 'wc-primary');
  }, { back, backLabel: 'Classes' });
}

export function installNewcomer(ui) {
  const g = ui.game, root = document.getElementById('game-root');
  if (!root) return;
  const hero = ui.el.combat.querySelector('.cb-hero');
  const link = button(hero, 'Beginner guide', () => openNewcomer(ui), 'wc-open');
  let previous;
  function refresh() {
    if (!Object.hasOwn(CLASS_BY_ID, g.jobClass) || !g.newcomer) { link.hidden = true; return; }
    const guided = g.newcomer.guided;
    const rank = guideRank(g);
    const stage = steps.filter(([at]) => at <= rank).at(-1);
    const [level, title, hint] = stage;
    if (guided && level < 30) root.dataset.guideLevel = String(level);
    else delete root.dataset.guideLevel;
    if (guided && previous != null && previous < level) g.msg('Beginner guide · ' + title + '. ' + hint, 'level');
    previous = level;
    link.hidden = !changeTime(g) && (!guided || level === 30);
    link.textContent = 'Beginner guide' + (changeTime(g) ? ' · Change class · ' + windowLabel(g) : ' · See all controls');
  }
  let minute = minutes(g);
  g.bus.on('tick', () => {
    if (minute !== minutes(g)) { minute = minutes(g); refresh(); }
  });
  for (const event of ['levelup', 'newcomer']) g.bus.on(event, () => ui._soon('beginnerGuide', refresh));
  refresh();
}
