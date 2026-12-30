// The room owns movement, hits and cooldowns. Only rendering and pointer
// hit areas use the smoothed positions. Attack validation uses state.
import { MAX_HP, MAX_CHARGE, MOVE_KEYS, PROFILES } from '../arena/rules.js';
import { MAX_SP, SP_REGEN, canLiveCast, liveAim, liveFocus, liveRange, liveSkillText, liveStats, liveTiming } from '../arena/liveCombat.js';
import { CLASS_BY_ID } from '../data/classes.js';
import { requestGameFrame, cancelGameFrame, realNow } from '../core/loop-controller.js';
import { ATTACK_DRAG_PX } from '../core/attackTarget.js';
import { sampleThumb } from '../engine/movepad.js';
import { stickSpeed } from '../game/player.js';
import { abilityIconHTML, skillIconSVG } from '../render/icons.js';
import { heroArtSrc } from '../render/sprites.js';
import { setAttr, setHidden, setStyle, setText } from './uifx.js';
import { duelSkill } from './duelSkills.js';
import { liveClientPoint, livePoint, mountLiveStage } from './liveStage.js';
import { heldSkillPreview } from './liveSkillPreview.js';
import { createBasicLock, dragBasicTarget, lockedSkillAim, LOCK_FRESH_MS } from '../arena/liveLock.js';
import { lookLine } from '../arena/liveLook.js';
import { mountLiveHud } from './liveHud.js';
import { FOLLOW_UPS, READY_WINDOW, awaitingCast, buttonAim, followAim, followState, planFollow } from './liveFollowUp.js';
import { liveMotion } from './liveMotion.js';
import { signalLabel, SIGNAL_STALE_MS } from './liveSignal.js';

const directions = { W: [0,-1], A: [-1,0], S: [0,1], D: [1,0],
  ARROWUP: [0,-1], ARROWLEFT: [-1,0], ARROWDOWN: [0,1], ARROWRIGHT: [1,0] };
const seconds = ms => (Math.ceil(ms / 100) / 10).toFixed(1) + 's';
const clock = ms => {
  const s = Math.ceil(Math.max(0, ms) / 1000);
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
};
const bands = ['', 'Close', 'Mid', 'Far'];
const duration = ms => +(ms / 1000).toFixed(3) + 's';
const releaseLabel = (key, windup) => windup
  ? duration(windup) + (key === 'Z' ? ' wind-up' : ' cast')
  : 'Instant';

// Use the same guide in the lobby and on the board. The selected class
// affects actual timing, so read the same numbers as the live engine.
export const manualControls = `
  <p><b>Lock</b> · Basic attacks repeat against the rival in the gold ring. Your target priority chooses a new rival when that one falls, takes cover or leaves range. Turn Lock off for manual attacks.</p>
  <p><b>Switch rivals</b> · Tap a rival or drag the Attack button towards them. Pull farther to reach a rival behind another. Release to lock onto the name in cyan, or drag back to cancel. A queued skill keeps its original aim.</p>
  <p><b>Keyboard and mouse</b> · Move with WASD. Click a rival to select them. Aim skills with the mouse or arrows and fine-tune with Q and E. With Lock off, click or press Z for each attack.</p>
  <p><b>Skill buttons</b> · Tap or click to aim at the rival in the gold ring. Without a lock, a tap uses your last aim. Hold to preview, drag to steer and release to cast. Drag back to cancel.</p>
  <p><b>Aiming</b> · The dashed ring shows maximum range. Arrows point along the shot or swing. The first rival caught in the shaded area takes the hit. A red cross marks cover. Mint arrows show your dash or retreat.</p>
  <p><b>Touch</b> · Move with the stick while aiming with your other thumb. Tap a rival to switch targets. With Lock off, tap the field to attack that spot.</p>
  <p><b>Combo</b> · Queue one skill during an attack or up to ${READY_WINDOW / 1000}s before its cooldown ends. Guard always acts immediately. A queued tap tracks that rival until casting starts. A queued drag keeps its direction. Tap again or press Esc to cancel.</p>
  <p><b>Defend</b> · Tap Guard or press G to block. Press it while moving to dodge. Both cancel an unfinished wind-up or recovery. Released shots keep flying. Missed and interrupted attacks still spend SP and start their cooldown.</p>`;

export function liveStatsText(cls) {
  const { aspd, haste } = liveStats(cls);
  return `ASPD ${aspd.toFixed(2)}/s · Haste ${haste}%`;
}

export function liveGuide(node, cls) {
  const intro = document.createElement('p');
  const timing = liveTiming(cls, 'X').windup
    ? 'Haste shortens spell casts and skill cooldowns. Your ultimate releases instantly.'
    : 'Your active skills release instantly. Haste shortens skill cooldowns.';
  intro.textContent = `${liveStatsText(cls)}. Attack speed sets your basic attack interval. ${timing} Projectiles still take time to travel. Recover ${SP_REGEN} SP per second, up to ${MAX_SP}. Each move locks your aim when it starts.`;
  const combo = document.createElement('p');
  const [first, options] = FOLLOW_UPS[cls];
  combo.className = 'lb-combo-guide';
  combo.textContent = `Try ${first} → ${Object.entries(options).map(([key, reason]) => key + ' · ' + reason).join('  /  ')}. `
    + (cls === 'karaoke_host' ? 'Keep the beat on even seconds or use T to prepare your next song.' : PROFILES[cls].plan);
  node.replaceChildren(combo, intro);
  for (const key of MOVE_KEYS) {
    const ab = duelSkill(cls, key);
    const row = document.createElement('div');
    row.className = 'ar-skill';
    row.innerHTML = `<span aria-hidden="true">${key === 'G' ? skillIconSVG('defence', 34) : abilityIconHTML(ab.id, 34)}</span>
      <p><b></b><small></small></p>`;
    const passive = PROFILES[cls][key].passive;
    row.querySelector('b').textContent = (passive ? 'Passive' : key) + ' · ' + (key === 'G' ? 'Guard / Dodge' : ab.name);
    if (!passive) {
      const { cost, cooldown, windup, recovery } = liveTiming(cls, key);
      const times = [cost + ' SP', duration(cooldown) + ' cooldown'];
      if (key !== 'G') times.push(releaseLabel(key, windup));
      if (recovery && key !== 'G') times.push(duration(recovery) + ' recovery');
      row.querySelector('small').textContent = times.join(' · ');
    }
    row.querySelector('p').append(liveSkillText(cls, key));
    node.appendChild(row);
  }
}

function fighterCard(node, cls, user, mine, look) {
  node.classList.toggle('lb-mine', mine);
  node.innerHTML = `<img alt="" width="52" height="52">
    <div class="lb-health">
      <div class="lb-name"><strong></strong><b></b></div>
      <div class="lb-hp"><i></i></div>
      <div class="lb-sp"><div><i></i></div><span></span></div>
      <div class="lb-power"><span></span><div aria-hidden="true">${'<i></i>'.repeat(MAX_CHARGE)}</div></div>
      <div class="lb-effects"></div>
    </div>`;
  const image = node.querySelector('img'), art = heroArtSrc(cls);
  if (art) image.src = art;
  else image.hidden = true;
  const name = CLASS_BY_ID[cls].name;
  // The stage draws the look (title, badge, frame and combat level) on the
  // fighter's name pill; the card's tooltip adds the rest of the carry-over.
  const carry = lookLine(look);
  node.querySelector('strong').textContent = mine ? 'You' : user;
  node.title = user + ' · ' + name + ' · ' + liveStatsText(cls) + (carry ? ' · ' + carry : '');
  const hp = node.querySelector('b'), bar = node.querySelector('.lb-hp i');
  const sp = node.querySelector('.lb-sp span'), spBar = node.querySelector('.lb-sp i');
  const pips = node.querySelectorAll('.lb-power i'), resource = node.querySelector('.lb-power span');
  const effects = node.querySelector('.lb-effects');
  const kit = PROFILES[cls], passive = kit.B.passive ? duelSkill(cls, 'B').name : '';
  const names = Object.fromEntries(MOVE_KEYS.map(key => [key, duelSkill(cls, key).name]));
  return (fighter, now) => {
    setText(hp, Math.ceil(fighter.hp) + ' HP');
    setStyle(bar, 'transform', 'scaleX(' + fighter.hp / MAX_HP + ')');
    setText(sp, Math.floor(fighter.sp) + ' SP');
    setStyle(spBar, 'transform', 'scaleX(' + fighter.sp / MAX_SP + ')');
    setText(resource, kit.resource + ' ' + fighter.charge);
    pips.forEach((pip, i) => pip.classList.toggle('lit', i < fighter.charge));
    const tags = [];
    if (fighter.dodgeUntil > now) tags.push('Dodging');
    if (fighter.guardUntil > now) tags.push(fighter.block ? 'Guard ' + fighter.block : 'Guarding');
    else if (fighter.blockUntil > now && fighter.block) tags.push('Block ' + fighter.block);
    if (fighter.rootUntil > now) tags.push('Rooted ' + seconds(fighter.rootUntil - now));
    if (fighter.burnUntil > now && fighter.burn) tags.push('Burn ' + fighter.burn);
    if (fighter.exposeUntil > now && fighter.expose) tags.push('Exposed +' + fighter.expose);
    if (fighter.armourUntil > now && fighter.armour) tags.push('Shield ' + Math.ceil(fighter.armour));
    if (fighter.auto) tags.push('Auto');
    const cast = fighter.cast;
    const busy = cast?.end > now && now >= cast.start && cast.key !== 'G';
    const winding = busy && now < cast.hit;
    const elapsed = busy ? now - (winding ? cast.start : cast.hit) : 0;
    const length = busy ? (winding ? cast.hit - cast.start : cast.end - cast.hit) : 1;
    effects.classList.toggle('lb-casting', winding);
    effects.classList.toggle('lb-recovering', !!busy && !winding);
    setStyle(effects, 'backgroundSize', Math.round(100 * Math.max(0, elapsed) / Math.max(1, length)) + '% 100%');
    if (busy) tags.unshift(winding ? seconds(cast.hit - now) + ' · ' + names[cast.key] : seconds(cast.end - now) + ' recovery');
    if (fighter.mark) tags.push(fighter.mark);
    const text = tags.join(' · ') || passive || name;
    setText(effects, text);
    setAttr(effects, 'title', text);
  };
}

// Larger matches list everyone else in one compact roster: a portrait,
// the name with an ally or rival tag, and a life bar in the side's colour.
function roster(node, fighters, users, seat) {
  node.classList.add('lb-roster');
  node.replaceChildren();
  const rows = fighters.map((f, i) => {
    if (i === seat) return null;
    const row = document.createElement('div');
    const ally = (f.team ?? i) === (fighters[seat].team ?? seat);
    row.className = 'lb-mate';
    row.dataset.side = ally ? 'ally' : 'foe';
    row.innerHTML = '<img alt="" width="30" height="30"><p><b></b><small></small></p><span class="lb-mate-hp"><i></i></span>';
    const art = heroArtSrc(f.cls);
    if (art) row.querySelector('img').src = art;
    row.querySelector('b').textContent = users[i] || 'Rival';
    const carry = lookLine(f.look);
    row.title = (ally ? 'Ally' : 'Rival') + ' · ' + users[i] + ' · ' + CLASS_BY_ID[f.cls].name + (carry ? ' · ' + carry : '');
    node.appendChild(row);
    return { row, detail: row.querySelector('small'), bar: row.querySelector('.lb-mate-hp i'), ally };
  });
  return (all, now) => all.forEach((f, i) => {
    const r = rows[i];
    if (!r) return;
    const up = f.hp > 0 && !f.outAt;
    setText(r.detail, (r.ally ? 'Ally' : 'Rival') + ' · ' + CLASS_BY_ID[f.cls].name
      + (f.look?.combatLevel ? ' · Cb ' + f.look.combatLevel : '') + ' · '
      + (up ? Math.ceil(f.hp) + ' HP' : 'Out') + (f.auto && up ? ' · Auto' : ''));
    setStyle(r.bar, 'transform', 'scaleX(' + (up ? f.hp / MAX_HP : 0) + ')');
    r.row.classList.toggle('lb-out', !up);
  });
}

export function mountLiveBoard(box, { mobile, arena3D, matchCameraButton, thumbControls, seat, users, send, onLeave, onAuto, auto = false, practice = false, priority = 'nearest',
  bindSkillHover, hideSkillHover }) {
  const brief = window.matchMedia?.('(pointer: coarse)').matches
    ? 'Tap for the gold ring. Hold to preview and drag to aim.'
    : 'Click for the gold ring. Hold to preview and drag to aim, or use hotkeys.';
  const root = document.createElement('div');
  root.className = 'lb-board';
  root.innerHTML = `
    <div class="lb-score">
      <section></section>
      <div class="lb-clock"><span>${practice ? 'Practice' : 'Live'}</span><time role="timer"></time><b></b></div>
      <section></section>
    </div>
    <div class="lb-field">
      <canvas width="1000" height="400" aria-label="Duel field. Select a rival in range by tapping or clicking."></canvas>
      <div class="lb-notice" role="status" hidden></div>
    </div>
    <div class="lb-move">
      <div class="lb-stick" role="group" aria-label="Move with the stick or W A S D"><i></i></div>
      ${practice ? '<b>Move</b>' : '<b class="lb-link" role="img" data-quality="slow">Syncing</b>'}
    </div>
    <div class="lb-keys" role="group" aria-label="Combat skills"></div>
    <div class="lb-foot">
      <button type="button" class="lb-help" aria-expanded="false">Skills</button>
      <div><b class="lb-stats"></b><span>${brief}</span></div>
      <div class="lb-foot-end">
        <button type="button" class="lb-lock" aria-label="Lock basic attacks and tapped skills onto a rival in range" aria-pressed="true" title="Drag Attack to switch rivals. Tap a skill to use your lock or drag it to aim.">Lock</button>
        <button type="button" class="lb-auto" aria-pressed="false" title="Let the computer fight for you. Any press or move takes over for a moment.">Auto</button>
        <button type="button" class="lb-leave">${practice ? 'End practice' : 'Forfeit'}</button>
      </div>
    </div>
    <div class="lb-guide" hidden tabindex="0" aria-label="Live duel controls">
      <b>The fight keeps running</b>
      <p class="lb-matchup"></p>
      ${manualControls}
      <section></section>
    </div>`;
  box.replaceChildren(root);
  const find = selector => root.querySelector(selector);
  const canvas = find('canvas'), stage = mountLiveStage(canvas, seat, users, arena3D, mobile);
  const notice = find('.lb-notice'), time = find('time'), range = find('.lb-clock b'), band = find('.lb-clock span');
  const guide = find('.lb-guide'), help = find('.lb-help'), hint = find('.lb-foot span');
  if (matchCameraButton) guide.prepend(matchCameraButton());
  const stats = find('.lb-stats'), signal = find('.lb-link');
  const pad = find('.lb-stick'), knob = find('.lb-stick i'), strip = find('.lb-keys');
  const controls = new Map(), keys = new Set(), abort = new AbortController();
  const lock = createBasicLock(seat, priority), lockButton = find('.lb-lock');
  let lockOn = true, autoOn = !!auto, focused = true;
  const manualLock = () => lockOn && !autoOn;
  const listen = (el, type, fn, capture = false) =>
    el.addEventListener(type, fn, { capture, signal: abort.signal });
  let cards, hud, state, view, frame, received, serverTime, drawTime = 0, lastPaint = 0;
  const motion = liveMotion(seat);
  let rtt = 0, renderedAt, stale = false, closed = false;
  let reconnecting = false;
  let stick = null, drag = null, point = null, sentAt = -Infinity;
  let next = null, sent = null, comboUntil = 0, statLine;
  let aim = { ax: seat === 0 ? 1 : -1, ay: 0 };
  let last = { x: 0, y: 0, ...aim };
  const playing = () => !closed && focused && !stale && !document.hidden && state && state.winner == null
    && guide.hidden && realNow() - received < SIGNAL_STALE_MS;
  const clockNow = () => serverTime + Math.min(SIGNAL_STALE_MS, realNow() - received);
  function canTarget(now) {
    return manualLock() && focused && playing() && realNow() - received <= LOCK_FRESH_MS
      && now >= state.start && now < state.end && state.fighters[seat].hp > 0 && !state.fighters[seat].outAt;
  }
  function target(now, tap = null) {
    if (!canTarget(now)) {
      lock.clear();
      return null;
    }
    return lock.update(state, now, tap && { ...tap, displayed: view.fighters });
  }

  function axes(arrows) {
    let x = 0, y = 0;
    for (const key of keys) {
      if (!directions[key] || key.startsWith('ARROW') !== arrows) continue;
      x += directions[key][0];
      y += directions[key][1];
    }
    if (!arrows && !x && !y && stick) return { x: stick.x, y: stick.y };
    const scale = Math.max(1, Math.hypot(x, y));
    return { x: x / scale, y: y / scale };
  }
  function aimAt(x, y) {
    const length = Math.hypot(x, y);
    if (length > .001) aim = { ax: x / length, ay: y / length };
  }
  function aimAtPoint() {
    // Keep the player's skill aim separate from the basic attack lock.
    const me = view.fighters[seat];
    aimAt(point.x - me.x, point.y - me.y);
  }
  function previewAim(locked) {
    if (drag) {
      if (drag.choice) return drag.choice;
      if (drag.field || drag.moved) return aim;
      return buttonAim(state, seat, drag.key, locked, aim, false);
    }
    if (next) return followAim(state, seat, next, locked, aim, manualLock()) || next.direction || aim;
    return locked || aim;
  }
  function output(key = null, direction = null) {
    if (!playing()) return;
    const { x, y } = axes(false);
    const { ax, ay } = direction || previewAim(lock.target);
    if (!key && x === last.x && y === last.y && ax === last.ax && ay === last.ay) return;
    sentAt = realNow();
    last = { x, y, ax, ay };
    setStyle(knob, 'transform', 'translate(' + x * 68 + '%, ' + y * 68 + '%)');
    send({ ...last, key });
    if (key) {
      const now = clockNow();
      lock.sent(now);
      const me = state.fighters[seat];
      sent = { key, time: now, until: now + Math.min(500, Math.max(LOCK_FRESH_MS, rtt + 100)),
        previous: me.cast?.start ?? -1, cooldown: me.cd[key] };
      lastPaint = 0;
      // An immediate receipt for the button press, even with a slow link.
      // Only room snapshots can mark it as casting or start its cooldown.
      const slot = controls.get(key);
      slot.sentUntil = sentAt + Math.min(350, Math.max(160, rtt + 50));
      slot.button.classList.add('lb-sent');
    }
  }

  // Keep a single deliberate follow-up. Impossible casts leave it intact.
  // Guard is never buffered and can interrupt a confirmed action.
  function fire(key, { tap = null, button = false, dragged = false } = {}) {
    if (!playing()) return;
    const now = clockNow(), f = state.fighters[seat], slot = controls.get(key);
    if (slot.passive || now < state.start || now >= state.end) return;
    const locked = !dragged && (key === 'Z' || button) ? target(now, tap) : null;
    if (key === 'Z' && !dragged && manualLock() && !locked) {
      setText(hint, 'Move into range with a clear line of sight.');
      return;
    }
    // Retargeting during recovery changes the next basic. A queued skill
    // keeps the rival or direction chosen when the button was released.
    if (key === 'Z' && locked && (tap || (next && next.key !== 'Z'))) {
      if (!next) setText(hint, 'Locked on · ' + users[locked.seat]);
      return;
    }
    if (!dragged && next?.key === key) {
      next = null;
      lastPaint = 0;
      setText(hint, 'Follow-up cancelled');
      return;
    }
    const direction = button && (dragged || key !== 'Z')
      ? buttonAim(state, seat, key, locked, aim, dragged) : null;
    if (button && !dragged && locked && key !== 'Z' && direction?.seat == null && liveAim(state, seat, key).attack) {
      setText(hint, 'Out of reach · Move closer or drag to aim');
      return;
    }
    const queued = !autoOn && planFollow(f, key, now, sent);
    if (queued && (queued.pending || queued.at < state.end)) {
      next = { ...queued, direction };
      lastPaint = 0;
      const mode = direction?.seat != null ? 'Tracking ' + users[direction.seat] : direction ? 'Aim set' : 'Aim now';
      setText(hint, slot.name + ' next · ' + mode + ' · Tap again to cancel');
      return;
    }
    if (awaitingCast(f, sent, now) && (key !== 'G' || sent.key === 'G')) {
      setText(hint, key === sent.key ? slot.name + ' already sent' : 'Waiting for your last move');
      return;
    }
    if (!canLiveCast(f, key, now)) {
      const reason = f.cd[key] > now ? 'Wait for the cooldown'
        : f.sp < slot.cost ? 'Needs ' + slot.cost + ' SP' : 'Finish your current move first';
      setText(hint, slot.name + ' · ' + reason);
      return;
    }
    next = null;
    setText(hint, slot.hint);
    output(key, direction || locked || aim);
  }
  function clearDrag() {
    if (!drag) return;
    controls.get(drag.key).button.classList.remove('lb-aiming', 'lb-cancelling');
    drag = null;
    point = null;
    setText(hint, brief);
  }
  function release() {
    hideSkillHover?.();
    lock.clear();
    sent = null;
    keys.clear();
    if (next) setText(hint, brief);
    next = null;
    stick = point = null;
    if (drag) aim = drag.initial;
    clearDrag();
    // A hidden page or broken socket must still reset the visual stick and
    // forget the last direction. A queued tap cannot survive the handover.
    setStyle(knob, 'transform', 'translate(0%, 0%)');
    if (last.x || last.y) {
      last = { x: 0, y: 0, ...aim };
      send({ ...last, key: null });
    }
  }
  function link(info) {
    if (closed || !signal) return;
    rtt = info.rtt ?? 0;
    const [text, quality, title] = signalLabel(info);
    setText(signal, text);
    setAttr(signal, 'data-quality', quality);
    setAttr(signal, 'title', title);
    setAttr(signal, 'aria-label', title);
    reconnecting = info.state === 'reconnecting';
    if (info.state !== 'live') {
      if (!stale) release();
      stale = true;
      comboUntil = 0;
      lastPaint = 0;
      setText(notice, reconnecting ? 'Reconnecting to the Arena…' : 'Syncing with the Arena…');
      setHidden(notice, false);
    }
  }
  function showGuide(open) {
    release();
    guide.hidden = !open;
    strip.inert = open;
    setText(help, open ? 'Back' : 'Skills');
    setAttr(help, 'aria-expanded', open);
    if (open) { guide.scrollTop = 0; guide.focus({ preventScroll: true }); }
    else help.focus({ preventScroll: true });
  }
  listen(help, 'click', () => showGuide(guide.hidden));
  listen(find('.lb-leave'), 'click', () => { release(); onLeave(); });
  // Auto combat: the connection runs the practice brain for this seat.
  const autoButton = find('.lb-auto');
  function showLock() {
    if (drag?.key === 'Z') { aim = drag.initial; clearDrag(); }
    lock.clear();
    if (next?.direction?.seat != null || next?.key === 'Z') next = null;
    lockButton.disabled = autoOn;
    setAttr(lockButton, 'aria-pressed', manualLock());
  }
  showLock();
  listen(lockButton, 'click', () => {
    lockOn = !lockOn;
    showLock();
    setText(hint, lockOn ? brief : 'Aim and tap the field or press Z for each attack.');
  });
  setAttr(autoButton, 'aria-pressed', autoOn);
  setHidden(autoButton, !onAuto);
  listen(autoButton, 'click', () => {
    next = null;
    comboUntil = 0;
    autoOn = !autoOn;
    sent = null;
    showLock();
    setAttr(autoButton, 'aria-pressed', autoOn);
    setText(hint, autoOn ? 'Auto is fighting for you. Press a skill or move to take over.' : brief);
    onAuto?.(autoOn);
  });
  listen(window, 'blur', () => { focused = false; release(); });
  listen(window, 'focus', () => { focused = true; });
  listen(window, 'pagehide', release);
  listen(document, 'visibilitychange', () => { if (document.hidden) release(); });
  listen(window, 'resize', release);

  function keyInput(e) {
    if (closed || !root.isConnected || !state || state.winner != null) return;
    const key = String(e.key).toUpperCase(), down = e.type === 'keydown';
    if ((drag || next || !guide.hidden) && key === 'ESCAPE') {
      e.preventDefault(); e.stopPropagation();
      if (down) {
        if (next && !drag?.selecting) { next = null; setText(hint, 'Follow-up cancelled'); }
        if (drag) { aim = drag.initial; clearDrag(); }
        else if (!guide.hidden) showGuide(false);
      }
      return;
    }
    if (down && (e.ctrlKey || e.altKey || e.metaKey || e.isComposing || e.target?.closest?.('input, select, textarea, [contenteditable]'))) return;
    if (!guide.hidden) return;
    // A focused button activated by Enter should not repeat either.
    if (down && e.repeat && key === 'ENTER' && strip.contains(e.target)) e.preventDefault();
    const fine = key === 'Q' || key === 'E';
    if (!fine && !directions[key] && !MOVE_KEYS.includes(key)) return;
    e.preventDefault();
    e.stopPropagation();
    if (!playing() || controls.get(key)?.passive) return;
    if (!down) {
      if (keys.delete(key) && directions[key]) {
        if (key.startsWith('ARROW') && !drag) {
          const { x, y } = axes(true);
          aimAt(x, y);
        }
        output();
      }
      return;
    }
    if (e.repeat || keys.has(key)) return;
    keys.add(key);
    if (key.startsWith('ARROW') || fine) {
      clearDrag();
      point = null;
      if (fine) {
        const angle = Math.atan2(aim.ay, aim.ax) + (key === 'Q' ? -1 : 1) * Math.PI / 36;
        aimAt(Math.cos(angle), Math.sin(angle));
      } else {
        const { x, y } = axes(true);
        aimAt(x, y);
      }
    } else if (controls.has(key)) {
      clearDrag();
      fire(key);
      return;
    }
    output();
  }
  // Tab, Escape and browser shortcuts retain their normal behaviour.
  listen(window, 'keydown', keyInput, true);
  listen(window, 'keyup', keyInput, true);

  function steer(e) {
    if (stick?.id !== e.pointerId) return;
    sampleThumb(stick.origin, e, stick.radius, stick.fixed, stick.options, stick, stick.point);
    const push = Math.hypot(stick.x, stick.y);
    const speed = stickSpeed(push);
    stick.x *= speed / (push || 1);
    stick.y *= speed / (push || 1);
    // Keep the handle under the finger independently of the 25 Hz wire
    // limit. The first push and a return to centre take effect immediately.
    if (mobile) stick.repaint = true;
    else setStyle(knob, 'transform', 'translate(' + stick.x * 68 + '%, ' + stick.y * 68 + '%)');
    if ((speed && !stick.pushed) || (!speed && (last.x || last.y))) output();
    stick.pushed = !!speed;
  }
  function capture(e) {
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* the window also tracks releases */ }
  }
  listen(pad, 'pointerdown', e => {
    if (stick || e.button !== 0 || !playing()) return;
    e.preventDefault();
    const r = pad.getBoundingClientRect();
    const options = e.pointerType === 'touch' ? thumbControls?.() : null;
    const fixed = !options || options.fixedStick;
    const origin = fixed ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: e.clientX, y: e.clientY };
    stick = { id: e.pointerId, origin, fixed, options, radius: Math.max(1, r.width * .35), point: {} };
    capture(e);
    steer(e);
  });
  listen(pad, 'pointermove', steer);
  function aimPointer(e) {
    if (!playing()) return;
    if (!drag) {
      if (e.pointerType !== 'mouse' || e.currentTarget !== canvas) return;
      point = livePoint(canvas, e.clientX, e.clientY);
      aimAtPoint();
      return;
    }
    if (drag.id !== e.pointerId) return;
    if (drag.field) {
      point = livePoint(canvas, e.clientX, e.clientY);
      aimAtPoint();
      return;
    }
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) < ATTACK_DRAG_PX) {
      if (drag.moved && !drag.cancel) {
        drag.cancel = true;
        drag.choice = null;
        aim = drag.initial;
        controls.get(drag.key).button.classList.add('lb-cancelling');
        setText(hint, 'Release to cancel');
      }
      return;
    }
    // Release confirms the name already shown. A new snapshot between
    // the last pointer move and lift must never substitute another seat.
    if (drag.selecting && e.type === 'pointerup' && drag.moved) return;
    // A skill button behaves like a second, independent aiming stick.
    // Use the court's projection for the angle, including on small screens.
    // Convert both positions with today's camera. Walking with the other
    // thumb must not turn a held aim between pointermove and pointerup.
    const rect = canvas.getBoundingClientRect();
    const origin = livePoint(canvas, drag.x, drag.y, rect);
    const to = livePoint(canvas, e.clientX, e.clientY, rect);
    aimAt(to.x - origin.x, to.y - origin.y);
    if (drag.selecting) {
      const now = clockNow();
      const project = i => liveClientPoint(rect, view.fighters[i]);
      drag.choice = canTarget(now) ? dragBasicTarget(state, seat, now,
        { x: drag.x, y: drag.y, dx, dy, width: window.innerWidth, height: window.innerHeight },
        project, drag.choice?.seat) : null;
    }
    if (drag.cancel) controls.get(drag.key).button.classList.remove('lb-cancelling');
    if (drag.cancel || !drag.moved) setText(hint, drag.selecting
      ? 'Release to lock · Drag back to cancel' : 'Release to cast · Drag back to cancel');
    drag.moved = true;
    drag.cancel = false;
  }
  function startAim(e, key) {
    if (!playing() || e.button !== 0) return;
    hideSkillHover?.();
    e.preventDefault();
    if (key === 'G') { clearDrag(); fire('G'); return; }
    if (drag) return;
    const field = e.currentTarget === canvas;
    if (field && e.pointerType === 'mouse') {
      aimPointer(e);
      fire('Z', { tap: point });
      return;
    }
    point = null;
    const selecting = key === 'Z' && !field && manualLock();
    drag = { id: e.pointerId, key, field, x: e.clientX, y: e.clientY, initial: aim, selecting };
    capture(e);
    controls.get(key).button.classList.add('lb-aiming');
    setText(hint, field ? manualLock() ? 'Release to select a rival' : 'Release to attack'
      : selecting ? 'Drag towards a rival to switch your lock'
      : lock.target ? 'Release for ' + users[lock.target.seat] + ' · Drag to aim' : 'Drag to aim · Release to cast');
    aimPointer(e);
  }
  listen(canvas, 'pointerdown', e => startAim(e, 'Z'));
  listen(canvas, 'pointermove', aimPointer);
  listen(canvas, 'pointerleave', () => { if (!drag) point = null; });
  function lift(e) {
    if (stick?.id === e.pointerId) {
      stick = null;
      setStyle(knob, 'transform', 'translate(0%, 0%)');
      output();
    } else if (drag?.id === e.pointerId) {
      if (e.type === 'pointerup') aimPointer(e);
      const { key, field, moved, selecting, choice } = drag;
      const cast = e.type === 'pointerup' && !drag.cancel;
      const tap = field ? point : null;
      if (!cast || selecting) aim = drag.initial;
      clearDrag();
      if (cast && selecting && moved) {
        const now = clockNow();
        const selected = canTarget(now) && lock.select(state, now, choice?.seat);
        setText(hint, selected ? 'Locked on · ' + users[selected.seat] : 'No rival selected');
      } else if (cast) fire(key, { tap, button: !field, dragged: !field && !!moved });
    }
  }
  // A second thumb can leave the board while the browser is taking
  // pointer capture. Never interpret its cancellation as a cast.
  for (const type of ['pointerup', 'pointercancel']) listen(window, type, lift, true);
  listen(root, 'lostpointercapture', lift);
  listen(root, 'contextmenu', e => { if (e.target.closest('.lb-keys,.lb-stick,.lb-field')) e.preventDefault(); });

  function addSkill(cls, key) {
    const ab = duelSkill(cls, key);
    const passive = key === 'B' && !!PROFILES[cls].B.passive;
    const name = key === 'G' ? 'Guard / Dodge' : ab.name;
    const icon = key === 'G' ? skillIconSVG('defence', 40) : abilityIconHTML(ab.id, 40);
    const { cost, cooldown, windup } = liveTiming(cls, key);
    const button = document.createElement(passive ? 'div' : 'button');
    button.className = 'lb-skill';
    button.dataset.key = key;
    button.innerHTML = `<span class="lb-art" aria-hidden="true">${icon}</span>
      <kbd>${passive ? 'Passive' : key}</kbd>${cost ? '<small>' + cost + ' SP</small>' : ''}<b></b><span class="lb-cd" hidden></span>`;
    const label = button.querySelector('b');
    label.textContent = key === 'Z' ? 'Attack' : key === 'G' ? 'Guard' : name;
    const timing = passive || key === 'G' ? '' : releaseLabel(key, windup);
    const effect = liveSkillText(cls, key);
    const tip = [name, timing, effect].filter(Boolean).join(' · ');
    const slot = { button, label, name, timing, passive, cost, cooldown, hint: tip, cd: button.querySelector('.lb-cd') };
    controls.set(key, slot);
    strip.appendChild(button);
    // Keep the compact footer for touch and aiming. Mouse users can read
    // the full Arena effect without shifting the controls under their hand.
    const note = passive ? 'Passive · Always on'
      : [key, cost + ' SP', duration(cooldown) + ' cooldown', timing].filter(Boolean).join(' · ');
    bindSkillHover?.(button, () => drag ? null : { name, effect, note });
    const describe = () => setText(hint, tip);
    listen(button, 'pointerenter', describe);
    if (passive) {
      button.classList.add('lb-passive');
      button.setAttribute('aria-label', tip);
      if (!bindSkillHover) button.title = tip;
      return;
    }
    button.type = 'button';
    button.setAttribute('aria-keyshortcuts', key);
    listen(button, 'focus', describe);
    listen(button, 'pointerdown', e => startAim(e, key));
    listen(button, 'pointermove', aimPointer);
    listen(button, 'click', e => { if (!e.detail && !e.pointerType) fire(key, { button: key !== 'G' }); });
  }

  function paint(now) {
    const me = state.fighters[seat];
    const locked = lock.target;
    const selecting = drag?.selecting && drag.moved && !drag.cancel;
    const other = state.fighters[drag?.choice?.seat ?? locked?.seat] || liveFocus(state, seat) || state.fighters.find(f => (f.team ?? f.seat) !== (me.team ?? seat)) || me;
    const countdown = state.start - now;
    const message = stale ? (reconnecting ? 'Reconnecting to the Arena…' : 'Syncing with the Arena…')
      : countdown > 0 ? 'Get ready · ' + Math.ceil(countdown / 1000) : '';
    setText(notice, message);
    setHidden(notice, !message);
    if (cards.length === 2 && state.fighters.length === 2) cards.forEach((card, i) => card(state.fighters[i], now));
    else { cards[0](me, now); cards[1](state.fighters, now); }
    setText(time, clock(state.end - Math.max(now, state.start)));
    const distance = Math.hypot(me.x - other.x, me.y - other.y);
    const current = drag?.key || next?.key || 'Z';
    const held = drag?.preview;
    const reach = (held || liveAim(state, seat, current)).reach;
    // Battleground matches show the hawker points and the closing ring.
    // The battleground's HUD shows the hawker points; the court has none.
    const points = !hud && state.points?.length && state.rules?.objective ? ' · ' + state.points.join('–') : '';
    if (countdown <= 0) setText(band, (state.ring ? 'Ring' : bands[liveRange(distance)]) + points);
    const blocked = manualLock() && current === 'Z' && !locked && countdown <= 0 && distance <= reach;
    setText(range, drag?.cancel ? 'Cancel' : held ? held.label : locked && current === 'Z' ? 'Locked on'
      : blocked ? 'No lock' : !reach ? 'Support' : distance <= reach ? current + ' in reach' : 'Out of reach');
    setText(controls.get('Z').label, selecting ? 'Select' : locked ? 'Locked' : 'Attack');
    setText(controls.get('G').label, (last.x || last.y) && me.rootUntil <= now ? 'Dodge' : 'Guard');
    time.classList.toggle('lb-urgent', state.end - now <= 10000);
    const [opener, choices] = FOLLOW_UPS[me.cls];
    const manual = playing() && !autoOn && countdown <= 0 && now < state.end && me.hp > 0;
    if (manual && me.cast?.key === opener) comboUntil = me.cast.end + 2200;
    const suggest = manual && now < comboUntil && (me.cast?.key || me.last) === opener;
    const options = suggest && !next ? [] : null;
    const waiting = awaitingCast(me, sent, now);
    for (const [key, slot] of controls) {
      if (slot.passive) continue;
      if (slot.sentUntil && (stale || realNow() >= slot.sentUntil)) {
        slot.button.classList.remove('lb-sent');
        slot.sentUntil = 0;
      }
      const remaining = Math.max(0, (me.cd[key] || 0) - now);
      const ready = !stale && countdown <= 0 && now < state.end && canLiveCast(me, key, now)
        && (!waiting || (key === 'G' && sent.key !== 'G'));
      const low = me.sp < slot.cost;
      const queued = next?.key === key;
      const plan = manual && !ready && planFollow(me, key, now, sent);
      const buffer = plan && (plan.pending || plan.at < state.end);
      const option = options && choices[key] && (ready || buffer);
      if (option) options.push(key);
      const timer = queued ? 'Next' : remaining ? seconds(remaining) : low ? 'Low SP' : '';
      setText(slot.cd, timer);
      setHidden(slot.cd, !timer);
      setStyle(slot.button, 'backgroundSize', '100% ' + Math.min(100, Math.round(remaining * 100 / slot.cooldown)) + '%');
      slot.button.classList.toggle('lb-using', me.cast?.key === key && me.cast.end > now);
      slot.button.classList.toggle('lb-option', !!option);
      slot.button.classList.toggle('lb-next', queued);
      setAttr(slot.button, 'aria-disabled', !ready && !buffer && !queued);
      const status = queued ? ', queued, press again to cancel' : option ? ', ' + choices[key]
        : remaining ? ', cooldown ' + seconds(remaining) : low ? ', low SP' : '';
      setAttr(slot.button, 'aria-label', slot.name + ', ' + key + (slot.timing ? ', ' + slot.timing : '')
        + (slot.cost ? ', ' + slot.cost + ' SP' : '') + status);
    }
    const combo = options?.length && opener + ' → ' + options.join(' or ') + ' · ' + options.map(key => choices[key]).join(' / ');
    const detail = selecting ? (drag.choice ? 'Select · ' + users[drag.choice.seat] : 'Aim at a rival in range') : held?.detail;
    setText(stats, drag?.cancel ? 'Drag out to aim again' : detail
      ? detail
      : next ? 'Next · ' + controls.get(next.key).name + (next.pending ? '' : ' · ' + seconds(Math.max(0, next.at - now)))
      : combo || (locked ? 'Locked on · ' + users[locked.seat] : statLine));
  }

  function tick() {
    if (closed) return;
    if (!root.isConnected) { destroy(); return; }
    const stamp = realNow(), elapsed = stamp - received;
    if (!stale && elapsed >= SIGNAL_STALE_MS) {
      if (!practice) link({ state: 'syncing' });
      else { release(); stale = true; lastPaint = 0; }
    }
    const now = serverTime + Math.min(SIGNAL_STALE_MS, elapsed);
    if (!stale) {
      // Smooth small packet-time corrections on the animation clock only.
      // A late frame can never make a cast or projectile run backwards.
      const dt = stamp - renderedAt;
      if (!drawTime || !Number.isFinite(dt) || dt >= 200) drawTime = Math.max(drawTime, now);
      else {
        const drift = now - drawTime - dt;
        drawTime += dt + Math.max(-dt * .25, Math.min(dt * .25, drift));
      }
      renderedAt = stamp;
      if (stick?.repaint) {
        setStyle(knob, 'transform', 'translate(' + stick.x * 68 + '%, ' + stick.y * 68 + '%)');
        stick.repaint = false;
      }
      const movement = playing() && axes(false);
      motion.draw(view, stamp, movement && (!autoOn || movement.x || movement.y) ? movement : null, rtt);
      const me = state.fighters[seat];
      if (!awaitingCast(me, sent, now)) sent = null;
      if (point) aimAtPoint();
      const locked = target(now);
      if (drag?.choice) {
        drag.choice = canTarget(now) ? lockedSkillAim(state, seat, 'Z', drag.choice.seat) : null;
      }
      // Recheck against the latest room snapshot. A new aiming gesture
      // takes priority over the queue, even after the cooldown expires.
      if (next) {
        const result = followState(state.fighters[seat], next, now);
        if (!playing() || autoOn || elapsed > LOCK_FRESH_MS || now >= state.end || result === 'drop') {
          next = null;
          setText(hint, brief);
        } else if (result === 'send' && (!drag || drag.selecting)) {
          const { key } = next;
          const direction = followAim(state, seat, next, locked, aim, manualLock());
          next = null;
          if (!direction) setText(hint, 'Target lost · Skill cancelled');
          else {
            setText(hint, controls.get(key).hint);
            output(key, direction);
          }
        }
      }
      // Manual gestures and queued skills always go first. The room still
      // owns the attack interval, recovery and the actual collision.
      const tracking = locked && !drag && !next && !sent;
      if (tracking && lock.ready(state, now)) output('Z', locked);
      // Keep previews responsive at the display rate, but limit analogue
      // updates to 25 per second. Taps always send the latest direction.
      const preview = previewAim(locked);
      if (stamp - sentAt >= 40) output(null, preview);
      if (drag && !drag.field) {
        drag.preview = !drag.cancel && view.fighters[seat].hp > 0 && view.winner == null
          ? heldSkillPreview(view, seat, drag.key, preview) : null;
      }
      stage.update(view, drawTime, { ax: preview.ax, ay: preview.ay, lockSeat: locked?.seat, choiceSeat: drag?.choice?.seat,
        key: drag?.key || next?.key || 'Z', held: drag?.preview, cancel: drag?.cancel });
    }
    if (stamp - lastPaint >= 50 || !lastPaint) {
      paint(now);
      hud?.update(state, now, view);
      lastPaint = stamp;
    }
    frame = requestGameFrame(tick);
  }

  function update(next, now) {
    if (closed || (state && now < serverTime)) return;
    const stamp = realNow();
    if (!cards) {
      const me = next.fighters[seat];
      const rival = liveFocus(next, seat) || next.fighters.find((f, i) => i !== seat);
      aimAt(me.ax, me.ay);
      statLine = liveStatsText(me.cls);
      setText(find('.lb-matchup'), 'Rival · ' + CLASS_BY_ID[rival.cls].name + ' · ' + liveStatsText(rival.cls));
      liveGuide(find('.lb-guide section'), me.cls);
      const sections = [...root.querySelectorAll('.lb-score section')];
      cards = next.fighters.length === 2
        ? sections.map((node, i) => fighterCard(node, next.fighters[i].cls, users[i], i === seat, next.fighters[i].look))
        : [fighterCard(sections[0], me.cls, users[seat], true, me.look), roster(sections[1], next.fighters, users, seat)];
      for (const key of MOVE_KEYS) addSkill(me.cls, key);
      // The battleground gets a taller field on phones, a minimap and a HUD.
      root.dataset.map = next.map || 'court';
      if (next.map && next.map !== 'court') {
        hud = mountLiveHud(find('.lb-field'), { seat, users, practice, viewRect: stage.viewRect });
      }
      frame = requestGameFrame(tick);
    }
    const reset = !state || stale || stamp - received >= SIGNAL_STALE_MS;
    if (reset) {
      if (state && !stale) release();
      renderedAt = stamp;
      drawTime = now;
    }
    view = motion.receive(next, now, stamp, reset);
    state = next;
    serverTime = now;
    received = stamp;
    if (stale) lastPaint = 0;
    stale = document.hidden && !practice;
    if (!lastPaint) { paint(now); lastPaint = stamp; }
  }

  function destroy() {
    if (closed) return;
    release();
    closed = true;
    abort.abort();
    if (frame != null) cancelGameFrame(frame);
    hud?.destroy();
    stage.destroy();
    root.remove();
  }
  return { update, link, destroy };
}
