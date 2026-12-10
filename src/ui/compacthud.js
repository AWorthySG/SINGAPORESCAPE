// Small readouts that change with play: Auto activity, the folded log's
// loot preview and whether an empty adrenaline bar can hide. The full log
// opens on request and keeps the background chat.
import { setText, setHidden, setAttr } from './uifx.js';
import { TOOL_KIND } from '../data/tooltiers.js';
import { autoUpgradeBlock } from '../game/autoupgrade.js';
import { mountItemSourcePanel, openItemSourcePanel } from './skillguideui.js';
import { skillIconSVG } from '../render/icons.js';
import { shortcutLabel } from '../data/keyboard.js';

export const LOOT_PEEK_MS = 6000;
const NAMED_DROP = /^(?:A rare drop!|Signature drop!|Tool drop!|Boss trophy!) /;
/** Show the current activity when several Auto switches are on. */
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
  if (reason.code === 'capacity' || reason.code === 'banked') return { kind: 'bank', label: 'Go to bank' };
  if (reason.code === 'level') return { kind: 'skill', id: reason.skill, label: 'Open skill guide' };
  if (reason.code === 'tool' && Object.hasOwn(TOOL_KIND, reason.tool)) return { kind: 'item', id: TOOL_KIND[reason.tool].base, label: 'Find tool' };
  if (!reason.item) return null;
  const labels = { wards: 'Find wards', scrolls: 'Find scrolls', stones: 'Find stones', coins: 'Find coins', supplies: 'Find stones' };
  return { kind: 'item', id: reason.item, label: labels[reason.code] || 'Where to get' };
}

export function runAutoPauseAction(ui, action, { body, trigger } = {}) {
  if (action?.kind === 'bank') {
    if (ui.game.goToNearest(['bank_booth'], null, { safe: true })) ui._closeAutoMenu?.(true);
  } else if (action?.kind === 'skill') {
    ui._closeAutoMenu?.();
    ui.openSkillGuide(action.id);
  } else if (action?.kind === 'item') {
    ui._closeAutoMenu?.();
    if (body) mountItemSourcePanel(ui, body, action.id, { backLabel: 'Improve', trigger });
    else openItemSourcePanel(ui, action.id);
  }
}

const AUTO_LABELS = { battle: 'Battle', gather: 'Gather', quest: 'Quest', refine: 'Refine', enchant: 'Enchant' };
const AUTO_TASKS = { battle: 'Auto Battle', gather: 'Auto Gather', quest: 'Auto Quest', refine: 'Auto Refine', enchant: 'Auto Enchant' };
// The activity card's Battle / Gather / Quest pills (#auto-seg in index.html):
// each mode's flag on the game, its switch and its key (T / Y / U).
export const AUTO_PILLS = {
  battle: ['autoBattle', 'toggleAutoBattle', 'T'],
  gather: ['autoGather', 'toggleAutoGather', 'Y'],
  quest: ['autoQuest', 'toggleAutoQuest', 'U'],
};

// The activity card's status verb for each life skill: the game's own
// gathering verbs (GATHER_VERBS in game.js) without their "at", and the rest.
const LIFE_VERBS = { woodcutting: 'Chopping', mining: 'Mining', fishing: 'Fishing', thieving: 'Stealing',
  foraging: 'Foraging', hunter: 'Hunting', diving: 'Diving', archaeology: 'Digging', farming: 'Farming',
  firemaking: 'Lighting fires', cooking: 'Cooking', smithing: 'Smithing', crafting: 'Crafting', agility: 'Running',
  beekeeping: 'Tending', songbirds: 'Training', kampong_keeping: 'Tending', orchids: 'Growing', wau: 'Flying',
  hawkering: 'Serving' };

/** What the gathering card shows for `activity` (game.lifeActivity()): the
 *  skill, what you are working on and how it is going: on the way there,
 *  at it ("Chopping…"), or with Auto Gather between nodes, waiting. */
export function lifeCardText(activity, { acting = true, walking = false } = {}) {
  const verb = LIFE_VERBS[activity.skill] || 'Working';
  const status = walking ? 'Walking…' : acting ? `${verb}…` : 'Waiting…';
  const label = activity.target ? `${activity.name} · ${activity.target}` : activity.name;
  return { skill: activity.skill, name: activity.name, target: activity.target || activity.name, status, label };
}

/** A short excerpt of the game's pickup and named drop messages. */
export function lootExcerpt(text, cls) {
  if (cls === 'combat' || typeof text !== 'string') return '';
  const small = text.match(/^You (?:loot: |pick up )(.+)\.$/);
  if (small) return `Loot · ${small[1]}`;
  return NAMED_DROP.test(text) ? text : '';
}

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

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
    this.game.bus.on('chat', (p) => this.onChat(p || {}));
    this.game.bus.on('tick', () => this.tick());
    for (const ev of ['autobattle', 'autogather', 'autoquest', 'auto-upgrades']) this.game.bus.on(ev, () => this.tick());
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
    if (this.ui._coalesce) this.ui._coalesce('lootpeek', () => this.tick()); else this.tick();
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

  tick() {
    if (typeof document === 'undefined') return;
    const g = this.game, t = this.clock();
    const root = this._root || (this._root = document.getElementById('game-root'));
    if (!root) return;
    // Out of a fight: an empty adrenaline bar has nothing to say.
    const fighting = typeof g._inCombat === 'function' ? g._inCombat() : !!g.cine?.inFight;
    root.classList.toggle('calm', !fighting);
    this.ui.setCombatHud?.(!!g.player?.alive && (!!g.autoBattle || fighting));
    root.classList.toggle('adr-empty', !(g.adrenaline > 0));
    const activity = g.player?.alive && !fighting && g.lifeActivity?.();
    this.renderLifeActions(root, activity);

    const btn = this._auto || (this._auto = document.getElementById('auto-menu-btn'));
    if (btn) {
      const { autoBattle: battle, autoGather: gather, autoQuest: quest } = g;
      const grave = !!g.play?.grave;
      const pauses = {
        ...this.ui._autoPauses,
        refine: autoUpgradeBlock(g, 'refine'),
        enchant: autoUpgradeBlock(g, 'enchant'),
      };
      const { mode, text, pause } = autoHudActivity({
        battle, gather, quest, grave,
        fighting: fighting || g.player?.action?.type === 'attack',
        gathering: !!activity && !!g.player?.action,
        statuses: this.ui._autoStatuses, pauses,
      });
      const action = autoPauseAction(pause);
      const key = `${mode}|${text}|${pause?.code}|${action?.kind}|${action?.id}|${+!!battle}${+!!gather}${+!!quest}${+grave}`;
      if (key !== this._autoKey) {
        this._autoKey = key;
        const caption = btn.querySelector('.am-text');
        const label = pause ? 'Paused' : AUTO_LABELS[mode] || (grave ? 'Grave' : 'Auto');
        if (caption) setText(caption, label);
        for (const icon of btn.querySelectorAll('.am-mark [data-auto-mode]')) icon.hidden = icon.dataset.autoMode !== (mode || '');
        const status = mode && text !== 'Auto' ? `${AUTO_TASKS[mode]} · ${text}` : AUTO_TASKS[mode] || 'Auto modes';
        btn.title = grave ? `${status} · Gravestone waiting` : status;
        btn.setAttribute('aria-label', btn.title);
        btn.classList.toggle('running', !!mode);
        btn.classList.toggle('paused', !!pause);
        btn.classList.toggle('grave', grave);
        this.renderAutoPause(mode, pause, action);
      }
    }
    this.renderAutoPills();

    const chat = this._chat || (this._chat = document.getElementById('chatbox'));
    if (chat) {
      const peek = this._peek();
      const rare = t - this._rareAt < LOOT_PEEK_MS;
      const routine = !this.ui._combatHud && t - this._lootAt < LOOT_PEEK_MS;
      const loot = rare ? this._rareText : routine ? this._lootText : '';
      peek?.classList?.toggle('notable-loot', rare);
      if (peek && peek.textContent !== loot) { setText(peek, loot); peek.title = loot; }
    }
  }

  /** The Battle / Gather / Quest pills under the activity card's caption: one
   *  tap toggles that Auto mode, as its switch in the card's menu does, and
   *  each shows whether its mode is on (and, hovered, what it is doing). */
  renderAutoPills() {
    const seg = this._seg || (this._seg = document.getElementById('auto-seg'));
    if (!seg?.querySelectorAll) return;
    const g = this.game;
    if (!this._pills) {
      this._pills = [...seg.querySelectorAll('[data-auto]')];
      seg.addEventListener('click', (e) => {
        const pill = AUTO_PILLS[e.target.closest?.('[data-auto]')?.dataset.auto];
        if (pill) g[pill[1]]?.();
      });
    }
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

  renderAutoPause(mode, pause, action) {
    const row = this._pauseRow || (this._pauseRow = document.getElementById('auto-pause'));
    if (!row) return;
    const text = row.querySelector('.auto-pause-text'), button = row.querySelector('button');
    if (!action && document.activeElement === button) this._auto?.focus({ preventScroll: true });
    row.hidden = !pause;
    button.hidden = !action;
    button.onclick = action ? () => runAutoPauseAction(this.ui, action) : null;
    setText(text, pause ? `${AUTO_TASKS[mode]} · ${pause.message}` : '');
    setText(button, action?.label || '');
  }

  renderLifeActions(root, activity) {
    const bar = this._lifeActions || (this._lifeActions = document.getElementById('life-actions'));
    if (!bar) return;
    if (!this._lifeCurrent) {
      this._lifeCurrent = bar.querySelector('#life-current');
      this._lifeCurrent.onclick = () => {
        const current = this.game.lifeActivity();
        if (current) this.ui.openSkillGuide(current.skill);
      };
      bar.querySelector('#life-choose').onclick = () => this.ui.openLifeSkills?.();
    }
    // If the player starts fighting while focusing a skill action, return
    // focus to the stable Auto button before that action is hidden.
    if (!activity && !bar.hidden && bar.contains(document.activeElement)) this._auto?.focus({ preventScroll: true });
    if (activity && bar.hidden && document.activeElement?.closest('#ability-buttons, #combat-resources')) this._auto?.focus({ preventScroll: true });
    setHidden(bar, !activity);
    root.classList.toggle('life-active', !!activity);
    if (!activity) return;
    // The card: the skill's icon, its name over what you are working on, and
    // a status pill. Rebuilt only when one of those changes (this runs every tick).
    const p = this.game.player;
    const card = lifeCardText(activity, { acting: !!p?.action, walking: !!p?.action && p.path?.length > 0 });
    const key = `${card.skill}|${card.target}|${card.status}`;
    if (key === this._lifeKey) return;
    this._lifeKey = key;
    const el = this._lifeCurrent;
    if (el.dataset.skill !== card.skill) {
      el.dataset.skill = card.skill;
      el.innerHTML = `<span class="lc-ic" aria-hidden="true">${skillIconSVG(card.skill, 40)}</span>`
        + '<span class="lc-txt" aria-hidden="true"><small class="lc-skill"></small><b class="lc-target"></b></span>'
        + '<span class="lc-status" aria-hidden="true"><i></i><span></span></span>';
      this._lifeParts = { skill: el.querySelector('.lc-skill'), target: el.querySelector('.lc-target'), status: el.querySelector('.lc-status > span') };
    }
    setText(this._lifeParts.skill, card.name);
    setText(this._lifeParts.target, card.target);
    setText(this._lifeParts.status, card.status);
    setAttr(el, 'aria-label', `${card.label}, ${card.status} Open the ${card.name} guide`);
    setAttr(el, 'title', `${card.label} · open ${card.name} guide`);
  }
}
