// Small readouts that change with play: Auto activity, the folded log's
// loot preview and whether an empty adrenaline bar can hide. The full log
// opens on request and keeps the background chat.
import { setText } from './uifx.js';

export const LOOT_PEEK_MS = 6000;
const NAMED_DROP = /^(?:A rare drop!|Signature drop!|Tool drop!|Boss trophy!) /;
/** Show the current activity when several Auto switches are on. */
export function autoHudActivity({ battle, gather, quest, fighting, gathering, statuses = {}, grave } = {}) {
  const mode = battle && fighting ? 'battle'
    : gather && gathering ? 'gather'
      : quest && statuses.quest !== 'No quest' ? 'quest'
        : battle ? 'battle' : gather ? 'gather' : quest ? 'quest' : null;
  const text = mode ? statuses[mode] || 'Auto' : 'Auto';
  return { mode, text: grave && !mode ? 'Auto · Grave' : text };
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
    for (const ev of ['autobattle', 'autogather', 'autoquest']) this.game.bus.on(ev, () => this.tick());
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
    const activity = g.player.alive && !fighting && g.lifeActivity();
    this.renderLifeActions(root, activity);

    const btn = this._auto || (this._auto = document.getElementById('auto-menu-btn'));
    if (btn) {
      const { autoBattle: battle, autoGather: gather, autoQuest: quest } = g;
      const grave = !!g.play?.grave;
      const { mode, text } = autoHudActivity({
        battle, gather, quest, grave,
        fighting: fighting || g.player?.action?.type === 'attack',
        gathering: !!g._autoLife || !!g.autoGatherBest,
        statuses: this.ui._autoStatuses,
      });
      const key = `${mode}|${text}|${+!!battle}${+!!gather}${+!!quest}${+grave}`;
      if (key !== this._autoKey) {
        this._autoKey = key;
        const caption = btn.querySelector('.am-text');
        if (caption) setText(caption, text);
        for (const icon of btn.querySelectorAll('.am-mark [data-auto-mode]')) icon.hidden = icon.dataset.autoMode !== mode;
        btn.title = text === 'Auto' ? 'Auto modes' : `${text} · Auto modes${grave && mode ? ' · Gravestone waiting' : ''}`;
        btn.setAttribute('aria-label', btn.title);
        btn.classList.toggle('running', !!mode);
        btn.classList.toggle('grave', grave);
      }
    }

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
    bar.hidden = !activity;
    root.classList.toggle('life-active', !!activity);
    if (activity) {
      const label = activity.target ? `${activity.name} · ${activity.target}` : activity.name;
      setText(this._lifeCurrent, label);
      this._lifeCurrent.title = `${label} · open ${activity.name} guide`;
    }
  }
}
