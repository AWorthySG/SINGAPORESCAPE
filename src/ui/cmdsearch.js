// The command search box: / or Ctrl+K (or the quick bar's magnifier) opens it
// over the game; typing lists the best few matches with icons (the index and
// the matching are in game/cmdindex.js). Up / Down and Enter on a keyboard, a
// tap on a phone; a row's small second button is its other action (a skill's
// Go, a place's Map, a quest's Journal, an item's Codex page). Esc or a tap
// outside closes it. It searches the same index as the Codex window's Search
// (game/lookup.js), and its last row carries the words over to that page.
import { searchCommands, itemVerb, CMD_LIMIT } from '../game/cmdindex.js';
import { QB_ACTIONS, runQuickAction, goSkill, lifeCommandLabel } from '../game/quickbar.js';
import { visitDistrictGiver } from './journeyui.js';
import { districtGiver, regionInfo } from '../game/regioninfo.js';
import { getItem } from '../data/items.js';
import { QUESTS, questLevelNeeded } from '../data/quests.js';
import { qbIconHTML, typing } from './quickbar.js';
import { openEntry, openSearch } from './encyclopediaui.js';
import { districtShop, lookupSub, shopKeeper } from '../game/lookup.js';
import { nearestShopkeeper, nearestNpcSpawn } from '../game/encyclopedia.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const QB_ON = (id, game) => (QB_ACTIONS[id]?.on ? QB_ACTIONS[id].on(game) : null);
const VERB = { equip: 'Equip', eat: 'Eat', drink: 'Drink', bank: 'Fetch', info: 'Codex' };

/** The row's small grey line: what it is and, for items, where they are. */
export function entrySub(game, e) {
  switch (e.kind) {
    case 'window': return 'Window';
    case 'setting': return `Settings › ${e.page}`;
    case 'action': {
      const primary = game?.primaryQuestId;
      if (e.id === 'quest' && primary && game.quests?.[primary]?.state === 'active') {
        const name = QUESTS.find((q) => q.id === primary)?.name;
        if (name) return `Main quest · ${name}`;
      }
      const on = game ? QB_ON(e.id, game) : null;
      return on === null ? 'Action' : `Action · ${on ? 'on' : 'off'}`;
    }
    case 'skill': case 'monster': return lookupSub(game, e);   // a skill's next unlock, where a monster lives
    case 'quest': {
      const st = game?.quests?.[e.id]?.state;
      const level = questLevelNeeded(game, e.id);
      const status = level ? `Fight level ${level} needed` : st === 'done' ? 'done' : st === 'active' ? 'in progress' : 'not started';
      return ['Quest', e.region, status].filter(Boolean).join(' · ');
    }
    case 'place': return 'Place';
    case 'item': if (e.lookup) return `Item · ${lookupSub(game, e)}`;
      return ['Item', e.bag && `bag ×${e.bag}`, e.worn && 'worn', e.bank && `bank ×${e.bank}`].filter(Boolean).join(' · ');
    case 'achievement': case 'shop': case 'spell': case 'prayer': case 'ability': return lookupSub(game, e);
    default: return '';
  }
}

/** The buttons a result offers: [main, other?] labels. */
export function entryVerbs(game, e) {
  switch (e.kind) {
    case 'window': case 'setting': return ['Open'];
    case 'action': {
      if (e.id.startsWith('life:')) return [lifeCommandLabel(game, e.id.slice(5))];
      const on = QB_ON(e.id, game);
      if (on !== null) return [on ? 'Turn off' : 'Turn on'];
      return [{ eat: 'Eat', potion: 'Drink', equip: 'Equip', home: 'Teleport', grave: 'Teleport' }[e.id] || 'Go'];
    }
    case 'skill': return e.go ? ['Guide', 'Go'] : ['Guide'];
    case 'quest': return game?.quests?.[e.id]?.state === 'done' || questLevelNeeded(game, e.id) ? ['Journal'] : ['Go', 'Journal'];
    case 'place': return ['Go', 'Map'];
    case 'monster': return ['Codex'];
    case 'achievement': return ['Awards'];
    case 'item': { const v = VERB[itemVerb(game, e)]; return v === 'Codex' ? ['Codex'] : [v, 'Codex']; }
    case 'shop': {
      const keeper = districtShop(game, e.id);
      if (keeper && !keeper.open) return ['Open', 'Quest'];
      return keeper && !districtGiver(game, keeper.id) ? ['Open'] : ['Open', 'Go'];
    }
    case 'spell': return ['Guide'];
    case 'prayer': case 'ability': return ['Read'];
    default: return ['Open'];
  }
}

/** Do what a result says: its main action, or with `other` its second one. */
export function runEntry(ui, e, other = false) {
  const game = ui.game;
  const verb = entryVerbs(game, e)[other ? 1 : 0];
  if (!verb) return false;
  switch (e.kind) {
    case 'setting': return ui.revealSetting(e.id);
    case 'window': case 'action': return runQuickAction(game, e.id, ui);
    case 'skill': return verb === 'Go' ? goSkill(game, e.id) : ui.openSkillGuide(e.id);
    case 'quest': return verb === 'Go' ? game.questTravel(e.id) : ui.revealJournalEntry('quest', e.id);
    case 'achievement': return ui.revealJournalEntry('achievement', e.id);
    case 'place': {
      const go = e.go || regionInfo(game, e.id)?.go;
      if (!go) return false;
      if (verb === 'Map') return ui.openWorldMap({ x: go.x, y: go.y, label: e.label });
      game.msg(`You set off for ${e.label}.`, 'system');
      return game.travelToTile(go, { label: e.label });
    }
    case 'monster': return ui.openBestiary(e.id);
    case 'shop': {
      if (verb === 'Open') return openEntry(ui, 'shop', e.id);
      const keeper = districtShop(game, e.id);
      if (keeper) return keeper.open ? visitDistrictGiver(ui, keeper.id) : ui.revealJournalEntry('quest', keeper.questId);
      const k = nearestShopkeeper(game, e.id) || (shopKeeper(e.id) && nearestNpcSpawn(game, shopKeeper(e.id).id));
      if (!k) { game.msg("That shop isn't open in your world yet.", 'system'); return false; }
      game.msg(`You head for ${e.label}.`, 'system');
      if (k.obj) return game.goToObject(k.obj);
      return game.travelToTile({ x: k.x, y: k.y });
    }
    case 'spell': return ui.openSkillGuide('magic');   // its spell list
    case 'prayer': return openEntry(ui, 'article', 'prayers');
    case 'ability': return openEntry(ui, 'article', 'abilities');
    case 'item': {
      if (verb === 'Codex') return openEntry(ui, 'item', e.id);
      if (verb === 'Fetch') { game.msg(`Your ${getItem(e.id).name.toLowerCase()} is in the bank: heading there.`, 'system'); return runQuickAction(game, 'bank', ui); }
      const i = game.inventory.slots.findIndex((s) => s?.id === e.id);
      if (i < 0) return false;
      if (verb === 'Equip') return game.equipItem(i);
      if (verb === 'Drink') return game.drinkPotion(i);
      return game.eatItem(i);
    }
    default: return false;
  }
}

export class CmdSearch {
  constructor(ui) {
    this.ui = ui;
    this.game = ui.game;
    this.el = null;
    this.results = [];
    this.sel = 0;
    if (typeof document === 'undefined') return;
    document.addEventListener('keydown', (e) => {
      if (e.defaultPrevented || e.isComposing || e.repeat || this.isOpen() || typing(e.target) || e.altKey || e.shiftKey || this.ui.modal?.locked || this.game.story?.scene || this.game.photoMode) return;
      if (document.getElementById('splash')?.classList.contains('hidden') === false) return;
      const k = (e.key || '').toLowerCase();
      if ((k === '/' && !e.ctrlKey && !e.metaKey) || (k === 'k' && (e.ctrlKey || e.metaKey))) {
        e.preventDefault(); e.stopImmediatePropagation();
        this.open();
      }
    }, true);   // before the game's own keys (K is the town teleport)
  }

  isOpen() { return !!this.el && !this.el.classList.contains('hidden'); }

  _mount() {
    if (this.el) return this.el;
    const el = document.createElement('div');
    el.id = 'cmd-search';
    el.className = 'hidden';
    el.innerHTML = '<div class="cs-box" role="dialog" aria-modal="true" aria-label="Search" tabindex="-1">'
      + '<input type="search" class="cs-input" placeholder="Find items, skills, settings, places…" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-autocomplete="list" aria-controls="cmd-results" aria-label="Search" />'
      + '<div class="cs-list" id="cmd-results" role="listbox" aria-label="Results"></div><div class="cs-hint">Enter to select · ↑ ↓ to choose · Esc to close</div></div>';
    const input = el.querySelector('.cs-input');
    input.addEventListener('input', () => { this.sel = 0; this.update(input.value); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') return;   // the shared dialog focus handling wraps the list
      e.stopPropagation();   // the game's keys stay quiet while typing here
      if (e.key === 'Escape') { e.preventDefault(); this.close(); }
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const n = this.results.length;
        if (n) { this.sel = (this.sel + (e.key === 'ArrowDown' ? 1 : n - 1)) % n; this.draw(); }
      } else if (e.key === 'Enter') { e.preventDefault(); this.pick(this.sel, e.shiftKey); }
    });
    el.addEventListener('click', (e) => {
      if (!e.target.closest('.cs-box')) { this.close(); return; }   // a tap outside the box
      if (e.target.closest('.cs-codex')) { const q = input.value; this.close(); openSearch(this.ui, q); return; }
      const row = e.target.closest('.cs-row');
      if (row) this.pick(Number(row.dataset.i), !!e.target.closest('.cs-alt'));
    });
    document.getElementById('game-root')?.appendChild(el);
    this.el = el;
    return el;
  }

  open(text = '') {
    if (typeof document === 'undefined') return;
    const el = this._mount();
    if (!this.isOpen()) this._opener = document.activeElement;
    this.ui.hideContextMenu?.();
    el.classList.remove('hidden');
    const input = el.querySelector('.cs-input');
    input.value = text;
    this.sel = 0;
    this.update(text);
    input.focus();
  }

  close() {
    if (!this.isOpen()) return;
    this.el.classList.add('hidden');
    const opener = this._opener;
    this._opener = null;
    if (opener?.isConnected) opener.focus({ preventScroll: true });
  }

  update(text) {
    this.results = searchCommands(this.game, text, CMD_LIMIT, this.ui.settingCommands);
    this.draw(text);
  }

  draw(text = this.el.querySelector('.cs-input').value) {
    const list = this.el.querySelector('.cs-list');
    const input = this.el.querySelector('.cs-input');
    if (this.results.length) input.setAttribute('aria-activedescendant', 'cmd-result-' + this.sel);
    else input.removeAttribute('aria-activedescendant');
    // The words carried over to the Codex window's Search: every match, grouped, with pages.
    const more = text.trim() ? `<button type="button" class="cs-codex">🔎 Search the Codex for “${esc(text.trim())}”</button>` : '';
    if (!this.results.length) {
      list.innerHTML = `<div class="cs-empty">${text.trim() ? 'Nothing matches. Try fewer letters.' : 'Try <b>bank</b>, <b>map</b>, <b>download</b>, <b>text size</b> or a quest name.'}</div>${more}`;
      return;
    }
    this.shownVerbs = this.results.map(e => entryVerbs(this.game, e));
    list.innerHTML = this.results.map((e, i) => {
      const [main, alt] = this.shownVerbs[i];
      return `<div class="cs-row${i === this.sel ? ' sel' : ''}" id="cmd-result-${i}" role="option" aria-selected="${i === this.sel}" data-i="${i}">`
        + `<span class="cs-ic">${qbIconHTML(e.icon, 26)}</span><span class="cs-text"><b>${esc(e.label)}</b><small>${esc(entrySub(this.game, e))}</small></span>`
        + `<button type="button" class="cs-main">${esc(main)}</button>${alt ? `<button type="button" class="cs-alt">${alt}</button>` : ''}</div>`;
    }).join('') + more;
    list.querySelector('.cs-row.sel')?.scrollIntoView?.({ block: 'nearest' });
  }

  pick(i, other = false) {
    const e = this.results[i];
    if (!e) return;
    // Auto Quest can finish behind the menu. Don't turn a tap on Quest
    // into a trip to the newly unlocked shop. Show the new choice first.
    const slot = other ? 1 : 0;
    if (this.shownVerbs && this.shownVerbs[i]?.[slot] !== entryVerbs(this.game, e)[slot]) return this.draw();
    this.close();
    runEntry(this.ui, e, other);
  }
}
