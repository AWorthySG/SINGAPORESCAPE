import { ITEMS } from '../data/items.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { TACKLE } from '../data/fishingWaters.js';
import { OBJECTS } from '../data/objects.js';
import { gatherable, planLabel, readTraining, startTraining, pauseTraining, trainingBook } from '../game/training.js';
import { itemIconSVG, skillIconSVG } from '../render/icons.js';

function add(parent, tag, text, cls) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text) el.textContent = text;
  parent.append(el);
  return el;
}
function button(parent, text, fn, cls) {
  const el = add(parent, 'button', text, cls);
  el.type = 'button';
  el.onclick = fn;
  return el;
}
function field(parent, text, value, max, min = 0) {
  const label = add(parent, 'label', text);
  const el = add(label, 'input');
  Object.assign(el, { type: 'number', inputMode: 'numeric', required: true, min, max, step: 1, value });
  return el;
}
function toggle(parent, text, state) {
  const label = add(parent, 'label', text);
  const el = add(label, 'input');
  el.type = 'checkbox';
  el.checked = state;
  return el;
}
function select(parent, label, options) {
  const el = add(add(parent, 'label', label), 'select');
  for (const [id, name] of options) add(el, 'option', name).value = id;
  return el;
}
function inputs(recipe, qty) {
  return recipe.inputs.map(([id, n]) => (n * qty).toLocaleString('en-GB') + ' × ' + ITEMS[id].name).join(' · ');
}
const fresh = game => ({ steps: [], index: 0, loot: {}, rigs: [game.fishingTackle || 'grub'],
  bankEvery: 0, sinceBank: 0, autoBank: false, bankInputs: false, spent: 0, budget: 0, status: 'Ready' });

export function openTrainingPlan(ui) {
  const g = ui.game;
  let draft = readTraining(g.trainingPlan) || fresh(g);
  const choices = new Map();
  function option(key, label, item) {
    if (!choices.has(key)) choices.set(key, { label, rows: [] });
    choices.get(key).rows.push(item);
  }
  const sites = new Set(g.world.objects.filter(o => !o.worldEvent).map(o => o.objId));
  for (const id of sites) {
    if (!gatherable(id)) continue;
    const d = OBJECTS[id], skill = d.skill || (d.type === 'stall' ? 'thieving' : d.type);
    option('g-' + skill, 'Gather · ' + (SKILL_BY_ID[skill]?.name || skill),
      { id, kind: 'gather', name: d.name, level: d.level || d.catches?.[0]?.level || 1 });
  }
  for (const r of trainingBook().values()) {
    const group = r.kind === 'smelt' ? 'Smelting' : (SKILL_BY_ID[r.skill]?.name || r.kind);
    option('m-' + r.kind, 'Make · ' + group,
      { id: r.id, kind: 'make', name: ITEMS[r.result].name, level: r.level, recipe: r });
  }
  for (const group of choices.values()) group.rows.sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));
  const groups = [...choices].map(([key, group]) => [key, group.label]).sort((a, b) => a[1].localeCompare(b[1]));
  let lastGroup = choices.has('g-mining') ? 'g-mining' : groups[0][0];

  function render(body) {
    body.replaceChildren();
    const root = add(body, 'div', '', 'training');
    const active = !!g.trainingPlan?.active, plan = active ? g.trainingPlan : draft;
    const summary = add(root, 'section', '', 'training-progress');
    const heading = add(summary, 'strong');
    const detail = add(summary, 'small');
    const bar = add(summary, 'progress');
    bar.setAttribute('aria-label', 'Progress through this plan');
    const tasks = add(root, 'ol');
    const rows = plan.steps.map((step, i) => {
      const row = add(tasks, 'li');
      const icon = add(row, 'span', '', 'training-art');
      const r = step.kind === 'make' && trainingBook().get(step.id);
      const skill = step.kind === 'gather' && OBJECTS[step.id].skill;
      if (r) icon.innerHTML = itemIconSVG(r.result, 32);
      else if (skill && SKILL_BY_ID[skill]) icon.innerHTML = skillIconSVG(skill, 32);
      else icon.textContent = String(i + 1);
      const content = add(row, 'div');
      add(content, 'strong', planLabel(step));
      const count = add(content, 'small');
      if (r) add(content, 'small', inputs(r, step.qty));
      if (!active && i >= plan.index) {
        const remove = button(row, '×', () => {
          plan.steps.splice(i, 1);
          if (i === plan.index) plan.cast = 0;
          render(body);
        });
        remove.setAttribute('aria-label', 'Remove ' + planLabel(step));
      }
      return { count, row };
    });
    function update() {
      const current = plan.steps[plan.index];
      heading.textContent = active ? 'Step ' + Math.min(plan.index + 1, plan.steps.length) + ' of ' + plan.steps.length + ' · ' + plan.status
        : plan.steps.length ? plan.status : 'Build a training plan';
      detail.textContent = plan.steps.length ? 'Bait purchases · ' + plan.spent + ' of ' + plan.budget + ' coins'
        : 'Gather, bank and make items in order. Add up to 16 steps.';
      bar.hidden = !plan.steps.length;
      bar.max = plan.steps.length || 1;
      bar.value = plan.index + (current ? current.done / current.qty : 0);
      rows.forEach(({ count, row }, i) => {
        const s = plan.steps[i];
        const text = i < plan.index ? 'Done' : s.kind === 'gather' || s.kind === 'make'
          ? s.done + ' / ' + s.qty + (s.kind === 'make' ? ' recipe runs' : ' items') : '';
        if (count.textContent !== text) count.textContent = text;
        row.classList.toggle('current', i === plan.index);
      });
    }
    update();
    if (active) {
      const off = g.bus.on('tick', () => {
        if (!root.isConnected || g.trainingPlan !== plan) return off();
        if (!plan.active) { off(); draft = readTraining(plan); render(body); }
        else update();
      });
      button(root, 'Pause plan', () => { pauseTraining(g); off(); draft = readTraining(plan); render(body); }, 'primary');
    } else {
      const editor = add(root, 'section');
      add(editor, 'strong', 'Add a step');
      const group = select(editor, 'Activity', groups);
      group.value = lastGroup;
      const search = add(editor, 'input');
      search.type = 'search';
      search.placeholder = 'Find a resource or recipe';
      search.setAttribute('aria-label', search.placeholder);
      const target = select(editor, 'Target', []);
      const note = add(editor, 'small');
      const qty = field(editor, 'Quantity', 100, 100000, 1);
      const stepRow = add(editor, 'div', '', 'training-choices');
      function append(kind, id = '', count = 1) {
        if (plan.steps.length >= 16) { note.textContent = 'This plan already has 16 steps.'; return; }
        plan.steps.push({ kind, id, qty: count, done: 0 });
        plan.status = 'Ready';
        render(body);
      }
      const plus = button(stepRow, 'Add step', () => {
        if (qty.reportValidity() && target.value) append(group.value.startsWith('g-') ? 'gather' : 'make', target.value, qty.valueAsNumber);
      }, 'primary');
      button(stepRow, 'Bank', () => append('bank'));
      button(stepRow, 'Town', () => append('town'));
      function showRecipe() {
        const r = trainingBook().get(target.value);
        note.textContent = !target.value ? 'No matching items.' : r ? 'Inputs for these runs · ' + inputs(r, qty.valueAsNumber || 1)
          : 'A bonus yield on the final turn can take you past your target.';
      }
      function fill() {
        const needle = search.value.trim().toLowerCase();
        target.replaceChildren();
        for (const r of choices.get(group.value).rows) {
          if (needle && !r.name.toLowerCase().includes(needle)) continue;
          add(target, 'option', r.name + ' · Lv ' + r.level).value = r.id;
        }
        plus.disabled = !target.value;
        showRecipe();
      }
      group.onchange = () => { lastGroup = group.value; search.value = ''; fill(); };
      search.oninput = fill;
      target.onchange = qty.oninput = showRecipe;
      fill();
      const opts = add(root, 'section');
      add(opts, 'strong', 'Banking');
      add(opts, 'small', 'Deposit steps move plan yields only. Kept items, tools, coins and tackle stay in your bag. Travel uses walking and free ferries.');
      const withdraw = toggle(opts, 'Withdraw required recipe inputs', plan.bankInputs);
      const full = toggle(opts, 'Bank when the bag fills', plan.autoBank);
      const interval = field(opts, 'Bank every N gathered items · 0 off', plan.bankEvery, 100000);
      withdraw.onchange = () => plan.bankInputs = withdraw.checked;
      full.onchange = () => plan.autoBank = full.checked;
      interval.oninput = () => { if (interval.validity.valid) plan.bankEvery = interval.valueAsNumber; };
      let cost;
      if (plan.steps.some(s => s.kind === 'gather' && OBJECTS[s.id].type === 'fishing')) {
        const fish = add(root, 'section');
        add(fish, 'strong', 'Approved tackle');
        add(fish, 'small', 'Use carried tackle in the order selected. Pack spare lures in case one breaks. Each fish step can use up to its target quantity of bait. The coin limit only covers approved bait purchases.');
        for (const [id, rig] of Object.entries(TACKLE)) {
          const check = toggle(fish, rig.name + ' · ' + g.inventory.count(rig.itemId), plan.rigs.includes(id));
          check.onchange = () => {
            if (check.checked) plan.rigs.push(id);
            else plan.rigs = plan.rigs.filter(r => r !== id);
          };
        }
        cost = field(fish, 'Plan coin limit · 0 off', plan.budget, 10000000, plan.spent);
        cost.oninput = () => { if (cost.validity.valid) { plan.budget = cost.valueAsNumber; update(); } };
      }
      const err = add(root, 'small');
      err.setAttribute('role', 'status');
      const controls = add(root, 'div', '', 'training-choices');
      if (plan.steps.length) {
        if (plan.index < plan.steps.length) {
          const valid = () => interval.reportValidity() && (!cost || cost.reportValidity());
          button(controls, 'Save plan', () => {
            if (!valid()) return;
            g.trainingPlan = readTraining(plan);
            g.saveSoon = true;
            err.textContent = 'Plan saved. Choose Start when ready.';
          });
          button(controls, plan.index || plan.steps[0].done ? 'Resume plan' : 'Start plan', () => {
            if (!valid()) return;
            if (cost && !plan.rigs.length) { err.textContent = 'Choose at least one approved bait or lure.'; return; }
            if (!confirm('Replace current actions with this plan? Each listed recipe run can spend its listed inputs.' +
                (plan.bankInputs ? ' The plan may withdraw those inputs from your bank.' : '') +
                (cost ? ' Approved bait purchases can spend up to ' + (plan.budget - plan.spent) + ' more coins.' : '') +
                ' You can pause from Training plan.')) return;
            if (startTraining(g, plan)) ui.closeModal();
            else err.textContent = 'Leave combat or special activities and try again.';
          }, 'primary');
        }
        button(controls, 'Clear', () => {
          if (!confirm('Clear your saved training plan and draft?')) return;
          g.trainingPlan = undefined;
          g.saveSoon = true;
          draft = fresh(g);
          render(body);
        });
      }
    }
    const safety = add(root, 'section');
    add(safety, 'strong', 'Safety stops');
    add(safety, 'small', 'These apply to Auto Battle and plans. Low food applies to Auto Battle only. Zero disables each stop. Retreats can fail and enemies can still attack.');
    const hp = field(safety, 'Stop at HP %', g.trainingSafety?.hp || 0, 99);
    const food = field(safety, 'Stop at meals left', g.trainingSafety?.food || 0, 9999);
    const retreat = toggle(safety, 'Try walking home on a stop', g.trainingSafety?.retreat || false);
    const saved = add(safety, 'small');
    saved.setAttribute('role', 'status');
    button(safety, 'Apply safety stops', () => {
      if (!hp.reportValidity() || !food.reportValidity()) return;
      g.trainingSafety = { hp: hp.valueAsNumber, food: food.valueAsNumber, retreat: retreat.checked };
      g.saveSoon = true;
      saved.textContent = 'Safety stops saved.';
    });
  }
  ui.openModal('Training plan', render);
}
