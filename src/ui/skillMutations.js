import { CLASSES, CLASS_BY_ID } from '../data/classes.js';
import { shortcutLabel } from '../data/keyboard.js';
import { mutationBook, mutationFor, mutationBlock, selectMutation } from '../game/skillMutations.js';
import { abilityIconHTML } from '../render/icons.js';

const escape = value => String(value).replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[c]);

export function mutationTip(game, ab) {
  const branch = mutationFor(game, ab);
  return branch ? `<br><b>◆ ${escape(branch.name)}</b> · ${escape(branch.text)}` : '';
}

export function openMutations(ui) {
  const g = ui.game;
  let cls = CLASS_BY_ID[g.jobClass] ? g.jobClass : CLASSES[0].id;
  let selected;
  const back = ui.rememberModal?.();
  ui.openModal('Skill mutations', body => {
    body.innerHTML = `<section class="mu-book">
      <label>Class <select>${CLASSES.map(c => `<option value="${c.id}">${escape(c.name)}${c.id === g.jobClass ? ' (you)' : ''}</option>`).join('')}</select></label>
      <p>Choose one upgrade per unlocked skill for island combat. Switch freely without resetting cooldowns.</p>
      <div class="mu-slots" role="group" aria-label="Choose a skill"></div>
      <article></article>
      <div role="status"></div>
    </section>`;
    const book = body.querySelector('.mu-book');
    const select = book.querySelector('select'), slots = book.querySelector('.mu-slots');
    const page = book.querySelector('article'), status = book.querySelector('[role=status]');
    const current = () => mutationBook(cls).find(e => e.skill.id === selected);
    function showSkill(message = '') {
      const { skill, branches } = current();
      const own = cls === g.jobClass;
      const choice = own && mutationFor(g, skill);
      for (const button of slots.children) {
        button.setAttribute('aria-pressed', String(button.dataset.id === selected));
        const picked = own && g.mutations?.picks?.[button.dataset.id];
        button.classList.toggle('mu-set', !!picked);
      }
      const disabled = !own || !g.abilityUnlocked(skill);
      page.innerHTML = `<header>${abilityIconHTML(skill.id, 52)}<div>
        <h3>${escape(skill.name)}</h3><span>${escape(skill.desc)}</span></div></header>
        <div class="mu-picks" role="group" aria-label="Mutation choices">
          ${branches.map(({ id, name, text }, i) => `<button type="button" data-pick="${id}"
            aria-pressed="${choice?.id === id}" ${disabled ? 'disabled' : ''}>
            <span class="mu-gem" aria-hidden="true">${['✦','◈','✧'][i]}</span>
            <span><b>${escape(name)}${choice?.id === id ? ' · Equipped' : ''}</b>${escape(text)}</span>
          </button>`).join('')}
        </div>
        <button type="button" class="mu-clear" data-pick="" ${!choice ? 'disabled' : ''}>Restore base skill</button>`;
      status.textContent = message || (!own ? 'Preview only. Choose your own class to equip a mutation.'
        : mutationBlock(g, skill) || (choice ? choice.name + ' equipped.' : 'Base skill equipped.'));
    }
    function showClass() {
      const entries = mutationBook(cls);
      select.value = cls;
      selected = (entries.find(e => e.skill.id === selected)
        || entries.find(e => e.skill.id === 'fan_the_hammer') || entries[0]).skill.id;
      slots.innerHTML = entries.map(({ skill }) => `<button type="button" data-id="${skill.id}"
        aria-label="${escape(skill.name)}">${abilityIconHTML(skill.id, 32)}
        <span>${escape(shortcutLabel(g.shortcutBindings, skill.key) || skill.key)}</span></button>`).join('');
      entries.forEach(({ skill }, i) => ui.bindSkillHover(slots.children[i], () => {
        const branch = cls === g.jobClass && mutationFor(g, skill);
        return { name: skill.name, effect: skill.desc, note: branch && branch.name + ' · ' + branch.text };
      }));
      showSkill();
    }
    select.addEventListener('change', () => { cls = select.value; selected = null; showClass(); });
    slots.addEventListener('click', e => {
      const button = e.target.closest('[data-id]');
      if (button) { selected = button.dataset.id; showSkill(); }
    });
    page.addEventListener('click', e => {
      const button = e.target.closest('[data-pick]');
      if (!button || button.disabled || button.getAttribute('aria-pressed') === 'true') return;
      const id = button.dataset.pick;
      if (cls !== g.jobClass || !selectMutation(g, selected, id || null)) {
        showSkill();
        return;
      }
      ui.renderCombatPanel();
      showSkill(id ? mutationFor(g, current().skill).name + ' equipped.' : 'Base skill restored.');
      const next = page.querySelector(`[data-pick="${id}"]`);
      (next.disabled ? slots.querySelector('[aria-pressed=true]') : next).focus({ preventScroll: true });
    });
    showClass();
  }, { back });
}
