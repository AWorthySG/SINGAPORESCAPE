import { gameNow, setGameTimeout, clearGameTimer } from '../core/loop-controller.js';
import { REACTION_SHORTCUT, STEP_SHORTCUT, shortcutLabel } from '../data/keyboard.js';
import { NPCS } from '../data/npcs.js';
import { inHazard } from '../game/bossmech.js';
import { knownBossMove } from '../game/bosspractice.js';
import { createBattleRecord } from '../game/battleRecord.js';
import { PERFECT_MS, react, reactionCue, reactionStyle } from '../game/battleTiming.js';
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
}

export function openBattleCoach(ui) {
  const g = ui.game, report = g.battleRecord?.latest;
  ui.openModal('Battle coach', body => {
    const box = document.createElement('div');
    box.className = 'battle-coach';
    body.append(box);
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
        <p><b>${block}${guardKey ? ' · ' + guardKey : ''}</b> Tap the gold cue in the last 0.48s before a direct attack. Catch the blow to stagger the attacker. Guard recovers in 3s.</p>
        <p><b>${counter}</b> Tap the same button within 1.8s. Land a direct main-hand hit on that enemy in the next 3s to deal ×${mult} damage.</p>
        <p><b>Interrupt</b> At the end of an interruptible boss cast, the same button breaks the spell without spending SP.</p>
        <p><b>Dodge${stepKey ? ' · ' + stepKey : ''}</b> Step clear of an incoming blow or red marker in the final 0.48s for +15% crit chance for 3s. You must land outside the danger area.</p>
        <p><b>Perfect finish</b> Meet a manual combo’s bonus condition and release its last skill within 2s of the second skill for an extra 3.6s combat bonus.</p>
      </details>`;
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
    replay(box, report);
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
  btn.innerHTML = '<b></b><small></small><i></i>';
  root.append(btn);
  let timer;
  function refresh() {
    if (timer != null) clearGameTimer(timer);
    timer = null;
    const cue = !document.hidden && !keyboardBlocked(ui, g) && reactionCue(g);
    btn.hidden = !cue;
    if (!cue) return;
    const wait = cue.kind !== 'counter' && cue.left > PERFECT_MS;
    const key = shortcutLabel(g.shortcutBindings, REACTION_SHORTCUT);
    btn.dataset.phase = wait ? 'wait' : cue.kind;
    btn.firstChild.textContent = cue.label + (key ? ' · ' + key.replace('Shift+', '⇧') : '');
    btn.children[1].textContent = cue.foe.name;
    btn.lastChild.style.transform = 'scaleX(' + Math.min(1, cue.left / (cue.kind === 'counter' ? 1800 : PERFECT_MS)) + ')';
    btn.setAttribute('aria-disabled', String(wait));
    timer = setGameTimeout(refresh, wait ? Math.max(cue.left - PERFECT_MS, 20) : 65);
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
