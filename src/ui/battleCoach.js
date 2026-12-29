import { gameNow, setGameTimeout, clearGameTimer } from '../core/loop-controller.js';
import { REACTION_SHORTCUT, STEP_SHORTCUT, shortcutChord, shortcutLabel } from '../data/keyboard.js';
import { NPCS } from '../data/npcs.js';
import { ACCOUNT_OWNER_KEY } from '../game/accountsave.js';
import { DRILL_FOES, drillPlan, drillRound } from '../game/reactionDrill.js';
import { inHazard } from '../game/bossmech.js';
import { knownBossMove } from '../game/bosspractice.js';
import { createBattleRecord } from '../game/battleRecord.js';
import { ARMED_COUNTER_MS, COUNTER_MS, DODGE_COUNTER_MS, DODGE_SLOW_TICKS, PARRY_MS, PERFECT_MS,
  react, reactionCue, reactionStyle, reactionWindow } from '../game/battleTiming.js';
import { TICK_MS } from '../config.js';
import { MARK_MS, REACTION_REST_MS, reactionRecipes, reactionStatus } from '../game/elementalReactions.js';
import { handsOn } from '../game/playbalance.js';
import { heroArtSrc, portraitFor } from '../render/sprites.js';
import { cutoutPortrait } from '../render/worldcutout.js';
import { openBossPractice } from './bosspracticeui.js';
import { keyboardBlocked } from './keyboard.js';

const number = n => n.toLocaleString('en-SG');
const seconds = ms => (ms / 1000).toFixed(1) + 's';

function marker(src, symbol, filter) {
  const sprite = document.createElement('span');
  sprite.textContent = symbol;
  if (src) {
    const img = document.createElement('img');
    img.alt = '';
    if (filter) img.style.filter = filter;
    img.onload = () => sprite.replaceChildren(img);
    cutoutPortrait(src, url => { img.src = url; });
  }
  return sprite;
}

// Follow the player across the recorded tiles. A foe outside the eleven
// columns is named in the caption instead of being drawn on a false tile.
function replay(box, { frames, cls }) {
  const board = box.querySelector('.bc-board'), status = box.querySelector('.bc-status');
  const play = box.querySelector('.bc-play'), scrub = box.querySelector('input'), time = box.querySelector('time');
  const life = box.querySelector('progress'), hp = box.querySelector('.bc-hp b');
  const hero = marker(heroArtSrc(cls), '●'), portraits = new Map();
  const cells = Array.from({ length: 77 }, () => board.appendChild(document.createElement('i')));
  const start = frames[0].at, length = frames.at(-1).at - start;
  let pos = length, frame = null, run;
  scrub.max = String(length);
  if (!length) { play.disabled = true; scrub.disabled = true; }
  function draw() {
    time.textContent = '−' + seconds(length - pos);
    scrub.value = String(pos);
    const at = start + pos;
    const i = frames.findLastIndex(f => f.at <= at);
    const next = frames[Math.max(i, 0)];
    if (next === frame) return;
    frame = next;
    const foe = frame.foe;
    for (let j = 0; j < cells.length; j++) {
      const x = frame.x - 5 + j % 11, y = frame.y - 3 + Math.floor(j / 11);
      const red = frame.danger.some(h => inHazard(h, x, y));
      const green = !red && frame.danger.some(h => h.safe && inHazard(h.safe, x, y));
      cells[j].className = red ? 'bc-danger' : green ? 'bc-safe' : '';
      cells[j].replaceChildren();
      if (foe && foe.x === x && foe.y === y) {
        if (!portraits.has(foe.id)) {
          const def = NPCS[foe.id], art = def && portraitFor(foe.id, def);
          portraits.set(foe.id, marker(art?.src, '◆', art?.tint));
        }
        cells[j].append(portraits.get(foe.id));
      }
      if (j === 38) cells[j].append(hero);
    }
    life.max = frame.hpMax;
    life.value = Math.max(0, frame.hp);
    hp.textContent = number(Math.max(0, frame.hp)) + ' / ' + number(frame.hpMax) + ' HP';
    const recent = frames.slice(0, i + 1).reverse().find(f => frame.at - f.at < 600 && (f.taken || f.dealt));
    status.textContent = recent?.hit ? recent.hit.from + ' · ' + recent.hit.move + ' · −' + number(recent.taken) + ' HP' :
      recent?.dealt ? number(recent.dealt) + ' damage dealt' : foe?.name || 'Moving through the island';
  }
  function pause() {
    if (run != null) clearGameTimer(run);
    run = null;
    play.textContent = pos >= length ? 'Replay' : 'Play';
  }
  play.onclick = () => {
    if (run != null) return pause();
    if (pos >= length) pos = 0;
    const launch = gameNow() - pos;
    play.textContent = 'Pause';
    const step = () => {
      if (!box.isConnected) return;
      pos = Math.min(length, Math.max(0, gameNow() - launch));
      draw();
      if (pos >= length) pause();
      else run = setGameTimeout(step, 75);
    };
    step();
  };
  scrub.oninput = () => { pos = Number(scrub.value); pause(); draw(); };
  draw();
  return pause;
}

function elementalGuide(g) {
  const mark = reactionStatus(g, g.player.target);
  const group = rounds => reactionRecipes(g.jobClass, rounds).map(({ name, pair, effect }) =>
    `<p><b>${pair.join(' + ')} · ${name}</b><br>${effect}</p>`).join('');
  return `<details><summary>Elemental reactions · Spells &amp; rounds</summary>
    ${mark ? `<p><b>${mark.name}</b> · ${mark.source ? 'Marked' : 'Recovering'} when you opened the coach, ${seconds(mark.until - g.playMs)} left.</p>` : ''}
    <p>Land both attacks on the same foe within ${seconds(MARK_MS)}, in either order. Repeating the first refreshes its mark. The finishing hit sets the bonus damage. The foe needs ${seconds(REACTION_REST_MS)} to take a new mark after a reaction.</p>
    <p><b>Spell pairs</b> · Choose a spell manually in Combat and switch after it lands. Chaos supplies lightning in an elemental spellbook.</p>
    ${group(false)}
    <p><b>Round pairs</b> · Switch your loaded rounds in the Bag. Each volley uses the first round that hit, even when the round’s own special effect didn’t trigger.</p>
    ${group(true)}
  </details>`;
}

export function openBattleCoach(ui) {
  const g = ui.game, report = g.battleRecord?.latest;
  ui.openModal('Battle coach', body => {
    const box = document.createElement('div');
    box.className = 'battle-coach';
    body.replaceChildren(box);
    const [block, counter, mult] = reactionStyle(g);
    const guardKey = shortcutLabel(g.shortcutBindings, REACTION_SHORTCUT);
    const stepKey = shortcutLabel(g.shortcutBindings, STEP_SHORTCUT);
    box.innerHTML = (report ? `<h3></h3><p class="bc-final"></p>
      <dl><div><dt>Fight time</dt><dd>${seconds(report.duration)}</dd></div>
        <div><dt>Dealt</dt><dd>${number(report.dealt)}</dd></div>
        <div><dt>Taken</dt><dd>${number(report.taken)}</dd></div></dl>
      <div class="bc-replay">
        <div class="bc-hp"><progress aria-label="Health" value="0"></progress><b></b></div>
        <div class="bc-board" aria-hidden="true"></div>
        <div class="bc-status"></div>
        <div class="bc-controls"><button class="bc-play" type="button">Replay</button><input aria-label="Seconds before defeat" type="range" min="0" step="1"><time></time></div>
      </div>
      <p class="bc-note">Final ${seconds(report.frames.at(-1).at - report.frames[0].at)} · Red marks danger. Green is safe. The camera follows you in the centre.</p>
      <h4>Try this next time</h4><ul></ul>
      <button type="button" class="bc-practise" hidden>Practise this boss</button>` :
      '<p>After a defeat in the world, return here to replay your last ten seconds. Each fight includes hits less than ten seconds apart. Your latest replay stays on this device until you reload.</p>') +
      `<details ${report ? '' : 'open'}><summary>Manual timing guide</summary>
        <p><b>${block}${guardKey ? ' · ' + guardKey : ''}</b> Tap the gold bar in the last ${PARRY_MS / 1000}s before a direct attack to block the hit and stagger the attacker. Guard recovers in 3s.</p>
        <p><b>${counter}</b> Tap again on green within ${seconds(COUNTER_MS)}. Land a direct main-hand hit on that enemy in the next ${seconds(ARMED_COUNTER_MS)} to deal ${mult}× damage.</p>
        <p><b>Interrupt</b> In the final ${PERFECT_MS / 1000}s of an interruptible boss cast, the same button breaks the spell without spending SP.</p>
        <p><b>Dodge${stepKey ? ' · ' + stepKey : ''}</b> Step clear of an incoming blow or red marker in the final ${PERFECT_MS / 1000}s for +15% crit chance for 3s. You must land outside the danger area.</p>
        <p><b>Last-second dodge</b> Start that step in the final ${DODGE_COUNTER_MS} ms and get clear before impact. The attacker slows for ${seconds(DODGE_SLOW_TICKS * TICK_MS)}. Tap ${counter} within ${seconds(COUNTER_MS)} to fight back.</p>
        <p><b>Perfect finish</b> Meet a class combo’s bonus condition and release its last skill within 2s of the second skill for an extra 3.6s combat bonus.</p>
      </details>${elementalGuide(g)}`;
    const drill = document.createElement('button');
    drill.type = 'button';
    drill.className = 'bc-start';
    drill.innerHTML = '<span>Practise reactions<small>6 rounds · Guided or shuffle</small></span>';
    const art = portraitFor('macaque_alpha', NPCS.macaque_alpha);
    drill.prepend(marker(art?.src, '◆', art?.tint));
    drill.onclick = () => openReactionDrill(ui);
    box.prepend(drill);
    if (!report) return;
    const { lastHit, bossId } = report;
    box.querySelector('h3').textContent = 'Defeated by ' + lastHit.from;
    box.querySelector('.bc-final').textContent = lastHit.move + ' · ' + number(lastHit.damage) + ' damage on the final hit';
    for (const text of report.tips) box.querySelector('ul').appendChild(document.createElement('li')).textContent = text;
    if (knownBossMove(bossId)?.hazards?.length) {
      const btn = box.querySelector('.bc-practise');
      btn.hidden = false;
      btn.onclick = () => { ui.closeModal(); openBossPractice(ui, bossId); };
    }
    ui.modal.leaveArena = replay(box, report);
  });
}

export function installBattleCoach(ui) {
  const g = ui.game, root = document.getElementById('game-root');
  if (!root || g.battleRecord) return;
  g.battleRecord = createBattleRecord(g);
  const prior = ui.noticeAct;
  ui.noticeAct = action => action === 'review-battle' ? openBattleCoach(ui) : prior?.call(ui, action);
  g.bus.on('battleReport', () => {
    ui.lane?.push({ kind: 'note', key: 'battle-report', priority: 3, ttl: 20000,
      html: '<b>Last fight</b> <button type="button" class="nl-act" data-act="review-battle">Review defeat</button>' });
  });
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'battle-react';
  btn.hidden = true;
  btn.innerHTML = '<b></b><span class="bc-time" aria-hidden="true"></span><small></small><span class="bc-track" aria-hidden="true"><i></i></span>';
  const [action, clock, target, track] = btn.children;
  action.setAttribute('aria-live', 'polite');
  root.append(btn);
  // Keep the response beside the selected foe on a wide screen. The incoming
  // blow may come from a different foe. Keep its own name and input binding.
  // Touch players retain the thumb target, even without a selected enemy.
  const wide = window.matchMedia('(min-width: 1024px) and (min-height: 601px) and (hover: hover) and (pointer: fine)');
  const bar = ui.el?.bossBar;
  ui.placeReaction = () => {
    const host = wide.matches && bar && !bar.classList.contains('hidden') ? bar : root;
    if (btn.parentNode !== host) host.append(btn);
  };
  wide.addEventListener('change', ui.placeReaction);
  ui.placeReaction();
  let timer;
  function refresh() {
    if (timer != null) clearGameTimer(timer);
    timer = null;
    const cue = !document.hidden && !keyboardBlocked(ui, g) && reactionCue(g);
    if (btn.hidden === !!cue) {
      btn.hidden = !cue;
      root.classList.toggle('reacting', !!cue);
    }
    if (!cue) return;
    const duration = reactionWindow(cue.kind);
    const wait = cue.left > duration;
    const key = shortcutLabel(g.shortcutBindings, REACTION_SHORTCUT);
    const phase = wait ? 'wait' : cue.kind;
    if (btn.dataset.phase !== phase) btn.dataset.phase = phase;
    const label = cue.label + (key && !ui.phoneField?.active ? ' · ' + key.replace('Shift+', '⇧') : '');
    if (action.textContent !== label) action.textContent = label;
    clock.textContent = wait ? 'Wait' : (Math.ceil(cue.left / 10) / 100).toFixed(2) + 's';
    const from = (cue.kind === 'counter' ? reactionStyle(g)[2] + '× · ' : '') + cue.foe.name;
    if (target.textContent !== from) target.textContent = from;
    track.firstChild.style.transform = 'scaleX(' + Math.max(0, Math.min(1, cue.left / duration)) + ')';
    btn.setAttribute('aria-disabled', String(wait));
    timer = setGameTimeout(refresh, wait ? Math.max(cue.left - duration, 16) : 40);
  }
  ui.timedResponse = () => {
    if (!document.hidden && !keyboardBlocked(ui, g) && react(g)) {
      handsOn(g);
      ui.haptics?.play('press');
      refresh();
    }
  };
  btn.onpointerdown = e => { if (e.button === 0) { e.preventDefault(); ui.timedResponse(); } };
  btn.onclick = e => { if (e.detail === 0) ui.timedResponse(); };
  g.bus.on('reaction', refresh);
  g.bus.on('tick', refresh);
}

// Only completed sets count. Keep scores local and separate for each
// signed-in player, with a session fallback if private storage is blocked.
const drillScores = new Map();
function drillBest(mode, score) {
  let key = 'singaporescape:reaction-drill:' + mode + ':';
  try { key += localStorage.getItem(ACCOUNT_OWNER_KEY) || 'guest'; } catch { /* session only */ }
  let best = drillScores.get(key) || 0;
  try {
    const saved = Number(localStorage.getItem(key));
    if (Number.isInteger(saved) && saved <= 6) best = Math.max(best, saved);
  } catch { /* session only */ }
  if (score > best) {
    drillScores.set(key, score);
    try { localStorage.setItem(key, String(score)); } catch { /* session only */ }
  }
  return best;
}

function openReactionDrill(ui) {
  const g = ui.game, cls = g.jobClass, mode = g.combatMode();
  const [guard, counter] = reactionStyle(g);
  const keys = [REACTION_SHORTCUT, STEP_SHORTCUT].map(k => shortcutLabel(g.shortcutBindings, k));
  ui.openModal('Reaction drills', body => {
    const modal = ui.modal, events = new AbortController();
    const box = document.createElement('section');
    box.className = 'battle-coach bc-drill';
    box.innerHTML = `<div class="bc-modes"><button type="button">Guided</button><button type="button">Shuffle</button></div>
      <div class="bc-score"><b></b><span></span><small></small></div>
      <div class="bc-ring">
        <b></b>
        <div class="bc-stage" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
        <strong role="status"></strong><div class="bc-track"><i></i></div>
      </div>
      <div class="bc-input"><button type="button"><b></b><small></small></button>
        <button type="button"><b>Dodge</b><small></small></button></div>
      <button type="button" class="bc-next"></button>
      <p class="bc-tip" aria-live="polite"></p>
      <p class="bc-note">Practice only · No rewards or supplies used. Best scores stay on this device.</p>`;
    body.replaceChildren(box);
    const find = s => box.querySelector(s);
    const modes = [...find('.bc-modes').children], controls = [...find('.bc-input').children];
    const name = find('.bc-ring b'), stage = find('.bc-stage'), cue = find('.bc-ring strong');
    const bar = find('.bc-track i'), tip = find('.bc-tip'), next = find('.bc-next');
    const [round, tally, record] = find('.bc-score').children;
    const hero = marker(heroArtSrc(cls), '●');
    const foes = {};
    for (const [kind, id] of Object.entries(DRILL_FOES)) {
      const art = portraitFor(id, NPCS[id]);
      foes[kind] = marker(art?.src, '◆', art?.tint);
    }
    hero.className = 'bc-hero';
    stage.append(hero);
    const labels = { guard, counter, dodge: 'Dodge', interrupt: 'Interrupt' };
    const hints = {
      guard: 'Tap ' + guard + ' on gold. After impact, tap the same button on green for ' + counter + '.',
      dodge: 'Tap Dodge as gold appears. Your two-tile step needs time to get out of red.',
      interrupt: 'Tap Interrupt on gold to break Tidal Coil before the cast ends.',
    };
    const attacks = { guard: 'Close strike', dodge: 'Red ground marker', interrupt: 'Tidal Coil' };
    let shuffle, plan, index, score, active, pausedAt, timer, advance, start, lastPhase;
    function stageFoe(kind) {
      const foe = foes[kind];
      for (const node of Object.values(foes)) node.remove();
      name.textContent = NPCS[DRILL_FOES[kind]].name + ' · ' + attacks[kind];
      stage.dataset.kind = kind;
      stage.children[kind === 'guard' ? 3 : 5].append(foe);
      hero.style.transform = 'translateX(200%)';
      controls[0].firstChild.textContent = kind === 'interrupt' ? labels.interrupt : guard;
    }
    function showScore() {
      round.textContent = 'Round ' + (index + 1) + '/' + plan.length;
      tally.textContent = score + ' clean';
      record.textContent = 'Best ' + drillBest(shuffle) + '/' + plan.length;
    }
    function prepare(mixed) {
      shuffle = mixed;
      index = score = 0;
      plan = drillPlan(shuffle);
      modes.forEach((button, i) => button.setAttribute('aria-pressed', String(!!i === mixed)));
      showScore();
      stageFoe(plan[0].kind);
      box.dataset.phase = 'ready';
      cue.textContent = 'Wait for gold · ' + guard + ' ' + PARRY_MS + ' ms · Dodge / Interrupt ' + PERFECT_MS + ' ms';
      bar.style.transform = 'scaleX(1)';
      next.textContent = 'Start practice';
      tip.textContent = (shuffle ? 'Random order and timing. Read the attack. ' : 'Six rounds with hints. ') +
        'Use ' + guard + ' for a strike, Interrupt for a cast and Dodge for red tiles. Tap again on green to counter.';
    }
    function result(state) {
      active = false;
      controls.forEach(btn => { btn.disabled = true; });
      const kind = plan[index].kind;
      if (state.success) score++;
      const last = index + 1 === plan.length;
      const newBest = last && score > drillBest(shuffle, score);
      showScore();
      box.dataset.phase = state.success ? 'won' : 'lost';
      bar.style.transform = 'scaleX(1)';
      const feedback = {
        early: ['Too soon', 'Wait for gold. The first tap counts.'],
        late: ['Time up', hints[kind]],
        wrong: ['Wrong move', hints[kind]],
        inDanger: ['Still in red', 'You stepped too late to clear both tiles. Tap closer to the start of gold.'],
        missedCounter: ['Guarded · No counter', 'After impact you have ' + seconds(COUNTER_MS) + ' to tap ' + counter + ' on green.'],
        clear: state.ms >= PERFECT_MS - DODGE_COUNTER_MS
          ? ['Last-second dodge', 'In combat you earn +15% crit chance for 3s and slow the attacker. Tap ' + counter + ' to counter.']
          : ['Perfect dodge', 'In combat this grants +15% crit chance for 3s. Start in the last ' + DODGE_COUNTER_MS + ' ms to also slow the attacker and open a counter.'],
        broken: ['Cast broken', 'You interrupted Tidal Coil without spending SP.'],
        countered: [counter + ' · 100 → ' + state.damage, 'In combat, land your next direct main-hand hit on the same foe within ' + seconds(ARMED_COUNTER_MS) + '.'],
      };
      const [title, advice] = feedback[state.reason];
      cue.textContent = title + (state.success ? ' · ' + state.ms + ' ms' : '');
      tip.textContent = (last ? (newBest ? 'New personal best! ' : 'Set complete. ') + score + '/6 clean. ' : '') + advice;
      next.textContent = last ? 'Play again' : 'Next round';
      find('.bc-modes').hidden = !last;
      next.focus({ preventScroll: true });
    }
    function paint(state) {
      if (state.x != null) hero.style.transform = 'translateX(' + (state.x * 100) + '%)';
      if (state.phase === 'result') return result(state);
      bar.style.transform = 'scaleX(' + state.progress + ')';
      const phase = state.phase;
      if (phase === lastPhase) return;
      lastPhase = box.dataset.phase = phase;
      const kind = plan[index].kind;
      if (phase === 'counter') {
        controls[0].firstChild.textContent = counter;
        tip.textContent = 'Tap ' + counter + ' within ' + seconds(COUNTER_MS) + ' to arm the next hit.';
      }
      cue.textContent = phase === 'wait' ? 'Wait for gold' : phase === 'committed' ?
        (kind === 'guard' ? 'Guard ready · Wait for green' : 'Stepping clear…') : labels[phase] + ' now';
    }
    function cancel() {
      if (timer != null) clearGameTimer(timer);
      timer = null;
    }
    function update(input) {
      cancel();
      if (!active || pausedAt != null || ui.modal !== modal || !box.isConnected) return;
      paint(advance(gameNow() - start, input));
      if (active) timer = setGameTimeout(() => update(), 20);
    }
    function pause() {
      if (!active || pausedAt != null) return;
      pausedAt = gameNow();
      cancel();
      controls.forEach(btn => { btn.disabled = true; });
      box.dataset.phase = 'paused';
      cue.textContent = 'Paused';
      next.textContent = 'Resume';
    }
    function play() {
      if (ui.modal !== modal || document.hidden) return;
      if (active && pausedAt == null) return pause();
      if (pausedAt != null) {
        start += gameNow() - pausedAt;
        pausedAt = null;
      } else {
        if (advance && ++index >= plan.length) prepare(shuffle);
        const data = plan[index];
        showScore();
        stageFoe(data.kind);
        tip.textContent = shuffle ? 'Watch the attack. Each round counts once.' : hints[data.kind];
        advance = drillRound(data, cls, mode);
        start = gameNow();
      }
      active = true;
      lastPhase = null;
      next.textContent = 'Pause';
      controls.forEach(btn => { btn.disabled = false; });
      find('.bc-modes').hidden = true;
      body.scrollTop = 0;
      update();
    }
    next.onclick = play;
    modes.forEach((btn, i) => { btn.onclick = () => { advance = null; prepare(!!i); }; });
    function input(i) {
      if (!active || pausedAt != null || ui.modal !== modal || keyboardBlocked(ui, g, true)) return;
      update(i ? 'step' : 'react');
    }
    controls.forEach((btn, i) => {
      btn.disabled = true;
      btn.lastChild.textContent = keys[i];
      btn.onpointerdown = e => { if (e.button === 0) { e.preventDefault(); input(i); } };
      btn.onclick = e => { if (e.detail === 0) input(i); };
    });
    document.addEventListener('keydown', e => {
      if (!active || pausedAt != null || e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey ||
          e.isComposing || e.target?.closest?.('input,textarea,select,[contenteditable]')) return;
      const key = shortcutChord(e), i = keys.indexOf(key);
      if (!key || i < 0 || keyboardBlocked(ui, g, true)) return;
      e.preventDefault();
      if (!e.repeat) input(i);
    }, { signal: events.signal, capture: true });
    document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); }, { signal: events.signal });
    window.addEventListener('blur', pause, { signal: events.signal });
    modal.leaveArena = () => { active = false; cancel(); events.abort(); };
    prepare(false);
  }, { back: () => openBattleCoach(ui), backLabel: 'Battle coach' });
}
