// Device-local HUD placement only. Session counters never go into a character
// save. All time here follows the simulated clock, including replayed work.
import { ITEMS } from '../data/items.js';
import { SKILLS, SKILL_BY_ID } from '../data/skills.js';
import { skillXpForLevel, maxLevelFor } from '../data/xp.js';
import { RARE_FINDS } from '../game/collection.js';
import { hudSkillIcon } from '../render/icons.js';
import { hudNumber } from '../core/utils.js';

const MINUTE = 60000, BARS = 15;
const available = SKILLS.filter(s => !s.hidden).sort((a,b) => a.name.localeCompare(b.name));
const text = (el, value) => { if (el.textContent !== value) el.textContent = value; };
const fmt = n => Math.round(n).toLocaleString('en-GB');
const short = n => n >= 100000 ? hudNumber(n) : fmt(n);
const rate = (value, ms) => ms >= 10000 ? 3600000 * value / ms : null;
const showRate = n => n == null ? '—' : short(n);
function duration(ms) {
  const t = Math.max(0, Math.ceil(ms / 1000));
  if (t < 60) return t + 's';
  if (t < 3600) return Math.floor(t / 60) + 'm ' + t % 60 + 's';
  return fmt(Math.floor(t / 3600)) + 'h ' + Math.floor(t / 60) % 60 + 'm';
}

class TrainingSession {
  constructor(game) {
    this.game = game;
    this.start = this.stamp = game.playMs || 0;
    this.zone = game.currentZoneName || 'Singapore';
    this.visits = new Map();
    this.skills = new Map();
    this.last = { ...game.skills.xp };
    this.targets = new Map();
    this.pins = new Set();
    game.bus.on('xp', ({ skill, total, amount }) => {
      // At cap, pet rolls still receive XP. Count only what was credited.
      const gain = Math.min(amount, total - (this.last[skill] ?? total - amount));
      this.last[skill] = total;
      if (gain > 0) this.credit(skill, gain, 0);
    });
    game.bus.on('skill-yield', ({ skill, id, qty }) => {
      if (qty > 0 && ITEMS[id] && id !== 'coins') this.credit(skill, 0, qty, id);
    });
  }
  advance() {
    const now = this.game.playMs || 0;
    if (now > this.stamp) this.visits.set(this.zone, (this.visits.get(this.zone) || 0) + now - this.stamp);
    this.stamp = now;
    this.zone = this.game.currentZoneName || 'Singapore';
  }
  row(skill, reset = false) {
    if (reset || !this.skills.has(skill)) {
      this.skills.set(skill, {
        since: reset ? this.stamp : this.start,
        before: reset ? new Map(this.visits) : null,
        xp: 0, count: 0, value: 0, rare: 0, locations: new Map(), trace: Array(BARS),
      });
    }
    return this.skills.get(skill);
  }
  credit(skill, xp, count, id) {
    if (!SKILL_BY_ID[skill] || SKILL_BY_ID[skill].hidden) return;
    this.advance();
    const r = this.row(skill);
    r.xp += xp;
    r.count += count;
    if (count) {
      r.value += (ITEMS[id].value || 0) * count;
      if (RARE_FINDS[skill]?.includes(id)) r.rare += count;
    }
    if (!r.locations.has(this.zone)) r.locations.set(this.zone, { xp: 0, count: 0 });
    const zone = r.locations.get(this.zone);
    zone.xp += xp;
    zone.count += count;
    const minute = Math.floor((this.stamp - r.since) / MINUTE), i = minute % BARS;
    if (r.trace[i]?.minute !== minute) r.trace[i] = { minute, xp: 0 };
    r.trace[i].xp += xp;
    this.recent = skill;
  }
  target(skill) {
    return this.targets.get(skill) ?? Math.min(maxLevelFor(skill), this.game.skills.level(skill) + 1);
  }
  eta(skill) {
    const r = this.row(skill);
    const left = skillXpForLevel(this.game.skills, skill, this.target(skill)) - this.game.skills.xp[skill];
    if (left <= 0) return 'Reached';
    const hourly = rate(r.xp, this.stamp - r.since);
    return hourly ? '~' + duration(3600000 * left / hourly) : 'Measuring';
  }
  areas(r) {
    return Array.from(r.locations, ([name, area]) => {
      const ms = (this.visits.get(name) || 0) - (r.before?.get(name) || 0);
      return { name, ms, ...area, hourly: rate(area.xp, ms) };
    }).sort((a,b) => (b.hourly || 0) - (a.hourly || 0) || b.xp - a.xp);
  }
}

// The last 15 minutes are a fixed ring per skill. Empty minutes remain
// visible so walking between areas is reflected in the graph.
function drawChart(host, session, r) {
  const now = Math.floor((session.stamp - r.since) / MINUTE);
  const samples = Array.from({ length: BARS }, (_, i) => {
    const minute = now - BARS + 1 + i;
    const sample = r.trace[minute % BARS];
    return sample?.minute === minute ? sample.xp : 0;
  });
  const peak = Math.max(0, ...samples);
  samples.forEach((value, i) => {
    const bar = host.children[i];
    const when = i === BARS - 1 ? 'This minute' : (BARS - 1 - i) + ' min ago';
    bar.style.height = Math.max(3, peak ? value / peak * 100 : 0) + '%';
    bar.title = when + ' · ' + fmt(value) + ' XP';
    bar.classList.toggle('filled', value > 0);
  });
  host.setAttribute('aria-label', 'XP per minute. Last 15 minutes including this one, oldest first. ' + samples.map(fmt).join(', '));
}

function statCard(label, key) {
  return '<div><span>' + label + '</span><strong data-stat="' + key + '">—</strong></div>';
}
function openSession(ui, session, initial) {
  const game = ui.game;
  let selected = initial || session.recent || 'mining';
  ui.openModal('Session statistics', body => {
    body.innerHTML = `<section class="ds-board">
      <header><div><span>Session time</span><strong data-stat="time"></strong></div>
        <label>View skill<select aria-label="View skill">${available.map(s => '<option value="' + s.id + '">' + s.name + '</option>').join('')}</select></label></header>
      <div class="ds-skill"><span class="ds-icon"></span><b data-stat="name"></b>
        <button type="button" class="ds-pin">Pin</button>
        <button type="button" class="ds-reset">Reset skill</button></div>
      <div class="ds-cards">${statCard('XP gained', 'xp') + statCard('XP per hour', 'hour') + statCard('Items', 'items') + statCard('Items per hour', 'pace') + statCard('Est. value', 'value') + statCard('Rare finds', 'rare')}</div>
      <div class="ds-target"><label>Target level<input type="number" min="1" step="1"></label>
        <button type="button">Next level</button>
        <div><span>Time to goal</span><strong data-stat="eta"></strong></div>
      </div>
      <div class="ds-trend"><span>XP per minute</span><span>Last 15 min</span></div>
      <div class="ds-chart" role="img">${'<i></i>'.repeat(BARS)}</div>
      <div class="ds-trend"><span>Training areas</span><span data-stat="elapsed"></span></div>
      <table><thead><tr><th>Area</th><th>Time</th><th>XP/h</th><th>Items</th></tr></thead><tbody class="ds-areas"></tbody></table>
      <div class="ds-trend"><span>Skills this session</span><span>Pin up to 3</span></div>
      <table><thead><tr><th>Skill</th><th>XP</th><th>XP/h</th><th>Items</th></tr></thead><tbody class="ds-all"></tbody></table>
      <small>Rates appear after 10 seconds. Each area includes time spent there between actions. Estimates use your average since starting or resetting this skill. Item counts cover gathering and workshop output. Value uses base prices before costs. Rare finds follow the Collection log. Reloading starts a new session.</small>
    </section>`;
    const root = body.querySelector('.ds-board');
    const find = sel => root.querySelector(sel);
    const desktop = window.matchMedia('(pointer: fine)');
    const fields = Object.fromEntries(Array.from(root.querySelectorAll('[data-stat]'), el => [el.dataset.stat, el]));
    const picker = find('select'), goal = find('input'), pin = find('.ds-pin'), reset = find('.ds-reset');
    const areas = find('.ds-areas'), all = find('.ds-all');
    let confirmUntil = 0;
    function rowAt(table, i, label, skill) {
      let row = table.rows[i];
      if (!row) {
        row = table.insertRow();
        for (let n = 0; n < 4; n++) row.insertCell();
        if (skill) {
          const btn = row.cells[0].appendChild(document.createElement('button'));
          btn.type = 'button';
          btn.addEventListener('click', () => select(btn.dataset.skill));
        }
      }
      if (skill) {
        const button = row.cells[0].firstChild;
        button.dataset.skill = skill;
        text(button, label);
        row.classList.toggle('selected', selected === skill);
      } else text(row.cells[0], label);
      return row.cells;
    }
    function paint() {
      if (!root.isConnected) return;
      session.advance();
      const r = session.row(selected);
      const elapsed = session.stamp - r.since;
      const info = {
        time: duration(session.stamp - session.start),
        name: SKILL_BY_ID[selected].name + ' · Lv ' + fmt(game.skills.level(selected)),
        xp: short(r.xp), hour: showRate(rate(r.xp, elapsed)), items: short(r.count),
        pace: showRate(rate(r.count, elapsed)), value: short(r.value) + ' coins',
        rare: RARE_FINDS[selected] ? fmt(r.rare) : '—', elapsed: duration(elapsed) + ' tracked', eta: session.eta(selected),
      };
      for (const key in info) text(fields[key], info[key]);
      for (const [key, value] of [['xp',r.xp], ['items',r.count], ['value',r.value]]) fields[key].title = fmt(value);
      if (document.activeElement !== goal) goal.value = session.target(selected);
      const pinned = session.pins.has(selected);
      pin.hidden = !desktop.matches;
      pin.disabled = !pinned && session.pins.size >= 3;
      text(pin, pinned ? 'Unpin' : pin.disabled ? '3 pinned' : 'Pin');
      pin.setAttribute('aria-pressed', String(pinned));
      text(reset, performance.now() < confirmUntil ? 'Confirm reset' : 'Reset skill');
      drawChart(find('.ds-chart'), session, r);
      const places = session.areas(r);
      const limit = Math.max(1, places.length);
      for (let i = 0; i < limit; i++) {
        const z = places[i];
        const cells = rowAt(areas, i, z?.name || 'No gains yet');
        text(cells[1], z ? duration(z.ms) : '—');
        text(cells[2], showRate(z?.hourly));
        text(cells[3], z ? short(z.count) : '—');
      }
      while (areas.rows.length > limit) areas.deleteRow(-1);
      let i = 0;
      for (const [skill, row] of session.skills) {
        if (!(row.xp || row.count || selected === skill || session.pins.has(skill))) continue;
        const cells = rowAt(all, i++, SKILL_BY_ID[skill].name, skill);
        text(cells[1], short(row.xp));
        text(cells[2], showRate(rate(row.xp, session.stamp - row.since)));
        text(cells[3], short(row.count));
      }
      while (all.rows.length > i) all.deleteRow(-1);
    }
    function select(skill) {
      selected = skill;
      picker.value = skill;
      confirmUntil = 0;
      goal.max = maxLevelFor(skill);
      goal.value = session.target(skill);
      find('.ds-icon').innerHTML = hudSkillIcon(skill, 32);
      paint();
    }
    picker.addEventListener('change', () => select(picker.value));
    goal.addEventListener('change', () => {
      const value = Math.min(maxLevelFor(selected), Math.max(1, Math.round(goal.valueAsNumber)));
      if (Number.isFinite(value)) session.targets.set(selected, value);
      goal.value = session.target(selected);
      paint();
    });
    find('.ds-target button').addEventListener('click', () => {
      session.targets.delete(selected);
      paint();
    });
    pin.addEventListener('click', () => {
      if (session.pins.has(selected)) session.pins.delete(selected);
      else if (session.pins.size < 3) session.pins.add(selected);
      session.drawPin();
      paint();
    });
    reset.addEventListener('click', () => {
      if (performance.now() < confirmUntil) {
        session.advance();
        session.row(selected, true);
        confirmUntil = 0;
        session.drawPin();
      } else confirmUntil = performance.now() + 4000;
      paint();
    });
    session.redraw = () => {
      if (root.isConnected && body.contains(root) && ui.modal) paint();
      else session.redraw = null;
    };
    select(selected);
  });
}

function installPins(ui, session, root) {
  const panel = document.createElement('aside');
  panel.id = 'desk-stats-pin';
  panel.hidden = true;
  panel.innerHTML = '<div class="ds-drag">Session · drag to move</div><div class="ds-pins"></div>';
  root.appendChild(panel);
  const handle = panel.firstElementChild, slots = panel.lastElementChild;
  const key = 'ss_desktop_session_placement';
  let point = null, drag = null;
  try {
    const stored = JSON.parse(localStorage.getItem(key));
    if (Number.isFinite(stored?.x) && Number.isFinite(stored?.y)) point = stored;
  } catch { /* Keep the default position. */ }
  function place() {
    if (panel.hidden) return;
    const width = Math.max(1, root.clientWidth - panel.offsetWidth - 16);
    const height = Math.max(1, root.clientHeight - panel.offsetHeight - 16);
    if (!point) {
      const chatTop = document.getElementById('chatbox')?.getBoundingClientRect()?.top ?? height;
      point = { x: 0, y: Math.min(.56, (chatTop - panel.offsetHeight - 22) / height) };
    }
    panel.style.left = (8 + Math.min(1, Math.max(0, point.x)) * width) + 'px';
    panel.style.top = (8 + Math.min(1, Math.max(0, point.y)) * height) + 'px';
  }
  handle.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    e.preventDefault();
    handle.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x: e.clientX - panel.offsetLeft, y: e.clientY - panel.offsetTop };
  });
  handle.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    point = { x: (e.clientX - drag.x - 8) / Math.max(1, root.clientWidth - panel.offsetWidth - 16),
      y: (e.clientY - drag.y - 8) / Math.max(1, root.clientHeight - panel.offsetHeight - 16) };
    place();
  });
  handle.addEventListener('lostpointercapture', () => {
    drag = null;
    try { localStorage.setItem(key, JSON.stringify(point)); } catch { /* This visit only. */ }
  });
  window.addEventListener('resize', place);
  panel.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn || ui.modal?.locked) return;
    if (btn.dataset.open) openSession(ui, session, btn.dataset.open);
    else {
      session.pins.delete(btn.dataset.remove);
      session.drawPin();
    }
  });
  let signature;
  session.drawPin = () => {
    const ids = [...session.pins].join(',');
    if (ids !== signature) {
      signature = ids;
      panel.hidden = !ids;
      slots.innerHTML = [...session.pins].map(skill => `<div>
        <button type="button" data-open="${skill}">${hudSkillIcon(skill, 26)}
          <span>${SKILL_BY_ID[skill].name}<small></small></span>
        </button>
        <button type="button" data-remove="${skill}" aria-label="Unpin ${SKILL_BY_ID[skill].name}">×</button>
      </div>`).join('');
      place();
    }
    let i = 0;
    for (const skill of session.pins) {
      const r = session.row(skill);
      const xp = showRate(rate(r.xp, session.stamp - r.since));
      text(slots.children[i++].querySelector('small'), xp + ' XP/h · Lv ' + fmt(session.target(skill)) + ' ' + session.eta(skill));
    }
  };
}

export function installDeskStats(ui) {
  const game = ui.game;
  const session = new TrainingSession(game);
  ui.openDeskStats = () => openSession(ui, session);
  const root = document.getElementById('game-root');
  installPins(ui, session, root);
  const tabs = document.getElementById('chat-tabs');
  if (tabs) {
    const button = document.createElement('button');
    button.id = 'desk-session-open';
    button.type = 'button';
    button.textContent = 'Session';
    button.title = 'Track XP, items and training goals';
    button.addEventListener('click', ui.openDeskStats);
    tabs.appendChild(button);
  }
  game.bus.on('tick', () => {
    session.advance();
    // Background catch-up can simulate hundreds of ticks together. Only
    // refresh the visible UI after that group of gains reaches the screen.
    if ((!session.pins.size && !session.redraw) || document.hidden) return;
    ui._coalesce('session-statistics', () => {
      if (session.pins.size) session.drawPin();
      session.redraw?.();
    });
  });
}
