// Mastery ranks and quality tiers, side by side as two coloured ladders, so a
// player can see at a glance what each word means, what it adds and how to get
// it. Shown at the top of the Mastery window and from the "?" in the Gear view.
import { MASTERY_RANKS, BATTLE_CAP_RANK, MAX_RANK, MAX_ENCHANTS, rankProgress, KILL_XP, KILL_MULT } from '../game/mastery.js';
import { MAX_REFINE } from '../game/refine.js';
import { getItem } from '../data/items.js';
import { QUALITY, QUALITY_ORDER } from '../game/loot.js';
import { playIconHTML } from '../render/icons.js';

const fmt = (n) => Math.round(n).toLocaleString('en-GB');
// One colour per mastery rank, light to deep, so the ladder reads as a climb.
export const MASTERY_COLOURS = ['#9aa3ad', '#5fae7a', '#3d9a8f', '#3a7bd5', '#6a4fd8', '#b0398f', '#c2410c', '#a3122a', '#0f766e'];   // (Ascended: its own burnt orange, not Legendary quality's gold; the world-boss ranks a deep crimson and a deep teal)
/** What the world-boss ranks say about how they are earned. */
export const WORLD_BOSS_NOTE = 'Unlocked by defeating world bosses';

// Broad facets and a dark silhouette keep these legible in the tiny slot strip.
// The gem shines in the equipped copy's own grade colour.
const symbol = (art) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" stroke-linejoin="round" stroke-linecap="round">${art}</svg>`;
const symbols = {
  quality: symbol(`
    <path fill="currentColor" stroke="#22304a" stroke-width="2" d="M6 3h12l5 6-11 13L1 9z"/>
    <path fill="#ecffff" opacity=".52" d="M6.4 4h11.2l-2 5H8zM2.4 9H8l4 11.5z"/>
    <path fill="#152240" opacity=".48" d="M17.6 4l4 5L12 20.5 15.6 9z"/>
    <path fill="#fffbe0" d="M6.4 4h5.2L7.9 8.6H3z"/>
    <path fill="none" stroke="#22304a" opacity=".52" d="M2 9h20M8 9l4 12 4-12"/>
    <path fill="#fff" d="M9 5h6l-4.5 2.3z"/>`),
  mastery: symbol(`
    <path fill="#ffbd24" stroke="#22304a" stroke-width="2" d="M1.2 5.2 7.4 10 12 1.5l4.6 8.5 6.2-4.8-2.5 15.6Q12 22 3.7 20.8z"/>
    <path fill="#e57517" d="M3 9l5 4.6L12 5l4 8.6L21 9l-1.5 10.8H5z"/>
    <path fill="#ffe16b" d="M3 8l4.8 4L12 4l4.2 8L21 8l-4 7H7z"/>
    <path fill="#ffcb38" stroke="#71391e" stroke-width="1.2" d="M4 16h16l-.6 4H4.6z"/>
    <path fill="#e83655" stroke="#702538" stroke-width="1.3" d="M12 9l3 4-3 4-3-4z"/>
    <path fill="#fff6c3" d="M12 10.5v4L10 13zM5 17h6l-5.7 1.8z"/>`),
  refine: symbol(`
    <path fill="#ffc334" stroke="#22304a" stroke-width="2" d="M12 1.2l3.5 6.9 7.5 1-5.5 5.4 1.3 7.7-6.8-3.6-6.8 3.6 1.3-7.7L1 9.1l7.5-1z"/>
    <path fill="#fff2a3" d="M3 9.8l6.2-.9L12 3.5V12L6.6 20l1-5.8z"/>
    <path fill="#2374da" stroke="#304687" stroke-width="1.1" d="M12 6.4l2 3.9 4.3.6-3.1 3 .7 4.2-3.9-2-3.9 2 .7-4.2-3.1-3 4.3-.6z"/>
    <path fill="#82ebff" d="M12 7.6v5l-3.3 4 .6-3-2.5-2.4 3.5-.5z"/>
    <path fill="#fff9cf" d="M12 9l.8 2.6 2.2.6-2.2.7-.8 2.5-.8-2.5-2.2-.7 2.2-.6z"/>`),
  enchant: symbol(`
    <path fill="#8749c4" stroke="#22304a" stroke-width="2" d="M1.3 19.3 13 7.6l3.4 3.4L4.7 22.7z"/>
    <path fill="#ffcf52" d="M2.7 19.3l2-2 2 2-2 2zM9 13l3-3 2 2-3 3z"/>
    <path fill="#e6b2ff" d="M5 17l4-4 .9.9-4 4z"/>
    <path fill="#b760fb" stroke="#22304a" stroke-width="1.75" d="M15.7 1l2.2 5.1L23 8.3l-5.1 2.2-2.2 5.1-2.2-5.1-5.1-2.2 5.1-2.2z"/>
    <path fill="#fff5b0" d="M15.7 4.1l1.1 3.1 3.1 1.1-3.1 1.1-1.1 3.1-1.1-3.1-3.1-1.1 3.1-1.1z"/>
    <path fill="#d477ff" stroke="#412664" stroke-width="1.2" d="M4 1l1 2.5L7.5 5 5 6 4 9 3 6 .7 5 3 3.5zM19 15l1 2.8 3 1.2-3 1-1 3-1-3-3-1 3-1.2z"/>`),
};
const badge = (key, text) => `<span class="eq-mark eq-mark-${key}">${symbols[key]}${text}</span>`;

export const wornKeyHTML = '<div class="eq-key" role="group" aria-label="Equipment symbols">'
  + badge('quality', 'Quality') + badge('mastery', 'Mastery') + badge('refine', 'Refine') + badge('enchant', 'Enchants') + '</div>';

/** The tile, its accessible name and the expanded list all describe the same
 *  equipped copy. Twin weapons share mastery, but can have different upgrades. */
export function wornIndicators(game, slot) {
  const eq = game.equipment, id = eq.get(slot);
  if (!id || slot === 'ammo') return null;
  const item = getItem(id);
  if (item.tool || !item.equip?.bonuses) return null;
  const copy = eq.copyIn(slot), q = eq.qualityIn(slot);
  const quality = QUALITY[q]?.label || 'Plain';
  const rank = eq.masteryRank(id), name = MASTERY_RANKS[rank].name;
  const stars = eq.refineLevel(id, copy), lines = eq.enchantLines(id, copy).length;
  const glyphs = game.enchanting?.on(id).length || 0;
  const description = `${quality} quality. ${name} mastery, rank ${rank} of ${MAX_RANK}. Refinement ${stars} of ${MAX_REFINE}. Enchantment lines ${lines} of ${MAX_ENCHANTS}.`
    + (glyphs ? ` ${glyphs} bound glyph${glyphs === 1 ? '' : 's'}.` : '');
  const grade = `<span class="eq-mark eq-mark-quality" aria-hidden="true" style="--grade:${QUALITY[q]?.color || '#68737c'}">${symbols.quality}${quality}</span>`;
  const levels = (rank ? badge('mastery', rank) : '') + (stars ? badge('refine', stars) : '')
    + (lines ? badge('enchant', lines) : '');
  const tile = grade + (levels ? '<span class="eq-levels" aria-hidden="true">' + levels + '</span>' : '');
  const summary = `<span class="eq-progress" role="img" aria-label="${description}">`
    + badge('mastery', `Mastery ${rank}/${MAX_RANK} · ${name}`) + badge('refine', `Refine ${stars}/${MAX_REFINE}`)
    + badge('enchant', `Enchants ${lines}/${MAX_ENCHANTS}`)
    + (glyphs ? `<span class="eq-mark eq-bound">Glyphs ${glyphs}</span>` : '') + '</span>';
  return { copy, q, description, grade, tile, summary, upgraded: !!levels };
}

/** "rank 3 of 8, +45%" style facts for a mastery rank index. */
export function masteryFacts(rank) {
  const r = MASTERY_RANKS[rank] || MASTERY_RANKS[0];
  return { name: r.name, of: MASTERY_RANKS.length - 1, bonus: Math.round(r.gain * 100), xp: r.xp };
}

/** Progress in words: "12,000 / 20,000 XP to Expert", with a note when the next
 *  rank is a world-boss rank, or "Fully mastered" at the top. */
export function masteryProgressText(xp) {
  const p = rankProgress(xp);
  if (!p.next) return 'Fully mastered';
  return `${fmt(p.into)} / ${fmt(p.span)} XP to ${MASTERY_RANKS[p.next].name}${p.worldBoss ? ` (${WORLD_BOSS_NOTE.toLowerCase()})` : ''}`;
}

/** One line for a tooltip: "Sword mastery: Expert (rank 3 of 8, +45%) · 12,000 / 50,000 XP to Master". */
export function masteryLine(typeName, xp) {
  const p = rankProgress(xp);
  const f = masteryFacts(p.rank);
  return `${typeName} mastery: <b style="color:${MASTERY_COLOURS[p.rank]}">${f.name}</b> (rank ${p.rank} of ${f.of}${f.bonus ? `, +${f.bonus}%` : ''}) · ${p.next ? masteryProgressText(xp) : 'fully mastered'}`;
}

/** One line for a tooltip: "Epic quality (3rd of 5): +25% to this copy's stats". */
export function qualityLine(q) {
  const Q = QUALITY[q];
  if (!Q) return '';
  const i = QUALITY_ORDER.indexOf(q) + 1;
  const nth = ['', '1st', '2nd', '3rd', '4th', '5th'][i];
  return `<span class="q-word" style="color:${Q.color}">${Q.label}</span> quality (${nth} of ${QUALITY_ORDER.length}): +${Math.round(Q.gain * 100)}% to this copy's stats`;
}

/** The two ladders. `rank` (optional) marks a mastery rank you have reached. */
export function ranksCardHTML({ rank = -1 } = {}) {
  const m = MASTERY_RANKS.map((r, i) => `<li class="rk-step${i <= rank ? ' got' : ''}${r.worldBoss ? ' rk-boss' : ''}" style="--rk:${MASTERY_COLOURS[i]}"${r.worldBoss ? ` title="${WORLD_BOSS_NOTE}"` : ''}><b>${r.name}</b><span>${r.gain ? `+${Math.round(r.gain * 100)}%` : 'base'}</span><small>${r.xp ? `${fmt(r.xp)} XP${r.worldBoss ? ' · world bosses' : ''}` : 'start'}</small></li>`).join('');
  const q = [`<li class="rk-step" style="--rk:#9aa3ad"><b>Plain</b><span>+0%</span><small>most drops</small></li>`]
    .concat(QUALITY_ORDER.map((k) => `<li class="rk-step" style="--rk:${QUALITY[k].color}"><b>${playIconHTML(`quality-${k}`, 18)} ${QUALITY[k].label}</b><span>+${Math.round(QUALITY[k].gain * 100)}%</span><small>${['common', 'uncommon', 'rare', 'very rare', 'rarest'][QUALITY_ORDER.indexOf(k)]}</small></li>`)).join('');
  return `<div class="ranks-card">`
    + `<div class="rk-col"><div class="rk-head">${playIconHTML('ui-mastery', 20)} Mastery <small>per gear type · earned</small></div><ol class="rk-ladder">${m}</ol>`
    + `<p class="rk-how">Every sword shares Sword mastery, every plate body Plate body mastery, so it stays when you move up a tier. It gains XP with every kill while you wear that type (${KILL_XP} for a level 1 monster, +10 every 100 levels, so stronger monsters count for more; x${KILL_MULT.champion} a champion, x${KILL_MULT.worldBoss} a world boss), and from feeding materials or sacrificing spare gear of the same type. `
    + `The last two ranks are <b>${WORLD_BOSS_NOTE.toLowerCase()}</b>: past ${MASTERY_RANKS[BATTLE_CAP_RANK].name}, only XP from bosses in the open world counts (not the Endless Gate's).</p></div>`
    + `<div class="rk-col"><div class="rk-head">Quality <small>per item copy</small></div><ol class="rk-ladder">${q}</ol>`
    + `<p class="rk-how">Champions and bosses roll higher on dropped gear. Crafting and Smithing roll higher as your skill rises above the recipe’s level. Open a craftable piece’s pack menu and choose <b>Improve quality</b> to spend materials on a guaranteed next tier.</p></div>`
    + `</div>`;
}

/** The ladders on their own, in a window (the Gear view's "?"). */
export function openRanksGuide(ui, rank = -1) {
  ui.openModal('Mastery & quality', (body) => { body.innerHTML = ranksCardHTML({ rank }); });
}
