// The "What next?" card at the top of the Quest Journal, its first goal as a
// tappable row in the Objectives tracker, and a "Wear it" note when loot beats
// what you wear. The goals come from src/game/whatnext.js; ui.js only calls in
// here. The HTML builders return plain strings so the tests can render them
// headlessly.
import { setGameTimeout } from '../core/loop-controller.js';
import { finishResumeTask } from '../game/resumetask.js';
import { firstJourneyGoal, resumeFirstJourney } from '../game/firstjourney.js';
import { runJourneyGoal } from './journeyui.js';
import { whatNext, packUpgrades, firstPackUpgrade } from '../game/whatnext.js';
import { qualityName } from '../game/loot.js';
import { refineTag } from '../game/refine.js';
import { gearMarkIcon } from './gearmarkui.js';
import { glyphArtHTML, skillIconSVG, tabIconSVG } from '../render/icons.js';
import { storyPortrait } from './districtguide.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// A timer that never keeps Node (the headless tests) waiting; straight away without timers.
const later = (fn, ms) => { if (typeof setTimeout !== 'function') return fn(); setGameTimeout(fn, ms)?.unref?.(); };
// The tracker redraws every tick: work the goals out again at most this often.
const TRACKER_EVERY_TICKS = 5;

// Weighing the pack against Equip best's plan (the "Wear it" note, the gear
// goal) is the dearest thing the UI does after a pickup or a level: a phone
// profile found it a third of the main thread in auto battle, where loot lands
// every few seconds, with freezes of up to three seconds on a slow phone. So
// while you fight (anything attacking you, or auto battle on and you busy) it
// waits until the fight is over, or until the bag or the Gear tab shows (they
// work their ▲ / ▼ out anyway), looking again every FIGHT_RECHECK_MS.
const FIGHT_RECHECK_MS = 1000;
/** Is a fight on (gear checks wait)? Auto battle between foes, standing still
 *  with nothing to do, counts as over. */
export function fightOn(game) {
  if (game._inCombat?.()) return true;
  const p = game.player;
  return !!game.autoBattle && !!(p?.action || p?.moving || p?.path?.length);
}
const gearShowing = (ui) => [ui.el?.inventory, ui.el?.equipLayout].some((el) => el && ui._panelHidden && !ui._panelHidden(el));
/** `run` as a listener that holds off while a fight is on (see fightOn):
 *  asked for during one, it runs once, when the fight is over. In auto battle
 *  that means idle for two looks in a row, not the moment between two foes. */
function afterFight(ui, run, recheckMs = FIGHT_RECHECK_MS) {
  let waiting = false, calm = 0;
  const busy = () => fightOn(ui.game) && !gearShowing(ui);
  const hunting = () => !!ui.game.autoBattle && !gearShowing(ui);
  const look = () => {
    if (busy()) calm = 0;
    else if (!hunting() || ++calm >= 2) { waiting = false; run(); return; }
    later(look, recheckMs);
  };
  return (...args) => {
    if (waiting) return;
    if (!busy() && !hunting()) { run(...args); return; }
    waiting = true;
    calm = 0;
    later(look, recheckMs);
  };
}

function suggestionArt(g) {
  switch (g.kind) {
    case 'district': return storyPortrait(g.giver, 48);
    case 'skill': return skillIconSVG(g.skill, 32);
    case 'fight': return tabIconSVG('combat', 32);
    case 'gear': return tabIconSVG('equipment', 32);
    case 'quest': return tabIconSVG('quests', 32);
    case 'purse': return glyphArtHTML('ui-places', '', 32);
    default: return glyphArtHTML('ui-objective', '&#9733;', 30);
  }
}

/** The journal card (a string; '' when there is nothing to suggest). */
export function whatNextHTML(game, goals = whatNext(game), { disclosure = false, open = false } = {}) {
  const paused = game?.firstJourney?.phase === 'skipped' && game.firstJourney.paused;
  if (!goals.length && !paused) return '';
  const resume = paused ? '<button type="button" data-wn-return>Resume first quest</button>' : '';
  let html = disclosure
    ? `<details class="journal-recommendations"${open ? ' open' : ''}><summary data-journal-focus="recommendations">What next?</summary>`
    : `<div class="quest-head wn-head">What next?${resume}</div>`;
  html += '<div class="wn-card">' + (disclosure ? resume : '');
  goals.forEach((g, i) => {
    const journey = g.kind === 'journey';
    const steps = journey && ['field', 'bank'].includes(game.firstJourney?.phase);
    const icon = suggestionArt(g);
    html += `<div class="quest-row can-go wn-row wn-${g.kind}" data-wn="${i}"><div class="q-foot">`
      + `<span class="wn-ic" aria-hidden="true">${icon}</span>`
      + `<span class="wn-text"><b>${esc(g.title)}</b><span class="q-desc">${journey ? 'Step ' + g.step + ' of 3 · ' : ''}${esc(g.text)}</span></span>`
      + `<button class="q-go wn-go" data-wn="${i}"${g.kind === 'district' ? ' aria-haspopup="dialog" aria-label="View ' + esc(g.title) + '"' : ''}>${esc(g.go)}</button>`
      + (g.kind === 'resume' ? '<button class="q-go" data-wn-dismiss>Dismiss</button>' : '')
      + (steps ? '<button class="q-go" data-wn-journey>Quest steps</button>' : '') + '</div></div>';
  });
  return html + '</div>' + (disclosure ? '</details>' : '');
}

/** Hook up the card's rows (after the journal's HTML is in). */
export function wireWhatNext(ui, root, goals) {
  root?.querySelector?.('[data-wn-return]')?.addEventListener('click', e => {
    e.stopPropagation();
    if (!ui.game.firstJourney?.paused || !resumeFirstJourney(ui.game)) return;
    ui.renderQuestPanel();
    ui.openFirstJourney();
  });
  for (const row of root?.querySelectorAll?.('.wn-row') || []) {
    row.addEventListener('click', (e) => {
      e.stopPropagation();
      if (e.target.closest?.('[data-wn-dismiss]')) finishResumeTask(ui.game, false);
      else if (e.target.closest?.('[data-wn-journey]')) ui.openFirstJourney?.();
      else runJourneyGoal(ui, goals[Number(row.dataset.wn)]);
      ui.renderQuestPanel();
    });
  }
}

/** The picker and folded header only need to know which goal is available. */
export function nextTrackerGoal(ui) {
  const g = ui.game;
  const c = ui._wnTrack;
  // In a fight the goal stands (a level or new loot would weigh the pack
  // again) unless something clears it: a quest step, Equip best, a tap.
  if (!c || c.jobClass !== g.jobClass || g.tickCount < c.at
      || (g.tickCount - c.at >= TRACKER_EVERY_TICKS && !fightOn(g))) {
    const goal = ui._starterHud ? firstJourneyGoal(g) : whatNext(g, 1)[0];
    ui._wnTrack = { at: g.tickCount, jobClass: g.jobClass, goal: goal || null };
  }
  return ui._wnTrack.goal;
}

export function startTrackerGoal(ui) {
  const goal = ui._wnTrack?.goal;
  ui._wnTrack = null;
  return runJourneyGoal(ui, goal);
}

/** The tracker row: the first goal, with a Go chip. Tapping it starts on it. */
export function whatNextTrackerRows(ui, goal = nextTrackerGoal(ui)) {
  if (!goal) return [];
  const journey = goal.kind === 'journey';
  const label = goal.kind === 'district' ? goal.short
    : goal.kind === 'quest' ? `${goal.title}: ${goal.text}`
    : !journey ? goal.title : ui.game.firstJourney.phase === 'offer' ? 'Your first quest'
    : ui.game.firstJourney.destination || `Step ${goal.step} of 3`;
  return [`<button type="button" class="trk-row trk-next${journey ? ' trk-journey' : ''}" title="${esc(goal.title)} · ${esc(goal.text)}">`
    + `<span class="trk-ic" aria-hidden="true">${glyphArtHTML('ui-aim-arrow', '&#10148;', 17)}</span><span class="trk-next-text">${esc(label)}</span>`
    + `<span class="trk-go">${esc(goal.go)}</span></button>`];
}

/** Keep the journal's card current: when the goals change (new loot, a level,
 *  a quest step done), redraw the journal, at most once a second. Only then,
 *  so a phone tap never lands on a card that was just replaced for nothing. */
export function watchGoals(ui) {
  const sig = (goals) => (goals || []).map((g) => g.key).join('|');
  // (Like the "Wear it" check, it waits out a fight: a level-up mid-fight
  // would weigh the pack again.)
  const check = afterFight(ui, () => ui._soon?.('whatNext', () => {
    // Out of sight the journal works its goals out afresh when it next shows,
    // so there is nothing to compare yet (and working them out is not cheap).
    if (ui._panelHidden?.(ui.el?.questPanel)) { ui._questStale = true; return; }
    if (sig(whatNext(ui.game)) !== sig(ui._wnGoals)) ui.renderQuestPanel();
  }, 1000));
  for (const ev of ['inventory', 'equipment', 'levelup', 'quest', 'firstjourney']) ui.game.bus.on(ev, check);
}

// ---------------- "Wear it" when loot beats your gear ----------------
/** What Equip best just did, for the notice lane (it says so in the chat too,
 *  but the chat is folded away on a phone): the pieces that went on (up to
 *  three, the weapon first) and whether their upgrades came across.
 *  `changes`: bestpick.js wornChanges; `game` (optional) adds each piece's ★. */
export function equipBestNoteHTML(changes, game = null) {
  const on = (changes || []).filter((c) => c.to).sort((a, b) => (b.slot === 'weapon') - (a.slot === 'weapon'));
  if (!on.length) return '&#10003; You already wear your best gear.';
  // Three things at most: three pieces, or two and "N more".
  const named = on.slice(0, on.length > 3 ? 2 : 3).map((c) => {
    const eq = game?.equipment, lv = c.slot !== 'ammo' && eq ? eq.refineLevel(c.to, eq.copyIn(c.slot)) : 0;
    return `${esc(qualityName(c.to, c.q || null))}${lv ? ` ${refineTag(lv)}` : ''}`;
  });
  const list = on.length > 3 ? `${named.join(', ')} and ${on.length - 2} more`
    : named.length > 1 ? `${named.slice(0, -1).join(', ')} and ${named[named.length - 1]}` : named[0];
  return `<b>&#10003; Best in slot:</b> ${list}${on.some((c) => c.carried) ? ' · upgrades carried over' : ''}`;
}

/** Watch the pack: when a piece turns up that beats what you wear, say so once
 *  (per item and quality, this session) with a button that puts it on. */
export function watchUpgrades(ui, { settleMs = 3000, debounceMs = 400, recheckMs = FIGHT_RECHECK_MS } = {}) {
  const game = ui.game;
  const told = new Set();
  let pending = false;
  // (Asked for in a fight, it waits for the fight to end: fightOn.)
  const check = afterFight(ui, () => {
    pending = false;
    // (Pieces already mentioned aren't weighed again: a late-game pack holds hundreds.)
    const s = firstPackUpgrade(game, (x) => !told.has(`${x.id}:${x.q || ''}`));
    if (!s) return;
    const key = `${s.id}:${s.q || ''}`;
    told.add(key);
    // The starter kit and whatever you carried in a loaded save don't count:
    // only pieces that arrive while you play.
    if (!ui._wnUpReady) return;
    ui.lane?.push({ kind: 'note', key: `wear:${key}`, tag: 'wear', ttl: 9000, priority: 1,
      html: `${gearMarkIcon('up')}<b>Upgrade:</b> Equip best would wear ${esc(qualityName(s.id, s.q || null))}. <button type="button" class="nl-act" data-act="wearbest">Wear it</button>` });
  }, recheckMs);
  // Equip best, from anywhere (the Gear bar, the quick bar, the tracker, a
  // note's Wear it): notes about pieces now worn are stale, the tracker's gear
  // row is worked out afresh, and a note says what went on.
  game.bus.on('equipBest', (changes) => {
    ui.lane?.dismissTag?.('wear');
    ui.lane?.dismissTag?.('equipbest');
    ui._wnTrack = null;
    const html = equipBestNoteHTML(changes, game);
    if (!ui.showEquipBestResult?.(html)) ui.lane?.push({ kind: 'note', key: 'equipbest', tag: 'equipbest', ttl: 6000, priority: 1, html });
  });
  game.bus.on('inventory', (amountSlot) => {
    if (pending || Number.isInteger(amountSlot)) return;
    pending = true;
    later(check, debounceMs);
  });
  // A few seconds in, start telling: anything in the pack by then is known.
  const ready = () => { for (const s of packUpgrades(game)) told.add(`${s.id}:${s.q || ''}`); ui._wnUpReady = true; };
  later(ready, settleMs);
  // The note's button (noticelane.js passes data-act on to ui.noticeAct).
  const prev = ui.noticeAct;
  ui.noticeAct = (act) => {
    if (act === 'wearbest') {
      const n = game.equipBest();
      if (!n) game.msg('Nothing in your pack beats what you wear right now.', 'system');
      return;
    }
    prev?.call(ui, act);
  };
}
