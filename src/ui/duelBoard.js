// One board for sparring and friend duels. Its only outbound combat data
// is the player's choice. Only completed rounds appear in the replay.
import { legal, MAX_CHARGE, MAX_HP, MAX_ROUNDS, moveKeysFor, PROFILES } from '../arena/rules.js';
import { vehiclePassive } from '../data/abilities.js';
import { hasCab } from '../render/vehicleRide.js';
import { CLASS_BY_ID } from '../data/classes.js';
import { abilityIconHTML, skillIconSVG } from '../render/icons.js';
import { arenaPlayback } from '../render/skills/arenaFx.js';
import { HeroStage, heroReady, swingActor } from './title.js';
import { duelSkill } from './duelSkills.js';
import { motionReduced, setAttr, setHidden, setText } from './uifx.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[c]);
const ranges = ['', 'Close', 'Mid', 'Far'];
const steps = ['Approach', 'Hold', 'Retreat'];
const skill = (fighter, key) => duelSkill(fighter.cls, key);
const nameOf = (fighter, key) => skill(fighter, key).name;
const artwork = (fighter, key, size) => key === 'G'
  ? skillIconSVG('defence', size) : abilityIconHTML(skill(fighter, key).id, size);
const rule = (fighter, key) => PROFILES[fighter.cls][key].text;
const readiness = turns => turns ? `Ready in ${turns} round${turns === 1 ? '' : 's'}` : 'Ready';
const pips = Array.from({ length: MAX_CHARGE }, (_, i) => i + 1);
const ease = t => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, t)))) / 2;

// The same animated weapon rigs as the class picker. Fighters step from
// their last range to the contact range, then separate if a hit moved them.
function stageAt(canvas, pair, range) {
  const still = motionReduced() || !!canvas.closest('.low-fx');
  const actors = pair.map(({ cls }, i) => ({
    classId: cls, fx: i ? -1 : 1, phase: i * 701, attackMs: 540,
    gait: { phase: 0, move: 0, run: false }, rideSize: 35,
    padding: hasCab(cls) ? 16 : cls === 'delivery_rider' ? 6 : 0,
  }));
  // Leave room for the body of each vehicle at every range. The attack
  // closes the remaining gap, with the bumper or bag doing the last part.
  const extra = actors[0].padding + actors[1].padding;
  const spacing = range => 16 * range + extra / 2;
  const overlay = canvas.nextElementSibling;
  let resting = range, play = null;
  const duration = 1100;
  // Composite in rig coordinates with the same pixel density and ground
  // anchor as HeroStage. All fighters stay on that stage throughout combat.
  function overlayFrame(w, h, scale, now, age) {
    const ctx = overlay.getContext('2d');
    if (!ctx) return;
    if (overlay.width !== canvas.width || overlay.height !== canvas.height) {
      overlay.width = canvas.width;
      overlay.height = canvas.height;
    }
    const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (age >= duration) return;
    ctx.translate(w / 2, h * .87);
    ctx.scale(scale, scale);
    for (const [i, actor] of actors.entries()) {
      actor.playback?.draw?.(ctx, now, actor.x, actors[1 - i].x, actor.fx);
    }
  }

  const stage = new HeroStage(canvas, (w, h, now) => {
    const scale = Math.min(w / (174 + extra), h / 63, 2.35);
    if (play) {
      // Let the rigs load before starting either half of the exchange.
      // This is a presentation clock, independent of the server deadline.
      if (play.start == null && actors.every(a => heroReady(a.classId))) play.start = now;
      const age = play.start == null ? 0 : now - play.start;
      const gap = play.from + (play.contact - play.from) * ease(age / 210)
        + (resting - play.contact) * ease((age - 800) / 280);
      // Close to weapon reach for the contact, then return to the actual
      // range. Divide the distance when both fighters step in to strike.
      const travel = Math.max(0, 32 * gap - 34) * ease((age - 160) / 215)
        * (1 - ease((age - 575) / 255)) / Math.max(1, play.closing);
      for (const [i, actor] of actors.entries()) {
        const motion = play.moves[i];
        const x = actor.fx * ((motion.close ? travel : 0) - spacing(gap));
        const stride = Math.abs(x - (actor.x ?? x));
        actor.gait.phase += stride / 10;
        actor.gait.move = Math.min(1, stride / 2.5);
        actor.x = x;
        if (!play.swung && age >= 165) swingActor(actor, now, motion);
      }
      play.swung = age >= 165;
      overlayFrame(w, h, scale, now, age);
      if (age >= duration) {
        play = null;
        for (const a of actors) {
          a.gait.move = 0;
          a.attackAt = a.swingWant = a.playback = null;
        }
      }
    }
    return actors.map(actor => ({
      actor, x: w / 2 + scale * (play ? actor.x : -actor.fx * spacing(resting)), y: h * .87, scale,
    }));
  }, { fps: 30, still });
  return {
    reveal(entry, sides, after) {
      if (!still) {
        const moves = actors.map((actor, i) => {
          const { move, damage } = sides[i];
          const ab = duelSkill(actor.classId, move);
          actor.attackAt = actor.swingWant = actor.playback = null;
          actor.x = -actor.fx * spacing(resting);
          const strike = damage + sides[1 - i].blocked > 0;
          // Ram or swing up to the rival's near edge. The vehicle supplies
          // the contact itself, so no second floating weapon is needed.
          if (strike && vehiclePassive(actor.classId)) {
            actor.rideAim = { dx: 19 + actor.padding, dy: 0 };
            return { id: ab.id, close: true, strike: true };
          }
          return arenaPlayback(actor.classId, ab, move, strike);
        });
        play = { from: resting, contact: entry.range, moves, closing: moves.filter(m => m.close).length };
      }
      resting = after;
      if (still) stage.draw(performance.now());
    },
    stop() {
      stage.stop();
      if (play) overlay.width = canvas.width;
    },
  };
}

function fighterHTML(f, user, mine) {
  const p = PROFILES[f.cls];
  const effects = [f.mark, f.root && 'Rooted', f.burn && `Burn ${f.burn}`, f.expose && `Exposed +${f.expose}`].filter(Boolean);
  const charge = pips.map(n => `<i${n <= f.charge ? ' class="lit"' : ''}></i>`).join('');
  return `<section class="du-side">
    <div class="du-name"><b>${mine ? 'You' : esc(user)}</b><strong>${f.hp} HP</strong></div>
    <div class="du-hp" aria-hidden="true"><i style="width:${100 * f.hp / MAX_HP}%"></i></div>
    <div class="du-class">${esc(CLASS_BY_ID[f.cls].name)}</div>
    <div class="du-meter"><span>${esc(p.resource)} ${f.charge}</span><span aria-hidden="true">${charge}</span></div>
    ${effects.length ? `<div class="du-effects">${effects.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
  </section>`;
}

function moveHTML(f, key) {
  return `<button type="button" class="du-move" data-move="${key}" aria-pressed="false">
    ${artwork(f, key, 35)}<span>${esc(nameOf(f, key))}</span><small hidden></small>
  </button>`;
}

function scoutHTML(f, i) {
  const p = PROFILES[f.cls];
  const passive = vehiclePassive(f.cls);
  return `<div><h4>${i ? 'Opponent' : 'You'} · ${esc(CLASS_BY_ID[f.cls].name)}</h4>
    <p><b>${esc(p.role)}</b> · ${esc(p.plan)}</p>
    <p><b>Counterplay</b> · ${esc(p.counter)}</p>
    ${passive ? `<p class="du-scout"><b>${esc(passive.name)} · Passive</b><br>${esc(p.B.text)}</p>` : ''}
    ${moveKeysFor(f.cls).map(k => `<p class="du-scout"><b>${esc(nameOf(f, k))}</b>
      <span data-scout="${i}${k}"></span><br>${esc(rule(f, k))}</p>`).join('')}</div>`;
}

function resolutionHTML(f, side, full) {
  const numbers = [`${side.damage} dealt`, side.blocked && `${side.blocked} blocked`,
    side.healed && `${side.healed} healed`, side.burn && `${side.burn} burn`, side.recoil && `${side.recoil} recoil`];
  const name = nameOf(f, side.move);
  const prefix = full ? steps[side.step + 1] + ' · ' : artwork(f, side.move, 24);
  return `<div><b>${prefix}${esc(name)}</b>
    <span>${numbers.filter(Boolean).join(' · ')}</span>${side.label ? `<em>${esc(side.label)}</em>` : ''}</div>`;
}

function verdict(room) {
  const { winner } = room.state;
  const result = winner === -1 || winner == null ? 'Draw' : winner === room.seat ? 'Victory' : 'Defeat';
  const reason = room.reason === 'timeout' ? 'Time expired' : room.reason === 'forfeit' ? 'Forfeit' : '';
  return [result, reason].filter(Boolean).join(' · ');
}

export function createDuelBoard(container, { onPlay, onLeave, onAgain }) {
  const root = container.ownerDocument.createElement('section');
  root.className = 'du-board';
  root.setAttribute('aria-label', 'Arena duel');
  root.innerHTML = `
    <div class="du-field">
      <div class="du-strip"><b class="du-round"></b><span class="du-signal" role="status"></span><time role="timer"></time></div>
      <div class="du-pair du-players"></div>
      <div class="du-stage" aria-hidden="true">
        <canvas></canvas><canvas class="du-vehicles"></canvas>
        <div class="du-changes"></div>
      </div>
      <div class="du-range"></div>
      <div class="du-pair du-exchange" aria-live="polite" aria-atomic="true"></div>
    </div>
    <div class="du-actions">
      <div class="du-form">
        <div class="du-steps" role="group" aria-label="Footwork">${steps.map((step, i) =>
          `<button type="button" data-step="${i - 1}" aria-pressed="false">${step}${i === 1 ? ' +2 block' : ''}</button>`).join('')}</div>
        <div class="du-moves" role="group" aria-label="Choose a skill"></div>
        <div class="du-preview" aria-live="polite"></div>
      </div>
      <div class="du-buttons">
        <button type="button" class="du-leave"></button>
        <button type="button" class="du-confirm"></button>
      </div>
    </div>
    <div class="du-info">
      <details><summary>Match-up</summary><div class="du-guide"></div></details>
      <details class="du-history"><summary>Round log</summary><ol reversed></ol></details>
    </div>`;
  container.appendChild(root);
  const find = selector => root.querySelector(selector);
  const signal = find('.du-signal'), timer = find('time'), confirm = find('.du-confirm');
  const leave = find('.du-leave'), stepsRow = find('.du-steps'), grid = find('.du-moves');
  const stepButtons = [...stepsRow.querySelectorAll('button')];
  let room, stage, pair, seats, move = 'Z', step = 0, deadline, timerID, expired = false;
  const over = () => room.phase === 'ended';
  const waiting = () => room.locked[room.seat] || room.sending || expired;

  function start() {
    const [me] = pair;
    grid.innerHTML = moveKeysFor(me.cls).map(key => moveHTML(me, key)).join('');
    find('.du-guide').innerHTML = `<div class="du-help"><h4>How to play</h4>
      <p>Choose a step and a skill. Both fighters reveal together. Each approach closes one range and each retreat opens one. Holding adds 2 block. All skills work at every range.</p>
      <p>Pierce reduces the amount blocked. Guard stops new burns, exposure, roots and drains. Burn deals damage next round. Exposure increases the next round’s direct hit. Roots stop your next step.</p>
      <p>The numbers on unavailable skills show how many rounds until they return. After ${MAX_ROUNDS} rounds, the fighter with more life wins.</p></div>
      ${pair.map(scoutHTML).join('')}`;
    stage?.stop();
    stage = stageAt(find('canvas'), pair, room.state.range);
  }

  function turn(entry) {
    const { state, users } = room;
    const total = Math.min(state.round, MAX_ROUNDS);
    setText(find('.du-round'), over() ? verdict(room) : `Round ${total}/${MAX_ROUNDS}`);
    setText(find('.du-range'), `${ranges[state.range]} range`);
    find('.du-players').innerHTML = pair.map((f, i) => fighterHTML(f, users[seats[i]], !i)).join('');
    for (const marker of root.querySelectorAll('[data-scout]')) {
      const [seat, key] = marker.dataset.scout;
      const cd = pair[seat].cd[key];
      marker.hidden = over();
      marker.classList.toggle('cooling', !!cd);
      setText(marker, readiness(cd));
    }
    const sides = row => seats.map(s => row.sides[s]);
    find('.du-exchange').innerHTML = entry
      ? sides(entry).map((side, i) => resolutionHTML(pair[i], side, false)).join('')
      : pair.map(f => `<div><b>${esc(PROFILES[f.cls].role)}</b><q>${esc(PROFILES[f.cls].line)}</q></div>`).join('');
    find('.du-history').hidden = !entry;
    find('.du-history ol').innerHTML = [...state.log].reverse().map(row =>
      `<li><strong>Round ${row.round} · ${ranges[row.range]} range</strong><div class="du-pair">
        ${sides(row).map((side, i) => resolutionHTML(pair[i], side, true)).join('')}</div></li>`).join('');
    // A reconnected player can have a sealed choice on the server. Avoid
    // presenting the default choice as the move they already locked in.
    find('.du-form').hidden = over() || room.locked[room.seat];
    setText(leave, over() ? 'Back to Arena' : room.practice ? 'Exit' : 'Forfeit');
    if (over()) {
      confirm.hidden = !room.practice;
      confirm.disabled = false;
      setText(confirm, 'Spar again');
    } else {
      confirm.hidden = false;
      for (const button of grid.children) {
        const key = button.dataset.move;
        const cd = pair[0].cd[key] || 0;
        const badge = button.querySelector('small');
        badge.hidden = !cd;
        setText(badge, cd);
        button.setAttribute('aria-label', [nameOf(pair[0], key), cd ? readiness(cd) : rule(pair[0], key)].join('. '));
      }
    }
  }

  function controls() {
    if (over()) {
      setText(signal, room.practice ? 'Practice' : 'Friendly');
      return;
    }
    const me = pair[0], locked = room.locked[room.seat];
    const status = expired ? 'Time up' : room.sending ? 'Sending…' : locked ? 'Locked in'
      : room.locked[1 - room.seat] ? 'Opponent ready' : room.practice ? 'Practice' : 'Your choice';
    setText(signal, status);
    for (const button of stepButtons) {
      const n = Number(button.dataset.step);
      button.disabled = waiting() || (me.root && n !== 0);
      setAttr(button, 'aria-pressed', n === step);
    }
    for (const button of grid.children) {
      const key = button.dataset.move;
      button.disabled = waiting() || !legal(room.state, room.seat, { move: key, step });
      setAttr(button, 'aria-pressed', key === move);
    }
    const footwork = me.root ? 'Rooted · hold for +2 block' : step ? steps[step + 1] : 'Hold · +2 block';
    const ab = skill(me, move);
    const preview = find('.du-preview');
    if (preview.dataset.choice !== me.cls + move + footwork) {
      preview.dataset.choice = me.cls + move + footwork;
      preview.innerHTML = `<b>${move === 'B' ? 'Ultimate · ' : ''}${esc(ab.name)} · ${footwork}</b><span>${esc(rule(me, move))}</span>`;
    }
    confirm.disabled = waiting() || !legal(room.state, room.seat, { move, step });
    setText(confirm, locked ? 'Waiting for reveal…' : room.sending ? 'Locking in…' : expired ? 'Time up' : 'Lock in move');
  }

  // Deadline belongs to the server. A suspended game or a different client
  // clock must not buy extra time or cut the turn short.
  function clock() {
    const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    setText(timer, left + 's');
    timer.classList.toggle('urgent', left <= 5);
    if (!left && !expired) { expired = true; controls(); }
  }

  function update(next) {
    const previous = room;
    room = next;
    seats = [room.seat, 1 - room.seat];
    pair = seats.map(s => room.state.fighters[s]);
    const entry = room.state.log.at(-1);
    const fresh = !previous || previous.code !== room.code || room.state.round < previous.state.round
      || (previous.phase === 'ended' && !over()) || previous.seat !== room.seat;
    if (fresh) start();
    const changed = fresh || previous.state.round !== room.state.round || previous.phase !== room.phase;
    if (changed) {
      move = 'Z'; step = 0;
      turn(entry);
      const changes = find('.du-changes');
      changes.innerHTML = '';
      if (!fresh && entry && entry.round !== previous.state.log.at(-1)?.round) {
        stage.reveal(entry, seats.map(i => entry.sides[i]), room.state.range);
        changes.innerHTML = seats.map((s, i) => {
          const diff = pair[i].hp - previous.state.fighters[s].hp;
          return `<b class="${diff >= 0 ? 'saved' : 'hit'}">${diff > 0 ? '+' : ''}${diff} HP</b>`;
        }).join('');
      }
    }
    if (changed || room.now !== previous.now || room.deadline !== previous.deadline) {
      deadline = over() || room.deadline == null ? null : Date.now() + (room.deadline - room.now);
    }
    setHidden(timer, deadline == null);
    expired = false;
    if (deadline != null) {
      clock();
      timerID ??= setInterval(clock, 250);
    } else if (timerID != null) {
      clearInterval(timerID);
      timerID = null;
    }
    controls();
  }

  root.addEventListener('click', event => {
    const btn = event.target.closest('button');
    if (!btn || btn.disabled || !room) return;
    if (btn === leave) return onLeave();
    if (over()) { if (btn === confirm && room.practice) onAgain(); return; }
    if (waiting()) return;
    if (btn === confirm) {
      if (legal(room.state, room.seat, { move, step })) onPlay({ move, step });
      return;
    }
    if (btn.dataset.move) move = btn.dataset.move;
    if (btn.dataset.step != null) step = Number(btn.dataset.step);
    controls();
  });

  return { update, destroy() { clearInterval(timerID); stage?.stop(); root.remove(); } };
}
