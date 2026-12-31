// Small readouts that change with play: the Auto pills and pause chip, the
// folded log's loot preview and whether an empty adrenaline bar can hide.
// The full log opens on request and keeps the background chat.
import { gameNow } from '../core/loop-controller.js';
import { openLifePlay } from './lifePlay.js';
import { hudNumber } from '../core/utils.js';
import { skillProgress } from '../data/xp.js';
import { onRedraw, setText, setHidden, setAttr } from './uifx.js';
import { TRACKER_KEY } from './hudease.js';
import { TOOL_KIND } from '../data/tooltiers.js';
import { autoUpgradeBlock } from '../game/autoupgrade.js';
import { mountItemSourcePanel, openItemSourcePanel } from './skillguideui.js';
import { currentTackleLabel, schoolStatus } from './fishingui.js';
import { skillIconSVG } from '../render/icons.js';
import { shortcutLabel } from '../data/keyboard.js';
import { hudFlag, lowFxFlag } from './hudflags.js';

export const LOOT_PEEK_MS = 6000;
const NAMED_DROP = /^(?:A rare drop!|Signature drop!|Tool drop!|Boss trophy!) /;
/** The Auto activity that matters most when several modes are on, and the
 *  pause (if any) worth showing on the chip by the pills. */
export function autoHudActivity({ battle, gather, quest, fighting, gathering, statuses = {}, pauses = {}, grave } = {}) {
  const active = battle && fighting && !pauses.battle ? 'battle' : gather && gathering && !pauses.gather ? 'gather' : null;
  const relevant = ['gather', 'refine', 'enchant', 'battle', 'quest']
    .filter((name) => pauses[name] && !['complete', 'confirm'].includes(pauses[name].code));
  const pausedMode = active ? null : relevant.find((name) => autoPauseAction(pauses[name])) || relevant[0];
  const mode = active || pausedMode || (quest && statuses.quest !== 'No quest' ? 'quest'
    : battle ? 'battle' : gather ? 'gather' : quest ? 'quest' : null);
  const pause = pauses[pausedMode];
  const text = pause?.short || pause?.message || (mode ? statuses[mode] || 'Auto' : 'Auto');
  return { mode, text: grave && !mode ? 'Auto · Grave' : text, ...(pause && { pause }) };
}

export function autoPauseAction(reason) {
  if (!reason) return null;
  if (reason.code === 'resume-gather') return { kind: 'resume-gather', label: 'Resume' };
  if (reason.code === 'steering') return { kind: 'release-steering', label: 'Resume' };
  if (reason.code === 'area') return { kind: 'life', label: 'Life skills' };
  if (reason.code === 'tackle') return { kind: 'skill', id: 'fishing', label: 'Fishing gear' };
  if (reason.code === 'choose-node') return { kind: 'life', label: 'Life skills' };
  if (reason.code === 'no-target') return { kind: 'battle-settings', label: 'Battle settings' };
  if (reason.code === 'filtered') return { kind: 'clear-filters', label: 'Clear filters' };
  if (reason.code === 'hunt-paused') return { kind: 'resume-hunt', label: 'Resume hunt' };
  if (reason.code === 'capacity' || reason.code === 'banked') return { kind: 'bank', label: 'Go to bank' };
  if (reason.code === 'level') return { kind: 'skill', id: reason.skill, label: 'Open skill guide' };
  if (reason.code === 'tool' && Object.hasOwn(TOOL_KIND, reason.tool)) return { kind: 'item', id: TOOL_KIND[reason.tool].base, label: 'Find tool' };
  if (!reason.item) return null;
  const labels = { wards: 'Find wards', scrolls: 'Find scrolls', stones: 'Find stones', coins: 'Find coins', supplies: 'Find stones' };
  return { kind: 'item', id: reason.item, label: labels[reason.code] || 'Where to get' };
}

export function runAutoPauseAction(ui, action, { body, trigger } = {}) {
  if (action?.kind === 'resume-gather') {
    ui.game.resumeSavedGather();
  } else if (action?.kind === 'release-steering') {
    ui.releaseMovementKeys?.();
  } else if (action?.kind === 'life') {
    ui.openLifeSkills?.();
  } else if (action?.kind === 'resume-hunt') {
    ui.game.resumeQuestHunt();
  } else if (action?.kind === 'battle-settings') {
    ui.openAutoSettings();
  } else if (action?.kind === 'clear-filters') {
    const g = ui.game;
    if (!g.autoBattle || g._questHuntActive() || !g._autoIdleSaid) return;
    g.autoCfg.target = null;
    if (g.autoCfg.priority === 'only') g.autoCfg.priority = false;
    g.refreshAutoTargets();
  } else if (action?.kind === 'bank') {
    ui.game.goToNearest(['bank_booth'], null, { safe: true });
  } else if (action?.kind === 'skill') {
    ui.openSkillGuide(action.id);
  } else if (action?.kind === 'item') {
    if (body) mountItemSourcePanel(ui, body, action.id, { backLabel: 'Improve', trigger });
    else openItemSourcePanel(ui, action.id);
  }
}

const AUTO_LABELS = { battle: 'Battle', gather: 'Gather', quest: 'Quest', refine: 'Refine', enchant: 'Enchant' };
const AUTO_TASKS = { battle: 'Auto Battle', gather: 'Auto Gather', quest: 'Auto Quest', refine: 'Auto Refine', enchant: 'Auto Enchant' };
// The Battle / Gather / Quest pills (#auto-seg in index.html), the only Auto control:
// each mode's flag on the game, its switch and its key (T / Y / U).
export const AUTO_PILLS = {
  battle: ['autoBattle', 'toggleAutoBattle', 'T'],
  gather: ['autoGather', 'toggleAutoGather', 'Y'],
  quest: ['autoQuest', 'toggleAutoQuest', 'U'],
};

// The activity card's status verb for each life skill: the game's own
// gathering verbs (GATHER_VERBS in game.js) without their "at", and the rest.
const LIFE_VERBS = { woodcutting: 'Chopping', mining: 'Mining', fishing: 'Fishing', thieving: 'Stealing',
  foraging: 'Foraging', freeganism: 'Reclaiming', hunter: 'Hunting', diving: 'Diving', archaeology: 'Digging', farming: 'Tending plots',
  firemaking: 'Lighting fires', cooking: 'Cooking', smithing: 'Smithing', crafting: 'Crafting', agility: 'Running',
  beekeeping: 'Tending', songbirds: 'Training', kampong_keeping: 'Tending', orchids: 'Growing', wau: 'Flying',
  hawkering: 'Serving', kopi_brewing: 'Brewing', kueh_making: 'Making kueh' };

/** What the gathering card shows for `activity` (game.lifeActivity()): the
 *  skill, what you are working on and how it is going: on the way there,
 *  at it ("Chopping…"), or with Auto Gather between nodes, waiting. */
export function lifeCardText(activity, { acting = true, walking = false } = {}) {
  const verb = activity.action === 'garden' ? 'Harvesting' : LIFE_VERBS[activity.skill] || 'Working';
  const status = walking ? 'Walking…' : acting ? `${verb}…` : 'Waiting…';
  const label = activity.target ? `${activity.name} · ${activity.target}` : activity.name;
  return { skill: activity.skill, name: activity.name, target: activity.target || activity.name, status, label };
}

/** Whether the player is in a fight (the gathering card hides then). */
const inFight = (g) => (typeof g._inCombat === 'function' ? g._inCombat() : !!g.cine?.inFight);

/** True while the gathering card already names where a trip is going ("Iron
 *  rock · Walking…"): the route card under the minimap would only say it
 *  again, so it stands down (ui.js renderRouteCard) and the card's own ×
 *  cancels the trip instead. Other trips (quest travel, a bank run, a map
 *  pin, an MRT or ferry leg) keep the route card. */
export function routeOnLifeCard(game, route = game.travelDestination?.()) {
  if (!route?.label || !game.player?.alive || inFight(game)) return false;
  return game.lifeActivity?.()?.target === route.label;
}

/** A short excerpt of the game's pickup and named drop messages. */
export function lootExcerpt(text, cls) {
  if (cls === 'combat' || typeof text !== 'string') return '';
  const small = text.match(/^You (?:loot: |pick up )(.+)\.$/);
  if (small) return `Loot · ${small[1]}`;
  return NAMED_DROP.test(text) ? text : '';
}

const now = () => (typeof performance !== 'undefined' ? gameNow() : Date.now());

// A change in a step or count deserves a peek. Walking towards a marker
// changes the distance on every tick and must not keep opening the card.
function objectiveKey(rows) {
  // Progress can wake a folded card. Reading it should never need to build
  // the card's icons, route buttons or nearest-monster pointers.
  return rows.map(row => row.id + ':' + (row.progressKey ??
    (row.html.match(/class="trk-(?:step|prog)[^"]*">[^<]+/g) || []).join(''))).join('|');
}

function supplyLabel(action) {
  if (action?.type === 'dive') {
    if (action.surface > 0) return 'Refilling air';
    if (action.maxBreath > 0) return `Air ${Math.ceil(100 * action.breath / action.maxBreath)}%`;
  }
  const left = action?.obj?.logsLeft ?? action?.obj?.oresLeft ?? action?.obj?.picksLeft;
  return left > 0 ? `${left} left` : '';
}

export class CompactHud {
  constructor(ui, { clock = now } = {}) {
    this.ui = ui;
    this.game = ui.game;
    this.clock = clock;
    this._lootAt = -Infinity;
    this._lootGroupAt = -Infinity;
    this._lootCount = 0;
    this._lootText = '';
    this._rareAt = -Infinity;
    this._rareText = '';
    this._autoKey = '';
    this.bindAutoPills();
    try { this.trackerPinned = localStorage.getItem(TRACKER_KEY) === '0'; } catch { /* session only */ }
    this.game.bus.on('chat', (p) => this.onChat(p || {}));
    const draw = () => this.tick();
    for (const ev of ['tick', 'autobattle', 'autogather', 'autoquest', 'auto-upgrades', 'route', 'fishschool']) onRedraw(ui, ev, draw, true);
  }

  onChat({ text, cls }) {
    const loot = lootExcerpt(text, cls);
    if (!loot) return;
    const t = this.clock();
    if (NAMED_DROP.test(text)) {
      this._rareAt = t;
      this._rareText = loot;
    } else {
      if (t - this._lootGroupAt >= LOOT_PEEK_MS) { this._lootGroupAt = t; this._lootCount = 0; }
      this._lootAt = t;
      this._lootCount++;
      this._lootText = this._lootCount > 1 ? `Loot · ${this._lootCount.toLocaleString('en-GB')} pickups` : loot;
    }
    if (this.ui._coalesce) this.ui._coalesce('lootpeek', () => this.tick(true)); else this.tick(true);
  }

  _peek() {
    if (this._peekEl || typeof document === 'undefined') return this._peekEl;
    const head = document.getElementById('chat-head');
    if (!head) return null;
    const el = document.createElement('span');
    el.id = 'chat-peek';
    el.setAttribute('aria-hidden', 'true');   // the log itself is what screen readers read
    head.querySelector('#chat-title')?.after(el);
    this._peekEl = el;
    return el;
  }

  tick(lootOnly = false) {
    if (typeof document === 'undefined') return;
    const g = this.game, t = this.clock();
    if (lootOnly) { this._renderLootPeek(t); return; }
    const root = this._root || (this._root = document.getElementById('game-root'));
    if (!root) return;
    // Out of a fight: an empty adrenaline bar has nothing to say.
    const fighting = inFight(g);
    root.classList.toggle('calm', !fighting);
    this.ui.setCombatHud?.(!!g.player?.alive && (!!g.autoBattle || fighting));
    root.classList.toggle('adr-empty', !(g.adrenaline > 0));
    lowFxFlag(g);   // the low graphics tier holds the HUD's pulses still (hudflags.js)
    const activity = g.player?.alive && !fighting && g.lifeActivity?.();
    this.renderTouchMode(root, fighting, activity, t);
    this.renderLifeActions(root, activity);

    // Explain amber states without requiring a hover. Suppress routine
    // handoffs while another mode is already doing the player's work.
    const pauses = {
      ...this.ui._autoPauses,
      refine: autoUpgradeBlock(g, 'refine'),
      enchant: autoUpgradeBlock(g, 'enchant'),
    };
    const { mode, pause } = autoHudActivity({
      battle: g.autoBattle, gather: g.autoGather, quest: g.autoQuest,
      fighting: fighting || g.player?.action?.type === 'attack',
      gathering: !!activity && !!g.player?.action,
      statuses: this.ui._autoStatuses, pauses,
    });
    const action = autoPauseAction(pause);
    const visible = action || (pause && ['battle', 'gather', 'quest'].includes(mode)
      && !['battle', 'quest'].includes(pause.code));
    const key = visible ? `${mode}|${pause.code}|${pause.short || pause.message}|${action?.kind}|${action?.id}` : '';
    if (key !== this._autoKey) {
      this._autoKey = key;
      this.renderAutoPause(mode, visible ? pause : null, action);
    }
    this.renderAutoPills();
    this.ui.phoneField?.auto(mode, !!visible, AUTO_LABELS[mode]);
    this._renderLootPeek(t);
  }

  /** Keep the first quest and explicit player choices in control. Only
   *  automatically fold an untouched tracker while Immersive HUD is on. */
  foldObjectives(rows, starter) {
    if (this.ui.phoneField?.readingGoals()) return false;
    if (rows.length === 1 && rows[0]?.id?.startsWith('next:journey:')) return false;
    if (!this.ui._touchLayout?.matches || this.game.immersiveHud === false || starter ||
        !rows.length || this.trackerPinned) return false;
    const t = this.clock(), key = objectiveKey(rows);
    if (key !== this._objectiveKey) {
      this._objectiveKey = key;
      this._objectiveUntil = t + 5500;
      this.ui.immersiveHud?.wake?.();
    }
    if (this.ui.el.tracker.contains?.(document.activeElement)) return false;
    return this._mode === 'combat' || t > this._objectiveUntil;
  }

  renderTouchMode(root, fighting, activity, t) {
    if (!this.ui._touchLayout?.matches) {
      if (this._mode) {
        this._mode = null;
        root.removeAttribute('data-hud-mode');
        root.classList.remove('moves-open');
      }
      return;
    }
    const g = this.game;
    const picked = g.worldSelection?.kind === 'npc' && g.worldSelection.ref;
    // Keep skills out between opponents and while lining up a first strike.
    if (fighting || g.aim || g._lockSearch || (picked?.alive && picked.attackable)) this._combatUntil = t + 1800;
    const combat = fighting || g.autoBattle || g.waves?.active || g.hazards?.length || t < this._combatUntil;
    const mode = activity ? 'gather' : combat ? 'combat' : 'explore';
    if (this._mode === mode) return;
    this._mode = mode;
    setAttr(root, 'data-hud-mode', mode);
    this.ui.lane?.placeSoon?.();
    if (!this._moves) {
      const btn = document.createElement('button');
      btn.id = 'hud-abilities';
      btn.type = 'button';
      btn.setAttribute('aria-controls', 'ability-buttons');
      btn.addEventListener('click', () => this.toggleMoves(root, !root.classList.contains('moves-open')));
      root.appendChild(btn);
      this._moves = btn;
      this.ui.positionTouchPad?.();
    }
    this.toggleMoves(root, mode === 'explore' && !!document.activeElement?.closest?.('#ability-buttons'));
  }

  toggleMoves(root, expanded) {
    root.classList.toggle('moves-open', expanded);
    setAttr(this._moves, 'aria-expanded', expanded);
    setAttr(this._moves, 'aria-label', expanded ? 'Hide abilities' : 'Show abilities');
    setText(this._moves, expanded ? 'Hide' : 'Abilities');
    this.ui.lane?.placeSoon?.();
  }

  _renderLootPeek(t) {
    const chat = this._chat || (this._chat = document.getElementById('chatbox'));
    if (chat) {
      const peek = this._peek();
      const rare = t - this._rareAt < LOOT_PEEK_MS;
      const routine = !this.ui._combatHud && t - this._lootAt < LOOT_PEEK_MS;
      const loot = rare ? this._rareText : routine ? this._lootText : '';
      peek?.classList?.toggle('notable-loot', rare);
      if (peek && peek.textContent !== loot) { setText(peek, loot); peek.title = loot; }
      chat.classList?.toggle('peek-on', !!peek?.textContent);   // the folded log widens for it (hudflags.js)
    }
  }

  // Input must work even before the first tick, including when HUD
  // painting is deferred during a catch-up or a switch of layouts.
  bindAutoPills() {
    if (this._pills || typeof document === 'undefined') return;
    const seg = document.getElementById?.('auto-seg');
    if (!seg?.querySelectorAll) return;
    this._pills = [...seg.querySelectorAll('[data-auto]')];
    seg.addEventListener('click', (e) => {
      const pill = AUTO_PILLS[e.target.closest?.('[data-auto]')?.dataset.auto];
      if (!pill) return;
      this.game[pill[1]]?.();
      this.renderAutoPills();
    });
  }

  /** Show each mode's real state immediately, including an amber light while paused. */
  renderAutoPills() {
    if (!this._pills) this.bindAutoPills();
    if (!this._pills) return;
    const g = this.game;
    for (const el of this._pills) {
      const mode = el.dataset.auto, [flag, , key] = AUTO_PILLS[mode] || [];
      if (!flag) continue;
      const on = !!g[flag], label = shortcutLabel(g.shortcutBindings, key);
      const status = on ? this.ui._autoStatuses?.[mode] || 'On' : 'Off';
      el.classList.toggle('on', on);
      el.classList.toggle('paused', on && !!this.ui._autoPauses?.[mode]);
      setAttr(el, 'aria-pressed', on ? 'true' : 'false');
      setAttr(el, 'aria-keyshortcuts', label);
      setAttr(el, 'title', `${AUTO_TASKS[mode]} (${label}) · ${status}`);
    }
  }

  /** Show the reason while waiting. Make the whole chip tappable only
   *  when there is a recovery action. */
  renderAutoPause(mode, pause, action) {
    const row = this._pauseRow || (this._pauseRow = document.getElementById('auto-pause'));
    if (!row) return;
    const button = row.querySelector('button');
    if (!action && row.contains(document.activeElement)) this._autoHome()?.focus({ preventScroll: true });
    row.hidden = !pause;
    button.hidden = !action;
    hudFlag('auto-pause-on', !!pause);
    row.onclick = action ? () => runAutoPauseAction(this.ui, action) : null;
    setText(row.querySelector('.auto-pause-mode'), pause ? AUTO_LABELS[mode] || 'Auto' : '');
    setText(row.querySelector('.auto-pause-why'), pause ? pause.short || pause.message : '');
    setText(button, action?.label || '');
    row.title = pause ? [AUTO_TASKS[mode] || 'Auto', pause.message, action?.label].filter(Boolean).join(' · ') : '';
  }

  /** Where keyboard focus goes when the control it was on hides: the first pill. */
  _autoHome() {
    return document.getElementById('auto-seg')?.querySelector?.('.auto-pill') || null;
  }

  renderLifeActions(root, activity) {
    const bar = this._lifeActions || (this._lifeActions = document.getElementById('life-actions'));
    if (!bar) return;
    if (!this._lifeCurrent) {
      this._lifeCurrent = bar.querySelector('#life-current');
      this._lifeCurrent.onclick = () => {
        const current = this.game.lifeActivity();
        if (current?.skill === 'fishing') return this.ui.openFishingTackle();
        if (current) this.ui.openSkillGuide(current.skill);
      };
      this._lifeChoose = bar.querySelector('#life-choose');
      this._lifeChooseText = this._lifeChoose.querySelector?.('.lch-txt');
      this._lifeChoose.onclick = () => this._playSkill
        ? openLifePlay(this.ui, this._playSkill, () => this.ui.openLifeSkills?.())
        : this.ui.openLifeSkills?.();
      this._lifeCancel = bar.querySelector('#life-cancel');
      if (this._lifeCancel) this._lifeCancel.onclick = () => this.game.cancelManualTravel?.();
    }
    // If the player starts fighting while focusing a skill action, return
    // focus to the stable Auto pills before that action is hidden.
    if (!activity && !bar.hidden && bar.contains(document.activeElement)) this._autoHome()?.focus({ preventScroll: true });
    if (activity && bar.hidden && document.activeElement?.closest('#ability-buttons, #combat-resources')) this._autoHome()?.focus({ preventScroll: true });
    setHidden(bar, !activity);
    root.classList.toggle('life-active', !!activity);
    // On the way to the card's target, the route card stands down: its ×
    // (a trip you started, which Esc cancels too) moves onto this card.
    const route = activity && this.game.travelDestination?.();
    const cancel = !!route?.manualTravel && routeOnLifeCard(this.game, route);
    if (this._lifeCancel && !cancel && this._lifeCancel.contains?.(document.activeElement)) this._lifeCurrent.focus?.({ preventScroll: true });
    setHidden(this._lifeCancel, !cancel);
    if (!activity) return;
    // The card: the skill's icon, its name over what you are working on, and
    // a status pill. Rebuilt only when one of those changes (this runs every tick).
    const p = this.game.player;
    const card = lifeCardText(activity, { acting: !!p?.action, walking: !!p?.action && p.path?.length > 0 });
    const model = this.game.lifePlay, training = model?.entries[card.skill];
    const offer = training && (training.mode === 'active' || training.offer > this.game.playMs);
    const bonus = training && model.bonus(card.skill);
    this._playSkill = offer || bonus ? card.skill : null;
    const choice = bonus ? '+' + bonus + '% XP' : offer ? 'Play now' : 'Life skills';
    if (this._lifeChoice !== choice) {
      this._lifeChoice = choice;
      if (this._lifeChooseText) setText(this._lifeChooseText, choice);
      this._lifeChoose.title = this._playSkill ? 'Open activity or change life skill' : 'Choose a life skill';
      this._lifeChoose.setAttribute?.('aria-label', this._playSkill ? 'Activities · ' + choice : choice);
    }
    const tackle = card.skill === 'fishing' ? currentTackleLabel(this.game) : '';
    const casting = tackle && p?.action?.type === 'fish' && !p.path?.length;
    const progress = casting ? Math.floor(100 * (p.action.castProgress || 0)) : null;
    const school = casting && schoolStatus(this.game, p.action.obj);
    const touch = this.ui._touchLayout?.matches;
    const supply = touch && !p.path?.length && supplyLabel(p.action);
    const status = school ? `½ time · ${school.seconds}s ›` : casting ? `${currentTackleLabel(this.game, true)} ›`
      : supply || card.status;
    // The XP ring already maintains a rolling gain history in simulation time.
    // Share its buckets, without starting a second timer or allocating a log.
    const showRate = touch && this.game.xpDisplay !== 'off';
    const rate = showRate && this.ui.xpHud?.track?.ratePerHour(card.skill, this.game.playMs);
    const rateText = showRate ? `${rate ? hudNumber(rate) : '—'} XP/h` : '';
    const levelPct = showRate ? Math.floor(100 * skillProgress(this.game.skills, card.skill)) : null;
    const key = `${card.skill}|${card.target}|${status}|${tackle}|${progress}|${school?.fishId}|${rateText}|${levelPct}`;
    if (key === this._lifeKey) return;
    this._lifeKey = key;
    const el = this._lifeCurrent;
    if (el.dataset.skill !== card.skill) {
      el.dataset.skill = card.skill;
      el.innerHTML = `<span class="lc-ic" aria-hidden="true">${skillIconSVG(card.skill, 40)}</span>`
        + '<span class="lc-txt" aria-hidden="true"><small class="lc-skill"></small><b class="lc-target"></b></span>'
        + '<span class="lc-status" aria-hidden="true"><i></i><span></span></span>'
        + '<span class="lc-rate" aria-hidden="true"></span>';
      this._lifeParts = { skill: el.querySelector('.lc-skill'), target: el.querySelector('.lc-target'), status: el.querySelector('.lc-status > span'), rate: el.querySelector('.lc-rate') };
    }
    // Show the school on the existing activity card. The ring around the
    // icon is progress towards the next catch, separate from the buff timer.
    el.classList.toggle('lc-casting', !!casting);
    el.classList.toggle('lc-school', !!school);
    if (casting) el.style?.setProperty?.('--lc-cast', `${progress}%`);
    setText(this._lifeParts.skill, school ? `School · ${card.target}` : card.name);
    setText(this._lifeParts.target, school ? school.name : card.target);
    // Keep the quantity visible before a long lure name gets truncated.
    setText(this._lifeParts.status, status);
    setText(this._lifeParts.rate, rateText);
    el.classList.toggle('lc-measuring', !!showRate);
    hudFlag('life-measuring', !!showRate);
    if (showRate) el.style.setProperty('--lc-level', `${levelPct}%`);
    const action = tackle ? `${tackle} · Choose bait or lure` : `Open the ${card.name} guide`;
    const buff = school ? `School of ${school.name} only · Half cast time · ${school.seconds}s left · ` : '';
    const detail = showRate ? `${rateText} · ${levelPct}% level progress · ` : '';
    setAttr(el, 'aria-label', `${card.label}, ${casting ? 'Cast ' + progress + '%' : status} ${buff}${detail}${action}`);
    setAttr(el, 'title', `${card.label} · ${buff}${detail}${action}`);
  }
}
