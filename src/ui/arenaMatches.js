// Online and offline use the same board. Only the service resolves friend
// matches. The practice rival commits before the player's controls unlock.
import { arenaCall } from '../game/arena.js';
import { createMatch, PROFILES, VALID_CLASSES, resolveRound, MAX_ROUNDS, MAX_HP } from '../arena/rules.js';
import { practiceChoice } from '../arena/practice.js';
import { CLASS_BY_ID } from '../data/classes.js';
import { heroArtSrc } from '../render/sprites.js';
import { abilityIconHTML } from '../render/icons.js';
import { createDuelBoard } from './duelBoard.js';
import { duelSkill } from './duelSkills.js';

const names = [...VALID_CLASSES].sort((a, b) => CLASS_BY_ID[a].name.localeCompare(CLASS_BY_ID[b].name));
const codeFormat = /^[A-HJ-NP-Z2-9]{8}$/;
const ongoing = room => room?.phase === 'active' || room?.phase === 'waiting';

function classPicker(picks, side) {
  const card = document.createElement('div');
  const rival = side === 'rival';
  card.className = 'ar-pick' + (rival ? ' ar-rival' : '');
  card.innerHTML = `<div class="ar-intro"><img width="80" height="80" alt="">
    <label>${rival ? 'Practice rival' : 'Your class'}<select></select></label></div>
    <strong></strong><p></p><details><summary>Skills &amp; tactics</summary><div></div></details>`;
  const select = card.querySelector('select');
  for (const id of names) select.add(new Option(CLASS_BY_ID[id].name, id));
  select.value = picks[side];
  function preview() {
    const cls = picks[side] = select.value;
    const kit = PROFILES[cls];
    const image = card.querySelector('img');
    const src = heroArtSrc(cls);
    image.hidden = !src;
    if (src) image.src = src;
    card.querySelector('strong').textContent = `${kit.role} · ${kit.resource}`;
    card.querySelector('p').textContent = rival ? kit.counter : kit.plan;
    const guide = card.querySelector('details div');
    guide.replaceChildren();
    const tip = document.createElement('p');
    tip.textContent = rival ? kit.plan : `Counterplay · ${kit.counter}`;
    guide.appendChild(tip);
    for (const k of ['Z', 'X', 'C', 'T', 'B']) {
      const ab = duelSkill(cls, k);
      const row = document.createElement('div');
      row.className = 'ar-skill';
      row.innerHTML = `<span aria-hidden="true">${abilityIconHTML(ab.id, 34)}</span><p><b></b> </p>`;
      row.querySelector('b').textContent = kit[k].passive ? ab.name + ' · Passive' : ab.name;
      row.querySelector('p').append(kit[k].text);
      guide.appendChild(row);
    }
  }
  select.addEventListener('change', preview);
  preview();
  return card;
}

function savedCode(key) {
  try {
    const code = sessionStorage.getItem(key);
    return codeFormat.test(code) ? code : '';
  } catch { return ''; }
}

function remember(key, code, clear) {
  try {
    if (code) sessionStorage.setItem(key, code);
    else if (savedCode(key) === clear) sessionStorage.removeItem(key);
  } catch { /* The room can still be opened manually. */ }
}

export function mountMatches(box, { tabs, picks, practice, account, redraw }) {
  const key = 'singaporescape:arena:' + account?.username;
  const saved = practice ? '' : savedCode(key);
  let stopped = false, serial = 0, poll, clock, room, board, bot, sending = false;
  const status = document.createElement('p');
  status.className = 'arena-status';
  status.setAttribute('role', 'status');
  const panel = document.createElement('div');
  panel.className = 'ar-panel';
  box.replaceChildren(status, panel);
  panel.innerHTML = `<div class="ar-head">
      <h3>${practice ? 'Choose a sparring partner' : 'Private duel'}</h3>
      <b>${MAX_HP} life each · ${MAX_ROUNDS} rounds · Unranked</b>
      <p>${practice ? 'Try any class against a computer rival at your own pace.' :
        'Both players choose a step and a skill in secret. You have 40 seconds to lock in. If only one player does, they win.'}</p>
    </div><div class="ar-picks"></div>
    <div class="ar-entry">${practice ? '<button class="arena-btn" type="button" data-start>Start practice</button>' :
      `<button class="arena-btn" type="button" data-create>Create room</button>
      <form><input type="text" placeholder="Room code" aria-label="Eight-character room code"
        maxlength="12" autocapitalize="characters" spellcheck="false" autocomplete="off" required>
        <button class="arena-btn" type="submit">Join</button></form>`}</div>
    <p class="arena-note">Gear and levels stay out of the duel. The world keeps running, so find a safe spot first.</p>`;
  const find = selector => panel.querySelector(selector);
  find('.ar-picks').appendChild(classPicker(picks, 'cls'));
  if (practice) {
    find('.ar-picks').appendChild(classPicker(picks, 'rival'));
    find('[data-start]').onclick = spar;
  } else {
    if (saved) {
      const resume = document.createElement('button');
      resume.className = 'arena-btn';
      resume.type = 'button';
      resume.textContent = 'Resume room · ' + saved;
      resume.onclick = () => request('roomRead', { code: saved });
      panel.prepend(resume);
    }
    find('[data-create]').onclick = () => request('roomCreate', { cls: picks.cls });
    find('form').onsubmit = e => {
      e.preventDefault();
      const input = find('input');
      const code = input.value.toUpperCase().replace(/[\s-]/g, '');
      if (!codeFormat.test(code)) {
        status.textContent = 'Use the eight letters and numbers on the invitation.';
        input.focus();
        return;
      }
      request('roomJoin', { code, cls: picks.cls });
    };
  }

  function spar() {
    show({ phase: 'active', code: '', practice: true, users: ['You', 'Practice rival'], locked: [false, false],
      seat: 0, deadline: null, state: createMatch(picks.cls, picks.rival) });
  }

  function play(choice) {
    if (sending || stopped || room.phase !== 'active' || room.locked[room.seat]) return;
    if (!practice) return request('roomPlay', { code: room.code, round: room.state.round, choice });
    const state = resolveRound(room.state, [choice, bot]);
    show({ ...room, state, phase: state.winner === null ? 'active' : 'ended' });
  }

  function leave() {
    if (practice || !ongoing(room)) return redraw();
    if (sending) return;
    if (room.phase === 'active' && !window.confirm('Forfeit this private duel? Your opponent will win.')) return;
    request('roomLeave', { code: room.code });
  }

  function invite() {
    panel.innerHTML = `<div class="ar-invite"><h3>Waiting for a friend</h3>
      <p>Share this code with one player. They can enter it under Duel a friend.</p>
      <strong></strong><time role="timer"></time><div>
        <button type="button" class="arena-btn" data-copy>Copy code</button>
        <button type="button" class="arena-btn quiet" data-cancel>Cancel room</button>
      </div><p>The first turn starts when they join. Closing this window won’t stop the clock.</p></div>`;
    find('strong').textContent = room.code;
    const copy = find('[data-copy]');
    copy.onclick = async () => {
      try { await navigator.clipboard.writeText(room.code); copy.textContent = 'Copied'; }
      catch { status.textContent = 'Select the code to copy it manually.'; }
    };
    find('[data-cancel]').onclick = leave;
    const timer = find('time');
    const end = Date.now() + room.deadline - room.now;
    const count = () => {
      const secs = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      timer.textContent = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')} left to join`;
    };
    count();
    clock = setInterval(count, 500);
  }

  function show(next) {
    const first = !room;
    room = next;
    status.textContent = '';
    tabs.hidden = true;
    if (room.phase === 'cancelled') return redraw('The invitation has closed.');
    const body = box.closest('#modal-body');
    if (body && (first || !board)) body.scrollTop = 0;
    if (room.phase === 'waiting') {
      if (first) invite();
    } else {
      if (!board) {
        clearInterval(clock);
        panel.replaceChildren();
        board = createDuelBoard(panel, { onPlay: play, onLeave: leave, onAgain: spar });
      }
      if (practice) bot = practiceChoice(room.state);
      board.update(room);
    }
    if (!practice && ongoing(room)) {
      const delay = room.phase === 'waiting' ? 3000 : room.locked[room.seat] ? 2300 : 4000;
      schedule(Math.min(delay, Math.max(500, room.deadline - room.now + 100)));
    }
  }

  function schedule(delay) {
    clearTimeout(poll);
    poll = setTimeout(() => request('roomRead', { code: room.code }), delay);
  }

  // A lock or leave supersedes an in-flight poll. Replies from an old view
  // must never roll the board back or reopen a closed window.
  async function request(action, args) {
    if (stopped || sending) return;
    clearTimeout(poll);
    const id = ++serial;
    sending = !room || action !== 'roomRead';
    if (!room) {
      panel.querySelectorAll('button,input,select').forEach(b => b.disabled = true);
      status.textContent = 'Connecting…';
    } else if (sending) board?.update({ ...room, sending: true });
    const r = await arenaCall(action, args);
    if (r.ok && ongoing(r.data) && (!stopped || action === 'roomCreate' || action === 'roomJoin') && id === serial) {
      remember(key, r.data.code);
    }
    if (stopped || id !== serial) return;
    sending = false;
    if (r.ok) {
      if (!ongoing(r.data)) remember(key, '', r.data.code);
      show(r.data);
      return;
    }
    if (r.status === 410 || r.signedOut) {
      remember(key, '', args.code);
      return redraw(r.error);
    }
    if (!room) {
      panel.querySelectorAll('button,input,select').forEach(b => b.disabled = false);
      status.textContent = r.error || 'Could not open the room. Please try again.';
      return;
    }
    status.textContent = (r.error || 'The room did not respond.') + ' Refreshing…';
    if (board) board.update(room);
    schedule(r.status === 429 ? 6000 : 1500);
  }

  return () => {
    stopped = true;
    clearTimeout(poll);
    clearInterval(clock);
    board?.destroy();
  };
}
