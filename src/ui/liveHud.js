// The heads-up layer over a live battleground match: the mode, clock and
// hawker points in the top corner, a short feed of what just happened
// (knockouts, pickups, shots stopped by cover), the closing ring warning and
// a minimap. The pure helpers below are what the tests check; the DOM part
// only draws what they return. Nothing here changes the match.
import { LIVE_MODES, PICKUPS } from '../arena/liveCombat.js';
import { getLiveMap, lineOfSight } from '../arena/liveMap.js';
import { PICKUP_TINT, SOLID_LOOK, canalBridges } from './liveArt.js';
import { setHidden, setText } from './uifx.js';

const INK = '#14202b', MINE = '#74f5c4', ALLY = '#9cc8ff', FOE = '#ff9486', TAU = Math.PI * 2;
const FEED_MS = 6000, FEED_MAX = 4;
const standing = f => f.hp > 0 && !f.outAt;
const teamOf = (f, i) => f.team ?? i;
const clock = ms => {
  const s = Math.ceil(Math.max(0, ms) / 1000);
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
};

export function sideOf(state, seat, i) {
  if (i === seat) return 'mine';
  return teamOf(state.fighters[i], i) === teamOf(state.fighters[seat], seat) ? 'ally' : 'foe';
}

// The seats the minimap may show: you and your allies always, a rival only
// while one of your side who is still standing can see them past cover.
export function visibleSeats(state, seat) {
  const map = getLiveMap(state.map);
  const watchers = state.fighters.filter((f, i) => sideOf(state, seat, i) !== 'foe' && standing(f));
  const seen = new Set();
  state.fighters.forEach((f, i) => {
    if (sideOf(state, seat, i) !== 'foe') { seen.add(i); return; }
    if (standing(f) && watchers.some(w => lineOfSight(map, w, f))) seen.add(i);
  });
  return seen;
}

// The score chips: hawker points for each side (each fighter in a
// free-for-all), which side the chip belongs to, and who holds the centre.
export function pointRows(state, seat, users = []) {
  const points = state.points || [];
  const mode = state.mode || '1v1';
  const myTeam = teamOf(state.fighters[seat], seat);
  const name = i => i === seat ? 'You' : users[i] || 'Rival';
  const teams = [...new Set(state.fighters.map(teamOf))];
  return teams.map(team => {
    const members = state.fighters.map((f, i) => [f, i]).filter(([f, i]) => teamOf(f, i) === team).map(([, i]) => i);
    const label = mode === '2v2' ? (team === myTeam ? 'Your team' : 'Rivals') : name(members[0]);
    return { team, label, points: points[team] || 0, side: team === myTeam ? 'mine' : 'foe', holding: state.holder === team };
  });
}

// Lines for the feed from events newer than `seen.id`, and knockouts since
// the last look. `seen` carries what was already reported between calls.
export function feedLines(state, seat, users = [], seen = { id: -1, out: null }) {
  const name = i => i === seat ? 'You' : users[i] || 'A rival';
  const lines = [];
  const events = state.events || [];
  const first = seen.out == null;
  if (first) {
    seen.out = new Set(state.fighters.map((f, i) => standing(f) ? -1 : i).filter(i => i >= 0));
    seen.id = events.reduce((m, e) => Math.max(m, e.id ?? -1), seen.id);
    return lines;
  }
  for (const e of events) {
    if ((e.id ?? -1) <= seen.id) continue;
    seen.id = e.id;
    if (e.type === 'pickup') {
      const what = PICKUPS[e.kind]?.name || 'a pickup';
      const who = e.target ?? e.seat;
      lines.push({ text: name(who) + ' grabbed ' + what, side: sideOf(state, seat, who), kind: 'pickup' });
    } else if (e.type === 'miss' && e.label === 'Blocked by cover' && e.seat === seat) {
      lines.push({ text: 'Blocked by cover', side: 'mine', kind: 'cover' });
    }
  }
  state.fighters.forEach((f, i) => {
    if (standing(f) || seen.out.has(i)) return;
    seen.out.add(i);
    // Credit the last fighter who hurt them; the ring takes its own.
    const blow = [...events].reverse().find(e => (e.target ?? -1) === i && (e.damage > 0 || e.type === 'ring'));
    const by = blow?.type === 'ring' ? 'The ring' : blow && blow.seat !== i ? name(blow.seat) : null;
    const text = by ? by + ' knocked out ' + (i === seat ? 'you' : name(i)) : (i === seat ? 'You were' : name(i) + ' was') + ' knocked out';
    lines.push({ text, side: sideOf(state, seat, i), kind: 'knockout' });
  });
  return lines;
}

// What the ring warning says right now, or '' when there is nothing to say.
export function ringNotice(state, seat, now) {
  const rule = state.rules?.ring;
  if (!rule || state.winner != null) return '';
  const me = state.fighters[seat];
  if (now < rule.start) return rule.start - now <= 20000 ? 'The ring closes in ' + clock(rule.start - now) + ' · Head for the hawker centre' : '';
  const ring = state.ring;
  if (ring && standing(me) && Math.hypot(me.x - ring.x, me.y - ring.y) > ring.r) return 'Outside the ring · Get back in';
  return now < rule.full ? 'The ring is closing' : '';
}

// The minimap's fixed part: the estate in flat sticker colours.
function paintMiniBase(g, map, w, h) {
  const k = w / map.width;
  g.fillStyle = '#9fc77b';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#e9c98f';
  g.fillRect(0, (map.objective.y - 46) * k, w, 92 * k);
  g.fillStyle = '#5aa6c9';
  for (const r of map.water) g.fillRect(r.x * k, r.y * k, Math.max(2, r.w * k), r.h * k);
  g.fillStyle = '#c89b62';
  for (const b of canalBridges(map)) g.fillRect((b.x - 12) * k, b.y * k, (b.w + 24) * k, b.h * k);
  const zone = map.objective;
  g.beginPath();
  g.ellipse(zone.x * k, zone.y * k, zone.r * k, zone.r * k, 0, 0, TAU);
  g.fillStyle = '#f1d1b9'; g.fill();
  g.lineWidth = 1.5; g.strokeStyle = '#1f4a4f'; g.stroke();
  for (const r of map.solids) {
    g.fillStyle = (SOLID_LOOK[r.kind] || SOLID_LOOK.hdb)[1];
    g.fillRect(r.x * k, r.y * k, Math.max(2, r.w * k), Math.max(2, r.h * k));
  }
}

function mountMinimap(field, seat) {
  const canvas = document.createElement('canvas');
  canvas.className = 'lb-minimap';
  canvas.setAttribute('aria-hidden', 'true');
  field.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const base = document.createElement('canvas');
  // The board edits several HUD elements immediately before each minimap
  // update. Take the CSS size from layout once it is ready, instead of
  // forcing the browser to recalculate that layout ten times a second.
  let width, height;
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(([entry]) => {
    width = Math.round(entry.contentRect.width);
    height = Math.round(entry.contentRect.height);
  }) : null;
  observer?.observe(canvas);
  let sizeKey = '', order;
  function update(state, now, view) {
    if (!ctx) return;
    const map = getLiveMap(state.map);
    const w = width ?? canvas.clientWidth, h = height ?? canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
    const key = map.id + w + 'x' + h + '@' + dpr;
    if (key !== sizeKey) {
      canvas.width = base.width = Math.round(w * dpr);
      canvas.height = base.height = Math.round(h * dpr);
      const g = base.getContext('2d');
      g.scale(dpr, dpr);
      paintMiniBase(g, map, w, h);
      sizeKey = key;
    }
    const k = w / map.width;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(base, 0, 0);
    ctx.scale(dpr, dpr);
    const zone = map.objective;
    if (state.holder != null) {
      ctx.beginPath();
      ctx.ellipse(zone.x * k, zone.y * k, zone.r * k, zone.r * k, 0, 0, TAU);
      const mine = teamOf(state.fighters[seat], seat);
      ctx.fillStyle = state.holder === -1 ? '#ffdb7599' : state.holder === mine ? '#74f5c499' : '#ff948699';
      ctx.fill();
    }
    if (state.ring) {
      const r = state.ring;
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.ellipse(r.x * k, r.y * k, r.r * k, r.r * k, 0, 0, TAU);
      ctx.fillStyle = '#6a1d4a66';
      ctx.fill('evenodd');
      ctx.beginPath();
      ctx.ellipse(r.x * k, r.y * k, r.r * k, r.r * k, 0, 0, TAU);
      ctx.lineWidth = 2; ctx.strokeStyle = '#ff6f9a'; ctx.stroke();
    }
    for (const p of state.pickups || []) {
      if (p.readyAt > now) continue;
      ctx.beginPath(); ctx.arc(p.x * k, p.y * k, 2.6, 0, TAU);
      ctx.fillStyle = PICKUP_TINT[p.kind] || '#fff'; ctx.fill();
      ctx.lineWidth = 1; ctx.strokeStyle = INK; ctx.stroke();
    }
    if (view) {
      ctx.lineWidth = 1.5; ctx.strokeStyle = '#fffaf0';
      ctx.strokeRect(view.x0 * k, view.y0 * k, (view.x1 - view.x0) * k, (view.y1 - view.y0) * k);
    }
    const seen = visibleSeats(state, seat);
    // Draw rivals first and yourself last, on top.
    if (order?.length !== state.fighters.length) {
      order = state.fighters.map((_, i) => i).sort((a, b) => (a === seat) - (b === seat));
    }
    for (const i of order) {
      const f = state.fighters[i];
      if (!seen.has(i) || !standing(f)) continue;
      const side = sideOf(state, seat, i);
      ctx.beginPath(); ctx.arc(f.x * k, f.y * k, side === 'mine' ? 4.2 : 3.6, 0, TAU);
      ctx.fillStyle = side === 'mine' ? MINE : side === 'ally' ? ALLY : FOE; ctx.fill();
      ctx.lineWidth = 1.6; ctx.strokeStyle = INK; ctx.stroke();
    }
  }
  return { update, destroy() { observer?.disconnect(); canvas.remove(); base.width = base.height = 0; } };
}

export function mountLiveHud(field, { seat, users = [], practice = false, viewRect } = {}) {
  const root = document.createElement('div');
  root.className = 'lb-hud';
  root.innerHTML = `<div class="lb-hud-top"><b class="lb-hud-mode"></b><time class="lb-hud-time"></time></div>
    <ul class="lb-hud-points" aria-label="Hawker points"></ul>
    <ol class="lb-feed" aria-live="polite"></ol>
    <p class="lb-ring-warn" role="status" hidden></p>`;
  field.appendChild(root);
  const mode = root.querySelector('.lb-hud-mode'), time = root.querySelector('.lb-hud-time');
  const chips = root.querySelector('.lb-hud-points'), feed = root.querySelector('.lb-feed');
  const warn = root.querySelector('.lb-ring-warn');
  const minimap = mountMinimap(field, seat);
  const seen = { id: -1, out: null };
  let rows = null, painted = 0;
  // Ring danger and points use confirmed positions. The minimap follows
  // the same interpolated markers and camera that the player sees.
  function update(state, now, view = state) {
    // The old flat court has no objective, ring or cover to report.
    if (!getLiveMap(state.map).solids.length) { root.hidden = true; return; }
    setText(time, clock(state.end - Math.max(now, state.start)));
    time.classList.toggle('lb-urgent', state.end - now <= 30000);
    // Sides and seat names are fixed for this match. Only the score and
    // the current holder change as the simulated snapshots arrive.
    if (!rows) {
      setText(mode, (LIVE_MODES[state.mode]?.name || 'Match') + (practice ? ' · Practice' : ''));
      rows = pointRows(state, seat, users).map(row => {
        const li = document.createElement('li');
        li.dataset.side = row.side;
        chips.appendChild(li);
        return { li, label: row.label, team: row.team };
      });
    }
    for (const row of rows) {
      const points = state.points?.[row.team] || 0, holding = state.holder === row.team;
      if (points !== row.points) {
        row.points = points;
        setText(row.li, row.label + ' ' + points);
      }
      if (holding !== row.holding) {
        row.holding = holding;
        row.li.classList.toggle('lb-holding', holding);
      }
    }
    for (const line of feedLines(state, seat, users, seen)) {
      const li = document.createElement('li');
      li.dataset.side = line.side;
      li.dataset.kind = line.kind;
      li.dataset.at = String(now);
      li.textContent = line.text;
      feed.prepend(li);
    }
    for (const li of [...feed.children]) if (now - +li.dataset.at > FEED_MS) li.remove();
    while (feed.children.length > FEED_MAX) feed.lastElementChild.remove();
    const notice = ringNotice(state, seat, now);
    setText(warn, notice);
    setHidden(warn, !notice);
    warn.classList.toggle('lb-danger', notice.startsWith('Outside'));
    // The minimap needs no more than ten frames a second.
    if (now - painted >= 100 || now < painted) { minimap.update(view, now, viewRect?.()); painted = now; }
  }
  return { update, destroy() { minimap.destroy(); root.remove(); } };
}
