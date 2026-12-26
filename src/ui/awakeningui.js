import { awakeningReplay } from './awakeningReplay.js';
import { TICK_MS } from '../config.js';
import { gameNow, requestGameFrame } from '../core/loop-controller.js';
import { CLASSES, CLASS_BY_ID } from '../data/classes.js';
import { CLASS_TECHNIQUE_SHORTCUT, shortcutLabel } from '../data/keyboard.js';
import { AWAKENINGS, AWAKEN_LEVEL, COMBO_TICKS, FINISHER_TICKS, ULTIMATE_FACTOR } from '../data/awakenings.js';
import { amplificationKey, awakeningBlock, awakeningCue, chooseAwakening, selectedPath } from '../game/awakenings.js';
import { signatureCondition, signatureRewards } from '../game/awakeningSignatures.js';
import { drawAwakening } from '../render/awakeningFx.js';
import { abilityIconHTML } from '../render/icons.js';
import { motionOK } from '../render/juice.js';

const seconds = ticks => +(ticks * TICK_MS / 1000).toFixed(1);
const escape = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
function skill(game, ab) {
  const key = shortcutLabel(game.shortcutBindings, ab.key);
  return `<span class="aw-skill">${abilityIconHTML(ab.id, 24)}${key ? `<kbd>${escape(key)}</kbd>` : ''}${escape(ab.name)}</span>`;
}

export function awakeningTip(game, ab) {
  const path = selectedPath(game);
  if (!path || ab.kind === 'passive' || path.skills[ab.key]?.id !== ab.id) return '';
  const { opener, closer, skills, finisher } = path;
  // A driver's Z can be both a step in the combo and the follow-up.
  const boost = ab.key === amplificationKey(skills)
    ? `<br>Use during <b>${finisher}</b> to amplify it · ${path.enhancedEffect} for ${seconds(FINISHER_TICKS)}s.` : '';
  if (![opener, closer].includes(ab.key)) return boost;
  return `<br><b>${finisher}</b> · ${escape(skills[opener].name)} → ${escape(skills[closer].name)} within ${seconds(COMBO_TICKS)}s<br>${path.effect} for ${seconds(FINISHER_TICKS)}s<br><b>${signatureCondition(path)}</b> · ${escape(signatureRewards(path))}${boost}`;
}

export function awakeningStatus(game) {
  const path = selectedPath(game), cue = awakeningCue(game, path);
  if (!cue?.ticks) return '';
  const action = cue.stage === 'primed' ? `Use ${path.skills[cue.key].name}`
    : cue.key ? `Amplify with ${path.skills[cue.key].name}`
    : path.finisher + (cue.stage === 'enhanced' ? ' ✦' : '');
  const s = game.awakeningSignature;
  const condition = s && (s.spent ? (s.ward ? 'Ward ready' : '✓ ' + path.name) : signatureCondition(path));
  return [action, condition, seconds(cue.ticks) + 's'].filter(Boolean).join(' · ');
}

export function paintAwakening(ui, cue) {
  const game = ui.game, path = selectedPath(game), btn = ui._awakenButton;
  if (!btn) return;
  const level = game.skills.combatLevel();
  const sig = [game.jobClass, path?.path, cue?.stage, cue?.key, cue?.ticks, game.awakeningSignature?.spent, game.awakeningSignature?.ward, level >= AWAKEN_LEVEL].join('/');
  if (btn._awStatus === sig) return;
  btn._awStatus = sig;
  const picture = path || AWAKENINGS[game.jobClass]?.[0];
  let hint = !picture ? 'Preview all classes' : level < AWAKEN_LEVEL ? `Unlocks at combat level ${AWAKEN_LEVEL}` : 'Choose your specialisation';
  if (path) {
    hint = !cue ? `Equip a ${path.style} weapon`
      : cue.stage === 'start' ? `${path.skills[cue.key].name} → ${path.skills[path.closer].name}`
      : awakeningStatus(game);
  }
  btn.innerHTML = `${picture ? `<img width="44" height="44" alt="" src="${picture.art}">` : ''}
    <span><b>Class awakening${path ? ` · ${path.name}` : ''}</b><small>${escape(hint)}</small></span><span aria-hidden="true">›</span>`;
}

// Replay the actual renderer on an isolated canvas. No attacks, game effects
// or timers survive closing the window or selecting a different class.
function preview(game, button, path) {
  if (awakeningReplay(game, button, path)) return;
  const canvas = button.querySelector('canvas'), ctx = canvas.getContext('2d');
  const calm = !motionOK(game);
  const e = { cls: path.cls, path: path.path, colour: path.colour, crest: button.querySelector('img'),
    x: path.path === 2 ? 90 : 42, y: 77, ex: 120, ey: 77, maxLife: 1050, ultimate: false };
  const start = gameNow();
  function frame() {
    if (!canvas.isConnected || button._play !== frame) return;
    const elapsed = gameNow() - start;
    if (elapsed >= e.maxLife) {
      button.classList.remove('aw-playing');
      button._play = null;
      return;
    }
    e.life = calm ? 420 : e.maxLife - elapsed;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, 180, 128);
    drawAwakening(ctx, e, 0, 0, null, !!game.lowFx, calm);
    requestGameFrame(frame);
  }
  button._play = frame;
  button.classList.add('aw-playing');
  frame();
}

function card(game, path, current) {
  const { name, colour, art, path: i, skills, opener, closer } = path;
  const active = current?.path === i;
  return `<article class="aw-card${active ? ' aw-chosen' : ''}" style="--accent:${colour}">
    <button type="button" class="aw-art" data-preview="${i}" aria-label="Preview ${path.finisher}">
      <img width="104" height="104" src="${art}" alt="">
      <canvas width="360" height="256" aria-hidden="true"></canvas>
      <span>▶ ${game.camera?.view3d ? '3D combo' : 'Preview'}</span>
    </button>
    <div class="aw-copy">
      <h3>${name}</h3><div class="aw-talent">Passive · ${path.talent}</div>
      <div class="aw-pair">${skill(game, skills[opener])} <span aria-hidden="true">→</span> ${skill(game, skills[closer])}</div>
      <b>${path.finisher} · ${seconds(FINISHER_TICKS)}s</b>
      <div>${path.effect}</div>
      <div class="aw-signature"><small>Once per finisher</small><b>${signatureCondition(path)}</b>${escape(signatureRewards(path))}</div>
      <details><summary>With ${escape(skills[amplificationKey(skills)].name)}</summary>${path.enhancedEffect}</details>
    </div>
    ${current ? `<small class="aw-record" data-record="${i}"></small>` : ''}
    <button type="button" class="aw-pick" data-pick="${i}" aria-pressed="${active}" aria-label="${active ? 'Selected' : 'Choose'} ${name}">${active ? '✓ Selected' : `Choose ${name}`}</button>
  </article>`;
}

export function openAwakenings(ui, cls = ui.game.jobClass, back = null) {
  const game = ui.game;
  if (!AWAKENINGS[cls]) cls = CLASSES[0].id;
  ui.openModal('Class awakening', body => {
    function draw() {
      const paths = AWAKENINGS[cls], own = cls === game.jobClass;
      const current = own && selectedPath(game), skills = paths[0].skills;
      const follow = skills[amplificationKey(skills)];
      const options = CLASSES.map(c => `<option value="${c.id}"${c.id === cls ? ' selected' : ''}>${escape(c.name)}${c.id === game.jobClass ? ' · You' : ''}</option>`);
      body.innerHTML = `<section class="aw-page">
        <div class="aw-top"><label>Class <select>${options.join('')}</select></label>
          <b>Combat level ${game.skills.combatLevel()}</b></div>
        <p class="aw-note" role="status"></p>
        <p>Each path gives a passive bonus. Use the two skills in order within ${seconds(COMBO_TICKS)} seconds to trigger its finisher. The glowing skill is next.</p>
        <div class="aw-list">${paths.map(p => card(game, p, current)).join('')}</div>
        <div class="aw-extra">
          <div>${skill(game, skills[CLASS_TECHNIQUE_SHORTCUT])} is your class technique. Use it where shown in the sequence. Meet the condition during a finisher to earn both signature effects once.</div>
          <div>${skill(game, follow)} · ${follow === skills.B ? `At level ${follow.unlock}, use your ultimate` : 'Use this skill'} during a finisher to boost both bonuses by ${(ULTIMATE_FACTOR-1)*100}% and refresh them for ${seconds(FINISHER_TICKS)} seconds, once per combo.</div>
        </div>
      </section>`;
      const page = body.firstElementChild, select = page.querySelector('select');
      const note = page.querySelector('.aw-note');
      const picks = [...page.querySelectorAll('[data-pick]')], records = [...page.querySelectorAll('[data-record]')];
      let lastTick, lastReason;
      const refresh = (force = false) => {
        if (!force && lastTick === game.tickCount) return;
        lastTick = game.tickCount;
        const reason = awakeningBlock(game, cls);
        if (lastReason !== reason) {
          lastReason = reason;
          note.textContent = reason || `${CLASS_BY_ID[cls].name} · Switch for free when no skill is readied. Use your class’s combat style for bonuses.`;
          picks.forEach((b, i) => { b.disabled = !!reason || i === current?.path; });
        }
        records.forEach((r, i) => {
          const text = `${game.awakening.combos[i]} combos · ${game.awakening.ultimates[i]} amplified`;
          if (r.textContent !== text) r.textContent = text;
        });
      };
      ui.modal.refreshAwakening = refresh;
      refresh(true);
      select.onchange = () => { cls = select.value; draw(); body.querySelector('select').focus({ preventScroll: true }); };
      page.onclick = event => {
        const btn = event.target.closest('button');
        if (!btn) return;
        if (btn.dataset.preview !== undefined) return preview(game, btn, paths[+btn.dataset.preview]);
        if (!chooseAwakening(game, cls, +btn.dataset.pick)) return refresh(true);
        draw();
        body.querySelector('.aw-chosen .aw-art').focus({ preventScroll: true });
      };
    }
    draw();
  }, { back });
}
