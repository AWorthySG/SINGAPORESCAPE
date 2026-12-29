// The compact battle bar at the top of the screen (index.html #boss-bar):
// a small portrait inset at its left end, name and level, life as short
// numbers ("999.9M · 99.9%"), the current encounter instruction, and a
// frame coloured by how dangerous the foe is for you.
//
// bossBarModel() is pure (tested headlessly); renderBossBar() writes it into
// the DOM and is called by ui.js updateBossBar once a tick while a foe is up.
import { focusedFoe } from '../game/battleFocus.js';
export { battleBarFoe, bossBarOpponent } from '../game/battleFocus.js';
import { gameNow } from '../core/loop-controller.js';
import { inHazard, mechLabel } from '../game/bossmech.js';
import { bossPhase } from '../game/bossPhases.js';
import { chebyshev, hudNumber } from '../core/utils.js';
import { TICK_MS } from '../config.js';
import { actorPortrait, bossArt, bossPortraitSrc } from '../render/sprites.js';
import { cutoutPortrait } from '../render/worldcutout.js';
import { playIconHTML, mechIcon } from '../render/icons.js';
import { foeDetails, targetTagParts } from '../render/worldlabels.js';
import { raceBadgeSrc } from '../render/raceart.js';
import { rankBadgeSrc } from '../render/rankart.js';
import { ALL_BOSS_IDS, rankOf } from '../data/npcs.js';
import { RACES } from '../data/races.js';
import { setText } from './uifx.js';
import { hudFlag } from './hudflags.js';
import { foeLevelXpPercent, bossTypeOf } from '../game/combat.js';
import { debuffCaption, debuffTooltip, foeDebuffs } from '../game/debuffs.js';
import { reactionStatus } from '../game/elementalReactions.js';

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

/** Encounter timers use the same game ticks as the corresponding hit or phase. */
const secondsUntil = (game, until) => Number.isFinite(until)
  ? Math.max(0, Math.ceil((until - game.tickCount) * TICK_MS / 1000)) : null;

/** The mechanic instruction and its actual deadline, if one exists. */
export function mechBadge(game, boss) {
  const m = boss?.mech;
  const title = mechLabel(game, boss);
  if (!m) {
    if (boss?.champion && boss.windup > 0) return { kind: 'heavy', icon: '!', text: 'Brace or move away', title: 'A champion is winding up a heavy attack.' };
    return title ? { kind: 'exposed', icon: '✦', text: `Attack now · ${title}`, seconds: secondsUntil(game, boss.mechOpeningUntil), title } : null;
  }
  const seconds = secondsUntil(game, m.until);
  switch (m.type) {
    case 'circle': {
      const p = game.playerTile?.() ?? game.player, safe = m.hz?.safe;
      const inside = safe && p && chebyshev(p.x, p.y, safe.cx, safe.cy) <= safe.r;
      const action = inside ? 'Stay in the green circle' : 'Enter the green circle';
      const wave = m.waves ? ` · Refuge ${m.wave}/${m.waves}` : '';
      return { kind: 'circle', icon: '◎', art: mechIcon('circle'), text: action + wave, seconds, title };
    }
    case 'adds': {
      const k = (m.adds || []).filter((a) => a.alive && a.hp > 0).length;
      return { kind: 'adds', icon: '✚', art: mechIcon('adds'), text: `Defeat healers ×${k}`, seconds, title };
    }
    case 'cast': return {
      kind: 'cast', icon: '⏳', art: mechIcon('cast'), text: 'Interrupt with a skill', seconds, title,
      cast: { start: m.start, dur: m.dur },
    };
    default: return null;
  }
}

/** Choose one instruction. A sooner marked hit at the player can interrupt
 *  another prompt, and the safe-circle mechanic owns its own ground warning. */
function encounterWarning(game, boss) {
  const mechanic = mechBadge(game, boss);
  const at = game.playerTile?.() ?? game.player;
  let firstHit = null, nextMark = null;
  for (const h of game.hazards ?? []) {
    if (h.npc !== boss || h.safe || h.fireTick < game.tickCount) continue;
    if (!nextMark || h.fireTick < nextMark.fireTick) nextMark = h;
    if (at && inHazard(h, at.x, at.y) && (!firstHit || h.fireTick < firstHit.fireTick)) firstHit = h;
  }
  const urgent = mechanic?.kind === 'circle' || mechanic?.kind === 'cast';
  if (urgent && (!firstHit || boss.mech.until <= firstHit.fireTick)) return mechanic;
  if (!firstHit && mechanic) return mechanic;
  const h = firstHit ?? nextMark;
  return h ? {
    kind: 'hazard', icon: '⚠', text: firstHit ? 'Leave the marked ground' : 'Stay off the marked ground',
    seconds: secondsUntil(game, h.fireTick),
    title: 'Move out of the marked area before the ground attack lands.',
  } : null;
}

/** Keep the guard's warnings when the player switches to the building. */
export function battleBarTarget(game, foe) {
  if (game.townRaid && foe === game.townRaid.foe) {
    for (const n of [game.player.target, game.worldSelection?.ref]) {
      if ((n?.siegeBuilding || n?.raidWatch || n?.raidResident) && n.alive && n.hp > 0) return n;
    }
  }
  const phase = foe?.mech;
  if (!foe?.def?.boss || phase?.type !== 'adds' || phase.until <= game.tickCount) return null;
  const isHealer = (n) => n?.alive && n.hp > 0 && n.attackable && phase.adds.includes(n);
  const target = game.player.target;
  if (isHealer(target)) return target;
  const selected = game.worldSelection === game.interactTarget ? focusedFoe(game) : null;
  return isHealer(selected) ? selected : null;
}

const foeKind = (foe) => foe.def?.boss || foe.worldBoss ? 'boss' : 'normal';
const FOE_KIND_LABELS = { boss: 'Boss', normal: 'Monster' };

function levelXpBadge(fightLevel, foe, selected = false) {
  if (foe?.siegeBuilding) return {
    label: selected ? 'Building · ' + Math.ceil(100 * foe.hp / foe.maxHp) + '%' : 'Pillage',
    detail: 'Buildings count as constructs. Use auto attacks and active skills to destroy them. Razing the current guard’s post stuns them for 3 seconds.',
  };
  if (foe?.raidResident) {
    const cover = foe.protectedBy;
    return cover ? { label: 'Guarded · −50% damage', detail: cover.name + ' protects this resident. Stun the guard or draw them more than 3 tiles away.' }
      : { label: foe.def.occupation, detail: 'Optional · Attacking calls nearby guards. Open Targets for occupation loot.' };
  }
  if (foe?.raidWatch) return {
    label: foe.reinforcement ? 'Reinforcement' : 'Town patrol',
    detail: (foe.reinforcement ? 'Defeat this guard to win. ' : 'Optional. ') + foe.def.examine,
  };
  if (foe?.townRaid) return {
    label: 'Raid · Cargo',
    detail: 'Defeat the three guards and all reinforcements for cargo and coins. These fights give no damage or kill XP. During Pillage, raze every building too.',
  };
  if (!fightLevel || !foe?.def?.level) return null;
  const bonus = foeLevelXpPercent(fightLevel, foe.def);
  if (!bonus) return null;
  const label = selected ? foe.name : 'Level gap';
  return {
    label: `${label} +${bonus}% XP`,
    detail: `Your fight level is ${fightLevel}. You earn +${bonus}% combat XP for damaging and defeating ${foe.name} (Lv ${foe.def.level}). `
      + 'This stacks with your other XP bonuses.',
  };
}

/** Everything the bar shows for `boss`, as plain data. */
export function bossBarModel(game, boss, threat = foeThreat(game, boss)) {
  const def = boss.def || {};
  const kind = foeKind(boss);
  // Threat is cached for several ticks, but a level-up can change XP now.
  const fightLevel = game.fightLevel?.();
  const armour = bossTypeOf(def);
  const target = battleBarTarget(game, boss);
  // Keep encounter warnings visible when attacking a different monster.
  // Name the second target so its bonus is never attributed to the boss.
  const picked = game.worldSelection?.kind === 'npc' && game.worldSelection.ref;
  const selected = target || (picked?.alive && picked.attackable ? picked : game.player?.target);
  const debuffs = foeDebuffs(game, boss);
  const mark = reactionStatus(game, boss);
  if (mark) {
    const seconds = Math.ceil((mark.until - game.playMs) / 1000);
    debuffs.unshift({
      id: 'reaction-' + (mark.source || 'rest'),
      icon: 'assets/icons/skill-magic.webp',
      name: (mark.source ? mark.name : 'Recovering') + ' · ' + seconds + 's',
      desc: mark.source ? 'Land a matching second element before the mark fades. See Battle coach for pairs.'
        : 'This foe can take another elemental mark after recovery.',
    });
  }
  return {
    kind,
    champion: !!boss.champion,  // Visual rank only. They share the Monster target type.
    name: `${boss.champion ? '★ ' : ''}${boss.name}`,
    rank: rankOf(def),   // its rank badge before the name ('dire'), or '' for none
    level: boss.siegeBuilding ? 'Building' : `Lv ${def.level || 1}`,
    levelXp: levelXpBadge(fightLevel, boss),
    selectedXp: selected !== boss && selected?.alive && selected.hp > 0 && selected.attackable
      ? levelXpBadge(fightLevel, selected, true) : null,
    life: lifeText(boss.hp, boss.maxHp),
    pct: Math.max(0, Math.min(100, (boss.hp / boss.maxHp) * 100)),
    phase: def.boss ? bossPhase(boss) : null,
    threat,
    warning: encounterWarning(game, boss),
    target: target?.name ?? null,
    debuffs,
    targetDebuffs: target ? foeDebuffs(game, target) : [],
    enraged: !!boss.enraged,
    // Its armour type and the one-line hint on how to beat it (bossTypes.js).
    armourType: armour ? { name: armour.name, icon: armour.icon, hint: armour.hint } : null,
  };
}

// ---- DOM ----

const THREATS = ['easy', 'even', 'danger'];
const KINDS = ['circle', 'adds', 'cast', 'heavy', 'hazard', 'exposed'];

function renderXpBadge(el, bonus) {
  if (!el) return;
  if (el.hidden !== !bonus) el.hidden = !bonus;
  if (!bonus) return;
  setText(el, bonus.label);
  if (el.title !== bonus.detail) el.title = bonus.detail;
}

/** Build the bar's inner parts once (index.html holds the shell). */
function parts(ui) {
  if (ui._bb) return ui._bb;
  const bar = ui.el.bossBar;
  const q = (s) => bar.querySelector(s);
  const nameEl = ui.el.bossBarName;
  nameEl.innerHTML = '<img class="rank-badge bb-rank" alt="" draggable="false" hidden /><b class="bb-name"></b><span class="bb-lvl"></span>';
  const rank = nameEl.querySelector('.bb-rank');
  rank.addEventListener('error', () => { rank.hidden = true; });
  const race = q('#boss-bar-race'), raceArt = race?.querySelector('img'), raceFallback = race?.querySelector('.bb-race-fallback');
  const xpBadge = () => {
    const el = race?.ownerDocument?.createElement('span');
    if (!el) return null;
    el.className = 'bb-level-xp';
    el.hidden = true;
    race.appendChild(el);
    return el;
  };
  raceArt?.addEventListener('load', () => { raceArt.hidden = false; raceFallback.hidden = true; });
  raceArt?.addEventListener('error', () => { raceArt.hidden = true; raceFallback.hidden = false; });
  ui._bb = {
    portrait: q('#boss-bar-portrait'),
    debuffs: q('#boss-bar-debuffs'),
    name: nameEl.querySelector('.bb-name'),
    rank,
    lvl: nameEl.querySelector('.bb-lvl'),
    warning: q('#boss-bar-action'),
    warningIcon: q('#boss-bar-action-icon'),
    warningText: q('#boss-bar-action-text'),
    warningTimer: q('#boss-bar-action-timer'),
    target: q('#boss-bar-target'),
    targetPortrait: q('#boss-bar-target-portrait'),
    targetName: q('#boss-bar-target-name'),
    targetDebuffs: q('#boss-bar-target-debuffs'),
    life: q('#boss-bar-life'),
    cast: q('#boss-bar-cast'),
    info: q('#boss-bar-info'),
    raceArt, raceFallback, raceName: race?.querySelector('.bb-race-name'), levelXp: xpBadge(), selectedXp: xpBadge(),
    threat: null, threatAt: -99, castFor: null, sig: '',
  };
  return ui._bb;
}

const VISIBLE_DEBUFFS = 3;
const PAINTED_BOSSES = bossArt();

// Keep tactical advice separate from the immediate dodge/interrupt prompt.
// The live region only changes at a phase boundary, never on each HP tick.
function renderPhase(b, boss, phase, game) {
  if (!phase) {
    if (b.phaseFor) {
      b.phaseRow.hidden = true;
      b.phaseMarks.replaceChildren();
      b.phaseFor = null;
    }
    return;
  }
  const { number, total, name, nextAt, hint, thresholds } = phase;
  const sameBoss = b.phaseFor === boss;
  if (sameBoss && b.phaseNumber === number) return;
  if (!b.phaseRow) {
    const doc = b.life?.ownerDocument;
    const track = doc?.getElementById('boss-bar-track');
    const warnings = doc?.getElementById('boss-bar-warnings');
    if (!track || !warnings) return;
    const row = b.phaseRow = doc.createElement('div');
    row.className = 'bb-phase';
    row.setAttribute('role', 'status');
    row.setAttribute('aria-atomic', 'true');
    row.innerHTML = '<b><span>Phase </span><strong></strong></b> <span class="bb-phase-name"></span> '
      + '<span class="bb-phase-next"></span> <span class="bb-phase-hint"></span>';
    warnings.after(row);
    b.phaseMarks = doc.createElement('div');
    b.phaseMarks.className = 'bb-phase-marks';
    track.appendChild(b.phaseMarks);
  }
  const row = b.phaseRow;
  const advance = sameBoss && number > b.phaseNumber;
  b.phaseNumber = number;
  b.phaseFor = boss;
  row.hidden = false;
  row.dataset.phase = number;
  setText(row.querySelector('strong'), number + '/' + total);
  setText(row.querySelector('.bb-phase-name'), name);
  setText(row.querySelector('.bb-phase-next'), nextAt == null ? 'Final' : 'Next ' + nextAt + '%');
  setText(row.querySelector('.bb-phase-hint'), hint);
  b.phaseMarks.replaceChildren(...thresholds.map(at => {
    const mark = row.ownerDocument.createElement('i');
    mark.style.left = at + '%';
    if (at === nextAt) mark.className = 'next';
    return mark;
  }));
  if (advance && !game.reduceMotion && !game.lowFx && !game.fxTrim &&
      !row.ownerDocument.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    // One short wash on this strip. No layout shift or screen flash.
    row.animate?.([{ backgroundColor: '#725437' }, { backgroundColor: 'transparent' }], 600);
  }
}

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
  const visible = debuffs.slice(0, VISIBLE_DEBUFFS);
  const effectIds = debuffs.map(({ id }) => id).join(' ');
  // Stack counts can change every hit. Keep the hovered badge in place while they update.
  if (button.dataset.effectIds !== effectIds) {
    button.dataset.effectIds = effectIds;
    const badges = visible.map((debuff) => {
      const badge = document.createElement('span');
      badge.className = 'bb-debuff';
      badge.setAttribute('aria-hidden', 'true');
      badge.title = debuffTooltip(debuff);
      const icon = document.createElement('img');
      icon.className = 'bb-debuff-icon';
      icon.src = debuff.icon;
      icon.alt = '';
      badge.append(icon, document.createElement('span'));
      return badge;
    });
    if (debuffs.length > VISIBLE_DEBUFFS) {
      const extra = debuffs.slice(VISIBLE_DEBUFFS);
      const more = document.createElement('span');
      more.className = 'bb-debuff bb-debuff-more';
      more.setAttribute('aria-hidden', 'true');
      more.textContent = `+${extra.length}`;
      more.title = extra.map(debuffTooltip).join('\n\n');
      badges.push(more);
    }
    button.replaceChildren(...badges);
  }
  visible.forEach((debuff, index) => setText(button.children[index].lastElementChild, debuffCaption(debuff)));
}

function fullPortrait(img, foe, owner) {
  const pr = actorPortrait(foe);
  img.textContent = pr ? '' : 'i';
  img.style.filter = pr?.tint || '';
  if (pr) cutoutPortrait(pr.src, (src) => {
    if (owner() === foe && !img.firstElementChild) img.style.backgroundImage = `url("${src}")`;
  });
}

function attackLabel(foe) {
  if (foe.raidResident) return 'Attack ' + foe.def.occupation;
  if (foe.raidWatch) return foe.reinforcement ? 'Attack reinforcement' : 'Attack patrol';
  if (foe.siegeBuilding) return 'Attack building';
  return '';
}

function renderPortrait(button, foe, owner) {
  const kind = foeKind(foe);
  button.dataset.foeKind = foe.siegeBuilding ? 'building' : kind;
  button.title = attackLabel(foe) || `${FOE_KIND_LABELS[kind]} · Open in the Monster Codex`;
  button.setAttribute('aria-label', foe.siegeBuilding || foe.raidWatch || foe.raidResident ? 'Attack ' + foe.name : `${foe.name}, ${FOE_KIND_LABELS[kind]}. Open in the Monster Codex.`);
  if (kind === 'boss') button.dataset.bossArmour = foe.def.armourType || 'thick';
  else delete button.dataset.bossArmour;
  if (kind === 'boss' && foe.def.color) button.style.setProperty('--boss-portrait-identity', foe.def.color);
  else button.style.removeProperty('--boss-portrait-identity');
  const img = button.querySelector('.bp-img');
  img.replaceChildren();
  img.style.backgroundImage = '';
  img.style.filter = '';
  // Only use a dedicated close-up when it matches the actor on the map.
  // Field forms and borrowed looks keep their source painting and tint.
  const ownLook = (!foe.artId || foe.artId === foe.npcId) && !foe.heroLook?.jobClass && !foe.def?.fieldTint;
  if (kind === 'boss' && ownLook && PAINTED_BOSSES.has(foe.npcId) && ALL_BOSS_IDS.includes(foe.npcId)) {
    const face = button.ownerDocument.createElement('img');
    face.className = 'bp-face';
    face.alt = '';
    face.width = face.height = 200;
    face.decoding = 'async';
    face.draggable = false;
    face.addEventListener('error', () => {
      if (owner() !== foe || face.parentNode !== img) return;
      face.remove();
      fullPortrait(img, foe, owner);
    }, { once: true });
    img.append(face);
    face.src = bossPortraitSrc(foe.npcId);
  } else fullPortrait(img, foe, owner);
  setText(button.querySelector('.bp-badge'), foe.champion ? '★' : '');
}

/** The rows that step down under the card (hud-touch.css, hud-desktop.css). */
export const BELOW_BOSS_BAR = ['quest-tracker', 'wave-hud', 'chatbox'];

/** Leave room below the portrait when its text or warnings wrap. The height
 *  goes on the rows under the card, not on #game-root: a custom property
 *  changed there restyles every element of the HUD (some 450 in a fight, 30
 *  to 70 ms on a slow phone), and the card changes height on most new
 *  targets, debuffs and warnings. On the rows it restyles about thirty. */
export function watchBossBarSize(bar) {
  const root = bar?.closest?.('#game-root');
  if (!root || typeof ResizeObserver !== 'function') return;
  const observer = new ResizeObserver(([entry]) => {
    const height = entry.borderBoxSize?.[0]?.blockSize ?? bar.offsetHeight;
    for (const id of BELOW_BOSS_BAR) {
      const style = root.querySelector?.(`#${id}`)?.style;
      if (!style) continue;   // (the Endless Gate panel is made on first use)
      if (height > 0) style.setProperty('--hud-boss-height', `${Math.ceil(height) + 6}px`);
      else style.removeProperty('--hud-boss-height');
    }
  });
  observer.observe(bar, { box: 'border-box' });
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
  bar.classList.toggle('champion', m.champion);
  bar.classList.toggle('normal', m.kind === 'normal');
  for (const t of THREATS) bar.classList.toggle(`threat-${t}`, m.threat === t);
  bar.classList.toggle('enraged', m.enraged);
  bar.classList.toggle('warn', !!m.warning);
  bar.classList.toggle('has-opening', m.warning?.kind === 'exposed');
  bar.classList.toggle('has-target', !!m.target);
  setText(b.name, m.name);
  if (b.rank.dataset.rank !== m.rank) {
    b.rank.dataset.rank = m.rank;
    b.rank.hidden = !m.rank;
    if (m.rank) { b.rank.src = rankBadgeSrc(m.rank); b.rank.title = m.rank.charAt(0).toUpperCase() + m.rank.slice(1); }
  }
  setText(b.lvl, m.level);
  renderXpBadge(b.levelXp, m.levelXp);
  renderXpBadge(b.selectedXp, m.selectedXp);
  setText(b.life, m.life);
  renderPhase(b, boss, m.phase, g);
  const target = battleBarTarget(g, boss);
  b.target?.classList.toggle('hidden', !target);
  setText(b.targetName, m.target ?? '');
  renderDebuffGroup(b.debuffs, boss.name, m.debuffs);
  renderDebuffGroup(b.targetDebuffs, m.target, m.targetDebuffs);
  // The rows below the card make room for what it shows (hud-touch.css,
  // hud-desktop.css). body.boss-on says whether it shows at all (ui.js).
  hudFlag('boss-normal', bar.classList.contains('normal'));
  hudFlag('boss-warn', bar.classList.contains('warn'));
  hudFlag('boss-has-target', bar.classList.contains('has-target'));
  hudFlag('boss-debuffs', b.debuffs?.classList.contains('hidden') === false);
  hudFlag('boss-target-debuffs', b.targetDebuffs?.classList.contains('hidden') === false);
  if (ui._targetPortraitFor !== target) {
    ui._targetPortraitFor = target;
    if (target && b.targetPortrait) {
      renderPortrait(b.targetPortrait, target, () => ui._targetPortraitFor);
    }
  }
  ui.el.bossBarFill.style.width = `${m.pct}%`;
  // Race, weakness, armour and wounds are available from the portrait.
  const info = boss.attackable && !boss.siegeBuilding ? foeDetails(g, boss) : '';
  const phaseNote = m.phase && [
    'Phase ' + m.phase.number + ' of ' + m.phase.total, m.phase.name, m.phase.hint,
    m.phase.nextAt == null ? 'Final phase' : 'Next phase at ' + m.phase.nextAt + '% HP',
  ].join(' · ');
  const details = [info, m.levelXp?.detail, m.selectedXp?.detail, m.armourType?.hint, phaseNote].filter(Boolean).join(' · ');
  if (b.info) setText(b.info, details);
  bar.classList.toggle('siege-building', !!boss.siegeBuilding);
  if (boss.siegeBuilding) {
    setText(b.raceName, boss.siegeBuilding.siege?.burning ? 'Burning' : 'Auto attacks & skills');
  } else if (b.raceArt) {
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
  const warning = m.warning;
  if (b.warning) {
    if (b.warning.hidden === Boolean(warning)) b.warning.hidden = !warning;
    for (const k of KINDS) b.warning.classList.toggle(`mk-${k}`, warning?.kind === k);
    setText(b.warningText, warning?.text ?? '');
    const hasTimer = warning?.seconds != null;
    if (b.warningTimer.hidden === hasTimer) b.warningTimer.hidden = !hasTimer;
    setText(b.warningTimer, warning?.seconds == null ? '' : `${warning.seconds}s`);
    if (warning) {
      const icon = warning.art ? playIconHTML(warning.art, 16, 'mech-ic') : warning.icon;
      if (b.warningIcon.innerHTML !== icon) b.warningIcon.innerHTML = icon;
      if (b.warning.title !== warning.title) b.warning.title = warning.title;
    }
  }
  // A thin cast bar under the life bar while an interruptible cast winds up.
  if (b.cast) {
    const cast = warning?.cast ? boss.mech : null;
    b.cast.classList.toggle('on', !!cast);
    const fill = b.cast.firstElementChild;
    if (cast && fill) {
      const dur = warning.cast.dur;
      const done = Math.max(0, Math.min(1, (gameNow() - warning.cast.start) / dur));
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
  if (ui._bossPortraitFor !== boss) {
    ui._bossPortraitFor = boss;
    ui._bossPortraitHp = undefined;
    pe?.classList.remove('hit', 'hit2');
    if (pe) renderPortrait(pe, boss, () => ui._bossPortraitFor);
  }
  if (pe) {
    const title = [m.name, m.level, details, attackLabel(boss) || 'Open Monster Codex'].filter(Boolean).join(' · ');
    if (pe.title !== title) pe.title = title;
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
