// The compact battle bar at the top of the screen (index.html #boss-bar):
// a small portrait inset at its left end, name and level, life as short
// numbers ("999.9M · 99.9%"), separate badges for the boss mechanic and
// ground warning, and a frame coloured by how dangerous the foe is for you.
//
// bossBarModel() is pure (tested headlessly); renderBossBar() writes it into
// the DOM and is called by ui.js updateBossBar once a tick while a foe is up.
import { mechLabel } from '../game/bossmech.js';
import { chebyshev, hudNumber } from '../core/utils.js';
import { TICK_MS } from '../config.js';
import { portraitFor } from '../render/sprites.js';
import { cutoutPortrait } from '../render/worldcutout.js';
import { playIconHTML, mechIcon } from '../render/icons.js';
import { foeDetails, targetTagParts } from '../render/worldlabels.js';
import { raceBadgeSrc } from '../render/raceart.js';
import { RACES } from '../data/races.js';
import { setText } from './uifx.js';
import { bossTypeOf } from '../game/combat.js';
import { debuffCaption, foeDebuffs } from '../game/debuffs.js';

/** Life read-out: "999.9M · 99.9%" (short numbers; percent to one decimal,
 *  never "0.0%" while it is still alive, nor "100.0%" once it is hurt). */
export function lifeText(hp, max) {
  const h = Math.max(0, Math.ceil(hp));
  let pct = max > 0 ? (h / max) * 100 : 0;
  let s;
  if (h >= max) s = '100';
  else if (h <= 0) s = '0';
  else s = Math.min(99.9, Math.max(0.1, Math.floor(pct * 10) / 10)).toFixed(1);
  return `${hudNumber(h)} · ${s}%`;
}

/** How dangerous `n` is for you: 'easy' (green), 'even' (gold) or 'danger'
 *  (red). Bosses use auto battle's can-beat check (which learns from your
 *  wins and losses); everything else goes by level against your fight level. */
export function foeThreat(game, n) {
  const cl = game.fightLevel?.() || 1;
  const lvl = n.def?.level || 1;
  if (n.def?.boss && typeof game._autoCanBeat === 'function') {
    if (!game._autoCanBeat(n)) return 'danger';
    return lvl <= cl - 10 ? 'easy' : 'even';
  }
  if (typeof game._farAbove === 'function' ? game._farAbove(n) : lvl > cl + 10) return 'danger';
  if (n.champion) return lvl <= cl - 10 ? 'even' : 'danger';
  return lvl <= cl - 5 ? 'easy' : 'even';
}

/** The mechanic badge for the bar, or null when none is under way.
 *  { kind, icon, art, text, color, title, cast?: { start, dur } } (`art`: its painted icon, if any) */
export function mechBadge(game, boss) {
  const m = boss?.mech;
  const title = mechLabel(game, boss);
  if (!m) {
    if (boss?.champion && boss.windup > 0) return { kind: 'cast', icon: '!', text: 'Heavy attack incoming', color: '#a43239', title: 'Brace for the champion’s heavy attack.' };
    return title ? { kind: 'exposed', icon: '✦', text: title, color: '#85ecc2', title } : null;
  }
  const left = Math.max(0, Math.ceil((m.until - game.tickCount) * TICK_MS / 1000));
  switch (m.type) {
    case 'circle': return { kind: 'circle', icon: '◎', art: mechIcon('circle'), text: m.waves ? `Refuge ${m.wave}/${m.waves}` : 'Safe spot!', color: null, title };
    case 'adds': {
      const k = (m.adds || []).filter((a) => a.alive && a.hp > 0).length;
      return { kind: 'adds', icon: '✚', art: mechIcon('adds'), text: `Healers ×${k}`, color: null, title };
    }
    case 'cast': return { kind: 'cast', icon: '⏳', art: mechIcon('cast'), text: `Interrupt! ${left}s`, color: null, title, cast: { start: m.start, dur: m.dur || m.until - m.since } };
    default: return null;
  }
}

/** Keep an encounter bar while the player switches to its healers. */
export function bossBarOpponent(game) {
  const p = game.player, target = p.target;
  const near = game.nearbyNpcs ? game.nearbyNpcs() : game.npcs;
  const engaged = (n) => n?.alive && chebyshev(n.x, n.y, p.x, p.y) <= 16 &&
    (n.target === p || target === n || target?.mechHealer === n || n.combatLatch > 0);
  const targetBoss = target?.mechHealer || (target?.def.boss ? target : null);
  return (engaged(targetBoss) ? targetBoss : null)
    || near.find(n => engaged(n) && n.def.boss)
    || (target?.champion && engaged(target) ? target : null)
    || near.find(n => n.champion && engaged(n))
    || (target?.attackable && engaged(target) ? target : null)
    || near.find(n => n.target === p && engaged(n) && n.attackable);
}

/** Identify the champion at Interact focus before combat, using the same card. */
export function battleBarFoe(game) {
  if (!game.player.alive) return null;
  const opponent = bossBarOpponent(game);
  if (opponent) return opponent;
  const focus = game.interactTarget;
  return focus?.kind === 'npc' && focus.ref.alive && focus.ref.attackable && focus.ref.champion ? focus.ref : null;
}

/** A separately selected foe while the encounter card stays pinned. */
export function battleBarTarget(game, foe) {
  const selected = game.player?.target;
  return foe && selected !== foe && selected?.alive && selected.attackable ? selected : null;
}

/** Everything the bar shows for `boss`, as plain data. */
export function bossBarModel(game, boss, threat = foeThreat(game, boss)) {
  const def = boss.def || {};
  const armour = bossTypeOf(def);
  const target = battleBarTarget(game, boss);
  return {
    kind: boss.champion ? 'champion' : def.boss ? 'boss' : 'normal',
    name: `${boss.champion ? '★ ' : ''}${boss.name}`,
    level: `Lv ${def.level || 1}`,
    life: lifeText(boss.hp, boss.maxHp),
    pct: Math.max(0, Math.min(100, (boss.hp / boss.maxHp) * 100)),
    threat,
    mech: mechBadge(game, boss),
    hazard: !!game.hazards?.some((h) => h.npc === boss && !h.safe),
    target: target?.name ?? null,
    targetChampion: !!target?.champion,
    debuffs: foeDebuffs(game, boss),
    targetDebuffs: target ? foeDebuffs(game, target) : [],
    enraged: !!boss.enraged,
    // Its armour type and the one-line hint on how to beat it (bossTypes.js).
    armourType: armour ? { name: armour.name, icon: armour.icon, hint: armour.hint } : null,
  };
}

// ---- DOM ----

const THREATS = ['easy', 'even', 'danger'];
const KINDS = ['circle', 'adds', 'cast', 'exposed'];

/** Build the bar's inner parts once (index.html holds the shell). */
function parts(ui) {
  if (ui._bb) return ui._bb;
  const bar = ui.el.bossBar;
  const q = (s) => bar.querySelector(s);
  const nameEl = ui.el.bossBarName;
  nameEl.innerHTML = '<b class="bb-name"></b><span class="bb-lvl"></span>';
  const race = q('#boss-bar-race'), raceArt = race?.querySelector('img'), raceFallback = race?.querySelector('.bb-race-fallback');
  raceArt?.addEventListener('load', () => { raceArt.hidden = false; raceFallback.hidden = true; });
  raceArt?.addEventListener('error', () => { raceArt.hidden = true; raceFallback.hidden = false; });
  ui._bb = {
    portrait: q('#boss-bar-portrait'),
    debuffs: q('#boss-bar-debuffs'),
    name: nameEl.querySelector('.bb-name'),
    lvl: nameEl.querySelector('.bb-lvl'),
    mech: q('#boss-bar-mech'),
    hazard: q('#boss-bar-hazard'),
    target: q('#boss-bar-target'),
    targetPortrait: q('#boss-bar-target-portrait'),
    targetName: q('#boss-bar-target-name'),
    targetDebuffs: q('#boss-bar-target-debuffs'),
    life: q('#boss-bar-life'),
    cast: q('#boss-bar-cast'),
    info: q('#boss-bar-info'),
    raceArt, raceFallback, raceName: race?.querySelector('.bb-race-name'),
    threat: null, threatAt: -99, castFor: null, sig: '',
  };
  return ui._bb;
}

const VISIBLE_DEBUFFS = 3;

/** One guide button for a foe's debuffs. Its text includes overflow and every count. */
function renderDebuffGroup(button, name, debuffs) {
  if (!button) return;
  button.classList.toggle('hidden', !debuffs.length);
  if (!debuffs.length) return;
  const summary = debuffs.map(debuffCaption).join(', ');
  const title = `Debuffs on ${name} · ${summary}`;
  if (button.title === title) return;
  button.title = title;
  button.setAttribute('aria-label', `${title}. Open Combat Debuffs.`);
  const badges = debuffs.slice(0, VISIBLE_DEBUFFS).map((debuff) => {
    const badge = document.createElement('span');
    badge.className = 'bb-debuff';
    badge.setAttribute('aria-hidden', 'true');
    const icon = document.createElement('span');
    icon.className = 'bb-debuff-icon';
    icon.textContent = debuff.icon;
    badge.append(icon, debuffCaption(debuff));
    return badge;
  });
  if (debuffs.length > VISIBLE_DEBUFFS) {
    const more = document.createElement('span');
    more.className = 'bb-debuff bb-debuff-more';
    more.setAttribute('aria-hidden', 'true');
    more.textContent = `+${debuffs.length - VISIBLE_DEBUFFS}`;
    badges.push(more);
  }
  button.replaceChildren(...badges);
}

function renderPortrait(button, foe, owner) {
  const pr = portraitFor(foe.npcId, foe.def);
  button.setAttribute('aria-label', `Open ${foe.name} in the Monster Codex`);
  const img = button.querySelector('.bp-img');
  img.textContent = pr ? '' : 'i';
  img.style.backgroundImage = '';
  if (pr) cutoutPortrait(pr.src, (src) => {
    if (owner() === foe) img.style.backgroundImage = `url("${src}")`;
  });
  img.style.backgroundPosition = pr ? pr.pos : '';
  img.style.backgroundSize = pr?.size || '';
  img.style.filter = pr?.tint || '';
  setText(button.querySelector('.bp-badge'), foe.champion ? '★' : foe.def?.boss ? '♛' : '');
}

/** Draw `boss` into the bar. Cheap: text and classes change only when they
 *  do, the threat check runs every few ticks, the cast bar animates in CSS. */
export function renderBossBar(ui, boss) {
  const g = ui.game, bar = ui.el.bossBar;
  if (!bar || typeof document === 'undefined') return;
  const b = parts(ui);
  // Auto battle's can-beat check estimates the whole fight: every 5 ticks is plenty.
  if (b.threatFor !== boss || g.tickCount - b.threatAt >= 5) {
    b.threatFor = boss; b.threatAt = g.tickCount;
    b.threat = foeThreat(g, boss);
  }
  const m = bossBarModel(g, boss, b.threat);
  bar.classList.toggle('champion', m.kind === 'champion');
  bar.classList.toggle('target-champion', m.targetChampion);
  bar.classList.toggle('normal', m.kind === 'normal');
  for (const t of THREATS) bar.classList.toggle(`threat-${t}`, m.threat === t);
  bar.classList.toggle('enraged', m.enraged);
  bar.classList.toggle('warn', !!m.mech || m.hazard);
  bar.classList.toggle('dual-warn', !!m.mech && m.hazard);
  bar.classList.toggle('has-target', !!m.target);
  setText(b.name, m.name);
  setText(b.lvl, m.level);
  setText(b.life, m.life);
  b.hazard.classList.toggle('hidden', !m.hazard);
  const target = battleBarTarget(g, boss);
  b.target?.classList.toggle('hidden', !target);
  setText(b.targetName, target ? `Target: ${m.target}` : '');
  renderDebuffGroup(b.debuffs, boss.name, m.debuffs);
  renderDebuffGroup(b.targetDebuffs, m.target, m.targetDebuffs);
  if (ui._targetPortraitFor !== target) {
    ui._targetPortraitFor = target;
    if (target && b.targetPortrait) {
      b.targetPortrait.title = `Open ${target.name} in the Monster Codex`;
      renderPortrait(b.targetPortrait, target, () => ui._targetPortraitFor);
    }
  }
  ui.el.bossBarFill.style.width = `${m.pct}%`;
  // Race, weakness, armour and wounds are available from the portrait.
  const info = boss.attackable ? foeDetails(g, boss) : '';
  const details = [info, m.armourType?.hint].filter(Boolean).join(' · ');
  if (b.info) setText(b.info, details);
  if (b.raceArt) {
    const tag = targetTagParts(g, boss);
    const race = RACES[tag.race];
    const src = raceBadgeSrc(tag.race);
    if (b.raceArt.getAttribute('src') !== src) {
      b.raceArt.hidden = true;
      b.raceFallback.hidden = false;
      setText(b.raceFallback, race.icon);
      b.raceArt.setAttribute('src', src);
    }
    setText(b.raceName, tag.text);
  }
  // The mechanic badge.
  const mc = m.mech;
  if (b.mech) {
    b.mech.classList.toggle('hidden', !mc);
    for (const k of KINDS) b.mech.classList.toggle(`mk-${k}`, mc?.kind === k);
    if (mc) {
      const html = `<i>${mc.art ? playIconHTML(mc.art, 16, 'mech-ic') : mc.icon}</i>${mc.text}`;
      if (b.mech.innerHTML !== html) b.mech.innerHTML = html;
      b.mech.style.background = mc.color || '';
      if (b.mech.title !== mc.title) b.mech.title = mc.title;
    }
  }
  // A thin cast bar under the life bar while an interruptible cast winds up.
  if (b.cast) {
    const cast = mc?.cast ? boss.mech : null;
    b.cast.classList.toggle('on', !!cast);
    const fill = b.cast.firstElementChild;
    if (cast && fill) {
      const dur = mc.cast.dur || 3600;
      const done = Math.max(0, Math.min(1, (performance.now() - (mc.cast.start || performance.now())) / dur));
      if (b.castFor !== cast) {
        // One CSS animation for the whole cast (no per-frame work); reduce
        // motion just steps it once a tick.
        b.castFor = cast;
        if (g.reduceMotion) fill.style.animation = 'none';
        else {
          fill.style.setProperty('--bb-from', `${done * 100}%`);
          fill.style.animation = `bbCast ${Math.round(dur * (1 - done))}ms linear forwards`;
        }
      }
      if (g.reduceMotion) fill.style.width = `${done * 100}%`;
      else if (fill.style.width) fill.style.width = '';
    } else if (b.castFor) { b.castFor = null; if (fill) { fill.style.animation = 'none'; fill.style.width = '0'; } }
  }
  // The portrait: set once per foe (it only changes when the foe does).
  const pe = b.portrait;
  if (pe) {
    const title = [m.name, m.level, details, 'Open Monster Codex'].filter(Boolean).join(' · ');
    if (pe.title !== title) pe.title = title;
  }
  if (ui._bossPortraitFor !== boss) {
    ui._bossPortraitFor = boss;
    if (pe) renderPortrait(pe, boss, () => ui._bossPortraitFor);
  }
  // A flash on the portrait when the foe takes a hit. Two classes with the same
  // keyframes take turns: switching the animation's name restarts it, where
  // re-adding one class needed a forced layout of the page (most ticks in a fight).
  if (pe && !g.reduceMotion && ui._bossPortraitHp !== undefined && boss.hp < ui._bossPortraitHp) {
    const next = pe.classList.contains('hit') ? 'hit2' : 'hit';
    pe.classList.remove('hit', 'hit2'); pe.classList.add(next);
  }
  ui._bossPortraitHp = boss.hp;
}
