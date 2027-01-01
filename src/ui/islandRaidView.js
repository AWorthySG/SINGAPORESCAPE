// A raid paints the party's latest server frame. The only clocks we advance
// here are poses, visual effects and countdowns. No hit rolls or auto attacks.
import { MobileBattleBudget, mobileBattleDpr, mobileBattleEnabled } from '../render/mobileBattle.js';
import { LINK_MS, RAID_BOSSES, RAID_HINTS, RAID_COOLDOWNS, raidKit, raidPair } from '../arena/islandRaid.js';
import { CLASS_BY_ID, starterWeapon } from '../data/classes.js';
import { classAttackArt } from '../data/classAttackArt.js';
import { vehiclePassive } from '../data/abilities.js';
import { NPCS } from '../data/npcs.js';
import { abilityIconHTML } from '../render/icons.js';
import { drawCreature, bossPortraitSrc } from '../render/sprites.js';
import { drawClassAttack } from '../render/classAttackFx.js';
import { arenaFlightProgress, arenaShot, arenaVolley, captureArenaHands } from '../render/skills/arenaFx.js';
import { drawFlight } from '../render/skills/flight.js';
import { duelSkill } from './duelSkills.js';
import { drawClassHero, swingActor } from './title.js';
import { strikeInfo } from './combatModels.js';
import { motionReduced } from './uifx.js';

const moves = ['attack', 'skill', 'guard', 'aid'];
const keys = 'QWER';
const INPUT_MS = 150;

// A short grace window for a single deliberate press. The server still
// owns every cooldown, including the shared Attack/Skill recovery.
export function raidInputState(raid, me, id, now, stale = false) {
  if (stale || !me?.hp || raid.status !== 'active' || now < raid.startsAt || now >= raid.endsAt ||
      !moves.includes(id) || (id === 'aid' && !raid.players.some(p => p.hp < p.maxHp))) return 'locked';
  const wait = me.cd[id] - now;
  return wait <= 0 ? 'ready' : wait <= INPUT_MS ? 'queue' : 'locked';
}

// Expiry uses the local clock, the cooldown uses the party clock. A
// teammate's combo can shorten recovery. A later cooldown is a new turn.
export function raidQueuedState(raid, me, pending, now, time, interrupted = false) {
  if (interrupted || !me || time > pending.expires || me.cd[pending.id] > pending.ready) return 'locked';
  return raidInputState(raid, me, pending.id, now);
}

function meter(el, axis, progress) {
  const value = 'scale' + axis + '(' + progress + ')';
  if (el.style.transform !== value) el.style.transform = value;
}
const ink = '#152535', mint = '#72f2b4', danger = '#ff7669', gold = '#ffdb72';
const scene = {
  merlion: ['sentosa-beach', 'sand'],
  night_safari_tiger: ['bukit-timah', 'darkgrass'],
  mangrove_hydra: ['macritchie-reservoir', 'wood'],
};
const impact = {
  merlion: { motif: 'ripple', color: '#299cf6', bright: '#cdffff' },
  night_safari_tiger: { motif: 'claws', color: '#ff8139', bright: '#fffaba' },
  mangrove_hydra: { motif: 'hex', color: '#8d4fbd', bright: '#d1ff7c' },
};
const ratio = (n, max) => Math.max(0, Math.min(1, n / (max || 1)));
const set = (el, value) => { if (el.textContent !== value) el.textContent = value; };
const seconds = ms => (Math.ceil(Math.max(0, ms) / 100) / 10).toFixed(1) + 's';
function clock(ms) {
  const s = Math.ceil(Math.max(0, ms) / 1000);
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

// A marker stays underneath each hero's home position during a lunge.
// A short landscape phone has room for one rank, a laptop for two.
function formation(width, height, count) {
  const wide = width > height * 1.28;
  const single = height < 225 || count < 3;
  const cols = wide && !single ? 2 : count;
  const span = wide ? width * .59 : Math.min(width, height * 1.4);
  const cell = span / cols;
  const boss = Math.min(width * (wide ? .28 : .49), height * (wide ? .64 : .35), 310);
  const size = Math.max(18, Math.min(cell * .59, height * (wide && single ? .43 : .24), 110));
  return {
    width, height,
    x: width * (wide ? .78 : .5), y: height * (wide ? .54 : .262), boss, size,
    point(i) {
      if (!wide) return [(width - span) / 2 + (i + .5) * cell, height * .77 + Math.sin((i + .5) / count * Math.PI) * height * .055];
      if (single) return [(i + .5) * cell, height * .59];
      return [cell * (i === 2 && count === 3 ? 1 : .54 + i % 2) + (i < 2 ? size * .18 : 0),
        i < 2 ? height * .36 : Math.min(height * .8, height - 58)];
    },
    tag: Math.min(160, cell * .95),
  };
}

function ring(ctx, x, y, radius, color, arc = 1) {
  ctx.beginPath();
  ctx.ellipse(x, y, radius, radius * .28, 0, -Math.PI / 2, Math.PI * (arc * 2 - .5));
  ctx.lineWidth = 6;
  ctx.strokeStyle = ink;
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.stroke();
}

function play(actor, p, now) {
  actor.last = p.lastAt;
  const { weapon, style } = CLASS_BY_ID[p.cls];
  const attack = p.lastAction === 'attack' || p.lastAction === 'skill';
  const key = { skill: 'T', guard: 'G' }[p.lastAction];
  const skill = key ? duelSkill(p.cls, key) : p.lastAction === 'aid' ? { id: 'second_wind' } : {};
  const close = attack && (style === 'dance' || style === 'melee');
  const volley = attack && !close ? arenaVolley(p.cls, weapon, skill.id) : null;
  const effect = { ...classAttackArt(p.cls, skill, attack ? 'hit' : 'support', weapon),
    key, stage: attack ? 'hit' : 'support', weaponType: weapon, size: key === 'T' ? 1.15 : .74 };
  actor.action = { now, volley, attack, close, weapon, skill, effect };
  swingActor(actor, now, {
    id: key === 'G' ? 'arena_guard' : skill.id, strike: attack, duration: key === 'T' ? 620 : 475,
    capture(frame, time) {
      frame.look = { faceX: actor.fx, elevation: actor.elevation };
      if (volley) return captureArenaHands(volley, frame, time);
    },
  });
}

// Reuse the world's hand markers, ammunition, magic and job-specific tools.
// Canvas coordinates here are rig units relative to this particular fighter.
function cast(ctx, a, p, tx, ty, time) {
  const { volley, attack, effect, weapon, skill } = a;
  let impact = a.now + 205;
  if (volley) {
    impact = Infinity;
    const m = ctx.getTransform();
    for (const release of volley.releases) {
      if (!release) continue;
      if (!release.shot) {
        const hand = volley.rodTip?.x == null ? release.hand : volley.rodTip;
        const x = hand.x == null ? 14 * Math.sign(tx) : (hand.x - m.e) / m.a;
        const y = hand.y == null ? -17 : (hand.y - m.f) / m.d;
        const thrown = volley.kind === 'shuriken' ? starterWeapon(p.cls) : null;
        release.shot = arenaShot(weapon, volley.kind, x, y, tx, ty, tx - x, ty - y, skill.id, thrown, release);
        release.shot.color ??= effect.color;
        release.shot.fromCaster = volley.kind === 'bullet';
      }
      const shot = release.shot;
      const age = time - release.at;
      if (age < shot.maxLife) drawFlight(ctx, shot, arenaFlightProgress(shot, age), { rodTip: volley.rodTip });
      impact = Math.min(impact, release.at + (shot.hitAt ?? shot.maxLife));
    }
  }
  const u = (time - impact) / 320;
  if (u >= 0 && u < 1) {
    effect.angle = Math.atan2(ty + 18, tx);
    drawClassAttack(ctx, effect, attack ? tx : 0, attack ? ty : -25, u, true);
  }
}

function playerSlot(stage, p, mine, i) {
  const el = document.createElement('div');
  el.className = 'ir-tag' + (mine ? ' ir-self' : '');
  el.innerHTML = '<strong></strong><b></b><div><i></i><span></span></div>';
  el.querySelector('b').textContent = mine ? 'You' : p.name;
  el.title = p.name + ' · ' + CLASS_BY_ID[p.cls].name;
  stage.append(el);
  return { el, state: el.querySelector('strong'), fill: el.querySelector('i'), hp: el.querySelector('span'),
    actor: { classId: p.cls, phase: i * 521 }, health: p.hp, changed: 0, delta: 0 };
}

function fighter(ctx, frame, slot, p, index) {
  const { layout: l, raid, time, mine, calm, now } = frame;
  const { actor, el } = slot;
  let [x, y] = l.point(index);
  const mounted = !!vehiclePassive(p.cls);
  const scale = l.size / (mounted ? 80 : 54);
  const target = raid.warning?.targets.includes(p.id);
  const guard = p.guardUntil > now;
  const label = p.hp <= 0 ? 'Down' : guard ? 'Guard' : target ? 'Marked' : '';
  if (slot.label !== label) {
    slot.label = label;
    set(slot.state, label);
    el.dataset.status = label;
  }
  if (slot.layout !== l) {
    slot.layout = l;
    el.style.width = l.tag + 'px';
    el.style.left = x + 'px';
    el.style.top = (y + l.size * .09) + 'px';
  }
  if (slot.health !== p.hp) {
    slot.delta = p.hp - slot.health;
    slot.changed = time;
    slot.health = p.hp;
  }
  const tone = guard ? '#8ee5ff' : target ? danger : p.id === mine ? gold : mint;
  ring(ctx, x, y, l.size * .46, tone);
  // A targeted ring contracts onto each marked player, even when the
  // attack has multiple targets in different ranks.
  if (target && !calm) {
    const w = raid.warning;
    const t = ratio(w.hitsAt - now, w.hitsAt - w.startedAt);
    ring(ctx, x, y, l.size * (.46 + .27 * t), guard ? '#b4ffff' : '#ffd88a');
    slot.incoming = { key:w.key, at: w.hitsAt, blocked: p.guardUntil >= w.hitsAt };
  } else if (slot.incoming && raid.now < slot.incoming.at) {
    slot.incoming = null; // a broken cast cannot land
  }
  if (p.lastAt && p.lastAt !== actor.last && now - p.lastAt < 850) play(actor, p, time);
  const a = actor.action, age = a ? time - a.now : Infinity;
  actor.fx = x < l.x ? 1 : -1;
  if (!calm && p.hp > 0 && a?.close && age < 555) {
    const approach = ratio(age, 180) * ratio(555 - age, 265);
    x += (l.x - x - actor.fx * (l.boss * .32 + l.size * .34)) * approach;
    y += (l.y + l.boss * .24 - y) * approach;
  }
  const tx = (l.x - x) / scale, ty = (l.y - y) / scale;
  actor.elevation = (ty + 17) / (Math.hypot(tx, ty + 17) || 1);
  if (frame.subject) {
    const u = age / (actor.playback?.duration || 475);
    const active = u < 1 && p.hp > 0;
    const next = slot.incoming?.at;
    if (active) a.model ??= strikeInfo(p.cls, a.skill.id, actor.swings, a.attack, a.volley);
    const elapsed = time - slot.changed;
    frame.subject.team.push({
      x, y, size:l.size, classId:p.cls, visitor:p.id, mine:p.id === mine, down:p.hp <= 0, guard,
      hurt:slot.delta < 0 ? ratio(235-elapsed,235) : 0,
      walk:active && a.close && (age < 160 || age > 323) && !calm ? 1 : 0,
      ...(active ? { ...a.model, u } : null),
      threat:next && now-next<=420 ? { key:slot.incoming.key, blocked:slot.incoming.blocked,
        dt:raid.now<next?Math.min(-1,now-next):now-next } : null,
    });
    if (slot.delta && elapsed < 880) frame.subject.numbers.push([slot.delta,x,y-l.size*.87-(calm?0:elapsed/44),l.size]);
    return;
  }
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale);
  if (p.hp <= 0) ctx.globalAlpha = .4;
  drawClassHero(ctx, actor, 0, 0, time, calm || p.hp <= 0);
  if (!calm && p.hp > 0 && age < 1100) cast(ctx, a, p, tx, ty, time);
  if (guard && p.hp > 0) {
    ctx.beginPath();
    ctx.arc(0, -18, mounted ? 42 : 30, 0, Math.PI * 2);
    ctx.fillStyle = '#60dfff35'; ctx.fill();
    ctx.lineWidth = 1.7; ctx.strokeStyle = '#cfffff'; ctx.stroke();
  }
  ctx.restore();
  if (slot.incoming && !calm && raid.now >= slot.incoming.at) {
    const u = (now - slot.incoming.at) / 345;
    if (u < 1) {
      const mark = slot.incoming.blocked ? { motif: 'guard', color: '#6dc6ee', bright: '#eaffff' } : impact[raid.bossId];
      ctx.save();
      ctx.translate(x, y - l.size * .4);
      ctx.scale(l.size / 49, l.size / 49);
      drawClassAttack(ctx, { ...mark, stage: 'hit', angle: Math.atan2(y - l.y, x - l.x) }, 0, 0, u, true);
      ctx.restore();
    } else slot.incoming = null;
  }
  const elapsed = time - slot.changed;
  if (slot.delta && elapsed < 880) {
    const lift = calm ? 0 : elapsed / 44;
    value(ctx, slot.delta, x, y - l.size * .87 - lift, l.size);
  }
}

function value(ctx, n, x, y, size) {
  const label = n > 0 ? '+' + n : String(n);
  ctx.font = '1000 ' + Math.round(Math.min(31, Math.max(15, size * .29))) + 'px Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = ink; ctx.lineWidth = 4;
  ctx.strokeText(label, x, Math.max(17, y));
  ctx.fillStyle = n > 0 ? mint : '#ffdf7f';
  ctx.fillText(label, x, Math.max(17, y));
}

// A separate band keeps the interrupt and guard prompts visible while
// players coordinate. Reserve its height so targets never jump mid-fight.
function teamPrompt(raid, me, now) {
  const opener = raid.link?.until > now && raid.players.find(p => p.id === raid.link.id && p.hp);
  if (opener && me.hp && me.cd.skill < raid.link.until) {
    const pair = raidPair(opener.cls, me.cls);
    if (pair) return {
      heading: pair.name + ' · ' + seconds(raid.link.until - now),
      text: 'Use your skill with ' + opener.name, colour: pair.colour, ready: true,
      progress: (raid.link.until - now) / LINK_MS,
    };
  }
  const c = raid.combo;
  if (c && now - c.at < 2300) {
    const pair = raidPair(raid.players.find(p => p.id === c.from)?.cls, raid.players.find(p => p.id === c.to)?.cls);
    if (pair) return { heading: '★ ' + pair.name, text: pair.detail, colour: pair.colour };
  }
  if (opener?.id === me.id) return { heading: 'Skill ready to pair', text: 'Waiting for a teammate · ' + seconds(raid.link.until - now) };
  return { heading: 'Team skill', text: 'Use two different classes’ skills within ' + LINK_MS / 1000 + 's' };
}

function tandem(ctx, { raid, now, layout: l }) {
  const event = raid.combo;
  const phase = (now - event.at) / 920;
  if (phase < 0 || phase >= 1) return;
  const indices = [event.from, event.to].map(id => raid.players.findIndex(p => p.id === id));
  if (indices.includes(-1)) return;
  const pair = raidPair(...indices.map(i => raid.players[i].cls));
  if (!pair) return;
  ctx.save();
  ctx.lineCap = 'round';
  const support = ['rescue', 'tempo', 'cover'].includes(pair.effect);
  const [x0, y0] = l.point(indices[0]), [x1, y1] = l.point(indices[1]);
  const tx = support ? (x0 + x1) / 2 : l.x;
  const ty = support ? (y0 + y1) / 2 - l.size * .7 : l.y;
  const u = Math.min(1, phase * 1.7);
  ctx.globalAlpha = Math.min(1, (1 - phase) * 3);
  for (const [side, index] of indices.entries()) {
    const [x, y] = l.point(index);
    const px = t => x + (tx - x) * t + Math.sin(Math.PI * t) * l.size * (side ? .5 : -.5);
    const py = t => y - l.size * .35 + (ty - y + l.size * .35) * t - Math.sin(Math.PI * t) * l.size;
    ctx.beginPath();
    for (let i = 0; i <= 18; i++) {
      const t = Math.max(0, u - (18 - i) / 32);
      ctx.lineTo(px(t), py(t));
    }
    ctx.lineWidth = Math.max(4, l.size * .09);
    ctx.strokeStyle = pair.colour; ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    if (support && u === 1) ring(ctx, x, y, l.size * (phase - .14), pair.colour);
  }
  if (u === 1) {
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6, radius = (phase - .56) * l.size * (support ? 1.4 : 2.6);
      ctx.fillStyle = i % 2 ? pair.colour : '#fff';
      ctx.beginPath();
      ctx.arc(tx + Math.cos(a) * radius, ty + Math.sin(a) * radius, Math.max(2, l.size * .04), 0, 2 * Math.PI);
      ctx.fill();
    }
  }
  ctx.restore();
}

function paint(ctx, frame, slots, boss) {
  const { layout: l, raid, now, time, calm } = frame;
  const def = NPCS[raid.bossId], warning = raid.warning;
  if (boss.health !== raid.hp) {
    boss.delta = raid.hp - boss.health;
    boss.changed = time;
    boss.health = raid.hp;
  }
  if (warning) boss.hitAt = warning.hitsAt;
  else if (boss.hitAt > now + 100) boss.hitAt = 0; // interrupted
  const attack = (now - boss.hitAt + 270) / 560;
  const y = l.y + l.boss * .42;
  const tone = warning ? danger : raid.phase === 2 ? '#ffbe77' : '#fff1c5';
  ring(ctx, l.x, y, l.boss * .56, tone);
  if (warning) ring(ctx, l.x, y, l.boss * .63, gold, ratio(warning.hitsAt - now, warning.hitsAt - warning.startedAt));
  const { subject, view } = frame;
  if (subject) subject.foe = {
    id:raid.bossId, x:l.x, y, size:l.boss*.901, hp:raid.hp, maxHp:raid.maxHp,
    attack:attack>=0 && attack<=1 ? attack : 0, windup:!!warning, phase:raid.phase,
    hurt:boss.delta < 0 ? ratio(240-(time-boss.changed),240) : 0,
  };
  else drawCreature(ctx, raid.bossId, l.x, l.y, {
    boss: true, sprite: def.sprite, family: def.family, color: def.color, scale: l.boss / 36,
    fx: -1, time, calm, windup: !!warning, windAge: now - warning?.startedAt,
    attackK: attack >= 0 && attack <= 1 ? attack : -1,
  });
  raid.players.forEach((p, i) => fighter(ctx, frame, slots.get(p.id), p, i));
  if (subject) {
    if (raid.combo && !calm) {
      const { from, to, at } = raid.combo;
      const elapsed = (now - at) / 920;
      if (elapsed > 0 && elapsed < 1) subject.combo = { from, to, elapsed };
    }
    // Draw once over the rings already on the field. The portrait pass
    // resets the pixel transform for the copy and restores it for numbers.
    if (!view.portrait(ctx,{subject,time:calm ? 0 : time/1000})) {
      ctx.clearRect(0,0,l.width,l.height);
      return paint(ctx,{...frame,subject:null},slots,boss);
    }
    for (const number of subject.numbers) value(ctx,...number);
  }
  if (raid.combo && !calm && !subject) tandem(ctx, frame);
  if (boss.delta && time - boss.changed < 650) value(ctx, boss.delta, l.x, l.y - l.boss * .39, l.boss);
  return !!subject;
}

function actionButton(el, id, cls) {
  const kit = raidKit(cls);
  const name = { attack: 'Attack', skill: kit.name, guard: 'Guard', aid: 'Aid' }[id];
  const detail = id === 'skill' ? kit.description : RAID_HINTS[id];
  const art = { attack: 'power_strike', skill: duelSkill(cls, 'T')?.id || 'heroic_strike', guard: 'brace', aid: 'second_wind' }[id];
  const key = keys[moves.indexOf(id)];
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.move = id;
  button.title = name + ' (' + key + ') · ' + detail;
  button.setAttribute('aria-keyshortcuts', key + ' ' + (moves.indexOf(id) + 1));
  button.setAttribute('aria-label', button.title);
  button.innerHTML = '<kbd>' + key + '</kbd><span class="ir-icon">' + abilityIconHTML(art, 48) +
    '</span><span class="ir-label"><b></b><small></small></span><i></i><strong></strong>';
  set(button.querySelector('b'), name);
  set(button.querySelector('small'), detail);
  el.appendChild(button);
  return { button, timer: button.querySelector('strong'), fill: button.querySelector('i'), sentAt: -Infinity };
}

// Prefer a precise warning about the local player to asking everyone to guard.
// Even if a move is breakable, warn a targeted player when the window closes.
export function raidPrompt(raid, me, now) {
  if (raid.status !== 'active') return [raid.status === 'won' ? 'Victory' : 'Battle over', raid.event.text];
  if (now < raid.startsAt) return ['Starting in ' + Math.ceil((raid.startsAt - now) / 1000), RAID_BOSSES[raid.bossId].tactic];
  if (!me.hp) return ['Knocked down', 'A teammate can revive you with Aid.', 'danger'];
  const w = raid.warning;
  if (w) {
    const left = w.hitsAt - now;
    const mine = w.targets.includes(me.id);
    const covered = mine && me.guardUntil >= w.hitsAt;
    const first = w.name + ' · ' + seconds(left);
    if (w.breakLeft > 0 && (!mine || covered || left > 1200)) {
      return [first, w.breakLeft + ' more damage to interrupt' + (w.key === 'regrowth' ? ' the heal' : '') + '.', 'break'];
    }
    if (covered) return [first, 'Guarded · Keep attacking.', 'safe'];
    if (!mine) return [first, 'Ally targeted · Keep attacking.'];
    if (me.cd.guard > w.hitsAt) return [first, 'You’re marked · ' + w.damage + ' incoming. Guard is cooling down.', 'danger'];
    return [first, 'You’re marked · ' + w.damage + ' damage. ' + (left <= 1600 ? 'Guard now!' : 'Wait to guard.'), 'danger'];
  }
  if (raid.players.some(p => !p.hp)) return ['Ally down', 'Use Aid to revive them.', 'danger'];
  if (raid.markUntil > now) return ['Boss exposed · ' + seconds(raid.markUntil - now), 'All hits deal 20% more damage.', 'safe'];
  const event = now - raid.event.at < 2200 && raid.event.at >= raid.startsAt;
  return [event ? raid.event.text : 'Keep attacking', raidKit(me.cls).description];
}

export function raidDensity(game, w, h, dpr, level = 0) {
  const lean = game?.lowFx || game?.desktopEco || game?.fxTrim || game?.heatLevel >= 2;
  const phone = game?.deviceProfile?.detected === 'phone';
  const pixels = lean ? 980000 : phone ? 1380000 : 2200000;
  const base = Math.min(dpr, lean ? 1.5 : 2, Math.sqrt(pixels / (w * h)));
  return mobileBattleEnabled(game) ? mobileBattleDpr(base, w, h, level) : base;
}

export function createRaidView(parent, send, game = null) {
  const root = document.createElement('section');
  root.className = 'ir-view';
  root.setAttribute('aria-label', 'Party boss battle');
  root.innerHTML = `
    <div class="ir-scene" aria-hidden="true"><img alt="" draggable="false"></div>
    <div class="ir-head">
      <img alt="" draggable="false">
      <div class="ir-health">
        <div><b></b><span></span></div>
        <div class="ir-track"><i></i><strong></strong></div>
      </div>
      <div class="ir-clock"><small>Time left</small><b></b></div>
    </div>
    <div class="ir-tell"><strong></strong><span></span><i></i></div>
    <div class="ir-stage"><canvas aria-hidden="true"></canvas></div>
    <div class="ir-pair"><b></b><span></span><i></i></div>
    <div class="ir-actions" role="group" aria-label="Combat actions"></div>
    <div class="ir-announce" role="status"></div>`;
  parent.appendChild(root);
  const find = selector => root.querySelector(selector);
  const stage = find('.ir-stage'), canvas = find('canvas'), ctx = canvas.getContext('2d');
  const tray = find('.ir-actions'), count = find('.ir-clock b');
  const tell = find('.ir-tell'), alert = tell.querySelector('strong'), detail = tell.querySelector('span');
  const bar = tell.querySelector('i'), notice = find('.ir-announce');
  const pairing = find('.ir-pair');
  const phase = find('.ir-health span'), hpBar = find('.ir-track i'), hpText = find('.ir-track strong');
  const slots = new Map(), controls = new Map();
  let raid, mine, me, boss, layout, received, stamp, ticker, dead = false;
  const budget = game?.deviceProfile?.detected === 'phone' ? new MobileBattleBudget() : null;
  let previous = -Infinity, uiAt = -Infinity, calm = motionReduced(), nextPaint = 0, level = 0;
  let pending = null, nextChange = Infinity;
  const staleAt = time => time - received > 4500 || !!game?.sharedIsland && game.sharedIsland.state !== 'online';
  const partyLoad = () => raid.players.length >= 3 || game.autoRenderStep >= 1 ? 1 : 0;

  function perform(id) {
    const c = controls.get(id), time = performance.now();
    if (dead || document.hidden || !me || !c || time - c.sentAt < 180) return;
    const now = stamp + time - received;
    const state = raidInputState(raid, me, id, now, staleAt(time));
    if (state === 'locked') return;
    const queued = !!pending;
    pending = null;
    if (state === 'queue') {
      pending = { id, ready: me.cd[id], expires: time + INPUT_MS + 100 };
      set(notice, c.button.querySelector('b').textContent + ' queued');
    } else {
      c.sentAt = time;
      send(id);
    }
    if (queued || pending) refresh(now, false);
  }
  function processInput(time, now, stale) {
    if (!pending) return;
    const state = raidQueuedState(raid, me, pending, now, time, stale || document.hidden);
    if (state === 'queue') return;
    const { id } = pending;
    pending = null;
    uiAt = -Infinity;
    if (state === 'ready') {
      controls.get(id).sentAt = time;
      send(id);
    }
  }
  function hotkey(e) {
    if (!me || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !root.getClientRects().length ||
        e.target.closest?.('input,select,textarea,[contenteditable]')) return;
    const key = e.key.toUpperCase();
    const action = moves[keys.indexOf(key)] || moves['1234'.indexOf(key)];
    if (!action) return;
    e.preventDefault();
    e.stopPropagation();
    if (!e.repeat) perform(action);
  }
  document.addEventListener('keydown', hotkey, true);

  function init() {
    pending = null;
    const def = RAID_BOSSES[raid.bossId];
    const [place, ground] = scene[raid.bossId];
    root.dataset.enemy = def.id;
    root.style.setProperty('--ir-ground', 'url("assets/world/ground-' + ground + '.webp")');
    find('.ir-scene img').src = 'assets/places/street-district-' + place + '.webp';
    find('.ir-head img').src = bossPortraitSrc(def.asset);
    set(find('.ir-health b'), def.name);
    boss = { health: raid.hp, hitAt: 0 };
    for (const slot of slots.values()) slot.el.remove();
    slots.clear();
    raid.players.forEach((p, i) => slots.set(p.id, playerSlot(stage, p, mine === p.id, i)));
    layout = null;
    tray.replaceChildren();
    controls.clear();
    for (const id of moves) {
      const c = actionButton(tray, id, me.cls);
      c.button.onclick = () => perform(id);
      controls.set(id, c);
    }
  }

  function refresh(now, stale) {
    const [main, hint, tone] = stale ? ['Waiting for the server…', 'Battle controls resume when the connection returns.'] : raidPrompt(raid, me, now);
    set(alert, main); set(detail, hint);
    if (tell.dataset.tone !== (tone || '')) tell.dataset.tone = tone || '';
    const w = raid.warning;
    const progress = w ? ratio(w.hitsAt - now, w.hitsAt - w.startedAt) : 0;
    meter(bar, 'X', progress);
    const remain = raid.endsAt - Math.max(raid.startsAt, now);
    set(count, clock(remain));
    count.classList.toggle('ir-urgent', remain <= 15000);
    const down = raid.players.some(p => p.hp <= 0);
    nextChange = now < raid.startsAt ? raid.startsAt : Infinity;
    const combo = teamPrompt(raid, me, now);
    set(pairing.children[0], combo.heading);
    set(pairing.children[1], combo.text);
    const colour = combo.colour || '#fce9b2';
    if (pairing.style.getPropertyValue('--pair') !== colour) pairing.style.setProperty('--pair', colour);
    meter(pairing.children[2], 'X', combo.progress || 0);
    for (const [id, c] of controls) {
      const cd = Math.max(0, me.cd[id] - now);
      const state = raidInputState(raid, me, id, now, stale);
      const disabled = state === 'locked', queued = pending?.id === id;
      if (cd > 0) nextChange = Math.min(nextChange, me.cd[id] - (cd > INPUT_MS ? INPUT_MS : 0));
      if (disabled !== c.button.disabled) c.button.disabled = disabled;
      set(c.timer, queued ? 'Queued' : cd > 0 ? seconds(cd) : '');
      if (cd || c.hadCd) meter(c.fill, 'Y', ratio(cd, RAID_COOLDOWNS[id]));
      c.hadCd = cd > 0;
      c.button.classList.toggle('ir-queued', queued);
      c.button.classList.toggle('ir-prompt', state === 'ready' && ((id === 'aid' && down) ||
        (id === 'guard' && w && w.targets.includes(mine) && me.guardUntil < w.hitsAt && w.hitsAt - now <= 1600) ||
        (id === 'skill' && (tone === 'break' || combo.ready))));
    }
  }

  function requestPaint() {
    if (!dead && raid && me && layout && !document.hidden && ticker == null) ticker = requestAnimationFrame(tick);
  }
  function visibility() {
    pending = null;
    if (ticker != null) cancelAnimationFrame(ticker);
    ticker = null;
    budget?.interrupt();
    uiAt = previous = -Infinity;
    nextPaint = 0;
    requestPaint();
  }
  function tick(frameTime) {
    ticker = null;
    if (dead || document.hidden || !raid || !me || !layout) return;
    // Schedule on display timestamps. A variable JS start time must not
    // turn a slightly late 30 Hz draw into an extra skipped refresh.
    const time = performance.now();
    const now = stamp + time - received;
    const stale = staleAt(time) && raid.status === 'active';
    const live = !stale && raid.status === 'active' && now < raid.endsAt;
    processInput(time, now, stale);
    if (time - uiAt > 80 || now >= nextChange || !live) {
      uiAt = time;
      refresh(now, stale);
    }
    if (live) {
      requestPaint();
      const period = calm ? 100 : 1000 / 30;
      if (frameTime + .75 < nextPaint) return;
      nextPaint = (nextPaint && frameTime < nextPaint + period ? nextPaint : frameTime) + period;
    }
    const elapsed = time - previous;
    previous = time;
    if (!layout || !ctx) return;
    const mobile = budget && mobileBattleEnabled(game);
    const current = mobile ? budget.level : 0;
    if (level !== current) pixels(current);
    ctx.clearRect(0, 0, layout.width, layout.height);
    const view = game?.camera?.view3d;
    const subject = view?.portrait ? { type:'squad', width:layout.width, height:layout.height,
      raidLayer:true, mobileLevel:level, calm, team:[], numbers:[] } : null;
    const drew3D = paint(ctx, { raid, time, now, mine, layout, calm, subject, view }, slots, boss);
    if ((mobile || view?.raidFrame) && !calm && live) {
      // Let the stage recover from overworld load on its own clock.
      const work = performance.now() - time;
      if (mobile) budget.sample(elapsed, work, 30, partyLoad());
      view?.raidFrame?.(drew3D && time - received <= 4500 && now >= raid.startsAt ? elapsed : 0, work);
    }
  }
  // Only a real layout change should move the formation or read the DOM.
  function pixels(current) {
    level = current;
    const { width: w, height: h } = layout;
    const pixel = raidDensity(game, w, h, window.devicePixelRatio || 1, level);
    const width = Math.max(1, Math.round(w * pixel)), height = Math.max(1, Math.round(h * pixel));
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    ctx?.setTransform(width / w, 0, 0, height / h, 0, 0);
  }
  function size() {
    if (!raid) return;
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) { layout = pending = null; return; }
    if (!layout || layout.width !== w || layout.height !== h) {
      layout = formation(w, h, raid.players.length);
      budget?.interrupt();
      previous = -Infinity;
      nextPaint = 0;
    }
    pixels(mobileBattleEnabled(game) && budget ? budget.level : 0);
    calm = motionReduced();
    requestPaint();
  }
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(size) : null;
  observer?.observe(stage);
  if (!observer) window.addEventListener('resize', size);
  document.addEventListener('visibilitychange', visibility);
  return {
    update(next, id, serverNow) {
      if (dead || !next || !next.players.some(p => p.id === id)) return;
      if (raid && raid.startsAt === next.startsAt && next.now < raid.now) return;
      const reset = !raid || raid.startsAt !== next.startsAt || mine !== id || raid.bossId !== next.bossId ||
        slots.size !== next.players.length || next.players.some(p => !slots.has(p.id));
      const changed = reset || raid.warning?.hitsAt !== next.warning?.hitsAt || raid.status !== next.status;
      raid = next; mine = id; me = raid.players.find(p => p.id === id);
      received = performance.now();
      stamp = Number.isFinite(serverNow) ? serverNow : raid.now;
      if (reset) {
        previous = -Infinity;
        budget?.reset();
        if (budget && mobileBattleEnabled(game)) {
          budget.change(game.heatLevel >= 2 ? 2 : partyLoad());
        }
        init();
        size();
      }
      set(phase, 'Phase ' + raid.phase);
      meter(hpBar, 'X', ratio(raid.hp, raid.maxHp));
      set(hpText, raid.hp + ' / ' + raid.maxHp);
      for (const p of raid.players) {
        const slot = slots.get(p.id);
        meter(slot.fill, 'X', ratio(p.hp, p.maxHp));
        set(slot.hp, p.hp + ' / ' + p.maxHp);
      }
      if (changed) set(notice, raid.warning ? raid.warning.name + '. ' + raid.warning.hint : raid.event.text);
      else if (raid.combo && raid.combo.at === serverNow) {
        const combo = teamPrompt(raid, me, serverNow);
        set(notice, combo.heading + ' · ' + combo.text);
      }
      const stale = staleAt(received) && raid.status === 'active';
      processInput(received, stamp, stale);
      uiAt = received;
      refresh(stamp, stale);
      requestPaint();
    },
    destroy() {
      dead = true;
      pending = null;
      cancelAnimationFrame(ticker);
      document.removeEventListener('visibilitychange', visibility);
      observer?.disconnect();
      if (!observer) window.removeEventListener('resize', size);
      document.removeEventListener('keydown', hotkey, true);
      root.remove();
    },
  };
}
