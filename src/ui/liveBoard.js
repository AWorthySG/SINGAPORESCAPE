// The service owns movement, hit tests, effects and cooldowns. Interpolation
// below is only for drawing the two fighters between snapshots.
import { MAX_HP, MAX_CHARGE, MOVE_KEYS, PROFILES } from '../arena/rules.js';
import { LIVE_CD, liveRange, liveSkillText, reachFor } from '../arena/liveCombat.js';
import { CLASS_BY_ID } from '../data/classes.js';
import { requestGameFrame, cancelGameFrame, realNow } from '../core/loop-controller.js';
import { abilityIconHTML, skillIconSVG } from '../render/icons.js';
import { heroArtSrc } from '../render/sprites.js';
import { setAttr, setHidden, setStyle, setText } from './uifx.js';
import { duelSkill } from './duelSkills.js';
import { mountLiveStage } from './liveStage.js';

const directions = { W: [0,-1], A: [-1,0], S: [0,1], D: [1,0],
  ARROWUP: [0,-1], ARROWLEFT: [-1,0], ARROWDOWN: [0,1], ARROWRIGHT: [1,0] };
const seconds = ms => (Math.ceil(ms / 100) / 10).toFixed(1) + 's';
const clock = ms => {
  const s = Math.ceil(Math.max(0, ms) / 1000);
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
};
const STALE = 1200;
const bands = ['', 'Close', 'Mid', 'Far'];
const idle = { x: 0, y: 0, attack: false, key: null };

function fighterCard(node, cls, user, mine) {
  node.classList.toggle('lb-mine', mine);
  node.innerHTML = `<img alt="" width="52" height="52">
    <div class="lb-health">
      <div class="lb-name"><strong></strong><b></b></div>
      <div class="lb-hp"><i></i></div>
      <div class="lb-power"><span></span><div aria-hidden="true">${'<i></i>'.repeat(MAX_CHARGE)}</div></div>
      <div class="lb-effects"></div>
    </div>`;
  const image = node.querySelector('img'), art = heroArtSrc(cls);
  if (art) image.src = art;
  else image.hidden = true;
  const name = CLASS_BY_ID[cls].name;
  node.querySelector('strong').textContent = mine ? 'You' : user;
  node.title = user + ' · ' + name;
  const hp = node.querySelector('b'), bar = node.querySelector('.lb-hp i');
  const pips = node.querySelectorAll('.lb-power i'), resource = node.querySelector('.lb-power span');
  const effects = node.querySelector('.lb-effects');
  const kit = PROFILES[cls], passive = kit.B.passive ? duelSkill(cls, 'B').name : '';
  const names = Object.fromEntries(MOVE_KEYS.map(key => [key, duelSkill(cls, key).name]));
  return (fighter, now) => {
    setText(hp, fighter.hp + ' HP');
    setStyle(bar, 'transform', 'scaleX(' + fighter.hp / MAX_HP + ')');
    setText(resource, kit.resource + ' ' + fighter.charge);
    pips.forEach((pip, i) => pip.classList.toggle('lit', i < fighter.charge));
    const tags = [];
    if (fighter.dodgeUntil > now) tags.push('Dodging');
    if (fighter.guardUntil > now) tags.push(fighter.block ? 'Guard ' + fighter.block : 'Guarding');
    else if (fighter.blockUntil > now && fighter.block) tags.push('Block ' + fighter.block);
    if (fighter.rootUntil > now) tags.push('Rooted ' + seconds(fighter.rootUntil - now));
    if (fighter.burnUntil > now && fighter.burn) tags.push('Burn ' + fighter.burn);
    if (fighter.exposeUntil > now && fighter.expose) tags.push('Exposed +' + fighter.expose);
    if (fighter.cast?.end > now && fighter.cast.key !== 'G') tags.push(names[fighter.cast.key]);
    if (fighter.mark) tags.push(fighter.mark);
    const text = tags.join(' · ') || passive || name;
    setText(effects, text);
    setAttr(effects, 'title', text);
  };
}

export function mountLiveBoard(box, { seat, users, send, onLeave, practice = false }) {
  const root = document.createElement('div');
  root.className = 'lb-board';
  root.innerHTML = `
    <div class="lb-score">
      <section></section>
      <div class="lb-clock"><span>${practice ? 'Practice' : 'Live'}</span><time role="timer"></time><b></b></div>
      <section></section>
    </div>
    <div class="lb-field">
      <canvas width="1000" height="400" aria-label="Live duel"></canvas>
      <div class="lb-notice" role="status" hidden></div>
    </div>
    <div class="lb-move">
      <div class="lb-stick" role="group" aria-label="Move with the stick, W A S D or arrow keys"><i></i></div>
      <b>Move</b>
    </div>
    <div class="lb-keys" role="group" aria-label="Combat skills"></div>
    <div class="lb-foot">
      <button type="button" class="lb-help" aria-expanded="false">Skills</button>
      <span>Move with WASD, arrows or the stick. Hold Z to attack. Move and guard to dodge.</span>
      <button type="button" class="lb-leave">${practice ? 'End practice' : 'Forfeit'}</button>
    </div>
    <div class="lb-guide" hidden tabindex="0" aria-label="Live duel controls">
      <b>The fight keeps running</b>
      <p>Move with WASD, the arrow keys or the stick. Hold Z to attack whenever your rival is in reach. Tap other skills once. Stand still and use G to guard, or move and use G to dodge.</p>
    </div>`;
  box.replaceChildren(root);
  const find = selector => root.querySelector(selector);
  const stage = mountLiveStage(find('canvas'), seat);
  const notice = find('.lb-notice'), time = find('time'), range = find('.lb-clock b'), band = find('.lb-clock span');
  const guide = find('.lb-guide'), help = find('.lb-help'), hint = find('.lb-foot span');
  const pad = find('.lb-stick'), knob = find('.lb-stick i'), strip = find('.lb-keys');
  const controls = new Map(), keys = new Set(), abort = new AbortController();
  const listen = (el, type, fn, capture = false) =>
    el.addEventListener(type, fn, { capture, signal: abort.signal });
  let cards, state, view, frame, received, serverTime, drawTime = 0, lastPaint = 0;
  let blendMs = 0, from, stale = false, closed = false;
  let stick = null, attackPointer = null, last = idle;

  function output(key = null) {
    if (closed || !state || stale || !guide.hidden || state.winner != null) return;
    let x = 0, y = 0;
    for (const k of keys) {
      if (!directions[k]) continue;
      x += directions[k][0];
      y += directions[k][1];
    }
    if (!x && !y && stick) { x = stick.x; y = stick.y; }
    if (stick) { stick.changed = false; stick.sent = realNow(); }
    const scale = Math.max(1, Math.hypot(x, y));
    x = Math.round(x / scale * 100) / 100;
    y = Math.round(y / scale * 100) / 100;
    const attack = keys.has('Z') || attackPointer !== null;
    if (!key && x === last.x && y === last.y && attack === last.attack) return;
    last = { x, y, attack, key };
    setStyle(knob, 'transform', `translate(${x * 68}%, ${y * 68}%)`);
    const z = controls.get('Z').button;
    z.classList.toggle('lb-held', attack);
    setAttr(z, 'aria-pressed', attack);
    setText(controls.get('G').label, (x || y) && state.fighters[seat].rootUntil <= drawTime ? 'Dodge' : 'Guard');
    send(last);
  }

  function release() {
    keys.clear();
    stick = null;
    attackPointer = null;
    output();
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
  listen(window, 'blur', release);
  listen(window, 'pagehide', release);
  listen(document, 'visibilitychange', () => { if (document.hidden) release(); });
  listen(window, 'resize', release);

  function keyInput(e) {
    if (closed || !root.isConnected || !state || state.winner != null) return;
    const key = String(e.key).toUpperCase(), down = e.type === 'keydown';
    if (!guide.hidden && key === 'ESCAPE') {
      e.preventDefault(); e.stopPropagation();
      if (down) showGuide(false);
      return;
    }
    if (!directions[key] && !MOVE_KEYS.includes(key)) return;
    if (down && (e.ctrlKey || e.altKey || e.metaKey || e.isComposing || e.target?.closest?.('input, select, textarea, [contenteditable]'))) return;
    if (!guide.hidden) return;
    e.preventDefault();
    e.stopPropagation();
    if (stale || (down && e.repeat) || controls.get(key)?.passive) return;
    if (down) {
      keys.add(key);
      const action = controls.get(key);
      if (action) setText(hint, action.hint);
      output(action ? key : null);
    } else if (keys.delete(key)) output();
  }
  // Capture only live controls. Tab, Escape and browser shortcuts retain
  // their usual behaviour, including closing the enclosing Arena window.
  listen(window, 'keydown', keyInput, true);
  listen(window, 'keyup', keyInput, true);

  function steer(e) {
    if (stick?.id !== e.pointerId) return;
    const dx = e.clientX - stick.cx, dy = e.clientY - stick.cy;
    const dist = Math.hypot(dx, dy);
    const speed = dist < stick.radius * .15 ? 0 : Math.min(1, (dist / stick.radius - .1) / .9);
    stick.x = speed * dx / (dist || 1);
    stick.y = speed * dy / (dist || 1);
    // Pointer moves can arrive faster than the server's input budget.
    // Sample the latest direction on the frame clock. A first press, a
    // release or a skill still sends the exact stick position immediately.
    if (e.type === 'pointerdown') output();
    else stick.changed = true;
  }
  listen(pad, 'pointerdown', e => {
    if (stick || e.button !== 0 || stale || !state || !guide.hidden) return;
    e.preventDefault();
    const r = pad.getBoundingClientRect();
    stick = { id: e.pointerId, cx: r.left + r.width / 2, cy: r.top + r.height / 2, radius: r.width * .35 };
    pad.setPointerCapture(e.pointerId);
    steer(e);
  });
  listen(pad, 'pointermove', steer);
  function lift(e) {
    if (stick?.id === e.pointerId) stick = null;
    else if (attackPointer === e.pointerId) attackPointer = null;
    else return;
    output();
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) listen(root, type, lift);
  listen(root, 'contextmenu', e => { if (e.target.closest('.lb-keys,.lb-stick')) e.preventDefault(); });

  function addSkill(cls, key) {
    const ab = duelSkill(cls, key);
    const passive = key === 'B' && !!PROFILES[cls].B.passive;
    const name = key === 'G' ? 'Guard / Dodge' : ab.name;
    const icon = key === 'G' ? skillIconSVG('defence', 40) : abilityIconHTML(ab.id, 40);
    const text = liveSkillText(cls, key);
    const button = document.createElement(passive ? 'div' : 'button');
    button.className = 'lb-skill';
    button.dataset.key = key;
    button.innerHTML = `<span class="lb-art" aria-hidden="true">${icon}</span>
      <kbd>${passive ? 'Passive' : key}</kbd><b></b><span class="lb-cd" hidden></span>`;
    const label = button.querySelector('b');
    label.textContent = key === 'Z' ? 'Hold to hit' : key === 'G' ? 'Guard' : name;
    const tip = name + ' · ' + text;
    const slot = { button, label, name, passive, hint: tip, cd: button.querySelector('.lb-cd') };
    controls.set(key, slot);
    strip.appendChild(button);
    const row = document.createElement('div');
    row.innerHTML = `<span aria-hidden="true">${icon}</span><p><b></b> </p>`;
    row.querySelector('b').textContent = passive ? 'Passive · ' + name : key + ' · ' + name + ' · ' + seconds(LIVE_CD[key]) + ' cooldown';
    row.querySelector('p').append(text);
    guide.appendChild(row);
    const describe = () => setText(hint, tip);
    listen(button, 'pointerenter', describe);
    if (passive) {
      button.classList.add('lb-passive');
      button.title = tip;
      return;
    }
    button.type = 'button';
    button.setAttribute('aria-keyshortcuts', key);
    if (key === 'Z') button.setAttribute('aria-pressed', 'false');
    listen(button, 'focus', describe);
    listen(button, 'pointerdown', e => {
      if (e.button !== 0 || stale || !guide.hidden) return;
      e.preventDefault();
      if (key === 'Z') {
        if (attackPointer !== null) return;
        attackPointer = e.pointerId;
        button.setPointerCapture(e.pointerId);
      }
      describe();
      output(key);
    });
    // Pointer activation is already handled on press. Keyboard navigation
    // and accessibility clicks without a pointer still issue one tap.
    listen(button, 'click', e => { if (!e.detail) output(key); });
  }

  function paint(now) {
    const me = state.fighters[seat], other = state.fighters[1 - seat];
    const countdown = state.start - now;
    const message = stale ? 'Waiting for connection' : countdown > 0 ? 'Get ready · ' + Math.ceil(countdown / 1000) : '';
    setText(notice, message);
    setHidden(notice, !message);
    cards.forEach((card, i) => card(state.fighters[i], now));
    setText(time, clock(state.end - Math.max(now, state.start)));
    const distance = Math.hypot(me.x - other.x, me.y - other.y);
    const canHit = distance <= reachFor(me.cls, 'Z');
    if (countdown <= 0) setText(band, bands[liveRange(distance)]);
    setText(range, canHit ? 'Z in reach' : 'Move closer');
    setText(controls.get('G').label, (last.x || last.y) && me.rootUntil <= now ? 'Dodge' : 'Guard');
    time.classList.toggle('lb-urgent', state.end - now <= 10000);
    for (const [key, slot] of controls) {
      if (slot.passive) continue;
      const remaining = Math.max(0, (me.cd[key] || 0) - now);
      const timer = remaining ? seconds(remaining) : '';
      setText(slot.cd, timer);
      setHidden(slot.cd, !timer);
      setStyle(slot.button, 'backgroundSize', '100% ' + Math.min(100, Math.round(remaining * 100 / LIVE_CD[key])) + '%');
      slot.button.classList.toggle('lb-using', me.cast?.key === key && me.cast.end > now);
      setAttr(slot.button, 'aria-label', slot.name + (key === 'Z' ? ', hold to attack' : '') + (timer ? ', ready in ' + timer : ''));
    }
  }

  function tick() {
    if (closed) return;
    if (!root.isConnected) { destroy(); return; }
    const stamp = realNow(), elapsed = stamp - received;
    if (!stale && elapsed >= STALE) { release(); stale = true; lastPaint = 0; }
    // A late packet must not rewind a cast already shown on screen.
    const now = drawTime = Math.max(drawTime, serverTime + Math.min(STALE, elapsed));
    if (!stale) {
      if (stick?.changed && stamp - stick.sent >= 40) output();
      const ratio = blendMs ? Math.min(1, elapsed / blendMs) : 1;
      for (let i = 0; i < 2; i++) {
        const target = state.fighters[i], f = view.fighters[i];
        f.x = from[i].x + (target.x - from[i].x) * ratio;
        f.y = from[i].y + (target.y - from[i].y) * ratio;
      }
      stage.update(view, now);
    }
    if (stamp - lastPaint >= 50 || !lastPaint) { paint(now); lastPaint = stamp; }
    frame = requestGameFrame(tick);
  }

  function update(next, now) {
    if (closed || (state && now < serverTime)) return;
    const stamp = realNow();
    if (!cards) {
      cards = [...root.querySelectorAll('.lb-score section')].map((node, i) =>
        fighterCard(node, next.fighters[i].cls, users[i], i === seat));
      for (const key of MOVE_KEYS) addSkill(next.fighters[seat].cls, key);
      frame = requestGameFrame(tick);
    }
    blendMs = state && stamp - received < 200 ? Math.min(75, now - serverTime) : 0;
    from = blendMs ? view.fighters : next.fighters;
    view = { ...next, fighters: next.fighters.map(f => ({ ...f })) };
    state = next;
    serverTime = now;
    received = stamp;
    if (stale) lastPaint = 0;
    stale = false;
    if (!lastPaint) { paint(now); lastPaint = stamp; }
  }

  function destroy() {
    if (closed) return;
    release();
    closed = true;
    abort.abort();
    if (frame != null) cancelGameFrame(frame);
    stage.destroy();
    root.remove();
  }
  return { update, destroy };
}
