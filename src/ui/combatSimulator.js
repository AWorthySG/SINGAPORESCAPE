import { BESTIARY_ART_REVISION } from '../config.js';
import { ITEMS } from '../data/items.js';
import { CLASS_BY_ID } from '../data/classes.js';
import { itemIconSVG, abilityIconHTML } from '../render/icons.js';
import { ROUND_SECONDS, TRIAL_BONUSES, simulateCombat, trialOutfits, trialSkills } from '../game/combatSimulator.js';
import { simulatorReplay } from './simulatorReplay.js';
import { shortNumber } from '../core/utils.js';

const escape = text => String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const number = (n, digits = 0) => n.toLocaleString('en-SG', { maximumFractionDigits: digits });
const compact = value => value >= 10000 ? shortNumber(Math.round(value)) : number(value);
const options = pairs => pairs.map(([id, name]) => `<option value="${escape(id)}">${escape(name)}</option>`).join('');
const plates = ['A', 'B'];
const names = { melee: 'Melee', ranged: 'Ranged', magic: 'Magic', dance: 'Dance' };

function lane(letter, sets) {
  return `<fieldset class="cs-lane cs-${letter}"><legend>Build ${letter}</legend>
    <label>Loadout<select data-cs="gear">${options(sets.map((set, index) => [index, set.name]))}</select></label>
    <label>Trial bonus<select data-cs="bonus">${options(Object.entries(TRIAL_BONUSES))}</select></label>
    <label>Attacks<select data-cs="rotation"></select></label>
  </fieldset>`;
}

function score(result, letter, peak) {
  const { weapon, mode, dps, total, preview } = result;
  return `<div class="cs-score cs-${letter}">
    <div class="cs-head"><span class="cs-id">${letter}</span>${weapon ? itemIconSVG(weapon, 34) : ''}
      <span>${escape(ITEMS[weapon]?.name || 'Unarmed')}<small>${names[mode]}${preview ? ' · Preview only' : ''}</small></span>
    </div>
    <strong title="${number(dps, 2)} damage per second">${compact(dps)} <small>DPS</small></strong>
    <div class="cs-meter"><i style="width:${dps / peak * 100}%"></i></div>
    <span>${number(total)} total</span>
  </div>`;
}

function breakdown(result, letter) {
  const rows = result.sources.map(row => {
    const icon = row.id === 'basic' ? (result.weapon ? itemIconSVG(result.weapon, 30) : '') : abilityIconHTML(row.id, 30);
    const share = row.dmg / Math.max(1, result.total) * 100;
    return `<div class="cs-source">
      <span aria-hidden="true">${icon}</span>
      <span>${escape(row.name)}<small>${row.uses} ${row.uses === 1 ? 'use' : 'uses'} · ${number(row.hits, 1)} hits</small></span>
      <span>${compact(row.dmg)}<small>${number(share, 1)}%</small></span>
    </div>`;
  }).join('');
  return `<section class="cs-sources cs-${letter}"><h4>Build ${letter} damage</h4>${rows}</section>`;
}

function chart(a, b) {
  const peak = Math.max(1, ...a.buckets, ...b.buckets);
  const bars = a.buckets.map((_, i) => {
    const label = `${5 * i}–${5 * (i + 1)}s · A ${number(a.buckets[i])} · B ${number(b.buckets[i])}`;
    return `<div class="cs-pair" role="img" title="${label}" aria-label="${label}">
      ${[a, b].map((r, j) => `<i class="cs-${plates[j]}" style="height:${r.buckets[i] / peak * 100}%"></i>`).join('')}
      <span>${(i + 1) * 5}s</span>
    </div>`;
  }).join('');
  return `<div class="cs-caption">Damage per 5 seconds <span><b class="cs-A">A</b><b class="cs-B">B</b></span></div>
    <div class="cs-chart">${bars}</div>`;
}

function results(a, b) {
  const peak = Math.max(1, a.dps, b.dps), gap = b.dps - a.dps;
  const pct = 100 * Math.abs(gap) / Math.max(1, a.dps);
  const verdict = pct < .05 ? 'Both builds deal the same damage to within 0.05%.'
    : `Build B deals ${number(pct, 1)}% ${gap > 0 ? 'more' : 'less'} damage than A.`;
  const rows = [
    ['Attacks started', r => r.sources.reduce((n, skill) => n + skill.uses, 0)],
    ['Hits', r => number(r.hits, 1)], ['Critical hits', r => number(r.crits, 1)],
    ['Of those, mega-crits', r => number(r.mega, 1)],
    ['Starting crit chance', r => number(100 * r.opening.chance, 2) + '%'],
    ['Extra strikes / echoes', r => number(100 * r.opening.extra, 2) + '%'],
  ];
  return `<div class="cs-grid">${score(a, 'A', peak)}${score(b, 'B', peak)}</div>
    <div class="cs-verdict" role="status">${verdict}</div>
    ${a.preview || b.preview ? '<p class="cs-note">Preview only means a saved loadout needs a bank item, missing gear or higher levels. Only blessings that fit are counted.</p>' : ''}
    ${chart(a, b)}
    <table><thead><tr><th>Expected over ${ROUND_SECONDS}s</th><th>Build A</th><th>Build B</th></tr></thead>
      <tbody>${rows.map(([name, value]) => `<tr><th scope="row">${name}</th><td>${value(a)}</td><td>${value(b)}</td></tr>`).join('')}</tbody></table>
    <div class="cs-grid cs-detail">${breakdown(a, 'A')}${breakdown(b, 'B')}</div>`;
}

/** Recompute only on input. Keep both sets of controls mounted for keyboards
 *  and screen readers. Closing the modal leaves no timer or combat state. */
export function openCombatSimulator(ui, back = null) {
  const game = ui.game;
  ui.openModal('Combat simulator', body => {
    const panel = document.createElement('section');
    panel.className = 'combat-sim';
    const sets = trialOutfits(game);
    panel.innerHTML = `<div class="cs-intro">
      <img width="68" height="68" alt="" src="assets/creatures/species/scarecrow.webp${BESTIARY_ART_REVISION}">
      <div><small>${escape(CLASS_BY_ID[game.jobClass]?.name || 'Adventurer')} · Combat Lv ${number(game.skills.combatLevel())}</small>
        <h3>${ROUND_SECONDS}-second practice round</h3><span>Compare two builds without using items or changing gear.</span></div>
      </div>
      <div class="cs-target"><label>Target<select data-cs="target"><option value="normal">Monster</option><option value="boss">Boss</option></select></label>
        <label>Armour<select data-cs="armour">${options([0, 10, 20, 30, 40, 50, 60].map(n => [n, n + '%']))}</select></label>
        <label>Matchup<select data-cs="match"><option value="neutral">Neutral</option><option value="weak">Weak to you</option></select></label></div>
      <div class="cs-grid">${plates.map(letter => lane(letter, sets)).join('')}</div>
      <div class="cs-run"><span>Estimated direct damage</span><button type="button">Recalculate</button></div>
      <div class="cs-results"></div>
      <details class="cs-notes"><summary>How this estimate works</summary>
        <p>The dummy stays in reach with unlimited life. Armour is the final percentage you pick. Boss enables boss damage bonuses. A weak target takes the style bonus and uses half its armour.</p>
        <p>Each build uses your levels, its own gear and blessings, and any trial bonus you choose. Trial bonuses are temporary examples. Starting crit chance and extra strikes refer to the main hand. Fractional counts are averages, including critical echoes.</p>
        <p>Mixed skills starts with full SP and ready cooldowns. Each basic can be followed by one available strike. Priority goes to the ultimate, X skill, class technique, Z, C and V. Other modes repeat a single skill or use basics only. The round includes cast time, recovery, SP regeneration and direct skill buffs.</p>
        <p>Weapon growth and direct mutation effects apply, including boss bonuses, temporary buffs and extra pistol shots. The dummy has no health thresholds or distance bonuses. Supplies are unlimited.</p>
        <p>The estimate leaves out incoming attacks, active class buffs carried in from the field, special attacks, combos, allies, splash and damage over time. Live fights can play out differently.</p>
      </details>`;
    body.replaceChildren(panel);
    const control = (root, key) => root.querySelector(`[data-cs="${key}"]`);
    control(panel, 'armour').value = '20';
    const builds = [...panel.querySelectorAll('.cs-lane')].map((root, i) => {
      const gear = control(root, 'gear'), bonus = control(root, 'bonus'), rotation = control(root, 'rotation');
      if (i && sets.length > 1) gear.value = '1';
      else if (i) bonus.value = 'crit';
      function updateSkills() {
        const old = rotation.value;
        const list = trialSkills(game, sets[gear.value]);
        const entries = [['skills', 'Mixed skills'], ['basic', 'Basics only'], ...list.map(ab => [ab.id, 'Basics + ' + ab.name])];
        rotation.innerHTML = options(entries);
        if (entries.some(([id]) => id === old)) rotation.value = old;
      }
      updateSkills();
      gear.onchange = updateSkills;
      return () => ({ outfit: sets[gear.value], bonus: bonus.value, rotation: rotation.value });
    });
    const output = panel.querySelector('.cs-results');
    const replay=simulatorReplay(game,output);
    function run() {
      const target = { boss: control(panel, 'target').value === 'boss', armour: Number(control(panel, 'armour').value), weak: control(panel, 'match').value === 'weak' };
      const traces=replay?[{},{}]:null;
      const rounds=builds.map((build,i)=>simulateCombat(game,build(),target,traces?.[i]));
      output.innerHTML=results(...rounds);
      replay?.(traces,rounds);
    }
    panel.onchange = run;
    panel.querySelector('.cs-run button').onclick = run;
    run();
  }, { back });
}
