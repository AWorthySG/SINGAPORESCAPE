import { CLASSES, CLASS_BY_ID } from '../data/classes.js';
import { shortcutLabel } from '../data/keyboard.js';
import { activeMutations, MUTATION_NAME_LIMIT, MUTATION_SETS, MUTATIONS_PER_SKILL, mutationBook,
  mutationBlock, mutationMilestones, mutationSetName, renameMutationSet, savedMutations, selectMutation,
  switchMutationSet } from '../game/skillMutations.js';
import { abilityIconHTML } from '../render/icons.js';

const escape = value => String(value).replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[c]);
const level = n => n.toLocaleString('en-US');
const pageIndex = g => g.mutations?.active ?? 0;
const setButtons = () => Array.from({ length: MUTATION_SETS }, (_, i) =>
  `<button type="button" data-set="${i}"><span></span><small></small></button>`).join('');

export function mutationNews(game, from, to) {
  if (!(to > from) || !game.jobClass) return '';
  const unlocked = mutationMilestones(game.jobClass).filter(m => m.unlock > from && m.unlock <= to);
  if (!unlocked.length) return '';
  const first = unlocked[0];
  const summary = unlocked.length === 1 ? `${first.name} for ${first.skill.name}` : unlocked.length + ' skill mutations';
  return `Unlocked ${summary}. Open Combat → Skill mutations.`;
}

export function mutationTip(game, ab) {
  if (game.arenaDuel || game.pvpScene) return '';
  return savedMutations(game, ab).map(b => game.abilityUnlocked(b)
    ? `<br><b>◆ ${escape(b.name)}</b> · ${escape(b.text)}`
    : `<br>◇ ${escape(b.name)} · Saved for combat level ${level(b.unlock)}`).join('');
}

function buttonLabel(game, entry) {
  const active = activeMutations(game, entry.skill).length;
  const first = entry.branches[0];
  const note = !game.abilityUnlocked(first) ? 'Lv ' + level(first.unlock) : active + '/' + MUTATIONS_PER_SKILL;
  return '◆ Mutations · ' + note;
}

export function mutationButton(game, ab) {
  const entry = mutationBook(game.jobClass).find(e => e.skill.id === ab.id);
  if (!entry) return '';
  return `<button type="button" class="sk-mutations" data-mutate-skill="${ab.id}" aria-label="Mutations for ${escape(ab.name)}">${buttonLabel(game, entry)}</button>`;
}

function paintSets(g, row) {
  const active = pageIndex(g);
  for (const button of row.querySelectorAll('[data-set]')) {
    const index = Number(button.dataset.set);
    const on = active === index;
    const picks = on ? g.mutations?.picks : g.mutations?.sets?.[index];
    const total = Object.values(picks || {}).reduce((n, pick) => n + (Array.isArray(pick) ? pick.length : 1), 0);
    button.setAttribute('aria-pressed', String(on));
    button.querySelector('span').textContent = mutationSetName(g, index);
    button.querySelector('small').textContent = on ? '✓ Current' : !picks ? 'Copy current' : total + ' saved';
  }
}

function switchSet(ui, index) {
  const g = ui.game;
  const fresh = !g.mutations?.sets?.[index];
  if (!switchMutationSet(g, index)) {
    if (!g.player.alive || g.pvpScene || g.arenaDuel) return 'Return to the island to change mutations.';
    return 'Finish or cancel the skill in use before changing its mutations.';
  }
  ui.renderCombatPanel();
  return mutationSetName(g, index) + (fresh ? ' copied and equipped. Changes save here.' : ' equipped.');
}

// Once a second set exists, all three can be reached directly from Combat.
export function paintMutationShortcuts(ui, panel) {
  const bar = panel.querySelector('.cb-mutation-sets'), g = ui.game;
  if (!bar || (bar._painted && bar._state === g.mutations)) return;
  bar._state = g.mutations;
  bar._painted = true;
  const hint = panel.querySelector('.cb-mutations small');
  if (hint) hint.textContent = g.mutations ? mutationSetName(g, pageIndex(g)) + ' · Edit or switch' : 'Pair upgrades · Save sets';
  bar.hidden = !Object.keys(g.mutations?.sets || {}).length;
  if (bar.hidden) return;
  if (!bar.children.length) {
    bar.innerHTML = `<strong>Mutation sets</strong><div class="mu-sets">${setButtons()}</div><div role="status"></div>`;
    bar.addEventListener('click', event => {
      const button = event.target.closest('[data-set]');
      if (!button || button.getAttribute('aria-pressed') === 'true') return;
      bar.querySelector('[role=status]').textContent = switchSet(ui, Number(button.dataset.set));
    });
  }
  bar.querySelector('[role=status]').textContent = '';
  paintSets(g, bar);
}

function comboRoutes(branch, g) {
  if (!branch.chain) return '';
  const rows = branch.chain.finishes.map(f => {
    const sequence = f.steps.map(s => escape(shortcutLabel(g.shortcutBindings, s.key) || s.key)).join(' → ');
    const names = f.steps.map(s => escape(s.name)).join(' → ');
    return `<li><b>${escape(f.name)} · ${sequence}</b><br>${names}<br>Double bonus · ${escape(f.condition)}</li>`;
  });
  return `<details class="mu-routes"><summary>How to trigger this combo</summary><ul>${rows.join('')}</ul></details>`;
}

export function openMutations(ui, skillId, trigger) {
  const g = ui.game;
  let cls = CLASS_BY_ID[g.jobClass] ? g.jobClass : CLASSES[0].id;
  let selected = skillId, replacing = null;
  const restore = ui.rememberModal?.(trigger);
  const back = restore && (() => {
    restore();
    // The class guide reuses its previous nodes to keep focus and scroll.
    for (const button of ui.el.modalBody.querySelectorAll('[data-mutate-skill]')) {
      const entry = mutationBook(g.jobClass).find(e => e.skill.id === button.dataset.mutateSkill);
      if (!entry) continue;
      button.textContent = buttonLabel(g, entry);
      button.closest('.sk-row').querySelector('.sk-mutation-note').innerHTML = mutationTip(g, entry.skill);
    }
  });
  ui.openModal('Skill mutations', body => {
    body.innerHTML = `<section class="mu-book">
      <label>Class <select>${CLASSES.map(c => `<option value="${c.id}">${escape(c.name)}${c.id === g.jobClass ? ' (you)' : ''}</option>`).join('')}</select>
        <strong class="mu-level"></strong></label>
      <div class="mu-sets" role="group" aria-label="Mutation sets">${setButtons()}</div>
      <div class="mu-summary"><p class="mu-hint"></p><button type="button" data-rename>Rename</button></div>
      <form class="mu-rename" hidden>
        <input type="text" aria-label="Set name" autocomplete="off" placeholder="e.g. Bosses" maxlength="${MUTATION_NAME_LIMIT}">
        <button type="submit">Save name</button><button type="button" data-close>Cancel</button>
      </form>
      <div class="mu-slots" role="group" aria-label="Choose a skill"></div>
      <article></article>
      <div role="status"></div>
      <button type="button" class="mu-next" hidden></button>
      <details class="mu-help"><summary>How sets and bonuses work</summary>
        <p>Pick any two different upgrades per active skill. Tap an equipped one to remove it. A third choice lets you pick which one to replace.</p>
        <p>New sets copy your current choices. Edits save to the selected set. Switching is free and keeps cooldowns running. Finish or cancel a skill before changing it.</p>
        <p>Strike damage bonuses add together before the hit. Timed buffs run separately. Mutations work in island combat, including Auto Battle. PvP uses the base skills.</p>
      </details>
    </section>`;
    const book = body.querySelector('.mu-book');
    const select = book.querySelector('select'), slots = book.querySelector('.mu-slots');
    const sets = book.querySelector('.mu-sets'), hint = book.querySelector('.mu-hint');
    const rename = book.querySelector('[data-rename]'), form = book.querySelector('.mu-rename');
    const input = form.querySelector('input');
    const upcoming = book.querySelector('.mu-next');
    const page = book.querySelector('article'), status = book.querySelector('[role=status]');
    const current = () => mutationBook(cls).find(e => e.skill.id === selected);
    const own = () => cls === g.jobClass;
    let lastLevel, lastState, lastBlock, lastOwner;

    function updateBlock() {
      const reason = own() ? mutationBlock(g, current().skill) : '';
      if (reason === lastBlock) return;
      lastBlock = reason;
      page.querySelector('.mu-block').textContent = reason;
      for (const b of page.querySelectorAll('[data-pick], [data-replace]'))
        b.disabled = !!reason || b.hasAttribute('data-locked');
    }

    function showSkill(message = '') {
      const { skill, branches } = current();
      const picks = own() ? savedMutations(g, skill) : [];
      const full = picks.length === MUTATIONS_PER_SKILL;
      const active = own() ? activeMutations(g, skill).length : 0;
      const expanded = page.querySelector('.mu-routes[open]')?.dataset.skill === selected;
      if (!own() || lastOwner !== g.jobClass || lastState !== g.mutations) form.hidden = true;
      lastLevel = g.skills.combatLevel();
      lastState = g.mutations;
      lastOwner = g.jobClass;
      book.querySelector('.mu-level').textContent = 'Combat Lv ' + level(lastLevel);
      const next = mutationMilestones(cls).find(m => m.unlock > lastLevel);
      upcoming.hidden = !next;
      if (next) {
        upcoming.dataset.skill = next.skill.id;
        upcoming.textContent = `Next at Lv ${level(next.unlock)} · ${next.name} for ${next.skill.name} ›`;
      }
      sets.hidden = !own();
      if (own()) paintSets(g, sets);
      rename.hidden = !own();
      hint.textContent = own() ? 'Choose up to two per skill. Changes save to ' + mutationSetName(g, pageIndex(g)) + '.'
        : 'Preview only. Choose your class to edit mutations.';
      for (const button of slots.children) {
        const entry = mutationBook(cls).find(e => e.skill.id === button.dataset.id);
        const count = own() ? activeMutations(g, entry.skill).length : 0;
        const dormant = own() && savedMutations(g, entry.skill).length > count;
        button.setAttribute('aria-pressed', String(button.dataset.id === selected));
        button.setAttribute('aria-label', entry.skill.name + (own() ? ', ' + count + ' active' : '')
          + (dormant ? ', locked choice saved' : ''));
        button.querySelector('.mu-count').textContent = count || (dormant ? '◇' : '');
      }
      const cards = branches.map((branch, i) => {
        const { id, name, text, unlock } = branch;
        const picked = picks.includes(branch), unlocked = g.abilityUnlocked(branch);
        const locked = !own() || (!unlocked && !picked);
        const action = !own() ? 'Preview' : picked ? unlocked ? '✓ Equipped · Remove' : 'Saved · Locked · Remove'
          : !unlocked ? 'Locked' : full ? 'Swap' : 'Equip';
        const swap = replacing === id && full && !picked;
        return `<div class="mu-option">
          <button type="button" data-pick="${id}" aria-pressed="${picked}" ${locked ? 'data-locked disabled' : ''}
            ${picked && !unlocked ? 'data-dormant' : ''}
            ${full && !picked && !locked ? `aria-expanded="${swap}"` : ''}>
            <span class="mu-gem" aria-hidden="true">${['✦','◈','✧'][i]}</span>
            <span class="mu-copy"><span class="mu-title"><b>${escape(name)}</b><span>Lv ${level(unlock)}</span></span>
              ${escape(text)}<span class="mu-action">${action}</span></span>
          </button>
          ${swap ? `<div class="mu-replace" role="group" aria-label="Replace a mutation">
            <strong>Replace with ${escape(name)}</strong>
            ${picks.map(b => `<button type="button" data-replace="${b.id}">Replace ${escape(b.name)}</button>`).join('')}
            <button type="button" data-cancel>Cancel</button></div>` : ''}
          ${comboRoutes(branch, g)}
        </div>`;
      });
      page.innerHTML = `<header>${abilityIconHTML(skill.id, 44)}
        <div><h3>${escape(skill.name)}</h3><span>${own() ? active + '/' + MUTATIONS_PER_SKILL + ' active' : 'Class preview'}</span></div>
        ${picks.length ? '<button type="button" class="mu-clear" data-pick="">Reset skill</button>' : ''}</header>
        <p class="mu-block"></p>
        <div class="mu-picks" role="group" aria-label="Mutation choices">${cards.join('')}</div>
        <details class="mu-help"><summary>Base skill · ${escape(skill.name)}</summary><p>${escape(skill.desc)}</p></details>`;
      const routes = page.querySelector('.mu-routes');
      if (routes) { routes.dataset.skill = selected; routes.open = expanded; }
      lastBlock = null;
      updateBlock();
      status.textContent = message;
    }

    function showClass() {
      const entries = mutationBook(cls);
      select.value = cls;
      selected = (entries.find(e => e.skill.id === selected) || entries[0]).skill.id;
      replacing = null;
      slots.innerHTML = entries.map(({ skill }) => `<button type="button" data-id="${skill.id}">
        ${abilityIconHTML(skill.id, 34)}<span class="mu-count"></span>
        <span>${escape(shortcutLabel(g.shortcutBindings, skill.key) || skill.key)}</span></button>`).join('');
      entries.forEach(({ skill }, i) => ui.bindSkillHover(slots.children[i], () => {
        const picks = own() ? activeMutations(g, skill) : [];
        return { name: skill.name, effect: skill.desc, note: picks.map(b => b.name + ' · ' + b.text).join(' · ') };
      }));
      showSkill();
    }
    select.addEventListener('change', () => { cls = select.value; selected = null; showClass(); });
    upcoming.addEventListener('click', () => {
      selected = upcoming.dataset.skill;
      replacing = null;
      showSkill();
      slots.querySelector('[aria-pressed=true]').focus();
    });
    rename.addEventListener('click', () => {
      input.value = g.mutations?.names?.[pageIndex(g)] || '';
      form.hidden = false;
      input.focus();
      input.select();
    });
    form.querySelector('[data-close]').addEventListener('click', () => { form.hidden = true; rename.focus(); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!own() || !renameMutationSet(g, input.value)) {
        hint.textContent = 'Return to the island to rename a set.';
        return;
      }
      form.hidden = true;
      showSkill('Set name saved.');
      ui.renderCombatPanel();
      rename.focus({ preventScroll: true });
    });
    sets.addEventListener('click', e => {
      const button = e.target.closest('[data-set]');
      if (!own() || !button || button.getAttribute('aria-pressed') === 'true') return;
      replacing = null;
      showSkill(switchSet(ui, Number(button.dataset.set)));
      hint.textContent = status.textContent;
    });
    slots.addEventListener('click', e => {
      const button = e.target.closest('[data-id]');
      if (!button) return;
      selected = button.dataset.id;
      replacing = null;
      showSkill();
    });
    page.addEventListener('click', e => {
      const button = e.target.closest('[data-pick], [data-replace], [data-cancel]');
      if (!own() || !button || button.disabled) return;
      const { skill, branches } = current();
      const picks = savedMutations(g, skill).map(b => b.id);
      const id = button.dataset.pick ?? replacing;
      const removing = picks.includes(id);
      const cancel = button.hasAttribute('data-cancel');
      const drop = button.dataset.replace;
      let message = '';
      if (cancel || (id && !removing && !drop && picks.length === MUTATIONS_PER_SKILL)) {
        replacing = cancel || replacing === id ? null : id;
      } else {
        const next = id ? picks.filter(p => p !== id && p !== drop) : [];
        if (id && !removing) next.push(id);
        if (!selectMutation(g, selected, next)) {
          showSkill(mutationBlock(g, skill) || 'This choice is unavailable.');
          return;
        }
        replacing = null;
        ui.renderCombatPanel();
        message = !id ? 'Base skill restored.' : branches.find(b => b.id === id).name + (removing ? ' removed.' : ' equipped.');
      }
      showSkill(message);
      const next = page.querySelector(replacing ? '[data-replace]' : `[data-pick="${id}"]`);
      (next && !next.disabled ? next : slots.querySelector('[aria-pressed=true]')).focus({ preventScroll: !replacing });
    });
    showClass();
    ui.modal.refreshMutations = () => {
      if (lastOwner !== g.jobClass) { cls = g.jobClass || CLASSES[0].id; selected = null; showClass(); }
      else if (lastState !== g.mutations) { replacing = null; showSkill(); }
      else {
        const now = g.skills.combatLevel();
        if (now !== lastLevel) {
          if (mutationMilestones(cls).some(m => (m.unlock <= now) !== (m.unlock <= lastLevel))) {
            showSkill();
            return;
          }
          lastLevel = now;
          book.querySelector('.mu-level').textContent = 'Combat Lv ' + level(now);
        }
        updateBlock();
      }
    };
  }, { back });
}
