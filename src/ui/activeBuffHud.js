// The same live rows are available during play and in Combat > Abilities.
// The HUD keeps its desktop layout ID so existing dragged positions survive.
import { TICK_MS } from '../config.js';
import { DOT_KINDS } from '../data/bossAbilities.js';
import { activeBuffs } from './activeBuffEffects.js';
import { setHidden, setText } from './uifx.js';

const icons = {
  combat: 'skill-attack', blessing: 'ui-faith-cross', slayer: 'skill-slayer',
  consumable: 'item-attack_potion', debuff: 'skill-defence',
};

export function buffTime(ms) {
  if (ms == null || !Number.isFinite(ms)) return 'On';
  const s = Math.ceil(Math.max(0, ms) / 1000);
  if (s < 60) return s + 's';
  const two = n => String(n).padStart(2, '0');
  const minutes = Math.floor(s / 60);
  return (minutes < 60 ? minutes : Math.floor(minutes / 60) + ':' + two(minutes % 60)) + ':' + two(s % 60);
}

function debuffs(game) {
  const rows = [], dot = game.playerDot;
  if (dot?.ticks > 0) {
    const tag = DOT_KINDS[dot.kind]?.name || 'Damage';
    const dmg = Math.max(1, Math.round(dot.dmg * (1 - (game.perkMods('defence').dotReduce || 0))));
    rows.push({ name: tag[0].toUpperCase() + tag.slice(1), left: dot.ticks * TICK_MS,
      detail: dmg + ' damage every ' + TICK_MS / 1000 + 's' + (dot.from ? ' from ' + dot.from : '') });
  }
  if (game.playerRoot > 0) rows.push({ name: 'Rooted', left: game.playerRoot * TICK_MS, detail: 'You cannot move.' });
  if (game.playerStun > 0) rows.push({ name: 'Stunned', left: game.playerStun * TICK_MS, detail: 'You cannot attack or use skills.' });
  return rows.map(row => ({ ...row, kind: 'debuff' }));
}

// Keep scroll, focus and text nodes intact as only the times change.
function paintList(list, rows) {
  while (list.children.length > rows.length) list.lastElementChild.remove();
  rows.forEach((row, i) => {
    let li = list.children[i];
    if (!li) {
      li = document.createElement('li');
      li.innerHTML = '<img width="30" height="30" alt=""><b></b><span></span><p></p>';
      list.appendChild(li);
    }
    const icon = row.glyphKind ? 'ui-perks' : (icons[row.kind] || 'ui-perks');
    if (li.dataset.icon !== icon) {
      li.dataset.icon = icon;
      li.firstElementChild.src = 'assets/icons/' + icon + '.webp';
    }
    setText(li.children[1], row.name);
    setText(li.children[2], buffTime(row.left));
    setText(li.children[3], row.detail);
    li.classList.toggle('expires-soon', row.left != null && row.left <= 5000);
  });
}

export function installActiveBuffHud(ui) {
  const root = document.getElementById('game-root');
  if (!root) return;
  const game = ui.game;
  const card = ui.el.combat.querySelector('.cb-buffs');
  const count = card.querySelector('[data-buff-count]');
  const combatList = card.querySelector('.buff-list');
  const strip = document.createElement('div');
  strip.id = 'desk-effects';
  strip.hidden = true;
  strip.innerHTML = '<button type="button" class="desk-buffs"></button>'
    + '<button type="button" class="desk-debuffs"></button>'
    + '<ul class="buff-list" id="hud-buff-list" hidden tabindex="0"></ul>';
  root.appendChild(strip);
  const list = strip.lastElementChild;
  let selected = null;
  const groups = ['Buffs', 'Debuffs'].map((name, i) => {
    const btn = strip.children[i];
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', list.id);
    btn.innerHTML = '<strong></strong><span></span><time></time><em></em>';
    const group = { name, btn, rows: [] };
    btn.addEventListener('click', () => expand(selected === group ? null : group));
    return group;
  });

  function expand(group) {
    selected?.btn.setAttribute('aria-expanded', 'false');
    selected = group;
    setHidden(list, !group);
    if (!group) return;
    group.btn.setAttribute('aria-expanded', 'true');
    list.setAttribute('aria-label', 'Active ' + group.name.toLowerCase());
    paintList(list, group.rows);
    list.scrollTop = 0;
  }
  strip.addEventListener('keydown', e => {
    if (e.key === 'Escape' && selected) {
      e.preventDefault();
      e.stopPropagation();
      selected.btn.focus();
      expand(null);
    }
  });

  function update(group, rows) {
    const { btn, name } = group;
    group.rows = rows.sort((a, b) => (a.left ?? Infinity) - (b.left ?? Infinity));
    setHidden(btn, !rows.length);
    if (!rows.length) {
      if (selected === group) expand(null);
      return;
    }
    const first = rows[0];
    setText(btn.children[0], name + ' ' + rows.length);
    setText(btn.children[1], first.name);
    setText(btn.children[2], buffTime(first.left));
    setText(btn.children[3], first.detail);
    if (selected === group) paintList(list, rows);
  }
  function draw() {
    if (document.hidden) return;
    const alive = game.player?.alive;
    const good = alive ? activeBuffs(game) : [];
    const bad = alive ? debuffs(game) : [];
    update(groups[0], good);
    update(groups[1], bad);
    ui.phoneField?.effects(good.length, bad.length);
    setHidden(strip, (!good.length && !bad.length) || game.photoMode || game.story?.scene?.paused);
    setText(count, good.length);
    if (card.open) paintList(combatList, good);
  }
  card.addEventListener('toggle', () => {
    if (card.open) paintList(combatList, groups[0].rows);
  });
  // A skill can change several resources together. Paint a single snapshot
  // after those changes, including when resuming from background progress.
  const refresh = () => ui._soon('activeBuffs', draw, 100);
  for (const event of ['tick', 'ability', 'potions', 'prayer', 'equipment', 'chi', 'rhythm', 'xpbonus', 'lifeplay']) game.bus.on(event, refresh);
  refresh();
}
